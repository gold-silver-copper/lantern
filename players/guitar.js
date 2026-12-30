// Guitars. A string is a wave going round once a period that a hand can lie on;
// a pickup hears it at one place. A riff is played twice, a take a side, and
// each take has an amp, a box and a gate of its own: what stops, stops.

import { random } from "../music/random.js";
import { Biquad, Half, Noise, Svf, TAU, asks, bent, chosen, clamp, hz, keep, player, sine, soft } from "./dsp.js";

/** A string's wave is kept in this many places, less one. */
const MASK = 4095;
const tap = (line, i, d) => { const v = line[i & MASK]; return v + (line[(i - 1) & MASK] - v) * d; };
/** What a one-pole of `a` holds back a partial at `w` (samples), and what it leaves of it; and what an allpass of `c` holds back. */
const poleLate = (a, w) => (a >= 1 ? 0 : Math.atan2((1 - a) * Math.sin(w), 1 - (1 - a) * Math.cos(w)) / w);
const poleLeaves = (a, w) => a / Math.sqrt(1 + (1 - a) * (1 - a) - 2 * (1 - a) * Math.cos(w));
const passLate = (c, w) => 1 - (2 * Math.atan2(c * Math.sin(w), 1 + c * Math.cos(w))) / w;

const smooth = (x) => x * x * (3 - 2 * x);
/** What a note's bend does to its pitch `n` frames in: a hand sets out at `from` of it, takes `over`, and eases in and out. */
export const pulled = (e, n, over, from = 0.12) => bent(e.bend, smooth(clamp((n / e.n - from) / over, 0, 1)));

/** What can be asked of the hands on a string with a neck; and of a finger that is heard to rock it there. */
export const HANDS = {
  bright: "where it is plucked: over the neck, round, to beside the bridge, all edge",
  pitch: "how far the string is pulled, or slid to: two semitones",
  rings: "how much of a hand lies on it: muted, to left ringing when its time is over",
};
const ROCK = "how wide a finger rocks the string; -1 not at all";
/** A finger's vibrato `s` seconds in, `often` a second: uneven, and mostly upward, for it can only stretch the string. */
const rocked = (s, wide, often, phase) => 1 + wide * (0.35 + sine(s * often + 0.04 * sine(s * 0.9) + phase));
/** How far off its note a finger has a string `n` frames in. */
export const slid = (e, n) => 2 ** (asks(e.how?.pitch, n / e.n) / 6);
/** How much of a hand lies on a string struck `x` of the way through its note, and how many times longer it rings when that is over. */
export const muted = ({ mute, how }, x) => (mute ? 1 : Math.max(0, -asks(how?.rings, x)));
export const rings = ({ how }) => 2 ** (4 * Math.max(0, asks(how?.rings, 1)));

/** A stretch is worked in pieces of this many frames: as often as a hand moves. */
export const PIECE = 32;
export const pieces = (from, to, play) => { for (let a = from; a < to; a += PIECE) play(a, Math.min(PIECE, to - a)); };

/** Filters in a row, each as `Biquad` has it, and the first `n` of `x` through them. */
export const filters = (rate, ...all) => all.filter(Boolean).map((how) => new Biquad(rate, ...how));
export function pass(all, x, n) {
  for (const q of all) {
    const { b0, b1, b2, a1, a2 } = q;
    let { x: u, y: v } = q;
    for (let i = 0; i < n; i++) { const s = x[i], y = b0 * s + u; u = b1 * s - a1 * y + v + 1e-20; v = b2 * s - a2 * y; x[i] = y; }
    q.x = u; q.y = v;
  }
}

/** Frames from one stroke to the next of a note that is picked over and over; 0 for any other. */
export const every = (e, beat) => (e.tone === "tremolo" ? beat / (e.wob || 4) : 0);
/** How hard its stroke `k` is: the first of a beat is leant on, and none is as hard as the last. */
export function leant(e, k, first, others, loose, hand) {
  const beats = k / (e.wob || 4);
  return clamp(e.vel * (Math.abs(beats - Math.round(beats)) < 0.02 ? first : others) * (1 + loose * hand.next()), 0.05, 1);
}
/** What a player's seed is moved by where he stands: who is on the left is not who is on the right. */
const aside = ({ pan }) => (pan ? (pan < 0 ? 100 : 200) : 0);

/**
 * A string: a wave that goes round once a period, and what each round takes
 * from it. What is written is what reaches the bridge now; a pickup hears that
 * less what it was a little ago, turned over at the bridge. A stroke comes in
 * as it happens, so nothing is late and nothing jumps.
 */
