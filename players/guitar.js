// Guitars. A string is a wave going round once a period that a hand can lie on;
// a pickup hears it at one place. A riff is played twice, a take a side, and
// each take has an amp, a box and a gate of its own: what stops, stops.

import { Biquad, Half, Noise, Svf, clamp, hz, keep, player, sine, soft } from "./dsp.js";

const MASK = 4095, TURN = 2 * Math.PI;
/** Samples between two looks at a string's pitch. */
const LOOK = 32;
/** What a one-pole of `a` holds back a partial at `w` (samples), and what it leaves of it. */
const poleLate = (a, w) => (a >= 1 ? 0 : Math.atan2((1 - a) * Math.sin(w), 1 - (1 - a) * Math.cos(w)) / w);
const poleLeaves = (a, w) => a / Math.sqrt(1 + (1 - a) * (1 - a) - 2 * (1 - a) * Math.cos(w));
const passLate = (c, w) => 1 - (2 * Math.atan2(c * Math.sin(w), 1 + c * Math.cos(w))) / w;

/**
 * A string: a wave that goes round once a period, and what each round takes
 * from it. What is written is what reaches the bridge now; a pickup hears that
 * less what it was a little ago, turned over at the bridge. A stroke comes in
 * as it happens, so nothing is late and nothing jumps.
 */
