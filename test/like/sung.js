// node test/like.js sung: those who sing against twenty real singers.
// node test/like/sung.js: the same players against what was measured of real ones.
//
// The recordings are VocalSet (Wilkins and others 2018, CC BY 4.0,
// zenodo.org/records/1193957): one note each of different singers, so `theirs`
// is how far one person is from the nearest other. `VOCALSET` says where its
// files lie; without it they are looked for in refs/vocalset/. They are only
// measured. What is cut from them is written to out/, which is ignored.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { wav } from "../../engine/wav.js";
import { Svf } from "../../players/dsp.js";
import { singer } from "../../players/sung.js";
import { RATE, plays } from "../like.js";

const root = fileURLToPath(new URL("../..", import.meta.url));
const FROM = process.env.VOCALSET ?? join(root, "refs", "vocalset");
/** Where each note lies in its file: `singer-manner-vowel-note`: [midi as sung, from, to] in seconds. */
const CUTS = JSON.parse(readFileSync(new URL("./sung.json", import.meta.url)));

function cut(name) {
  const [who, how, vowel] = name.split("-"), [, from, to] = CUTS[name];
  const file = join(root, "out", "sung", `${name}.wav`), whole = join(FROM, `${who}_long_tones-${how}_${vowel}.wav`);
  if (existsSync(file) || !existsSync(whole)) return existsSync(file) ? file : whole;
  mkdirSync(join(root, "out", "sung"), { recursive: true });
  const { stdout } = spawnSync("ffmpeg", ["-v", "error", "-ss", String(from), "-to", String(to), "-i", whole, "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { maxBuffer: 2 ** 28 });
  const x = new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3)));
  let top = 0;
  for (const v of x) top = Math.max(top, Math.abs(v));
  const y = x.map((v) => (0.7 * v) / (top || 1));
  writeFileSync(file, new Uint8Array(wav([[y, y]], RATE)));
  return file;
}
const VOICE = { "f-60": "alto", "f-72": "soprano", "f-77": "soprano", "m-48": "bass", "m-60": "tenor", "m-65": "tenor" };
const VEL = { forte: 0.9, pp: 0.25 };
const groups = {};
for (const name of Object.keys(CUTS)) {
  const [who, how, vowel, note] = name.split("-");
  (groups[`${VOICE[`${who[0]}-${note}`]}-${vowel}${how === "pp" ? "-soft" : ""}-${note}`] ??= []).push(name);
}
export default Object.entries(groups).filter(([, all]) => all.length > 2).map(([name, all]) => {
  const [, how, vowel, note] = all[0].split("-");
  return { name, player: singer(VOICE[`${all[0][0]}-${note}`], { vowel }), refs: all.map((n) => ({ path: cut(n), midi: CUTS[n][0], vel: VEL[how] })) };
});

// ---- Measured targets ----

const power = (x, f, a, b) => { let [p, q] = [0, 0]; for (let i = a; i < b; i++) { const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - a)) / (b - a)), t = (2 * Math.PI * f * i) / RATE; p += x[i] * w * Math.cos(t); q += x[i] * w * Math.sin(t); } return p * p + q * q; };
const band = (x, low, high, a, b) => { let s = 0; for (let f = low; f < high; f += 8) s += power(x, f, a, b); return 10 * Math.log10(s + 1e-20); };
/** `[seconds, Hz]` of each period: where its first partial, let through alone, goes up through nothing. */
function periods(x, f) {
  const out = [], first = [0, 1].map(() => { const s = new Svf(RATE); s.set(f, 1.5); return s; });
  let [c, last] = [0, null];
  for (let i = 0; i < x.length; i++) { const was = c; first[0].run(x[i]); first[1].run(first[0].band); c = first[1].band; if (was <= 0 && c > 0) { const at = i - c / (c - was); if (last !== null) out.push([at / RATE, RATE / (at - last)]); last = at; } }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const say = (what, ours, target, who) => console.log(`${what.padEnd(46)} ${String(ours).padStart(14)}   ${target.padEnd(16)} ${who}`);
  console.log(`${"".padEnd(46)} ${"ours".padStart(14)}   target`);
  for (const [type, midi] of [["soprano", 72], ["alto", 64], ["tenor", 60], ["bass", 48]]) {
    const f = 440 * 2 ** ((midi - 69) / 12);
    const cents = (x) => periods(x, f).filter(([, h]) => Math.abs(h / f - 1) < 0.2).map(([t, h]) => [t, 1200 * Math.log2(h / f)]);
    const c = cents(plays(singer(type), { midi, vel: 0.8, seconds: 4 })), part = (a, b) => c.filter(([t]) => t > a && t < b).map(([, v]) => v).sort((p, q) => p - q);
    const wide = (v) => (v.at(Math.floor(v.length * 0.97)) - v.at(Math.floor(v.length * 0.03))) / 2;
    const held = c.filter(([t]) => t > 1.5 && t < 3.8), mean = held.reduce((s, [, v]) => s + v, 0) / held.length;
    let [best, rate] = [0, 0];
    for (let r = 3; r < 9; r += 0.05) { let [p, q] = [0, 0]; for (const [t, v] of held) { p += (v - mean) * Math.cos(2 * Math.PI * r * t); q += (v - mean) * Math.sin(2 * Math.PI * r * t); } if (p * p + q * q > best) [best, rate] = [p * p + q * q, r]; }
    say(`${type}: vibrato, a second`, rate.toFixed(1), "4.8-5.5", "VocalSet; near 5 in choirs: Cuesta and others 2018");
    say(`${type}: its width, cents either way`, wide(part(1.5, 3.8)).toFixed(0), "41-130", "VocalSet; 100 in lieder: Johnson-Read and Schubert 2010");
    say(`${type}: in the first 0.2 s, of that`, (wide(part(0.06, 0.2)) / wide(part(1.5, 3.8))).toFixed(2), "under 0.5", "it begins late: Johnson-Read and Schubert 2010");
  }
  const [a, b] = [0.8 * RATE, 1.2 * RATE];
  for (const type of ["tenor", "bass"]) {
    const [soft, hard] = [0.25, 0.95].map((vel) => plays(singer(type), { midi: type === "tenor" ? 57 : 48, vel, seconds: 1.5 }));
    say(`${type}: 2.4-3.6 kHz under 0-1 kHz, dB`, (band(hard, 80, 1000, a, b) - band(hard, 2400, 3600, a, b)).toFixed(0), "5-22", "VocalSet, messa di voce, five men");
    const [low, high] = [[80, 1000], [2400, 3600]].map(([p, q]) => band(hard, p, q, a, b) - band(soft, p, q, a, b));
    say(`${type}: louder by 10 dB, 3 kHz rises by`, ((10 * high) / low).toFixed(0), "11-22", "the same men");
  }
}
