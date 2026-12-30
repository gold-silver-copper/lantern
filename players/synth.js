// Synthesisers that never pretended to be anything else: bells, saws, pads and
// leads, an acid bass, rave stabs, sirens, a drone, a plucked line, and what
// rises into a drop.

import { HOLE, KNOBS, Noise, Poly, Svf, asks, bent, blep, chosen, clamp, held, hz, keep, leans, on, player, saw, sine, soft, square } from "./dsp.js";

const place = (e, wide) => {
  const x = Math.sin(e.midi * 12.9898) * wide;
  return [Math.min(1, 1 - x), Math.min(1, 1 + x)];
};

/** How many times as much of its top a stroke has for the edge it is asked for. */
const edge = ({ how }, x) => 2 ** (1.5 * leans(how?.bright, x));

/** Bells by two sines on each other: `glass`, `dark`, `cow`. */
const BELLS = {
  glass: { ratio: 3.51, index: 0.42, dies: 0.22, ring: 1.3, second: 2.0, amount: 0.25 },
  dark: { ratio: 1.41, index: 0.34, dies: 0.4, ring: 1.7, second: 2.76, amount: 0.3 },
  cow: { ratio: 1.504, index: 0.5, dies: 0.03, ring: 0.42, second: 1.504, amount: 0.9 },
};
export const bell = (kind = "glass", { wide = 0.55, ...strip } = {}) => player(({ rate }) => {
  const b = chosen(BELLS, kind, "bell");
  return new Poly((e) => {
    const f = hz(e.midi);
    const [l, r] = place(e, wide);
    const ring = b.ring * clamp((440 / f) ** 0.35, 0.5, 1.6);
    const [die, fall, quick] = [keep(ring, rate), keep(b.dies, rate), keep(ring * 0.3, rate)];
    const out = keep(0.12, rate);
    const hard = edge(e, 0);
    let [p, m, s, amp, index, over, n] = [0, 0, 0, e.vel ** 1.3 * 0.42, b.index * (0.4 + 0.8 * e.vel * e.heat) * hard, b.amount * hard, 0];
    return { run(L, R, from, to) {
      for (let i = from; i < to; i++, n++) {
        m += (f * b.ratio) / rate; p += f / rate; s += (f * b.second) / rate;
        if (p > 64) p -= 64;
        const x = (sine(p + 8 + index * sine(m)) + over * sine(s)) * amp * Math.min(1, n / 60);
        index *= fall; amp *= n > e.n + 0.25 * rate ? out : die; over *= quick;
        L[i] += x * l; R[i] += x * r;
      }
      return amp > 2e-5;
    } };
  });
}, { octave: 4, level: -5, trim: { dark: -1, cow: 3 }[kind] ?? 0, room: -14, echo: -20, loose: 0.004, ...strip }, KNOBS.struck);

/** Saws or squares side by side, each a little off: pads and leads. */
const saws = ({ rate }, { voices, detune, open, attack, release, drive = 0, shape = "saw", vibrato = 0, fall = 0 }) => new Poly((e) => {
  const f = hz(e.midi), wave = shape === "square" ? (p, step) => square(p, step) * 0.7 : saw;
  const many = Array.from({ length: voices }, (_, k) => (voices === 1 ? 0 : (2 * k) / (voices - 1) - 1));
  const ph = Float64Array.from(many, (_, k) => (k * 0.618 + e.midi * 0.13) % 1), st = Float64Array.from(many, (x) => (f * (1 + x * detune)) / rate);
  const gl = Float64Array.from(many, (x) => Math.sqrt(0.5 * (1 - x))), gr = Float64Array.from(many, (x) => Math.sqrt(0.5 * (1 + x)));
  const lf = new Svf(rate), rf = new Svf(rate), gain = (e.vel * 0.5) / Math.sqrt(voices);
  const { how = {} } = e;
  let moved = 1, loud = 1;
  return held(e, { rise: 1 - keep(attack, rate), end: 1 - keep(release, rate) }, (swell, L, R, from, to) => {
    for (let i = from; i < to; i++) {
      const { n } = swell, amp = swell.next();
      if (!(n & 31)) {
        const lit = fall ? 0.25 + 0.75 * Math.exp(-n / rate / fall) : 1;
        const x = n / e.n, rock = asks(how.rock, x);
      const c = clamp(open * lit * (0.4 + 0.8 * e.heat) * (0.6 + f / 900) * 2 ** (1.5 * asks(how.bright, x)), 120, 16000);
      loud = 2 ** (1.5 * asks(how.force, x));
        lf.set(c, 0.8); rf.set(c, 0.8);
        moved = (1 + (vibrato * (1 + rock) + 0.006 * Math.max(0, rock)) * sine((n / rate) * 5.6) * clamp(n / rate / 0.3 - 0.5, 0, 1)) * bent(e.bend, n / e.n, 0.4, 0.5);
      }
      let l = 0, r = 0;
      for (let k = 0; k < voices; k++) {
        const step = st[k] * moved, x = wave((ph[k] = on(ph[k], step)), step);
        l += x * gl[k]; r += x * gr[k];
      }
      l = lf.run(l * gain); r = rf.run(r * gain);
      if (drive) { l = soft(l * drive) / Math.sqrt(drive); r = soft(r * drive) / Math.sqrt(drive); }
      L[i] += l * amp * loud; R[i] += r * amp * loud;
    }
  });
}, 16);
export const pad = ({ open = 1300, detune = 0.006, attack = 0.5, release = 0.7, ...strip } = {}) => player(
  (at) => saws(at, { voices: 4, detune, open, attack, release }),
  { octave: 3, level: -10, trim: 2.5, room: -12, duck: 0.35, cut: 140, ...strip }, KNOBS.held);
