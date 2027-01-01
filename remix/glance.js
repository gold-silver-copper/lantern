// The first look at a song, which has to be over in a second or two: where its beat is, though it drifts, how many beats its
// bars have, how loud it is where. With that a drummer can begin. All of it is on the song's own grid of beats.
//
// Whatever takes long here is a generator that yields how far it is, 0 to 1. Who runs it may stop.

import { clamp } from "../players/dsp.js";
import { Fft, hann } from "./fft.js";
import { RATE, SHORTEST, Unfit } from "./file.js";

/** Samples from one look to the next, and looks a second. */
export const HOP = 256, LOOKS = RATE / HOP;
const N = 1024;
/** The bands a look is told apart in, as bins of 47 Hz; the first `LOW` of them are a kick's, those from `HIGH` on a snare's and a hat's. */
const EDGES = [1, 2, 3, 4, 5, 6, 8, 10, 13, 16, 20, 25, 31, 39, 49, 61, 77, 96, 120, 150, 190, 240, 300], BANDS = EDGES.length - 1, LOW = 3, HIGH = 12;
/** How loud every song is taken to be (RMS of its louder half). */
export const LEVEL = 0.14;
/** Cells in one of its beats. */
export const CELLS = 4;
/** The beats a minute that are thought of, so many to an octave. */
const SLOWEST = 66, FASTEST = 172, FINE = 96;
const PACES = Array.from({ length: Math.floor(Math.log2(FASTEST / SLOWEST) * FINE) + 1 }, (_, i) => SLOWEST * 2 ** (i / FINE));

export const mean = (all) => { let s = 0; for (const x of all) s += x; return all.length ? s / all.length : 0; };
export const middle = (all) => { const s = Float64Array.from(all).sort(); return s.length ? s[s.length >> 1] : 0; };
/** How alike two rows are, whatever their loudness: 1 for the same. */
export function like(a, b) { let [x, y, z] = [0, 0, 0]; for (let i = 0; i < a.length; i++) { x += a[i] * b[i]; y += a[i] * a[i]; z += b[i] * b[i]; } return y && z ? x / Math.sqrt(y * z) : 0; }

/** How loud it is as a whole: by its louder half, so a long quiet beginning does not count. */
function* levelOf({ l, r }) {
  const block = 9600, all = [];
  let peak = 0;
  for (let at = 0; at < l.length; at += block) {
    const end = Math.min(l.length, at + block);
    let e = 0;
    for (let i = at; i < end; i++) { const x = l[i], y = r[i]; if (!(x > -1e4 && x < 1e4 && y > -1e4 && y < 1e4)) throw new Unfit("That file is damaged: some of it is no sound."); e += x * x + y * y; if (x > peak) peak = x; else if (-x > peak) peak = -x; }
    all.push(e / 2 / (end - at));
    if (all.length % 100 === 0) yield 0;
  }
  if (peak < 1e-4) throw new Unfit("There is nothing to hear in that file: it is silent from end to end.");
  const s = Float64Array.from(all).sort();
  return Math.sqrt(mean(s.subarray(s.length >> 1)));
}

/** One side to listen to. (Two that are each other's opposite would leave nothing in the middle.) */
export function* single({ l, r }) {
  let [m, s] = [0, 0];
  for (let i = 0; i < l.length; i += 7) { m += (l[i] + r[i]) ** 2; s += (l[i] - r[i]) ** 2; }
  if (l === r || m < 0.15 * s) return l;
  const mid = new Float32Array(l.length);
  for (let at = 0; at < l.length; at += 1 << 20) { for (let i = at; i < Math.min(l.length, at + (1 << 20)); i++) mid[i] = 0.5 * (l[i] + r[i]); yield 0; }
  return mid;
}

