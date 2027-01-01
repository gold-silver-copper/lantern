// The tune: who leads, note by note, each on the song's own grid and with how sure it is.
//
//   const line = sung(voice)            a pitch fifty times a second, of a voice by itself
//   const line = led(song, tuning)      the same of whoever leads in a whole band: less sure
//   notesOn(line, beats, 4, ...)        [{ at, long, midi, sure }], in quarters of a beat
import { Fft } from "./fft.js";
import { clamp, looks, quantile, thinned } from "./looks.js";
import { RATE } from "./file.js";

const SLOW = 12000, HOP = 240;
/** Looks a second. */
export const EACH = SLOW / HOP;
/** The lowest and the highest that anybody leads (midi). */
const LOWEST = 40, HIGHEST = 91;
const midi = (hz) => 69 + 12 * Math.log2(hz / 440);

/** Of what might be meant at each look, the way that leaps least. `silent` is how much must speak for a note. */
function followed(all, silent) {
  let was = [0], states = [[]];
  const back = [];
  for (const now of all) {
    const from = [], next = [];
    // (The first state is silence.)
    let [b, k] = [was[0], 0];
    states.forEach((_, j) => { const s = was[j + 1] - 0.35; if (s > b) { b = s; k = j + 1; } });
    next.push(b + silent); from.push(k);
    for (const [m, much] of now) {
      let [b, k] = [was[0] - 0.35, 0];
      states.forEach((o, j) => { if (o[0] === undefined) return; const s = was[j + 1] - Math.min(0.9, 0.09 * Math.abs(o[0] - m)); if (s > b) { b = s; k = j + 1; } });
      next.push(b + much); from.push(k);
    }
    const top = Math.max(...next);
    was = next.map((x) => x - top); states = now.length ? now : []; back.push(from);
  }
  const pitch = new Float32Array(all.length), sure = new Float32Array(all.length);
  let k = was.indexOf(Math.max(...was));
  for (let t = all.length - 1; t >= 0; t--) { if (k > 0) { pitch[t] = all[t][k - 1][0]; sure[t] = all[t][k - 1][1]; } k = back[t][k]; }
  return { pitch, sure };
}

/** A voice by itself: how far a wave lies from its next (McLeod and Wyvill 2005). */
export function sung(voice) {
  const x = thinned(voice, RATE / SLOW), n = 2048, w = 1024, half = w >> 1, fft = new Fft(n), re = new Float64Array(n), im = new Float64Array(n), many = Math.floor(x.length / HOP) + 1, least = Math.floor(SLOW / 1500), most = Math.floor(SLOW / 80);
  const level = new Float32Array(many), all = new Array(many), sum = [0, 1].map(() => new Float64Array(w + 1));
  const put = (to, s, t) => { to.fill(0); const at = t * HOP - half; for (let i = Math.max(0, -at), end = Math.min(w, x.length - at); i < end; i++) to[i] = x[at + i]; for (let i = 0; i < w; i++) s[i + 1] = s[i] + to[i] * to[i]; level[t] = Math.sqrt(s[w] / w); };
  const peaks = (ac, s, t) => {
    const like = (lag) => { const m = s[w - lag] + s[w] - s[lag]; return m > 1e-9 ? (2 * ac[lag]) / n / m : 0; }, out = [];
    let [a, b] = [like(least - 1), like(least)], top = 0;
    for (let lag = least; lag < most; lag++) {
      const c = like(lag + 1);
      if (b > 0.35 && b >= a && b > c) { const d = clamp((0.5 * (a - c)) / (a - 2 * b + c - 1e-9), -0.5, 0.5); out.push([midi(SLOW / (lag + d)), b]); top = Math.max(top, b); }
      a = b; b = c;
    }
    // (Twice as long a wave is as like: the shortest that is nearly as good is meant.)
    return out.filter(([m, b]) => b > top - 0.25 && m >= LOWEST && m <= HIGHEST).map(([m, b]) => [m, b - 0.0035 * (HIGHEST - m)]).sort((p, q) => q[1] - p[1]).slice(0, 5);
  };
  for (let t = 0; t < many; t += 2) {
    put(re, sum[0], t); if (t + 1 < many) put(im, sum[1], t + 1); else im.fill(0);
    fft.run(re, im);
    // What each is like, moved against itself: both at once, for both are even.
    const p = new Float64Array(n / 2 + 1), q = new Float64Array(n / 2 + 1);
    for (let k = 0; k <= n / 2; k++) { const j = (n - k) & (n - 1); p[k] = ((re[k] + re[j]) ** 2 + (im[k] - im[j]) ** 2) / 4; q[k] = ((im[k] + im[j]) ** 2 + (re[j] - re[k]) ** 2) / 4; }
    for (let k = 0; k <= n / 2; k++) { re[k] = p[k]; im[k] = q[k]; if (k && k < n / 2) { re[n - k] = p[k]; im[n - k] = q[k]; } }
    fft.run(re, im);
    all[t] = peaks(re, sum[0], t); if (t + 1 < many) all[t + 1] = peaks(im, sum[1], t + 1);
  }
  const loud = quantile(level, 0.95), line = followed(all.map((x, t) => (level[t] > 0.03 * loud ? x : [])), 0.62);
  return { ...line, level, loud };
}