export const lead = ({ open = 4200, shape = "saw", voices = 5, detune = 0.008, drive = 0, fall = 0, ...strip } = {}) => player(
  (at) => saws(at, { voices, detune, open, attack: 0.004, release: 0.09, drive, shape, vibrato: 0.004, fall }),
  { octave: 4, level: -6, trim: shape === "square" ? -3 : -1.5, room: -15, echo: -17, duck: 0.25, cut: 160, ...strip }, KNOBS.held);

/** A plucked string: a burst of noise going round a delay as long as its note. */
export const pluck = ({ bright = 0.6, ring = 2.2, ...strip } = {}) => player(({ rate }) => new Poly((e) => {
  const f = hz(e.midi);
  const [l, r] = place(e, 0.55);
  // (The loop's filter is half a sample late, and the reading between two the rest.)
  const long = rate / f - 0.5;
  const line = new Float32Array(Math.max(2, Math.floor(long)) + 2);
  const n = new Noise(Math.round(e.midi * 31 + e.f % 97));
  // (Struck with more edge, more of the top of the burst gets into it.)
  const lets = Math.min(1, (0.25 + 0.7 * bright * e.vel) * edge(e, 0));
  let dull = 0;
  for (let i = 0; i < line.length; i++) { dull += (n.next() - dull) * lets; line[i] = dull; }
  const whole = Math.floor(long), part = long - whole;
  const lose = 10 ** (-3 / (f * ring * clamp((330 / f) ** 0.5, 0.4, 2)));
  let [at, last, i0, amp, lowCut] = [0, 0, 0, e.vel * 0.7, 0];
  const out = keep(0.06, rate);
  return { run(L, R, from, to) {
    const size = line.length;
    for (let i = from; i < to; i++, i0++) {
      const a = line[(at - whole + size) % size], b = line[(at - whole - 1 + size) % size];
      const x = a + (b - a) * part;
      line[at] = (x + last) * 0.5 * lose; last = x;
      if (++at === size) at = 0;
      lowCut += (x - lowCut) * 0.004;
      if (i0 > e.n) amp *= out;
      const y = (x - lowCut) * amp;
      L[i] += y * l; R[i] += y * r;
    }
    return amp > 1e-4 && i0 < ring * 3 * rate;
  } };
}), { octave: 3, level: -5, trim: 11, room: -16, echo: -22, loose: 0.005, ...strip }, KNOBS.struck);

/** Four poles in a ladder that feed back through a soft clip: at full resonance it sings by itself. */
export class Ladder {
  constructor(rate) { this.rate = rate; this.a = this.b = this.c = this.d = 0; this.set(1000, 0); }
  set(f, res) { this.g = 1 - Math.exp((-2 * Math.PI * clamp(f, 10, this.rate * 0.42)) / this.rate); this.res = res; this.up = 1 + res * 0.5; }
  run(x) {
    const { g } = this;
    // (The last pole as it will be, not as it was: or the top of its range goes out of tune.)
    const y = soft((x - this.res * (this.d + g * (this.c - this.d) * 0.6)) * this.up * 0.8) * 1.25;
    this.a += g * (y - this.a); this.b += g * (this.a - this.b); this.c += g * (this.b - this.c); this.d += g * (this.c - this.d);
    return this.d;
  }
}