export class String_ {
  constructor(rate, seed) {
    this.rate = rate; this.noise = new Noise(seed);
    this.line = new Float32Array(MASK + 1); this.at = 0; this.taps = new Float64Array(6);
    // Whether it sounds, how wide it swings, and samples since it was struck.
    this.on = false; this.level = 0; this.t = 0;
    // Its pitch, where that is going and in how many seconds, and what it is tuned to.
    this.f = this.to = this.tuned = 100; this.glide = 0.003; this.sharp = 0;
    // What its losses, its stiffness and a flat bridge remember.
    this.worn = this.under = 0; this.stages = new Float64Array(5); this.lift = this.lean = 0;
    this.fret = this.travel = this.height = 0;
    this.axial = new Svf(rate); this.contact = this.pulse = 0;
    // Samples of a stroke gone by, from 1 (0: none), and how much of the string the pick lets be heard, now and soon.
    this.stroke = 0; this.hush = this.still = 1;
  }
  /**
   * `pick` and `pickup` are places, parts of the string from the bridge (no
   * pickup: the bridge is heard); `coils` half the coil spacing as a fraction too; `slip` the seconds the string takes to leave
   * what plucks it; `wear` what steel or nylon loses at 1 kHz, dB a second,
   * four times that at 2; `stiff` its inharmonicity B; `lies` how far it rolls
   * onto a flat bridge as it swings; `keeps` what a stroke leaves of the last;
   * `length` and `winding` are metres of speaking length and wrap pitch on electric guitar.
   * `sharp` how much higher it is while it is stretched.
   */
  pluck({ f, vel, ring, length = 0, winding = 0, travel = 0, axial = 0, palm = 0, bright = 0.6, pick = 0.12, pickup = 0.17, coils = 0, wear = 5, slip = 6e-5 * 2 ** ((1 - bright * (0.55 + 0.45 * vel)) / 0.4), scrape = 0.08 * vel, stiff = 0, lies = 0, keeps = 0.2, up = false, sharp = 0, glide = 0.003 }) {
    if (length && !this.on && this.t) { this.line.fill(0); this.stages.fill(0); this.worn = 0; }
    Object.assign(this, { f, to: f, length, pickup, coils, lies, scrape, sharp, glide, loses: wear });
    this.stiff = stiff > 0 ? this.stiffened(stiff) : 0;
    this.hand(length ? 0.5 * palm : palm, ring);
    this.n = Math.max(4, Math.round(this.rate / f));
    this.width = Math.max(1, pick * this.n); this.back = -pick / (1 - pick);
    this.force = up ? -vel : vel; this.keeps = this.on ? keeps : 1;
    this.slip = 1 - Math.exp(-1 / Math.max(0.2, slip * this.rate)); this.s1 = this.s2 = 0;
    if (length) {
      // The pick slides over the wound wire as it flexes. Speed falls as the force comes off (Zollner 1.5.2).
      this.speed = winding ? Math.min(0.4, 0.35 * (0.4 + vel) / (winding * this.rate)) : 0;
      this.ridge = this.noise.next() * 0.5 + 0.5; this.catch = this.pulse = 0;
      this.contact = axial ? 0.0035 * this.rate : 0;
      if (axial) this.axial.set(axial, 3.5);
      // At fret 24. A triangular pluck gives travelling velocity f × displacement / pick fraction.
      this.fret = winding && travel ? Math.min(1, SCALE / (4 * length)) : 0;
      this.travel = vel ? travel * f / (pick * vel * this.rate) : 0;
      this.height = (up ? 1 : -1) * travel * this.fret / (1 - pick);
      this.energy = this.begin = Math.max(1e-20, -this.back * vel * vel * this.n); this.sum = this.samples = 0; this.stretch = 1;
    }
    this.on = true; this.level = Math.max(this.level, vel); this.t = 0;
    this.stroke = this.still = 1;
  }
  /** Allpasses hold the low partials back more than the high: those run ahead, sharp, as on stiff steel. Theirs, for an inharmonicity. */
  stiffened(b) {
    const { f, rate } = this, w = (TAU * f) / rate, period = rate / f, stretch = (k) => Math.sqrt((1 + b * k * k) / (1 + b));
    let k = clamp(Math.round(1500 / f), 3, 14);
    while (k > 2 && w * k * stretch(k) > 2.3) k--;
    const top = w * k * stretch(k), want = (period * (1 - 1 / stretch(k))) / 4;
    if (top > 2.6) return 0;
    let [near, far] = [0, -0.97];
    for (let i = 0; i < 22; i++) {
      const mid = (near + far) / 2, late = passLate(mid, w);
      if (late * 4 < period - 9 && late - passLate(mid, top) < want) near = mid; else far = mid;
    }
    return near;
  }
  /** A hand on it: how heavy (0 to 1), and the seconds it rings with none. */
  hand(palm, ring) {
    this.free = ring;
    // Guitar-TECHS P1 loses 6.85 dB in 200 ms under the palm, including the upper partials.
    // Take .6 as that pressure. The steeper rise for a heavier palm is a guess.
    const lies = Math.min(1, palm / 0.3);
    this.ring = this.length ? 60 / (60 / ring + 18 * (palm / 0.6) ** 3) : Math.min(ring, 0.9 * 0.13 ** palm) ** lies * ring ** (1 - lies);
    this.pressure = palm;
    this.palm = this.length || !palm ? 1 : 1 - Math.exp((-TAU * 5200 * 0.12 ** palm) / this.rate / lies ** 2);
    this.heel = this.length ? palm * 0.12 : 0;
    this.edge = this.length ? palm * 0.07 : 0;
    const w = (TAU * 1000) / this.rate, c = Math.max(1e-9, this.loses / (this.f * 4.343 * w * w));
    this.wear = clamp((Math.sqrt(1 + 4 * c) - 1) / (2 * c), 0.03, 1);
    this.tune();
  }
  /** Pressure drops as the pick lets go (Biral et al., fig. 10). Allow the hand a 22 ms return. */
  press(palm) {
    if (!palm && !this.pressure) return;
    const weight = palm * (1 - 0.5 * Math.exp(-this.t / (0.022 * this.rate)));
    if (Math.abs(weight - this.pressure) > 0.001 || (!weight && this.pressure)) this.hand(weight, this.free);
  }
  tune(f = this.f) {
    const w = (TAU * f) / this.rate, { wear, palm, stiff, taps } = this;
    const flat = this.flat = Math.min(0.6, (this.lies * this.rate) / f / 2);
    let late = this.rate / f - poleLate(wear, w) - poleLate(palm, w);
    if (stiff) late -= 4 * passLate(stiff, w);
    if (flat) late -= (passLate(flat, w) + passLate(-flat, w)) / 2;
    late = clamp(late, 3.01, MASK - 8);
    const whole = Math.floor(late), d = late - whole;
    // (Six places of the wave, not two: a bent string must not lose its top on the way.)
    for (let k = 0; k < 6; k++) { let h = 1; for (let j = 0; j < 6; j++) if (j !== k) h *= (d - j + 2) / (k - j); taps[k] = h; }
    this.whole = whole; this.tuned = f;
    let leaves = poleLeaves(wear, w) * poleLeaves(palm, w);
    if (this.heel) {
      // Two patches at 10 and 25 mm from the saddle. Symmetric taps in the line give sin² modal loss with no pitch shift.
      const samples = this.rate / (f * this.length), limit = Math.min(whole - 2, MASK - whole - 2);
      this.near = Math.min(limit, Math.round(0.01 * samples)); this.far = Math.min(limit, Math.round(0.025 * samples)); this.frac = d;
      leaves *= 1 - this.heel * (1 - Math.cos(w * this.near)) - this.edge * (1 - Math.cos(w * this.far));
    }
    this.lose = Math.min(1, 10 ** (-3 / (f * this.ring)) / leaves);
  }
  /** `m` samples nearer to where it goes, `pull` times as high and swayed so many times; struck, it is a little sharp until it settles. */
  move(m, settles, pull = 1, sway = 1) {
    this.f += (this.to * pull - this.f) * (1 - Math.exp(-m / this.rate / this.glide));
    // Quasistatic tension follows mean wave energy (Avanzini, Marogna and Bank 2012).
    if (this.length) this.stretch += (this.energy / this.begin - this.stretch) * (1 - Math.exp(-m * this.f / this.rate));
    const now = this.f * sway * (1 + this.sharp * (this.length ? this.stretch : Math.exp(-this.t / this.rate / settles)));
    if (Math.abs(now / this.tuned - 1) > 1e-6) { this.tune(now); this.tuned = this.f; }
  }
  /** The pick briefly muffles the sound. How much keeps swinging is a separate matter. */
  rest(still) { this.still = still; }
  /** Adds what is heard of it to `out`. */
  add(out, from, to) {
    if (this.f !== this.tuned) this.tune();
    const { line, taps, heel, edge, near, far, frac, wear, palm, lose, stiff, whole, flat, still, stages } = this;
    // (The less it swings, the less of it rolls onto the bridge.)
    const [c0, c1, c2, c3, c4, c5] = taps, pressed = palm < 1, lying = flat * Math.min(1, (this.level / (Math.abs(this.force) + 1e-9)) ** 0.6);
    // The bridge reflection travels twice the distance to the centre. Between coils it travels the spacing once (Zollner 2.8.3).
    const period = this.rate / this.f, reflected = period * this.pickup, across = period * this.coils;
    const n1 = reflected | 0, d1 = reflected - n1, n2 = across | 0, d2 = across - n2;
    const n3 = (reflected + across) | 0, d3 = reflected + across - n3, sets = 1 - keep(0.0008, this.rate);
    const distance = period * this.fret, stop = distance | 0, part = distance - stop, travel = this.travel;
    let height = this.height;
    let { at, worn, under, lift, lean, hush } = this, [p0, p1, p2, p3, p4] = stages, peak = 0, energy = 0;
    for (let i = from; i < to; i++) {
      const r = at - whole;
      let v = c0 * line[(r + 2) & MASK] + c1 * line[(r + 1) & MASK] + c2 * line[r & MASK] + c3 * line[(r - 1) & MASK] + c4 * line[(r - 2) & MASK] + c5 * line[(r - 3) & MASK];
      if (heel) {
        const a = tap(line, r - near, frac) + tap(line, r + near, frac), b = tap(line, r - far, frac) + tap(line, r + far, frac);
        v += heel * (0.5 * a - v) + edge * (0.5 * b - v);
      }
      worn += (v - worn) * wear;
      let y = worn;
      if (pressed) { under += (y - under) * palm; y = under; }
      if (stiff !== 0) {
        // (Four allpasses in a row: what one gives is what the next was given.)
        const a = stiff * (y - p1) + p0, b = stiff * (a - p2) + p1, c = stiff * (b - p3) + p2, d = stiff * (c - p4) + p3;
        p0 = y; p1 = a; p2 = b; p3 = c; p4 = d; y = d;
      }
      if (flat !== 0) {
        // (A spring stiffer one way than the other: nothing is lost, the low partials go over into the high.)
        const c = lift > 0 ? lying : -lying, u = y - c * lift;
        y = lift + c * u; lift = u; lean += (y - lean) * 5e-5; y -= lean;
      }
      y *= lose;
      if (this.stroke > 0) y = this.struck(y);
      if (distance) {
        // A low action: 1 mm to the last fret. Oppose only the approach, never add energy (Zollner 1.5.3).
        const returning = tap(line, at - stop, part), velocity = y - returning;
        height = 0.9999 * height + travel * velocity;
        if (height > 0.001 && velocity > 0 && y > 0) {
          const impact = Math.min(y, velocity, (height - 0.001) / travel);
          y -= impact; height -= travel * impact;
        }
      }
      line[at] = y + 1e-20;
      energy += y * y;
      let h = y;
      if (reflected > 0) {
        h -= tap(line, at - n1, d1);
        if (across) h = 0.5 * (h + tap(line, at - n2, d2) - tap(line, at - n3, d3));
      }
      h += this.pulse;
      if (y > peak) peak = y; else if (-y > peak) peak = -y;
      hush += (still - hush) * sets;
      out[i] += h * hush;
      at = (at + 1) & MASK;
    }
    this.at = at; this.height = height; this.worn = worn; this.under = under; this.lift = lift; this.lean = lean; this.hush = hush;
    stages[0] = p0; stages[1] = p1; stages[2] = p2; stages[3] = p3; stages[4] = p4;
    if (this.length) {
      this.sum += energy; this.samples += to - from;
      if (this.samples >= this.n) {
        this.energy = Math.min(this.begin, this.sum * this.n / this.samples);
        this.sum = this.samples = 0;
      }
    }
    this.t += to - from;
    this.level = Math.max(peak, this.level * (1 - (to - from) / 4096));
    if (this.level < 1e-6 && this.stroke === 0) this.on = false;
  }
  /** What shakes the bridge gets into it: `x` is that, the last `n` samples of it. */
  shake(x, n, much) {
    for (let i = 0; i < n; i++) this.line[(this.at - n + i) & MASK] += x[i] * much;
  }
  /** One sample of a stroke: pulled aside, the string goes back as a pulse as wide as the place is far along. */
  struck(y) {
    const { n, keeps, back } = this, i = this.stroke++ - 1;
    // (The stroke before is not cut off: it goes down to what is kept of it in 48 samples, and after a round comes as it is.)
    if (keeps < 1) y *= i < 48 ? 1 + ((keeps - 1) * i) / 48 : i < n ? keeps : i < n + 48 ? keeps + ((1 - keeps) * (i - n)) / 48 : 1;
    let u = 0;
    if (i < n) {
      const edge = this.width - i;
      u = edge >= 1 ? 1 : edge > 0 ? edge + (1 - edge) * back : back;
      if (!this.length && edge > -n * 0.1) u += this.scrape * this.noise.next();
    }
    if (this.contact) {
      const pressure = Math.max(0, 1 - i / this.contact);
      this.ridge += this.speed * (0.5 + pressure);
      let kick = 0;
      if (this.ridge >= 1) { this.ridge--; kick = pressure * (1 + 0.3 * this.noise.next()); }
      if (!i) kick += 1;
      const slip = kick * this.scrape - this.catch * this.slip;
      this.catch += slip; u += slip;
      // The pickup also sees the acceleration along the string (Zollner 2.9), before the coil and cable.
      const last = this.axial.band;
      this.axial.run(kick);
      this.pulse = this.scrape * this.force * (this.axial.band - last);
      if (i > 2 * this.contact) { this.contact = this.pulse = 0; }
    }
    this.s1 += (u - this.s1) * this.slip; this.s2 += (this.s1 - this.s2) * this.slip;
    if (!this.contact && i > n + 48 && i > n + Math.ceil(8 / this.slip)) this.stroke = 0;
    return y + this.s2 * this.force;
  }
}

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
 * Three valves at twice the rate, a tone stack, a power amp that sags, and a speaker in a box.
 * What is under `tight` never gets to them: a low string would be all mud.
 */
