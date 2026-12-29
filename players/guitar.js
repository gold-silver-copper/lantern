// Guitars. A string is a delay as long as its note that a hand can lie on; a
// pickup hears it at one place. A riff is played twice, a take a side, and each
// take has an amp, a box and a gate of its own: what stops, stops.

import { Biquad, Half, Noise, Svf, clamp, hz, keep, player, sine, soft } from "./dsp.js";

/** Under so many Hz a string only drifts. (Any faster, and taking that out would put a low string out of tune.) */
const DRIFT = 0.4;

export class String_ {
  constructor(rate, seed) {
    this.rate = rate; this.line = new Float32Array(4096);
    this.noise = new Noise(seed); this.at = 0; this.on = false;
    this.dull = 0; this.last = 0; this.dc = 0; this.drift = (2 * Math.PI * DRIFT) / rate;
  }
  pluck({ f, vel, palm, ring, bright, pick = 0.12, pickup = 0.17 }) {
    const { line, noise, rate } = this;
    // (What was sounding goes on a little under the pick: a string is not cleared.)
    const long = Math.min(4000, rate / f);
    const n = Math.floor(long), comb = Math.max(1, Math.round(long * pick));
    const burst = new Float32Array(n);
    let d = 0;
    const open = 0.16 + 0.72 * bright * (0.55 + 0.45 * vel);
    for (let i = 0; i < n; i++) { d += (noise.next() - d) * open; burst[i] = d; }
    // A pick also pushes the string aside: what gives a chug its weight.
    for (let i = 0; i < n; i++) burst[i] = burst[i] * 0.75 + (i < comb ? i / comb : (n - i) / (n - comb)) * 0.8 - 0.4;
    for (let i = 0; i < n; i++) {
      const k = (this.at - n + i + 8192) & 4095;
      line[k] = line[k] * 0.12 + (burst[i] - 0.55 * burst[(i - comb + n) % n]) * vel * 0.8;
    }
    this.f = this.to = f; this.long = long; this.on = true; this.t = 0; this.pickup = pickup;
    this.hand(palm, ring);
  }
  hand(palm, ring) {
    // Seconds to -60 dB, and how dull the hand makes it.
    const s = palm ? 0.34 - 0.2 * palm : ring;
    this.lose = 10 ** (-3 / (this.f * s));
    this.open = palm ? 0.62 - 0.34 * palm : 0.93;
  }
  run() {
    const { line, at } = this;
    const long = this.rate / this.f - (1 - this.open) / this.open - 0.5;
    const whole = Math.floor(long), part = long - whole;
    // (Cubic: a string that is bent must not lose its top on the way.)
    const a = line[(at - whole + 4097) & 4095], b = line[(at - whole + 4096) & 4095], c = line[(at - whole + 4095) & 4095], d = line[(at - whole + 4094) & 4095];
    const x = b + 0.5 * part * (c - a + part * (2 * a - 5 * b + 4 * c - d + part * (3 * (b - c) + d - a)));
    this.dull += (x - this.dull) * this.open;
    const y = (this.dull + this.last) * 0.5 * this.lose;
    this.last = this.dull;
    this.dc += (y - this.dc) * this.drift;
    line[at] = y - this.dc + 1e-20;
    this.at = (at + 1) & 4095;
    this.t++;
    const tap = line[(at - Math.round(long * this.pickup) + 4096) & 4095];
    return x - 0.75 * tap;
  }
}

/** A valve: a hard knee one way, a soft one the other. */
const valve = (u) => (u >= 0 ? u / Math.sqrt(1 + u * u) : 1.6 * soft(u / 1.6));

