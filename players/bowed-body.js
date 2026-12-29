// The boxes of the violin family: what the bridge's push becomes in the air.
//
// A box is its modes, forty or so here: a push at the bridge sets each ringing, and each
// moves air. As a finger rocks, the partials of a note cross them, each partial its own
// way, and that shimmer is what makes a held note alive. Low modes sound alike all round;
// high ones send sound out in lobes, so two ears hear them unlike: the width.
//
// HEARD is what a box passes on, in dB at each sixth of an octave from `low` Hz: fitted
// to the partials (less a saw's own) of some 250 notes each, all strings, pp to ff, of
// the University of Iowa's instruments (a violin's: the mean of two). The air's mode and
// the box's first ones are where they are known to be: 280, 450 and 550 Hz on a violin.
// The modes that make that curve are drawn from a seed, so each seed is another
// instrument of the kind; two real ones differ as much.

import { Biquad, Noise, TAU, clamp, hz } from "./dsp.js";

const HEARD = {
  violin: { corner: 3800, hill: 2500, open: [55, 62, 69, 76], rings: 1.7, low: 180, db: [-24, -24, -17, -2, 6, 1, 1, 2, 3, -2, 2, -3, -1, 5, 1, -4, 1, -3, -1, 1, 1, 6, 6, 2, 2, 1, 1, 1, -2, -5, -8, -10, -12, -14, -16, -18, -19, -20, -22] },
  viola: { corner: 2900, hill: 2000, open: [48, 55, 62, 69], rings: 2.1, low: 125, db: [-24, -34, -30, -20, -10, -2, -6, -6, -3, 4, -1, 0, -3, -5, -2, 5, 5, 2, 2, -1, 0, 7, 3, 4, 9, 4, -1, -3, -3, -9, -12, -15, -17, -19, -22, -24, -26, -28, -30, -32, -31, -31] },
  cello: { corner: 2300, hill: 1400, open: [36, 43, 50, 57], rings: 2.8, low: 64, db: [-21, -26, -21, -7, -7, -13, -12, -12, -10, -1, 1, -4, -8, -3, -4, -3, 6, -2, -2, -2, -4, 1, 3, 5, 1, 2, 3, 0, 4, 5, 5, 0, -2, -7, -11, -14, -14, -17, -19, -18, -20, -21, -22, -26, -28, -27, -27] },
  // (An erhu's: 150 clips of a dataset of its techniques by several players, CC BY, zenodo.org/records/4320991.
  // Its hill at 1.5 to 1.9 kHz is where a laser found the skin's modes: 1570 and 1870 Hz, Long and others 2022.)
  erhu: { corner: 4200, hill: 1800, open: [62, 69], rings: 1.2, low: 280, db: [-16, -14, -7, -2, 10, 11, 5, 1, 5, 4, -9, -8, -10, -3, 6, 14, 16, 11, -3, -10, -9, -7, -8, -9, -7, -2, -7, -16, -13, -15, -18, -18, -19, -21, -23] },
  contrabass: { corner: 1700, hill: 900, open: [28, 33, 38, 43], rings: 4, low: 38, db: [-5, -3, 2, 8, 15, 17, 15, 15, 21, 22, 17, 14, 14, 15, 17, 15, 5, 4, 6, 8, 8, 11, 8, 1, 0, -3, -1, 3, 3, 2, -1, 1, -1, 3, -1, -2, -4, -6, -7, -8, -7, -7, -9, -11, -9, -11, -11, -11, -12, -12, -12, -12] },
};
const APART = 1.115;
/** How loud a string that is not played answers one that has its partial (a share of what the box makes of that partial). */
const ANSWER = 0.2;

/** The hundreds of small modes over those: they take a corner apart in time and leave what is heard of each partial as it was (allpasses, `ms` long). */
class Smear {
  constructor(rate, ms) { this.lines = ms.map((m) => new Float64Array(Math.max(1, Math.round((m * rate) / 1000)))); this.at = new Int32Array(ms.length); }
  run(x, n) {
    for (let k = 0; k < this.lines.length; k++) {
      const line = this.lines[k], size = line.length;
      let at = this.at[k];
      for (let i = 0; i < n; i++) { const y = line[at], v = x[i] - 0.6 * y; line[at] = v + 1e-20; x[i] = y + 0.6 * v; if (++at === size) at = 0; }
      this.at[k] = at;
    }
  }
}

/**
 * What a mute does, in dB, at so many times the hill of the bridge. It is weight there, so the hill sinks:
 * 5 to 13 dB from 1 to 2.5 kHz on a violin, 2 to 5 over that (a mute of 1 g, Elie and others 2014), and
 * a little more than without it near 380 and 750 Hz (Evangelista and Freire 2025).
 */
