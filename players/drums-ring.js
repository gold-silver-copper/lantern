// What every drum here is made of: modes that ring, sound that is bent as a
// head slackens, bursts of noise, and a microphone's ear. Each writes a whole
// stroke at once, when a song is set up.

import { Biquad, Noise, TAU, clamp, keep } from "./dsp.js";

/** Even numbers from 0 to 1, of their own seed. */
export function dice(seed) {
  const n = new Noise(seed + 1);
  for (let i = 0; i < 4; i++) n.next();
  return () => 0.5 + 0.5 * n.next();
}
/** About a bell curve: most near 0, few past 2. */
export const near = (die) => (die() + die() + die() - 1.5) * 2;

/** A value between points `[x, y]`, by octaves of x. */
export function curve(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) if (x < points[i][0]) {
    const [a, u] = points[i - 1], [b, v] = points[i];
    return u + ((v - u) * Math.log(x / a)) / Math.log(b / a);
  }
  return points.at(-1)[1];
}

// (A half-band filter for what lies under a fifth of the lower rate: its images are 66 dB down.)
const HALF = [1, 3, 5, 7].map((k) => (Math.sin((Math.PI * k) / 2) / ((Math.PI * k) / 2)) * (0.5 + 0.5 * Math.cos((Math.PI * k) / 9)) ** 1.15);
const EVENED = HALF.map((v) => v / (2 * HALF.reduce((a, b) => a + b)));
/** Twice as many samples of the same sound. */
function doubled(x, n) {
  const out = new Float32Array(n), [a, b, c, d] = EVENED, last = x.length - 5;
  for (let i = 0; 2 * i < n; i++) {
    out[2 * i] = i < x.length ? x[i] : 0;
    if (2 * i + 1 >= n || i > last) continue;
    out[2 * i + 1] = i > 2 ? a * (x[i] + x[i + 1]) + b * (x[i - 1] + x[i + 2]) + c * (x[i - 2] + x[i + 3]) + d * (x[i - 3] + x[i + 4])
      : a * (x[i] + x[i + 1]) + b * ((x[i - 1] ?? 0) + x[i + 2]) + c * ((x[i - 2] ?? 0) + x[i + 3]) + d * (x[i + 4] ?? 0);
  }
  return out;
}

// (By itself and with plain numbers: twice as fast as within its loop.)
function four(L, R, from, end, c0, c1, c2, c3, d0, d1, d2, d3, a0, a1, a2, a3, b0, b1, b2, b3, l0, l1, l2, l3, r0, r1, r2, r3) {
  for (let i = from; i < end; i++) {
    const x0 = c0 * a0 - d0 * b0, x1 = c1 * a1 - d1 * b1, x2 = c2 * a2 - d2 * b2, x3 = c3 * a3 - d3 * b3;
    b0 = a0; a0 = x0; b1 = a1; a1 = x1; b2 = a2; a2 = x2; b3 = a3; a3 = x3;
    L[i] += x0 * l0 + x1 * l1 + x2 * l2 + x3 * l3;
    R[i] += x0 * r0 + x1 * r1 + x2 * r2 + x3 * r3;
  }
}