/** Look by look: how much begins, in all, low down and high up. */
function* looked(x, gain) {
  const looks = Math.floor(x.length / HOP) + 1, bands = new Float32Array(looks * BANDS);
  const fft = new Fft(N), look = hann(N), re = new Float64Array(N), im = new Float64Array(N);
  for (let t = 0; t < looks; t += 2) {
    // (Two looks in one transform: one is its real part, one its imaginary.)
    for (let i = 0; i < N; i++) { const a = t * HOP - N / 2 + i, b = a + HOP; re[i] = (a >= 0 && a < x.length ? x[a] : 0) * look[i]; im[i] = (b >= 0 && b < x.length ? x[b] : 0) * look[i]; }
    fft.run(re, im);
    for (let who = 0; who < 2 && t + who < looks; who++) for (let k = 0; k < BANDS; k++) {
      let e = 0;
      for (let i = EDGES[k]; i < EDGES[k + 1]; i++) { const j = N - i; e += who ? (im[i] + im[j]) ** 2 + (re[i] - re[j]) ** 2 : (re[i] + re[j]) ** 2 + (im[i] - im[j]) ** 2; }
      bands[(t + who) * BANDS + k] = Math.log1p(gain * Math.sqrt(e / (EDGES[k + 1] - EDGES[k])));
    }
    if (t % 1024 === 0) yield t / looks;
  }
  const all = new Float32Array(looks), low = new Float32Array(looks), high = new Float32Array(looks);
  // What is louder than it was 16 ms ago, in its band and in those beside it: a voice that slides is not struck.
  for (let t = 3; t < looks; t++) for (let k = 0; k < BANDS; k++) {
    const p = (t - 3) * BANDS + k, now = bands[t * BANDS + k], was = Math.max(bands[p], k ? bands[p - 1] : 0, k < BANDS - 1 ? bands[p + 1] : 0);
    if (now > was) { all[t] += now - was; if (k < LOW) low[t] += now - was; else if (k >= HIGH) high[t] += now - was; }
  }
  return { looks, all: standing(all), low: standing(low), high: standing(high) };
}
/** What stands out of the half second on either side, against how much there does and how much everywhere. */
function standing(x) {
  const n = x.length, near = Math.round(0.4 * LOOKS), far = Math.round(5 * LOOKS), out = new Float32Array(n), sums = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) sums[i + 1] = sums[i] + x[i];
  const about = (i, by) => { const a = Math.max(0, i - by), b = Math.min(n, i + by + 1); return (sums[b] - sums[a]) / (b - a); };
  for (let i = 0; i < n; i++) out[i] = Math.max(0, x[i] - about(i, near));
  for (let i = 0; i < n; i++) sums[i + 1] = sums[i] + out[i] ** 2;
  const whole = sums[n] / n || 1, by = Float32Array.from(out, (_, i) => Math.sqrt(0.7 * about(i, far) + 0.3 * whole));
  for (let i = 0; i < n; i++) out[i] /= by[i];
  return out;
}

/**
 * How fast it goes, in looks from beat to beat for each look. A pace has to do two things at once: what begins comes again after a beat and
 * after a bar (which twice as slow a pace does too), and it comes in waves as long as a beat (which one twice as fast does too).
 */