/** Two sides late by a little that never stays the same, three times over: an ensemble. */
export class Ensemble {
  constructor(rate, deep = 1) {
    this.line = new Float32Array(4096); this.at = 0; this.t = 0; this.rate = rate; this.deep = deep;
    this.late = new Float64Array(3).fill(520); this.step = new Float64Array(3);
  }
  /** One sound in, added to both sides. */
  run(x, L, R, i, much = 1) {
    const { line, at, late, step } = this;
    line[at] = x;
    // (Where each will be 16 samples on; between, a straight line.)
    if (!(this.t & 15)) {
      const s = (this.t + 16) / this.rate;
      for (let k = 0; k < 3; k++) step[k] = (520 + this.deep * (150 * sine(s * 0.61 + k / 3) + 22 * sine(s * 5.7 + k / 3)) - late[k]) / 16;
    }
    this.t++;
    let l = 0, r = 0;
    for (let k = 0; k < 3; k++) {
      const m = (late[k] += step[k]), w = m | 0;
      const a = line[(at - w + 4096) & 4095], b = line[(at - w + 4095) & 4095], y = a + (b - a) * (m - w);
      if (k === 0) l += y; else if (k === 1) r += y; else { l += y * 0.5; r += y * 0.5; }
    }
    this.at = (at + 1) & 4095;
    L[i] += (x * 0.45 + l * 0.7) * much; R[i] += (x * 0.45 + r * 0.7) * much;
  }
}

/** Places in a wave's table. */
const WAVE = 4096, SHAPES = {};
/** A saw and a square as the sines they are made of, more of them from table to table: three tables an octave. */
function shaped(odd) {
  const all = [], sum = new Float64Array(WAVE + 1);
  for (let k = 0, h = 1; k < 32; k++) {
    for (; h <= 2 ** (k / 3); h++) if (!odd || h & 1) for (let i = 0, by = odd ? 4 / Math.PI / h : -2 / Math.PI / h; i <= WAVE; i++) sum[i] += by * sine(((i * h) % WAVE) / WAVE);
    all.push(Float32Array.from(sum));
  }
  return all;
}
/** The table for a phase that moves by `step`: what of it folds back at half the rate lies where nobody hears it (over 20 of 48 kHz). */
function table(shape, step) {
  const all = (SHAPES[shape] ??= shaped(shape === "square"));
  return all[clamp(Math.floor(3 * Math.log2(0.583 / step)), 0, all.length - 1)];
}
const reads = (wave, phase) => { const x = phase * WAVE, i = x | 0; return wave[i] + (wave[i + 1] - wave[i]) * (x - i); };

/** A soft clip, x / sqrt(1 + x * x), as the mean of the curve along each step: little of what it tears folds back (Parker, Zavalishin and Le Bivic 2016). */
class Drive {
  was = 0; root = 1;
  run(x) {
    const root = Math.sqrt(1 + x * x), y = (x + this.was) / (root + this.root);
    this.was = x; this.root = root;
    return y;
  }
}

/** Two samples in, one out, flat to 20 kHz and 60 dB down from 28 on: every other tap of a half-band under a Kaiser window, one side of it. */
const HALF = (() => {
  const bessel = (x) => { let [sum, term] = [1, 1]; for (let k = 1; k < 25; k++) sum += term *= (x / 2 / k) ** 2; return sum; };
  const taps = Array.from({ length: 12 }, (_, i) => { const d = 2 * i + 1; return ((i & 1 ? -1 : 1) / Math.PI / d) * bessel(5.65 * Math.sqrt(1 - (d / 24) ** 2)); });
  const all = 4 * taps.reduce((a, x) => a + x, 0);
  return Float64Array.from(taps, (x) => x / all);
})();
class Halved {
  z = new Float64Array(64); at = 0;
  run(a, b) {
    const { z } = this, i = this.at;
    z[i] = a; z[i + 1] = b;
    this.at = (i + 2) & 63;
    const mid = i - 22;
    let y = 0.5 * z[mid & 63];
    for (let k = 0, d = 1; k < 12; k++, d += 2) y += HALF[k] * (z[(mid - d) & 63] + z[(mid + d) & 63]);
    return y;
  }
}

/**
 * The silver box's filter: four poles in a ladder of diodes, each leaning on the next, so that it sings at 17
 * times round and not at 4 (Zavalishin, The Art of VA Filter Design, 5.10). What feeds back is
 * without its bottom (150 Hz: Schmidt's Open303), which is why the bass stays as the resonance rises.
 * Solved without a delay in the loop; what goes in bends as tanh does, by how it stood a sample ago (Voipio 2012).
 */
