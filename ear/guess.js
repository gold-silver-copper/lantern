// Without the net: who sings and who drums, guessed. What is struck stands upright in a spectrum and what is held lies flat (Fitzgerald
// 2010, here with means where he has medians); and who leads stands in the middle, over the lows.
import { Fft, hann } from "./fft.js";
import { clamp } from "./looks.js";
import { RATE } from "./file.js";

const N = 2048, HOP = 512, H = N / 2, ACROSS = 8, UP = 8;

/** A song's `{ voice, drums }`, each `{ l, r }` with both sides the same. */
export function guessed({ l, r }) {
  const size = l.length, many = Math.floor(size / HOP) + 2, fft = new Fft(N), window = hann(N).map(Math.sqrt), voice = new Float32Array(size), drums = new Float32Array(size), side = l === r;
  const wide = 2 * ACROSS + 1, ring = Array.from({ length: wide }, () => ({ re: new Float64Array(N), im: new Float64Array(N), log: new Float32Array(H + 1), own: new Float32Array(H + 1), up: new Float32Array(H + 1) })), sum = new Float64Array(H + 1);
  const re = new Float64Array(N), im = new Float64Array(N), edge = (hz) => (hz * N) / RATE, [low, high] = [edge(170), edge(9000)];
  /** What is heard about look `t`, both sides in one: the left in `re`, the right in `im`. */
  const hears = (x, t) => {
    x.re.fill(0); x.im.fill(0);
    const at = t * HOP - H;
    for (let i = Math.max(0, -at), end = Math.min(N, size - at); i < end; i++) { x.re[i] = l[at + i] * window[i]; x.im[i] = r[at + i] * window[i]; }
    fft.run(x.re, x.im);
    for (let k = 0; k <= H; k++) {
      const j = (N - k) & (N - 1), a = (x.re[k] + x.re[j]) / 2, b = (x.im[k] - x.im[j]) / 2, c = (x.im[k] + x.im[j]) / 2, d = (x.re[j] - x.re[k]) / 2, mid = ((a + c) ** 2 + (b + d) ** 2) / 4, off = ((a - c) ** 2 + (b - d) ** 2) / 4;
      x.log[k] = Math.log(mid + off + 1e-9); x.own[k] = side ? 1 : clamp(1.15 - 1.6 * Math.sqrt(off / (mid + 1e-12)), 0, 1);
    }
    let s = 0;
    for (let k = 0; k < UP; k++) s += x.log[k];
    for (let k = 0; k <= H; k++) { if (k + UP <= H) s += x.log[k + UP]; if (k - UP - 1 >= 0) s -= x.log[k - UP - 1]; x.up[k] = s / (Math.min(H, k + UP) - Math.max(0, k - UP) + 1); }
  };
  const puts = (out, x, t, much) => {
    // (Of what is in the middle, one side: both are the same.)
    for (let k = 0; k <= H; k++) {
      const j = (N - k) & (N - 1), a = (x.re[k] + x.re[j]) / 2, b = (x.im[k] - x.im[j]) / 2, c = (x.im[k] + x.im[j]) / 2, d = (x.re[j] - x.re[k]) / 2, g = much[k] / 2;
      re[k] = (a + c) * g; im[k] = (b + d) * g; if (k && k < H) { re[j] = re[k]; im[j] = -im[k]; }
    }
    im[0] = im[H] = 0;
    fft.run(im, re);
    const at = t * HOP - H;
    // (Four looks stand over each sample, and their windows come to two.)
    for (let i = Math.max(0, -at), end = Math.min(N, size - at); i < end; i++) out[at + i] += (re[i] * window[i]) / N / 2;
  };
  const sings = new Float32Array(H + 1), beats = new Float32Array(H + 1);
  for (let t = -ACROSS; t < many; t++) {
    const now = ring[(t + ACROSS) % wide];
    if (t + ACROSS >= wide) for (let k = 0; k <= H; k++) sum[k] -= now.log[k];
    hears(now, t + ACROSS);
    for (let k = 0; k <= H; k++) sum[k] += now.log[k];
    if (t < 0) continue;
    const x = ring[t % wide], held = Math.min(wide, t + ACROSS + 1);
    for (let k = 0; k <= H; k++) {
      const flat = 1 / (1 + Math.exp(-1.6 * (sum[k] / held - x.up[k])));
      beats[k] = (1 - flat) ** 1.5 * 1.1; sings[k] = k < low * 0.7 || k > high * 1.3 ? 0 : clamp((k - 0.7 * low) / (0.6 * low), 0, 1) * clamp((1.3 * high - k) / (0.6 * high), 0, 1) * x.own[k] ** 2 * flat ** 0.7;
    }
    puts(drums, x, t, beats); puts(voice, x, t, sings);
  }
  return { voice: { l: voice, r: voice }, drums: { l: drums, r: drums } };
}