function* paced(on) {
  const wide = Math.min(on.length, 2048), every = 512, times = Math.max(1, Math.ceil((on.length - wide) / every) + 1), most = Math.min(wide - 2, Math.ceil((4 * 60 * LOOKS) / SLOWEST) + 2);
  const again = new Float64Array(most + 1), came = [];
  let best = new Float64Array(PACES.length);
  const at = (lag) => { const k = lag | 0; return k >= most ? 0 : again[k] + (again[k + 1] - again[k]) * (lag - k); };
  for (let w = 0; w < times; w++) {
    const from = Math.max(0, Math.min(w * every, on.length - wide));
    let still = 1e-9, sum = 1e-9;
    for (let i = from; i < from + wide; i++) { still += on[i] ** 2; sum += on[i]; }
    for (let lag = 20; lag <= most; lag++) { let s = 0; for (let i = from, end = from + wide - lag; i < end; i++) s += on[i] * on[i + lag]; again[lag] = (s * wide) / (wide - lag) / still; }
    const wave = (step) => { const c = Math.cos(step), s = Math.sin(step); let [x, y, a, b] = [1, 0, 0, 0]; for (let i = from; i < from + wide; i++) { a += on[i] * x; b += on[i] * y; const z = x * c - y * s; y = x * s + y * c; x = z; } return Math.hypot(a, b) / sum; };
    const said = PACES.map((bpm) => {
      const lag = (60 * LOOKS) / bpm, turn = (2 * Math.PI) / lag;
      return (at(lag) + 0.7 * at(2 * lag) + 0.4 * at(3 * lag) + 0.8 * at(4 * lag)) * (0.12 + wave(turn) + 0.6 * wave(2 * turn)) * Math.exp(-0.5 * (Math.log2(bpm / 122) / 0.6) ** 2);
    }), top = Math.max(1e-6, ...said), next = new Float64Array(PACES.length), back = new Int16Array(PACES.length);
    for (let k = 0; k < PACES.length; k++) {
      // (A pace may drift; that it jumps is dear.)
      let [high, who] = [-Infinity, k];
      for (let j = 0; j < PACES.length; j++) { const d = Math.abs(j - k), x = best[j] - Math.min(2.5, d <= 2 ? 0.03 * d : 0.12 * d); if (x > high) { high = x; who = j; } }
      next[k] = high + said[k] / top; back[k] = who;
    }
    best = next; came.push(back);
    yield w / times;
  }
  let k = best.indexOf(Math.max(...best));
  const way = new Float64Array(times), out = new Float32Array(on.length);
  for (let w = times - 1; w >= 0; w--) { way[w] = (60 * LOOKS) / PACES[k]; k = came[w][k]; }
  for (let i = 0; i < out.length; i++) { const x = clamp((i - wide / 2) / every, 0, times - 1), j = Math.min(times - 1, x | 0); out[i] = way[j] + (way[Math.min(times - 1, j + 1)] - way[j]) * (x - j); }
  return out;
}

/** Follows whoever plays from beat to beat: the way through the song on which most begins and no beat is much longer than the pace says (Ellis 2007). */
function* followed(on, pace) {
  const n = on.length, best = new Float32Array(n), back = new Int32Array(n).fill(-1);
  for (let t = 0; t < n; t++) {
    const p = pace[t];
    let [top, who] = [0, -1];
    for (let i = Math.max(0, Math.round(t - 1.9 * p)); i <= t - 0.55 * p; i++) { const d = Math.log((t - i) / p), x = best[i] - 90 * d * d; if (x > top) { top = x; who = i; } }
    best[t] = top + on[t] + 0.4 * ((on[t - 1] ?? 0) + (on[t + 1] ?? 0)); back[t] = who;
    if (t % 4096 === 0) yield t / n;
  }
  const beats = [];
  let t = n - 1;
  for (let i = Math.max(0, Math.round(n - 1.1 * pace[n - 1])); i < n; i++) if (best[i] > best[t]) t = i;
  for (; t >= 0; t = back[t]) beats.push(t);
  return beats.reverse();
}

/** The song laid over itself beat for beat: what begins in each of `PARTS` of a beat, from one look to another. */
const PARTS = 60;
function folded(on, p, from = 0, to = on.length) {
  const out = new Float64Array(PARTS);
  for (let t = from; t < to; t++) if (on[t]) { const x = (((t / p) % 1) + 1) % 1 * PARTS, k = x | 0; out[k] += on[t] * (1 - x + k); out[(k + 1) % PARTS] += on[t] * (x - k); }
  return out;
}
/** How far one such row has to be turned to be most like another, in parts of a beat from -1/2 to 1/2, and how alike they are then. */
function turnedBy(row, own) {
  const m = mean(own), k = mean(row);
  let best = { by: 0, much: -1 };
  let [xx, yy] = [1e-9, 1e-9];
  for (let i = 0; i < PARTS; i++) { xx += (row[i] - k) ** 2; yy += (own[i] - m) ** 2; }
  for (let d = -PARTS / 2; d < PARTS / 2; d++) { let s = 0; for (let i = 0; i < PARTS; i++) s += (row[(i + d + PARTS) % PARTS] - k) * (own[i] - m); s /= Math.sqrt(xx * yy); if (s > best.much) best = { by: d / PARTS, much: s }; }
  return best;
}
/**
 * The one pace a machine would have kept, near the one that was found, or nothing if nobody kept it: then the parts of the song would not
 * lie over each other. A machine is out by nothing at the end of a song, so paces are tried that differ by a few looks there.
 */