export class String_ {
  constructor(rate, seed) {
    this.rate = rate; this.line = new Float32Array(MASK + 1); this.noise = new Noise(seed);
    this.at = 0; this.on = false; this.t = 0; this.level = 0;
    this.taps = new Float64Array(6); this.whole = 100;
    this.worn = this.under = 0; this.x = new Float64Array(4); this.y = new Float64Array(4);
    this.wear = this.palm = 1; this.lose = 0; this.stiff = 0; this.stop = 0; this.swing = new Float64Array(64); this.sunk = this.held = 0; this.force = 0;
    this.f = this.to = this.tuned = 100; this.pickup = 0; this.coils = 0;
    this.stroke = 0; this.one = new Float64Array(1); this.hush = 1; this.still = 1;
  }
  /**
   * `pick` and `pickup` are places, parts of the string from the bridge (no
   * pickup: the bridge is heard); `slip` the seconds the string takes to leave
   * what plucks it; `wear` what steel or nylon loses at 1 kHz, dB a second,
   * four times that at 2; `stiff` its inharmonicity B; `stop` how far in from
   * its end, as a part of it, it meets a bridge it can lift off but not go through; `keeps` what a stroke leaves of the last; `wait` seconds to it; `fret` how hard it touches the neck once.
   */
  pluck({ f, vel, palm = 0, ring, bright = 0.6, pick = 0.12, pickup = 0.17, coils = 0, wear = 14 - 10 * bright, slip = 6e-5 * 2 ** ((1 - bright * (0.55 + 0.45 * vel)) / 0.4), scrape = 0.08 * vel, stiff = 0, stop = 0, keeps = 0.2, up = false, wait = 0, fret = 0 }) {
    this.f = this.to = f; this.pickup = pickup; this.coils = coils; this.stop = stop; this.db = wear;
    // (Allpasses hold the low partials back more than the high: those run ahead, sharp, as on stiff steel.)
    this.stiff = stiff > 0 ? this.stiffened(stiff, f) : 0;
    this.hand(palm, ring);
    this.n = Math.max(4, Math.round(this.rate / f));
    this.width = Math.max(1, pick * this.n); this.back = -pick / (1 - pick);
    this.force = (up ? -1 : 1) * vel; this.scrape = scrape; this.keeps = this.on ? Math.min(keeps, this.hush) : 1; this.met = this.hush; this.hush = this.still = 1;
    this.slip = 1 - Math.exp(-1 / Math.max(0.2, slip * this.rate));
    this.tail = Math.ceil(8 / this.slip); this.stroke = 1; this.wait = Math.round(wait * this.rate); this.fret = fret; this.over = Math.round(this.n * (0.5 - pick / 2)); this.s1 = this.s2 = 0;
    this.on = true; this.t = 0; this.level = Math.max(this.level, vel);
  }
  stiffened(b, f) {
    const w = (TURN * f) / this.rate, stretch = (k) => Math.sqrt((1 + b * k * k) / (1 + b));
    let k = clamp(Math.round(1500 / f), 3, 14);
    while (k > 2 && w * k * stretch(k) > 2.3) k--;
    const top = w * k * stretch(k), period = this.rate / f, want = (period * (1 - 1 / stretch(k))) / 4;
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
    // (Under a light palm the low partials ring some 0.75 s, players' mutes measured on the direct signal, Guitar-TECHS; a heavy one chokes them. The top goes at once.)
    this.ring = palm > 0 ? Math.min(ring, 0.9 * 0.13 ** palm) : ring;
    this.palm = palm > 0 ? 1 - Math.exp((-TURN * 5200 * 0.12 ** palm) / this.rate) : 1;
    const w = (TURN * 1000) / this.rate, c = Math.max(1e-9, this.db / (this.f * 4.343 * w * w));
    this.wear = clamp((Math.sqrt(1 + 4 * c) - 1) / (2 * c), 0.03, 1);
    this.tune();
  }
  tune() {
    const f = this.f, w = (TURN * f) / this.rate, { wear, palm, stiff, taps } = this;
    const gap = this.gap = this.stop ? clamp((this.stop * this.rate) / f, 0.3, 60) : 0;
    let late = this.rate / f - poleLate(wear, w) - poleLate(palm, w);
    if (stiff) late -= 4 * passLate(stiff, w);
    // (Half its time it ends at the stop, half its time behind it.)
    if (gap) late -= gap / 2;
    late = clamp(late, 3.01, MASK - 8);
    const whole = Math.floor(late), d = late - whole;
    // (Six places of the wave, not two: a bent string must not lose its top on the way.)
    for (let k = 0; k < 6; k++) { let h = 1; for (let j = 0; j < 6; j++) if (j !== k) h *= (d - j + 2) / (k - j); taps[k] = h; }
    this.whole = whole; this.tuned = f;
    this.lose = Math.min(1, 10 ** (-3 / (f * this.ring)) / (poleLeaves(wear, w) * poleLeaves(palm, w)));
  }
  /** The pick lies on it before it lets go, and stops it. */
  rest() { this.still = 0.01; }
  run() { this.one[0] = 0; this.add(this.one, 0, 1); return this.one[0]; }
  /** Adds what is heard of it to `out`. */
  add(out, from, to, gain = 1) {
    if (this.f !== this.tuned) this.tune();
    const { line, taps, wear, palm, lose, stiff, whole, gap, swing, x, y: z, noise } = this;
    const [c0, c1, c2, c3, c4, c5] = taps, pressed = palm < 1, far1 = gap | 0, far2 = gap - far1;
    const { still } = this, sets = 1 - keep(0.0008, this.rate);
    let { at, worn, under, sunk, held, hush } = this, [x0, x1, x2, x3] = x, [y0, y1, y2, y3] = z, peak = 0;
    const long = this.rate / this.f, near = Math.max(1, long * (this.pickup - this.coils)), far = Math.max(1, long * (this.pickup + this.coils));
    const heard = this.pickup > 0, n1 = near | 0, p1 = near - n1, n2 = far | 0, p2 = far - n2;
    for (let i = from; i < to; i++) {
      const r = at - whole;
      const v = c0 * line[(r + 2) & MASK] + c1 * line[(r + 1) & MASK] + c2 * line[r & MASK] + c3 * line[(r - 1) & MASK] + c4 * line[(r - 2) & MASK] + c5 * line[(r - 3) & MASK];
      worn += (v - worn) * wear;
      let y = worn;
      if (pressed) { under += (y - under) * palm; y = under; }
      if (stiff !== 0) {
        let u = stiff * (y - y0) + x0; x0 = y; y0 = u; y = u;
        u = stiff * (y - y1) + x1; x1 = y; y1 = u; y = u;
        u = stiff * (y - y2) + x2; x2 = y; y2 = u; y = u;
        u = stiff * (y - y3) + x3; x3 = y; y3 = u; y = u;
      }
      if (gap !== 0) {
        // The stop lies on the string's line at rest: it can lift off it, not go through. So what goes back is the
        // lesser of what comes now and what came a moment ago (that is how long the way behind the stop is).
        // Its corners feed the high partials from the low; those run ahead on a stiff string, and that is the bloom.
        // (Woodhouse, euphonics.org 12.3, after Valette and Cuesta; van Walstijn and others, DAFx 2016.)
        sunk = sunk * 0.9998 + y; swing[at & 63] = sunk;
        const u = swing[(at - far1) & 63], v = u + (swing[(at - far1 - 1) & 63] - u) * far2, low = sunk < v ? sunk : v;
        y = low - held; held = low;
      }
      y *= lose;
      if (this.stroke > 0) y = this.struck(y, noise);
      line[at] = y + 1e-20;
      let h = y;
      if (heard) {
        const a = line[(at - n1) & MASK], b = line[(at - n2) & MASK];
        h -= 0.5 * (a + (line[(at - n1 - 1) & MASK] - a) * p1 + b + (line[(at - n2 - 1) & MASK] - b) * p2);
      }
      if (y > peak) peak = y; else if (-y > peak) peak = -y;
      hush += (still - hush) * sets;
      out[i] += h * gain * hush;
      at = (at + 1) & MASK;
    }
    this.at = at; this.worn = worn; this.under = under; this.sunk = sunk; this.held = held; this.hush = hush;
    x[0] = x0; x[1] = x1; x[2] = x2; x[3] = x3; z[0] = y0; z[1] = y1; z[2] = y2; z[3] = y3;
    this.t += to - from;
    this.level = Math.max(peak, this.level * (1 - (to - from) / 4096));
    if (this.level < 1e-6 && this.stroke === 0) this.on = false;
  }
  /** What shakes the bridge gets into it: `x` is that, the last `n` frames of it. */
  shake(x, n, much) {
    const { line, at } = this;
    for (let i = 0; i < n; i++) line[(at - n + i) & MASK] += x[i] * much;
    this.on = true;
  }
  /** One sample of a stroke: pulled aside, the string goes back as a pulse as wide as the place is far along. */
  struck(y, noise) {
    if (this.wait > 0) { this.wait--; return y; }
    const i = this.stroke++ - 1, n = this.n;
    if (this.keeps < 1) y *= i < 48 ? this.met + ((this.keeps - this.met) * i) / 48 : i < n ? this.keeps : i < n + 48 ? this.keeps + ((1 - this.keeps) * (i - n)) / 48 : 1;
    let u = 0;
    if (i < n) { const edge = this.width - i; u = edge >= 1 ? 1 : edge > 0 ? edge + (1 - edge) * this.back : this.back; if (edge > -n * 0.1) u += this.scrape * noise.next(); if (this.fret && i >= this.over && i < this.over + 9) u -= this.fret * (i - this.over < 4 ? 1 : -0.8); }
    this.s1 += (u - this.s1) * this.slip; this.s2 += (this.s1 - this.s2) * this.slip;
    if (i > n + this.tail && i > n + 48) this.stroke = 0;
    return y + this.s2 * this.force;
  }
}

