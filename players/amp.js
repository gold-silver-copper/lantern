// What a guitar is played through: an amp as far as the speaker's terminals, and
// a gate. What makes that sound is in cabinet.js.

import { PIECE, TAU, chosen, clamp, filters, pass } from "./dsp.js";

/** What of the way to it a one-pole at `f` goes in one sample. */
const pole = (rate, f) => 1 - Math.exp((-TAU * f) / rate);

/** A divider of resistors that a capacitor bridges: `low` times what is under it, all of what is over. It turns at `f`. */
class Bridge {
  constructor(rate, [low, f]) { this.less = 1 - low; this.a = pole(rate, f); this.under = 0; }
  run(x, n) {
    const { less, a } = this;
    let under = this.under;
    for (let i = 0; i < n; i++) { under += (x[i] - under) * a + 1e-20; x[i] -= less * under; }
    this.under = under;
  }
}

/**
 * A valve, in volts. What comes to it loses its top on the way: a grid is a
 * small capacitor behind a big resistor (`tops`, Hz). The capacitor before it
 * lets go in `leaks` ms; a grid driven over `up` volts charges it, in `fills`,
 * and the valve stands lower for as long as that lasts. Its cathode takes its
 * own part of the lows back (`bridge`). Then it clips: `up` volts one way,
 * `down` the other, and gives `gain` times the rest, turned over. A step is
 * given the mean of the curve along it, by the area under it, so twice the rate
 * is enough and little folds back. (On one side of 0 the difference of two areas
 * through the step is a sum through a sum: one root, one division, never 0 by 0.)
 */
class Valve {
  constructor(rate, { tops: [near = 1e6, far = 1e6] = [], leaks, fills, bridge: [low, turns] = [1, 100], up, down, gain }) {
    Object.assign(this, { up, down, gain, less: 1 - low, near: pole(rate, near), far: pole(rate, far), leak: 1000 / (leaks * rate), fill: 1000 / (fills * rate), turn: pole(rate, turns) });
    this.a = this.b = this.held = this.under = this.was = 0; this.root = 1;
  }
  run(x, n) {
    const { near, far, leak, fill, less, turn, up, down, gain } = this, ups = 1 / (up * up), downs = 1 / (down * down);
    let { a, b, held, under, was, root } = this;
    for (let i = 0; i < n; i++) {
      a += (x[i] - a) * near + 1e-20; b += (a - b) * far;
      const v = b - held;
      held += v * leak + (v > up ? v - up : 0) * fill;
      under += (v - under) * turn;
      const h = v - less * under, r = Math.sqrt(1 + h * h * (h > 0 ? ups : downs));
      x[i] = -gain * (h * was >= 0 ? (h + was) / (r + root) : ((h * h) / (r + 1) - (was * was) / (root + 1)) / (h - was));
      was = h; root = r;
    }
    this.a = a; this.b = b; this.held = held; this.under = under; this.was = was; this.root = root;
  }
}

/** Two bends of a curve in volts, the same either way (a pair of diodes, a transistor on its last volt): `most` it gives, for `gain` times what comes; `hard` as an op-amp stops at its supply, at a corner. */
class Clip {
  constructor(most, gain = 1, hard = false) { Object.assign(this, { most, gain, hard }); this.was = 0; this.root = 1; }
  run(x, n) {
    const { most, gain, hard } = this, s = 1 / (most * most);
    let { was, root } = this;
    if (hard) for (let i = 0; i < n; i++) {
      const h = x[i] * gain, over = h > most ? 1 : h < -most ? -1 : 0, before = was > most ? 1 : was < -most ? -1 : 0;
      const d = h - was;
      x[i] = over === before ? (over ? over * most : (h + was) / 2) : d > 1e-6 || d < -1e-6 ? (stopped(h, most) - stopped(was, most)) / d : clamp(h, -most, most);
      was = h;
    } else for (let i = 0; i < n; i++) {
      const h = x[i] * gain, r = Math.sqrt(1 + h * h * s);
      x[i] = (h + was) / (r + root);
      was = h; root = r;
    }
    this.was = was; this.root = root;
  }
}
/** The area under what stops at a corner. */
const stopped = (h, most) => { const size = Math.abs(h); return size < most ? (h * h) / 2 : most * size - (most * most) / 2; };