/** Three of them at four times the rate, a tone stack, a power amp that sags, and a box. */
class Amp {
  constructor(rate, { gain, tight, mids, top, bite = 1, body = 1, box = 84 }) {
    this.gain = gain; this.body = body;
    this.front = [new Biquad(rate, "high", tight, 0.75), new Biquad(rate, "peak", 820, 0.6, 7)];
    this.halves = [new Half(), new Half(), new Half()];
    this.c = new Float64Array(3); this.m = new Float64Array(3); this.bias = [-0.3, -0.5, -0.2]; this.gains = [1, 4.2, 2.6];
    this.rest = this.bias.map(valve);
    this.couple = 1 - keep(1 / (2 * Math.PI * tight * 0.55), rate * 4);
    this.miller = 1 - Math.exp((-2 * Math.PI * 9000) / (rate * 4));
    this.stack = [new Biquad(rate, "peak", 480, 0.8, mids), new Biquad(rate, "peak", 1500, 0.8, bite), new Biquad(rate, "low", 200, 0.7)];
    this.box = [
      new Biquad(rate, "high", box, 1.05), new Biquad(rate, "peak", 125, 0.9, 3.5), new Biquad(rate, "peak", 430, 1, -2), new Biquad(rate, "peak", 2500, 1.2, 1.5),
      new Biquad(rate, "peak", top * 0.84, 3, -5), new Biquad(rate, "low", top, 0.62), new Biquad(rate, "low", top * 1.18, 0.9),
    ];
    this.past = 0; this.draw = 0;
    this.up = 1 - keep(0.006, rate); this.down = 1 - keep(0.11, rate);
  }
  run(x) {
    x = this.front[1].run(this.front[0].run(x)) * this.gain;
    const step = (x - this.past) * 0.25;
    let v = this.past;
    this.past = x;
    const { c, m, bias, gains, rest, couple, miller } = this;
    let [y0, y1, y2] = [0, 0, 0];
    let u = 0;
    for (let k = 0; k < 4; k++) {
      v += step;
      u = v;
      for (let j = 0; j < 3; j++) {
        u = valve(gains[j] * u + bias[j]) - rest[j];
        const a = (m[j] += (u - m[j]) * miller);
        c[j] += (a - c[j]) * couple;
        u = a - c[j];
      }
      if (k === 0) y0 = u; else if (k === 1) y1 = u; else if (k === 2) y2 = u;
    }
    let z = this.halves[2].run(this.halves[0].run(y0, y1), this.halves[1].run(y2, u));
    const { stack, box } = this;
    z = stack[1].run(stack[0].run(z));
    // (What the coupling took from the bottom comes back clean of the top: the weight under the bite.)
    z += stack[2].run(z) * this.body;
    z *= 1.15;
    const draw = Math.abs(soft(z));
    this.draw += (draw - this.draw) * (draw > this.draw ? this.up : this.down);
    const room = 1 / (1 + 0.35 * this.draw);
    z = room * soft(z / room);
    for (let k = 0; k < box.length; k++) z = box[k].run(z);
    return z;
  }
}

const RIGS = {
  // Eight strings, tight, its middle forward: the riff.
  thall: { gain: 46, tight: 92, mids: 2.5, bite: -4.5, body: 1.9, top: 4400, palm: 0.75, bright: 0.85, ring: 3.2 },
  // The other guitarist, bigger and scooped.
  wall: { gain: 60, tight: 72, mids: 0, bite: -6, body: 2.2, top: 4000, palm: 0.55, bright: 0.75, ring: 4.5 },
  // One that sings over them.
  lead: { gain: 34, tight: 170, mids: 3, top: 5000, palm: 0, bright: 0.6, ring: 14, one: true },
};

/**
 * A riff guitar (`thall`, `wall`) or a `lead`. A note with `mute` has the hand
 * on it; `slide` goes on to the next without a pick, `bend` pulls it.
 */