/** A stretch of `x` through a biquad. */
export function pass(q, x, from, to) {
  const { b0, b1, b2, a1, a2 } = q;
  let { x: u, y: v } = q;
  for (let i = from; i < to; i++) { const s = x[i], y = b0 * s + u; u = b1 * s - a1 * y + v + 1e-20; v = b2 * s - a2 * y; x[i] = y; }
  q.x = u; q.y = v;
}

// A valve clips on both sides, and stands off the middle: that is what makes it
// lopsided (its coupling takes the rest). A step is given the mean of the curve
// along it, by the area under it, so twice the rate is enough and little folds back.
const valve = (u) => u / Math.sqrt(1 + u * u);
const WIDE = 1.3, BIAS = [-0.1, -0.3, 0.1], REST = BIAS.map(valve);

/** Three valves, a tone stack, a power amp that sags, and a speaker in a box. */
export class Amp {
  constructor(rate, { gain, tight, boost = 0, stages = [4.2, 2.6], mids = 0, bite = 0, body = 1, box = 84, thump = 3.5, honk = 0, cone = 1.5, top = 4400, master = 1.15 }) {
    this.gain = gain / WIDE; [this.g2, this.g3] = stages; this.master = master;
    // A pedal before it lifts what is over 720 Hz: the pick reaches the valves over the string's weight.
    this.front = [new Biquad(rate, "high", tight, 0.75), new Biquad(rate, "peak", 820, 0.6, 7), ...(boost ? [new Biquad(rate, "shelf", 720, 0.6, boost)] : [])];
    this.half = new Half();
    this.s = new Float64Array(12); this.past = 0; this.shift = 0;
    for (let j = 0; j < 3; j++) { this.s[j] = BIAS[j]; this.s[3 + j] = Math.sqrt(1 + BIAS[j] ** 2); }
    const fast = rate * 2;
    this.couple = 1 - keep(1 / (TURN * tight * 0.55), fast); this.miller = 1 - Math.exp((-TURN * 9000) / fast);
    this.charge = 0.5 / (0.01 * fast); this.settle = keep(0.03, fast);
    this.stack = [new Biquad(rate, "peak", 480, 0.8, mids), new Biquad(rate, "peak", 1500, 0.8, bite)];
    this.under = new Biquad(rate, "low", 200, 0.7); this.body = body;
    this.draw = 0; this.up = 1 - keep(0.006, rate); this.down = 1 - keep(0.11, rate);
    // The box rings at its own note, the cone is loudest where it breaks up and gives little over some kHz.
    this.box = [new Biquad(rate, "high", box, 1.05), new Biquad(rate, "peak", 125, 0.9, thump), new Biquad(rate, "peak", 430, 1, -2 + honk), new Biquad(rate, "peak", 2500, 1.2, cone),
      new Biquad(rate, "peak", top * 0.84, 3, -5), new Biquad(rate, "low", top, 0.62), new Biquad(rate, "low", top * 1.18, 0.9)];
  }
  run(x, from, to) {
    for (const q of this.front) pass(q, x, from, to);
    const { s, gain, g2, g3, couple, miller, charge, settle, half } = this, [r1, r2, r3] = REST, [b1, b2, b3] = BIAS;
    let [u1, u2, u3, f1, f2, f3, m1, m2, m3, c1, c2, c3] = s, { past, shift } = this;
    for (let i = from; i < to; i++) {
      const now = x[i] * gain, middle = (past + now) * 0.5;
      let q = 0, f = 0, d = 0, y = 0, first = 0;
      for (let k = 0; k < 2; k++) {
        q = (k ? now : middle) + b1; f = Math.sqrt(1 + q * q); d = q - u1;
        y = (d > 1e-4 || d < -1e-4 ? (f - f1) / d : q / f) - r1; u1 = q; f1 = f;
        m1 += (y - m1) * miller; c1 += (m1 - c1) * couple;
        // (Driven past its grid a valve charges what feeds it, and stands lower for a while: a loud chord is torn less evenly than a soft one.)
        q = g2 * (m1 - c1) + b2 + shift; shift = Math.max(-0.4, shift * settle - (q + Math.abs(q)) * charge);
        f = Math.sqrt(1 + q * q); d = q - u2;
        y = (d > 1e-4 || d < -1e-4 ? (f - f2) / d : q / f) - r2; u2 = q; f2 = f;
        m2 += (y - m2) * miller; c2 += (m2 - c2) * couple;
        q = g3 * (m2 - c2) + b3; f = Math.sqrt(1 + q * q); d = q - u3;
        y = (d > 1e-4 || d < -1e-4 ? (f - f3) / d : q / f) - r3; u3 = q; f3 = f;
        m3 += (y - m3) * miller; c3 += (m3 - c3) * couple;
        y = (m3 - c3) * WIDE;
        if (k === 0) first = y;
      }
      past = now; x[i] = half.run(first, y);
    }
    s[0] = u1; s[1] = u2; s[2] = u3; s[3] = f1; s[4] = f2; s[5] = f3; s[6] = m1; s[7] = m2; s[8] = m3; s[9] = c1; s[10] = c2; s[11] = c3;
    this.past = past; this.shift = shift;
    for (const q of this.stack) pass(q, x, from, to);
    const { under, body, master, up, down } = this;
    let { draw } = this;
    for (let i = from; i < to; i++) {
      // (What the coupling took from the bottom comes back clean of the top: the weight under the bite.)
      const z = (x[i] + under.run(x[i]) * body) * master, a = Math.abs(z) / Math.sqrt(1 + z * z);
      draw += (a - draw) * (a > draw ? up : down);
      const room = 1 / (1 + 0.35 * draw);
      const o = z / room; x[i] = z / Math.sqrt(1 + 0.8 * o * o);
    }
    this.draw = draw;
    for (const q of this.box) pass(q, x, from, to);
  }
}

