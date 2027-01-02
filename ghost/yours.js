// Songs of whoever sits there: dropped on the page or chosen, heard once, and lent to who plays round them (studio/host.js). Nothing of them leaves the device; and nothing of this is loaded before there is one.

import { Unfit, kindOf, readMp3 } from "../ear/file.js";

const $ = (id) => document.getElementById(id);
const DOING = { read: "reading it", apart: "taking it apart: who leads, the drums, the band", listen: "listening: the beat, the key, the hook" };
/** Seconds of songs that are kept as they were heard: the others are heard again when they are gone to. */
const KEPT = 900;
const linux = /Linux/.test(navigator.userAgent) && /Firefox\//.test(navigator.userAgent) && !/Android/.test(navigator.userAgent);
const faster = `WebGPU can be about 7× faster.${linux ? " In about:config set dom.webgpu.enabled to true." : ""}`;

/** An MP3 only a browser can read. */
async function decoded(file) {
  const { data } = await readMp3(file), sound = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(data).catch(() => { throw new Unfit("This browser cannot read that MP3. Try it as a WAV."); });
  return { l: sound.getChannelData(0), r: sound.getChannelData(Math.min(1, sound.numberOfChannels - 1)) };
}

export class Yours {
  /** `heard(song)` is called when one is ready and wanted, `gone(song)` when one that was is taken away. */
  constructor(host, { heard, changed, gone }) {
    Object.assign(this, { host, heard, changed, gone, all: [], now: null, wants: null, ear: null, many: 0 });
    $("leave").onclick = () => { const { wants } = this; this.stop(); if (wants) this.drop(wants); };
  }
  add(files) {
    const own = [...files].map((file) => ({ id: ++this.many, name: file.name.replace(/\.[^.]+$/, "") || "a song", file, data: null }));
    this.all.push(...own); this.shown();
    // (Who drops one more wants to hear that one; of many the first.)
    if (own.length) this.open(own[0]);
  }
  /** What is being done, in plain words; nothing, when nothing is. */
  says(text, part = null) { $("faster").textContent = ""; $("work").hidden = !text; $("doing").textContent = text; const bar = $("part"); bar.hidden = part === null; if (part !== null) bar.value = part; $("leave").textContent = part === null ? "all right" : "stop"; }
  shown() {
    $("songs").replaceChildren(...this.all.map((s) => {
      const span = document.createElement("span"), go = document.createElement("button"), off = document.createElement("button");
      if (s === (this.wants ?? this.now)) span.dataset.now = "";
      go.textContent = s.name; go.title = s.name; go.onclick = () => this.open(s); off.textContent = "×"; off.ariaLabel = `take ${s.name} away`; off.onclick = () => this.drop(s);
      span.append(go, off); return span;
    }));
  }
  stop() { this.ear?.terminate(); this.wants?.finish?.(); this.ear = null; this.wants = null; this.says(""); this.shown(); }
  drop(song) {
    if (song === this.wants) this.stop();
    this.all = this.all.filter((s) => s !== song); this.host.forget(song.id);
    if (song === this.now) { this.now = null; this.gone(song); }
    this.shown();
  }
  async open(song) {
    if (this.wants === song) return;
    this.stop();
    if (song.data && (song.report || song.data.how === "net")) { this.now = song; this.shown(); this.heard(song); return; }
    song.data = null; this.wants = song; this.shown(); this.says(DOING.read, 0);
    const mine = () => this.ear === ear && this.wants === song;
    let ear = null;
    song.ready = new Promise((done) => { song.finish = done; });
    const wrong = (what) => {
      if (!mine()) return;
      this.stop();
      if (!song.data) this.all = this.all.filter((s) => s !== song);
      this.shown(); this.says(`"${song.name}": ${what}`);
    };
    try {
      const told = (await kindOf(song.file)) === "mp3" ? await decoded(song.file) : { file: song.file };
      if (!mine()) return;
      ear = (this.ear = new Worker(new URL("../ear/worker.js", import.meta.url), { type: "module" }));
      ear.onerror = (e) => { e.preventDefault(); wrong(e.message || "who listens did not start. Try it again."); };
      ear.onmessage = ({ data }) => {
        if (!mine()) return;
        if (data.stage) {
          const { stage, part, path, workers, seconds } = data;
          const via = path ? ` · ${path} · ${workers} worker${workers === 1 ? "" : "s"}` : "";
          const left = seconds == null ? "" : seconds > 0 ? ` · about ${Math.ceil(seconds)} s left` : " · finishing";
          this.says(DOING[stage] + via + left, part);
          if (path === "CPU") $("faster").textContent = faster;
          return;
        }
        if (data.wrong) { wrong(data.wrong); return; }
        if (data.stretch) {
          const until = data.from + data.stretch[0].length;
          this.host.stretch(song.id, data.from, data.stretch, data.sings);
          const heard = data.sings ? { ...song.data.heard, somebody: 1 } : song.data.heard;
          song.data = { ...song.data, heard, until, how: "part" }; this.changed(song); return;
        }
        if (data.report) {
          song.report = data.report;
          console.info(`SCNet ${data.report.path ?? "off"} × ${data.report.workers ?? 0} ${data.report.seconds.toFixed(2)}s`, data.report.why ?? "");
        }
        if (!data.tape) { this.stop(); return; }
        const { heard, who, take, tape, how } = data;
        this.host.lend(song.id, tape); song.data = { heard, who, take, how, report: song.report }; song.at = performance.now();
        if (how === "net") { this.stop(); this.changed(song); return; }
        for (let kept = this.all.filter((s) => s.data).sort((a, b) => b.at - a.at); kept.reduce((n, s) => n + s.data.heard.seconds, 0) > KEPT && kept.length > 1;) { const old = kept.pop(); old.data = null; this.host.forget(old.id); }
        this.now = song; this.shown(); this.heard(song);
      };
      ear.postMessage(told, told.l ? [told.l.buffer, told.r.buffer].filter((x, i, all) => all.indexOf(x) === i) : []);
    } catch (e) { wrong(e instanceof Unfit ? e.message : `it cannot be read (${e.message}).`); }
  }
}