function* straight(on, near) {
  const n = on.length, fine = near ** 2 / n / 6, sharp = (p) => { const row = folded(on, p), m = mean(row); let s = 0; for (const x of row) s += (x - m) ** 2; return s; };
  let best = [near, -1];
  // (A song that drifts is still told by its eighths: so sharpness is of the whole row and not of one wave.)
  for (let p = near * 0.985; p <= near * 1.015; p += fine) { const s = sharp(p); if (s > best[1]) best = [p, s]; if (Math.round(p / fine) % 40 === 0) yield 0; }
  // (And once more, much finer: a hundredth of a beat a minute is a tenth of a second at the end of a song.)
  for (let p = best[0] - 1.5 * fine, end = best[0] + 1.5 * fine; p <= end; p += fine / 10) { const s = sharp(p); if (s > best[1]) best = [p, s]; yield 0; }
  const [p] = best, own = folded(on, p), long = Math.max(8 * p, Math.min(n / 6, 24 * LOOKS));
  let [good, all] = [0, 1e-9];
  for (let from = 0; from + long <= n + 1; from += long) { const { by, much } = turnedBy(folded(on, p, Math.round(from), Math.round(from + long)), own), w = Math.max(0, much); all += w; if (Math.abs(by * p) / LOOKS < 0.018) good += w; }
  if (good / all < 0.72) return null;
  // Where the beat is in it: most begins there, and a little before nothing does.
  let who = 0, top = -1;
  for (let k = 0; k < PARTS; k++) { const s = own[(k + PARTS - 1) % PARTS] + 2 * own[k] + own[(k + 1) % PARTS] + 0.6 * own[(k + PARTS / 2) % PARTS]; if (s > top) { top = s; who = k; } }
  return { p, from: (who / PARTS) * p };
}

/** How much later than the looks say things are struck, in samples: the mean rise of the sound about all beats at once, for one is told badly and three hundred well. (Of how it moves and not of how loud it is: a big drum is only loud some time after it is struck.) */
function lateness(x, beats) {
  const step = 32, half = 45, all = beats.flatMap((b) => {
    const from = Math.round(b) - half * step;
    if (from < 200 || from + (2 * half + 4) * step > x.length) return [];
    const e = Float64Array.from({ length: 2 * half + 4 }, (_, k) => { let s = 1e-9; for (let i = from + k * step; i < from + (k + 1) * step; i++) { const d = x[i] - x[i - 1]; s += d * d; } return s; });
    return [[e, e.reduce((a, b) => a + b)]];
  }), usual = mean(all.map(([, loud]) => loud)) || 1, rise = new Float64Array(2 * half);
  // (Where little is to be heard little is to be learnt.)
  for (const [e, loud] of all) for (let k = 2; k < 2 * half; k++) rise[k] += Math.max(0, e[k] + e[k + 1] - e[k - 1] - e[k - 2]) / Math.sqrt(loud * (loud + usual));
  const smooth = rise.map((y, k) => (y + 0.7 * ((rise[k - 1] ?? 0) + (rise[k + 1] ?? 0))) * (1 - (0.5 * Math.abs(k - half)) / half));
  let who = half; for (let k = 2; k < 2 * half - 1; k++) if (smooth[k] > smooth[who]) who = k;
  if (!(smooth[who] > 0)) return 0;
  // (What is plucked or bowed goes on rising for a while: it began where that began.)
  let from = who; while (from > 3 && who - from < 30 && Math.max(smooth[from - 1], smooth[from - 2]) > 0.6 * smooth[who]) from--;
  return (from - half) * step;
}

// ---- Bars ----