const RIGS = {
  // Eight strings, tight, its middle forward: the riff.
  thall: { gain: 20, tight: 92, boost: 6, mids: 1.5, bite: 0.5, body: 0.7, thump: 1, honk: -0.5, cone: 4.5, top: 5600, palm: 0.75, bright: 0.88, ring: 8, shut: 0.0075, key: 0.06, thud: 0.5, place: 0.065 },
  // The other guitarist, bigger and scooped.
  wall: { gain: 24, tight: 72, boost: 4, mids: -1, bite: -1, body: 0.9, thump: 1.5, honk: -1, cone: 3.5, top: 5100, palm: 0.65, bright: 0.8, ring: 9, shut: 0.0075, key: 0.08, thud: 0.6, place: 0.065 },
  // Black metal: thin, cold, much top and no floor.
  black: { gain: 12, tight: 210, boost: 5, mids: -5, bite: 1, body: 0.3, box: 130, thump: -3, honk: -2, cone: 4, top: 6200, palm: 0.4, bright: 0.95, ring: 7, shut: 0.04, thud: 0.1, place: 0.06 },
  // Sludge: a dark string into all the gain there is, slow to stop.
  doom: { gain: 36, tight: 42, mids: 4, bite: -1.5, body: 1.2, box: 62, thump: 4, honk: 1, cone: 2.5, top: 4200, palm: 0.6, bright: 0.55, ring: 12, shut: 0.07, thud: 0.6, sings: 0.5 },
  // An amp just past clean, that a soft hand cleans again. (Fitted to two rigs on one real guitar, FreePats' FSBS, CC0.)
  crunch: { gain: 6.6, tight: 85, boost: 2.7, mids: -1, bite: 1.6, body: 0.72, thump: 3, honk: -3.9, cone: 3.5, top: 6500, master: 1.12, palm: 0.5, bright: 0.9, ring: 11, wear: 6, shut: 0.05, thud: 0.3, touch: 1.8, place: 0.062 },
  // One that sings over them.
  lead: { gain: 18, tight: 170, mids: 3, honk: -1, cone: 2.5, top: 5200, palm: 0.4, bright: 0.65, ring: 14, shut: 0.05, one: true, sings: 1, place: 0.085, from: 5, thud: 0 },
};
/** Steel: its stiffness, thick and wound below, thin above, and more the shorter it is stopped. (Measured on FSBS and Guitar-TECHS: 2.3e-4 at C2, 1e-4 at A2, 4e-5 at D3 to B3.) */
const steel = (midi) => (midi < 40 ? 2.2e-4 : midi < 47 ? 1.2e-4 : 5e-5) * 2 ** (clamp(midi - (midi < 40 ? 36 : midi < 47 ? 43 : 55), -12, 24) / 12);

/** The open strings, eight of them, and how much shorter than its own a string is stopped for a note, by a hand that lies from fret `from` on. */
const OPEN = [28, 33, 40, 45, 50, 55, 59, 64];
const shorter = (midi, from = 0) => { let open = OPEN[0]; for (const o of OPEN) if (midi - o >= from) open = o; return 2 ** (clamp(midi - open, 0, 20) / 12); };

/** A stretch is worked in pieces of this many frames: as often as a hand moves. */
const PIECE = 32;

