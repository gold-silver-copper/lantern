// What a guitar is played through: an amp as far as the speaker's terminals, a
// box that makes that sound, and a gate.

import { Biquad, Half, TAU, keep } from "./dsp.js";
import { PIECE, filters, pass } from "./guitar.js";

/** What of the way to it a one-pole at `f` goes in one sample. */
const pole = (rate, f) => 1 - Math.exp((-TAU * f) / rate);

/**
 * A valve clips on both sides, and stands off the middle: that is what makes it
 * lopsided (its coupling takes the rest). A step is given the mean of the curve
 * along it, by the area under it, so twice the rate is enough and little folds
 * back. Driven past its grid it charges what feeds it, and stands lower for a
 * while: a loud chord is torn less evenly than a soft one.
 */
class Valve {
  constructor(rate, tight, gain, bias, charge = 0) {
    this.gain = gain; this.bias = bias; this.charge = charge / (0.01 * rate); this.settle = keep(0.03, rate);
    this.couple = 1 - keep(1 / (TAU * tight * 0.55), rate); this.miller = 1 - Math.exp((-TAU * 9000) / rate);
    // Where it was and the area up to there; what its plate and its coupling hold; how much lower it stands.
    this.was = bias; this.area = Math.sqrt(1 + bias * bias); this.rest = bias / this.area; this.plate = this.held = this.shift = 0;
  }
  run(x) {
    const q = this.gain * x + this.bias + this.shift, area = Math.sqrt(1 + q * q), d = q - this.was;
    const y = (d > 1e-4 || d < -1e-4 ? (area - this.area) / d : q / area) - this.rest;
    this.shift = Math.max(-0.4, this.shift * this.settle - (q + Math.abs(q)) * this.charge);
    this.was = q; this.area = area;
    this.plate += (y - this.plate) * this.miller; this.held += (this.plate - this.held) * this.couple;
    return this.plate - this.held;
  }
}
const WIDE = 1.3;

/** What one power valve gives for `g` on its grid: nothing at 0, all it has at 1; and the area under that. Its corners are bows, `REST` and `FULL` to each side. */
const REST = 0.25, FULL = 0.1, OVER = (REST * REST - FULL * FULL) / 6 - 0.5;
const gives = (g) => (g <= -REST ? 0 : g < REST ? (g + REST) ** 2 / (4 * REST) : g < 1 - FULL ? g : g < 1 + FULL ? 1 - (1 + FULL - g) ** 2 / (4 * FULL) : 1);
const given = (g) => (g <= -REST ? 0 : g < REST ? (g + REST) ** 3 / (12 * REST) : g < 1 - FULL ? (g * g) / 2 + (REST * REST) / 6 : g < 1 + FULL ? g + (1 + FULL - g) ** 3 / (12 * FULL) + OVER : g + OVER);

/**
 * What a speaker sets against an amp: many times more at its own note, and more
 * and more up the top, dB. (Typical of an eight-ohm twelve-inch in a closed box;
 * whoever builds the box has its own.)
 */
const LOAD = { note: 110, q: 1.5, peak: 11, edge: 2500, rise: 7 };

/**
 * Power amps, from their drawings. `fills` and `drains`: the ms in which a grid
 * that is driven too far charges the capacitor before it, and in which that is
 * gone; `sag`, how much of its supply it loses when it gives all; `loop`, how
 * much more it would give with no feedback (nobody has written down that one:
 * reckoned from the resistors and the gain of the valves).
 */
const POWERS = {
  peavey: { fills: 2.4, drains: 12.7, sag: 0.08, loop: 2 },
  // (Its red channel has a switch that takes the feedback out, and tubes for a rectifier.)
  rectifier: { fills: 2.4, drains: 12.7, sag: 0.16, loop: 0 },
  marshall: { fills: 1.1, drains: 5.9, sag: 0.1, loop: 1 },
};

/**
 * Two valves that push by turns. They give a current, and what the speaker sets
 * against it makes the voltage: more at its own note, more up the top, until
 * there is no more voltage to be had. The feedback evens that out, `presence`
 * and `deep` say how little of it above and below; but only while nothing is at
 * its end. A grid driven past its cathode charges what feeds it, and for some ms
 * both valves stand too low to take over from each other: a chug's grit.
 */