export const guitar = (kind = "thall", strip = {}) => player(({ rate }) => {
  const rig = { ...RIGS[kind], ...strip.rig };
  if (!RIGS[kind]) throw new RangeError(`no guitar "${kind}" (there are ${Object.keys(RIGS).join(", ")})`);
  const sides = (rig.one ? [0] : [0, 1]).map((k) => ({
    strings: Array.from({ length: rig.one ? 1 : 3 }, (_, i) => new String_(rate, 11 + 17 * k + i)),
    amp: new Amp(rate, { ...rig, gain: rig.gain * (1 + 0.12 * k), top: rig.top * (1 - 0.05 * k) }), late: [], gate: 0, k,
  }));
  let [left, frame, turn, n, tied, quiet] = [0, -1, 0, 0, false, 1e9];
  const shut = keep(0.007, rate);
  const apart = new Svf(rate); apart.set(170, 0.6);
  let bend = null;
  let loud = 1;
  const seen = { pitch: 0, on: 0 };
  return {
    seen,
    note(e) {
      // (Notes of one frame are a chord: a string each.)
      turn = e.f === frame ? turn + 1 : 0;
      frame = e.f; left = e.n; quiet = 0; n = 0; seen.pitch = e.midi; seen.on = 1;
      bend = e.bend ? { by: e.bend, n: e.n } : null;
      loud = 0.8 + 0.2 * e.vel;
      for (const s of sides) {
        const string = s.strings[turn % s.strings.length];
        if (turn === 0) s.strings.forEach((x, i) => { if (i) x.on = false; });
        const f = hz(e.midi) * (1 + (s.k ? 0.0017 : -0.0012) + 0.0006 * sine(frame * 0.0137 + s.k * 0.4));
        if (tied && turn === 0 && string.on) { string.to = f; continue; }
        const late = s.k ? Math.round((0.002 + 0.005 * Math.abs(sine(frame * 0.00073))) * rate) : 0;
        s.late.push({ at: late, string, how: { f, vel: 0.5 + 0.5 * e.vel, palm: e.mute ? rig.palm : 0, ring: rig.ring, bright: rig.bright * (e.mute ? 0.8 : 1), pick: 0.09 + 0.07 * Math.abs(sine(frame * 0.0031)) } });
      }
      tied = !!e.slide;
    },
    run(L, R, from, to) {
      if (quiet > rate * 0.4) { seen.on = 0; return; }
      for (let i = from; i < to; i++, n++) {
        const held = left-- > 0;
        if (!held) quiet++;
        const vibrato = rig.one && n > rate * 0.25 ? 1 + 0.0055 * Math.min(1, (n / rate - 0.25) * 2) * sine((n / rate) * 5.3) : 1;
        const pull = bend ? 2 ** ((bend.by / 12) * clamp((n / bend.n - 0.15) / 0.7, 0, 1)) : 1;
        let [one, other] = [0, 0];
        for (const s of sides) {
          let x = 0;
          for (const l of s.late) if (l.at-- === 0) l.string.pluck(l.how);
          if (s.late.length && s.late[0].at < 0) s.late.shift();
          for (const string of s.strings) {
            if (!string.on) continue;
            const real = string.to;
            string.f += (real * pull * vibrato - string.f) * 0.0025;
            x += string.run();
          }
          // The gate: open with the hand, shut as fast as a hand can be.
          s.gate = held ? s.gate + (1 - s.gate) * 0.02 : s.gate * shut;
          const y = s.amp.run(x * 0.5) * s.gate * loud * 0.5;
          if (s.k) other = y; else one = y;
        }
        // (Two takes, but one floor: under 170 Hz the sides are the same.)
        if (rig.one) { L[i] += one; R[i] += one; } else { apart.run((one - other) * 0.5); const mid = (one + other) * 0.5; L[i] += mid + apart.high; R[i] += mid - apart.high; }
      }
      if (!(left > 0)) seen.on *= 0.9;
    },
  };
}, { octave: kind === "lead" ? 3 : 1, level: -8, trim: kind === "lead" ? -8 : 0, room: kind === "lead" ? -10 : -32, echo: kind === "lead" ? -14 : -60, duck: 0.12, cut: kind === "lead" ? 180 : 75, ...strip });