class Amp {
  constructor(rate, { gain, tight, boost = 0, mids = 0, bite = 0, body = 1, box = 84, thump = 3.5, honk = 0, cone = 1.5, top = 4400, master = 1.15 }) {
    this.gain = gain / WIDE; this.body = body; this.master = master;
    // A pedal before it lifts what is over 720 Hz: the pick reaches the valves over the string's weight.
    this.front = filters(rate, ["high", tight, 0.75], ["peak", 820, 0.6, 7], boost && ["shelf", 720, 0.6, boost]);
    this.valves = [[1, -0.1], [4.2, -0.3, 0.5], [2.6, 0.1]].map((how) => new Valve(rate * 2, tight, ...how));
    this.half = new Half(); this.past = 0;
    this.stack = filters(rate, ["peak", 480, 0.8, mids], ["peak", 1500, 0.8, bite]);
    this.under = new Biquad(rate, "low", 200, 0.7);
    // What the power amp draws: its supply gives way in 6 ms and comes back in 110.
    this.draw = 0; this.up = 1 - keep(0.006, rate); this.down = 1 - keep(0.11, rate);
    // The box rings at its own note, the cone is loudest where it breaks up and gives little over some kHz.
    this.box = filters(rate, ["high", box, 1.05], ["peak", 125, 0.9, thump], ["peak", 430, 1, -2 + honk], ["peak", 2500, 1.2, cone], ["peak", top * 0.84, 3, -5], ["low", top, 0.62], ["low", top * 1.18, 0.9]);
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
    pass(this.box, x, n);
  }
}