export class Diode {
  constructor(rate) {
    this.rate = rate; this.low = Math.tan((Math.PI * 150) / rate); this.a = 1 / (1 + this.low);
    this.z1 = this.z2 = this.z3 = this.z4 = this.zh = 0; this.bends = 1;
    this.set(500, 0);
  }
  /** Its peak at `f` Hz, and how far its knob is turned (0 to 1: nearly singing). */
  set(f, knob) {
    f = clamp(f, 60, this.rate * 0.18);
    // (Poles lie sqrt 2 over the peak. What the loop has lost of its bottom pushes that up, and is taken off again.)
    const g = Math.SQRT2 * Math.tan((Math.PI * f * Math.exp(-0.75 * Math.atan(150 / f))) / this.rate), h = (0.5 * g) / (1 + g);
    this.q = 1 / (1 + g); this.h = h;
    this.d3 = 1 / (1 - h * h); this.c3 = h * this.d3;
    this.d2 = 1 / (1 - h * this.c3); this.c2 = h * this.d2;
    this.d1 = 1 / (1 - 2 * h * this.c2); this.c1 = 2 * h * this.d1;
    this.all = h * this.c3 * this.c2 * this.c1;
    const k = (15.5 * (1 - Math.exp(-3 * knob))) / (1 - Math.exp(-3));
    this.k = k * this.a; this.up = 1 + 0.6 * k;
  }
  run(x) {
    const { q, h, c1, c2, c3, k, zh, bends } = this;
    const s1 = this.z1 * q, s2 = this.z2 * q, s3 = this.z3 * q, s4 = this.z4 * q;
    const t3 = (h * s4 + s3) * this.d3, t2 = (h * t3 + s2) * this.d2, t1 = (2 * h * t2 + s1) * this.d1;
    const by = this.all * bends, end = (by * (x + k * zh) + h * (c3 * (c2 * t1 + t2) + t3) + s4) / (1 + k * by);
    const u = x - k * (end - zh), y1 = c1 * bends * u + t1, y2 = c2 * y1 + t2, y3 = c3 * y2 + t3, y4 = h * y3 + s4, s = u * u;
    this.z1 = 2 * y1 - this.z1; this.z2 = 2 * y2 - this.z2; this.z3 = 2 * y3 - this.z3; this.z4 = 2 * y4 - this.z4;
    this.zh = zh + 2 * this.a * this.low * (y4 - zh);
    this.bends = ((s + 105) * s + 945) / ((15 * s + 420) * s + 945);
    return y4 * this.up;
  }
}

/**
 * The silver box: one saw or square, a ladder that an envelope opens, notes that
 * slide (`~`) and notes that are leant on (`!`). Those die sooner, and charge a condenser that
 * opens the filter too, late and round: leant on again before it has run empty, it goes higher
 * (through 147k and out of 100k, 1 uF: Whittle on the TB-303; how far that opens it is ours).
 */
export const acid = ({ wave = "saw", open = 320, res = 0.82, env = 0.7, decay = 0.28, drive = 2.6, ...strip } = {}) => player(({ rate }) => {
  const over = 2 * rate, ladder = new Diode(over), torn = new Drive(), half = new Halved(), floor = new Svf(rate, 38), sign = wave === "square" ? 0.48 : -0.8;
  let [p, f, to, left, amp, e, leant, tied, vel, t, fall, long, how, push] = [0, 50, 50, 0, 0, 0, false, false, 0, 0, 0, 1, {}, drive];
  // What the condenser holds, and how far (octaves) the filter is open.
  let [holds, lift, waves] = [0, 0, null];
  const slide = keep(0.045, rate), often = rate / 8, fills = 1 - keep(0.147, often), empties = keep(0.1, often), comes = 1 - keep(0.0015, often);
  const seen = { pitch: 0, mouth: 0 };
  return {
    seen,
    note(x) {
      to = hz(x.midi); leant = !!x.hard;
      if (!tied || left < -HOLE * rate) { f = to; e = 1; fall = keep(leant ? Math.min(decay, 0.2) : decay, rate); }
      [left, long, vel, tied, t, how] = [x.n, x.n, x.vel, !!x.slide, 0, x.how ?? {}];
      seen.pitch = x.midi;
    },
    run(L, R, from, end) {
      if (left <= 0 && amp < 1e-5) { seen.mouth = 0; holds *= empties ** ((end - from) / 8); return; }
      for (let i = from; i < end; i++, t++) {
        f = to + (f - to) * slide;
        e *= fall;
        const step = f / over;
        if (!(t & 7)) {
          const x = t / long;
          if (leant && e > holds) holds += (e - holds) * fills;
          holds *= empties;
          lift += (env * 2.9 * e + 6 * holds - lift) * comes;
          ladder.set(open * 2 ** (2 * asks(how.open, x) + lift), res);
          waves = table(wave, step); push = drive * 2 ** (1.3 * asks(how.grit, x)); seen.mouth = Math.min(1, lift / 3.6);
        }
        const want = left-- > 0 ? 0.6 + 0.4 * vel + (leant ? 0.2 + 0.4 * holds : 0) : 0;
        amp += (want - amp) * (want > amp ? 0.02 : 0.006);
        const by = push * amp;
        p = on(p, step);
        const a = torn.run(ladder.run(reads(waves, p) * sign) * by);
        p = on(p, step);
        floor.run(half.run(a, torn.run(ladder.run(reads(waves, p) * sign) * by)));
        const y = floor.high * 0.8;
        L[i] += y; R[i] += y;
      }
    },
  };
}, { octave: 2, level: -5, trim: -9.5, echo: -18, duck: 0.35, ...strip }, KNOBS.line);