/** Two diodes in the way, back to back: what is under their `volts` hardly gets by. */
class Gap {
  constructor(volts) { this.volts = volts; this.was = 0; this.root = Math.sqrt(1.1) * volts; }
  run(x, n) {
    const { volts } = this, low = 1.1 * volts * volts;
    let { was, root } = this;
    for (let i = 0; i < n; i++) {
      const h = x[i], r = Math.sqrt(low + h * h);
      x[i] = (h + was) * (0.5 - volts / (r + root));
      was = h; root = r;
    }
    this.was = was; this.root = root;
  }
}

/** Two silicon diodes across a resistor of so many ohms, by their own law (their current grows e-fold every 45 mV: Yeh 2009): a table of what stands across them, and of the area under that, for 0 to 32 volts. */
const VOLTS = 32, STEPS = 64;
class Diodes {
  constructor(ohms) {
    const n = VOLTS * STEPS + 2, k = 2 * 2.52e-9 * ohms, e = 0.0453;
    this.volts = new Float64Array(n); this.areas = new Float64Array(n); this.was = this.area = 0;
    for (let i = 1; i < n; i++) {
      const asked = i / STEPS;
      let w = Math.min(asked, e * Math.asinh(asked / k));
      for (let j = 0; j < 10; j++) w -= (w + k * Math.sinh(w / e) - asked) / (1 + (k / e) * Math.cosh(w / e));
      this.volts[i] = w; this.areas[i] = this.areas[i - 1] + (w + this.volts[i - 1]) / (2 * STEPS);
    }
  }
  run(x, n) {
    const { volts, areas } = this;
    let { was, area } = this;
    for (let i = 0; i < n; i++) {
      const h = clamp(x[i], -VOLTS, VOLTS), at = Math.abs(h) * STEPS, k = at | 0, t = at - k, rise = volts[k + 1] - volts[k], F = areas[k] + (t * (volts[k] + 0.5 * t * rise)) / STEPS, d = h - was, w = volts[k] + t * rise;
      x[i] = d > 1e-4 || d < -1e-4 ? (F - area) / d : h < 0 ? -w : w;
      was = h; area = F;
    }
    this.was = was; this.area = area;
  }
}

