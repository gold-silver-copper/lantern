// What the woodwinds are held against. Two instruments of each kind, by two
// players in two rooms: VSCO 2's (CC0) and the University of Iowa's
// (theremin.music.uiowa.edu, free for any use), whose runs of a scale are
// fetched and cut into notes in refs/iowa/ when first asked for.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { wav } from "../../engine/wav.js";

const RATE = 48000;
const IOWA = join(dirname(fileURLToPath(import.meta.url)), "../../refs/iowa");
const FROM = "https://theremin.music.uiowa.edu/sound files/MIS/";
const STEPS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const NAME = /^([A-G]b?)(\d)/;
export const midiOf = (name) => { const [, step, octave] = NAME.exec(name); return 12 * (Number(octave) + 1) + STEPS.indexOf(step); };

/** The `many` notes of a run, cut where nobody plays: `[from, to]` in samples, or nothing. */
function cut(x, many) {
  const n = 960, level = [];
  let hum = 0;
  for (let i = 0; i + n <= x.length; i += n) { let e = 0; for (let k = 0; k < n; k++) { hum += (x[i + k] - hum) * 0.003; e += (x[i + k] - hum) ** 2; } level.push(10 * Math.log10(e / n + 1e-14)); }
  const top = [...level].sort((a, b) => a - b)[Math.floor(level.length * 0.9)];
  // (How soft is silence, and how long, differs from run to run: what gives as many notes as there are is right.)
  const right = [];
  for (const gap of [1, 3, 6, 12, 25]) for (let under = 3; under <= 60; under += 1) {
    const all = [];
    let from = -1, still = 0;
    for (let i = 0; i <= level.length; i++) {
      if (level[i] > top - under) { if (from < 0) from = i; still = 0; }
      else if (from >= 0 && (++still > gap || i === level.length)) { if (i - still - from > 25) all.push([Math.max(0, (from - 5) * n), Math.min(x.length, (i - still + 25) * n)]); from = -1; }
    }
    all.forEach((one, i) => { if (all[i + 1]) one[1] = Math.min(one[1], all[i + 1][0]); });
    if (all.length === many) right.push(all);
  }
  return right[Math.floor(right.length / 2)];
}

/** The path of one of Iowa's notes: `iowa("Brass/tuba/Tuba.pp.C1B1.aiff", "E1")`. */
export async function iowa(run, note) {
  const name = basename(run, ".aiff").replaceAll(" ", ""), dir = join(IOWA, name), file = join(dir, `${note}.wav`);
  if (existsSync(file)) return file;
  const whole = join(IOWA, "runs", `${name}.aiff`);
  if (!existsSync(whole)) {
    const answer = await fetch(encodeURI(FROM + run));
    if (!answer.ok) throw new Error(`${run}: ${answer.status}`);
    mkdirSync(dirname(whole), { recursive: true });
    writeFileSync(whole, new Uint8Array(await answer.arrayBuffer()));
  }
  const { stdout } = spawnSync("ffmpeg", ["-v", "error", "-i", whole, "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { maxBuffer: 2 ** 30 });
  const x = new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3)));
  const [first, last] = name.split(".").at(-1).match(/[A-G]b?\d/g).map(midiOf), many = (last ?? first) - first + 1;
  const parts = cut(x, many);
  if (!parts) throw new Error(`${run}: its ${many} notes are not found`);
  mkdirSync(dir, { recursive: true });
  parts.forEach(([a, b], i) => { const y = x.subarray(a, b), m = first + i; writeFileSync(join(dir, `${STEPS[m % 12]}${Math.floor(m / 12) - 1}.wav`), new Uint8Array(wav([[y, y]], RATE))); });
  return file;
}

