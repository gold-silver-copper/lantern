// Where the beat is, though it drifts, and which beat is the first of its bar.
//
//   const struck = strokes(sound)          how hard something begins, a hundred times a second
//   const { beats, bpm } = beatOf([struck])  every beat of the song as a sample
import { at, clamp, looks, mean, quantile, rms } from "./looks.js";
import { RATE } from "./file.js";

/** Samples between two looks, and looks a second. */
export const HOP = 480, LOOKS = RATE / HOP;
const N = 1024, BANDS = 24;
/** The slowest and the fastest beat (a minute), and the one that is likeliest where several would do. */
const SLOWEST = 62, FASTEST = 205, USUAL = 128;

/** How hard things begin at each look: in the lows (a kick), the middle, the top, and all together. `level` is how loud all of it is taken to be. */
export function strokes(x, level = rms(x)) {
  const many = Math.floor(x.length / HOP) + 1, out = { all: new Float32Array(many), low: new Float32Array(many), mid: new Float32Array(many), top: new Float32Array(many), loud: new Float32Array(many) };
  const edge = (b) => Math.max(1, Math.round((40 * (16000 / 40) ** (b / BANDS) * N) / RATE)), from = Array.from({ length: BANDS + 1 }, (_, b) => edge(b));
  for (let b = 1; b <= BANDS; b++) from[b] = Math.max(from[b], from[b - 1] + 1);
  const past = [0, 1].map(() => new Float32Array(BANDS)), now = new Float32Array(BANDS), scale = 1 / Math.max(1e-9, level * N * 0.25);
  looks(x, N, HOP, (t, power) => {
    const was = past[t & 1];
    let [low, mid, top, loud] = [0, 0, 0, 0];
    for (let b = 0; b < BANDS; b++) {
      let e = 0;
      for (let k = from[b]; k < from[b + 1]; k++) e += power[k];
      loud += e; now[b] = Math.log1p(60 * Math.sqrt(e) * scale);
      const rise = Math.max(0, now[b] - was[b]), hz = (from[b] * RATE) / N;
      if (hz < 140) low += rise; else if (hz < 4500) mid += rise; else top += rise;
      was[b] = now[b];
    }
    out.low[t] = low; out.mid[t] = mid; out.top[t] = top; out.all[t] = low * 1.5 + mid + top; out.loud[t] = Math.sqrt(loud) * scale;
  });
  return out;
}

/** A row that stands out from its own surroundings: less what is usual there, against how much it moves there. */
export function standing(row, near = 40, wide = 500) {
  const n = row.length, sum = new Float64Array(n + 1), out = new Float32Array(n), span = (s, i, w) => { const a = Math.max(0, i - w), b = Math.min(n, i + w + 1); return (s[b] - s[a]) / (b - a); };
  for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + row[i];
  for (let i = 0; i < n; i++) out[i] = Math.max(0, row[i] - span(sum, i, near));
  const square = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) square[i + 1] = square[i] + out[i] * out[i];
  const all = Math.sqrt(square[n] / Math.max(1, n)) || 1;
  for (let i = 0; i < n; i++) out[i] /= Math.max(0.35 * all, Math.sqrt(span(square, i, wide)));
  return out;
}