/** A drawing's two or three knobs between a treble, a middle and a bass: a filter of the third order, all three at once. (Yeh and Smith 2006; `parts`: ohms R1 to R4 and farads C1 to C3, as they number them; `by`: what it is multiplied with on the way.) */
class Stack {
  constructor(rate, [R1, R2, R3, R4, C1, C2, C3], { treble: t, middle: m, low, by = 1 }) {
    const l = Math.exp(3.4 * (low - 1)), CC = C1 * C2 * C3, both = C1 + C2, c = 2 * rate;
    const b1 = t * C1 * R1 + m * C3 * R3 + l * both * R2 + both * R3;
    const b2 = t * C1 * (C2 + C3) * R1 * R4 - m * m * both * C3 * R3 * R3 + m * C3 * R3 * (C1 * R1 + both * R3) + l * (C1 * C2 * R1 * R2 + C1 * C2 * R2 * R4 + C1 * C3 * R2 * R4) + l * m * both * C3 * R2 * R3 + C1 * C2 * R1 * R3 + C1 * C2 * R3 * R4 + C1 * C3 * R3 * R4;
    const b3 = CC * (l * m * R2 * R3 * (R1 + R4) + (m - m * m) * R3 * R3 * (R1 + R4) + t * (1 - m) * R1 * R3 * R4 + t * l * R1 * R2 * R4);
    const a1 = C1 * R1 + C1 * R3 + C2 * R3 + C2 * R4 + C3 * R4 + m * C3 * R3 + l * both * R2;
    const a2 = m * (C1 * C3 * R1 * R3 - C2 * C3 * R3 * R4 + both * C3 * R3 * R3) + l * m * both * C3 * R2 * R3 - m * m * both * C3 * R3 * R3 + l * (C1 * C2 * R2 * R4 + C1 * C2 * R1 * R2 + C1 * C3 * R2 * R4 + C2 * C3 * R2 * R4)
      + C1 * C2 * R1 * R4 + C1 * C3 * R1 * R4 + C1 * C2 * R3 * R4 + C1 * C2 * R1 * R3 + C1 * C3 * R3 * R4 + C2 * C3 * R3 * R4;
    const a3 = CC * (l * m * R2 * R3 * (R1 + R4) - m * m * R3 * R3 * (R1 + R4) + m * (R3 * R3 * R4 + R1 * R3 * R3 - R1 * R3 * R4) + l * R1 * R2 * R4 + R1 * R3 * R4);
    // (Made digital by the bilinear way.)
    const turned = (k0, k1, k2, k3) => [k0 + k1 + k2 + k3, 3 * k0 + k1 - k2 - 3 * k3, 3 * k0 - k1 - k2 + 3 * k3, k0 - k1 + k2 - k3], A = turned(1, a1 * c, a2 * c * c, a3 * c ** 3);
    [this.b0, this.b1, this.b2, this.b3] = turned(0, b1 * c, b2 * c * c, b3 * c ** 3).map((v) => (by * v) / A[0]);
    [, this.a1, this.a2, this.a3] = A.map((v) => v / A[0]);
    this.u = this.v = this.w = 0;
  }
  run(x, n) {
    const { b0, b1, b2, b3, a1, a2, a3 } = this;
    let { u, v, w } = this;
    for (let i = 0; i < n; i++) { const s = x[i], y = b0 * s + u; u = b1 * s - a1 * y + v; v = b2 * s - a2 * y + w; w = b3 * s - a3 * y + 1e-20; x[i] = y; }
    this.u = u; this.v = v; this.w = w;
  }
}
/** What lets by only what is under `f`. */
class Low {
  constructor(rate, f) { this.a = pole(rate, f); this.y = 0; }
  run(x, n) { const { a } = this; let { y } = this; for (let i = 0; i < n; i++) x[i] = y += (x[i] - y) * a + 1e-20; this.y = y; }
}
/** Filters of the second order in a row. */
class Tones {
  constructor(...all) { this.all = all; }
  run(x, n) { pass(this.all, x, n); }
}
/** One from its drawing: what is over and under the line, each as [1, s, s squared]. */
function drawn(rate, [B0, B1, B2], [A0, A1, A2]) {
  const c = 2 * rate, d = c * c, a0 = A0 + A1 * c + A2 * d;
  return { b0: (B0 + B1 * c + B2 * d) / a0, b1: (2 * (B0 - B2 * d)) / a0, b2: (B0 - B1 * c + B2 * d) / a0, a1: (2 * (A0 - A2 * d)) / a0, a2: (A0 - A1 * c + A2 * d) / a0, x: 0, y: 0 };
}
/** A coil made of an op-amp, beside a capacitor: it lets its own note by. */
const coil = (rate, f, q) => { const w = TAU * f; return new Tones(drawn(rate, [0, w / q, 0], [w * w, w / q, 1])); };
/** What comes goes by untouched, and through each of these ways as well. */
class Beside {
  constructor(...ways) { this.ways = ways; this.dry = new Float64Array(2 * PIECE); this.wet = new Float64Array(2 * PIECE); }
  run(x, n) {
    const { ways, dry, wet } = this;
    if (ways.length === 1) {
      for (let i = 0; i < n; i++) wet[i] = x[i];
      for (const part of ways[0]) part.run(wet, n);
      for (let i = 0; i < n; i++) x[i] += wet[i];
      return;
    }
    for (let i = 0; i < n; i++) dry[i] = x[i];
    for (const way of ways) {
      for (let i = 0; i < n; i++) wet[i] = dry[i];
      for (const part of way) part.run(wet, n);
      for (let i = 0; i < n; i++) x[i] += wet[i];
    }
  }
}
/** What makes it so many times louder. */
class Gain {
  constructor(by) { this.by = by; }
  run(x, n) { const { by } = this; for (let i = 0; i < n; i++) x[i] *= by; }
}

/** The gain knob, a megohm, turned up to `k` of it; a nanofarad across its upper part lets the top by (`bright`), so that less gain is also fewer lows. `beside`: megohms that lie across that part too. */
function knob(rate, k, bright, beside = Infinity) {
  const over = 1 / (1 / Math.max(1e-6, 1 - k) + 1 / beside);
  return bright ? new Bridge(rate, [k / (over + k), 159 * (1 / over + 1 / k)]) : new Gain(k / (over + k));
}

