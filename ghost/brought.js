// The songs a visitor has brought. Each is read, taken apart and learnt in a thread of its own, on his device; nothing of it goes anywhere.

import { Unfit, kindOf, readMp3 } from "../hear/file.js";

const $ = (id) => document.getElementById(id);
/** Seconds of songs that are kept as they were learnt; the others are learnt again when one goes to them. */
const KEPT = 700;

/** An MP3, which only the browser can read. */
async function decoded(file) {
  const { data } = await readMp3(file), sound = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(data).catch(() => { throw new Unfit("This browser cannot read that MP3. Try it as a WAV."); });
  return { l: sound.getChannelData(0).slice(), r: sound.getChannelData(Math.min(1, sound.numberOfChannels - 1)).slice() };
}

export class Brought {
  /** `put(song)` is told which song is on the tape from now on (`{ name, his, tape, n }`, or nothing), `says(text)` what went wrong. */
  constructor({ put, says }) {
    Object.assign(this, { put, says, all: [], now: null, wants: null, ear: null });
    const body = document.body, over = (on) => body.classList.toggle("over", on);
    $("add").onclick = () => $("file").click();
    $("file").onchange = () => { this.add($("file").files); $("file").value = ""; };
    $("cancel").onclick = () => this.close(this.wants);
    $("hurry").onclick = () => { this.ear?.postMessage({ hurry: true }); $("hurry").hidden = true; };
    for (const what of ["dragenter", "dragover"]) addEventListener(what, (e) => { if (![...(e.dataTransfer?.types ?? [])].includes("Files")) return; e.preventDefault(); over(true); });
    addEventListener("dragleave", (e) => { if (!e.relatedTarget) over(false); });
    addEventListener("drop", (e) => { over(false); if (e.dataTransfer?.files.length) { e.preventDefault(); this.add(e.dataTransfer.files); } });
  }
  add(files) {
    const own = [...files].map((file) => ({ name: file.name.replace(/\.[^.]+$/, "") || "a song", file }));
    this.all.push(...own); this.tabs();
    if (own.length && !this.wants) this.open(own[0]);
  }
  /** The song after the one that is heard, if there is another. */
  after() { const { all, now } = this; return all.length > 1 ? all[(all.indexOf(now) + 1) % all.length] : null; }
  tabs() {
    const button = (textContent, ariaLabel, onclick) => Object.assign(document.createElement("button"), { type: "button", textContent, ariaLabel, title: ariaLabel, onclick });
    $("songs").replaceChildren(...this.all.map((s) => { const span = document.createElement("span"), name = button(s.name, s.name, () => this.open(s)); if (s === (this.wants ?? this.now)) name.ariaCurrent = "true"; span.append(name, button("×", `take ${s.name} away`, () => this.close(s))); return span; }));
  }
  stage(name, part) {
    const all = [...document.querySelectorAll("#work [data-stage]")], k = all.findIndex((p) => p.dataset.stage === name);
    all.forEach((p, i) => { p.toggleAttribute("data-now", i === k); p.querySelector("progress").value = i < k ? 1 : i > k ? 0 : part; });
    $("hurry").hidden = name !== "apart";
  }
  callOff() { this.ear?.terminate(); this.ear = null; this.wants = null; $("work").hidden = true; }
  /** A song is taken away: if it was heard the next is, or the app is as it was without one. */
  async close(song) {
    const { all } = this, i = all.indexOf(song);
    if (i < 0) return;
    all.splice(i, 1);
    if (song === this.wants) this.callOff();
    if (song === this.now) { this.now = null; if (all.length) this.open(all[Math.min(i, all.length - 1)]); else await this.put(null); }
    this.tabs();
  }
  async open(song) {
    if (song === this.now && !this.wants) return;
    this.callOff();
    if (song === this.now) { this.tabs(); return; }
    this.wants = song; this.tabs();
    const mine = () => this.wants === song;
    try {
      if (!song.tape) {
        $("which").textContent = song.name; $("work").hidden = false; this.stage("read", 0);
        const told = (await kindOf(song.file)) === "mp3" ? await decoded(song.file) : { file: song.file };
        if (!mine()) return;
        const learnt = await new Promise((done, no) => {
          this.ear = new Worker(new URL("../hear/worker.js", import.meta.url), { type: "module" });
          this.ear.onmessage = ({ data }) => { if (data.stage) this.stage(data.stage, data.part); else if (data.wrong) no(new Unfit(data.wrong)); else done(data); };
          this.ear.onerror = (e) => { e.preventDefault(); no(new Error(e.message || "the ear did not start")); };
          this.ear.postMessage(told, told.l ? [told.l.buffer, told.r.buffer] : []);
        });
        if (!mine()) return;
        Object.assign(song, learnt);
      }
      song.used = performance.now(); this.callOff(); this.now = song; this.tabs();
      for (const old of this.all.filter((s) => s.tape && s !== song).sort((a, b) => a.used - b.used)) { if (this.all.reduce((n, s) => n + (s.tape ? s.his.seconds : 0), 0) <= KEPT) break; old.tape = old.his = null; }
      await this.put(song);
    } catch (e) {
      if (!mine() && this.now !== song) return;
      if (!(e instanceof Unfit)) console.error(e);
      const was = this.now === song ? null : this.now;
      this.callOff(); this.all.splice(this.all.indexOf(song), 1); this.now = was; this.tabs();
      this.says(e instanceof Unfit ? `${song.name}: ${e.message}` : `Something went wrong with ${song.name}: ${e.message}`);
    }
  }
}