/** A gate, dead tight: open and shut in so many seconds, along a curve, not at a corner. */
class Gate {
  constructor(rate, opens, shuts) { this.open = 1 / (opens * rate); this.close = 1 / (shuts * rate); this.at = 0; }
  next(held) { this.at = held ? Math.min(1, this.at + this.open) : Math.max(0, this.at - this.close); return smooth(this.at); }
}

/** One who holds a note, or the notes of one frame, at a time: which, and how far he is in it. */
class Hold {
  constructor({ rate, bpm }, rests) {
    this.beat = (60 / bpm) * rate; this.rests = rests * rate; this.over = 0.25 * rate;
    this.e = {}; this.n = this.long = 0;
    // Frames since he let go, and to the next stroke of a tremolo.
    this.quiet = Infinity; this.next = 0;
  }
  get left() { return this.long - this.n; }
  /** How long it is still heard: what is left ringing rings into the hole before the next, a quarter of a second at most. */
  get held() { return this.left + this.over * Math.max(0, asks(this.e.how?.rings, 1)); }
  get every() { return every(this.e, this.beat); }
  take(e) {
    // (A tremolo that goes on to another note goes on as it was.)
    this.next = this.every && this.every === every(e, this.beat) && this.left >= 0 ? this.next : 0;
    this.e = e; this.n = 0; this.long = e.n; this.quiet = 0;
  }
  /** The strokes of a tremolo that come in the next `ahead` frames: which, counted from the song's first beat, and in how many. */
  strokes(ahead, strike) {
    const { every, e, n } = this;
    // The next note owns the stroke on its first frame. Booking it early would lose it when the chord changes.
    if (every && this.left > 0) for (; Math.round(this.next) < Math.min(ahead, this.left); this.next += every) strike(Math.round((e.f + n + this.next) / every), Math.round(this.next));
  }
  /** Plays by pieces, until he has rested. */
  run(from, to, play) {
    if (this.quiet > this.rests) return;
    for (let a = from; a < to;) {
      const m = Math.min(PIECE, to - a), played = play(a, m) ?? m;
      if (this.left <= 0) this.quiet += played;
      this.n += played; this.next -= played; a += played;
    }
  }
}

/**
 * What a guitar and its amp are, where a rig does not say: `Amp` tells of its
 * own part. `takes`: how many times it is played, a take a side; `palm`: how
 * heavy a hand mutes it; `place`: its pickup's, from the
 * bridge; `from`: the fret the hand lies at; `shut`: seconds its gate takes, and
 * `key` how loud a string has to be to hold it open; `touch`: over 0, a soft
 * hand cleans it; `sings`: how much of the amp gets back into a long note;
 * `sways`: how wide a finger's vibrato is. The rest is its strip.
 */
// Pick contact fitted to the dip in Tremolo_picking-BM (CC0), 3 dB at 16.7 strokes per second.
const PLAIN = { takes: 2, still: 0.25, contact: 0.004, keeps: 0.45, place: 0.075, from: 0, wear: 5, key: 0, touch: 0, sings: 0, sways: 0, octave: 1, level: -8, room: -32, echo: -60, duck: 0.12, cut: 75 };
const RIGS = {
  // Eight strings, tight, its middle forward: the riff.
  thall: { gain: 20, tight: 190, boost: 6, mids: 1.5, bite: 0.5, body: 0.4, thump: 0, honk: -0.5, cone: 4.5, top: 5600, palm: 0.75, bright: 0.88, ring: 8, shut: 0.0075, key: 0.06, place: 0.065, trim: -10 },
  // The other guitarist, bigger and scooped.
  wall: { gain: 24, tight: 150, boost: 4, mids: -1, bite: -1, body: 0.55, thump: 0.5, honk: -1, cone: 3.5, top: 5100, palm: 0.65, bright: 0.8, ring: 9, shut: 0.0075, key: 0.08, place: 0.065, trim: -9 },
  // Black metal: thin, cold, much top and no floor.
  black: { gain: 12, tight: 210, boost: 5, mids: -5, bite: 1, body: 0.3, box: 130, thump: -3, honk: -2, cone: 4, top: 6200, palm: 0.4, bright: 0.95, ring: 7, shut: 0.04, place: 0.06, trim: -7, cut: 110 },
  // Sludge: a dark string into all the gain there is, slow to stop.
  doom: { gain: 36, tight: 42, mids: 4, bite: -1.5, body: 1.2, box: 62, thump: 4, honk: 1, cone: 2.5, top: 4200, palm: 0.6, bright: 0.55, ring: 12, shut: 0.07, sings: 0.5, trim: -11, cut: 45 },
  // An amp just past clean, that a soft hand cleans again. (Fitted to two rigs on one real guitar, FreePats' FSBS, CC0.)
  crunch: { gain: 6.6, tight: 85, boost: 2.7, mids: -1, bite: 1.6, body: 0.72, thump: 3, honk: -3.9, cone: 3.5, top: 6500, master: 1.12, palm: 0.5, bright: 0.9, ring: 11, wear: 6, shut: 0.05, touch: 1.8, place: 0.062, trim: -8 },
  // Two great cabinets with the middle gone: a floor, an edge, and a hole between them.
  hollow: { gain: 17, tight: 105, boost: 3, mids: -8, bite: -3, body: 0.95, box: 68, thump: 4, honk: -7, cone: 4.5, top: 5700, palm: 0.6, bright: 0.85, ring: 10, shut: 0.0075, key: 0.05, place: 0.09, trim: -7.5, cut: 55, room: -20 },
  // Wool: the neck's pickup into far more than an amp can take, and a speaker that gives nothing over 3 kHz.
  fuzz: { gain: 70, tight: 55, mids: 6, bite: -5, body: 0.6, box: 85, thump: 0, honk: 4, cone: -3, top: 3000, palm: 0.7, bright: 0.35, ring: 15, shut: 0.05, key: 0.03, sings: 0.8, place: 0.14, trim: -11, cut: 55 },
  // A fist: little under it, all middle, and a palm that lets nothing ring.
  chug: { gain: 15, tight: 240, boost: 7, mids: 5, bite: 3, body: 0.45, box: 98, thump: 1, honk: 5, cone: 1, top: 4600, palm: 0.95, bright: 0.85, ring: 10, shut: 0.005, key: 0.06, place: 0.05, trim: -11.5, cut: 90 },
  // Down the valley: thin, its edge at 1500 Hz and not where it hurts, and more air than amp.
  cold: { gain: 9, tight: 260, boost: 4, mids: -4, bite: 4, body: 0.12, box: 170, thump: -6, honk: -4, cone: -3, top: 6000, palm: 0.35, bright: 0.92, ring: 7, shut: 0.06, place: 0.05, trim: -3.5, cut: 130, room: -9 },
  // Hardly torn, so that a chord's notes stay apart: little goes into the valves, least of all the lows (what lies between two notes is low), and the warmth is laid on after them. The pick is over it all.
  ember: { gain: 0.1, tight: 140, boost: 9, mids: 3, bite: 2, body: 0.55, box: 72, thump: -1, honk: 3, cone: 4, top: 6200, master: 0.6, palm: 0.45, bright: 0.8, ring: 15, shut: 0.09, touch: 1.2, place: 0.08, trim: 2.8, cut: 55, room: -22 },
  // One that sings over them.
  lead: { gain: 18, tight: 170, mids: 3, honk: -1, cone: 2.5, top: 5200, palm: 0.4, bright: 0.65, ring: 14, shut: 0.05, takes: 1, sways: 0.0075, sings: 1, place: 0.085, from: 5, trim: -7.5, cut: 180, octave: 3, room: -10, echo: -14 },
};
/** Steel: its stiffness, thick and wound below, thin above, and more the shorter it is stopped. (Measured on FSBS and Guitar-TECHS: 2.3e-4 at C2, 1e-4 at A2, 4e-5 at D3 to B3.) */
function steel(midi) {
  const [b, at] = midi < 40 ? [2.2e-4, 36] : midi < 47 ? [1.2e-4, 43] : [5e-5, 55];
  return b * 2 ** (clamp(midi - at, -12, 24) / 12);
}

