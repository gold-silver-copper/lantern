// What the struck are held against: VCSL (CC0), and the University of Iowa's
// (free for any use), which go to refs/iowa/. A row has different instruments of a kind.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as play from "../../players/struck.js";
import { pedalled } from "../laws/heard.js";
import { vcsl } from "./keys.js";

/** A recording of Iowa's by its path under their percussion of 2014 (or `old`, before it). */
async function iowa(path, old = false) {
  const file = join(fileURLToPath(new URL("../..", import.meta.url)), "refs", "iowa", path.split("/").at(-1));
  if (!existsSync(file)) {
    const answer = await fetch(encodeURI(`https://theremin.music.uiowa.edu/sound files/${old ? "MIS" : "MIS Pitches - 2014"}/Percussion/${path}`));
    if (!answer.ok) throw new Error(`${path}: ${answer.status}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, new Uint8Array(await answer.arrayBuffer()));
  }
  return file;
}
/**
 * A stretch of a recording on Wikimedia Commons, what lies under `low` Hz taken off: a music box
 * (Luisalvaz, CC BY-SA 4.0) and the bell of Chomei-ji (Jnn, CC BY 2.1 jp).
 */
async function commons(name, from, seconds, low) {
  const dir = join(fileURLToPath(new URL("../..", import.meta.url)), "refs", "commons"), file = join(dir, name), cut = join(dir, `${name}-${from}.wav`);
  // (It is asked once more, when it says; if it still refuses, that recording is left out.)
  for (let turn = 0; !existsSync(file); turn++) {
    const answer = await fetch(`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}`, { headers: { "user-agent": "lantern (measures instruments)" } });
    if (answer.ok) { mkdirSync(dir, { recursive: true }); writeFileSync(file, new Uint8Array(await answer.arrayBuffer())); break; }
    const wait = Number(answer.headers.get("retry-after") ?? 60);
    console.log(`${name}: ${answer.status}, asked to wait ${wait} s`);
    if (turn || !(wait <= 300)) return null;
    await new Promise((ok) => setTimeout(ok, wait * 1000));
  }
  if (!existsSync(cut)) spawnSync("ffmpeg", ["-v", "error", "-ss", String(from), "-t", String(seconds), "-i", file, "-af", `highpass=f=${low},highpass=f=${low}`, "-ac", "1", cut]);
  return cut;
}
const PITCH = { C: 0, "C#": 1, D: 2, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
const midi = (name) => { const [, n, o] = /^(\D+)(\d)$/.exec(name); return PITCH[n] + 12 * (Number(o) + 1); };
const each = (list, f) => Promise.all(list.map(f));
// (VCSL names a note an octave under where it sounds.)
const kit = (dir, names, file, vel, up = 12) => each(names, async (n) => ({ path: await vcsl(`Idiophones/Struck Idiophones/${dir}/${file(n)}`), midi: midi(n) + up, vel }));
const lab = (names, file, vel) => each(names, async (n) => ({ path: await iowa(file(n)), midi: midi(n), vel }));
const tub = (names, file, vel, up) => kit("Tubular Bells 2", names, file, vel, up);
const hit = async (path, vel, m) => ({ path, hit: "stroke", vel, midi: m });

const rows = [
  { name: "marimba", player: play.marimba(), struck: true, refs: [
    ...await kit("Marimba", ["F1", "C2", "F3", "C4", "F5", "C6"], (n) => `Marimba_hit_Outrigger_${n}_loud_01.wav`, 0.9),
    ...await lab(["F2", "C3", "F4", "C5", "F6", "C7"], (n) => `Marimba/Marimba.yarn.ff.${n}.stereo.aif`, 0.95)] },
  { name: "marimba soft", player: play.marimba(), struck: true, refs: await kit("Marimba", ["C2", "G2", "C4", "G4", "C6"], (n) => `Marimba_hit_Outrigger_${n}_soft_01.wav`, 0.3) },
  { name: "vibraphone", player: pedalled(play.vibraphone({ motor: 0 })), struck: true, refs: [
    ...await kit("Vibraphone/Hard Mallets", ["F2", "C3", "E3", "F4", "C5", "E5"], (n) => `Vibes_hard_${n}_v3_rr1_Main.wav`, 0.9),
    ...await lab(["F3", "C4", "Gb4", "F5", "C6", "F6"], (n) => `Vibraphone/Vibraphone.sustain.ff.${n}.stereo.aif`, 0.95)] },
  { name: "vibraphone soft", player: pedalled(play.vibraphone({ motor: 0 })), struck: true, refs: await kit("Vibraphone/Soft Mallets", ["C3", "E3", "F4", "C5", "E5"], (n) => `Vibes_soft_${n}_v1_rr${n === "C3" || n === "E3" ? 2 : 1}_Main.wav`, 0.3) },
  { name: "glockenspiel", player: play.glockenspiel(), struck: true, refs: [
    ...await kit("Glockenspiel", ["G4", "C5", "G5", "C6", "G6", "C7"], (n) => `glock_medium_${n}_01.wav`, 0.7),
    ...await lab(["G5", "C6", "G6", "C7", "G7", "C8"], (n) => `Bells/bells.plastic.ff.${n}.stereo.aif`, 0.9)] },
  { name: "xylophone", player: play.xylophone(), struck: true, refs: [
    ...await kit("Xylophone/Medium Mallets", ["G3", "C4", "G4", "C5", "G5", "C6", "G6"], (n) => `Xylo_Medium_${n}_ff_01_far.wav`, 0.9),
    ...await lab(["G4", "C5", "G5", "C6", "G6", "C7", "G7"], (n) => `Xylophone/Xylophone.hardrubber.ff.${n}.stereo.aif`, 0.95)] },
  { name: "balafon", player: play.balafon(), struck: true, refs: await kit("Balafon/Traditional Mallet", ["C#3", "F3", "C4", "F4", "C5", "F5"], (n) => `EthnicXylo_tradM_${n}_vl3_rr1_Mid.wav`, 0.9) },
  { name: "tubular", player: play.tubular(), struck: true, refs: [
    ...await tub(["C4", "E4", "A4", "D5"], (n) => `TB_hit_${n}_v4_1.wav`, 0.9, 0),
    ...await kit("Tubular Bells 1", ["C3", "E3", "G#3", "C4"], (n) => `chimes_${n}_${n === "C3" ? "f" : "ff"}_rr${n[0] === "E" || n === "C4" ? 2 : 1}.wav`, 0.9)] },
  // (One of each only, so nothing to say how near is near.)
  { name: "musicbox", player: play.musicbox(), struck: true, refs: [{ path: await commons("Music_box_notes_4.ogg", 1.62, 2, 400), midi: 86.93, vel: 0.75 }, { path: await commons("Music_box_notes_11.ogg", 0.11, 1.9, 400), midi: 84.99, vel: 0.75 }] },
  { name: "templebell", player: play.templebell(), struck: true, refs: [{ path: await commons("Bonsyou5599.ogg", 1.84, 9, 90), midi: 49.95, vel: 0.8 }] },
  { name: "tamtam", player: play.tamtam(), struck: true, refs: [
    await hit(await vcsl("Idiophones/Struck Idiophones/Gong 1/gong_f.wav"), 0.75, 49), await hit(await vcsl("Idiophones/Struck Idiophones/Gong 1/gong_2_f.wav"), 0.75, 49),
    await hit(await iowa("gongs & tamtams/28tamtam.ff.aif", true), 0.8, 40), await hit(await iowa("gongs & tamtams/40tamtam.ff.aif", true), 0.8, 36)] },
  { name: "tamtam soft", player: play.tamtam(), struck: true, refs: [
    await hit(await vcsl("Idiophones/Struck Idiophones/Gong 1/gong_p.wav"), 0.25, 49), await hit(await vcsl("Idiophones/Struck Idiophones/Gong 1/gong_2_mp.wav"), 0.4, 49), await hit(await iowa("gongs & tamtams/40tamtam.mf.aif", true), 0.45, 36)] },
  { name: "gong", player: play.gong(), struck: true, refs: [{ path: await iowa("gongs & tamtams/thaigongs/thaigong.C4.ff.aif", true), midi: 60.3, vel: 0.9 }, { path: await iowa("gongs & tamtams/thaigongs/thaigong.C4.mf.aif", true), midi: 60.3, vel: 0.55 }] },
];
export default rows.map((row) => ({ ...row, refs: row.refs.filter((r) => r.path) })).filter((row) => row.refs.length);
