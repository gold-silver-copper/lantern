// What guitars and all that is plucked are held against. Each row has two
// instruments of the kind where two were to be had, their notes four semitones
// apart and more, so that `theirs` is one instrument against another and not
// two takes of one; every recording of a row is as long as the others, for one
// cut short would make them seem far apart. They are fetched and cut when first
// asked for (it needs ffmpeg, unzip, 7z and tar, and 700 MB).
//
//   harp     VSCO 2's concert harp, VCSL's folk harp (both CC0)
//   nylon    FreePats' Spanish guitar (CC0), University of Iowa's (free for any use)
//   steel    FreePats' FSS Seagull (GPL, with an exception), one guitar
//   koto     VCSL's dan tranh (CC0), a near relative; one instrument
//   clean    straight from the pickup: FreePats' FSBS (CC0), two players of Guitar-TECHS (CC BY 4.0, Pedroza and others 2025)
//   crunch   FSBS through two rigs
//   bass     FreePats' Yamaha RBX, fingered and picked (CC0), one bass
//
// Rows that end in "kept" are kept back: nothing is ever fitted to them, they
// are other instruments and other players, and two of them against each other.
// (All Karoryfer Samples, CC0.)
//   steel kept   Shinyguitar and Emilyguitar
//   nylon kept, harp kept   other notes of the two nylon guitars and of the two harps: no third of either was to be had free
//   clean kept   Black guitar and Shinyguitar's pickup
//   bass kept finger   Black And Blue Basses' Washburn AB-95: fingers, neck pickup
//   bass kept pick     its blue one: a pick, bridge pickup
//     (These stand where Growlybass and Swagbass stood: one rattles on its frets and does not say how it is
//     plucked, the other has dead flatwound strings. They are 12 to 14 from each other, and judged nothing of ours.)
//
// The FreePats steel guitar has two forces; Iowa's guitar is cut before what is
// heard between its notes.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { onset, pitchOf, real } from "../like.js";
import { bass, clean, guitar } from "../../players/guitar.js";
import { harp, koto, nylon, steel } from "../../players/plucked.js";