/** The open strings, eight of them, and how much shorter than its own a string is stopped for a note, by a hand that lies from fret `from` on. */
const OPEN = [28, 33, 40, 45, 50, 55, 59, 64];
const shorter = (midi, from = 0) => 2 ** (clamp(midi - (OPEN.findLast((open) => midi - open >= from) ?? OPEN[0]), 0, 20) / 12);
// Nominal eight-string gauges (inches). Open B anchored to FSBS and Guitar-TECHS above, extrapolated below C2.
const GAUGE = [0.080, 0.064, 0.046, 0.036, 0.026, 0.017, 0.013, 0.010];
const SPREAD = [0.00022, 0.00016, 0.00012, 0.0001, 0.00004, 0.00004, 0.00004, 0.00003];
const SCALE = 0.7;

// Lemme’s loaded pickup: series R + sL driving the pots and amp in parallel with winding and cable capacitance.
// H = 1 / (a + bs + cs²). Two 500k pots wide open and a 1M input. A brighter rig uses fewer turns.
function pickup(rate, { bright, cable = 470 }) {
  const l = 6 - 4 * bright, r = 8000 * Math.sqrt(l / 4), load = 200000, cap = (100 + cable) * 1e-12;
  const a = 1 + r / load, b = r * cap + l / load, c = l * cap;
  const low = new Biquad(rate, "low", Math.sqrt(a / c) / TAU, Math.sqrt(a * c) / b);
  low.b0 /= a; low.b1 /= a; low.b2 /= a;
  return low;
}

// The Lab reamps a direct recording through this same rig.
export { Amp, RIGS, pickup };

