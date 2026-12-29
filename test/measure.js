// node test/measure.js FILE...: what a mix is like in numbers, a row a file.
// Of its loud half: how much of it lies in each band (dB, against the whole),
// how wide each is (side against mid, dB), how far peaks stand over the level,
// how much the sound changes from one moment to the next, and its form.
import { spawnSync } from "node:child_process";
import { basename } from "node:path";

const RATE = 48000, N = 4096;
const BANDS = [[25, 60], [60, 120], [120, 250], [250, 500], [500, 1000], [1000, 2000], [2000, 4000], [4000, 8000], [8000, 16000]];
const window_ = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
const db = (x) => 10 * Math.log10(Math.max(x, 1e-12));

function fft(re, im) {
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const [wr, wi] = [Math.cos((2 * Math.PI) / len), -Math.sin((2 * Math.PI) / len)];
    for (let i = 0; i < N; i += len) {
      let [cr, ci] = [1, 0];
      for (let k = 0; k < len / 2; k++) {
        const [a, b] = [i + k, i + k + len / 2];
        const [xr, xi] = [re[b] * cr - im[b] * ci, re[b] * ci + im[b] * cr];
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr];
      }
    }
  }
}

export function measure(L, R) {
  const frames = [];
  let past = null;
  for (let at = 0; at + N <= L.length; at += N / 2) {
    // (Mid in the real part and side in the imaginary: one transform for both.)
    const [re, im] = [new Float64Array(N), new Float64Array(N)];
    let peak = 0, power = 0;
    for (let i = 0; i < N; i++) {
      const [l, r] = [L[at + i], R[at + i]];
      re[i] = 0.5 * (l + r) * window_[i]; im[i] = 0.5 * (l - r) * window_[i];
      peak = Math.max(peak, Math.abs(l), Math.abs(r)); power += (l * l + r * r) / 2;
    }
    fft(re, im);
    const mid = BANDS.map(() => 0), side = BANDS.map(() => 0);
    BANDS.forEach(([a, b], k) => {
      for (let i = Math.ceil((a * N) / RATE); i < (b * N) / RATE; i++) {
        const j = N - i;
        mid[k] += ((re[i] + re[j]) ** 2 + (im[i] - im[j]) ** 2) / 4;
        side[k] += ((im[i] + im[j]) ** 2 + (re[i] - re[j]) ** 2) / 4;
      }
    });
    const now = mid.map((m, k) => db(m + side[k]));
    const moved = past ? now.reduce((s, x, k) => s + Math.min(20, Math.abs(x - past[k])), 0) / now.length : 0;
    past = now;
    frames.push({ mid, side, level: power / N, peak, moved });
  }
  const levels = frames.map((f) => f.level).sort((a, b) => a - b);
  const loud = frames.filter((f) => f.level >= levels[levels.length >> 1]);
  const sum = (key, k) => loud.reduce((s, f) => s + f[key][k], 0);
  const mids = BANDS.map((_, k) => sum("mid", k)), sides = BANDS.map((_, k) => sum("side", k));
  const all = mids.reduce((a, b) => a + b) + sides.reduce((a, b) => a + b);
  // The form: seconds of level, their spread.
  const each = [];
  for (let i = 0; i + 23 <= frames.length; i += 23) each.push(db(frames.slice(i, i + 23).reduce((s, f) => s + f.level, 0) / 23));
  each.sort((a, b) => a - b);
  return {
    bands: mids.map((m, k) => db((m + sides[k]) / all)), wide: mids.map((m, k) => db(sides[k] / m)),
    level: db(loud.reduce((s, f) => s + f.level, 0) / loud.length),
    punch: loud.reduce((s, f) => s + 20 * Math.log10(f.peak) - db(f.level), 0) / loud.length,
    moved: loud.reduce((s, f) => s + f.moved, 0) / loud.length,
    range: each[Math.floor(each.length * 0.95)] - each[Math.floor(each.length * 0.1)],
  };
}

export function decode(file) {
  const { stdout } = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "2", "-ar", String(RATE), "-"], { maxBuffer: 2 ** 30 });
  const both = new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~7)));
  const [L, R] = [new Float32Array(both.length / 2), new Float32Array(both.length / 2)];
  for (let i = 0; i < L.length; i++) { L[i] = both[2 * i]; R[i] = both[2 * i + 1]; }
  return [L, R];
}
const row = (name, m) => `${name.slice(0, 26).padEnd(26)} ${m.bands.map((x) => x.toFixed(0).padStart(4)).join("")} | ${m.wide.map((x) => x.toFixed(0).padStart(4)).join("")} | ${[m.level, m.punch, m.moved, m.range].map((x) => x.toFixed(1).padStart(6)).join("")}`;
export const head = `${"".padEnd(26)} ${["25", "60", "120", "250", "500", "1k", "2k", "4k", "8k"].map((x) => x.padStart(4)).join("")} | width in the same bands               |  level punch moved range`;
export const mean = (all) => {
  const of = (f) => all.reduce((s, m) => s + f(m), 0) / all.length;
  return { bands: BANDS.map((_, k) => of((m) => m.bands[k])), wide: BANDS.map((_, k) => of((m) => m.wide[k])), level: of((m) => m.level), punch: of((m) => m.punch), moved: of((m) => m.moved), range: of((m) => m.range) };
};
if (process.argv[1]?.endsWith("measure.js")) {
  console.log(head);
  const all = process.argv.slice(2).map((f) => { const m = measure(...decode(f)); console.log(row(basename(f), m)); return m; });
  if (all.length > 1) console.log(row("mean", mean(all)));
}
