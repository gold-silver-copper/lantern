// The page's side of the sound: it opens versions of a song in the sandbox,
// hands their ports to the worklet, and lets a new one take over on a bar.

import { RATE, barOf } from "../engine/bars.js";

/** Where all files lie, whoever's page this is: an app of its own in apps/NAME has the same players and the same engine. */
const HOME = new URL("../", import.meta.url);
/** What a song's thread begins with. */
const ROOTS = ["engine/worker.js", "music/index.js", "players/index.js"];

const load = async (path) => {
  const answer = await fetch(new URL(path, HOME));
  if (!answer.ok) throw new Error(`${path} did not load (${answer.status})`);
  return answer.text();
};
/** Those files, the songs, and all they need, by their paths from the root; `read` gives a file's text. (A song that does not load keeps nobody from the others: he who goes to it is told.) */
export async function sources(songs = [], read = load) {
  const files = {};
  const fetched = async (path) => {
    if (path in files) return;
    files[path] = "";
    try { files[path] = await read(path); } catch (e) { delete files[path]; throw e; }
    const needs = [...files[path].matchAll(/^\s*(?:import|export)\b[^"';]*?\bfrom\s*["'](\.[^"']+)["']/gm)].map((m) => new URL(m[1], `http://x/${path}`).pathname.slice(1));
    await Promise.all(needs.map(fetched));
  };
  await Promise.all([...ROOTS, ...songs].map((path) => fetched(path).catch((e) => { if (!songs.includes(path)) throw e; })));
  return files;
}
/** Seconds a version may go without a word before it is ended, and those in which it has to be done, however much it says. */
const PATIENCE = 5, AT_MOST = 30;
/** How many ms of work a second of sound may cost before a machine is slow; and the seconds played unheard before a place that is gone to, on a quick one and on that. */
const SLOW = 300, BEFORE = { quick: 3, slow: 1 };
/** And what it may say of the places in its text. */
const LONGEST_LIGHT = 12e6;
/** Seconds before a bar that a version is asked to be ready for it. */
const MARGIN = 0.6;

const text = (x, most) => String(x ?? "").slice(0, most);
const number = (x, a, b) => (typeof x === "number" && x >= a && x <= b ? x : a);
const list = (x, most) => (Array.isArray(x) ? x : []).slice(0, most);

/** A score as it came out of the sandbox, held to what a page can bear. */
function checked(v) {
  const frames = number(v.frames, RATE, RATE * 3600), at = list(v.at, 514);
  if (at.length < 2 || at.length > 513 || at[0] !== 0 || at.some((f, i) => !(typeof f === "number" && f <= frames && (!i || f > at[i - 1])))) throw new TypeError("a score without its bars");
  return {
    light: text(v.light, LONGEST_LIGHT), title: text(v.title, 80), kind: text(v.kind, 24), bpm: number(v.bpm, 40, 320), key: text(v.key, 80), frames, at,
    players: list(v.players, 40).map((p) => text(p, 24)), tapes: list(v.tapes, 40).filter(Number.isInteger),
    texts: list(v.texts, 2000).map((t) => text(t, 4000)), by: list(v.by, 2000).map((t) => text(t, 12)), lit: list(v.lit, 400000).filter((r) => Array.isArray(r) && r.length === 8),
    notes: list(v.notes, 200000).filter((r) => Array.isArray(r) && r.length === 6 && r.slice(0, 5).every(Number.isFinite) && Array.isArray(r[5]) && r[5].length <= 1600 && r[5].every((x) => x >= 0 && x <= 1)),
    sections: list(v.sections, 128).map((s) => ({ name: text(s.name, 40), bar: number(s.bar, 0, 512), bars: number(s.bars, 1, 512), heat: number(s.heat, 0, 1), ...(s.meter !== undefined && { meter: number(s.meter, 2, 12) }) })),
  };
}

/** Waits for somebody: until he has said nothing for `PATIENCE`, or has been at it for `AT_MOST`. `times` that long, if he has more to do. */
class Watch {
  begin(ended, times = 1) {
    Object.assign(this, { ended, times, last: performance.now() + 1000 * times * AT_MOST });
    this.word();
  }
  /** He is alive. */
  word() {
    if (!this.ended) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(this.ended, Math.min(1000 * this.times * PATIENCE, Math.max(0, this.last - performance.now())));
  }
  /** He is done. */
  rest() { clearTimeout(this.timer); this.ended = null; }
}

export class Host {
  /** `songs`: the files of all songs, from the root (`apps/x/songs/trap.js`); a song is opened by that path. After `start()` their texts are in `files`. `told` hears `{ playing }`, `{ from }` (a bar), `{ fault, line }` and `{ ended }`. */
  constructor(told, songs) {
    this.told = told; this.songs = songs;
    this.next = 1;
    /** The version that is heard, and the one that is to follow it. */
    this.now = this.coming = null;
    /** What the worklet said last. */
    this.late = 0;
    this.status = { late: 0, id: 0, frame: 0, have: 0, ended: false, lost: 0, gaps: 0, bad: 0, peak: 0, time: 0 };
    this.cost = null;
    this.volume = 0.81;
  }

  async start() {
    const all = sources(this.songs), frame = Object.assign(document.createElement("iframe"), { hidden: true, title: "where songs run", src: new URL("studio/sandbox.html", HOME).href });
    frame.setAttribute("sandbox", "allow-scripts");
    const open = new Promise((done) => frame.addEventListener("load", done, { once: true }));
    document.body.append(frame);
    const [files] = await Promise.all([all, open]);
    this.files = files;
    this.sandbox = frame.contentWindow;
    this.sandbox.postMessage({ files }, "*");
  }

  /** Sound has to be asked for by a hand: called from a click. */
  async sound() {
    if (this.out) return;
    if (!globalThis.AudioWorkletNode) throw new Error("this page needs https (or localhost) to make sound");
    this.context ??= new AudioContext({ sampleRate: RATE, latencyHint: "playback" });
    await this.context.audioWorklet.addModule(new URL("engine/worklet.js", HOME));
    this.gain = new GainNode(this.context, { gain: this.volume });
    this.out = new AudioWorkletNode(this.context, "muzyka-out", { numberOfInputs: 0, outputChannelCount: [2] });
    this.out.connect(this.gain).connect(this.context.destination);
    this.out.port.onmessage = ({ data }) => this.reported(data);
    if (this.coming?.score) this.begin(this.coming);
  }

  /** A song in a worker of its own: `on` hears what it says until it is closed. */
  run(name, code, seed, on, guest = null) {
    const id = this.next++, { port1: port, port2 } = new MessageChannel();
    let plays = port;
    port.onmessage = ({ data }) => {
      // (What stands round somebody's own song is written there, and played by who has the song.)
      if (data?.plain && guest && guest !== "score") { const { port1, port2 } = new MessageChannel(), { plain, ...more } = data; plays = port1; port1.onmessage = ({ data }) => { if (data) on(data); }; this.player.postMessage({ does: "open", id, score: plain, ...guest }, [port2]); on({ ...more, plain }); } else if (data) on(data);
    };
    this.sandbox.postMessage({ id, name, code, seed, plain: !!guest }, "*", [port2]);
    return {
      id,
      begin: (begin, sound, trace, before) => plays.postMessage({ begin, trace, before }, [sound]),
      close: () => { port.onmessage = plays.onmessage = null; port.close(); plays.close(); this.sandbox.postMessage({ close: id }, "*"); if (guest) this.player?.postMessage({ does: "close", id }); },
    };
  }

  // ---- Somebody's own song ----
  /** A song for who plays round it: `tape` as ear/guest.js gives it. It is his from here on. */
  lend(id, tape) {
    this.player ??= Object.assign(new Worker(new URL("engine/guest.js", HOME), { type: "module" }), { onerror: (e) => { e.preventDefault(); this.told({ fault: e.message || "who plays your song did not start" }); } });
    this.player.postMessage({ does: "song", id, tape }, [...new Set(["a", "v", "d"].flatMap((side) => tape[side]?.map((x) => x.buffer) ?? []))].filter((x) => x instanceof ArrayBuffer));
  }
  stretch(id, from, rows, sings) { this.player.postMessage({ does: "stretch", id, from, rows, sings }, rows.map((x) => x.buffer)); }
  forget(id) { this.player?.postMessage({ does: "forget", id }); }
  /** What is heard now, as a file, from its first bar: `tell` hears how far it is. */
  save(tell = () => {}, version = this.now) {
    const { plain, guest } = version ?? {};
    if (!plain) return Promise.reject(new Error("there is nothing of yours to save"));
    return new Promise((done, no) => {
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = ({ data }) => { if (data.part !== undefined) tell(number(data.part, 0, 1)); else { port1.close(); if (data.file) done(data.file); else no(new Error(text(data.fault, 500))); } };
      this.player.postMessage({ does: "save", score: plain, ...guest }, [port2]);
    });
  }

  /** What a page is told of a song, without a sound of it. */
  async look(name, code, seed, plain = false) {
    let song, timer;
    try {
      return await new Promise((done, no) => {
        song = this.run(name, code, seed, (m) => { if (m.score) try { done(plain ? m.plain : checked(m.score)); } catch (e) { no(e); } else if (m.fault !== undefined) no(new Error(text(m.fault, 500))); }, plain ? "score" : null);
        timer = setTimeout(() => no(new Error("it never finished writing")), 4 * PATIENCE * 1000);
      });
    } finally { clearTimeout(timer); song?.close(); }
  }

  /** Opens a version of a song, and gives it. `keep` has it take over at a bar of what is heard. `guest` is whose song it stands round, `{ song, want, key }`: the number it was lent by, how loud it is to be, and a name for the remix. */
  open(name, code, seed, { keep = false, bar = 0, guest = null } = {}) {
    if (this.coming) this.close(this.coming);
    const v = { name, seed, keep, bar, at: null, tries: 0, traces: [], score: null, plain: null, guest, watch: new Watch() };
    v.song = this.run(name, code, seed, (m) => this.heard(v, m), guest);
    this.coming = v;
    v.watch.begin(() => this.failed(v, "it never finished writing: is there a loop without an end?"));
    return v;
  }

  /** Ends a version that is no use. If it was the one being heard, there is silence. */
  failed(v, fault, line = null) {
    if (v === this.now) { this.now = null; this.out.port.postMessage({ stop: true }); }
    this.close(v);
    this.told({ fault, line });
  }

  close(v) {
    v.watch.rest();
    v.song.close();
    if (v === this.coming) { this.coming = null; this.out?.port.postMessage({ drop: true }); }
  }

  /** What a version's worker says; none of it is trusted. */
  heard(v, m) {
    if (m.alive) { v.watch.word(); if (v === this.now) this.spoke = this.status.time; }
    else if (m.fault !== undefined) this.failed(v, text(m.fault, 500), Number.isInteger(m.line) ? m.line : null);
    else if (m.score) {
      try { v.score = checked(m.score); v.plain = m.plain ?? null; } catch (e) { this.failed(v, e.message); return; }
      v.watch.rest();
      this.begin(v);
    } else if (m.trace) {
      const { f, scope, seen } = m.trace, many = v.score?.players.length;
      if (!(scope instanceof Int8Array && seen instanceof Float32Array && scope.length === many * 240 && seen.length === many * 2 && Number.isFinite(f))) return;
      // (Kept while it can still be drawn: some fourteen seconds.)
      if (v.traces.push(m.trace) > 360) v.traces.shift();
    } else if (m.ready && v === this.coming) {
      v.watch.rest();
      // (Too late for its bar: a later one, and more time.)
      if (v.at !== null && this.status.frame > v.at - 2400 && v.tries++ < 4) { if (v.guest?.blend) this.late++; this.begin(v); return; }
      this.out.port.postMessage({ play: v.song.id, at: v.at, blend: v.guest?.blend });
      if (v.at !== null) this.told({ from: v.bar + 1 });
    } else if (typeof m.cost === "number") this.cost = m.cost;
  }

  /** Has it render from the bar it is to take over at. */
  begin(v) {
    if (!this.out) return;
    const { at } = v.score;
    if (v.keep && this.now && !this.status.ended) {
      const heard = this.now.score.at;
      let bar = Math.ceil(barOf(heard, this.status.frame + (v.guest?.blend ? 2 : MARGIN) * 2 ** v.tries * RATE));
      if (v.guest?.blend) {
        const line = v.score.sections.find((s) => s.bar >= bar && !(s.bar % 4) && this.now.score.sections.some((x) => x.bar === s.bar));
        if (!line) { this.close(v); this.told({ passed: true }); return; }
        bar = line.bar;
      }
      [v.bar, v.at] = bar < Math.min(at.length, heard.length) - 1 ? [bar, heard[bar]] : [0, null];
    } else v.at = null;
    v.traces = [];
    const start = at[Math.min(v.bar, at.length - 2)], { port1, port2 } = new MessageChannel();
    this.out.port.postMessage({ add: v.song.id, start, port: port1 }, [port1]);
    v.song.begin(start, port2, true, this.cost > SLOW ? BEFORE.slow : BEFORE.quick);
    v.watch.begin(() => this.failed(v, "it writes no sound: is one of its players stuck?"));
  }

  /** What the worklet says, some fifty times a second. */
  reported(m) {
    if (m.event) {
      const v = m.id === this.coming?.song.id ? this.coming : this.now;
      console.info(`audio ${JSON.stringify({ ...m, seed: v?.seed, bar: v?.bar, next: this.coming?.seed })}`);
      if (m.event === "missed" && m.id === this.coming?.song.id) {
        this.late++; v.tries++; this.begin(v);
      }
      return;
    }
    const was = this.status;
    this.status = { ...m, late: this.late };
    if (this.coming && m.id === this.coming.song.id) {
      const before = this.now;
      [this.now, this.coming] = [this.coming, null];
      if (before) this.close(before);
      this.told({ playing: this.now.score });
    }
    if (!this.now) return;
    if (m.have || m.ended || m.id !== was.id) this.sounded = this.spoke = m.time;
    if (m.ended && !was.ended) this.told({ ended: true });
    else if (m.time - this.spoke > PATIENCE || m.time - this.sounded > AT_MOST) this.failed(this.now, "the song has stopped writing sound");
  }

  /** The frame being heard, between two reports too. */
  get frame() {
    if (!this.now) return 0;
    const { frame, time, ended } = this.status, { currentTime, baseLatency = 0 } = this.context;
    return ended ? frame : Math.max(0, frame + (Math.min(0.1, currentTime - time) - baseLatency) * RATE);
  }

  /** What the players are at, at a frame of the song: `{ scope, seen }`, or nothing. */
  trace(frame) {
    const all = this.now?.traces ?? [], t = all.findLast((x) => x.f <= frame) ?? all[0];
    return t && frame - t.f < 9600 && frame >= t.f - 4800 ? t : null;
  }

  get playing() { return this.context?.state === "running" && !!this.now; }

  /** Glides to a loudness within a few hundredths of a second. */
  fade(to) { this.gain.gain.setTargetAtTime(to, this.context.currentTime, 0.006); }
  async pause() {
    this.fade(0);
    await new Promise((r) => setTimeout(r, 40));
    await this.context.suspend();
  }
  async resume() {
    await this.context.resume();
    this.fade(this.volume);
  }
  loud(x) {
    this.volume = x;
    if (this.playing) this.fade(x);
  }
}