/** One guitarist: strings under two hands, the pick, a pickup, and all that follows. */
class Take {
  constructor(rate, rig, k, seed) {
    this.rate = rate; this.rig = rig; this.k = k; this.x = new Float64Array(PIECE);
    this.strings = OPEN.map((_, i) => new String_(rate, seed + 17 * k + i)); this.hand = new Noise(seed * 7 + 31 * k + 5);
    this.pick = this.strings.map((string, wire) => ({ string, wire })); this.first = this.strings[0];
    this.dust = new Noise(seed + 271 + k);
    // (Of two, neither is quite in tune.)
    this.off = rig.takes > 1 ? [-0.0012, 0.0017][k] : 0;
    // Strokes on their way, how late he is, and where he picks.
    this.late = []; this.lag = this.where = 0;
    this.fret = 0; this.air = new Svf(rate);
    this.coil = [pickup(rate, rig)]; this.howl = new Svf(rate);
    this.amp = new Amp(rate, { ...rig, gain: rig.gain * (1 + 0.12 * k), top: rig.top * (1 - 0.05 * k) });
    this.gate = new Gate(rate, 0.0006, rig.shut); this.heard = 0; this.key = 1;
  }
  /** A stroke sets out and meets the string after crossing `strings` others. */
  meets(wire, midi, after, strings, v, up, place) {
    const l = this.pick[wire];
    l.midi = midi; l.v = v; l.up = up; l.place = place;
    l.at = Math.max(0, Math.round(after + strings * 0.0022 * (1 + 0.2 * this.hand.next()) * this.rate));
    this.late.push(l);
  }
  /** It lands, `v` hard, `x` of the way through its note. */
  strike({ string, wire, midi, v, up, place }, e, x) {
    const { rig, hand } = this, { tone, how } = e, edge = asks(how?.bright, x), lies = muted(e, x), palm = rig.palm * lies, f = hz(midi) * (1 + this.off + 0.0006 * hand.next()), squeal = tone === "squeal";
    const vel = rig.touch ? 0.04 + 0.96 * v ** rig.touch : 0.5 + 0.5 * v;
    // Pick and pickup stay where they are on the body: higher up the neck each is further along what sounds.
    const along = 2 ** (clamp(midi - OPEN[wire], 0, 24) / 12), length = SCALE / along;
    const pick = clamp((0.1 + (squeal ? -0.05 : place - 0.06 * edge) + 0.018 * hand.next()) * along, 0.03, 0.42);
    const force = vel * (up ? 0.86 : 1) * (1 + 0.05 * hand.next());
    // B = π²EI/(TL²). Infer the bending core from B, not the outside diameter of the winding (Zollner 1.3).
    const diameter = GAUGE[wire] * 0.0254, young = 2e11, density = 7900 * (wire < 5 ? 0.9 : 1);
    const tension = density * Math.PI * (length * f * diameter) ** 2;
    const stiff = SPREAD[wire] * along ** 2 * 2 ** (Math.max(0, OPEN[wire] - midi) / 6);
    const core = Math.min(diameter, (64 * stiff * tension * length ** 2 / (Math.PI ** 3 * young)) ** 0.25);
    // Longitudinal speed √(EA/μ). Take the second mode on wound strings and the first on plain steel.
    const axial = Math.sqrt(young / density) * (core / diameter) / ((wire < 5 ? 1 : 2) * length);
    // For a triangular release half the excess length remains on average. A hard stroke pulls about a millimetre aside.
    const travel = 0.0014 * force * v / along, stretch = young * Math.PI * (core / 2) ** 2 / tension;
    const sharp = stretch * travel ** 2 / (8 * length ** 2 * pick * (1 - pick));
    // (An upstroke has not the arm's weight, and only the pick's tip: softer, sharper, the other way about.)
    string.pluck({
      f, pick, pickup: clamp(rig.place * along, 0.05, 0.4), coils: 0.009 / length, up,
      vel: force, bright: clamp(rig.bright * (1 - 0.15 * lies) + (up ? 0.06 : 0) + 0.3 * edge + 0.04 * hand.next(), 0, 1),
      palm, length, travel, axial, scrape: 0.35 * force, winding: wire < 5 ? (diameter - core) / 2 : 0, stiff, sharp, glide: string.glide, keeps: tone === "tremolo" ? rig.keeps : 0.12,
      ring: (squeal ? 9 : rig.ring) * clamp((110 / f) ** 0.35, 0.3, 1.3), wear: rig.wear,
    });
    string.midi = midi; string.stopped = false;
  }
  /** Nothing is picked: near, a finger comes down on the string; far, it slides there over the windings. */
  slide(string, { midi, vel }) {
    const far = Math.abs(12 * Math.log2(hz(midi) / string.to)), slides = far > 2.5;
    string.to = hz(midi) * (string.to / hz(string.midi)); string.midi = midi; string.stopped = false;
    string.glide = slides ? 0.018 + 0.002 * far : 0.0025;
    this.air.set(2300, 1.4); this.fret = slides ? 0.018 * Math.min(2, far / 5) : 0.012 * vel;
  }
  /** `n` samples of the strings and hands, then what they are played through; `held` for so many yet. */
  play(n, held) {
    const { x, rate, strings, air, dust, gate, rig } = this;
    x.fill(0);
    for (const s of strings) if (s.on) s.add(x, 0, n);
    if (this.fret > 1e-4) {
      const b = keep(0.03, rate);
      for (let i = 0; i < n; i++) { air.run(dust.next()); x[i] += air.band * this.fret; this.fret *= b; }
    }
    pass(this.coil, x, n);
    // (The gate listens to the string, not the amp: a palmed one is shut off as soon as it has died, however much gain there is.)
    this.heard *= Math.exp(-n / rate / 0.012);
    for (let i = 0; i < n; i++) this.heard = Math.max(this.heard, Math.abs(x[i]));
    const turns = ((rig.key ? Math.min(1, (this.heard / rig.key) ** 2) : 1) - this.key) / n;
    this.amp.run(x, n);
    for (let i = 0; i < n; i++) { this.key += turns; x[i] *= gate.next(held > i) * this.key; }
    if (gate.at === 0) for (const s of strings) s.on = false;
  }
  /** The amp is loud and near: an overtone of a long note is kept going by it, until it swings a third as wide as the string. */
  feed({ f, line, at, level }, much, n) {
    const { howl } = this, push = (0.3 * much * level) / f;
    howl.set(f * Math.max(1, Math.ceil(380 / f)), 12);
    // (Taken from the string, in step with it: what comes back late would stop it.)
    for (let i = 0; i < n; i++) { const j = (at - n + i) & MASK; howl.run(line[j]); line[j] += soft((howl.band * 8) / (level + 1e-9)) * push; }
  }
}

/** What a guitarist can be asked for: one who sings over them has a finger that rocks, one who plays the riff a palm that lifts. */
/** And of a bass: one list for every bass there is, as everybody has. */
const LOW = { bright: HANDS.bright, rings: HANDS.rings };
const RIFF = { bright: HANDS.bright, rings: HANDS.rings, tone: ["tremolo", "squeal"] };
const LEAD = { bright: HANDS.bright, pitch: HANDS.pitch, rock: ROCK, tone: RIFF.tone };

/**
 * A guitar and its amp: `thall`, `wall`, `black`, `doom`, `crunch`, `hollow`, `fuzz`, `chug`, `cold`, `ember`, `lead`.
 * A note with `mute` has the palm on it, `slide` goes on to the next without a
 * pick, `bend` pulls it; `@tremolo` is picked `wob` times a beat for as long as
 * it lasts, `@squeal` is pinched. Two takes, one a side; with a `pan` it is one
 * guitarist standing there, not the same as the one across. `hands` distinguishes two players of the same rig.
 */
