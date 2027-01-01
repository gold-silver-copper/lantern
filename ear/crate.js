// File names and the sound stay in this tab. Keep only one record in memory.
import { kindOf, readMp3, LONGEST, RATE } from "./file.js";
import { arrange } from "./write.js";
import { sources } from "../studio/host.js";
import { wav } from "../engine/wav.js";

const $ = (id) => document.getElementById(id);
async function read(file) {
  if (await kindOf(file) === "wav") return { file };
  const { data } = await readMp3(file);
  const sound = await new OfflineAudioContext(2, 1, RATE).decodeAudioData(data);
  const side = i => sound.getChannelData(i).slice(0, LONGEST * RATE);
  return { decoded: { l: side(0), r: side(sound.numberOfChannels > 1 ? 1 : 0) } };
}

/** A second version of the same sandboxed program, played from the beginning into a file instead of the speakers. */
function save(host, args, name, say) {
  const { port1, port2 } = new MessageChannel(), chunks = [];
  let total = 0, frames, timer;
  const stop = () => { clearTimeout(timer); port1.close(); job.close(); };
  const word = () => { clearTimeout(timer); timer = setTimeout(() => { stop(); say("Writing stopped. Try saving again."); }, 30000); };
  const job = host.run(...args, m => {
    word();
    if (m.fault !== undefined) { stop(); say(`Could not save: ${String(m.fault).slice(0, 180)}`); }
    else if (m.score) { frames = m.score.frames; job.begin(0, port2, false); }
  });
  port1.onmessage = ({ data: { l, r, end } }) => {
    word();
    if (!end) {
      if (!(l instanceof Float32Array && r instanceof Float32Array && l.length === r.length && total + l.length <= RATE * 1200)) { stop(); say("That version is too long to save."); return; }
      chunks.push([l, r]); total += l.length; port1.postMessage(l.length);
      say(`saving · ${Math.floor(100 * total / frames)}%`); return;
    }
    stop();
    const url = URL.createObjectURL(new Blob([wav(chunks, RATE)], { type: "audio/wav" }));
    Object.assign(document.createElement("a"), { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60000); say("WAV ready");
  };
  word(); return stop;
}

export function crate(host, change, args) {
  const menu = $("tracks"), state = $("progress"), skip = $("skip"), write = $("save"), eject = $("eject");
  let entries, worker, version = 0, extras, saving;
  const say = text => { state.textContent = text; state.hidden = !text; };
  function stop() {
    version++; worker?.terminate(); worker = null; saving?.(); saving = null;
    skip.hidden = true; write.hidden = true; write.textContent = "save WAV"; say("");
  }
  async function open() {
    stop(); const mine = version, file = entries[menu.selectedIndex];
    say("reading on this device…");
    try {
      const data = await read(file);
      if (mine !== version) return;
      const space = await (extras ??= sources(["ear/record.js"], async path => {
        if (path in host.files) return host.files[path];
        const file = await fetch(new URL(`../${path}`, import.meta.url));
        if (!file.ok) throw new Error(`Could not load ${path}.`);
        return file.text();
      }));
      if (!space["ear/record.js"]) { extras = null; throw new Error("The record player did not load."); }
      if (mine !== version) return;
      host.sandbox.postMessage({ files: { ...host.files, ...space } }, "*");
      worker = new Worker(new URL("./listen.js", import.meta.url), { type: "module" });
      worker.onerror = () => { stop(); say("Could not read this track. Try a WAV or MP3."); };
      worker.onmessage = ({ data: { heard, say: words, wrong, skip: can } }) => {
        if (mine !== version) return;
        if (words) { say(words); skip.hidden = !can; return; }
        stop();
        if (wrong) { say(wrong); return; }
        say(heard.sung ? `${heard.key.name} · voice separated` : `${heard.key.name} · playing by ear`);
        change({ heard, title: file.name.replace(/\.[^.]+$/, ""), arrange }); write.hidden = false;
      };
      worker.postMessage(data);
    } catch (e) { if (mine === version) say(e.name === "Unfit" ? e.message : `Cannot read that file. ${e.message}`); }
  }
  menu.onchange = open;
  skip.onclick = () => { worker?.postMessage({ skip: true }); skip.hidden = true; };
  eject.onclick = () => { stop(); entries = []; menu.replaceChildren(); $("crate").hidden = true; change(null); };
  write.onclick = () => {
    if (saving) { saving(); saving = null; say("Save cancelled"); write.textContent = "save WAV"; return; }
    const { call, name } = args();
    write.textContent = "cancel";
    saving = save(host, call, name, text => { say(text); if (!text.startsWith("saving")) { saving = null; write.textContent = "save WAV"; } });
  };
  return files => {
    entries = files; menu.replaceChildren(...files.map(f => new Option(f.name))); menu.hidden = files.length === 1;
    $("crate").hidden = false; open();
  };
}
