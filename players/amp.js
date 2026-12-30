// What a guitar is played through: an amp as far as the speaker's terminals, a
// box that makes that sound, and a gate.

import { Biquad, Half, TAU, keep } from "./dsp.js";
import { filters, pass } from "./guitar.js";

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

/**
 * Three valves at twice the rate, a tone stack and a power amp that sags: a string's
 * swing goes in, and what stands at the speaker's terminals comes out.
 * What is under `tight` never gets to them: a low string would be all mud.
 */
export class Amp {
  constructor(rate, { gain, tight, boost = 0, mids = 0, bite = 0, body = 1, master = 1.15 }) {
    this.gain = gain / WIDE; this.body = body; this.master = master;
    // A pedal before it lifts what is over 720 Hz: the pick reaches the valves over the string's weight.
    this.front = filters(rate, ["high", tight, 0.75], ["peak", 820, 0.6, 7], boost && ["shelf", 720, 0.6, boost]);
    this.valves = [[1, -0.1], [4.2, -0.3, 0.5], [2.6, 0.1]].map((how) => new Valve(rate * 2, tight, ...how));
    this.half = new Half(); this.past = 0;
    this.stack = filters(rate, ["peak", 480, 0.8, mids], ["peak", 1500, 0.8, bite]);
    this.under = new Biquad(rate, "low", 200, 0.7);
    // What the power amp draws: its supply gives way in 6 ms and comes back in 110.
    this.draw = 0; this.up = 1 - keep(0.006, rate); this.down = 1 - keep(0.11, rate);
  }
  run(x, n) {
    const { gain, valves: [a, b, c], half, under, body, master } = this;
    pass(this.front, x, n);
    for (let i = 0; i < n; i++) {
      const now = x[i] * gain, first = c.run(b.run(a.run((this.past + now) * 0.5))) * WIDE;
      this.past = now; x[i] = half.run(first, c.run(b.run(a.run(now))) * WIDE);
    }
    pass(this.stack, x, n);
    for (let i = 0; i < n; i++) {
      // (What the coupling took from the bottom comes back clean of the top: the weight under the bite.)
      const z = (x[i] + under.run(x[i]) * body) * master, draws = Math.abs(z) / Math.sqrt(1 + z * z);
      this.draw += (draws - this.draw) * (draws > this.draw ? this.up : this.down);
      const room = 1 / (1 + 0.35 * this.draw), o = z / room;
      x[i] = z / Math.sqrt(1 + 0.8 * o * o);
    }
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