/** How far each of the seven stands off, and how loud the outer ones are, as the first of its kind had them. */
const OFF = [0, -0.11002313, -0.06288439, -0.01952356, 0.01991221, 0.06216538, 0.10745242];
/** Seven saws: the middle one, and three on either side of it, spread to both ears; a high-pass goes with the note. */
export const supersaw = ({ detune = 0.35, mix = 0.7, open = 9000, attack = 0.004, release = 0.16, env = 0, decay = 0.4, ...strip } = {}) => player(({ rate }) => {
  const spread = 0.02 + 0.98 * detune ** 2 * 1.4;
  const outer = -0.73764 * mix * mix + 1.2841 * mix + 0.044372, inner = -0.55366 * mix + 0.99785;
  return new Poly((e) => {
    const f = hz(e.midi), n0 = new Noise((e.f % 9973) + Math.round(e.midi * 7)), gain = e.vel * 0.3;
    const ph = Float64Array.from({ length: 7 }, () => 0.5 + 0.5 * n0.next()), st = Float64Array.from(OFF, (o) => (f * (1 + o * spread)) / rate);
    const lo = new Svf(rate), ro = new Svf(rate), hl = new Svf(rate, f * 0.92), hr = new Svf(rate, f * 0.92);
    let loud = 1, rocks = 1;
    return held(e, { rise: 1 - keep(attack, rate), end: 1 - keep(release, rate) }, (swell, L, R, from, to) => {
      const { how = {} } = e;
      for (let i = from; i < to; i++) {
        const { n } = swell, amp = swell.next();
        if (!(n & 31)) {
          const x = n / e.n, c = Math.min(16000, 2 ** (1.5 * asks(how.bright, x)) * open * (0.35 + 0.75 * e.heat) * (env ? 1 - env + env * Math.exp(-n / rate / decay) : 1));
          lo.set(c, 0.8); ro.set(c, 0.8);
          loud = 2 ** (1.5 * asks(how.force, x)); rocks = 1 + 0.006 * Math.max(0, asks(how.rock, x)) * sine((n / rate) * 5.6);
        }
        const moved = bent(e.bend, n / e.n, 0.3, 0.6) * rocks;
        let l = 0, r = 0;
        for (let k = 0; k < 7; k++) {
          const step = st[k] * moved, x = saw((ph[k] = on(ph[k], step)), step) * (k ? outer : inner);
          if (k === 0) { l += x * 0.7; r += x * 0.7; } else if (k & 1) { l += x; r += x * 0.25; } else { r += x; l += x * 0.25; }
        }
        hl.run(lo.run(l * gain)); hr.run(ro.run(r * gain));
        L[i] += hl.high * amp * loud; R[i] += hr.high * amp * loud;
      }
    });
  }, 12);
}, { octave: 4, level: -6, trim: 0.7, room: -14, echo: -18, duck: 0.4, cut: 150, ...strip }, KNOBS.held);