/** Pedals, from their drawings: what comes from the guitar, in volts, through these. Their knobs go from 0 to 1. */
const PEDALS = {
  // Ibanez' Tube Screamer: the string goes by it whole, and beside it what is over 720 Hz, torn. Its drive down and its level up, it is what makes a loose amp tight.
  screamer(rate, { drive = 0, tone = 0.6, level = 1 }) {
    const ohms = 51e3 + drive * 500e3, Rl = Math.max(1, tone * 20e3), Rr = Math.max(1, (1 - tone) * 20e3), both = Rl + Rr, z = 220 + (Rl * Rr) / both, Y = both * z, wz = 1 / (0.22e-6 * z), wp = 1.1 / 0.22e-3, G = (Rl * 1000 + Y) / (Y * 0.22e-3);
    return [
      new Beside([new Bridge(rate, [0, 720]), new Gain(ohms / 4700), new Low(rate, 1 / (TAU * ohms * 51e-12)), new Diodes(ohms)]),
      new Tones(drawn(rate, [(G * Y * wz) / (Rl * 1000 + Y), G, 0], [wp * wz, wp + wz + Rr / both / (z * 0.22e-6), 1])), new Gain(level),
    ];
  },
  // Boss' HM-2, the chainsaw: two transistors at their end, a pair of diodes, a pair that lets nothing small by, and one more; then coils that lift 87 Hz (`low`), and 960 with 1280 (`high`), ten times over.
  chainsaw(rate, { drive = 1, low = 1, high = 1, level = 0.1 }) {
    const ohms = 47e3 + (1 - drive) * 250e3;
    return [
      new Bridge(rate, [0, 120]), new Clip(3.5, 16), new Bridge(rate, [0, 120]), new Clip(3.5, 14.5),
      new Beside([new Bridge(rate, [0, 1 / (TAU * ohms * 47e-9)]), new Clip(0.6, 220e3 / ohms)]),
      new Bridge(rate, [0, 8]), new Gap(0.25), new Low(rate, 8000), new Clip(0.6),
      new Beside([coil(rate, 86.7, 3.71), new Gain(10 * low)], [coil(rate, 958, 3.36), new Gain(10 * high)], [coil(rate, 1278, 3.77), new Gain(10 * high)]), new Gain(level),
    ];
  },
  // ProCo's Rat: up to two thousand times, the more the duller, from an op-amp that cannot follow, into two diodes. `tone` up is darker, as on the pedal. (That the op-amp stops at 4.5 volts and climbs no faster than 0.3 in a microsecond is not heard behind diodes that stop at 0.6.)
  rat(rate, { drive = 0.5, tone = 0.3, level = 0.5 }) {
    const ohms = Math.max(100, drive * 100e3);
    return [
      new Beside([new Bridge(rate, [0, 1539]), new Gain(ohms / 47)], [new Bridge(rate, [0, 60]), new Gain(ohms / 560)]),
      new Low(rate, 0.6e6 / (1 + ohms / 47 + ohms / 560)), new Clip(0.6), new Low(rate, 1 / (TAU * (1500 + tone * 100e3) * 3.3e-9)), new Gain(level),
    ];
  },
};

/**
 * Heads, read from their drawings valve by valve and reckoned with a 12AX7 that
 * amplifies a hundred times behind 65 to 85 kilohms. Bass is taken before the
 * gain, the top between the valves, and the one with 39 kilohms under it hardly
 * amplifies: it lets one half of the wave through. (`last` makes the last two at
 * twice the rate of the others, where an amp is asked to.) `stack` as `Stack` has its
 * parts; `send`, what brings a chord that has clipped to where the power valves
 * are at their end. Of the power amp: `fills` and `drains`, the ms in which a
 * grid that is driven too far charges the capacitor before it, and in which that
 * is gone; `sag`, how much of its supply it loses when it gives all; `loop`, how
 * much more it would give with no feedback (nobody has written down that one:
 * reckoned from the resistors and the gain of the valves).
 */