export const guitar = (kind = "thall", { rig: own, hands = 1, ...strip } = {}) => {
  const rig = { ...PLAIN, ...chosen(RIGS, kind, "guitar"), ...own }, seed = random(`${kind}:${hands}`).int(11, 250000) + aside(strip);
  // (One is not as loud as two.)
  if (strip.pan && rig.takes > 1) { rig.takes = 1; rig.trim += 4; }
  return player((desk) => {
    const { rate } = desk, hold = new Hold(desk, 0.5), seen = { pitch: 0 };
    const time = new Noise(seed + 307);
    const takes = Array.from({ length: rig.takes }, (_, k) => new Take(rate, rig, k, seed)), [one, other] = takes;
    const apart = new Svf(rate, 150), still = new Svf(rate, 150);
    // A walk of the difference, not two delays: one of them is always there with the kick.
    const spread = kind === "thall" || kind === "chug" ? 1.5 : kind === "wall" ? 2.5 : 4;
    const chord = [], wires = new Uint8Array(OPEN.length);
    let behind = 0, slide = false;
    const together = () => {
      if (!other) return;
      behind = clamp(0.8 * behind + 0.6 * spread * time.next(), -8, 8);
      one.lag = Math.max(0, -behind) * rate / 1000; other.lag = Math.max(0, behind) * rate / 1000;
    };
    /** Down and up by turns over all of a chord, never quite where the last was. */
    const again = (k, after) => {
      together();
      for (const t of takes) {
        const { hand } = t, up = k % 2 === 1, v = leant(hold.e, k, 1.08, 0.84, 0.08, hand);
        t.where = 0.75 * t.where + 0.25 * 0.015 * hand.next();
        for (let i = 0; i < chord.length; i++) t.meets(wires[i], chord[i].midi, after + t.lag, up ? chord.length - 1 - i : i, v, up, t.where);
      }
    };
    return {
      seen,
      note(e) {
        // (Notes of one frame are a chord: a string each.)
        if (e.f !== hold.e.f) {
          slide = hold.e.slide; hold.take(e); chord.length = 0;
          if (!slide && !hold.every) together();
          for (const t of takes) {
            const { hand } = t;
            t.late.length = 0; t.offset = 0.03 * hand.next(); t.phase = hand.next();
            t.start = 0.12 + 0.03 * hand.next(); t.over = Math.min(0.84 - t.start, 0.7 + 0.08 * hand.next());
            if (!hold.every) t.where = 0.02 * hand.next();
          }
        } else hold.long = Math.max(hold.long, e.n);
        if (chord.length < OPEN.length) {
          let i = chord.length;
          while (i > 0 && chord[i - 1].midi > e.midi) { chord[i] = chord[i - 1]; i--; }
          chord[i] = e;
        }
        seen.pitch = e.midi;
      },
      run: (L, R, from, to) => hold.run(from, to, (a, m) => {
        const { e, n, every, left, held } = hold, { how = {} } = e, x = n / e.n, s = n / rate, rocks = asks(how.rock, x), squeal = e.tone === "squeal";
        if (!n) {
          // Seat from the treble down, leaving a distinct string below for each lower voice.
          let wire = OPEN.length, used = 0;
          for (let i = chord.length - 1; i >= 0; i--) {
            wire--;
            while (wire > i && OPEN[wire] + rig.from > chord[i].midi) wire--;
            wires[i] = wire; used |= 1 << wire;
          }
          for (const t of takes) {
            if (slide && t.first.on && !every && chord.length === 1) { t.slide(t.first, e); continue; }
            t.first = t.strings[wires[0]];
            for (let i = 0; i < t.strings.length; i++) {
              const string = t.strings[i];
              if (string.on && !(used & (1 << i))) { string.stopped = true; string.hand(0.9, 0.05); }
            }
            if (!every) for (let i = 0; i < chord.length; i++) t.meets(wires[i], chord[i].midi, t.lag, i, chord[i].vel, false, t.where);
          }
        }
        // (Its vibrato is late.)
        const wide = squeal ? 0.018 * Math.min(1, s * 6) : every ? 0 : rig.sways * (1 + rocks * (rocks > 0 ? 2.6 : 1)) * clamp((s - 0.28) * 1.8, 0, 1);
        const along = slid(e, n), pressure = rig.palm * muted(e, x);
        const sings = squeal ? 1 : rig.sings * clamp((s - 1) / 3, 0, 1);
        hold.strokes(Math.round(rig.contact * rate) + PIECE, again);
        // Stop this piece at the next pick, even halfway through a block.
        const touch = Math.min(Math.round(rig.contact * rate), Math.round(every * 0.12));
        for (const t of takes) for (const l of t.late) {
          l.at = Math.min(l.at, Math.max(0, left - 1));
          if (l.at > touch) m = Math.min(m, l.at - touch);
          else if (l.at > 0) { l.string.rest(rig.still); m = Math.min(m, l.at); }
        }
        for (const t of takes) {
          let pending = 0;
          for (const l of t.late) {
            if (!l.at) t.strike(l, e, x);
            else { l.at -= m; t.late[pending++] = l; }
          }
          t.late.length = pending;
          const sway = wide ? rocked(s, wide, squeal ? 6.4 : 5.2, t.phase) : 1;
          // The hand can overshoot, but it comes to rest on the note asked for.
          const travel = smooth(clamp((x - t.start) / t.over, 0, 1));
          const pull = bent(e.bend, travel * (1 + t.offset * Math.min(1, (1 - travel) * 8))) * along;
          for (const string of t.strings) if (string.on) {
            if (!string.stopped) string.press(pressure);
            string.move(m, 0.03, pull, sway);
          }
          t.play(m, held);
          if (sings && left > 0 && t.first.on) t.feed(t.first, sings, m);
        }
        const g = 0.5 * (rig.touch ? 0.5 + 0.5 * e.vel : 0.85 + 0.15 * e.vel);
        for (let i = 0; i < m; i++) {
          const x = one.x[i];
          let y = x;
          // (Two takes, but one floor, and that one guitarist's: two a hair apart would take each other's weight away for seconds.)
          if (other) { apart.run(x - other.x[i]); still.run(apart.high); y -= still.high; }
          L[a + i] += x * g; R[a + i] += y * g;
        }
        return m;
      }),
    };
  }, { ...rig, ...strip }, rig.sways ? LEAD : RIFF);
};

/**
 * A bass guitar: the string's own floor, and beside it the same string torn
 * (`grit`, 0 is clean). Fingered, or with a `pick`.
 */