const HAZES = {
  // Two saws and a square under them, through a slow filter and an ensemble.
  warm: { saw: 1, square: 0.35, sub: 0.3, noise: 0, open: 1100, res: 0.9, move: 0.5 },
  // Breath and a few high partials.
  air: { saw: 0.35, square: 0, sub: 0, noise: 0.55, open: 4200, res: 0.7, move: 0.3 },
  // A cellar.
  dark: { saw: 1, square: 0.6, sub: 0.7, noise: 0.05, open: 380, res: 1.2, move: 0.8 },
  // Strings out of a machine of 1974.
  strings: { saw: 1, square: 0, sub: 0, noise: 0.02, open: 3600, res: 0.6, move: 0.1, high: 240 },
  // Glass that is bowed.
  glass: { saw: 0, square: 0, sub: 0.2, noise: 0.06, open: 6000, res: 0.7, move: 0.4, sines: 1 },
};
/** A pad that breathes: `warm`, `air`, `dark`, `strings`, `glass`. */
export const haze = (kind = "warm", { attack = 0.6, release = 1.1, open = 1, ...strip } = {}) => player(({ rate }) => {
  const w = chosen(HAZES, kind, "haze");
  const wide = new Ensemble(rate), all = new Float32Array(128), top = new Svf(rate, w.high ?? 60);
  const voices = new Poly((e) => {
    const f = hz(e.midi), breath = new Noise(Math.round(e.midi * 13) + 1), lid = new Svf(rate), band = new Svf(rate, f * 2.01, 6), k0 = (e.midi * 0.37) % 1;
    const { how = {} } = e;
    let p = k0, q = (k0 + 0.4) % 1, s = 0, u = 0.2, a = 0, b = 0, c = 0, d = 0, loud = 0, m2 = 0, m3 = 0, m5 = 0;
    return held(e, { rise: 1 - keep(attack, rate), end: 1 - keep(release, rate) }, (swell, L, R, from, to) => {
      for (let i = from; i < to; i++) {
        const { n } = swell, amp = swell.next();
        // (All that moves slowly is looked at now and then.)
        if (!(n & 31)) {
          const t = n / rate, x = n / e.n, way = 1 + 0.006 * Math.max(0, leans(how.rock, x)) * sine(t * 5.6);
          lid.set(clamp(w.open * open * (0.4 + 0.9 * e.heat) * (0.7 + f / 700) * 2 ** (w.move * sine(t * 0.13 + k0)) * 2 ** (1.5 * leans(how.bright, x)), 80, 15000), w.res);
          loud = e.vel * 0.4 * 2 ** (0.8 * leans(how.force, x));
          a = ((f * 0.9972 * (1 + 0.0009 * sine(t * 0.7 + k0))) / rate) * way; b = ((f * 1.0031) / rate) * way; c = ((f * 0.5) / rate) * way; d = ((f * 1.0006) / rate) * way;
          if (w.sines) { m2 = 0.1 * sine(t * 0.9); m3 = 0.16 * (0.6 + 0.4 * sine(t * 0.37)); m5 = 0.08 * (0.5 + 0.5 * sine(t * 0.51)); }
        }
        let x = 0;
        if (w.saw) { p = on(p, a); q = on(q, b); x = w.saw * (2 * (p + q) - 2 - blep(p, a) - blep(q, b)) * 0.4; }
        if (w.square || w.sub) {
          s = on(s, c);
          if (w.square) x += w.square * square(s, c) * 0.3;
          if (w.sub) x += w.sub * sine(s) * 0.6;
        }
        if (w.sines) { u = on(u, d); x += w.sines * (sine(u) + 0.35 * sine(u * 2 + m2 + 1) + m3 * sine(u * 3) + m5 * sine(u * 5)) * 0.6; }
        if (w.noise) { band.run(breath.next()); x += w.noise * band.band * 1.6; }
        L[i] += lid.run(x) * amp * loud;
      }
    });
  }, 16);
  const none = new Float32Array(128);
  let quiet = 1e9;
  return {
    note(e) {
      // (Its chorus turns by the song's clock, wherever the song was begun.)
      if (!voices.voices.length && quiet > 8192) wide.t = e.f;
      voices.note(e); quiet = 0;
    },
    run(L, R, from, to) {
      if (!voices.voices.length && (quiet += to - from) > 8192) return;
      all.fill(0, from, to);
      voices.run(all, none, from, to);
      for (let i = from; i < to; i++) { top.run(all[i]); wide.run(top.high, L, R, i); }
    },
  };
}, { octave: 3, level: -10, trim: { warm: 7, air: 9, dark: 5, strings: 9, glass: 4.5 }[kind], room: -10, duck: 0.3, cut: 130, ...strip }, KNOBS.held);