/** The most of a row of looks about each cell of the beats. */
const cellsOf = (row, beats) => Float32Array.from({ length: (beats.length - 1) * CELLS }, (_, c) => { const b = Math.floor(c / CELLS), t = Math.round((beats[b] + ((beats[b + 1] - beats[b]) * (c % CELLS)) / CELLS) / HOP); let m = 0; for (let d = -4; d <= 4; d++) m = Math.max(m, row[t + d] ?? 0); return Math.min(4, m); });
/** How alike beats are that stand so far apart, over all rows. */
function comes(rows, lag) {
  let s = 0;
  for (const [row, w] of rows) { const m = mean(row); let [xy, xx] = [0, 1e-9]; for (let b = 0; b < row.length; b++) { xx += (row[b] - m) ** 2; if (b + lag < row.length) xy += (row[b] - m) * (row[b + lag] - m); } s += (w * xy) / xx; }
  return s;
}
/**
 * How many beats a bar has, four or three, and which is the first. Something low falls on it; in four, what cracks does so one beat and
 * three beats later; where it is suddenly louder or softer, a part begins, and parts begin with a bar. `turns`, once they are known, is how much
 * the chord changes with each beat: that says more than all else.
 */
export function barred({ low, high, struck, loud, count }, turns = null) {
  const at = (row) => Float32Array.from({ length: count }, (_, b) => row[b * CELLS]), whole = (row) => { const m = mean(row) || 1; return row.map((x) => x / m); };
  const [l, h, s] = [low, high, struck].map((x) => whole(at(x))), t = turns ? whole(turns) : new Float32Array(count);
  const power = new Float64Array(count + 1);
  for (let b = 0; b < count; b++) power[b + 1] = power[b] + loud[b] ** 2;
  const jump = Float32Array.from({ length: count }, (_, b) => (b < 8 || b + 8 > count ? 0 : Math.abs(10 * Math.log10((power[b + 8] - power[b] + 1e-5) / (power[b] - power[b - 8] + 1e-5))))), jumps = [];
  for (let b = 8; b + 8 <= count; b++) if (jump[b] > 2 && jump.subarray(b - 7, b + 8).every((x) => x <= jump[b])) jumps.push([b, Math.min(8, jump[b])]);
  const rows = [[l, 1], [h, 1], [s, 1], ...(turns ? [[t, 1.5]] : [])], threes = comes(rows, 3) + comes(rows, 6) + comes(rows, 9), fours = comes(rows, 4) + comes(rows, 8) + comes(rows, 12);
  const meter = count > 30 && threes > 0.45 && threes > fours * 1.35 + 0.3 ? 3 : 4;
  const about = (row, k) => { let [on, n] = [0, 0]; for (let b = k % meter; b < count; b += meter) { on += row[b]; n++; } return on / Math.max(1, n); };
  const jumped = (k) => { let [on, all] = [0, 10]; for (const [b, x] of jumps) { all += x; if (b % meter === k) on += x; } return on / all; };
  const all = Array.from({ length: meter }, (_, k) => 0.8 * about(l, k) + 1.6 * jumped(k) + (turns ? 1.5 * about(t, k) : 0) + (meter === 4 ? 0.3 * about(l, k + 2) - 0.5 * (about(l, k + 1) + about(l, k + 3)) * 0.5 + 0.35 * (about(h, k + 1) + about(h, k + 3) - about(h, k) - about(h, k + 2)) : 0));
  return { meter, threes, fours, first: all.indexOf(Math.max(...all)) };
}

/** What is known of a song. Places in it are its own beats, from the first beat of its first bar; `at` gives their samples. It learns more: `study.js` and `singer.js` add to it. */
export class Known {
  constructor(all) { Object.assign(this, all); }
  get bars() { return Math.max(1, Math.floor((this.count - this.first) / this.meter)); }
  /** The sample a place is at. A little before its first beat and after its last are places too. */
  at(beat) {
    const { beats } = this, x = beat + this.first, k = clamp(Math.floor(x), 0, beats.length - 2);
    return beats[k] + (beats[k + 1] - beats[k]) * (x - k);
  }
  /** One of the values each beat has, at a place. */
  of(what, beat) { return this[what][clamp(Math.floor(beat + this.first + 1e-6), 0, this.count - 1)]; }
  /** One of those each quarter of a beat has. */
  cell(what, beat) { return this[what][clamp(Math.floor((beat + this.first) * CELLS + 1e-6), 0, this.count * CELLS - 1)]; }
}