/** How long a beat is (in looks), every two seconds: what comes round again, and stays much as it was. */
function periods(row) {
  const LONG = 1200, STEP = 200, MOST = 800, shortest = (60 * LOOKS) / FASTEST, all = Math.round(Math.log(FASTEST / SLOWEST) / 0.004) + 1, lags = Float64Array.from({ length: all }, (_, i) => shortest * Math.exp(0.004 * i));
  const many = Math.max(1, Math.ceil(row.length / STEP)), like = [], ac = new Float32Array(MOST + 2), weigh = [0, 1, 1, 0.5, 1, 0.3, 0.5, 0.2, 0.7];
  for (let w = 0; w < many; w++) {
    const middle = w * STEP + STEP / 2, a = Math.round(clamp(middle - LONG / 2, 0, Math.max(0, row.length - LONG))), b = Math.min(row.length, a + LONG);
    let m = 0;
    for (let i = a; i < b; i++) m += row[i];
    m /= Math.max(1, b - a);
    for (let lag = 0; lag < ac.length; lag++) { let s = 0; for (let i = a; i + lag < b; i++) s += (row[i] - m) * (row[i + lag] - m); ac[lag] = s / Math.max(200, b - a - lag); }
    const e = ac[0] || 1;
    like.push(Float32Array.from(lags, (p) => {
      let [s, k] = [0, 0];
      // (Its half counts a little against it: whoever goes twice as fast as that is not this one.)
      for (let j = 1; j <= 8 && j * p < MOST; j++) { s += weigh[j] * at(ac, j * p); k += weigh[j]; }
      return s / k / e - 0.12 * ((Math.log2((60 * LOOKS) / p / USUAL)) / 0.6) ** 2;
    }));
  }
  // The way through them that is likeliest, which seldom leaps.
  const best = [Float64Array.from(like[0])], from = [null], REACH = 12;
  for (let w = 1; w < many; w++) {
    const was = best[w - 1], now = new Float64Array(all), back = new Int32Array(all);
    let top = 0;
    for (let i = 1; i < all; i++) if (was[i] > was[top]) top = i;
    for (let i = 0; i < all; i++) {
      let [b, k] = [was[top] - 0.55, top];
      for (let j = Math.max(0, i - REACH); j <= Math.min(all - 1, i + REACH); j++) { const s = was[j] - 0.022 * Math.abs(i - j); if (s > b) { b = s; k = j; } }
      now[i] = b + like[w][i]; back[i] = k;
    }
    best.push(now); from.push(back);
  }
  const path = new Int32Array(many);
  path[many - 1] = best[many - 1].reduce((k, x, i, a) => (x > a[k] ? i : k), 0);
  for (let w = many - 1; w > 0; w--) path[w - 1] = from[w][path[w]];
  const long = Array.from(path, (k) => lags[k]);
  return { of: (i) => at(long, i / STEP - 0.5), sure: mean(Array.from(path, (k, w) => like[w][k])) };
}

/** Beats at such distances that lie where most begins (Ellis 2007). */
function walked(row, length) {
  const n = row.length, best = new Float64Array(n), from = new Int32Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    const p = length[i];
    let [b, k] = [0, -1];
    for (let j = Math.max(0, Math.round(i - 2 * p)), end = Math.round(i - p / 2); j <= end; j++) { const s = best[j] - 90 * Math.log((i - j) / p) ** 2; if (s > b) { b = s; k = j; } }
    best[i] = b + row[i]; from[i] = k;
  }
  let last = n - 1;
  for (let i = Math.max(0, n - 200); i < n; i++) if (best[i] > best[last]) last = i;
  const out = [];
  for (let i = last; i >= 0; i = from[i]) out.push(i);
  return out.reverse();
}

/** Where a peak stands between its looks. */
function peaked(row, k) {
  let j = k;
  for (const i of [k - 1, k + 1]) if ((row[i] ?? 0) > row[j]) j = i;
  const [a, b, c] = [row[j - 1] ?? 0, row[j] ?? 0, row[j + 1] ?? 0], d = a - 2 * b + c;
  return b > 0 && d < 0 ? j + clamp((0.5 * (a - c)) / d, -0.5, 0.5) : k;
}
/**
 * A hand is never quite even, but the song is nearly: each beat where those about it say it is, by a curve through them (a song may slow down). `firm` is how much is struck on each: where nothing
 * is, the beat is only counted, and those that are heard say where it was.
 */