const STABS = {
  // A minor chord out of a sampler, played with one finger.
  rave: { partials: [0, 3, 7, 12], open: 3200, env: 0.75, decay: 0.22, square: 0.3, drive: 1.6 },
  hoover: { partials: [0, 0, 12, -12], open: 5200, env: 0.2, decay: 0.7, square: 0.9, drive: 2.2, bend: 5, wobble: 0.012 },
  organ: { partials: [0, 12, 19, 24], open: 2400, env: 0.5, decay: 0.12, sines: true, drive: 1.3 },
  brass: { partials: [0, 0.08, 12, 7], open: 2600, env: -0.6, decay: 0.09, square: 0, drive: 1.8 },
};
/** One key, a whole chord: `rave`, `hoover`, `organ`, `brass`. */
export const stab = (kind = "rave", { release = 0.12, ...strip } = {}) => player(({ rate }) => {
  const w = chosen(STABS, kind, "stab"), ups = w.partials.map((x) => 2 ** (x / 12)), m = ups.length;
  return new Poly((e) => {
    const base = hz(e.midi), lids = [new Svf(rate), new Svf(rate)], ph = Float64Array.from({ length: 2 * m }, (_, i) => (i * 0.37) % 1), { how = {} } = e;
    let loud = 1, rocks = 1;
    return held(e, { rise: 0.03, end: 1 - keep(release, rate) }, (swell, L, R, from, to) => {
      for (let i = from; i < to; i++) {
        const { n } = swell, amp = swell.next(), t = n / rate;
        if (!(n & 15)) {
          const x = Math.exp(-t / w.decay), at = n / e.n, c = clamp(w.open * (0.4 + 0.8 * e.heat) * (w.env >= 0 ? 1 - w.env + w.env * x : 1 + w.env * x) * 2 ** (1.5 * leans(how.bright, at)), 90, 15000);
          lids[0].set(c, 1.5); lids[1].set(c * 1.04, 1.5);
          loud = 2 ** (0.8 * leans(how.force, at)); rocks = 1 + 0.006 * Math.max(0, leans(how.rock, at)) * sine(t * 5.6);
        }
        const moved = (w.bend ? 2 ** ((-w.bend / 12) * Math.exp(-t / 0.05)) : 1) * (1 + (w.wobble ?? 0) * sine(t * 6.1)) * bent(e.bend, n / e.n) * rocks;
        let l = 0, r = 0;
        for (let j = 0; j < 2 * m; j++) {
          const right = j & 1, step = (base * moved * ups[j >> 1] * (1 + (right ? 0.0035 : -0.0035))) / rate, p = (ph[j] = on(ph[j], step));
          const x = (w.sines ? sine(p) + 0.3 * sine(p * 2) : saw(p, step)) + (w.square ? w.square * square(p, step) * 0.6 : 0);
          if (right) r += x; else l += x;
        }
        const g = ((amp * e.vel) / m) * loud;
        L[i] += soft(lids[0].run(l * 0.5) * w.drive) * g * 1.4; R[i] += soft(lids[1].run(r * 0.5) * w.drive) * g * 1.4;
      }
    });
  }, 10);
}, { octave: 4, level: -7, trim: { rave: -1, hoover: -0.5, organ: -2.5, brass: -2.7 }[kind], room: -13, echo: -15, duck: 0.35, cut: 150, ...strip }, KNOBS.held);

/** How far off its note a siren is (octaves), so many seconds in and so far through. */
const SIRENS = {
  dub: (t, x) => (((t * 5.2) % 1) - 0.5) * (0.4 + 0.9 * x),
  air: (t, x) => -1.6 + 1.6 * Math.min(1, t / 1.8) - Math.max(0, x - 0.7) * 3,
  rave: (t) => 0.5 * sine(t * 3.1),
};
/** Somebody at the sound desk leans on a button: `dub`, `air`, `rave`. */
export const siren = (kind = "dub", strip = {}) => player(({ rate }) => {
  const goes = chosen(SIRENS, kind, "siren");
  return new Poly((e) => {
    const f = hz(e.midi), top = kind === "air" ? 2400 : 3800, lid = new Svf(rate, top, 1.4), { how = {} } = e;
    let p = 0, loud = 1, wide = 1;
    return held(e, { rise: 0.004, end: 1 - keep(0.08, rate), top: e.vel }, (swell, L, R, from, to) => {
      for (let i = from; i < to; i++) {
        const { n } = swell, amp = swell.next();
        if (!(n & 31)) {
          const x = n / e.n;
          lid.set(top * 2 ** (1.5 * leans(how.bright, x)), 1.4); loud = 2 ** (0.8 * leans(how.force, x)); wide = 2 ** leans(how.rock, x);
        }
        const step = (f * 2 ** (goes(n / rate, n / e.n) * wide)) / rate;
        p = on(p, step);
        const y = lid.run(square(p, step) * 0.45) * amp * 0.5 * loud;
        L[i] += y; R[i] += y;
      }
    });
  }, 2);
}, { octave: 5, level: -12, trim: -2, room: -12, echo: -8, cut: 200, ...strip }, KNOBS.held);