const HEADS = {
  // Peavey's 5150, its lead channel: five that clip.
  peavey: {
    stack: [250e3, 1e6, 24e3, 47e3, 570e-12, 22e-9, 22e-9], send: 0.009, power: { fills: 2.4, drains: 12.7, sag: 0.08, loop: 2 },
    valves: (rate, { gain, bright = true }, last) => [
      new Valve(rate, { tops: [14000], leaks: 100, fills: 7, bridge: [0.58, 152], up: 1.9, down: 2.3, gain: 70 }),
      new Bridge(rate, [0.515, 299]), knob(rate, gain, bright, 1),
      new Valve(rate, { tops: [2400], leaks: 26, fills: 22, bridge: [0.46, 193], up: 1.9, down: 1.9, gain: 57 * 0.68 }),
      new Valve(rate, { leaks: 34, fills: 12, up: 100, down: 3.7, gain: 1.85 }),
      ...last((rate) => [
        new Valve(rate, { tops: [2070, 4000], leaks: 9, fills: 7, bridge: [0.58, 152], up: 1.9, down: 2.4, gain: 70 * 0.091 }),
        new Valve(rate, { tops: [18000], leaks: 26, fills: 26, up: 3.5, down: 4.4, gain: 38 }),
      ]),
      new Bridge(rate, [1.66, 204]),
    ],
  },
  // Mesa's Dual Rectifier, the red channel: four. A switch takes the feedback out of its power amp, and its presence is a filter before it; two valves are its rectifier.
  rectifier: {
    stack: [250e3, 1e6, 25e3, 47e3, 680e-12, 20e-9, 20e-9], send: 0.005, power: { fills: 2.4, drains: 12.7, sag: 0.16, loop: 0 },
    valves: (rate, { gain, bright = true }) => [
      new Valve(rate, { tops: [14000], leaks: 100, fills: 7, bridge: [0.58, 152], up: 1.9, down: 2.3, gain: 70 }),
      new Bridge(rate, [0.595, 197]), knob(rate, gain, bright, 1),
      new Valve(rate, { tops: [2100], leaks: 34, fills: 24, bridge: [0.46, 193], up: 1.9, down: 1.9, gain: 57 * 0.68 }),
      new Valve(rate, { leaks: 31, fills: 11, up: 100, down: 3.7, gain: 1.85 }),
      new Valve(rate, { tops: [2070, 4000], leaks: 8, fills: 6, bridge: [0.61, 142], up: 1.9, down: 2.6, gain: 75 }),
    ],
    // (Presence, 0 to 1: 11 to 7 dB of the top gone.)
    after: (rate, { presence = 0.5 }) => new Bridge(rate, [3.5 - 1.3 * presence, 500]),
  },
  // Marshall's 2203: three, no top taken that is heard. It wants a pedal before it.
  marshall: {
    stack: [220e3, 1e6, 22e3, 33e3, 470e-12, 22e-9, 22e-9], send: 0.012, power: { fills: 1.1, drains: 5.9, sag: 0.1, loop: 1 },
    valves: (rate, { gain, bright = true }, last) => [
      new Valve(rate, { tops: [16000], leaks: 100, fills: 7, bridge: [0.375, 231], up: 2.3, down: 1.4, gain: 57 }),
      new Bridge(rate, [0.68, 1059]), knob(rate, gain, bright),
      ...last((rate) => [
        new Valve(rate, { tops: [30000], leaks: 32, fills: 20, up: 20, down: 3.3, gain: 7.6 }),
        new Bridge(rate, [0.5, 1441]),
        new Valve(rate, { tops: [40000], leaks: 23, fills: 12, up: 2.5, down: 3.6, gain: 41 }),
      ]),
    ],
  },
  // Marshall's 5010, no valve in it: two op-amps that stop at their supply as at a wall, and a power amp that does not know what a speaker is.
  solid: {
    stack: [220e3, 1e6, 22e3, 68e3, 220e-12, 47e-9, 47e-9], send: 0.1,
    valves: (rate, { gain }) => [
      new Beside([new Bridge(rate, [0, 723]), new Low(rate, 3300), new Gain(220 * gain)]), new Low(rate, 4500), new Clip(14, 1, true),
      new Bridge(rate, [0.69, 493]), new Beside([new Bridge(rate, [0, 154]), new Gain(21)]), new Clip(14, 1, true),
    ],
  },
};
/** What one power valve gives for `g` on its grid: nothing at 0, all it has at 1; and the area under that. Its corners are bows, `REST` and `FULL` to each side. */
const REST = 0.25, FULL = 0.1, OVER = (REST * REST - FULL * FULL) / 6 - 0.5;
function gives(g) {
  if (g <= -REST) return 0;
  if (g < REST) return ((g + REST) * (g + REST)) / (4 * REST);
  if (g < 1 - FULL) return g;
  const u = 1 + FULL - g;
  return u > 0 ? 1 - (u * u) / (4 * FULL) : 1;
}
function given(g) {
  if (g <= -REST) return 0;
  if (g < REST) { const u = g + REST; return (u * u * u) / (12 * REST); }
  if (g < 1 - FULL) return (g * g) / 2 + (REST * REST) / 6;
  const u = 1 + FULL - g;
  return g + OVER + (u > 0 ? (u * u * u) / (12 * FULL) : 0);
}
/** The mean of that on the way from `b` to `a`: where both are on one piece of it no areas are needed. */
function meant(a, b) {
  if (a < REST && b < REST) {
    if (a > -REST && b > -REST) { const u = a + REST, v = b + REST; return (u * u + u * v + v * v) / (12 * REST); }
    if (a <= -REST && b <= -REST) return 0;
  } else if (a >= REST && b >= REST) {
    if (a <= 1 - FULL && b <= 1 - FULL) return (a + b) / 2;
    if (a >= 1 + FULL && b >= 1 + FULL) return 1;
  }
  const d = a - b;
  return d > 1e-6 || d < -1e-6 ? (given(a) - given(b)) / d : gives((a + b) / 2);
}