/** Modes to be rung together: each a pitch, how loud on either side, seconds to -60 dB and where in its turn it starts. */
export class Modes {
  constructor(most = 1024) { this.f = new Float64Array(most); this.l = new Float64Array(most); this.r = new Float64Array(most); this.t = new Float64Array(most); this.p = new Float64Array(most); this.n = 0; }
  add(f, l, r, t60, turn = 0) {
    const k = this.n++;
    this.f[k] = f; this.l[k] = l; this.r[k] = r; this.t[k] = t60; this.p[k] = turn;
  }
  longest() { let t = 0; for (let k = 0; k < this.n; k++) t = Math.max(t, this.t[k]); return t; }
  /** One struck (`l`, `r`) that is also fed by others: `more` times itself louder, reached in `rise` seconds. */
  fed(f, l, r, t60, turn, rise, more) {
    this.add(f, l * (1 + more), r * (1 + more), t60, turn);
    this.add(f, -l * more, -r * more, 1 / (1 / t60 + 1 / (6.9 * rise)), turn);
  }
  /**
   * Rings them all into L and R. Each stops where it is `deep` dB under the
   * loudest. Those that are low, which are those that ring long, are reckoned
   * at a half or a quarter of the rate and brought up again.
   */
  ring(L, R, rate, deep = 80) {
    const { n, f, l, r, t } = this;
    let top = 0;
    for (let k = 0; k < n; k++) top = Math.max(top, Math.abs(l[k]), Math.abs(r[k]));
    const to60 = Math.log(10 ** (deep / 20)), parts = [[], [], []];
    const long = new Float64Array(n);
    for (let k = 0; k < n; k++) {
      const a = Math.max(Math.abs(l[k]), Math.abs(r[k]));
      if (!(a > 0) || f[k] > rate * 0.46) continue;
      long[k] = Math.min(L.length, ((to60 + Math.log(a / top)) * t[k] * rate) / 6.908);
      if (long[k] > 8) parts[f[k] < rate * 0.05 ? 2 : f[k] < rate * 0.105 ? 1 : 0].push(k);
    }
    // (A few short ones are not worth the way up.)
    for (const p of [2, 1]) if (parts[p].reduce((s, k) => s + long[k], 0) < 24 * L.length) { parts[p - 1].push(...parts[p]); parts[p] = []; }
    let [x, y] = [null, null];
    for (const p of [2, 1]) {
      if (!parts[p].length && !x) continue;
      const step = 1 << p, size = Math.ceil(L.length / step) + 8;
      const [a, b] = x ? [doubled(x, size), doubled(y, size)] : [new Float32Array(size), new Float32Array(size)];
      this.bank(parts[p], a, b, rate / step, long, step);
      [x, y] = [a, b];
    }
    if (x) { x = doubled(x, L.length); y = doubled(y, L.length); for (let i = 0; i < L.length; i++) { L[i] += x[i]; R[i] += y[i]; } }
    this.bank(parts[0], L, R, rate, long, 1);
  }
  /** Four at a time: a processor does those as fast as one. */
  bank(all, L, R, rate, long, step) {
    const { f, l, r, t, p } = this;
    all.sort((a, b) => long[b] - long[a]);
    const c = new Float64Array(4), d = new Float64Array(4), y = new Float64Array(8), g = new Float64Array(8);
    for (let at = 0; at < all.length; at += 4) {
      c.fill(0); d.fill(0); y.fill(0); g.fill(0);
      for (let j = 0; j < 4 && at + j < all.length; j++) {
        const k = all[at + j], w = (TAU * f[k]) / rate, q = 10 ** (-3 / (t[k] * rate)), turn = TAU * p[k];
        c[j] = 2 * q * Math.cos(w); d[j] = q * q;
        y[j] = Math.sin(turn - w) / q; y[4 + j] = Math.sin(turn - 2 * w) / (q * q);
        g[j] = l[k]; g[4 + j] = r[k];
      }
      four(L, R, 0, Math.min(L.length, Math.floor(long[all[at]] / step)), c[0], c[1], c[2], c[3], d[0], d[1], d[2], d[3], y[0], y[1], y[2], y[3], y[4], y[5], y[6], y[7], g[0], g[1], g[2], g[3], g[4], g[5], g[6], g[7]);
    }
  }
}

/**
 * A head pushed far is a tighter one: what it sounds, read faster at first.
 * `far` is how much sharper it starts, falling to 1/e in `s` seconds.
 */
export function bent(x, rate, far, s) {
  if (far < 1e-4) return x;
  const out = new Float32Array(x.length), k = keep(s, rate), last = x.length - 3;
  let at = 0, e = far;
  for (let i = 0; i < out.length && at < last; i++) {
    const j = at | 0, t = at - j, a = x[j ? j - 1 : 0], b = x[j], c = x[j + 1], d = x[j + 2];
    out[i] = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
    at += 1 + e; e *= k;
  }
  return out;
}

/** Noise between two pitches that rises in `rise` and falls to -60 dB in `t60`, onto L and R. */
export function burst(L, R, rate, seed, { low, high, t60, rise = 0, gain, at = 0, side = 0 }) {
  if (!(gain > 0)) return;
  const [n, m] = [new Noise(seed), new Noise(seed + 77)];
  const make = () => [new Biquad(rate, "high", low, 0.6), new Biquad(rate, "low", high, 0.6)];
  const [a, b] = [make(), make()];
  const fall = 10 ** (-3 / (t60 * rate)), up = rise ? keep(rise, rate) : 0;
  let [e, u] = [gain, 1];
  const from = Math.round(at * rate), end = Math.min(L.length, from + Math.round(t60 * 1.35 * rate));
  for (let i = from; i < end; i++) {
    e *= fall; u *= up;
    const v = e * (1 - u), x = a[1].run(a[0].run(n.next())) * v, y = side ? b[1].run(b[0].run(m.next())) * v : 0;
    L[i] += x + side * y; R[i] += x - side * y;
  }
}

/** Through what stands before the ear: `[kind, Hz, q, dB]` each. */
export function heard(x, rate, ears) {
  for (const [kind, f, q, gain] of ears) {
    if ((kind === "peak" || kind === "shelf") && Math.abs(gain) < 0.05) continue;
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

/** As long as it can be heard: cut where it is `down` dB under its top for good, and faded there. */
export function trimmed(L, R, rate, down = 78) {
  let top = 0;
  for (let i = 0; i < L.length; i++) top = Math.max(top, Math.abs(L[i]), Math.abs(R[i]));
  const least = top * 10 ** (-down / 20);
  let n = L.length;
  while (n > 64 && Math.abs(L[n - 1]) < least && Math.abs(R[n - 1]) < least) n--;
  n = Math.min(L.length, n + 64);
  const fade = Math.min(n, Math.round(0.006 * rate));
  const [l, r] = [L.slice(0, n), L === R ? null : R.slice(0, n)];
  for (let i = 0; i < fade; i++) { l[n - 1 - i] *= i / fade; if (r) r[n - 1 - i] *= i / fade; }
  return { l, r: r ?? l };
}