/** Whoever leads in a whole band: of all pitches the one most of what sounds would belong to, high rather than low, and loud. */
export function led(song) {
  const x = thinned(song, RATE / SLOW), n = 2048, LOW = 50, HIGH = 90, FINE = 3, many = (HIGH - LOW) * FINE + 1, all = [], level = [];
  const partials = [1, 0.75, 0.55, 0.42, 0.32, 0.24, 0.18], f0 = Array.from({ length: many }, (_, i) => 440 * 2 ** ((LOW + i / FINE - 69) / 12));
  looks(x, n, HOP, (t, power) => {
    const s = new Float64Array(many), a = new Float64Array(n / 2 + 1);
    let total = 1e-9;
    for (let k = 12; k < 860; k++) if (power[k] > power[k - 1] && power[k] >= power[k + 1]) { a[k] = Math.sqrt(Math.sqrt(power[k])); total += a[k]; }
    for (let i = 0; i < many; i++) for (let h = 0; h < partials.length; h++) {
      const k = (f0[i] * (h + 1) * n) / SLOW, r = Math.round(k);
      if (r + 1 >= a.length) break;
      let best = 0;
      for (let j = r - 1; j <= r + 1; j++) best = Math.max(best, a[j] * Math.max(0, 1 - Math.abs(j - k) / 1.6));
      s[i] += partials[h] * best;
    }
    const peaks = [];
    for (let i = 1; i < many - 1; i++) if (s[i] > s[i - 1] && s[i] >= s[i + 1]) peaks.push([LOW + i / FINE, s[i]]);
    peaks.sort((p, q) => q[1] - p[1]);
    all.push(peaks.slice(0, 5)); level.push(total);
  });
  const best = all.map((x) => x[0]?.[1] ?? 0), usual = quantile(best, 0.8) || 1;
  const line = followed(all.map((x) => x.map(([m, s]) => [m, clamp((0.8 * s) / usual, 0, 1) + 0.004 * (m - 66)])), 0.45);
  return { ...line, level: Float32Array.from(level), loud: quantile(level, 0.95) };
}

/**
 * A line of pitches as notes on a grid of `grid` cells a beat: in each cell what most of it is, kept to what stands beside it. `struck` are how hard something begins at each cell
 * (a syllable on the same pitch is a new note), `scale` the twelve notes of the key as a set, `tuning` how far the song stands over everybody's pitch.
 */
export function notesOn({ pitch, sure }, beats, grid, { struck = null, own = null, tuning = 0 } = {}) {
  const cells = (beats.length - 1) * grid, LOW = LOWEST - 1, MANY = HIGHEST - LOW + 2, CHANGE = 0.42, score = [];
  const at = (c) => { const b = Math.floor(c / grid); return b >= beats.length - 1 ? beats.at(-1) : beats[b] + ((beats[b + 1] - beats[b]) * (c - b * grid)) / grid; }, look = (s) => (s / RATE) * EACH;
  for (let c = 0; c < cells; c++) {
    const row = new Float32Array(MANY), a = Math.max(0, Math.round(look(at(c)))), b = Math.min(pitch.length, Math.max(a + 1, Math.round(look(at(c + 1)))));
    let none = 0;
    for (let t = a; t < b; t++) {
      if (!pitch[t]) { none++; continue; }
      const m = pitch[t] - tuning - LOW, k = Math.round(m);
      for (let j = k - 1; j <= k + 1; j++) if (j > 0 && j < MANY) row[j] += Math.min(1, sure[t] + 0.1) * Math.max(0, 1 - Math.abs(m - j) ** 1.5 * 1.4);
    }
    const n = Math.max(1, b - a);
    for (let j = 1; j < MANY; j++) row[j] = row[j] / n - (own && !own.has((LOW + j) % 12) ? 0.06 : 0);
    row[0] = (0.9 * none) / n + 0.02;
    score.push(row);
  }
  let was = Float32Array.from(score[0] ?? [0]);
  const back = [];
  for (let c = 1; c < cells; c++) {
    let top = 0;
    for (let j = 1; j < MANY; j++) if (was[j] > was[top]) top = j;
    const now = new Float32Array(MANY), from = new Uint8Array(MANY), leap = was[top] - CHANGE;
    for (let j = 0; j < MANY; j++) { const stays = was[j] >= leap; from[j] = stays ? j : top; now[j] = (stays ? was[j] : leap) + score[c][j]; }
    was = now; back.push(from);
  }
  const path = new Uint8Array(cells);
  if (cells) { let k = 0; was.forEach((x, j) => { if (x > was[k]) k = j; }); path[cells - 1] = k; }
  for (let c = cells - 1; c > 0; c--) path[c - 1] = back[c - 1][path[c]];
  const out = [];
  for (let c = 0; c < cells;) {
    const j = path[c];
    let d = c + 1;
    while (d < cells && path[d] === j && !(j && struck && struck[d] > 1)) d++;
    if (j) { let s = 0; for (let i = c; i < d; i++) s += score[i][j]; const long = d - c; out.push({ at: c, long, midi: LOW + j, sure: clamp((s / long) * (long === 1 ? 0.85 : 1) * 1.1, 0, 1) }); }
    c = d;
  }
  return out;
}