/**
 * What a speaker sets against an amp: many times more at its own note, and more
 * and more up the top, dB. (Typical of an eight-ohm twelve-inch in a closed box,
 * where nobody says which: `impedance` in cabinet.js has each one's own.)
 */
const LOAD = { note: 110, q: 1.5, peak: 11, edge: 2500, rise: 7 };

/**
 * Two valves that push by turns. They give a current, and what the speaker sets
 * against it makes the voltage: more at its own note, more up the top, until
 * there is no more voltage to be had. The feedback evens that out, `presence`
 * and `deep` say how little of it above and below; but only while nothing is at
 * its end. A grid driven past its cathode charges what feeds it, and for some ms
 * both valves stand too low to take over from each other: a chug's grit.
 */
class Power {
  constructor(rate, { fills, drains, sag, loop }, { presence = 0.5, deep = 0, master = 1 }, { note, q, peak, edge, rise }) {
    const dB = (x) => 20 * Math.log10(x);
    // What the feedback leaves of the speaker's note is a peak again, upside down: this one.
    const high = 10 ** (peak / 40), wide = 1 / (high * q), low = loop * (1 - deep), left = (wide * (1 + low)) / (wide + (low * high) / q);
    this.even = filters(rate, low > 0 && ["peak", note, Math.sqrt(left) / wide, dB(left)], loop > 0 && ["shelf", 1800, 0.6, dB((1 + loop) / (1 + loop * (1 - presence) * 10 ** (rise / 20)))], deep > 0 && loop > 0 && ["shelf", 250, 0.6, dB((1 + low) / (1 + loop))]);
    this.load = filters(rate, ["peak", note, q, peak], ["shelf", edge, 0.6, rise]);
    this.drive = (master * (1 + loop)) / (1 + low);
    this.fill = 1000 / (fills * rate); this.drain = 1000 / (drains * rate); this.sag = sag; this.slow = pole(rate, 1000 / (TAU * 15));
    // How much too low each stands, where each was; the voltage's own past, and what the supply is asked for.
    this.up = this.down = this.one = this.two = this.was = this.draw = 0; this.root = this.room = 1;
  }
  run(x, n) {
    pass(this.even, x, n);
    const { drive, fill, drain, sag, slow } = this;
    let { up, down, one, two, was, root, draw } = this;
    for (let i = 0; i < n; i++) {
      // (What turns one signal into two runs out at twice what fills a valve.)
      const u = x[i] * drive, p = u / Math.sqrt(1 + 0.25 * u * u), a = p - up, b = -p - down;
      x[i] = meant(a, one) - meant(b, two);
      up += (a > 1 ? a - 1 : 0) * fill - up * drain; down += (b > 1 ? b - 1 : 0) * fill - down * drain;
      one = a; two = b;
    }
    pass(this.load, x, n);
    // (The supply gives way in 15 ms: over a piece of half a one that is a straight line, and so is what it leaves.)
    const now = 1 + sag * draw, wider = (now - this.room) / n, rising = (1 / now - 1 / this.room) / n;
    let room = this.room, back = 1 / room;
    this.room = now;
    for (let i = 0; i < n; i++) {
      room += wider; back += rising;
      const q = x[i] * room, r = Math.sqrt(1 + q * q), y = (q + was) / (r + root);
      was = q; root = r; draw += (Math.abs(y) - draw) * slow; x[i] = y * back;
    }
    this.up = up; this.down = down; this.one = one; this.two = two; this.was = was; this.root = root; this.draw = draw;
  }
}