function muted(x) {
  const near = (at, wide) => Math.exp(-((Math.log2(x / at) / wide) ** 2));
  return 1.5 * near(0.15, 0.4) + 2 * near(0.3, 0.35) - 11 * near(0.72, 0.62) - 4 / (1 + (1.05 / x) ** 6);
}

export class Body {
  constructor(rate, kind, seed = 1, { mute = false, wide = 0.5, pan = 0 } = {}) {
    const { low, db, corner, hill, open, rings } = HEARD[kind], noise = new Noise(seed * 7 + 3), at = [], qs = [];
    const top = Math.min(17000, rate * 0.42);
    for (let f = low * 0.95; f < top; f *= APART * (1 + 0.035 * noise.next())) { at.push(f); qs.push((26 + 10 * noise.next()) * (f > 5000 ? 0.6 : 1)); }
    while (at.length & 3) { at.pop(); qs.pop(); }
    const n = (this.n = at.length), signs = at.map(() => (noise.next() < 0 ? -1 : 1));
    // How loud each has to be for the curve to come out: by turns, each put right by how far off the curve is about it.
    const spots = Array.from({ length: Math.ceil(18 * Math.log2(top / low)) }, (_, i) => low * 2 ** (i / 18)).filter((f) => f < top);
    const want = spots.map((_, i) => { const j = Math.min(db.length - 1.001, i / 3), k = Math.floor(j); const f = spots[i], more = Math.min(0, -8 * Math.log2(f / (low * 2 ** ((db.length - 1) / 6)))), step = Math.sin((Math.PI * f) / rate) / ((Math.PI * f) / rate);
      // (Less what a plain bow's string has lost already: its corner, and the four samples a step takes.)
      const lost = 10 * Math.log10((1 + (f / corner) ** 2) * (1 + (f / corner / 1.9) ** 2)) - 80 * Math.log10(step);
      return db[k] + (db[k + 1] - db[k]) * (j - k) + (more || 0) + Math.min(24, lost); });
    const [re, im, near] = [0, 1, 2].map(() => spots.map(() => new Float64Array(n)));
    spots.forEach((f, i) => at.forEach((g, k) => { const x = qs[k] * (f / g - g / f), d = 1 / (1 + x * x); re[i][k] = d * signs[k]; im[i][k] = -x * d * signs[k]; near[i][k] = d * d; }));
    const gain = at.map((f) => 10 ** (want[clamp(Math.round(18 * Math.log2(f / low)), 0, want.length - 1)] / 20));
    const off = spots.map(() => 0);
    for (let turn = 0; turn < 24; turn++) {
      const power = spots.map((_, i) => { let [a, b] = [0, 0]; for (let k = 0; k < n; k++) { a += gain[k] * re[i][k]; b += gain[k] * im[i][k]; } return a * a + b * b; });
      spots.forEach((_, i) => { let s = 0, m = 0; for (let j = Math.max(0, i - 2); j <= Math.min(spots.length - 1, i + 2); j++) { s += power[j]; m++; } off[i] = want[i] - 10 * Math.log10(s / m + 1e-12); });
      for (let k = 0; k < n; k++) { let s = 0, m = 1e-9; for (let i = 0; i < spots.length; i++) { s += near[i][k] * off[i]; m += near[i][k]; } gain[k] *= 10 ** (clamp(s / m, -6, 6) / 32); }
    }
    // The strings that are not played hang on the same bridge: a note that has a partial of theirs sets them ringing,
    // and they go on after it (what Fletcher and Sanders found to be much of a violin's after-ring).
    const strings = open.flatMap((midi) => [1, 2, 3].map((h) => ({ f: h * hz(midi), rings: (rings * (1 - 0.18 * h)) }))).filter(({ f }) => f < top);
    while ((n + strings.length) & 3) strings.pop();
    const all = (this.all = n + strings.length);
    [this.b, this.c, this.d, this.l, this.r, this.s, this.t] = Array.from({ length: 7 }, () => new Float64Array(all));
    strings.forEach(({ f, rings }, i) => {
      const k = n + i, w = (TAU * f * (1 + 0.0004 * noise.next())) / rate, a = 6.91 / (rings * rate), g = ANSWER * 10 ** (want[clamp(Math.round(18 * Math.log2(f / low)), 0, want.length - 1)] / 20) * (noise.next() < 0 ? -1 : 1);
      this.b[k] = a / (1 + a); this.c[k] = (-2 * Math.cos(w)) / (1 + a); this.d[k] = (1 - a) / (1 + a);
      this.l[k] = g * (1 - 0.3 * (pan + 0.5 * noise.next())); this.r[k] = g * (1 + 0.3 * (pan + 0.5 * noise.next()));
    });
    for (let k = 0; k < n; k++) {
      const f = at[k], heavy = mute ? 10 ** (muted(f / hill) / 20) : 1;
      const w = (TAU * f) / rate, a = Math.sin(w) / (2 * qs[k]);
      this.b[k] = a / (1 + a); this.c[k] = (-2 * Math.cos(w)) / (1 + a); this.d[k] = (1 - a) / (1 + a);
      const lobe = wide * clamp(Math.log2(f / (low * 2)) / 3, 0, 1) * noise.next() * 1.7, g = gain[k] * signs[k] * heavy;
      this.l[k] = g * (1 + lobe) * Math.min(1, 1 - pan); this.r[k] = g * (1 - lobe) * Math.min(1, 1 + pan);
    }
    // (As long as the box is large: over some 6 ms in a violin, 25 in a contrabass.)
    const size = (180 / low) ** 0.9;
    this.smear = new Smear(rate, [0.53, 0.87, 1.37].map((m) => m * size * (1 + 0.08 * noise.next())));
    this.floor = new Biquad(rate, "high", low * 0.75, 0.7);
    this.u = new Float64Array(128); this.quiet = 1e9;
    this.rate = rate; this.usual = 0;
    let [sum, m] = [0, 0];
    for (let f = low; f < low * 8; f *= 1.06) { sum += Math.log(this.loud(f)); m++; }
    this.usual = Math.exp(sum / m);
  }
  /** How much of a saw of `f0` Hz it passes on (a power), by its first dozen partials. */
  loud(f0) {
    const { n, b, c, d, l, r, rate } = this;
    let all = 0;
    for (let h = 1; h <= 12 && h * f0 < rate * 0.4; h++) {
      const w = (TAU * h * f0) / rate, [c1, s1, c2, s2] = [Math.cos(w), -Math.sin(w), Math.cos(2 * w), -Math.sin(2 * w)];
      let [x, y] = [0, 0];
      for (let k = 0; k < n; k++) {
        const g = b[k] * (l[k] + r[k]) * 0.5, p = 1 + c[k] * c1 + d[k] * c2, q = c[k] * s1 + d[k] * s2, e = g / (p * p + q * q);
        x += e * ((1 - c2) * p - s2 * q); y -= e * (s2 * p + (1 - c2) * q);
      }
      all += (x * x + y * y) / (h * h);
    }
    return all + 1e-9;
  }
  /** What a player gives a note so that it stands less far out of its neighbours: a third of what the box does to it. */
  evens(f0) { return clamp((this.usual / this.loud(f0)) ** 0.18, 0.4, 2.2); }
  /** What is heard of the push `x` (from its first sample, 128 at most), added to `L` and `R`. */
  run(x, L, R, from, to) {
    const { all: n, b, c, d, l, r, s, t, floor, u } = this;
    for (let i = from; i < to; i++) u[i - from] = floor.run(x[i - from]);
    this.smear.run(u, to - from);
    // (Four modes at a time over the whole stretch: three times as quick as mode by mode.)
    for (let k = 0; k < n; k += 4) {
      const b0 = b[k], b1 = b[k + 1], b2 = b[k + 2], b3 = b[k + 3], c0 = c[k], c1 = c[k + 1], c2 = c[k + 2], c3 = c[k + 3], d0 = d[k], d1 = d[k + 1], d2 = d[k + 2], d3 = d[k + 3];
      const l0 = l[k], l1 = l[k + 1], l2 = l[k + 2], l3 = l[k + 3], r0 = r[k], r1 = r[k + 1], r2 = r[k + 2], r3 = r[k + 3];
      let s0 = s[k], s1 = s[k + 1], s2 = s[k + 2], s3 = s[k + 3], t0 = t[k], t1 = t[k + 1], t2 = t[k + 2], t3 = t[k + 3];
      for (let i = from; i < to; i++) {
        const v = u[i - from], v0 = b0 * v, v1 = b1 * v, v2 = b2 * v, v3 = b3 * v;
        const y0 = v0 + s0, y1 = v1 + s1, y2 = v2 + s2, y3 = v3 + s3;
        s0 = t0 - c0 * y0; s1 = t1 - c1 * y1; s2 = t2 - c2 * y2; s3 = t3 - c3 * y3;
        t0 = -v0 - d0 * y0; t1 = -v1 - d1 * y1; t2 = -v2 - d2 * y2; t3 = -v3 - d3 * y3;
        L[i] += l0 * y0 + l1 * y1 + (l2 * y2 + l3 * y3); R[i] += r0 * y0 + r1 * y1 + (r2 * y2 + r3 * y3);
      }
      s[k] = s0; s[k + 1] = s1; s[k + 2] = s2; s[k + 3] = s3; t[k] = t0; t[k + 1] = t1; t[k + 2] = t2; t[k + 3] = t3;
    }
    let peak = 0;
    for (let k = 0; k < n; k++) { const h = Math.abs(s[k]) + Math.abs(t[k]); if (h > peak) peak = h; }
    this.quiet = peak > 1e-6 ? 0 : this.quiet + to - from;
  }
}
