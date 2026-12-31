// node test/lab/bodies.js OTHER [ROW...]: what test/like.js cannot see of a plucked note (its bands are 2.8 semitones wide), here and in another
// checkout, against the recordings of test/like/plucked.js:
//   between   how loud what lies between a note's partials is, by band, in its first third of a second: wood, a finger, other strings
//   dies      how much of that is gone a third of a second later: how long the wood rings
//   falls     how fast all of the note falls, by band, to 0.4 s and to 1 s
//   beats     how far its first four partials stray from an even fall (dB)
//   uneven    how unlike its partials are to their neighbours (dB): each fret its own colour
// All in dB apart from the recording; `theirs` is from one instrument to another. `beats` and `uneven` are told as they are: theirs, before, now.
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { distance, pitchOf, plays, real, unfolds } from "../like.js";

const RATE = 48000, N = 16384, BANDS = Array.from({ length: 9 }, (_, i) => 80 * 2 ** (0.75 * i)), dB = (p) => 10 * Math.log10(p + 1e-16), known = (all) => all.filter(Number.isFinite), mean = (all) => (all.length ? all.reduce((a, b) => a + b, 0) / all.length : NaN);
/** The powers of `n` samples (a power of two) from `from` on. */
function powers(x, from, n) {
  const re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < n; i++) re[i] = (x[from + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
  for (let h = 1; h < n; h *= 2) for (let k = 0; k < h; k++) {
    const c = Math.cos((Math.PI * k) / h), s = -Math.sin((Math.PI * k) / h);
    for (let i = k; i < n; i += 2 * h) { const j = i + h, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b; }
  }
  return Float64Array.from({ length: n / 2 }, (_, i) => (re[i] ** 2 + im[i] ** 2) / n);
}
/** Where a note's partials lie: each looked for where the two before it point. */
function partials(p, f) {
  const width = RATE / N, out = [];
  for (let at = f, was = 0; at < 5300;) {
    const [a, b] = [-1, 1].map((s) => Math.round((at + s * Math.min(0.03 * at, 0.2 * f)) / width));
    let best = a;
    for (let i = a; i <= b; i++) if (p[i] > p[best]) best = i;
    const is = best * width;
    out.push(is); [at, was] = [is + Math.max(0.97 * f, Math.min(1.1 * f, is - was)), is];
  }
  return out;
}
/** All that is measured of a note whose pitch is `f`. */
export function seen(x, f) {
  const early = powers(x, 480, N), late = powers(x, 480 + N, N), at = partials(early, f), all = early.reduce((a, b) => a + b, 0), width = RATE / N;
  const off = new Uint8Array(N / 2).fill(1);
  for (const h of at) for (let i = Math.max(0, Math.floor((h - 13) / width)); i <= (h + 13) / width; i++) off[i] = 0;
  const wood = (p) => BANDS.slice(1).map((to, b) => { let [sum, n] = [0, 0]; for (let i = Math.ceil(BANDS[b] / width); i < to / width; i++) if (off[i]) { sum += p[i]; n++; } return n > 3 ? dB(sum / n / all) : NaN; });
  const [first, then] = [wood(early), wood(late)];
  const bands = (t) => { const p = powers(x, Math.round(t * RATE), 4096); return BANDS.slice(1).map((to, b) => { let sum = 0; for (let i = Math.ceil((BANDS[b] / RATE) * 4096); i < (to / RATE) * 4096; i++) sum += p[i]; return dB(sum / all); }); };
  const [a, b, c] = [0.08, 0.4, 1].map(bands), long = x.length > 1.1 * RATE;
  // (Only what is loud enough to be told from the room it was recorded in.)
  const falls = a.flatMap((v, k) => (v > -45 ? [Math.min(40, v - b[k]), long ? Math.min(40, v - c[k]) : NaN] : [NaN, NaN]));
  const beats = mean([1, 2, 3, 4].map((h) => at[h - 1]).filter((h) => h < 4000).map((h) => {
    const y = Array.from({ length: 22 }, (_, i) => { let [p, q] = [0, 0]; const n = 3840, o = Math.round((0.1 + 0.04 * i) * RATE); for (let j = 0; j < n; j++) { const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * j) / n); p += (x[o + j] ?? 0) * w * Math.cos((2 * Math.PI * h * j) / RATE); q += (x[o + j] ?? 0) * w * Math.sin((2 * Math.PI * h * j) / RATE); } return dB(p * p + q * q); });
    const m = mean(y), slope = y.reduce((s, v, i) => s + (i - 10.5) * (v - m), 0) / y.reduce((s, _, i) => s + (i - 10.5) ** 2, 0);
    return Math.sqrt(mean(y.map((v, i) => (v - m - slope * (i - 10.5)) ** 2)));
  }));
  const tops = at.filter((h) => h > 150 && h < 4000).map((h) => { const i = Math.round(h / width); return dB(Math.max(early[i - 1], early[i], early[i + 1])); });
  const uneven = mean(tops.slice(1, -1).map((v, i) => Math.abs(v - (tops[i] + tops[i + 2]) / 2)));
  return { between: first, dies: first.map((v, k) => (v > -75 ? Math.min(40, v - then[k]) : NaN)), falls, beats, uneven };
}
/** How far two lists are from each other where both know. */
export const gap = (a, b) => mean(a.map((v, i) => Math.min(30, Math.abs(v - b[i]))).filter(Number.isFinite));
export const LISTS = ["between", "dies", "falls"];
/** The recordings of a row: `{ x, f, midi, vel, seen, unfolds }`. */
export async function notes({ refs }) {
  const out = [];
  for (const { path, midi, vel } of refs) {
    const x = await real(path), f = midi ? 440 * 2 ** ((midi - 69) / 12) : pitchOf(x);
    if (f) out.push({ path, x, f, vel, midi: 69 + 12 * Math.log2(f / 440), seen: seen(x, f), unfolds: unfolds(x) });
  }
  return out;
}
/** A player's own of such a note. */
export const ours = (player, { midi, vel, x }) => plays(player, { midi, vel, seconds: x.length / RATE, total: Math.min(4.3, x.length / RATE + 0.1) });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [rows, was] = await Promise.all([import("../like/plucked.js"), import(pathToFileURL(resolve(process.argv[2], "players/index.js")))]), told = (v) => v.toFixed(1).padStart(5);
  for (const row of rows.default) {
    const all = await notes(row), sides = [was[row.name.split(" ")[0]](), row.player].map((p) => all.map((n) => { const y = ours(p, n); return { seen: seen(y, n.f), far: distance(n.unfolds, unfolds(y)) }; }));
    // (The nearest note of another instrument, no more than five semitones off.)
    const kin = (n) => /-([a-z]+[0-9]?)-[^/]*$/.exec(n.path.replace(row.name.replaceAll(" ", "-"), ""))?.[1], pairs = all.map((n) => all.filter((o) => kin(o) !== kin(n) && Math.abs(o.midi - n.midi) <= 5).sort((a, b) => Math.abs(a.midi - n.midi) - Math.abs(b.midi - n.midi))[0]);
    console.log(`${row.name}, ${all.length} notes     theirs   was   now`);
    console.log(`  like             ${told(mean(pairs.flatMap((o, i) => (o ? [distance(all[i].unfolds, o.unfolds)] : []))))} ${sides.map((s) => told(mean(s.map((y) => y.far)))).join(" ")}`);
    for (const name of LISTS) console.log(`  ${name.padEnd(16)} ${told(mean(known(pairs.flatMap((o, i) => (o ? [gap(all[i].seen[name], o.seen[name])] : [])))))} ${sides.map((s) => told(mean(known(s.map((y, i) => gap(y.seen[name], all[i].seen[name])))))).join(" ")}`);
    for (const name of ["beats", "uneven"]) console.log(`  ${name.padEnd(16)} ${told(mean(all.map((n) => n.seen[name])))} ${sides.map((s) => told(mean(s.map((y) => y.seen[name])))).join(" ")}`);
    // (`dies` is what is lost in a third of a second: less is a longer ring.)
    for (const name of ["between", "dies"]) for (const [who, of] of [["real", all], ["was", sides[0]], ["now", sides[1]]]) console.log(`  ${name.padEnd(8)} ${who.padEnd(5)}${BANDS.slice(1).map((_, k) => told(mean(known(of.map((n) => n.seen[name][k])))).padStart(7)).join("")}`);
  }
}