/** A ground tone that is never the same twice: beating saws, a resonance that wanders over their overtones. */
export const drone = ({ open = 500, ...strip } = {}) => player(({ rate }) => new Poly((e) => {
  const f = hz(e.midi), ladders = [new Ladder(rate), new Ladder(rate)], ph = Float64Array.from([0, 0.3, 0.6, 0.9, 0.2, 0.5]);
  const tune = [0.5, 1, 1.0021, 0.9984, 1.4983, 2.0007].map((k) => (f * k) / rate), { how = {} } = e;
  let loud = 1;
  return held(e, { rise: 1 - keep(1.4, rate), end: 1 - keep(1.8, rate), top: e.vel }, (swell, L, R, from, to) => {
    for (let i = from; i < to; i++) {
      const { n } = swell, amp = swell.next(), t = n / rate;
      if (!(n & 63)) {
        // (What rocks here is the resonance, up and down over the overtones.)
        const x = n / e.n, wide = 2 ** leans(how.rock, x), lit = 2 ** (1.5 * leans(how.bright, x));
        for (let k = 0; k < 2; k++) ladders[k].set(open * (0.5 + e.heat) * 2 ** ((1.1 * sine(t * 0.047 + 0.3 * k) + 0.5 * sine(t * 0.113)) * wide) * lit, 2.4);
        loud = 2 ** (0.8 * leans(how.force, x));
      }
      let l = 0, r = 0;
      for (let k = 0; k < 6; k++) {
        const x = saw((ph[k] = on(ph[k], tune[k])), tune[k]);
        if (k & 1) l += x; else r += x;
        if (k < 2) { l += x * 0.4; r += x * 0.4; }
      }
      L[i] += ladders[0].run(l * 0.35) * amp * loud; R[i] += ladders[1].run(r * 0.35) * amp * loud;
    }
  });
}, 4), { octave: 2, level: -12, trim: 7, room: -10, cut: 40, ...strip }, KNOBS.held);

/** What rises into a drop and what falls out of it: its frames, and what adds each of them. */
const SWEEPS = {
  rise(e, rate) {
    const n = new Noise(e.f + 7), f = new Svf(rate), g = new Svf(rate);
    let turns = 0;
    return [e.n, (i, L, R, k) => {
      const x = i / e.n;
      if (!(i & 31)) { const lit = edge(e, x); f.set(300 * 30 ** x * lit, 2.2); g.set(420 * 30 ** x * lit, 2.2); }
      turns += (110 * 8 ** x) / rate;
      const v = n.next(), tone = 0.1 * sine(turns) * x, a = x * x * 0.34 * e.vel * Math.min(1, (1 - x) * 60);
      f.run(v); g.run(-v);
      L[k] += (f.band + tone) * a; R[k] += (g.band + tone) * a;
    }];
  },
  fall(e, rate) {
    const n = new Noise(e.f + 11), f = new Svf(rate);
    return [4 * rate, (i, L, R, k) => {
      const t = i / rate, a = 0.3 * e.vel * Math.exp(-t / 0.9) * Math.min(1, (4 - t) * 50);
      if (!(i & 31)) f.set((250 + 7000 * Math.exp(-t / 0.7)) * edge(e, i / e.n), 0.9);
      f.run(n.next());
      L[k] += f.band * a; R[k] += f.low * a * 0.8;
    }];
  },
  boom(e, rate) {
    const torn = 1.7 * edge(e, 0);
    let turns = 0;
    return [3 * rate, (i, L, R, k) => {
      const t = i / rate;
      turns += (31 + 60 * Math.exp(-t / 0.09)) / rate;
      const x = soft(sine(turns) * torn) * 0.55 * e.vel * Math.exp(-t / 0.6) * Math.min(1, t * 400) * Math.min(1, (3 - t) * 50);
      L[k] += x; R[k] += x;
    }];
  },
};
/** Strokes that sweep: `rise`, `fall`, `boom`. */
export const sweeps = (strip = {}) => player(({ rate }) => new Poly((e) => {
  const [frames, each] = chosen(SWEEPS, e.hit, "sweep")(e, rate);
  let i = 0;
  return { run(L, R, from, to) { for (let k = from; k < to && i < frames; k++, i++) each(i, L, R, k); return i < frames; } };
}), { level: -8, room: -14, rings: true, ...strip }, KNOBS.struck);
