// What a judge measures of a remix, knowing nothing of how it was made. All of it is of the sound.
import { Fft, hann } from "../ear/fft.js";
const RATE = 48000, N = 8192, HOP = 2400, db = (x) => 20 * Math.log10(Math.max(x, 1e-9)), mean = (x) => x.reduce((a, b) => a + b, 0) / Math.max(1, x.length), at = (x, q) => [...x].sort((a, b) => a - b)[Math.floor(q * (x.length - 1))] ?? 0;
/** Of each 50 ms: twelve tones (of 130 to 2100 Hz, each made even against its neighbours, so that drums weigh little), and how much began. */
export function looks({ l, r }) {
  const fft = new Fft(N), win = hann(N), many = Math.max(0, Math.floor((l.length - N) / HOP)), tones = new Float32Array(12 * many), begun = new Float32Array(many), re = new Float64Array(N), im = new Float64Array(N), last = new Float32Array(N / 2);
  const tone = Int8Array.from({ length: N / 2 }, (_, i) => { const f = (i * RATE) / N; return f < 130 || f > 2100 ? -1 : ((Math.round(69 + 12 * Math.log2(f / 440)) % 12) + 12) % 12; });
  for (let t = 0; t < many; t++) {
    for (let i = 0; i < N; i++) { re[i] = 0.5 * (l[t * HOP + i] + r[t * HOP + i]) * win[i]; im[i] = 0; }
    fft.run(re, im);
    const size = Float32Array.from({ length: N / 2 }, (_, i) => Math.log1p(200 * Math.hypot(re[i], im[i]) / N * 4)); let flux = 0;
    for (let i = 4; i < N / 2 - 4; i++) { flux += Math.max(0, size[i] - last[i]); if (tone[i] >= 0) { const near = (size[i - 4] + size[i - 3] + size[i + 3] + size[i + 4]) / 4; if (size[i] > size[i - 1] && size[i] >= size[i + 1]) tones[12 * t + tone[i]] += Math.max(0, size[i] - near); } }
    last.set(size); begun[t] = flux;
  }
  return { tones, begun, many };
}
/** Tones of stretches of `long` looks, `step` apart, with their mean taken away, each as long as one. */
function stretches({ tones, many }, long, step, parts = 8) {
  const out = [];
  for (let t = 0; t + long <= many; t += step) {
    const v = new Float32Array(12 * parts);
    for (let p = 0; p < parts; p++) for (let k = Math.floor(t + (p * long) / parts); k < Math.floor(t + ((p + 1) * long) / parts); k++) for (let c = 0; c < 12; c++) v[12 * p + c] += tones[12 * k + c];
    for (let p = 0; p < parts; p++) { const own = v.subarray(12 * p, 12 * p + 12), m = mean(own); let e = 0; for (let c = 0; c < 12; c++) { own[c] -= m; e += own[c] ** 2; } e = Math.sqrt(e) || 1; for (let c = 0; c < 12; c++) own[c] /= e * Math.sqrt(parts); }
    out.push(v);
  }
  return out;
}
/** How well each four seconds of a remix are found again in a song: whatever its key and pace (one key for all of it). 0 to 1, and which part of the remix is surely of it. */
export function known(remix, song) {
  const mine = stretches(remix, 80, 40), theirs = [0.7, 0.8, 0.9, 1, 1.12, 1.25, 1.4].flatMap((x) => stretches(song, Math.round(80 * x), 10)); let best = null;
  for (let up = 0; up < 12; up++) {
    const each = mine.map((v) => { let top = 0; for (const w of theirs) { let s = 0; for (let p = 0; p < 96; p += 12) for (let c = 0; c < 12; c++) s += v[p + c] * w[p + ((c + up) % 12)]; if (s > top) top = s; } return top; });
    if (!best || mean(each) > best.like) best = { like: mean(each), up: (12 - up) % 12, top: at(each, 0.9) };
  }
  return best ?? { like: 0, up: 0, top: 0 };
}
/** The pace strokes fall at, 150 to 215 a minute, and how surely: how much more begins on its sixteenths than elsewhere. */
export function pace({ l, r }) {
  const step = 240, many = Math.floor(l.length / step), e = new Float32Array(many); let low = 0;
  for (let t = 0; t < many; t++) { let s = 0; for (let i = t * step; i < (t + 1) * step; i++) { const x = l[i] + r[i]; low += (x - low) * 0.2; s += (x - low) ** 2 + 0.3 * low * low; } e[t] = Math.log1p(1e3 * s); }
  const on = Float32Array.from(e, (x, t) => Math.max(0, x - (e[t - 1] ?? x) )); let best = { bpm: 0, sure: 0 };
  // (By pieces of eight seconds, for a remix may change its pace: the pace most of them have.)
  const long = 1600, sums = new Map();
  for (let from = 0; from + long <= many; from += long / 2) {
    let own = { bpm: 0, sure: 0 }; const all = mean(on.subarray(from, from + long)) || 1;
    for (let bpm = 150; bpm <= 215; bpm += 0.5) { const w = (2 * Math.PI * bpm * 4) / 60 / (RATE / step); let [a, b] = [0, 0]; for (let t = 0; t < long; t++) { a += on[from + t] * Math.cos(w * t); b += on[from + t] * Math.sin(w * t); } const s = Math.hypot(a, b) / long / all; if (s > own.sure) own = { bpm, sure: s }; }
    const key = Math.round(own.bpm); sums.set(key, (sums.get(key) ?? 0) + own.sure);
  }
  const count = Math.max(1, Math.floor((many - long) / (long / 2)) + 1);
  for (const [bpm, s] of sums) { const near = s + (sums.get(bpm - 1) ?? 0) + (sums.get(bpm + 1) ?? 0); if (near / count > best.sure) best = { bpm, sure: near / count }; }
  return best;
}
/** What is wrong or right with any record. */
export function sound({ l, r }) {
  const n = l.length, step = RATE / 10, loud = []; let [peak, bad, clicks, full] = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) { if (!Number.isFinite(l[i]) || !Number.isFinite(r[i])) bad++; const x = Math.max(Math.abs(l[i]), Math.abs(r[i])); if (x > peak) peak = x; if (x > 0.999) full++; }
  for (let t = 0; t + step <= n; t += step) { let s = 0; for (let i = t; i < t + step; i++) s += l[i] ** 2 + r[i] ** 2; loud.push(db(Math.sqrt(s / step / 2))); }
  // A click: one sample that lies far off the line through its neighbours, while round it all is smooth.
  for (let i = 40; i < n - 40; i++) { const d = Math.abs(l[i] - 0.5 * (l[i - 1] + l[i + 1])); if (d > 0.08) { let m = 0; for (let k = 4; k < 40; k += 3) m = Math.max(m, Math.abs(l[i - k] - 0.5 * (l[i - k - 1] + l[i - k + 1])), Math.abs(l[i + k] - 0.5 * (l[i + k - 1] + l[i + k + 1]))); if (d > 12 * m) { clicks++; i += 40; } } }
  let [hole, run] = [0, 0]; for (const x of loud.slice(10, -30)) { run = x < -45 ? run + 1 : 0; hole = Math.max(hole, run); }
  const slow = loud.map((_, i) => mean(loud.slice(Math.max(0, i - 15), i + 15)));
  return { seconds: n / RATE, bad, full, peak: db(peak), loud: db(Math.sqrt(mean(loud.map((x) => 10 ** (x / 10))))), clicks, hole: hole / 10, range: at(slow, 0.95) - at(slow, 0.1) };
}
/** How unlike two remixes are: by what begins when, and by what is heard, moment by moment. 0 the same, 1 nothing in common. */
export function unlike(a, b) {
  const n = Math.min(a.many, b.many), like = (x, y) => { const mx = mean(x), my = mean(y); let [xy, xx, yy] = [0, 0, 0]; for (let i = 0; i < x.length; i++) { xy += (x[i] - mx) * (y[i] - my); xx += (x[i] - mx) ** 2; yy += (y[i] - my) ** 2; } return xy / Math.sqrt(xx * yy || 1); };
  return 1 - 0.5 * (Math.max(0, like(a.begun.subarray(0, n), b.begun.subarray(0, n))) + Math.max(0, like(a.tones.subarray(0, 12 * n), b.tones.subarray(0, 12 * n))));
}