/** Twice as many samples: between each two of `x` one more, on a curve through the four about it. */
class Double {
  constructor() { this.a = this.b = this.c = 0; }
  run(x, n, y) {
    let { a, b, c } = this;
    for (let i = 0, k = 0; i < n; i++, k += 2) { const now = x[i]; y[k] = b; y[k + 1] = (9 * (b + c) - a - now) * 0.0625; a = b; b = c; c = now; }
    this.a = a; this.b = b; this.c = c;
  }
}
/** Half as many: what lies over half the rate is taken out first, by the eleven taps `Half` has, a piece at a time. */
class Halve {
  constructor(most) { this.line = new Float64Array(most + 10); }
  /** `n` pairs of `y` become the first `n` of `x`. */
  run(y, n, x) {
    const { line } = this, many = 2 * n;
    for (let i = 0; i < many; i++) line[i + 10] = y[i];
    for (let i = 0, k = 1; i < n; i++, k += 2) x[i] = 0.5 * line[k + 5] + 0.2991 * (line[k + 4] + line[k + 6]) - 0.0615 * (line[k + 2] + line[k + 8]) + 0.0124 * (line[k] + line[k + 10]);
    for (let i = 0; i < 10; i++) line[i] = line[many + i];
  }
}
/** Parts that work at twice the rate of the others. */
class Finer {
  constructor(parts) { this.parts = parts; this.line = new Float64Array(4 * PIECE); this.double = new Double(); this.halve = new Halve(4 * PIECE); }
  run(x, n) {
    this.double.run(x, n, this.line);
    for (const part of this.parts) part.run(this.line, 2 * n);
    this.halve.run(this.line, n, x);
  }
}

/** Volts at an amp's input when a string swings as wide as 1. */
const PICKED = 0.3;
/**
 * A head: a string's swing goes in, and what stands at the speaker's terminals
 * comes out. `head` is which one and how its knobs stand, `pedal` the same of
 * what is before it, `load` the speaker it drives; `more`, how much
 * further than that the gain is turned. All of it goes at twice the rate; the
 * last two valves at `times` it, two or four: where one tears what the other has
 * torn already, twice is not enough to say when.
 */
export class Amp {
  constructor(rate, { pedal, head: [name, knobs], load = LOAD, times = 2 }, more = 1) {
    const fast = 2 * rate, last = (make) => (times === 4 ? [new Finer(make(2 * fast))] : make(fast)), { valves, stack, after, send, power } = chosen(HEADS, name, "head"), { gain = 0.2, treble = 0.5, middle = 0.5, low = 0.5 } = knobs;
    this.parts = [
      ...(pedal ? chosen(PEDALS, pedal[0], "pedal")(fast, pedal[1]) : []), ...valves(fast, { ...knobs, gain: Math.min(1, gain * more) }, last), new Stack(fast, stack, { treble, middle, low, by: send }),
      after?.(fast, knobs), power ? new Power(fast, power, knobs, load) : new Clip(1, knobs.master, true),
    ].filter(Boolean);
    this.line = new Float64Array(2 * PIECE); this.double = new Double(); this.halve = new Halve(2 * PIECE);
  }
  run(x, n) {
    const { line, parts } = this;
    for (let i = 0; i < n; i++) x[i] *= PICKED;
    this.double.run(x, n, line);
    for (const part of parts) part.run(line, 2 * n);
    this.halve.run(line, n, x);
  }
}

/** A gate, dead tight: open and shut in so many seconds, along a curve, not at a corner. */
export class Gate {
  constructor(rate, opens, shuts) { this.open = 1 / (opens * rate); this.close = 1 / (shuts * rate); this.at = 0; }
  next(held) { this.at = held ? Math.min(1, this.at + this.open) : Math.max(0, this.at - this.close); return this.at * this.at * (3 - 2 * this.at); }
}