/** One guitarist: strings under two hands, the pick, a pickup, and (with an amp) all that follows. */
class Take {
  constructor(rate, rig, k, seed) {
    this.rate = rate; this.rig = rig; this.k = k;
    this.strings = Array.from({ length: rig.strings ?? 4 }, (_, i) => new String_(rate, seed + 17 * k + i));
    this.hand = new Noise(seed * 7 + 31 * k + 5);
    this.coil = new Biquad(rate, "low", 2600 + 2600 * rig.bright, 1.9);
    this.amp = new Amp(rate, { ...rig, gain: rig.gain * (1 + 0.12 * k), top: rig.top * (1 - 0.05 * k) });
    this.x = new Float64Array(128); this.gate = 0; this.heard = 0; this.key = 1; this.late = [];
    this.scrape = 0; this.fret = 0; this.thud = 0; this.beat = 0; this.air = new Svf(rate); this.skin = new Svf(rate); this.skin.set(95, 1.2);
    this.howl = new Svf(rate);
  }
  /** How the next stroke differs: -1 to 1, its own each time. */
  any() { return this.hand.next(); }
  strike(string, f, midi, { vel, mute = 0, up = false, place = 0, ring = this.rig.ring, keeps = 0.12 }) {
    const { rig } = this;
    // Pick and pickup stay where they are on the body: higher up the neck each is further along what sounds.
    const along = shorter(midi, rig.from);
    const pick = clamp((0.1 + place + 0.018 * this.any()) * along, 0.03, 0.42), pickup = clamp((rig.place ?? 0.075) * along, 0.05, 0.4);
    // (An upstroke has not the arm's weight, and only the pick's tip: softer, sharper, the other way about.)
    string.pluck({ f, vel: vel * (up ? 0.86 : 1) * (1 + 0.05 * this.any()), palm: mute, ring: ring * clamp((110 / f) ** 0.35, 0.3, 1.3), bright: clamp(rig.bright * (mute ? 0.85 : 1) + (up ? 0.06 : 0) + 0.04 * this.any(), 0, 1), pick, pickup, coils: 0.012, wear: rig.wear ?? 5, stiff: steel(midi), keeps, up });
    string.midi = midi; string.mute = mute;
    // The pick's edge goes over the windings, the palm comes down on the bridge.
    this.scrape = Math.max(this.scrape, 0.055 * vel * (midi < 55 ? 1 : 0.5)); this.air.set(1700 + 900 * vel + 300 * this.any(), 1.1);
    if (mute) { this.thud = (rig.thud ?? 0) * vel * mute; this.beat = 0; }
  }
  /** The strings and hands of a piece, then what they are played through. */
  play(n, held, shut) {
    const { x, rate, strings, coil, air, skin, hand, rig } = this;
    x.fill(0, 0, n);
    for (const s of strings) if (s.on) s.add(x, 0, n);
    if (this.scrape > 1e-4 || this.fret > 1e-4) {
      const [a, b] = [keep(0.0035, rate), keep(0.03, rate)];
      for (let i = 0; i < n; i++) { air.run(hand.next()); x[i] += air.band * (this.scrape + this.fret); this.scrape *= a; this.fret *= b; }
    }
    if (this.thud > 1e-4) {
      const a = keep(0.022, rate);
      for (let i = 0; i < n; i++) { x[i] += this.thud * skin.run(this.beat < 90 ? 0.5 - 0.5 * Math.cos((TURN * this.beat) / 90) : 0); this.beat++; this.thud *= this.beat > 90 ? a : 1; }
    }
    pass(coil, x, 0, n);
    // (The gate listens to the string, not the amp: a palmed one is shut off as soon as it has died, however much gain there is.)
    let most = 0;
    for (let i = 0; i < n; i++) { const v = Math.abs(x[i]); if (v > most) most = v; }
    this.heard = Math.max(most, this.heard * Math.exp(-n / rate / 0.012));
    this.amp.run(x, 0, n);
    // A gate, dead tight: it opens with the pick and shuts along a curve, not at a corner.
    const listens = rig.key ? Math.min(1, (this.heard / rig.key) ** 2) : 1, turns = (listens - this.key) / n;
    let { gate, key } = this;
    const [open, close] = [1 / (0.0006 * rate), 1 / (shut * rate)];
    for (let i = 0; i < n; i++) { gate = held > i ? Math.min(1, gate + open) : Math.max(0, gate - close); key += turns; x[i] *= gate * gate * (3 - 2 * gate) * key; }
    this.gate = gate; this.key = key;
    if (gate === 0) for (const s of strings) s.on = false;
  }
  /** The amp is loud and near: an overtone of a long note is kept going by it, until it swings a third as wide as the string. */
  feed(string, much, n) {
    const { howl } = this, { f, line, at } = string, push = (0.3 * much * string.level) / f;
    howl.set(f * Math.max(1, Math.ceil(380 / f)), 12);
    // (Taken from the string, in step with it: what comes back late would stop it.)
    for (let i = 0; i < n; i++) { const j = (at - n + i) & MASK; howl.run(line[j]); line[j] += soft((howl.band * 8) / (string.level + 1e-9)) * push; }
  }
}

