// node test/like.js FAMILY [NAME] [--all]: how like the real thing the players are.
//
// A family is a file in test/like/: what each player is held against, notes of
// real instruments (VSCO 2 Community Edition, CC0), fetched into refs/ when
// first asked for. They are measured, never played: nothing of them is in a song.
//
// Of each recorded note the pitch is found, the same note is played by our
// player, as long and as hard, and the two are set against each other: how loud
// each of 36 bands is at 26 moments from the stroke on, in dB, those that count
// more counting more. `mine` is that distance; `theirs` is the distance from
// one recording to another of the same instrument, which is as near as real
// ones are to each other. A `ratio` of 1 cannot be told from a recording by
// this measure; the aim is 1.5 or less.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { wav } from "../engine/wav.js";

export const RATE = 48000;
const here = fileURLToPath(new URL("..", import.meta.url));
const FROM = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/";
const N = 4096;
const BANDS = 36, LOW = 40, HIGH = 14000;
const MOMENTS = Array.from({ length: 26 }, (_, i) => 0.004 * (4 / 0.004) ** (i / 25));

/** A recording that is not to be had now. */
export class OutOfReach extends Error {}
/** What was asked for in vain: it is not asked for again. */
const refused = new Set();
/** Fetches a recording into `file`. Who is told to wait does so, once, for as long as he is told (two minutes at most). */
async function fetched(path, file) {
  const url = FROM + path.split("/").map(encodeURIComponent).join("/");
  let answer = refused.has(path) ? null : await fetch(url);
  if (answer?.status === 429) {
    const seconds = Math.min(120, Number(answer.headers.get("retry-after")) || 60);
    console.log(`  told to wait: ${seconds} s`);
    await new Promise((done) => setTimeout(done, seconds * 1000));
    answer = await fetch(url);
  }
  if (!answer?.ok) { refused.add(path); throw new OutOfReach(`${path}: ${answer?.status ?? "refused before"}`); }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, new Uint8Array(await answer.arrayBuffer()));
}
/** A recording as one channel, from where it begins. */
export async function real(path) {
  const file = path.startsWith("/") ? path : join(here, "refs", path);
  if (!existsSync(file)) await fetched(path, file);
  const { stdout, stderr } = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { maxBuffer: 2 ** 29 });
  if (!stdout?.length) throw new Error(`${path}: ${stderr}`);
  return onset(new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3))));
}

/** A sound from the moment it is first heard. */
export function onset(x) {
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  let at = 0;
  while (at < x.length && Math.abs(x[at]) < peak * 0.02) at++;
  return x.subarray(Math.max(0, at - 48));
}

/** The pitch of a note in Hz (nothing if it has none), by how it repeats. */
export function pitchOf(x, low = 25, high = 4500) {
  const from = Math.min(Math.round(0.15 * RATE), Math.max(0, x.length - 8192)), n = 4096;
  const s = x.subarray(from, from + 2 * n);
  if (s.length < 2 * n) return null;
  // (The square difference function, normalised: the first deep dip is the period.)
  const top = Math.min(n - 1, Math.floor(RATE / low));
  const d = new Float64Array(top + 1);
  let sum = 0;
  for (let t = 1; t <= top; t++) {
    let e = 0;
    for (let i = 0; i < n; i++) e += (s[i] - s[i + t]) ** 2;
    sum += e;
    d[t] = sum ? (e * t) / sum : 1;
  }
  const first = Math.max(2, Math.floor(RATE / high));
  let best = first;
  for (let t = first; t < top; t++) {
    if (d[t] < 0.18 && d[t] <= d[t - 1] && d[t] <= d[t + 1]) { best = t; break; }
    if (d[t] < d[best]) best = t;
  }
  if (d[best] > 0.5) return null;
  const [a, b, c] = [d[best - 1], d[best], d[best + 1] ?? 1];
  return RATE / (best + (a - c) / (2 * (a - 2 * b + c) || 1));
}

