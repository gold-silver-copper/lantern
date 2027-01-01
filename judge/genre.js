// Is it that genre? Told by our own songs of each: what Muzyka plays itself is measured the same way, and a remix is as near to one of them as it is. (node judge/genre.js [MANY]: measures them, and writes judge/genres.json.)
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { at, mean, strokes } from "./ear.js";

export const GENRES = ["trap", "witch-house", "dubstep", "black-metal", "breakcore"];
const SPS = 100, BANDS = 16;
/** Ways a stroke comes again after so long, in seconds: what a tempo and a beat look like from outside. */
const LAGS = Array.from({ length: 20 }, (_, i) => 0.1 * 2 ** (i / 4.75));
/** What is measured of a record: how its low, middle and high strokes come again, how many there are, where its sound lies, how loud it is from one moment to the next. */
export function traits(x, loud) {
  const line = (from, to) => Float32Array.from({ length: x.count }, (_, t) => { let s = 0; for (let b = from; b < to; b++) s += x.begun[BANDS * t + b]; return s; });
  const out = [];
  for (const [from, to] of [[0, 3], [5, 10], [12, 16]]) {
    const e = line(from, to), m = mean(e); let own = 0; for (let t = 0; t < e.length; t++) { e[t] = Math.max(0, e[t] - m); own += e[t] * e[t]; }
    for (const lag of LAGS) { const k = Math.round(lag * SPS); let s = 0; for (let t = k; t < e.length; t++) s += e[t] * Math.max(e[t - k], e[t - k + 1] ?? 0, e[t - k - 1] ?? 0); out.push(Math.sqrt(s / (own || 1))); }
    const top = at(e, 0.97); let many = 0; for (let t = 1; t < e.length - 1; t++) if (e[t] > 0.35 * top && e[t] >= e[t - 1] && e[t] > e[t + 1]) many++;
    out.push(many / (e.length / SPS) / 4);
  }
  out.push(...x.levels.map((y) => Math.max(-50, y) / 15), (at(loud, 0.95) - at(loud, 0.15)) / 15);
  return out;
}
/** Strokes that come again surest between 60 and 220 a minute, by the low and middle ones together. */
export function pace(x) {
  const e = Float32Array.from({ length: x.count }, (_, t) => { let s = 0; for (let b = 0; b < 10; b++) s += x.begun[BANDS * t + b]; return s; }), m = mean(e); let best = [0, 0];
  for (let bpm = 60; bpm <= 220; bpm += 0.5) { let [a, b, n] = [0, 0, 0]; const w = (2 * Math.PI * bpm) / 60 / SPS; for (let from = 0; from + 800 <= e.length; from += 400) { let [c, s] = [0, 0]; for (let t = from; t < from + 800; t++) { c += (e[t] - m) * (Math.cos(w * t) + 0.6 * Math.cos(2 * w * t) + 0.4 * Math.cos(4 * w * t)); s += (e[t] - m) * (Math.sin(w * t) + 0.6 * Math.sin(2 * w * t) + 0.4 * Math.sin(4 * w * t)); } a += Math.hypot(c, s); n++; } b = a / (n || 1); if (b > best[1]) best = [bpm, b]; }
  return best[0];
}
/** Learns to tell them: each trait made even, and for each genre a weight for each trait (ridge). Of more rows than traits the same is had by way of the traits. */
export function taught(rows, ridge = 12) {
  const many = rows[0].traits.length, mid = Array.from({ length: many }, (_, i) => mean(rows.map((r) => r.traits[i]))), wide = mid.map((m, i) => Math.sqrt(mean(rows.map((r) => (r.traits[i] - m) ** 2))) || 1), X = rows.map((r) => r.traits.map((x, i) => (x - mid[i]) / wide[i])), n = X.length;
  const said = (w) => (traits) => { const x = traits.map((y, i) => Math.max(-3, Math.min(3, (y - mid[i]) / wide[i]))), y = w.map((v) => v.reduce((s, a, k) => s + a * x[k], 0)), e = y.map((z) => Math.exp(5 * z)), all = e.reduce((a, b) => a + b, 0); return Object.fromEntries(GENRES.map((g, i) => [g, e[i] / all])); };
  if (n > many) {
    const A = Array.from({ length: many }, (_, i) => Float64Array.from({ length: many + GENRES.length }, (_, j) => X.reduce((s, x, k) => s + x[i] * (j < many ? x[j] : rows[k].genre === GENRES[j - many] ? 1 : -0.25), i === j ? ridge * 10 : 0)));
    for (let i = 0; i < many; i++) for (let k = 0; k < many; k++) if (k !== i) { const f = A[k][i] / A[i][i]; if (f) for (let j = i; j < A[i].length; j++) A[k][j] -= f * A[i][j]; }
    return said(GENRES.map((_, g) => Array.from({ length: many }, (_, i) => A[i][many + g] / A[i][i])));
  }
  // (Fewer songs than traits: so it is solved by the songs.)
  const K = X.map((a, i) => X.map((b, j) => a.reduce((s, x, k) => s + x * b[k], 0) + (i === j ? ridge * 10 : 0))), Y = GENRES.map((g) => rows.map((r) => (r.genre === g ? 1 : -0.25))), A = K.map((row, i) => [...row, ...Y.map((y) => y[i])]);
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i] / A[i][i]; if (f) for (let j = i; j < A[i].length; j++) A[k][j] -= f * A[i][j]; } }
  const w = GENRES.map((_, g) => Array.from({ length: many }, (_, k) => X.reduce((s, x, i) => s + (x[k] * A[i][n + g]) / A[i][i], 0)));
  return said(w);
}
/** How often it is right about a song it has not been told of. */
export const trusted = (rows) => { const bad = []; for (const [i, r] of rows.entries()) { const p = taught(rows.filter((_, k) => k !== i))(r.traits), [said] = Object.entries(p).sort((a, b) => b[1] - a[1])[0]; if (said !== r.genre) bad.push(`${r.genre} ${r.n} as ${said}`); } return { right: 1 - bad.length / rows.length, bad }; };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { Renderer } = await import("../engine/render.js"), { perform, write } = await import("../music/song.js"), { loudness } = await import("./ear.js"), rows = [], many = Number(process.argv[2] ?? 8);
  for (const genre of GENRES) { const { default: song } = await import(`../songs/${genre}.js`); for (let i = 0; i < many; i++) {
    const n = i < 2 ? i + 1 : song.many + 1 + i * 7, made = write(song, `${genre}/${n}`), score = perform(made), it = new Renderer(score, made), long = Math.min(score.sounding, 110 * 48000), l = new Float32Array(long), r = new Float32Array(long);
    for (let f = 0; f < long; f += 48000) it.fill(l.subarray(f, Math.min(long, f + 48000)), r.subarray(f, Math.min(long, f + 48000)));
    const x = strokes({ l, r }); rows.push({ genre, n, pace: pace(x), bpm: score.bpm, traits: traits(x, loudness({ l, r }).each).map((y) => Math.round(1000 * y) / 1000) }); console.log(genre, n, `${score.bpm} BPM, its strokes at ${rows.at(-1).pace}`);
  } }
  writeFileSync(new URL("./genres.json", import.meta.url), `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
  const t = trusted(rows); console.log(`GENRES told right ${(100 * t.right).toFixed(0)} % of ${rows.length} songs not learnt from; wrong: ${t.bad.join(", ") || "none"}`);
  process.exit(0);
}