/** What all of them do with a note, `takes` of them at once. `made` is called with each piece: how it goes to the sides. */
function guitarist({ rate, bpm }, rig, takes, made) {
  const beat = (60 / bpm) * rate;
  let [left, frame, turn, n, tied, quiet, lead] = [0, -1, 0, 0, false, 1e9, 0];
  let [strokes, every, vel, bend, squeal, mute] = [0, 0, 0, null, false, 0];
  let chord = [];
  const seen = { pitch: 0, on: 0 };
  const force = (v) => (rig.touch ? 0.04 + 0.96 * v ** rig.touch : 0.5 + 0.5 * v);
  /** One stroke over the strings of a chord, down from the lowest or up from the highest. */
  const strum = (t, up, v, place, after = 0) => {
    chord.forEach((c, i) => {
      const across = (up ? chord.length - 1 - i : i) * (rig.across ?? 0.0022) * (1 + 0.2 * t.any());
      t.late.push({ at: Math.max(0, Math.round(after + across * rate)), i, up, v, place });
    });
  };
  const lands = (t, l) => {
    const c = chord[l.i]; if (!c) return;
    const string = t.strings[l.i % t.strings.length];
    const f = hz(c.midi) * (1 + (takes.length > 1 ? (t.k ? 0.0017 : -0.0012) : 0) + 0.0006 * t.any());
    t.strike(string, f, c.midi, { vel: force(l.v), mute, up: l.up, place: l.place, ...(squeal ? { ring: 9, place: -0.05 } : {}), ...(every ? { keeps: 0.45 } : {}) });
    string.to = f; string.sharp = mute ? 0.006 * l.v : 0.0035 * l.v;
  };
  return {
    seen,
    note(e) {
      // (Notes of one frame are a chord: a string each.)
      turn = e.f === frame ? turn + 1 : 0;
      const on = e.tone === "tremolo", same = tied || (on && every > 0 && left > -PIECE && e.f - lead <= PIECE);
      frame = e.f; lead = e.f + e.n; left = turn ? Math.max(left, e.n) : e.n; quiet = 0; seen.pitch = e.midi; seen.on = 1;
      if (turn === 0) { chord = []; n = 0; vel = e.vel; bend = e.bend ? { by: e.bend, n: e.n } : null; squeal = e.tone === "squeal"; mute = e.mute ? rig.palm : 0; }
      const at = chord.length; chord.push({ midi: e.midi });
      if (turn === 0) for (const t of takes) {
        const string = t.strings[0];
        t.late.length = 0;
        t.strings.forEach((s, i) => { if (i && s.on) s.hand(0.9, 0.05); });
        if (tied && string.on) {
          // Nothing is picked: near, a finger comes down on the string; far, it slides there over the windings.
          const far = Math.abs(12 * Math.log2(hz(e.midi) / string.to));
          string.to = hz(e.midi) * (string.to / hz(string.midi)); string.midi = e.midi;
          string.glide = far > 2.5 ? 0.018 + 0.002 * far : 0.0025;
          if (far > 2.5) { t.air.set(2300, 1.4); t.fret = 0.018 * Math.min(2, far / 5); } else { t.scrape = 0.012 * vel; }
        }
      }
      every = on ? beat / (e.wob || 4) : 0;
      if (every) { if (turn === 0) { strokes = Math.round(e.f / every); if (!same) for (const t of takes) t.next = 0; else for (const t of takes) t.next = Math.max(0, t.next ?? 0) % every; } }
      else if (!(tied && turn === 0 && takes[0].strings[0].on)) {
        for (const t of takes) {
          const late = t.k ? 0.002 + 0.0025 * (1 + t.any()) : 0;
          if (turn === 0) { t.lag = late; t.where = 0.02 * t.any(); }
          t.late.push({ at: Math.round((t.lag + at * (rig.across ?? 0.0022) * (1 + 0.2 * t.any())) * rate), i: at, up: false, v: e.vel, place: t.where });
        }
      }
      tied = !!e.slide;
    },
    run(L, R, from, to) {
      if (quiet > rate * 0.5) { seen.on = 0; return; }
      for (let a = from; a < to;) {
        const m = Math.min(PIECE, to - a);
        const s = n / rate;
        // A finger's vibrato: late, uneven, and mostly upward, for it can only stretch the string.
        const much = squeal ? 0.018 * Math.min(1, s * 6) : rig.one && !every ? 0.0075 * clamp((s - 0.28) * 1.8, 0, 1) : 0;
        const vibrato = much ? 1 + much * (0.35 + sine((s * (squeal ? 6.4 : 5.2)) + 0.04 * sine(s * 0.9) + 0.75)) : 1;
        const pull = bend ? 2 ** ((bend.by / 12) * smooth(clamp((n / bend.n - 0.12) / 0.7, 0, 1))) : 1;
        for (const t of takes) {
          if (every && left > 0) while (t.next < 0.011 * rate) {
            // Down and up by turns, the first of a beat leant on, none quite where or as hard as the last.
            const k = Math.round(strokes + (n + t.next) / every), first = Math.abs((k * every) / beat - Math.round((k * every) / beat)) < 0.02;
            const v = clamp(vel * (first ? 1.08 : 0.84) * (1 + 0.08 * t.any()), 0.05, 1);
            strum(t, k % 2 === 1, v, 0.015 * t.any(), t.next + (t.k ? 0.0025 * rate : 0) + 0.0018 * rate * (1 + t.any()));
            t.next += every;
          }
          if (every) t.next -= m;
          for (const l of t.late) {
            if (every && l.at < Math.min(0.0085 * rate, every * 0.12)) t.strings[l.i % t.strings.length].rest();
            if (l.at < m) { lands(t, l); l.at = Infinity; }
            l.at -= m;
          }
          let kept = 0;
          for (const l of t.late) if (l.at < Infinity) t.late[kept++] = l;
          t.late.length = kept;
          for (const string of t.strings) {
            if (!string.on) continue;
            string.f += (string.to * pull - string.f) * (1 - Math.exp(-m / rate / (string.glide || 0.003)));
            const f = string.f;
            // (Struck, a string is stretched and a little sharp until it settles.)
            const now = f * vibrato * (1 + (string.sharp || 0) * Math.exp(-string.t / rate / 0.03));
            if (Math.abs(now / string.tuned - 1) > 1e-6) { string.f = now; string.tune(); string.f = f; string.tuned = f; }
          }
          t.play(m, left, rig.shut);
          const sings = squeal ? 1 : rig.sings;
          if (sings && left > 0 && t.strings[0].on && (squeal || s > 1)) t.feed(t.strings[0], sings * (squeal ? 1 : Math.min(1, (s - 1) / 3)), m);
        }
        made(L, R, a, m, rig.touch ? 0.5 + 0.5 * vel : 0.85 + 0.15 * vel);
        if (left <= 0) quiet += m;
        left -= m; n += m; a += m;
      }
      if (!(left > 0)) seen.on *= 0.9;
    },
  };
}
const smooth = (x) => x * x * (3 - 2 * x);

/**
 * A guitar and its amp: `thall`, `wall`, `black`, `doom`, `crunch`, `lead`.
 * A note with `mute` has the palm on it, `slide` goes on to the next without a
 * pick, `bend` pulls it; `@tremolo` is picked `wob` times a beat for as long as
 * it lasts, `@squeal` is pinched. Two takes, one a side; with a `pan` it is one
 * guitarist standing there, not the same as the one across.
 */
export const guitar = (kind = "thall", strip = {}) => {
  if (!RIGS[kind]) throw new RangeError(`no guitar "${kind}" (there are ${Object.keys(RIGS).join(", ")})`);
  const { rig: own, ...rest } = strip;
  const rig = { ...RIGS[kind], ...own }, lead = kind === "lead";
  if (rest.pan) rig.one = rig.one || "alone";
  return player((at) => {
    const seed = 11 + (rest.pan ? (rest.pan < 0 ? 100 : 200) : 0);
    const takes = (rig.one ? [0] : [0, 1]).map((k) => new Take(at.rate, rig, k, seed));
    const apart = new Svf(at.rate), still = new Svf(at.rate); apart.set(150, 0.7); still.set(150, 0.7);
    return guitarist(at, { ...rig, one: rig.one === true }, takes, (L, R, a, m, loud) => {
      const one = takes[0].x, other = takes[1]?.x, g = 0.5 * loud;
      if (!other) for (let i = 0; i < m; i++) { L[a + i] += one[i] * g; R[a + i] += one[i] * g; }
      // (Two takes, but one floor, and that one guitarist's: two a hair apart would take each other's weight away for seconds.)
      else for (let i = 0; i < m; i++) { apart.run(one[i] - other[i]); still.run(apart.high); L[a + i] += one[i] * g; R[a + i] += (one[i] - still.high) * g; }
    });
  }, { octave: lead ? 3 : 1, level: -8, trim: TRIMS[kind] + (rest.pan && !lead ? 4 : 0), room: lead ? -10 : -32, echo: lead ? -14 : -60, duck: 0.12, cut: lead ? 180 : kind === "black" ? 110 : kind === "doom" ? 45 : 75, ...rest });
};
const TRIMS = { thall: -10, wall: -9, black: -7, doom: -11, crunch: -8, lead: -7.5 };

