// The boxes of the violin family: what the bridge's push becomes in the air.
//
// A box is its modes, forty or so here: a push at the bridge sets each ringing, and each
// moves air. As a finger rocks, the partials of a note cross them, each partial its own
// way, and that shimmer is what makes a held note alive. Low modes sound alike all round;
// high ones send sound out in lobes, so two ears hear them unlike: the width.
//
// What a box passes on is measured (KINDS in bowed.js). The modes that make that curve are
// drawn from a seed, so each seed is another instrument of the kind; two real ones differ
// as much.

import { Biquad, Noise, TAU, clamp } from "./dsp.js";

/** How far apart the modes are (times), and how many spots of the curve there are to an octave. */
const APART = 1.115, SPOTS = 18;
const sum = (all) => all.reduce((a, b) => a + b, 0);

export class Body {
  /** What the strings on it push with, from the first sample of a block on: they add to it. */
  x = new Float64Array(128);
  /** Samples since it was last heard. */
  quiet = Infinity;
  /** `low`, `db` and `corner` are of its kind; `wide` is how unlike two ears hear it, `pan` where it stands (-0.5 to 0.5). */
  constructor(rate, { low, db, corner }, seed, { mute, wide, pan }) {
    const noise = new Noise(seed * 7 + 3), top = Math.min(17000, rate * 0.42), modes = [];
    for (let f = low * 0.95; f < top; f *= APART * (1 + 0.035 * noise.next())) modes.push({ f, q: (26 + 10 * noise.next()) * (f > 5000 ? 0.6 : 1) });
    // (They are run by fours.)
    modes.length &= ~3;
    for (const m of modes) m.sign = noise.next() < 0 ? -1 : 1;
    const want = Array.from({ length: Math.ceil(SPOTS * Math.log2(top / low)) }, (_, i) => {
      // (`db` has a value each sixth of an octave, and falls on by 8 an octave after its last. More is asked where a plain
      // bow's string has lost some already: by its corner, and by the four samples a step takes.)
      const f = low * 2 ** (i / SPOTS), at = Math.min(i / 3, db.length - 1.001), k = Math.floor(at), x = (Math.PI * f) / rate;
      const lost = 10 * Math.log10((1 + (f / corner) ** 2) * (1 + (f / corner / 1.9) ** 2)) - 80 * Math.log10(Math.sin(x) / x);
      return db[k] + (db[k + 1] - db[k]) * (at - k) - Math.max(0, i / 3 - db.length + 1) * (8 / 6) + Math.min(24, lost);
    });
    // How loud each has to be for that to come out: by turns, each put right by how far off the curve is about it.
    const answers = want.map((_, i) => modes.map(({ f, q, sign }) => {
      const r = (low * 2 ** (i / SPOTS)) / f, x = q * (r - 1 / r), d = 1 / (1 + x * x);
      return { re: sign * d, im: sign * d * x, near: d * d };
    }));
    modes.forEach((m, k) => {
      m.gain = 10 ** (want[clamp(Math.round(SPOTS * Math.log2(m.f / low)), 0, want.length - 1)] / 20);
      m.near = sum(answers.map((all) => all[k].near));
    });
    // (Loops, not maps and sums: a box is made while somebody waits, and those took four times as long.)
    for (let turn = 0; turn < 24; turn++) {
      const power = answers.map((all) => {
        let [re, im] = [0, 0];
        for (let k = 0; k < all.length; k++) { re += all[k].re * modes[k].gain; im += all[k].im * modes[k].gain; }
        return re ** 2 + im ** 2;
      });
      const off = want.map((w, i) => { const about = power.slice(Math.max(0, i - 2), i + 3); return w - 10 * Math.log10(sum(about) / about.length); });
      modes.forEach((m, k) => {
        let all = 0;
        for (let i = 0; i < off.length; i++) all += answers[i][k].near * off[i];
        m.gain *= 10 ** (clamp(all / m.near, -6, 6) / 32);
      });
    }
    // Each: its two poles, how each ear hears it, and what it is at.
    this.modes = modes.map(({ f, q, sign, gain }) => {
      const w = (TAU * f) / rate, a = Math.sin(w) / (2 * q), lobe = 1.7 * wide * clamp(Math.log2(f / low / 2) / 3, 0, 1) * noise.next();
      // (A mute is weight on the bridge: it gives way sooner, and passes less on above that.)
      const g = ((a / (1 + a)) * sign * gain) / (mute ? Math.sqrt(1 + (f / (low * 4.5)) ** 2) : 1);
      return { c: (-2 * Math.cos(w)) / (1 + a), d: (1 - a) / (1 + a), l: g * (1 + lobe) * Math.min(1, 1 - pan), r: g * (1 - lobe) * Math.min(1, 1 + pan), s: 0, t: 0 };
    });
    // The hundreds of small modes over those: they take a corner apart in time and leave what is heard of each partial
    // as it was (allpasses). (As long as the box is large: over some 6 ms in a violin, 25 in a contrabass.)
    this.small = [0.53, 0.87, 1.37].map((ms) => ({ line: new Float64Array(Math.round(ms * (180 / low) ** 0.9 * (1 + 0.08 * noise.next()) * rate / 1000)), at: 0 }));
    this.floor = new Biquad(rate, "high", low * 0.75, 0.7);
    this.rate = rate;
    const over = [];
    for (let f = low; f < low * 8; f *= 1.06) over.push(Math.log(this.loud(f)));
    this.usual = Math.exp(sum(over) / over.length);
  }
  /** How much of a saw of `hz` it passes on (a power), by its first dozen partials. */
  loud(hz) {
    let all = 1e-9;
    for (let h = 1; h <= 12 && h * hz < this.rate * 0.4; h++) {
      const w = (TAU * h * hz) / this.rate, [cos, sin] = [Math.cos(w), Math.sin(w)];
      let [x, y] = [0, 0];
      for (const { c, d, l, r } of this.modes) {
        const p = (1 + d) * cos + c, q = (1 - d) * sin, g = (l + r) / (p * p + q * q);
        x += g * p; y += g * q;
      }
      all += (x * x + y * y) * (sin / h) ** 2;
    }
    return all;
  }
  /** What a player gives a note so that it stands less far out of its neighbours: a third of what the box does to it. */
  evens(hz) { return clamp((this.usual / this.loud(hz)) ** 0.18, 0.4, 2.2); }
  /** What is heard of `x`, a block at most, added to `L` and `R`; `x` is empty then. */
  run(L, R, from, to) {
    const { x, floor, small, modes } = this, n = to - from;
    for (let i = 0; i < n; i++) x[i] = floor.run(x[i]);
    for (const one of small) {
      const { line } = one;
      let { at } = one;
      for (let i = 0; i < n; i++) { const y = line[at], v = x[i] - 0.6 * y; line[at] = v; x[i] = y + 0.6 * v; if (++at === line.length) at = 0; }
      one.at = at;
    }
    // (Four modes at a time over the whole stretch: three times as quick as mode by mode.)
    let peak = 0;
    for (let k = 0; k < modes.length; k += 4) {
      const m0 = modes[k], m1 = modes[k + 1], m2 = modes[k + 2], m3 = modes[k + 3];
      const { c: c0, d: d0, l: l0, r: r0 } = m0, { c: c1, d: d1, l: l1, r: r1 } = m1, { c: c2, d: d2, l: l2, r: r2 } = m2, { c: c3, d: d3, l: l3, r: r3 } = m3;
      let { s: s0, t: t0 } = m0, { s: s1, t: t1 } = m1, { s: s2, t: t2 } = m2, { s: s3, t: t3 } = m3;
      for (let i = 0; i < n; i++) {
        const v = x[i], y0 = v + s0, y1 = v + s1, y2 = v + s2, y3 = v + s3;
        s0 = t0 - c0 * y0; s1 = t1 - c1 * y1; s2 = t2 - c2 * y2; s3 = t3 - c3 * y3;
        t0 = -v - d0 * y0; t1 = -v - d1 * y1; t2 = -v - d2 * y2; t3 = -v - d3 * y3;
        L[from + i] += l0 * y0 + l1 * y1 + (l2 * y2 + l3 * y3); R[from + i] += r0 * y0 + r1 * y1 + (r2 * y2 + r3 * y3);
      }
      m0.s = s0; m0.t = t0; m1.s = s1; m1.t = t1; m2.s = s2; m2.t = t2; m3.s = s3; m3.t = t3;
      peak = Math.max(peak, Math.abs(s0), Math.abs(s1), Math.abs(s2), Math.abs(s3));
    }
    // (A mode at a thousandth is some millionth of what is heard.)
    this.quiet = peak > 1e-3 ? 0 : this.quiet + n;
    x.fill(0);
  }
}