const COMMONS = {
  "bass-bansuri": "8/8e/Bansuri_sample_E_bass.ogg", // public domain
  "carnatic-flute": "0/0f/Carnatic_flute.ogg", // CC BY-SA 3.0; measured only
  "shakuhachi-440": "2/22/Shakuhachi-flute-440Hz.ogg", // CC0
  "shika-no-tone": "3/3e/Shikanotoone.ogg", // public domain; an old record, nothing over 5 kHz
};
/** A stretch of somebody playing, from Wikimedia Commons. */
async function piece(name, at, seconds) {
  const dir = join(IOWA, "../commons"), whole = join(dir, basename(COMMONS[name])), file = join(dir, `${name}-${at}.wav`);
  if (existsSync(file)) return file;
  if (!existsSync(whole)) {
    const answer = await fetch(`https://upload.wikimedia.org/wikipedia/commons/${COMMONS[name]}`, { headers: { "user-agent": "lantern (measures instruments)" } });
    if (!answer.ok) throw new Error(`${name}: ${answer.status}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(whole, new Uint8Array(await answer.arrayBuffer()));
  }
  spawnSync("ffmpeg", ["-v", "error", "-ss", String(at), "-t", String(seconds), "-i", whole, "-ac", "1", file]);
  return file;
}

/**
 * Pairs of one note by both, as soft: each is the other's only neighbour (its
 * pitches lie further apart than what is compared), so `theirs` is what lies
 * between two instruments of a kind, not between two takes of one.
 */
export async function pairs(both) {
  const refs = [];
  for (const [run, note, iowas, path, vscos] of both) refs.push({ path: await iowa(run, note), vel: iowas, midi: midiOf(note) }, { path, vel: vscos, midi: midiOf(note) });
  return refs;
}
export const PP = 0.3, MF = 0.6, FF = 0.95;
/** `[note, Iowa's run of it, VSCO's name of it]`: the rows of an instrument, a line for each force. */
export const rows = (name, player, notes, forces, how = {}) => Promise.all(Object.entries(forces).map(async ([said, [dyn, vel, of, other]]) => ({
  name: `${name}-${said}`, player, ...how,
  refs: await pairs(notes.filter((n) => !(n[3] ?? "").includes(said)).map(([note, run, theirs]) => [run.replace("DYN", dyn), note, vel, of.replace("NOTE", theirs), other])),
})));

const { flute, clarinet, oboe, bassoon, bansuri, shakuhachi } = await import("../../players/winds.js");
const W = "Woodwinds/";
export default [
  ...await rows("flute", flute({ }), [["C4", "Woodwinds/flute/Flute.vib.DYN.B3B4.aiff", "C3"], ["E4", "Woodwinds/flute/Flute.vib.DYN.B3B4.aiff", "E3"], ["A4", "Woodwinds/flute/Flute.vib.DYN.B3B4.aiff", "A3"], ["E5", "Woodwinds/flute/Flute.vib.DYN.C5B5.aiff", "E4"], ["A5", "Woodwinds/flute/Flute.vib.DYN.C5B5.aiff", "A4", "hard"], ["E6", "Woodwinds/flute/Flute.vib.DYN.C6B6.aiff", "E5", "hard"]],
    { soft: ["pp", PP, `${W}Flute/susNV/LDFlute_susNV_NOTE_v1_1.wav`, 0.4], middle: ["mf", MF, `${W}Flute/susvib/LDFlute_susvib_NOTE_v1_1.wav`, 0.7], hard: ["ff", FF, `${W}Flute/susNV/LDFlute_susNV_NOTE_v3_1.wav`, 0.88] }),
  ...await rows("clarinet", clarinet(), [["D3", "Woodwinds/Bbclarinet/BbClar.DYN.D3B3.aiff", "D2"], ["Bb3", "Woodwinds/Bbclarinet/BbClar.DYN.D3B3.aiff", "A#2"], ["D4", "Woodwinds/Bbclarinet/BbClar.DYN.C4B4.aiff", "D3"], ["Bb4", "Woodwinds/Bbclarinet/BbClar.DYN.C4B4.aiff", "A#3"], ["F5", "Woodwinds/Bbclarinet/BbClar.DYN.C5B5.aiff", "F4"], ["D6", "Woodwinds/Bbclarinet/BbClar.DYN.C6B6.aiff", "D5"]],
    { soft: ["pp", PP, `${W}Clarinet/susLong/DCClar_susLong_NOTE_v1_rr1_sum.wav`, 0.4], middle: ["mf", MF, `${W}Clarinet/susLong/DCClar_susLong_NOTE_v2_rr1_sum.wav`, 0.62], hard: ["ff", FF, `${W}Clarinet/susLong/DCClar_susLong_NOTE_v3_rr1_sum.wav`, 0.88] }),
  ...await rows("oboe", oboe(), [["Bb3", "Woodwinds/oboe/Oboe.DYN.Bb3B3.aiff", "A#2"], ["D4", "Woodwinds/oboe/Oboe.DYN.C4B4.aiff", "D3", "soft"], ["Bb4", "Woodwinds/oboe/Oboe.DYN.C4B4.aiff", "A#3", "soft"], ["F5", "Woodwinds/oboe/Oboe.DYN.C5B5.aiff", "F4"], ["D6", "Woodwinds/oboe/Oboe.DYN.C6Ab6.aiff", "D5"]],
    { soft: ["pp", PP, `${W}Oboe/Sus/Oboe_Sus_NOTE_v1_Main.wav`, 0.4], hard: ["ff", FF, `${W}Oboe/Sus/Oboe_Sus_NOTE_v3_Main.wav`, 0.88] }),
  ...await rows("bassoon", bassoon(), [["Bb1", "Woodwinds/bassoon/Bassoon.DYN.Bb1B1.aiff", "A#0"], ["F2", "Woodwinds/bassoon/Bassoon.DYN.C2B2.aiff", "F1"], ["C3", "Woodwinds/bassoon/Bassoon.DYN.C3B3.aiff", "C2", "hard"], ["G3", "Woodwinds/bassoon/Bassoon.DYN.C3B3.aiff", "G2", "hard"], ["C4", "Woodwinds/bassoon/Bassoon.DYN.C4B4.aiff", "C3"]],
    { soft: ["pp", PP, `${W}Bassoon/sus/PSBassoon_NOTE_v1_1.wav`, 0.4], hard: ["ff", FF, `${W}Bassoon/sus/PSBassoon_NOTE_v2_1.wav`, 0.88] }),
  // Notes out of the middle of a tune, two and two by two players.
  { name: "bansuri", player: bansuri(), refs: [
    { path: await piece("bass-bansuri", 52.4, 0.7), midi: 75.2, vel: 0.75 }, { path: await piece("carnatic-flute", 33, 2.4), midi: 76.1, vel: 0.5 },
    { path: await piece("bass-bansuri", 43.8, 1.2), midi: 72.1, vel: 0.6 }, { path: await piece("carnatic-flute", 29.2, 0.5), midi: 71.3, vel: 0.5 },
  ] },
  { name: "bansuri-low", player: bansuri(), refs: [{ path: await piece("bass-bansuri", 20.6, 2.9), midi: 64.2, vel: 0.65 }, { path: await piece("bass-bansuri", 5.4, 1.3), midi: 63.9, vel: 0.6 }, { path: await piece("bass-bansuri", 41.8, 0.8), midi: 52.8, vel: 0.5 }, { path: await piece("bass-bansuri", 19.7, 0.9), midi: 52.1, vel: 0.5 }] },
  { name: "shakuhachi", player: shakuhachi(), refs: [{ path: await piece("shakuhachi-440", 0, 8.6), midi: 69, vel: 0.6 }, { path: await piece("shika-no-tone", 40.5, 4.4), midi: 79.4, vel: 0.6 }, { path: await piece("shika-no-tone", 64, 9.5), midi: 81.2, vel: 0.7 }, { path: await piece("shika-no-tone", 24, 5.1), midi: 82.1, vel: 0.35 }] },
  // Short ones, of VSCO 2 alone: `theirs` is the same player's next try.
  { name: "flute-short", player: flute(), tone: "stac", refs: [["A3", 69], ["A4", 81]].flatMap(([n, m]) => ["v1_rr1", "v1_rr2", "v3_rr1", "v3_rr2"].map((v) => ({ path: `${W}Flute/stac/LDFlute_stac_${n}_${v}.wav`, midi: m, vel: v[1] === "1" ? 0.4 : 0.88 }))) },
  { name: "clarinet-short", player: clarinet(), tone: "stac", refs: [["A#2", 58], ["A#3", 70]].flatMap(([n, m]) => ["v1_rr1", "v1_rr2", "v3_rr1", "v3_rr2"].map((v) => ({ path: `${W}Clarinet/stac/DCClar_stac_${n}_${v}_sum.wav`, midi: m, vel: v[1] === "1" ? 0.4 : 0.88 }))) },
];