const refs = fileURLToPath(new URL("../../refs/", import.meta.url));
const run = (what, ...how) => { const { status, stderr } = spawnSync(what, how, { maxBuffer: 2 ** 28 }); if (status !== 0) throw new Error(`${what} ${how.join(" ")}: ${stderr}`); };
async function fetched(url, file) {
  if (existsSync(file)) return file;
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, new Uint8Array(await answer.arrayBuffer()));
  return file;
}
/** An archive opened in a folder of its own; the folder in it that `has` such a file. */
async function opened(name, url) {
  const dir = join(refs, "freepats", name);
  if (!existsSync(dir) || !readdirSync(dir).length) {
    const file = await fetched(url, join(refs, "freepats/dl", name + (url.endsWith("xz") ? ".tar.xz" : ".7z")));
    mkdirSync(dir, { recursive: true });
    if (url.endsWith("xz")) run("tar", "-xJf", file, "--no-same-owner", "-C", dir); else run("7z", "x", "-y", `-o${dir}`, file);
  }
  return readdirSync(dir, { recursive: true }).filter((f) => /\.(flac|wav)$/.test(f)).map((f) => join(dir, f));
}
const FREE = "https://github.com/freepats/", PATS = "https://freepats.zenvoid.org/Guitar/";
const PACKS = {
  nylon: `${PATS}SpanishClassicalGuitar/SpanishClassicalGuitar-SFZ+FLAC-20190618.7z`,
  steel: `${PATS}FSS-SteelStringGuitar/FSS-SteelStringGuitar-SFZ-20200521.tar.xz`,
  direct: `${FREE}electric-guitar-FSBS-direct/releases/download/2022-09-11/EGuitarFSBS-direct-SFZ+FLAC-20220911.7z`,
  dist1: `${FREE}electric-guitar-FSBS-dist1/releases/download/2022-09-11/EGuitarFSBS-dist1-SFZ+FLAC-20220911.7z`,
  dist2: `${FREE}electric-guitar-FSBS-dist2/releases/download/2022-09-11/EGuitarFSBS-dist2-SFZ+FLAC-20220911.7z`,
  finger: `${FREE}electric-bass-YR/releases/download/2019-09-30/FingerBassYR-SFZ+FLAC-20190930.7z`,
  picked: `${FREE}electric-bass-YR/releases/download/2019-09-30/PickedBassYR-SFZ+FLAC-20190930.7z`,
};
/** A note out of `source` (a file, or what gives one), `seconds` long from `from`. */
async function cut(name, source, seconds, from = 0) {
  const file = join(refs, "plucked", `${name}.wav`);
  if (!existsSync(file)) {
    mkdirSync(dirname(file), { recursive: true });
    if (typeof from === "function") from = await from();
    run("ffmpeg", "-v", "error", "-ss", String(from), "-i", await source(), "-t", String(seconds), "-af", `afade=t=out:st=${seconds - 0.03}:d=0.03`, "-ac", "1", file);
  }
  return file;
}
const pack = (name, note) => async () => { const all = await opened(name, PACKS[name]); const f = all.find((x) => x.endsWith(`/${note}`)); if (!f) throw new Error(`${name} has no ${note}`); return f; };
const vcsl = (dir, file, path) => () => fetched(`https://raw.githubusercontent.com/sgossner/VCSL/master/Chordophones/${path.split("/").map(encodeURIComponent).join("/")}/${encodeURIComponent(file)}`, join(refs, "vcsl", dir, file));
const vsco = (path) => () => fetched(`https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/${path}`, join(refs, path));
const iowa = (what) => () => fetched(`https://theremin.music.uiowa.edu/sound%20files/MIS/Piano_Other/guitar/Guitar.${what}.mono.aif`, join(refs, `iowa/guitar/Guitar.${what}.mono.aif`));
/** Where in a file of Iowa's, a string played fret by fret, a note stands (s): the first stroke with that pitch. */
async function stands(source, midi) {
  const x = await real(await source()), step = 960, level = Array.from({ length: Math.floor(x.length / step) }, (_, i) => { let s = 0; for (let j = i * step; j < (i + 1) * step; j++) s += x[j] ** 2; return Math.sqrt(s / step); });
  for (let i = 3; i < level.length; i++) {
    if (level[i] < 0.01 || level[i] < 4 * level[i - 3]) continue;
    const f = pitchOf(onset(x.subarray((i - 2) * step, (i + 60) * step)));
    if (f && Math.abs(69 + 12 * Math.log2(f / 440) - midi) < 0.5) return Math.max(0, (x.byteOffset / 4 + (i - 2) * step) / 48000);
    i += 25;
  }
  throw new Error(`no ${midi} there`);
}
const techs = (who) => async () => {
  const dir = join(refs, "techs", `${who}_singlenotes`), file = join(dir, `${who}_singlenotes/audio/directinput/directinput_allsinglenotes.wav`);
  if (!existsSync(file)) { const zip = await fetched(`https://zenodo.org/api/records/14963133/files/${who}_singlenotes.zip/content`, join(refs, `techs/zip/${who}_singlenotes.zip`)); mkdirSync(dir, { recursive: true }); run("unzip", "-q", "-n", zip, "-d", dir); }
  return file;
};
const karo = (repo, branch, dir, file) => () => fetched(`https://raw.githubusercontent.com/sfzinstruments/karoryfer.${repo}/${branch}/${dir}/${file}`, join(refs, "karoryfer", repo + (dir.endsWith("electric") ? "-electric" : ""), file));
const all = async (row, notes) => { const out = []; for (const [who, note, source, seconds, vel, from, midi] of notes) out.push({ path: await cut(`${row}-${who}-${note}`.replaceAll(" ", "-"), source, seconds, from), vel, ...(midi && { midi }) }); return out; };