class Power {
  constructor(rate, { fills, drains, sag, loop }, { presence = 0.5, deep = 0.3, master = 1 } = {}) {
    const { note, q, peak, edge, rise } = LOAD, dB = (x) => 20 * Math.log10(x);
    // What the feedback leaves of the speaker's note is a peak again, upside down: this one.
    const high = 10 ** (peak / 40), wide = 1 / (high * q), low = loop * (1 - deep), left = (wide * (1 + low)) / (wide + (low * high) / q);
    this.even = filters(rate, low > 0 && ["peak", note, Math.sqrt(left) / wide, dB(left)], ["shelf", 1800, 0.6, dB((1 + loop) / (1 + loop * (1 - presence) * 10 ** (rise / 20)))], deep > 0 && loop > 0 && ["shelf", 250, 0.6, dB((1 + low) / (1 + loop))]);
    this.load = filters(rate, ["peak", note, q, peak], ["shelf", edge, 0.6, rise]);
    this.drive = (master * (1 + loop)) / (1 + low);
    this.fill = 1000 / (fills * rate); this.drain = 1000 / (drains * rate); this.sag = sag; this.slow = pole(rate, 1000 / (TAU * 15));
    // How much too low each stands, where each was; the voltage's own past, and what the supply is asked for.
    this.up = this.down = this.one = this.two = this.was = this.area = this.draw = 0; this.first = this.second = given(0);
  }
  run(x, n) {
    pass(this.even, x, n);
    const { drive, fill, drain, sag, slow } = this;
    let { up, down, one, two, first, second, was, area, draw } = this;
    for (let i = 0; i < n; i++) {
      // (What turns one signal into two runs out at twice what fills a valve.)
      const u = x[i] * drive, p = u / Math.sqrt(1 + 0.25 * u * u), a = p - up, b = -p - down, A = given(a), B = given(b), da = a - one, db = b - two;
      const y = (da > 1e-4 || da < -1e-4 ? (A - first) / da : gives((a + one) / 2)) - (db > 1e-4 || db < -1e-4 ? (B - second) / db : gives((b + two) / 2));
      up += (a > 1 ? a - 1 : 0) * fill - up * drain; down += (b > 1 ? b - 1 : 0) * fill - down * drain;
      one = a; two = b; first = A; second = B; x[i] = y;
    }
    pass(this.load, x, n);
    for (let i = 0; i < n; i++) {
      const room = 1 + sag * draw, q = x[i] * room, r = Math.sqrt(1 + q * q), F = (q * q) / (r + 1), d = q - was;
      const y = d > 1e-4 || d < -1e-4 ? (F - area) / d : q / r;
      was = q; area = F; draw += (Math.abs(y) - draw) * slow; x[i] = y / room;
    }
    this.up = up; this.down = down; this.one = one; this.two = two; this.first = first; this.second = second; this.was = was; this.area = area; this.draw = draw;
  }
}

/**
 * Three valves at twice the rate, a tone stack and a power amp: a string's
 * swing goes in, and what stands at the speaker's terminals comes out.
 * What is under `tight` never gets to them: a low string would be all mud.
 */
export class Amp {
  constructor(rate, { gain, tight, boost = 0, mids = 0, bite = 0, body = 1, power = "peavey", master = 1.15 }) {
    this.gain = gain / WIDE; this.body = body; this.y = new Float64Array(2 * PIECE);
    // A pedal before it lifts what is over 720 Hz: the pick reaches the valves over the string's weight.
    this.front = filters(rate, ["high", tight, 0.75], ["peak", 820, 0.6, 7], boost && ["shelf", 720, 0.6, boost]);
    this.valves = [[1, -0.1], [4.2, -0.3, 0.5], [2.6, 0.1]].map((how) => new Valve(rate * 2, tight, ...how));
    this.half = new Half(); this.past = 0;
    this.stack = filters(rate * 2, ["peak", 480, 0.8, mids], ["peak", 1500, 0.8, bite]);
    this.under = new Biquad(rate * 2, "low", 200, 0.7); this.power = new Power(rate * 2, POWERS[power], { master });
  }
  run(x, n) {
    const { gain, valves: [a, b, c], half, under, body, y } = this;
    pass(this.front, x, n);
    for (let i = 0; i < n; i++) {
      const now = x[i] * gain;
      y[2 * i] = c.run(b.run(a.run((this.past + now) * 0.5))) * WIDE; y[2 * i + 1] = c.run(b.run(a.run(now))) * WIDE;
      this.past = now;
    }
    pass(this.stack, y, 2 * n);
    // (What the coupling took from the bottom comes back clean of the top: the weight under the bite.)
    for (let i = 0; i < 2 * n; i++) y[i] += under.run(y[i]) * body;
    this.power.run(y, 2 * n);
    for (let i = 0; i < n; i++) x[i] = half.run(y[2 * i], y[2 * i + 1]);
  }
}

/** A speaker in a box: what stands at its terminals goes in, and what is heard of it comes out. */
export class Box {
  constructor(rate, { box = 84, thump = 3.5, honk = 0, cone = 1.5, top = 4400 }) {
    // The box rings at its own note, the cone is loudest where it breaks up and gives little over some kHz.
    this.box = filters(rate, ["high", box, 1.05], ["peak", 125, 0.9, thump], ["peak", 430, 1, -2 + honk], ["peak", 2500, 1.2, cone], ["peak", top * 0.84, 3, -5], ["low", top, 0.62], ["low", top * 1.18, 0.9]);
  }
  run(x, n) { pass(this.box, x, n); }
}

/** A gate, dead tight: open and shut in so many seconds, along a curve, not at a corner. */
export class Gate {
  constructor(rate, opens, shuts) { this.open = 1 / (opens * rate); this.close = 1 / (shuts * rate); this.at = 0; }
  next(held) { this.at = held ? Math.min(1, this.at + this.open) : Math.max(0, this.at - this.close); return this.at * this.at * (3 - 2 * this.at); }
}
