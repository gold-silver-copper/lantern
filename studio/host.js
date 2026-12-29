// The page's side of the sound: it opens versions of a song in the sandbox,
// hands their ports to the worklet, and lets a new one take over on a bar.

import { barOf, frameOf } from "../engine/bars.js";

/** What a song's thread begins with, and what a song may import: the rest is what they import. */
const ROOTS = ["engine/worker.js", "music/index.js", "players/index.js"];

/** Those files and all they need, by their paths. */
async function sources() {
  const files = {};
  const fetched = async (path) => {
    if (path in files) return;
    files[path] = "";
    const answer = await fetch(path);
    if (!answer.ok) throw new Error(`${path} did not load (${answer.status})`);
    files[path] = await answer.text();
    const needs = [...files[path].matchAll(/^\s*(?:import|export)\b[^"';]*?\bfrom\s*["'](\.[^"']+)["']/gm)].map((m) => new URL(m[1], `http://x/${path}`).pathname.slice(1));
    await Promise.all(needs.map(fetched));
  };
  await Promise.all(ROOTS.map(fetched));
  return files;
}
const STUCK = "it writes no sound: is one of its players stuck?";
/** Seconds a version may take to answer before it is ended. */
const PATIENCE = 5;
/** Seconds before a bar that a version is asked to be ready for it. */
const MARGIN = 0.6;

const text = (x, most) => String(x ?? "").slice(0, most);
const number = (x, a, b) => (typeof x === "number" && x >= a && x <= b ? x : a);

/** A score as it came out of the sandbox, held to what a page can bear. */
function checked(v) {
  const rows = (all, most, long) => (Array.isArray(all) ? all : []).slice(0, most).filter((r) => Array.isArray(r) && r.length === long);
  const rate = 48000;
  const frames = number(v.frames, rate, rate * 3600);
  const bars = number(v.bars, 1, 512);
  const at = (Array.isArray(v.at) ? v.at : []).slice(0, 514);
  if (at.length !== bars + 1 || at[0] !== 0 || at.some((f, i) => !(typeof f === "number" && f <= frames && (!i || f > at[i - 1])))) throw new TypeError("a score without its bars");
  return {
    title: text(v.title, 80), kind: text(v.kind, 24), bpm: number(v.bpm, 40, 320), key: text(v.key, 24), rate, frames, bars,
    sounding: number(v.sounding, 1, frames), at,
    players: (Array.isArray(v.players) ? v.players : []).slice(0, 16).map((p) => text(p, 24)),
    texts: (Array.isArray(v.texts) ? v.texts : []).slice(0, 2000).map((t) => text(t, 4000)),
    sections: (Array.isArray(v.sections) ? v.sections : []).slice(0, 128).map((s) => ({
      name: text(s.name, 40), bar: number(s.bar, 0, 512), bars: number(s.bars, 1, 512), heat: number(s.heat, 0, 1),
    })),
    lit: rows(v.lit, 400000, 8), tapes: (Array.isArray(v.tapes) ? v.tapes : []).slice(0, 16).filter(Number.isInteger),
  };
}

export class Host {
  /** `told` hears `{ written }`, `{ playing }`, `{ from }` (a bar), `{ fault, line }` and `{ ended }`. */
  constructor(told) {
    this.told = told;
    this.versions = new Map();
    this.next = 1;
    this.now = null;
    this.status = { frame: 0, have: 0, lost: 0, gaps: 0, bad: 0, peak: 0, time: 0 };
    this.cost = null;
    this.volume = 0.81;
  }

  async start() {
    const files = await sources();
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.hidden = true;
    frame.title = "where songs run";
    await new Promise((done, no) => {
      addEventListener("message", (e) => {
        if (e.source !== frame.contentWindow || !e.data) return;
        if (e.data.id) this.heard(e.data);
        else if (e.data.up) this.say({ files });
        else if (e.data.linked) done();
      });
      setTimeout(() => no(new Error("the sandbox did not open")), 15000);
      frame.src = "studio/sandbox.html";
      this.say = (m, ports = []) => frame.contentWindow.postMessage(m, "*", ports);
      document.body.append(frame);
    });
  }

  /** Sound has to be asked for by a hand: called from a click. */
  async sound() {
    if (this.context) return;
    if (!globalThis.AudioWorkletNode) throw new Error("this page needs https (or localhost) to make sound");
    this.context = new AudioContext({ sampleRate: 48000, latencyHint: "playback" });
    this.gain = new GainNode(this.context, { gain: this.volume });
    this.gain.connect(this.context.destination);
    await this.context.audioWorklet.addModule("engine/worklet.js");
    this.out = new AudioWorkletNode(this.context, "lantern-out", { numberOfInputs: 0, outputChannelCount: [2] });
    this.out.connect(this.gain);
    this.out.port.onmessage = ({ data }) => this.reported(data);
  }

  /** Opens a version of a song. `keep` has it take over at a bar of what is heard. */
  open(name, code, seed, { keep = false, bar = 0 } = {}) {
    if (this.coming) this.close(this.coming.id);
    const v = { id: this.next++, name, keep, bar, tries: 0 };
    this.versions.set(v.id, v);
    this.coming = v;
    this.say({ id: v.id, name, open: code, seed });
    this.watch(v, "it never finished writing: is there a loop without an end?");
    return v.id;
  }

  watch(v, why) {
    clearTimeout(v.timer);
    v.timer = setTimeout(() => this.failed(v, why), PATIENCE * 1000);
  }

  /** Ends a version that is no use. If it was the one being heard, there is silence. */
  failed(v, fault, line = null) {
    if (v === this.now) { this.now = null; this.out.port.postMessage({ stop: true }); }
    this.close(v.id);
    this.told({ fault, line });
  }

  close(id) {
    const v = this.versions.get(id);
    if (!v) return;
    clearTimeout(v.timer);
    this.versions.delete(id);
    if (this.coming === v) this.coming = null;
    this.say({ id, close: true });
    this.out?.port.postMessage({ drop: id });
  }

  heard({ id, ...m }) {
    const v = this.versions.get(id);
    if (!v) return;
    if (m.fault !== undefined) {
      if (v.done) v.done(new Error(text(m.fault, 500)));
      else this.failed(v, text(m.fault, 500), Number.isInteger(m.line) ? m.line : null);
    } else if (m.score) {
      try { v.score = checked(m.score); } catch (e) { v.done ? v.done(e) : this.failed(v, e.message); return; }
      clearTimeout(v.timer);
      if (v.written) { v.written(); return; }
      this.told({ written: v.score });
      this.begin(v);
    } else if (m.setting) {
      // (A slow device takes its time over a kit of drums; each player set up is a sign of life.)
      if (this.coming === v && v.settings < 64) { v.settings++; this.watch(v, STUCK); }
    } else if (m.trace) {
      const { f, scope, seen } = m.trace;
      const many = v.score?.players.length ?? 0;
      // (Kept while it can still be drawn: some ten seconds.)
      if (scope instanceof Int8Array && seen instanceof Float32Array && scope.length === many * 240 && seen.length === many * 3 && Number.isFinite(f)) {
        v.traces ??= [];
        v.traces.push({ f, scope, seen });
        if (v.traces.length > 360) v.traces.splice(0, 60);
      }
    } else if (m.ready) {
      clearTimeout(v.timer);
      this.release(v);
    } else if (typeof m.cost === "number") this.cost = m.cost;
  }

  /** Has it render from the bar it is to take over at. */
  begin(v) {
    if (!this.out) return;
    const now = this.now;
    v.at = null;
    v.traces = [];
    if (v.keep && now && !this.status.ended) {
      const margin = MARGIN * 2 ** v.tries * 48000;
      const bar = Math.ceil(barOf(now.score.at, this.status.frame + margin));
      if (bar < Math.min(v.score.bars, now.score.bars)) [v.bar, v.at] = [bar, frameOf(now.score.at, bar)];
      else [v.bar, v.at] = [0, null];
    }
    const start = frameOf(v.score.at, Math.min(v.bar, v.score.bars - 1));
    const { port1, port2 } = new MessageChannel();
    this.out.port.postMessage({ drop: v.id });
    this.out.port.postMessage({ add: v.id, start, port: port1 }, [port1]);
    this.say({ id: v.id, begin: start, ahead: this.ahead ?? 6, trace: true }, [port2]);
    v.settings = 0;
    this.watch(v, STUCK);
  }

  /** It has sound in hand: when it is heard. */
  release(v) {
    // (Too late for its bar: a later one, and more time.)
    if (v.at !== null && this.status.frame > v.at - 2400 && v.tries < 4) { v.tries++; this.begin(v); return; }
    this.out.port.postMessage({ play: v.id, at: v.at });
    if (v.at !== null) this.told({ from: v.bar + 1 });
  }

  reported(m) {
    if (m.playing) {
      const v = this.versions.get(m.playing);
      if (!v) return;
      const before = this.now;
      this.now = v;
      if (this.coming === v) this.coming = null;
      if (before && before !== v) this.close(before.id);
      this.starved = 0;
      this.told({ playing: v.score, name: v.name });
      return;
    }
    const was = this.status;
    this.status = m;
    if (!this.now || m.id !== this.now.id) return;
    this.starved = m.have ? 0 : (this.starved ?? 0) + 1;
    if (m.ended && !was.ended) this.told({ ended: true });
    else if (!m.ended && this.starved === Math.round((PATIENCE * 48000) / 1024)) this.failed(this.now, "the song has stopped writing sound");
  }

  /** The frame being heard, between two reports too. */
  get frame() {
    if (!this.context || !this.now) return 0;
    const { frame, time, ended } = this.status;
    if (ended) return frame;
    const late = this.context.baseLatency || 0;
    return Math.max(0, frame + Math.min(0.1, this.context.currentTime - time) * 48000 - late * 48000);
  }

  /** What the players are at, at a frame of the song: `{ scope, seen }`, or nothing. */
  trace(frame) {
    const all = this.now?.traces;
    if (!all?.length) return null;
    let [a, b] = [0, all.length - 1];
    while (a < b) { const m = (a + b + 1) >> 1; all[m].f <= frame ? (a = m) : (b = m - 1); }
    return frame - all[a].f < 9600 && frame >= all[a].f - 4800 ? all[a] : null;
  }

  get playing() { return this.context?.state === "running" && !!this.now; }

  async pause() {
    const { gain } = this.gain;
    gain.setTargetAtTime(0, this.context.currentTime, 0.006);
    await new Promise((r) => setTimeout(r, 40));
    await this.context.suspend();
  }
  async resume() {
    await this.context.resume();
    this.gain.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.006);
  }
  loud(x) {
    this.volume = x;
    if (this.context?.state === "running") this.gain.gain.setTargetAtTime(x, this.context.currentTime, 0.01);
  }

  /** The whole song as fast as it can be made: `{ chunks, rate }`. */
  async whole(name, code, seed, progress) {
    const id = this.next++;
    const { port1, port2 } = new MessageChannel();
    const chunks = [];
    return new Promise((done, no) => {
      const v = { id, name };
      let last = performance.now();
      const guard = setInterval(() => {
        if (performance.now() - last < PATIENCE * 2000) return;
        finish(); no(new Error("the song stopped before its end"));
      }, 1000);
      const finish = () => { clearInterval(guard); port1.close(); this.versions.delete(id); this.say({ id, close: true }); };
      this.versions.set(id, v);
      v.done = (e) => { finish(); no(e); };
      let got = 0;
      port1.onmessage = ({ data }) => {
        last = performance.now();
        if (data?.end) { finish(); done({ chunks, rate: 48000, score: v.score }); return; }
        if (!(data?.l instanceof Float32Array) || data.l.length !== data.r?.length || got > 48000 * 3600) return;
        chunks.push([data.l, data.r]);
        got += data.l.length;
        port1.postMessage(data.l.length);
        progress?.(Math.min(1, got / (v.score?.frames ?? Infinity)));
      };
      v.written = () => this.say({ id, begin: 0, ahead: 4 }, [port2]);
      this.say({ id, name, open: code, seed });
    });
  }
}