function evened(beats, firm, about = 14) {
  return beats.map((_, i) => {
    const a = Math.max(0, i - about), b = Math.min(beats.length - 1, i + about);
    let off = null, y = beats[i];
    for (let round = 0; round < 4; round++) {
      const m = [0, 0, 0, 0, 0], v = [0, 0, 0];
      for (let j = a; j <= b; j++) { const x = (j - i) / about, w = (1 - Math.abs(x) * 0.9) * (0.05 + firm[j]) * (off ? 1 / (1 + (off[j - a] / 1.2) ** 2) : 1); let p = w; for (let k = 0; k < 5; k++) { m[k] += p; if (k < 3) v[k] += p * beats[j]; p *= x; } }
      // (The bend is held back a little, so that few beats do not make one.)
      m[4] += 0.02 * m[0];
      const [c0, c1, c2] = [m[2] * m[4] - m[3] ** 2, m[2] * m[3] - m[1] * m[4], m[1] * m[3] - m[2] ** 2], d = m[0] * c0 + m[1] * c1 + m[2] * c2;
      if (!(Math.abs(d) > 1e-9)) return beats[i];
      const e1 = m[0] * m[4] - m[2] ** 2, e2 = m[1] * m[2] - m[0] * m[3], f2 = m[0] * m[2] - m[1] ** 2, p0 = (c0 * v[0] + c1 * v[1] + c2 * v[2]) / d, p1 = (c1 * v[0] + e1 * v[1] + e2 * v[2]) / d, p2 = (c2 * v[0] + e2 * v[1] + f2 * v[2]) / d;
      y = p0; off = Array.from({ length: b - a + 1 }, (_, k) => { const x = (a + k - i) / about; return beats[a + k] - p0 - p1 * x - p2 * x * x; });
    }
    return y;
  });
}

/** How far after its place on the grid what is struck there really begins, in samples: for the looks see it a little early or late. */
function lateness(x, beats) {
  const EACH = 48, wide = 60, n = Math.floor(x.length / EACH), e = new Float32Array(n), fold = new Float64Array(2 * wide + 1);
  let last = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let k = i * EACH; k < (i + 1) * EACH; k++) { const d = x[k] - last; last = x[k]; s += d * d; } e[i] = Math.log(s + 1e-7); }
  for (const b of beats) { const k = Math.round(b / EACH); for (let d = -wide; d <= wide; d++) { const i = k + d; if (i >= 8 && i + 4 < n) fold[d + wide] += Math.max(0, (e[i] + e[i + 1] + e[i + 2]) / 3 - (e[i - 2] + e[i - 4] + e[i - 6]) / 3 - 0.7); } }
  let best = wide;
  const smooth = (i) => (fold[i - 2] ?? 0) + 2 * (fold[i - 1] ?? 0) + 3 * fold[i] + 2 * (fold[i + 1] ?? 0) + (fold[i + 2] ?? 0) - 0.03 * smoothTop * Math.abs(i - wide) / wide;
  const smoothTop = Math.max(...fold) * 9;
  for (let i = 0; i < fold.length; i++) if (smooth(i) > smooth(best)) best = i;
  return (best - wide) * EACH;
}

/**
 * Every beat of a song as a sample, from before its first sound to after its last. `heard` are rows of `strokes`, each `[strokes, how much it counts]`; `x` is the sound
 * whose own beginnings say where a beat is to the millisecond.
 */
