// What every part of the ear needs: sound at a lower rate, and its spectrum look by look.
import { Fft, hann } from "./fft.js";

export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const mean = (all) => { let s = 0; for (const x of all) s += x; return all.length ? s / all.length : 0; };
/** What so much of them (0 to 1) lies under. */
export const quantile = (all, p) => { const s = Float64Array.from(all).sort(); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };
export const rms = (x, from = 0, to = x.length) => { let s = 0; for (let i = from; i < to; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, to - from)); };
export const softmax = (x, at) => 1 / (1 + Math.exp(-(x - at)));

/** Both sides as one, less what is in `without` (tracks of the same length). */
export function middle({ l, r }, ...without) {
  const out = new Float32Array(l.length);
  for (let i = 0; i < out.length; i++) out[i] = 0.5 * (l[i] + r[i]);
  for (const x of without) for (let i = 0; i < out.length; i++) out[i] -= 0.5 * (x.l[i] + x.r[i]);
  return out;
}

/** Every so many samples one, after all that would fold is taken out. */
export function thinned(x, by) {
  const half = 8 * by, row = Float64Array.from({ length: 2 * half + 1 }, (_, k) => {
    const u = (k - half) / by, w = (k - half) / (half + 1), y = Math.PI * 0.9 * u;
    return (u ? Math.sin(y) / y : 1) * (0.42 + 0.5 * Math.cos(Math.PI * w) + 0.08 * Math.cos(2 * Math.PI * w));
  });
  const sum = row.reduce((a, b) => a + b, 0), out = new Float32Array(Math.floor(x.length / by));
  for (let i = 0; i < out.length; i++) {
    const at = i * by - half, from = Math.max(0, -at), to = Math.min(row.length, x.length - at);
    let y = 0;
    for (let k = from; k < to; k++) y += x[at + k] * row[k];
    out[i] = y / sum;
  }
  return out;
}

/** Its spectrum every `hop` samples, `n` long about each: `each(t, power)` for look `t`. (Two looks share a transform.) Gives how many looks there are. */
export function looks(x, n, hop, each) {
  const fft = new Fft(n), window = hann(n), re = new Float64Array(n), im = new Float64Array(n), half = n / 2, many = Math.floor(x.length / hop) + 1, a = new Float32Array(half + 1), b = new Float32Array(half + 1);
  const put = (to, at) => { to.fill(0); for (let i = Math.max(0, -at), end = Math.min(n, x.length - at); i < end; i++) to[i] = x[at + i] * window[i]; };
  for (let t = 0; t < many; t += 2) {
    put(re, t * hop - half); put(im, (t + 1) * hop - half);
    fft.run(re, im);
    for (let k = 0; k <= half; k++) {
      const j = (n - k) & (n - 1);
      a[k] = ((re[k] + re[j]) ** 2 + (im[k] - im[j]) ** 2) / 4; b[k] = ((im[k] + im[j]) ** 2 + (re[j] - re[k]) ** 2) / 4;
    }
    each(t, a);
    if (t + 1 < many) each(t + 1, b);
  }
  return many;
}
/** Places in a row of numbers that lie between two: straight across. */
export const at = (row, x) => { const k = clamp(Math.floor(x), 0, row.length - 1), t = clamp(x - k, 0, 1), a = row[k]; return a + ((row[k + 1] ?? a) - a) * t; };
