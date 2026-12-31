// What every drum here is made of: modes that ring, a head that slackens,
// bursts of noise, and microphones. Each works on a whole stroke at once.

import { Biquad, Noise, TAU, clamp, keep, soft } from "./dsp.js";
import { between } from "./tape.js";

/** Even numbers from 0 to 1, of their own seed. */
export function dice(seed) {
  const n = new Noise(seed + 1);
  for (let i = 0; i < 4; i++) n.next();
  return () => 0.5 + 0.5 * n.next();
}
/** About a bell curve: most near 0, few past 2. */
export const near = (die) => (die() + die() + die() - 1.5) * 2;

/** What is left each sample of what falls 60 dB in `s` seconds. */
export const falls = (s, rate) => 10 ** (-3 / (s * rate));
/** Two sides of nothing yet. */
export const pair = (n) => [new Float32Array(n), new Float32Array(n)];
/** A sound at `i`, which was silent before it began. */
const since = (x, i) => (i < 0 ? 0 : x[i]);

// (A half-band filter for what lies under a fifth of the lower rate: its images are 66 dB down.)
const HALF = [1, 3, 5, 7].map((k) => (Math.sin((Math.PI * k) / 2) / ((Math.PI * k) / 2)) * (0.5 + 0.5 * Math.cos((Math.PI * k) / 9)) ** 1.15);
const EVENED = HALF.map((v) => v / (2 * HALF.reduce((a, b) => a + b)));
/** Twice as many samples of the same sound. */
function doubled(x, n) {
  const out = new Float32Array(n), [a, b, c, d] = EVENED, last = x.length - 5;
  for (let i = 0; 2 * i < n; i++) {
    out[2 * i] = i < x.length ? x[i] : 0;
    if (2 * i + 1 < n && i <= last) out[2 * i + 1] = a * (x[i] + x[i + 1]) + b * (since(x, i - 1) + x[i + 2]) + c * (since(x, i - 2) + x[i + 3]) + d * (since(x, i - 3) + x[i + 4]);
  }
  return out;
}

/** Four modes at a time: a processor does those as fast as one. (Plain numbers in a function of its own: twice as fast as within another's loop.) */
function four(L, R, end, c, d, y, g) {
  const c0 = c[0], c1 = c[1], c2 = c[2], c3 = c[3], d0 = d[0], d1 = d[1], d2 = d[2], d3 = d[3];
  const l0 = g[0], l1 = g[1], l2 = g[2], l3 = g[3], r0 = g[4], r1 = g[5], r2 = g[6], r3 = g[7];
  let a0 = y[0], a1 = y[1], a2 = y[2], a3 = y[3], b0 = y[4], b1 = y[5], b2 = y[6], b3 = y[7];
  for (let i = 0; i < end; i++) {
    const x0 = c0 * a0 - d0 * b0, x1 = c1 * a1 - d1 * b1, x2 = c2 * a2 - d2 * b2, x3 = c3 * a3 - d3 * b3;
    b0 = a0; a0 = x0; b1 = a1; a1 = x1; b2 = a2; a2 = x2; b3 = a3; a3 = x3;
    L[i] += x0 * l0 + x1 * l1 + x2 * l2 + x3 * l3;
    R[i] += x0 * r0 + x1 * r1 + x2 * r2 + x3 * r3;
  }
}
/** Rings modes at one `step`th of the rate, each `long` samples of the whole. */
function bank(L, R, rate, step, modes) {
  modes.sort((a, b) => b.long - a.long);
  for (let at = 0; at < modes.length; at += 4) {
    const c = new Float64Array(4), d = new Float64Array(4), y = new Float64Array(8), g = new Float64Array(8);
    modes.slice(at, at + 4).forEach(({ f, l, r, t60, turn }, j) => {
      const w = (TAU * f) / rate, q = falls(t60, rate), from = TAU * turn;
      c[j] = 2 * q * Math.cos(w); d[j] = q * q;
      y[j] = Math.sin(from - w) / q; y[4 + j] = Math.sin(from - 2 * w) / (q * q);
      g[j] = l; g[4 + j] = r;
    });
    four(L, R, Math.min(L.length, Math.floor(modes[at].long / step)), c, d, y, g);
  }
}