export function beatOf(heard, x) {
  const n = heard[0][0].all.length, row = new Float32Array(n);
  for (const [s, much] of heard) { const y = standing(s.all); for (let i = 0; i < n; i++) row[i] += much * y[i]; }
  const pace = periods(row), length = Float32Array.from({ length: n }, (_, i) => pace.of(i));
  let found = walked(row, length);
  if (found.length < 4) found = Array.from({ length: Math.max(4, Math.floor(n / length[0])) }, (_, i) => i * length[0]);
  const firm = found.map((k) => Math.min(1, Math.max(row[k - 1] ?? 0, row[k] ?? 0, row[k + 1] ?? 0) / 2.5));
  let beats = evened(found.map((k) => peaked(row, k)), firm).map((i) => i * HOP);
  const shift = lateness(x, beats);
  beats = beats.map((b) => b + shift);
  // How much more is struck on them than between them.
  const near = (b) => { const k = Math.round(b / HOP); return Math.max(row[k - 1] ?? 0, row[k] ?? 0, row[k + 1] ?? 0); }, on = mean(beats.map(near)), off = mean(beats.slice(1).map((b, i) => near(beats[i] + 0.37 * (b - beats[i]))));
  // (Where nothing is struck the beat goes on all the same.)
  const first = beats.length > 9 ? (beats[8] - beats[0]) / 8 : beats[1] - beats[0], last = beats.length > 9 ? (beats.at(-1) - beats.at(-9)) / 8 : first;
  while (beats[0] > 0.5 * first) beats.unshift(beats[0] - first);
  while (beats.at(-1) < x.length) beats.push(beats.at(-1) + last);
  const steps = beats.slice(1).map((b, i) => b - beats[i]);
  return { beats: Float64Array.from(beats), bpm: (60 * RATE) / quantile(steps, 0.5), sure: clamp((on - off) / (on + off + 1e-9), 0, 1) * clamp(pace.sure * 3, 0, 1), row };
}

/** What a row of looks has about each of these samples. */
export const about = (row, beats, reach = 3) => Float32Array.from(beats, (b) => { const k = Math.round(b / HOP); let y = 0; for (let i = k - reach; i <= k + reach; i++) y = Math.max(y, row[i] ?? 0); return y; });
const scored = (row) => { const m = mean(row), s = Math.sqrt(mean(Array.from(row, (x) => (x - m) ** 2))) || 1; return Array.from(row, (x) => clamp((x - m) / s, -2.5, 2.5)); };

/**
 * Which beat is the first of its bar, and how many a bar has (3 or 4). `low` and `mid` are how hard a kick and a snare are on each beat, `moves` how much the harmony changes there.
 * A bar may be short: then all after it is counted anew.
 */
export function barsOf({ low, mid, moves, bass }) {
  const [k, s, h, b] = [low, mid, moves, bass].map(scored), n = k.length, a = k.map((_, i) => 0.5 * k[i] + h[i] + 0.5 * b[i]);
  const like = (row, lag) => { let [xy, xx] = [0, 0]; for (let i = 0; i + lag < n; i++) { xy += row[i] * row[i + lag]; xx += row[i] * row[i]; } return xx ? (xy / xx) * (n / Math.max(1, n - lag)) : 0; };
  const again = (m) => mean([like(a, m), like(a, 2 * m), like(s, m), like(k, m)]);
  const ways = { 4: (i, p) => (p === 0 ? a[i] : p === 2 ? -0.1 * a[i] - 0.3 * s[i] : -0.4 * a[i] + 0.35 * s[i]), 3: (i, p) => (p === 0 ? a[i] : -0.5 * a[i] + 0.1 * s[i]) };
  const told = [4, 3].map((m) => {
    let was = Array.from({ length: m }, (_, p) => ways[m](0, p));
    const back = [];
    for (let i = 1; i < n; i++) {
      const top = was.indexOf(Math.max(...was)), now = [], from = [];
      for (let p = 0; p < m; p++) { const before = (p + m - 1) % m, leap = was[top] - 7; from.push(was[before] >= leap ? before : top); now.push(Math.max(was[before], leap) + ways[m](i, p)); }
      was = now; back.push(from);
    }
    let p = was.indexOf(Math.max(...was));
    const place = new Uint8Array(n), score = was[p] / n;
    place[n - 1] = p;
    for (let i = n - 1; i > 0; i--) { p = back[i - 1][p]; place[i - 1] = p; }
    return { m, place, score, again: again(m) };
  });
  const [four, three] = told, waltz = three.again > four.again + 0.06 && three.score > 0.8 * four.score, it = waltz ? three : four;
  return { meter: it.m, place: it.place, sure: clamp(it.score / 0.7, 0, 1), against: [four.again, three.again, four.score, three.score] };
}
