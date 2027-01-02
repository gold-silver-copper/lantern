// The voice and the drums of a song, guessed at where no net has told them apart. What is struck stands upright in a spectrum and what is
// held lies flat; who sings is in the middle, neither lies still nor is struck, and has the range of a throat.

import { Fft, hann } from "./fft.js";

const N = 4096, HOP = 1024, BINS = N / 2 + 1, RATE = 48000;
/** Looks to either side by which a sound is told to be held, and by which it is told to lie still; bins by which it is told to be struck. */
const HELD = [-8, -6, -4, -2, 0, 2, 4, 6, 8], STILL = [-32, -24, -16, -8, 0, 8, 16, 24, 32], UP = [-10, -7, -5, -2, 0, 2, 5, 7, 10], REACH = 32;
/** Looks worked on at a time. */
const MANY = 256;

/** The middle one of nine rows, number by number (Devillard's nineteen exchanges). */
function middle(rows, out, n) {
  const [r0, r1, r2, r3, r4, r5, r6, r7, r8] = rows;
  for (let i = 0; i < n; i++) {
    let a = r0[i], b = r1[i], c = r2[i], d = r3[i], e = r4[i], f = r5[i], g = r6[i], h = r7[i], j = r8[i], t;
    if (b > c) { t = b; b = c; c = t; } if (e > f) { t = e; e = f; f = t; } if (h > j) { t = h; h = j; j = t; }
    if (a > b) { t = a; a = b; b = t; } if (d > e) { t = d; d = e; e = t; } if (g > h) { t = g; g = h; h = t; }
    if (b > c) { t = b; b = c; c = t; } if (e > f) { t = e; e = f; f = t; } if (h > j) { t = h; h = j; j = t; }
    if (a > d) { d = a; } if (f > j) { f = j; } if (e > h) { t = e; e = h; h = t; }
    if (d > g) { g = d; } if (b > e) { e = b; } if (c > f) { c = f; } if (e > h) { e = h; }
    if (e > c) { t = e; e = c; c = t; } if (g > e) { e = g; } if (e > c) { e = c; }
    out[i] = e;
  }
}
const ramp = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));

/** `{ voice: { l, r }, drums: { l, r } }`, as long as the song. `tell` hears how far it is. */
export function guessed({ l, r }, tell = () => {}) {
  const frames = l.length, looks = Math.ceil(frames / HOP) + 4, window_ = hann(N), fft = new Fft(N), re = new Float64Array(N), im = new Float64Array(N);
  const out = [0, 1, 2, 3].map(() => new Float32Array(frames)), [vl, vr, dl, dr] = out;
  // (What is before the first and after the last look is silence.)
  const none = new Float32Array(BINS), held = new Float32Array(BINS), still = new Float32Array(BINS), up = new Float32Array(BINS), rows = UP.map(() => new Float32Array(BINS));
  const throat = Float32Array.from({ length: BINS }, (_, k) => { const f = (k * RATE) / N; return ramp(f, 120, 260) * (1 - ramp(f, 7000, 12000)); }), low = Float32Array.from({ length: BINS }, (_, k) => ramp((k * RATE) / N, 40, 110));
  // A ring of looks: both sides' spectra, and what both share.
  const many = 2 * REACH + 1, ring = Array.from({ length: many }, () => ({ t: -1e9, lr: new Float32Array(BINS), li: new Float32Array(BINS), rr: new Float32Array(BINS), ri: new Float32Array(BINS), mid: new Float32Array(BINS), side: new Float32Array(BINS) }));
  const at = (t) => { const x = ring[((t % many) + many) % many]; return x.t === t ? x : null; };
  const seen = (t) => {
    const x = ring[((t % many) + many) % many], from = t * HOP - N / 2;
    x.t = t;
    for (let i = 0; i < N; i++) { const k = from + i, w = window_[i]; if (k >= 0 && k < frames) { re[i] = l[k] * w; im[i] = r[k] * w; } else re[i] = im[i] = 0; }
    fft.run(re, im);
    for (let k = 0; k < BINS; k++) {
      const g = (N - k) % N, a = (re[k] + re[g]) / 2, b = (im[k] - im[g]) / 2, c = (im[k] + im[g]) / 2, d = (re[g] - re[k]) / 2;
      x.lr[k] = a; x.li[k] = b; x.rr[k] = c; x.ri[k] = d;
      x.mid[k] = Math.hypot(a + c, b + d) / 2; x.side[k] = Math.hypot(a - c, b - d) / 2;
    }
  };
  /** Two masked sides as sound, added where they belong. */
  const sounded = (x, mask, L, R, from) => {
    for (let k = 0; k < BINS; k++) {
      const m = mask[k], a = x.lr[k] * m, b = k % (N / 2) ? x.li[k] * m : 0, c = x.rr[k] * m, d = k % (N / 2) ? x.ri[k] * m : 0, g = (N - k) % N;
      re[k] = a - d; im[k] = b + c; re[g] = a + d; im[g] = c - b;
    }
    fft.run(im, re);
    // (Four looks stand over each sample; two windows, squared, come to one and a half.)
    for (let i = 0; i < N; i++) { const k = from + i; if (k >= 0 && k < frames) { const w = window_[i] / (1.5 * N); L[k] += re[i] * w; R[k] += im[i] * w; } }
  };
  const drums = new Float32Array(BINS), voice = new Float32Array(BINS);
  for (let t = 0; t < REACH && t < looks; t++) seen(t);
  for (let t = 0; t < looks; t++) {
    if (t + REACH < looks) seen(t + REACH);
    const x = at(t), { mid, side } = x;
    middle(HELD.map((d) => at(t + d)?.mid ?? none), held, BINS);
    middle(STILL.map((d) => at(t + d)?.mid ?? none), still, BINS);
    UP.forEach((d, i) => { const row = rows[i]; for (let k = 0; k < BINS; k++) { const j = k + d; row[k] = mid[j < 0 ? -j : j >= BINS ? 2 * BINS - 2 - j : j]; } });
    middle(rows, up, BINS);
    for (let k = 0; k < BINS; k++) {
      const p = up[k] * up[k], h = held[k] * held[k], struck = p / (p + 1.4 * h + 1e-12), m = mid[k], s = side[k];
      drums[k] = struck * struck * (3 - 2 * struck);
      const centre = Math.max(0, (m * m - 1.6 * s * s) / (m * m + s * s + 1e-12)), moves = Math.max(0, (m - 0.9 * still[k]) / (m + 1e-9));
      voice[k] = (1 - drums[k]) * throat[k] * centre * ramp(moves, 0.12, 0.6);
      drums[k] *= 0.35 + 0.65 * low[k];
    }
    sounded(x, voice, vl, vr, t * HOP - N / 2);
    sounded(x, drums, dl, dr, t * HOP - N / 2);
    if (t % MANY === 0) tell(t / looks);
  }
  return { voice: { l: vl, r: vr }, drums: { l: dl, r: dr } };
}