export function spectrum(x, at) {
  const re = new Float64Array(N), im = new Float64Array(N);
  // (A short look at the stroke, a long one after it.)
  const n = Math.min(N, Math.max(256, Math.round(at * RATE * 1.6)));
  const from = Math.max(0, Math.round(at * RATE) - (n >> 2));
  for (let i = 0; i < n; i++) re[i] = (x[from + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
  for (let len = 2; len <= N; len <<= 1) for (let i = 0; i < N; i += len) for (let k = 0, h = len / 2; k < h; k++) {
    const w = (-2 * Math.PI * k) / len, [c, s] = [Math.cos(w), Math.sin(w)], a = i + k, b = a + h;
    const xr = re[b] * c - im[b] * s, xi = re[b] * s + im[b] * c;
    re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
  }
  const out = new Float64Array(BANDS);
  for (let i = 1; i < N / 2; i++) {
    const f = (i * RATE) / N;
    // (Spread over two neighbours, so that a partial on an edge does not jump.)
    const k = (BANDS * Math.log(f / LOW)) / Math.log(HIGH / LOW) - 0.5;
    if (k < 0 || k >= BANDS - 1) continue;
    const j = Math.floor(k), p = (re[i] ** 2 + im[i] ** 2) / n;
    out[j] += p * (1 - (k - j)); out[j + 1] += p * (k - j);
  }
  return out.map((v) => 10 * Math.log10(v + 1e-14));
}

/** How a note unfolds: its bands at each moment, its loudest at 0 dB. */
export function unfolds(x) {
  const all = MOMENTS.map((t) => spectrum(x, t));
  const top = Math.max(...all.map((s) => Math.max(...s)));
  return all.map((s) => s.map((v) => Math.max(-70, v - top)));
}
export function distance(a, b) {
  let [sum, all] = [0, 0];
  a.forEach((s, i) => s.forEach((v, k) => { const w = Math.max(0, Math.max(v, b[i][k]) + 60) / 60; sum += w * Math.min(40, Math.abs(v - b[i][k])); all += w; }));
  return sum / all;
}
/** A sound so many times higher (and shorter): one recording at another's pitch. */
const at = (x, k) => Float32Array.from({ length: Math.floor(x.length / k) - 1 }, (_, i) => { const p = i * k, j = p | 0; return x[j] + (x[j + 1] - x[j]) * (p - j); });
/** Seconds a note is held: until it falls away for good. */
function held(x) {
  const n = 2400, level = [];
  for (let i = 0; i + n <= x.length; i += n) { let e = 0; for (let k = 0; k < n; k++) e += x[i + k] ** 2; level.push(Math.sqrt(e / n)); }
  const top = Math.max(...level);
  return (Math.max(1, level.findLastIndex((v) => v > top * 0.25)) * n) / RATE;
}

/** One note of a player, dry and alone. */
export function plays(of, { midi, vel = 0.75, seconds = 2, total = seconds + 2, heat = 0.7, ...more }) {
  const inst = of.make({ rate: RATE, bpm: 120 });
  const e = { f: 0, n: Math.round(seconds * RATE), p: 0, vel, heat, midi, ...more };
  inst.ready?.([e]);
  const n = Math.round(total * RATE), L = new Float32Array(n), R = new Float32Array(n);
  inst.note(e);
  for (let i = 0; i < n; i += 128) inst.run(L, R, i, Math.min(n, i + 128));
  return onset(L.map((v, i) => (v + R[i]) / 2));
}

/** `{ name, player, refs: [path or { path, vel, hit, ... }], struck }`: a row for each note, and their mean (none, and what is `missing`, if a recording is out of reach). */
export async function compare(row, how = {}) {
  try { return await compared(row, how); } catch (e) {
    // (A row that cannot be had whole is left out: some of it would be another measure.)
    if (!(e instanceof OutOfReach)) throw e;
    return { name: row.name, rows: [], mine: NaN, theirs: NaN, ratio: NaN, missing: e.message };
  }
}
async function compared({ name, player, refs, struck = false, ...how }, { save = false }) {
  const notes = [];
  for (const r of typeof refs === "function" ? await refs() : refs) {
    const { path, ...said } = typeof r === "string" ? { path: r } : r;
    const x = await real(path);
    const hz = said.hit ? null : said.midi ? 440 * 2 ** ((said.midi - 69) / 12) : pitchOf(x);
    if (!said.hit && !hz) { console.log(`  ${path}: no pitch found, say its midi`); continue; }
    notes.push({ path, said, x, hz, seen: unfolds(x) });
  }
  const rows = notes.map((n, i) => {
    const midi = n.hz ? 69 + 12 * Math.log2(n.hz / 440) : undefined;
    const seconds = n.said.seconds ?? (struck ? n.x.length / RATE : held(n.x));
    const mine = plays(player, { midi, seconds, ...how, ...n.said, total: Math.min(6, n.x.length / RATE + 0.1) });
    if (save) { const dir = join(here, "out", "like"); mkdirSync(dir, { recursive: true }); for (const [who, y] of [["ours", mine], ["real", n.x]]) { let p = 0; for (const v of y) p = Math.max(p, Math.abs(v)); const z = y.map((v) => (0.7 * v) / (p || 1)); writeFileSync(join(dir, `${name}-${i}-${who}.wav`), new Uint8Array(wav([[z, z]], RATE))); } }
    // The nearest other recording, brought to this one's pitch if it is no more than three semitones off.
    let theirs = Infinity;
    for (const o of notes) {
      if (o === n) continue;
      const k = n.hz && o.hz ? n.hz / o.hz : 1;
      if (k > 1.2 || k < 0.83) continue;
      theirs = Math.min(theirs, distance(n.seen, Math.abs(k - 1) < 0.002 ? o.seen : unfolds(at(o.x, k))));
    }
    return { path: n.path, midi, mine: distance(n.seen, unfolds(mine)), theirs };
  });
  const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
  const told = rows.filter((r) => Number.isFinite(r.theirs));
  return { name, rows, mine: mean(rows.map((r) => r.mine)), theirs: told.length ? mean(told.map((r) => r.theirs)) : NaN, ratio: told.length ? mean(told.map((r) => r.mine)) / mean(told.map((r) => r.theirs)) : NaN };
}

// (Not awaited here: a family's file may import this one.)
async function main() {
  const [family, only] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const { default: all } = await import(`./like/${family}.js`);
  for (const one of all.filter((o) => !only || o.name === only)) {
    const r = await compare(one, { save: process.argv.includes("--save") });
    if (r.missing) { console.log(`${r.name.padEnd(16)} left out: ${r.missing}`); continue; }
    console.log(`${r.name.padEnd(16)} mine ${r.mine.toFixed(1)}  theirs ${r.theirs.toFixed(1)}  ratio ${r.ratio.toFixed(2)}`);
    if (process.argv.includes("--all")) for (const x of r.rows) console.log(`    ${(x.midi?.toFixed(1) ?? "-").padStart(6)}  mine ${x.mine.toFixed(1)}  theirs ${x.theirs.toFixed(1)}  ${x.path}`);
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