/** One mode: its pitch, how loud on either side, seconds to -60 dB and where in its turn it starts. */
export const mode = (f, l, r, t60, turn) => ({ f, l, r, t60, turn });
/**
 * Rings modes together into L and R. Each stops where it is `deep` dB under the
 * loudest. Those that are low, which are those that ring long, are reckoned
 * at a half or a quarter of the rate and brought up again.
 */
export function ringing(L, R, rate, modes, deep = 80) {
  const loud = ({ l, r }) => Math.max(Math.abs(l), Math.abs(r));
  const top = modes.reduce((a, m) => Math.max(a, loud(m)), 0), over = Math.log(10 ** (deep / 20)), parts = [[], [], []];
  for (const m of modes) {
    if (!loud(m) || m.f > rate * 0.46) continue;
    const long = Math.min(L.length, ((over + Math.log(loud(m) / top)) * m.t60 * rate) / 6.908);
    if (long > 8) parts[m.f < rate * 0.05 ? 2 : m.f < rate * 0.105 ? 1 : 0].push({ ...m, long });
  }
  // (A few short ones are not worth the way up.)
  for (const p of [2, 1]) if (parts[p].reduce((s, m) => s + m.long, 0) < 24 * L.length) parts[p - 1].push(...parts[p].splice(0));
  let slow = null;
  for (const p of [2, 1]) {
    if (!parts[p].length && !slow) continue;
    const step = 1 << p, size = Math.ceil(L.length / step) + 8;
    slow = slow ? slow.map((x) => doubled(x, size)) : pair(size);
    bank(...slow, rate / step, step, parts[p]);
  }
  if (slow) { const [x, y] = slow.map((v) => doubled(v, L.length)); for (let i = 0; i < L.length; i++) { L[i] += x[i]; R[i] += y[i]; } }
  bank(L, R, rate, 1, parts[0]);
}

/**
 * A head pushed far is a tighter one: what it sounds, read faster at first.
 * `far` is how much sharper it starts, falling to 1/e in `s` seconds.
 */
export function slackened(x, rate, far, s) {
  if (far < 1e-4) return x;
  const out = new Float32Array(x.length), k = keep(s, rate), last = x.length - 3;
  let at = 0, e = far;
  for (let i = 0; i < out.length && at < last; i++) {
    out[i] = between(x, at | 0, at - (at | 0));
    at += 1 + e; e *= k;
  }
  return out;
}

/** Noise between two pitches that rises in `rise` and falls to -60 dB in `t60`, onto one channel or two: these `pan` apart (-1 to 1), or by so much of another noise (`side`). */
export function burst([L, R], rate, seed, { low, high, t60, rise = 0, gain, at = 0, side = 0, pan = 0 }) {
  const [[n, under, over], [m, below, above]] = [seed, seed + 77].map((s) => [new Noise(s), new Biquad(rate, "high", low, 0.6), new Biquad(rate, "low", high, 0.6)]);
  const fall = falls(t60, rate), up = rise ? keep(rise, rate) : 0;
  let e = gain, u = 1;
  const from = Math.round(at * rate), end = Math.min(L.length, from + Math.round(t60 * 1.35 * rate));
  for (let i = from; i < end; i++) {
    e *= fall; u *= up;
    const v = e * (1 - u), x = over.run(under.run(n.next())) * v, y = side ? side * above.run(below.run(m.next())) * v : -pan * x;
    L[i] += x + y;
    if (R) R[i] += x - y;
  }
}