/**
 * A bass guitar: the string's own floor, and beside it the same string torn
 * (`grit`, 0 is clean). Fingered, or `pick`; `@pick` and `@finger` in notation.
 */
export const bass = ({ grit = 0.6, pick = grit > 0.3, ...strip } = {}) => player(({ rate, bpm }) => {
  const rig = { bright: 0.5, ring: 11, wear: 7, palm: 0.45, thud: 0.3, strings: 2, place: 0.13, shut: 0.03, across: 0 };
  const string = new String_(rate, 5), hand = new Noise(77);
  const amp = grit > 0 ? new Amp(rate, { gain: 22, tight: 140, mids: 2, top: 4200 }) : null;
  const [low, floor, coil, air] = [new Biquad(rate, "low", 240, 0.7), new Biquad(rate, "high", 28, 0.8), new Biquad(rate, "low", 3600, 1.1), new Svf(rate)];
  const [x, y] = [new Float64Array(PIECE), new Float64Array(PIECE)];
  let [left, gate, quiet, n, scrape, every, next, strokes, vel] = [0, 0, 1e9, 0, 0, 0, 0, 0, 0];
  let bend = null, tied = false, picked = pick, midi = 28, mute = 0;
  const seen = { pitch: 0, on: 0 };
  const strike = (v, up) => {
    const f = hz(midi), hard = 0.5 + 0.5 * v;
    // A fingertip is broad and lets go slowly, further from the bridge; a pick is neither.
    string.pluck({ f, vel: hard * (up ? 0.86 : 1) * (1 + 0.05 * hand.next()), palm: mute, ring: rig.ring * clamp((55 / f) ** 0.4, 0.3, 1.2), wear: rig.wear, stiff: 9e-5 * 2 ** (clamp(midi - 28, -6, 24) / 12), up,
      pick: (picked ? 0.11 : 0.2) + 0.015 * hand.next(), pickup: rig.place, coils: 0.01, slip: picked ? 6e-5 * 2 ** (1.4 - v) : 4.4e-4 * 2 ** (1 - 1.6 * v), scrape: picked ? 0.07 * v : 0.015, keeps: every ? 0.4 : 0.15 });
    string.sharp = 0.004 * v; string.glide = 0.003;
    scrape = (picked ? 0.05 : 0.012) * hard; air.set(picked ? 2300 : 900, 1);
  };
  return {
    seen,
    note(e) {
      const same = every > 0 && e.tone === "tremolo" && left > -PIECE;
      const goes = tied && string.on;
      if (goes) string.glide = Math.abs(e.midi - midi) > 2.5 ? 0.04 : 0.003;
      midi = e.midi; vel = e.vel; mute = e.mute ? rig.palm : 0; left = e.n; quiet = 0; n = 0; seen.pitch = midi; seen.on = 1;
      picked = e.tone === "pick" ? true : e.tone === "finger" ? false : pick;
      bend = e.bend ? { by: e.bend, n: e.n } : null;
      every = e.tone === "tremolo" ? ((60 / bpm) * rate) / (e.wob || 4) : 0;
      if (every) { strokes = Math.round(e.f / every); next = same ? Math.max(0, next) % every : 0; }
      else if (!goes) strike(e.vel, false);
      string.to = hz(midi); tied = !!e.slide;
    },
    run(L, R, from, to) {
      if (quiet > rate * 0.4) { seen.on = 0; return; }
      const quick = keep(0.004, rate), [open, close] = [1 / (0.0008 * rate), 1 / (rig.shut * rate)];
      for (let a = from; a < to;) {
        const m = Math.min(PIECE, to - a);
        if (every && left > 0) { if (next < m) { const k = Math.round(strokes + (n + next) / every); strike(clamp(vel * (k % (every ? Math.round(((60 / bpm) * rate) / every) : 4) ? 0.85 : 1.05) * (1 + 0.07 * hand.next()), 0.05, 1), k % 2 === 1); next += every; } next -= m; }
        const pull = bend ? 2 ** ((bend.by / 12) * smooth(clamp((n / bend.n - 0.12) / 0.7, 0, 1))) : 1;
        string.f += (string.to * pull - string.f) * (1 - Math.exp(-m / rate / string.glide));
        const f = string.f, now = f * (1 + (string.sharp || 0) * Math.exp(-string.t / rate / 0.04));
        if (Math.abs(now / string.tuned - 1) > 1e-6) { string.f = now; string.tune(); string.f = f; string.tuned = f; }
        x.fill(0);
        if (string.on) string.add(x, 0, m);
        for (let i = 0; i < m; i++) { air.run(hand.next()); x[i] += air.band * scrape; scrape *= quick; }
        pass(coil, x, 0, m);
        for (let i = 0; i < m; i++) y[i] = x[i] * 0.6;
        if (amp) amp.run(y, 0, m);
        for (let i = 0; i < m; i++) {
          gate = left > i ? Math.min(1, gate + open) : Math.max(0, gate - close);
          const under = low.run(x[i]);
          // (Beside the torn string the clean one gives only its floor; with no grit, all of itself.)
          const own = amp ? soft(under * 1.6) * 0.62 + (x[i] - under) * 0.12 : soft(x[i] * 0.9) * 0.75;
          const z = floor.run((own + (amp ? y[i] * grit * 0.36 : 0)) * gate * gate * (3 - 2 * gate));
          L[a + i] += z; R[a + i] += z;
        }
        if (gate === 0) string.on = false;
        if (left <= 0) quiet += m;
        left -= m; n += m; a += m;
      }
    },
  };
}, { octave: 1, level: -7, trim: -2, duck: 0.25, ...strip });