/** A bass guitar: the string's own floor, and beside it the same string torn. */
export const bass = ({ grit = 0.6, ...strip } = {}) => player(({ rate }) => {
  const string = new String_(rate, 5);
  const amp = new Amp(rate, { gain: 22, tight: 140, mids: 2, top: 4200 });
  const [low, floor] = [new Biquad(rate, "low", 240, 0.7), new Biquad(rate, "high", 28, 0.8)];
  let [left, turns, amp2, f, gate, quiet, n] = [0, 0, 0, 40, 0, 1e9, 0];
  let bend = null, tied = false;
  const seen = { pitch: 0, on: 0 };
  return {
    seen,
    note(e) {
      const g = hz(e.midi);
      if (!tied || !string.on) string.pluck({ f: g, vel: 0.6 + 0.4 * e.vel, palm: e.mute ? 0.3 : 0, ring: 5, bright: 0.65, pick: 0.13, pickup: 0.21 });
      string.to = g; f = g; left = e.n; quiet = 0; n = 0; tied = !!e.slide; seen.pitch = e.midi; seen.on = 1;
      bend = e.bend ? { by: e.bend, n: e.n } : null;
    },
    run(L, R, from, to) {
      if (quiet > rate * 0.4) { seen.on = 0; return; }
      for (let i = from; i < to; i++, n++) {
        const held = left-- > 0;
        if (!held) quiet++;
        const pull = bend ? 2 ** ((bend.by / 12) * clamp((n / bend.n - 0.15) / 0.7, 0, 1)) : 1;
        string.f += (string.to * pull - string.f) * 0.0025;
        const x = string.run();
        gate = held ? gate + (1 - gate) * 0.015 : gate * 0.997;
        // (A string so low is mostly overtones: its floor is a sine that listens to it.)
        turns += (f * pull) / rate; if (turns > 1) turns -= 1;
        amp2 += ((held ? 1 : 0) - amp2) * 0.006;
        const y = (soft(low.run(x) * 1.5) * 0.5 + sine(turns) * amp2 * 0.42 + amp.run(x * 0.6) * grit * 0.36) * gate;
        const z = floor.run(y);
        L[i] += z; R[i] += z;
      }
    },
  };
}, { octave: 1, level: -7, duck: 0.25, ...strip });

/** Two clean takes in a wide room: for what is far away. */
export const clean = ({ bright = 0.5, ...strip } = {}) => player(({ rate }) => {
  const voices = Array.from({ length: 6 }, (_, k) => ({ s: new String_(rate, 31 + k), left: 0, gain: 0, k }));
  const tone = [0, 1].map(() => [new Biquad(rate, "high", 150, 0.7), new Biquad(rate, "peak", 2800, 0.8, 4), new Biquad(rate, "low", 6500, 0.7)]);
  const lines = [new Float32Array(2048), new Float32Array(2048)];
  let [turn, at, t] = [0, 0, 0];
  return {
    note(e) {
      const v = voices[turn++ % voices.length];
      v.s.pluck({ f: hz(e.midi), vel: 0.4 + 0.5 * e.vel, palm: 0, ring: 6, bright, pick: 0.2, pickup: 0.3 });
      v.left = e.n; v.gain = 1; v.bend = e.bend ? { by: e.bend, n: e.n, i: 0 } : null;
      v.pan = 0.5 + 0.35 * sine(turn * 0.31);
    },
    run(L, R, from, to) {
      for (let i = from; i < to; i++, t++) {
        let [l, r] = [0, 0];
        for (const v of voices) {
          if (v.gain < 1e-4) continue;
          if (v.left-- <= 0) v.gain *= 0.9999;
          if (v.bend) v.s.f = v.s.to * 2 ** ((v.bend.by / 12) * clamp((v.bend.i++ / v.bend.n - 0.2) / 0.5, 0, 1));
          const x = v.s.run() * v.gain;
          l += x * (1 - v.pan); r += x * v.pan;
        }
        // A chorus: each side a little late, and never as late as the other.
        const both = [l, r];
        for (let k = 0; k < 2; k++) {
          const line = lines[k];
          line[at] = both[k] * 0.8 + both[1 - k] * 0.25;
          const m = 380 + 45 * sine((t / rate) * 0.43 + 0.25 * k), w = m | 0, p = m - w;
          const a = line[(at - w + 2048) & 2047], b = line[(at - w + 2047) & 2047];
          let y = line[at] + (a + (b - a) * p) * 0.8;
          for (const f of tone[k]) y = f.run(y);
          if (k) R[i] += y * 0.6; else L[i] += y * 0.6;
        }
        at = (at + 1) & 2047;
      }
    },
  };
}, { octave: 4, level: -5, trim: 7, room: -5, echo: -9, loose: 0.006, cut: 160, ...strip });