const FOLK = "Composite Chordophones/Folk Harp", TRANH = "Zithers/Dan Tranh/Normal";
const ROWS = {
  // (Each library counts octaves its own way, and a harp's third partial fools a pitch finder: their notes are said.)
  harp: () => [
    ...[["C1", 36], ["E1", 40], ["C2", 48], ["E2", 52], ["C3", 60], ["E3", 64], ["C4", 72], ["E4", 76], ["C5", 84]].map(([n, midi]) => ["folk", n, vcsl("harp", `EWHarp_Normal_${n}_v3_RR1.wav`, FOLK), 2.5, 0.8, 0, midi]),
    ...[["B1", 35], ["F2", 41], ["C3", 48], ["E3", 52], ["B3", 59], ["F4", 65], ["C5", 72], ["E5", 76], ["B5", 83]].map(([n, midi]) => ["concert", n, vsco(`Strings/Harp/KSHarp_${n}_mf.wav`), 2.5, 0.7, 0, midi]),
  ],
  "harp soft": () => [
    ...[["C2", 48], ["C3", 60], ["C4", 72], ["C5", 84]].map(([n, midi]) => ["folk", `${n}-soft`, vcsl("harp", `EWHarp_Normal_${n}_v2_RR1.wav`, FOLK), 2.5, 0.45, 0, midi]),
    ...[["C3", 48], ["B3", 59], ["C5", 72], ["B5", 83]].map(([n, midi]) => ["concert", n, vsco(`Strings/Harp/KSHarp_${n}_mf.wav`), 2.5, 0.6, 0, midi]),
  ],
  nylon: () => [
    ...["F2", "B2", "E3", "F4"].map((n) => ["spanish", n, pack("nylon", `${n}.flac`), 1.15, 0.7]),
    ["iowa", "42-ff", iowa("ff.sulE.E2B2"), 1.15, 0.85, 33.28], ["iowa", "47-ff", iowa("ff.sulE.E2B2"), 1.15, 0.85, 93.18],
    ["iowa", "52-ff", iowa("ff.sulD.D3B3"), 1.15, 0.85, 35.82], ["iowa", "66-ff", iowa("ff.sul_E.E4B4"), 1.15, 0.85, 13.81],
  ],
  "nylon kept": () => [
    ...[["A2", 45], ["D3", 50], ["G3", 55], ["D4", 62], ["A4", 69]].map(([n, midi]) => ["spanish", n, pack("nylon", `${n}.flac`), 1.15, 0.7, 0, midi]),
    ...[["sulA.A2B2", 46], ["sulA.C3B3", 51], ["sulG.G3B3", 57], ["sulB.C4B4", 62], ["sul_E.E4B4", 70]].map(([string, midi]) => ["iowa", `${midi}-ff`, iowa(`ff.${string}`), 1.15, 0.85, () => stands(iowa(`ff.${string}`), midi), midi]),
  ],
  "harp kept": () => [
    ...[["D2", 50], ["F#2", 54], ["G#3", 68], ["A#3", 70], ["D4", 74], ["F#4", 78]].map(([n, midi]) => ["folk", n, vcsl("harp", `EWHarp_Normal_${n}_v3_RR1.wav`, FOLK), 2.5, 0.8, 0, midi]),
    ...[["A2", 45], ["G3", 55], ["D4", 62], ["A4", 69], ["G5", 79]].map(([n, midi]) => ["concert", n, vsco(`Strings/Harp/KSHarp_${n}_mf.wav`), 2.5, 0.7, 0, midi]),
  ],
  steel: () => [...[40, 43, 46, 50, 53, 57, 60, 64, 67, 72, 76].map((m) => ["fss", `HV_${m}`, pack("steel", `HV_${m}.wav`), 2.2, 0.8]), ...[40, 50, 56, 72].map((m) => ["fss", `MV_${m}`, pack("steel", `MV_${m}.wav`), 2.2, 0.5])],
  koto: () => ["B1", "D#2", "F#2", "B2", "D#3", "F#3", "B3", "D#4", "F#4"].flatMap((n) => [["f", 0.7], ["mf", 0.5]].filter(([v]) => n !== "B2" || v === "f").map(([v, vel]) => ["tranh", `${n}_${v}`, vcsl("tranh", `${n}_${v}_1.wav`, TRANH), 3, vel])),
  clean: () => [
    ...["A2_s2_01", "D3_s3_01", "B3_s5_01", "C5_s6_01", "D3_s3_soft_01"].map((n) => ["fsbs", n, pack("direct", `bridge/${n}.flac`), 2.5, n.includes("soft") ? 0.4 : 0.8]),
    ...["P1", "P2"].flatMap((w) => [[45, w === "P1" ? 19.97 : 19.93], [50, 39.98], [59, 75.97], [64, 168]].filter(([m]) => m !== 59 || w === "P2").map(([m, at]) => [w, m, techs(w), 2.5, 0.7, at])),
  ],
  crunch: () => ["C2_s1_01", "A2_s2_01", "D3_s3_01", "B3_s5_01", "C5_s6_01", "C2_s1_soft_01", "D3_s3_soft_01", "B3_s5_soft_01"].flatMap((n) => ["dist1", "dist2"].map((k) => [k, n, pack(k, `bridge/${n}.flac`), 3, n.includes("soft") ? 0.4 : 0.8])),
  "steel kept": () => [
    ...[["e2", 40], ["a2", 45], ["a3", 57], ["eb4", 63], ["a4", 69], ["eb5", 75]].map(([n, midi]) => ["shiny", n, karo("shinyguitar", "master", "Samples/acoustic", `${n}_vl4_rr1_1.wav`), 3, 0.8, 0, midi]),
    ...[["e2", 40], ["a2", 45], ["a3", 57], ["eb4", 63], ["a4", 69], ["eb5", 75]].map(([n, midi]) => ["emily", n, karo("emilyguitar", "master", "notes", `${n}_f_rr1.wav`), 3, 0.8, 0, midi]),
  ],
  "steel kept soft": () => [["a2", 45], ["a3", 57], ["a4", 69]].flatMap(([n, midi]) => [["shiny", `${n}-soft`, karo("shinyguitar", "master", "Samples/acoustic", `${n}_vl2_rr1_1.wav`), 3, 0.4, 0, midi], ["emily", `${n}-soft`, karo("emilyguitar", "master", "notes", `${n}_p_rr1.wav`), 3, 0.35, 0, midi]]),
  "clean kept": () => [
    ...[["e3", 40], ["a3", 45], ["d4", 50], ["a4", 57], ["d5", 62], ["a5", 69]].map(([n, midi]) => ["black", n, karo("black-and-green-guitars", "main", "Samples/black/ord", `twang_${n}_f_rr1.wav`), 3, 0.8, 0, midi]),
    ...[["e2", 40], ["a2", 45], ["eb3", 51], ["a3", 57], ["eb4", 63], ["a4", 69]].map(([n, midi]) => ["shiny", n, karo("shinyguitar", "master", "Samples/electric", `${n}_vl4_rr1_2.wav`), 3, 0.8, 0, midi]),
  ],
  "bass kept finger": () => [["e2", "f", 28], ["a2", "f", 33], ["c3", "f", 36], ["eb3", "f", 39], ["a3", "f", 45], ["a2", "p", 33], ["eb3", "p", 39]].map(([n, how, midi]) => ["black", `${n}-${how}`, karo("black-and-blue-basses", "main", "Samples/darkblack/reg", `darkblack_${n}_${how}_rr1.wav`), 2.4, how === "f" ? 0.8 : 0.35, 0, midi]),
  "bass kept pick": () => [["e2", 28], ["a2", 33], ["c3", 36], ["eb3", 39], ["a3", 45]].map(([n, midi]) => ["blue", n, karo("black-and-blue-basses", "main", "Samples/babyblue/reg", `babyblue_${n}_f_rr1.wav`), 2.4, 0.75, 0, midi]),
  "bass finger": () => ["E", "F#", "G#", "A#", "C", "D"].map((n) => ["finger", n, pack("finger", `finger/${n}.flac`), 2.4, 0.7]),
  "bass pick": () => ["E", "F#", "G#", "A#", "C", "D"].map((n) => ["picked", n, pack("picked", `pick/${n}.flac`), 2.4, 0.7]),
};
const PLAYERS = { harp: harp(), "harp soft": harp(), "harp kept": harp(), nylon: nylon(), "nylon kept": nylon(), steel: steel(), koto: koto(), clean: clean(), crunch: guitar("crunch"), "steel kept": steel(), "steel kept soft": steel(), "clean kept": clean(), "bass kept finger": bass({ grit: 0 }), "bass kept pick": bass({ grit: 0, pick: true }), "bass finger": bass({ grit: 0 }), "bass pick": bass({ grit: 0, pick: true }) };
// (Only what is asked for is fetched.)
const only = process.argv.slice(3).filter((a) => !a.startsWith("--"));
export default await Promise.all(Object.entries(ROWS).filter(([name]) => !only.length || only.includes(name)).map(async ([name, notes]) => ({ name, player: PLAYERS[name], refs: await all(name, notes()), struck: true })));