/**
 * Its string, and what it is plugged into: Hz of the coil's own note and of the speaker's end, dB at 420 and 2600 Hz.
 * (Fitted to one real guitar taken straight from its bridge pickup, FreePats' FSBS, CC0. Two players of Guitar-TECHS
 * had been in the fit as well: they play with the tone turned down, and made everything over the ninth fret dull.)
 */
export const CLEAN = { ring: 16.4, wear: 1.5, at: 0.19, place: 0.06, bright: 0.11, coil: 7000, scoop: -7.6, peak: 10, low: 10500, slip: 1.7 };

/** Two clean takes in a wide room: for what is far away. */
export const clean = ({ bright = 0.5, row = CLEAN, ...strip } = {}) => player(({ rate, bpm }) => {
  const seed = 31 + (strip.pan ? (strip.pan < 0 ? 100 : 200) : 0);
  const hand = new Noise(seed * 3);
  const voices = Array.from({ length: 6 }, (_, k) => ({ s: new String_(rate, seed + k), left: 0, gain: 0, pan: 0.5, bend: null }));
  const coil = [0, 1].map(() => [new Biquad(rate, "low", row.coil * (0.77 + 0.46 * bright), 1.8), new Biquad(rate, "high", 95, 0.7), new Biquad(rate, "peak", 420, 0.8, row.scoop), new Biquad(rate, "peak", 2600, 0.8, row.peak), new Biquad(rate, "low", row.low, 0.7)]);
  const lines = [new Float32Array(2048), new Float32Array(2048)], sides = [new Float64Array(PIECE), new Float64Array(PIECE)], x = new Float64Array(PIECE);
  const let_ = keep(0.09, rate);
  let [turn, at, t, last, frame] = [0, 0, 0, null, -1];
  return {
    note(e) {
      const f = hz(e.midi);
      if (last?.tied && last.gain > 0.01) { last.s.to = f; last.s.glide = 0.012; last.left = e.n; last.tied = !!e.slide; return; }
      const together = e.f === frame; frame = e.f;
      // The same note again is the same string; else the one longest unplayed.
      const v = voices.find((o) => o.gain > 0.01 && Math.abs(o.s.to / f - 1) < 0.002) ?? voices[turn++ % voices.length];
      const along = shorter(e.midi), bold = clamp(row.bright - 0.45 + 0.5 * bright + 0.45 * e.vel, 0, 1);
      v.s.pluck({ f, vel: 0.25 + 0.75 * e.vel, palm: e.mute ? 0.4 : 0, ring: row.ring * clamp((110 / f) ** 0.45, 0.25, 1.2), bright: bold, pick: clamp((row.at + 0.02 * hand.next()) * along, 0.05, 0.4), pickup: row.place * Math.sqrt(along), coils: 0, wear: row.wear, stiff: steel(e.midi), keeps: 0.15, scrape: 0.05 * e.vel, slip: row.slip * 6e-5 * 2 ** ((1 - bold) / 0.4), up: turn % 2 === 1 });
      v.s.glide = 0.003; v.s.sharp = 0.003 * e.vel; v.left = e.n; v.gain = 1; v.bend = e.bend ? { by: e.bend, n: e.n, i: 0 } : null; v.tied = !!e.slide;
      v.pan = together || strip.pan ? 0.5 : 0.5 + 0.3 * sine(turn * 0.31 + 8);
      last = v;
    },
    run(L, R, from, to) {
      for (let a = from; a < to;) {
        const m = Math.min(PIECE, to - a), [l, r] = sides;
        l.fill(0); r.fill(0);
        for (const v of voices) {
          const { s } = v;
          if (v.gain < 1e-4 || !s.on) continue;
          const pull = v.bend ? 2 ** ((v.bend.by / 12) * smooth(clamp(((v.bend.i += m) / v.bend.n - 0.2) / 0.5, 0, 1))) : 1;
          s.f += (s.to * pull - s.f) * (1 - Math.exp(-m / rate / s.glide));
          const f = s.f, now = f * (1 + s.sharp * Math.exp(-s.t / rate / 0.04));
          if (Math.abs(now / s.tuned - 1) > 1e-6) { s.f = now; s.tune(); s.f = f; s.tuned = f; }
          x.fill(0); s.add(x, 0, m);
          for (let i = 0; i < m; i++) { if (v.left-- <= 0) v.gain *= let_; l[i] += x[i] * v.gain * (1 - v.pan); r[i] += x[i] * v.gain * v.pan; }
        }
        for (let k = 0; k < 2; k++) for (const q of coil[k]) pass(q, sides[k], 0, m);
        for (let i = 0; i < m; i++, t++) {
          // A chorus: each side a little late, and never as late as the other.
          for (let k = 0; k < 2; k++) {
            const line = lines[k];
            line[at] = sides[k][i] * 0.8 + sides[1 - k][i] * 0.25;
            const w = 380 + 45 * sine((t / rate) * 0.43 + 0.25 * k), j = w | 0, p = w - j;
            const u = line[(at - j + 2048) & 2047], y = (line[at] + (u + (line[(at - j + 2047) & 2047] - u) * p) * 0.55) * 0.9;
            if (k) R[a + i] += y; else L[a + i] += y;
          }
          at = (at + 1) & 2047;
        }
        a += m;
      }
    },
  };
}, { octave: 4, level: -5, trim: 3.5, room: -5, echo: -9, loose: 0.006, cut: 160, ...strip });