export const bass = ({ grit = 0.6, pick = grit > 0.3, ...strip } = {}) => player((desk) => {
  const { rate } = desk, hold = new Hold(desk, 0.4), string = new String_(rate, 5), hand = new Noise(77), gate = new Gate(rate, 0.0008, 0.03);
  const amp = grit > 0 ? new Amp(rate, { gain: 22, tight: 200, mids: 2, top: 4200 }) : null;
  const [low, floor] = filters(rate, ["low", 240, 0.7], ["high", 28, 0.8]), coil = filters(rate, ["low", 3600, 1.1]), air = new Svf(rate);
  const [x, torn] = [new Float64Array(PIECE), new Float64Array(PIECE)], quick = keep(0.004, rate), seen = { pitch: 0 };
  let scrape = 0;
  const strike = (v, up) => {
    const { e, n } = hold, { midi, how } = e, x = n / e.n, f = hz(midi), hard = 0.5 + 0.5 * v, edge = asks(how?.bright, x);
    // A fingertip is broad and lets go slowly, further from the bridge; a pick is neither.
    string.pluck({
      f, vel: hard * (up ? 0.86 : 1) * (1 + 0.05 * hand.next()), up, pick: (pick ? 0.11 : 0.2) * 2 ** -edge + 0.015 * hand.next(), pickup: 0.13, coils: 0.01, palm: 0.45 * muted(e, x),
      ring: 11 * clamp((55 / f) ** 0.4, 0.3, 1.2), wear: 7, stiff: 9e-5 * 2 ** (clamp(midi - 28, -6, 24) / 12), keeps: hold.every ? 0.4 : 0.15, sharp: 0.004 * v,
      slip: pick ? 6e-5 * 2 ** (1.4 - v - edge) : 4.4e-4 * 2 ** (1 - 1.6 * v - edge), scrape: pick ? 0.07 * v : 0.015,
    });
    scrape = (pick ? 0.05 : 0.012) * hard; air.set(pick ? 2300 : 900, 1);
  };
  const again = (k) => strike(leant(hold.e, k, 1.05, 0.85, 0.07, hand), k % 2 === 1);
  return {
    seen,
    note(e) {
      const slid = hold.e.slide && string.on;
      if (slid) string.glide = Math.abs(e.midi - hold.e.midi) > 2.5 ? 0.04 : 0.003;
      hold.take(e);
      if (!slid && !hold.every) strike(e.vel, false);
      string.to = hz(e.midi); seen.pitch = e.midi;
    },
    run: (L, R, from, to) => hold.run(from, to, (a, m) => {
      const { e, n, held } = hold;
      hold.strokes(m, again);
      x.fill(0);
      if (string.on) { string.move(m, 0.04, pulled(e, n, 0.7)); string.add(x, 0, m); }
      for (let i = 0; i < m; i++) { air.run(hand.next()); x[i] += air.band * scrape; scrape *= quick; }
      pass(coil, x, m);
      for (let i = 0; i < m; i++) torn[i] = x[i] * 0.6;
      amp?.run(torn, m);
      for (let i = 0; i < m; i++) {
        const under = low.run(x[i]);
        // (Beside the torn string the clean one gives only its floor; with no grit, all of itself.)
        const y = amp ? soft(under * 1.6) * 0.62 + (x[i] - under) * 0.12 + torn[i] * grit * 0.36 : soft(x[i] * 0.9) * 0.75;
        const z = floor.run(y * gate.next(held > i));
        L[a + i] += z; R[a + i] += z;
      }
      if (gate.at === 0) string.on = false;
    }),
  };
}, { octave: 1, level: -7, trim: -2, duck: 0.25, ...strip }, LOW);

/** Its string, and what it is plugged into: Hz of the coil's own note and of the speaker's end, dB at 420 and 2600 Hz. (Fitted to three real guitars taken straight from the pickup: FreePats' FSBS, CC0, and two of Guitar-TECHS, CC BY 4.0.) */
const CLEAN = { ring: 8.6, wear: 9.7, at: 0.2, place: 0.153, bright: 0.1, coil: 6800, scoop: -1.9, peak: 4.3, low: 7200 };

/** Two clean takes in a wide room: for what is far away. */
export const clean = ({ bright = 0.5, ...strip } = {}) => player(({ rate }) => {
  const seed = 31 + aside(strip), hand = new Noise(seed * 3), x = new Float64Array(PIECE);
  // Six strings: the note each has, how far it is in it, how much of it is heard and where.
  const voices = Array.from({ length: 6 }, (_, k) => ({ string: new String_(rate, seed + k), e: {}, n: 0, gain: 0, pan: 0.5 }));
  const sides = [0, 1].map(() => ({
    x: new Float64Array(PIECE), line: new Float32Array(2048),
    tone: filters(rate, ["low", CLEAN.coil * (0.77 + 0.46 * bright), 1.8], ["high", 95, 0.7], ["peak", 420, 0.8, CLEAN.scoop], ["peak", 2600, 0.8, CLEAN.peak], ["low", CLEAN.low, 0.7]),
  }));
  let last = voices[0], turn = 0, t = 0;
  return {
    note(e) {
      const f = hz(e.midi), { midi, vel, how } = e, edge = asks(how?.bright, 0);
      if (last.e.slide && last.gain > 0.01) { last.string.to = f; last.string.glide = 0.012; last.e = e; last.n = 0; return; }
      const together = e.f === last.e.f;
      // The same note again is the same string; else the one longest unplayed.
      const v = voices.find((o) => o.gain > 0.01 && Math.abs(o.string.to / f - 1) < 0.002) ?? voices[turn++ % 6], along = shorter(midi);
      v.string.pluck({
        f, vel: 0.25 + 0.75 * vel, palm: 0.4 * muted(e, 0), ring: CLEAN.ring * clamp((110 / f) ** 0.45, 0.25, 1.2), wear: CLEAN.wear, stiff: steel(midi), keeps: 0.15, sharp: 0.003 * vel,
        pick: clamp((CLEAN.at * 2 ** (-1.4 * edge) + 0.02 * hand.next()) * along, 0.05, 0.4), pickup: CLEAN.place * Math.sqrt(along), bright: clamp(CLEAN.bright - 0.45 + 0.5 * bright + 0.45 * vel + 0.45 * edge, 0, 1), scrape: 0.05 * vel, up: turn % 2 === 1,
      });
      last = Object.assign(v, { e, n: 0, gain: 1, pan: together || strip.pan ? 0.5 : 0.5 + 0.3 * sine(turn * 0.31 + 8) });
    },
    run: (L, R, from, to) => pieces(from, to, (a, m) => {
      const [l, r] = sides;
      l.x.fill(0); r.x.fill(0);
      for (const v of voices) {
        const { string, e, pan } = v;
        if (v.gain < 1e-4 || !string.on) continue;
        const lets = v.n + m > e.n ? keep(0.09 * rings(e), rate) : 1;
        string.move(m, 0.04, pulled(e, v.n + m, 0.5, 0.2) * slid(e, v.n));
        x.fill(0); string.add(x, 0, m);
        for (let i = 0; i < m; i++) { if (v.n++ >= e.n) v.gain *= lets; l.x[i] += x[i] * v.gain * (1 - pan); r.x[i] += x[i] * v.gain * pan; }
      }
      for (const side of sides) pass(side.tone, side.x, m);
      for (let i = 0; i < m; i++, t++) {
        // A chorus: each side a little late, and never as late as the other.
        for (let k = 0; k < 2; k++) {
          const { line } = sides[k];
          line[t & 2047] = sides[k].x[i] * 0.8 + sides[1 - k].x[i] * 0.25;
          const late = 380 + 45 * sine((t / rate) * 0.43 + 0.25 * k), j = late | 0, u = line[(t - j) & 2047];
          (k ? R : L)[a + i] += (line[t & 2047] + (u + (line[(t - j - 1) & 2047] - u) * (late - j)) * 0.55) * 0.9;
        }
      }
    }),
  };
}, { octave: 4, level: -5, trim: 3.5, room: -5, echo: -9, loose: 0.006, cut: 160, ...strip }, HANDS);