/** Through what stands before the ear: `[kind, Hz, q, dB]` each. */
export function heard(x, rate, ears) {
  for (const [kind, f, q, gain] of ears) {
    if (Math.abs(gain) < 0.05) continue;
    const b = new Biquad(rate, kind, f, q, gain);
    for (let i = 0; i < x.length; i++) x[i] = b.run(x[i]);
  }
  return x;
}

/** How much of a push so many seconds long is left at `f`: half a sine's spectrum, its zeros filled as skin and felt do. */
export function pushed(f, seconds) {
  const x = 2 * f * seconds;
  return 1 / (1 + (x / 1.3) ** 2) ** clamp(0.5 + x * 0.12, 0.5, 1);
}

/** Close mic 8 cm away, a spaced pair overhead, and spill into the next spot mic.
 * Delays are relative to the spot, amplitudes fall inversely with distance. */
export function overheads(x, rate, { position: [across, front, height], spill: [side, depth, up], wide = 0.12 }) {
  const distance = (a, f, h) => Math.hypot(a - across, f - front, h - height);
  const lag = (d) => Math.round((d - 0.08) * rate / 343);
  const l = distance(-0.45, 0.56, 1.67), r = distance(0.45, 0.56, 1.67), left = lag(l), right = lag(r);
  // Aim the other microphone down. A cardioid hears half as much from the side as head-on.
  const spot = distance(side, depth, up + 0.08);
  const spill = lag(spot), bleed = 0.08 / spot * 0.5 * (1 + (up + 0.08 - height) / spot);
  const [L, R] = pair(x.length), air = heard(x.slice(), rate, [["high", 400, 0.7], ["low", 10000, 0.7]]);
  const a = 2 * wide / l, b = 2 * wide / r;
  for (let i = 0; i < x.length; i++) {
    const near = x[i] + bleed * since(air, i - spill);
    L[i] = near + a * since(air, i - left); R[i] = near + b * since(air, i - right);
  }
  return [L, R];
}

/** A stroke from one microphone near and two far: what those add is only how the sides differ, so that in one channel it is as it was. */
export function sides(x, rate, wide, seed) {
  if (!wide) return [x, x];
  const [L, R] = pair(x.length), [a, b, c] = [0.0013, 0.0041, 0.0097].map((s, k) => Math.round(s * rate * (1 + 0.03 * ((seed + k) % 5))));
  let low = 0;
  for (let i = 0; i < x.length; i++) {
    const s = (since(x, i - a) - 0.8 * since(x, i - b) + 0.6 * since(x, i - c)) * wide;
    low += (s - low) * 0.03;
    L[i] = x[i] + s - low; R[i] = x[i] - s + low;
  }
  return [L, R];
}
/** Its microphone and what it runs into: `ears` are `[low cut, dB at 90 Hz, at 350, at 1300, over 5000]`, and `drive` how hard it is driven. */
export function recorded(x, rate, { ears: [low, a, b, c, top], drive }) {
  heard(x, rate, [["high", low, 0.7], ["peak", 90, 0.9, a], ["peak", 350, 0.8, b], ["peak", 1300, 0.8, c], ["shelf", 5000, 0.7, top]]);
  if (drive) for (let i = 0; i < x.length; i++) x[i] = soft(x[i] * drive) / drive ** 0.6;
  return x;
}

/** As long as it can be heard: cut where it is `down` dB under its top for good, and faded there. */
export function trimmed([L, R], rate, down) {
  let top = 0;
  for (let i = 0; i < L.length; i++) top = Math.max(top, Math.abs(L[i]), Math.abs(R[i]));
  const least = top * 10 ** (-down / 20);
  let n = L.length;
  while (n > 64 && Math.abs(L[n - 1]) < least && Math.abs(R[n - 1]) < least) n--;
  n = Math.min(L.length, n + 64);
  const fade = Math.min(n, Math.round(0.006 * rate)), out = [...new Set([L, R])].map((x) => x.slice(0, n));
  for (const x of out) for (let i = 0; i < fade; i++) x[n - 1 - i] *= i / fade;
  return out;
}