/** Looks at a song, `{ l, r }` at 48 kHz, which is left as it is. @returns {Known} */
export function* glance(song) {
  const frames = song.l.length;
  if (frames < SHORTEST * RATE) throw new Unfit("That is too short to cut up. It takes a second of sound at the least.");
  const level = yield* levelOf(song), x = yield* single(song);
  const seen = yield* part(looked(x, (0.35 * LEVEL) / Math.max(level, 1e-5)), 0, 0.7), pace = yield* part(paced(seen.all), 0.7, 0.85), found = yield* part(followed(seen.all, pace), 0.85, 0.95);
  const usual = found.length > 8 ? middle(found.slice(1).map((t, i) => t - found[i])) : pace[0], one = found.length > 12 ? yield* straight(seen.all, usual) : null;
  let beats;
  if (one) beats = Array.from({ length: Math.floor((seen.looks - 1 - one.from) / one.p) + 1 }, (_, i) => (one.from + i * one.p) * HOP);
  // Whoever plays by hand is followed, but not into each of his slips.
  else beats = found.map((_, i) => { const a = Math.max(0, i - 2), z = Math.min(found.length - 1, i + 2); let [n, sx, sy, sxy, sxx] = [0, 0, 0, 0, 0]; for (let k = a; k <= z; k++) { const u = k - i; n++; sx += u; sy += found[k]; sxy += u * found[k]; sxx += u * u; } const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1); return ((sy - slope * sx) / n) * HOP; });
  if (beats.length < 2) beats = [0, usual * HOP];
  // (A machine that is late by more at the end than at the beginning is a little slower than was thought.)
  const half = beats.length >> 1, late = one && beats.length > 60 ? [lateness(x, beats.slice(0, half)), lateness(x, beats.slice(half))] : null, all = lateness(x, beats), by = late && Math.abs(late[1] - late[0]) < 0.03 * RATE ? (late[1] - late[0]) / half : 0;
  beats = beats.map((b, i) => b + all + by * (i - half));
  // (What stands out between the beats more than on them is the beat.)
  let grid = ended(beats, frames);
  const [full, low] = [seen.all, seen.low].map((row) => cellsOf(row, grid)), sum = (k) => { let s = 0; for (let c = k; c < full.length; c += CELLS) s += full[c] * 0.5 + low[c]; return s; };
  if (sum(2) > 1.3 * sum(0)) grid = ended(beats.slice(1).map((b, i) => (b + beats[i]) / 2), frames);
  const count = grid.length - 1, cells = { struck: cellsOf(seen.all, grid), low: cellsOf(seen.low, grid), high: cellsOf(seen.high, grid) };
  const loud = Float32Array.from({ length: count }, (_, b) => { const a = clamp(Math.round(grid[b]), 0, frames - 1), z = clamp(Math.round(grid[b + 1]), a + 1, frames); let e = 0; for (let i = a; i < z; i += 3) e += song.l[i] ** 2 + song.r[i] ** 2; return Math.sqrt((3 * e) / 2 / (z - a)) * (LEVEL / Math.max(level, 1e-5)); });
  return new Known({ frames, stage: 1, gain: LEVEL / Math.max(level, 1e-5), bpm: (60 * RATE * count) / (grid[count] - grid[0]), machine: !!one, beats: grid, count, loud, ...cells, ...barred({ ...cells, loud, count }) });
}
/** Goes on with beats to both ends of the song. */
function ended(beats, frames) {
  const all = [...beats], first = middle(all.slice(1, 9).map((b, i) => b - all[i])), last = middle(all.slice(-9).map((b, i, x) => (i ? b - x[i - 1] : first)));
  while (all[0] - first > -0.3 * first) all.unshift(all[0] - first);
  while (all.at(-1) < frames - 0.3 * last || all.length < 3) all.push(all.at(-1) + last);
  return Float64Array.from(all);
}
/** A part of the work, whose own 0 to 1 is from one place to another of the whole. */
export function* part(work, from, to) { for (;;) { const { done, value } = work.next(); if (done) return value; yield from + (to - from) * value; } }
/** Does work that comes a little at a time to its end. */
export function whole(work) { for (;;) { const { done, value } = work.next(); if (done) return value; } }
