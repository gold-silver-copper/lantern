// Songs of whoever sits there: dropped on the page or chosen, heard once, and lent to who plays round them (studio/host.js). Nothing of them leaves the device; and nothing of this is loaded before there is one.

import { Unfit, kindOf, readMp3 } from "../ear/file.js";

const $ = (id) => document.getElementById(id);
const DOING = { read: "reading it", apart: "taking it apart: who leads, the drums, the band", listen: "listening: the beat, the key, the hook" };
/** Seconds of songs that are kept as they were heard: the others are heard again when they are gone to. */
const KEPT = 900;

/** An MP3 only a browser can read. */
async function decoded(file) {
  const { data } = await readMp3(file), sound = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(data).catch(() => { throw new Unfit("This browser cannot read that MP3. Try it as a WAV."); });
  return { l: sound.getChannelData(0).slice(), r: sound.getChannelData(Math.min(1, sound.numberOfChannels - 1)).slice() };
}

export class Yours {
  /** `heard(song)` is called when one is ready and wanted, `gone(song)` when one that was is taken away. */
  constructor(host, { heard, gone }) {
    Object.assign(this, { host, heard, gone, all: [], now: null, wants: null, ear: null, many: 0 });
    $("hurry").onclick = () => this.ear?.postMessage({ hurry: true });
    $("leave").onclick = () => { const { wants } = this; this.stop(); if (wants) this.drop(wants); };
  }
  add(files) {
    const own = [...files].map((file) => ({ id: ++this.many, name: file.name.replace(/\.[^.]+$/, "") || "a song", file, data: null }));
    this.all.push(...own); this.shown();
    // (Who drops one more wants to hear that one; of many the first.)
    if (own.length) this.open(own[0]);
  }
  /** What is being done, in plain words; nothing, when nothing is. */
  says(text, part = null, waits = false) { $("work").hidden = !text; $("doing").textContent = text; const bar = $("part"); bar.hidden = part === null; if (part !== null) bar.value = part; $("hurry").hidden = !waits; $("leave").textContent = part === null ? "all right" : "stop"; }
  shown() {
    $("songs").replaceChildren(...this.all.map((s) => {
      const span = document.createElement("span"), go = document.createElement("button"), off = document.createElement("button");
      if (s === (this.wants ?? this.now)) span.dataset.now = "";
      go.textContent = s.name; go.title = s.name; go.onclick = () => this.open(s); off.textContent = "×"; off.ariaLabel = `take ${s.name} away`; off.onclick = () => this.drop(s);
      span.append(go, off); return span;
    }));
  }
  stop() { this.ear?.terminate(); this.ear = null; this.wants = null; this.says(""); this.shown(); }
  drop(song) {
    if (song === this.wants) this.stop();
    this.all = this.all.filter((s) => s !== song); this.host.forget(song.id);
    if (song === this.now) { this.now = null; this.gone(song); }
    this.shown();
  }
  async open(song) {
    this.stop();
    if (song.data) { this.now = song; this.shown(); this.heard(song); return; }
    this.wants = song; this.shown(); this.says(DOING.read, 0);
    const mine = () => this.wants === song, wrong = (what) => { if (!mine()) return; this.stop(); this.all = this.all.filter((s) => s !== song); this.shown(); this.says(`"${song.name}": ${what}`); };
    try {
      const told = (await kindOf(song.file)) === "mp3" ? await decoded(song.file) : { file: song.file };
      if (!mine()) return;
      const ear = (this.ear = new Worker(new URL("../ear/worker.js", import.meta.url), { type: "module" }));
      ear.onerror = (e) => { e.preventDefault(); wrong(e.message || "who listens did not start. Try it again."); };
      ear.onmessage = ({ data }) => {
        if (!mine()) return;
        if (data.stage) { this.says(DOING[data.stage], data.part, data.stage === "apart"); return; }
        if (data.wrong) { wrong(data.wrong); return; }
        const { heard, who, tape, how } = data;
        this.host.lend(song.id, tape); song.data = { heard, who, how }; song.at = performance.now();
        // (A telephone has not room for a whole record.)
        for (let kept = this.all.filter((s) => s.data).sort((a, b) => b.at - a.at); kept.reduce((n, s) => n + s.data.heard.seconds, 0) > KEPT && kept.length > 1;) { const old = kept.pop(); old.data = null; this.host.forget(old.id); }
        this.stop(); this.now = song; this.shown(); this.heard(song);
      };
      ear.postMessage(told, told.l ? [told.l.buffer, told.r.buffer].filter((x, i, all) => all.indexOf(x) === i) : []);
    } catch (e) { wrong(e instanceof Unfit ? e.message : `it cannot be read (${e.message}).`); }
  }
}
