// What the violin family is held against. Different instruments of each kind: VSCO 2's,
// and two each of the University of Iowa's (free for any use), one of 1997 and one of
// 2012. Soft and loud are rows of their own, and no two notes of one instrument in a row
// are within three semitones, so that `theirs` is from one instrument to another. (Only of
// sections and of bouncing bows there is one of each: there it is one take to the next.)
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cello, contrabass, erhu, strings, viola, violin } from "../../players/bowed.js";
import { wav } from "../../engine/wav.js";
import { OutOfReach } from "../like.js";

const here = fileURLToPath(new URL("../../refs/iowa/", import.meta.url));
const RATE = 48000;
const FROM = "https://theremin.music.uiowa.edu/sound%20files/";
async function fetched(url, file) {
  if (existsSync(file)) return file;
  const answer = await fetch(FROM + url.split("/").map(encodeURIComponent).join("/"));
  if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, new Uint8Array(await answer.arrayBuffer()));
  return file;
}
/** One note of 2012, a file each. */
const single = (dir, name) => fetched(`MIS Pitches - 2014/Strings/${dir}/${name}.stereo.aif`, join(here, "single", `${name}.stereo.aif`));
function heard(file) {
  const { stdout } = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { maxBuffer: 2 ** 29 });
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3)));
}
/** How unlike a note of `midi` it is, and what it is nearest to: how little like itself after one period of that, less how little after a part of one. */
function unlike(x, midi) {
  const n = 6000, at = Math.min(x.length >> 2, Math.max(0, x.length - 9000)), off = (t) => { let [e, all] = [0, 1e-12]; for (let i = at; i < at + n; i++) { const [a, b] = [x[i] ?? 0, x[i + t] ?? 0]; e += (a - b) ** 2; all += a * a + b * b; } return e / all; };
  let [whole, half, near] = [2, 2, midi];
  for (let c = -80; c <= 80; c += 8) { const t = RATE / (440 * 2 ** ((midi - 69 + c / 100) / 12)); const e = off(Math.round(t)); if (e < whole) { whole = e; near = midi + c / 100; } for (const k of [2, 3, 5]) half = Math.min(half, off(Math.round(t / k))); }
  return { off: whole - 0.5 * Math.min(1, half), midi: near };
}
/** One note out of a run of 1997, cut where it is loud, and its long tail left out. */
async function out(dir, run, midi) {
  const file = join(here, "cut", `${run}-${midi}.wav`);
  if (existsSync(file)) return file;
  const x = heard(await fetched(`MIS/Strings/${dir}/${run}.aiff`, join(here, "old", `${run}.aiff`)));
  const n = 480, level = Float64Array.from({ length: Math.floor(x.length / n) }, (_, i) => { let e = 0; for (let k = 0; k < n; k++) e += x[i * n + k] ** 2; return 10 * Math.log10(e / n + 1e-12); });
  // (Over the tape's own noise, where that is near: a soft bass is hardly over it.)
  const all = level.filter((v) => v > -100).sort(), at = (p) => all[Math.floor(all.length * p)], least = Math.max(at(0.9) - 30, at(0.04) + 6);
  let best = null;
  for (let i = 0; i < level.length; i++) {
    if (level[i] < least) continue;
    let j = i, last = i;
    for (; j < level.length && j - last < 20; j++) if (level[j] > least) last = j;
    if (last - i > 100) {
      const y = x.subarray(Math.max(0, i - 2) * n, Math.min(level.length, last + 60) * n), { off } = unlike(y, midi);
      if (!best || off < best.off) best = { off, y };
    }
    i = j;
  }
  if (!best) throw new Error(`${run}: nothing is heard in it`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, new Uint8Array(wav([[best.y, best.y]], RATE)));
  return file;
}
/** A file out of an archive that is fetched whole, once: `tar` or `unzip` takes it out. */
const refs = fileURLToPath(new URL("../../refs/", import.meta.url));
const ARCHIVES = {
  tinysol: { url: "https://zenodo.org/api/records/3685367/files/TinySOL.tar.gz/content", as: "TinySOL.tar.gz", open: ["tar", "xzf"], only: ["--wildcards", "./Strings/*"] },
  erhupt: { url: "https://zenodo.org/api/records/4320991/files/ErhuPT.zip/content", as: "ErhuPT.zip", open: ["unzip", "-qo"], only: ["*11 classes*"] },
};
const opened = {};
async function packed(name, file) {
  const dir = join(refs, name), path = join(dir, file);
  if (existsSync(path)) return path;
  await (opened[name] ??= (async () => {
    const { url, as, open: [how, ...flags], only } = ARCHIVES[name], archive = join(dir, as);
    mkdirSync(dir, { recursive: true });
    if (!existsSync(archive)) {
      let answer = await fetch(url, { headers: { "User-Agent": "curl/8.7.1" } });
      if (answer.status === 429) {
        const seconds = Math.min(60, Number(answer.headers.get("retry-after")) || 15);
        await new Promise((done) => setTimeout(done, seconds * 1000));
        answer = await fetch(url, { headers: { "User-Agent": "curl/8.7.1" } });
      }
      if (!answer.ok) throw new OutOfReach(`${url}: ${answer.status}`);
      writeFileSync(archive, new Uint8Array(await answer.arrayBuffer()));
    }
    spawnSync(how, [...flags, archive, ...only], { cwd: dir });
  })());
  if (!existsSync(path)) throw new Error(`${name} has no ${file}`);
  return path;
}
/** The pitch a file's name says (`up` octaves over that: not all count them alike). */
const said = (name, up = 0) => { const [, letter, sharp, octave] = /(?:^|[_.])([A-G])([#b]?)(\d)/.exec(name); return 12 * (Number(octave) + 1 + up) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[letter] + (sharp === "#" ? 1 : sharp ? -1 : 0); };
const vsco = (dir, all, vel, up = 1) => all.map((n) => ({ path: `Strings/${dir}${n}.wav`, vel, midi: said(n, up) }));
const runs = (dir, all, vel) => Promise.all(all.map(async ([run, midi]) => { const path = await out(dir, run, midi); return { path, vel, midi: unlike(heard(path), midi).midi }; }));
const singles = (dir, all, vel) => Promise.all(all.map(async (n) => ({ path: await single(dir, n), vel, midi: said(n.replace(/.*sul/, "")) })));
/** Notes of TinySOL: one of each name, whatever string it is on (`N`: as it was played, not put in tune after). */
const sol = async (dir, short, notes) => {
  const at = `Strings/${dir}/ordinario`;
  await packed("tinysol", `${at}/.`);
  const all = readdirSync(join(refs, "tinysol", at)).sort();
  return Object.entries(notes).flatMap(([force, names]) => names.map((name) => {
    const these = all.filter((f) => f.startsWith(`${short}-ord-${name}-${force}-`)), file = these.find((f) => f.endsWith("-N.wav")) ?? these[0];
    if (!file) throw new Error(`TinySOL has no ${dir} ${name} ${force}`);
    return { path: join(refs, "tinysol", at, file), vel: { pp: 0.3, mf: 0.6, ff: 0.95 }[force], midi: said(name) };
  }));
};
const violins = (d) => [[`Violin.arco.${d}.sulG.G3B3`, 55], [d === "pp" ? "Violin.arco.pp.sulG.B3Ab4" : d === "mf" ? "Violin.arco.mf.sulG.B3B4" : "Violin.arco.ff.sulG.C4Eb5", 60], [d === "pp" ? "Violin.arco.pp.sulD.D4Bb4" : d === "mf" ? "Violin.arco.mf.sulD.D4A4" : "Violin.arco.ff.sulD.D4B4", 65], [`Violin.arco.${d}.sulA.A4B4`, 70], [d === "pp" ? "Violin.arco.pp.sulE.E5A5" : `Violin.arco.${d}.sulE.E5B5`, 77], [d === "pp" ? "Violin.arco.pp.sulE.A5G6" : `Violin.arco.${d}.sulE.C6Gb7`, 84]];
const violas = (d) => [[`Viola.arco.sulC.${d}.C3B3`, 48], [`Viola.arco.sulC.${d}.C3B3`, 53], [`Viola.arco.sulG.${d}.G3B3`, 57], [d === "pp" ? "Viola.arco.sulG.pp.Db4B4" : `Viola.arco.sulG.${d}.C4B4`, 62], [`Viola.arco.sulD.${d}.D4B4`, 67], [`Viola.arco.sulA.${d}.C5B5`, 74], [`Viola.arco.sulA.${d}.C5B5`, 81]];
const cellos = (d) => [[`Cello.arco.${d}.sulC.C2${{ pp: "Gb2", mf: "Ab2", ff: "A2" }[d]}`, 37], [`Cello.arco.${d}.sulC.C2${{ pp: "Gb2", mf: "Ab2", ff: "A2" }[d]}`, 42], [d === "ff" ? "Cello.arco.ff.sulG.B2Bb3" : `Cello.arco.${d}.sulG.B2A3`, 48], [`Cello.arco.${d}.sulD.D3B3`, 53], [`Cello.arco.${d}.sulA.A3B3`, 58], [`Cello.arco.${d}.sulA.C4${{ pp: "Bb4", mf: "C5", ff: "B4" }[d]}`, 65]];
const basses = (d) => [[`Bass.arco.${d}.sulE.E1B1`, 29], [`Bass.arco.${d}.sulA.A1B1`, 34], [`Bass.arco.${d}.sulA.C2B2`, 39], [`Bass.arco.${d}.sulD.D2B2`, 44], [`Bass.arco.${d}.sulG.C3B3`, 51]];
const row = (name, player, struck, ...refs) => ({ name, player, struck, refs: async () => (await Promise.all(refs.map((r) => (typeof r === "function" ? r() : r)))).flat() });
const [VL, VA, VC, CB] = ["Violin", "Viola", "Cello", "Double Bass"];

export default [
  row("violin-soft", violin(), false, vsco("Solo Violin/Arco Vib/LLVln_ArcoVib_", ["G3_p", "C4_p", "E4_p", "A4_p", "E5_p", "C6_p", "G6_p"], 0.4, 0), () => runs("violin", violins("pp"), 0.25)),
  row("violin-loud", violin(), false, vsco("Solo Violin/Arco Vib/LLVln_ArcoVib_", ["G3_f", "C4_f", "E4_f", "A4_f", "E5_f", "C6_f", "G6_f"], 0.85, 0), () => runs("violin", violins("ff"), 0.95), () => singles(VL, ["G.G3", "G.C4", "D.F4", "A.Bb4", "E.F5", "E.C6", "E.G6"].map((n) => `Violin.arco.ff.sul${n}`), 0.95)),
  row("viola-loud", viola(), false, () => runs("viola", violas("ff"), 0.95), () => singles(VA, ["C.C3", "C.F3", "G.A3", "G.D4", "D.G4", "A.D5", "A.A5"].map((n) => `Viola.arco.ff.sul${n}`), 0.95)),
  row("cello-loud", cello(), false, () => runs("cello", cellos("ff"), 0.95), () => singles(VC, ["C.Db2", "C.Gb2", "G.C3", "D.F3", "A.Bb3", "A.F4"].map((n) => `Cello.arco.ff.sul${n}`), 0.95)),
  row("bass-soft", contrabass(), false, vsco("Solo Contrabass/SusVib/BKCtbss_SusVib_", ["F#0_v1_rr1", "A#0_v1_rr1", "D1_v1_rr1", "A1_v1_rr1", "E2_v1_rr1"], 0.4), () => runs("doublebass", basses("pp"), 0.3)),
  row("bass-loud", contrabass(), false, vsco("Solo Contrabass/SusVib/BKCtbss_SusVib_", ["F#0_v3_rr1", "A#0_v3_rr1", "D1_v3_rr1", "A1_v3_rr1", "E2_v3_rr1"], 0.85), () => runs("doublebass", basses("ff"), 0.95), () => singles(CB, ["E.F1", "A.Bb1", "A.Eb2", "D.Ab2", "G.Eb3"].map((n) => `Bass.arco.ff.sul${n}`), 0.95)),
  row("violin-pizz", violin(), true, vsco("Solo Violin/Pizz/LLVln_Pizz_", ["G3_f_RR1", "C4_f_RR1", "E4_f_RR1", "A4_f_RR1", "E5_f_RR1", "A5_f_RR1"], 0.85, 0).map((r) => ({ ...r, tone: "pizz" })), () => singles(VL, ["G.G3", "G.C4", "D.F4", "A.Bb4", "E.F5"].map((n) => `Violin.pizz.ff.sul${n}`), 0.95).then((all) => all.map((r) => ({ ...r, tone: "pizz" })))),
  row("bass-pizz", contrabass(), true, vsco("Solo Contrabass/Pizz/BKCtbss_Pizz_", ["F#0_v3_rr1", "A#0_v3_rr1", "D1_v1_rr1", "A1_v1_rr1"], 0.8).map((r) => ({ ...r, tone: "pizz" })), () => singles(CB, ["E.F1", "A.Bb1", "A.Eb2", "D.Ab2"].map((n) => `Bass.pizz.ff.sul${n}`), 0.95).then((all) => all.map((r) => ({ ...r, tone: "pizz" })))),
  row("violin-spic", violin(), false, vsco("Solo Violin/spic/LLVln_spic_", ["G2_v2_rr1", "G2_v2_rr2", "C3_v2_rr1", "C3_v2_rr2", "A3_v2_rr1", "A3_v2_rr2", "E4_v2_rr1", "E4_v2_rr2"], 0.85).map((r) => ({ ...r, tone: "spic" }))),
  row("violins", strings("violin"), false, vsco("Violin Section/susVib/VlnEns_susVib_", ["G2_v1", "B2_v1", "D3_v1", "F#3_v1", "A3_v1", "C4_v1", "E4_v1", "G4_v1", "B4_v1"], 0.5)),
  row("violas", strings("viola"), false, vsco("Viola Section/susvib/ViolaEns_susvib_", ["C2_v2_1", "E2_v2_1", "G2_v2_1", "B2_v2_1", "D3_v2_1", "F3_v2_1", "A3_v2_1", "C4_v2_1"], 0.85)),
  row("cellos", strings("cello"), false, vsco("Cello Section/susvib/susvib_", ["C1_v3_1", "E1_v3_1", "G1_v3_1", "B1_v3_1", "D2_v3_1", "F2_v3_1", "A2_v3_1", "C3_v3_1"], 0.85)),
  // Kept back: nothing is fitted to these, and what is tuned is not tuned by them. TinySOL's instruments and
  // players (IRCAM, CC BY), at three degrees of force, against Iowa's; and the test half of a dataset of erhu
  // playing (ErhuPT, CC BY): another player and a darker erhu than the half the box is fitted to.
  row("kept-violin", violin(), false, () => sol("Violin", "Vn", { pp: ["G3", "D4", "A#4", "F5", "C6"], mf: ["A3", "E4", "B4", "F#5", "D6"], ff: ["G3", "D4", "A#4", "F5", "C6"] })),
  row("kept-viola", viola(), false, () => sol("Viola", "Va", { pp: ["C3", "G3", "D4", "A4", "E5"], mf: ["D3", "A3", "E4", "B4", "F#5"], ff: ["C3", "G3", "D4", "A4", "E5"] })),
  row("kept-cello", cello(), false, () => sol("Violoncello", "Vc", { pp: ["C2", "G2", "D3", "A3", "E4"], mf: ["D2", "A2", "E3", "B3", "F#4"], ff: ["C2", "G2", "D3", "A3", "E4"] })),
  row("kept-bass", contrabass(), false, () => sol("Contrabass", "Cb", { pp: ["E1", "A1", "D2", "G2", "D3"], mf: ["F#1", "B1", "E2", "A2", "E3"], ff: ["E1", "A1", "D2", "G2", "D3"] })),
  row("kept-erhu", erhu(), false, () => Promise.all([["detache_02", 63.7], ["detache_04", 66.6], ["detache_05", 69], ["detache_07", 72.5], ["detache_15", 75.4], ["detache_10", 66.9], ["detache_14", 73.7], ["detache_19", 70.8]].map(async ([n, midi]) => ({ path: await packed("erhupt", `test_data/11 classes/detache/${n}.wav`), vel: 0.7, midi })))),
];
