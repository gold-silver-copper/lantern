// Synthesisers that never pretended to be anything else: bells, saws, pads and
// leads, an acid bass, rave stabs, sirens, a drone, a plucked line, and what
// rises into a drop.

import { HOLE, KNOBS, Noise, Poly, Svf, asks, bent, chosen, clamp, glides, held, hz, keep, leans, on, player, saw, sine, soft, square } from "./dsp.js";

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

/** How far off its note an oscillator may stand (cents). */
const STRAYS = 4;
/** What is analogue is never quite in tune, nor twice alike: each oscillator stands a little off, and wanders about that within some 8 s. (How far is ours: nobody was found who measured it.) */
class Strays {
  constructor(many, noise, rate) {
    this.noise = noise; this.stays = 1 - 32 / (8 * rate); this.kicks = Math.sqrt((6 * 32) / (8 * rate));
    this.fixed = Float64Array.from({ length: many }, () => 2 * noise.next()); this.wanders = new Float64Array(many); this.times = new Float64Array(many).fill(1);
  }
  /** 32 samples on: `times`, how many times as high each is. */
  move() {
    const { fixed, wanders, times } = this;
    for (let k = 0; k < times.length; k++) {
      wanders[k] = wanders[k] * this.stays + this.noise.next() * this.kicks;
      times[k] = 1 + clamp(fixed[k] + wanders[k], -STRAYS, STRAYS) * 5.776e-4;
    }
  }
}
/** The chances of one note, its own wherever a song is begun; and where so many oscillators of it are in their turn. (Two would drown each other for seconds if they set out against each other.) */
const chances = (e) => { const noise = new Noise(((e.began ?? e.f) % 99991) * 128 + Math.round(e.midi)); noise.next(); noise.next(); return noise; };
const turns = (many, noise) => Float64Array.from({ length: many }, () => (0.5 + 0.5 * noise.next()) * (many < 3 ? 0.3 : 1));
/** How a filter goes that is struck with its note, `t` s in: from shut, open within `soon`, and back to where it stands within `long`. */
const blooms = (t, soon, long) => Math.exp(-t / long) - 1.5 * Math.exp(-t / soon);

/**
 * Four poles in a ladder, solved without a delay in the loop (Zavalishin, The Art of VA Filter Design, 5 and 6), heard after the
 * second or the fourth. `k` is how much feeds back: at 4 it would sing. What goes in bends as tanh does, by how it stood a sample ago
 * (Voipio 2012): the less, the more of it gets through, for what is torn up there would fold back. Its bottom stays as loud whatever `k` is, nearly.
 */
class Ladder {
  constructor(rate, k, poles = 4) {
    Object.assign(this, { rate, k, two: poles === 2, own: 1 + k / (1 + 0.25 * k) });
    this.a = this.b = this.c = this.d = this.a2 = this.b2 = this.c2 = this.d2 = this.r = 0; this.up = this.under = 27; this.hot = 0.4;
    this.set(1000);
  }
  set(f) {
    const g = Math.tan(Math.PI * clamp(f / this.rate, 0.0002, 0.42)), hot = clamp(1000 / f, 0.08, 0.4), as = hot / this.hot;
    this.q = 1 / (1 + g); this.g = g * this.q; this.all = this.g ** 4; this.round = this.k * this.all;
    this.a *= as; this.b *= as; this.c *= as; this.d *= as; this.a2 *= as; this.b2 *= as; this.c2 *= as; this.d2 *= as;
    this.hot = hot; this.into = this.own * hot; this.out = 1 / hot;
  }
  run(x) {
    x *= this.into;
    const { g, q, k, up, under } = this, s1 = this.a * q, s2 = this.b * q, s3 = this.c * q, s4 = this.d * q;
    // (`up / under` is by how much it bends. One division does for all.)
    const loop = under + this.round * up, one = 1 / (under * loop), u = x - k * (this.all * up * x + (g * (g * (g * s1 + s2) + s3) + s4) * under) * under * one;
    const y1 = g * u * up * loop * one + s1, y2 = g * y1 + s2, y3 = g * y2 + s3, y4 = g * y3 + s4, s = u * u < 9 ? u * u : 9;
    this.a = 2 * y1 - this.a; this.b = 2 * y2 - this.b; this.c = 2 * y3 - this.c; this.d = 2 * y4 - this.d;
    this.up = 27 + s; this.under = 27 + 9 * s;
    return (this.two ? y2 : y4) * this.out;
  }
  /** Two sides that bend together: gives the left, and `r` is the right. */
  both(l, r) {
    l *= this.into; r *= this.into;
    const { g, q, k, up, under } = this, s1 = this.a * q, s2 = this.b * q, s3 = this.c * q, s4 = this.d * q, t1 = this.a2 * q, t2 = this.b2 * q, t3 = this.c2 * q, t4 = this.d2 * q;
    const loop = under + this.round * up, one = 1 / (under * loop), solved = under * one, in_ = this.all * up, bent = g * up * loop * one;
    const u = l - k * (in_ * l + (g * (g * (g * s1 + s2) + s3) + s4) * under) * solved, v = r - k * (in_ * r + (g * (g * (g * t1 + t2) + t3) + t4) * under) * solved;
    const y1 = bent * u + s1, y2 = g * y1 + s2, y3 = g * y2 + s3, y4 = g * y3 + s4, z1 = bent * v + t1, z2 = g * z1 + t2, z3 = g * z2 + t3, z4 = g * z3 + t4;
    this.a = 2 * y1 - this.a; this.b = 2 * y2 - this.b; this.c = 2 * y3 - this.c; this.d = 2 * y4 - this.d;
    this.a2 = 2 * z1 - this.a2; this.b2 = 2 * z2 - this.b2; this.c2 = 2 * z3 - this.c2; this.d2 = 2 * z4 - this.d2;
    const loud = 0.5 * (u * u + v * v), s = loud < 9 ? loud : 9;
    this.up = 27 + s; this.under = 27 + 9 * s; this.r = (this.two ? z2 : z4) * this.out;
    return (this.two ? y2 : y4) * this.out;
  }
}

/** Saws or squares side by side, each a little off: pads and leads. `lift`: octaves their filter opens as a note is struck. */
const saws = ({ rate }, { voices, detune, open, attack, release, lift, drive = 0, shape = "saw", vibrato = 0, fall = 0 }) => new Poly((e) => {
  const f = hz(e.midi), noise = chances(e), strays = new Strays(voices, noise, rate), ph = turns(voices, noise), { how = {} } = e;
  const many = Array.from({ length: voices }, (_, k) => (voices === 1 ? 0 : (2 * k) / (voices - 1) - 1));
  const st = Float64Array.from(many, (x) => (f * (1 + x * detune)) / rate), now = new Float64Array(voices);
  const gl = Float64Array.from(many, (x) => Math.sqrt(0.5 * (1 - x))), gr = Float64Array.from(many, (x) => Math.sqrt(0.5 * (1 + x)));
  const lid = new Ladder(rate, 0.5, 2), tl = drive && new Drive(), tr = drive && new Drive(), gain = (e.vel * 0.5 * (shape === "square" ? 0.7 : 1)) / Math.sqrt(voices);
  const soon = clamp(attack * 0.5, 0.01, 0.4), long = 0.3 + 1.5 * attack, even = drive ? 1 / Math.sqrt(drive) : 1;
  let loud = 1, wave = null;
  return held(e, { rise: 1 - keep(attack, rate), end: 1 - keep(release, rate) }, (swell, L, R, from, to) => {
    for (let i = from; i < to; i++) {
      const { n } = swell, amp = swell.next();
      if (!(n & 31)) {
        const t = n / rate, x = n / e.n, rock = asks(how.rock, x), lit = fall ? 0.25 + 0.75 * Math.exp(-t / fall) : 1;
        lid.set(0.9 * clamp(open * lit * (0.4 + 0.8 * e.heat) * (0.6 + f / 900) * 2 ** (1.5 * asks(how.bright, x) + lift * blooms(t, soon, long)), 120, 16000));
        loud = 2 ** (1.5 * asks(how.force, x));
        const moved = (1 + (vibrato * (1 + rock) + 0.006 * Math.max(0, rock)) * sine(t * 5.6) * clamp(t / 0.3 - 0.5, 0, 1)) * bent(e.bend, x, 0.4, 0.5);
        strays.move();
        for (let k = 0; k < voices; k++) now[k] = st[k] * moved * strays.times[k];
        wave = table(shape, now[voices - 1]);
      }
      let l = 0, r = 0;
      for (let k = 0; k < voices; k++) { const x = reads(wave, (ph[k] = on(ph[k], now[k]))); l += x * gl[k]; r += x * gr[k]; }
      l = lid.both(l * gain, r * gain); r = lid.r;
      if (drive) { l = tl.run(l * drive) * even; r = tr.run(r * drive) * even; }
      L[i] += l * amp * loud; R[i] += r * amp * loud;
    }
  });
}, 16);
export const pad = ({ open = 1300, detune = 0.006, attack = 0.5, release = 0.7, ...strip } = {}) => player(
  (at) => saws(at, { voices: 4, detune, open, attack, release, lift: 0.7 }),
  { octave: 3, level: -10, trim: 2.5, room: -12, duck: 0.35, cut: 140, ...strip }, KNOBS.held);
export const lead = ({ open = 4200, shape = "saw", voices = 5, detune = 0.008, drive = 0, fall = 0, ...strip } = {}) => player(
  (at) => saws(at, { voices, detune, open, attack: 0.004, release: 0.09, lift: 0.4, drive, shape, vibrato: 0.004, fall }),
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
 * without its bottom (150 Hz: Schmidt's Open303; less when the filter is so far shut that no peak would be left), which is why the bass stays as the resonance rises.
 * Solved without a delay in the loop; what goes in bends as tanh does, by how it stood a sample ago (Voipio 2012).
 */
export class Diode {
  constructor(rate) {
    this.rate = rate;
    this.z1 = this.z2 = this.z3 = this.z4 = this.zh = 0; this.bends = 1;
    this.set(500, 0);
  }
  /** Its peak at `f` Hz, and how far its knob is turned (0 to 1: nearly singing). */
  set(f, knob) {
    f = clamp(f, 60, this.rate * 0.18);
    // It peaks where what comes round is turned over: at `w` times its poles, sqrt 1/2 but for what the lost bottom (`t`) turns it more. (Two steps of Newton's.)
    const t = Math.min(150 / f, 0.2), at = Math.tan((Math.PI * f) / this.rate);
    let w = Math.SQRT1_2 + 0.53 * t, v = w * w;
    for (let i = 0; i < 2; i++) { w -= (16 * w * (2 * v - 1) - t * (40 * v - 1 - 8 * v * v)) / (16 * (6 * v - 1) - t * w * (80 - 32 * v)); v = w * w; }
    const g = at / w, h = (0.5 * g) / (1 + g);
    this.low = t * at; this.a = 1 / (1 + this.low);
    this.q = 1 / (1 + g); this.h = h;
    this.d3 = 1 / (1 - h * h); this.c3 = h * this.d3;
    this.d2 = 1 / (1 - h * this.c3); this.c2 = h * this.d2;
    this.d1 = 1 / (1 - 2 * h * this.c2); this.c1 = 2 * h * this.d1;
    this.all = h * this.c3 * this.c2 * this.c1;
    // (Turned up all the way, it is at 0.91 of singing.)
    const k = (0.91 * (40 * v - 1 - 8 * v * v) * (1 + t * t) * (1 - Math.exp(-3 * knob))) / (1 - Math.exp(-3));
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

/** What an acid line can be asked for. */
const ACID = { ...KNOBS.line, glide: "semitones off its note, two octaves at most" };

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
  let [off, offs] = [1, 1];
  const slide = keep(0.045, rate), often = rate / 8, fills = 1 - keep(0.147, often), empties = keep(0.1, often), comes = 1 - keep(0.0015, often);
  const seen = { pitch: 0, mouth: 0 };
  return {
    seen,
    note(x) {
      to = hz(x.midi); leant = !!x.hard;
      if (!tied || left < -HOLE * rate) { f = to; off = glides(x.how?.glide, 0); e = 1; fall = keep(leant ? Math.min(decay, 0.2) : decay, rate); }
      [left, long, vel, tied, t, how] = [x.n, x.n, x.vel, !!x.slide, 0, x.how ?? {}];
      seen.pitch = x.midi;
    },
    run(L, R, from, end) {
      if (left <= 0 && amp < 1e-5) { seen.mouth = 0; holds *= empties ** ((end - from) / 8); return; }
      for (let i = from; i < end; i++, t++) {
        f = to + (f - to) * slide;
        e *= fall;
        if (!(t & 7)) offs = glides(how.glide, t / long);
        if (off !== offs) off = Math.abs(off - offs) < 1e-9 ? offs : off + (offs - off) * 0.02;
        const step = (f * off) / over;
        if (!(t & 7)) {
          const x = t / long;
          // (Of the wave no more than is heard, though there is room for twice that: the rest would fold where the ladder bends.)
          if (leant && e > holds) holds += (e - holds) * fills;
          holds *= empties;
          lift += (env * 2.9 * e + 6 * holds - lift) * comes;
          ladder.set(open * 2 ** (2 * asks(how.open, x) + lift), res);
          waves = table(wave, 2 * step); push = drive * 2 ** (1.3 * asks(how.grit, x)); seen.mouth = Math.min(1, lift / 3.6);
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
}, { octave: 2, level: -5, trim: wave === "square" ? -9.9 : -9.6, echo: -18, duck: 0.35, ...strip }, ACID);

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

/** What went into a line `late` samples ago, by a curve through the four places about it: along straight lines what moves would leave tones of its own beside each partial. */
function lately(line, at, late) {
  const w = late | 0, d = late - w, mask = line.length - 1, i = at - w, e = d - 1, f = d - 2, g = d + 1;
  return (3 * g * e * f * line[i & mask] - 3 * g * d * f * line[(i - 1) & mask] + g * d * e * line[(i - 2) & mask] - d * e * f * line[(i + 1) & mask]) / 6;
}

/** Two sides late by a little that never stays the same, three times over: an ensemble. */
class Ensemble {
  constructor(rate, deep = 1) {
    this.line = new Float32Array(4096); this.at = 0; this.t = 0; this.rate = rate; this.deep = deep;
    this.late = new Float64Array(3).fill(520); this.step = new Float64Array(3);
  }
  /** One sound in, added to both sides. */
  run(x, L, R, i) {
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
      const y = lately(line, at, (late[k] += step[k]));
      if (k === 0) l += y; else if (k === 1) r += y; else { l += y * 0.5; r += y * 0.5; }
    }
    this.at = (at + 1) & 4095;
    L[i] += x * 0.45 + l * 0.7; R[i] += x * 0.45 + r * 0.7;
  }
}

/** The chorus of a Juno-60, its first button: each side late by 1.66 to 5.35 ms, up as the other goes down, 0.513 times a second (measured: Harman's Juno60, MIT). */
class Chorus {
  constructor(rate) { this.rate = rate; this.line = new Float32Array(1024); this.at = this.t = this.dull = 0; this.late = new Float64Array(2).fill(0.0035 * rate); this.step = new Float64Array(2); }
  run(x, L, R, i) {
    const { line, at, late, step, rate } = this;
    if (!(this.t & 15)) {
      const turn = ((this.t + 16) / rate) * 0.513, way = 4 * Math.abs(turn - Math.floor(turn) - 0.5) - 1;
      for (let k = 0; k < 2; k++) step[k] = ((0.003505 + (k ? -1 : 1) * way * 0.001845) * rate - late[k]) / 16;
    }
    this.t++;
    // (What goes down the line is a little duller. As loud in all as the ensemble is.)
    line[at] = this.dull += (x - this.dull) * 0.65;
    L[i] += x * 0.56 + lately(line, at, (late[0] += step[0])) * 0.71; R[i] += x * 0.56 + lately(line, at, (late[1] += step[1])) * 0.71;
    this.at = (at + 1) & 1023;
  }
}

/** `k` and `poles`: its ladder; `lift`: octaves that opens as a chord is struck. */
const HAZES = {
  // Two saws and a square under them, through a slow filter and a chorus.
  warm: { saw: 1, square: 0.35, sub: 0.3, noise: 0, open: 1430, k: 1, poles: 4, lift: 0.9, move: 0.5, chorus: true },
  // Breath and a few high partials.
  air: { saw: 0.35, square: 0, sub: 0, noise: 0.55, open: 3800, k: 0.4, poles: 2, lift: 0.4, move: 0.3 },
  // A cellar.
  dark: { saw: 1, square: 0.6, sub: 0.7, noise: 0.05, open: 460, k: 1.6, poles: 4, lift: 1.1, move: 0.8 },
  // Strings out of a machine of 1974.
  strings: { saw: 1, square: 0, sub: 0, noise: 0.02, open: 3200, k: 0.3, poles: 2, lift: 0.3, move: 0.1, high: 240 },
  // Glass that is bowed. (Its few pure partials would be heard to swing in an ensemble as deep as the others'.)
  glass: { saw: 0, square: 0, sub: 0.2, noise: 0.06, open: 5400, k: 0.4, poles: 2, lift: 0.3, move: 0.4, sines: 1, deep: 0.4 },
};
/** A pad that breathes: `warm`, `air`, `dark`, `strings`, `glass`. */
export const haze = (kind = "warm", { attack = 0.6, release = 1.1, open = 1, ...strip } = {}) => player(({ rate }) => {
  const w = chosen(HAZES, kind, "haze"), soon = clamp(attack * 0.5, 0.01, 0.4), long = 0.3 + 1.5 * attack;
  const wide = w.chorus ? new Chorus(rate) : new Ensemble(rate, w.deep), all = new Float32Array(128), top = new Svf(rate, w.high ?? 60);
  const voices = new Poly((e) => {
    const f = hz(e.midi), breath = chances(e), strays = new Strays(4, breath, rate), lid = new Ladder(rate, w.k, w.poles), band = new Svf(rate, f * 2.01, 6), { how = {} } = e;
    let [p, q, s, u] = turns(4, breath), k0 = 0.5 + 0.5 * breath.next(), a = 0, b = 0, c = 0, d = 0, loud = 0, m2 = 0, m3 = 0, m5 = 0, wave = null, hollow = null;
    return held(e, { rise: 1 - keep(attack, rate), end: 1 - keep(release, rate) }, (swell, L, R, from, to) => {
      for (let i = from; i < to; i++) {
        const { n } = swell, amp = swell.next();
        // (All that moves slowly is looked at now and then.)
        if (!(n & 31)) {
          const t = n / rate, x = n / e.n, step = (f * (1 + 0.006 * Math.max(0, leans(how.rock, x)) * sine(t * 5.6))) / rate, { times } = strays;
          lid.set(clamp(w.open * open * (0.4 + 0.9 * e.heat) * (0.7 + f / 700) * 2 ** (w.move * sine(t * 0.13 + k0) + w.lift * blooms(t, soon, long) + 1.5 * leans(how.bright, x)), 80, 15000));
          loud = e.vel * 0.4 * 2 ** (0.8 * leans(how.force, x));
          strays.move();
          a = step * 0.9972 * times[0]; b = step * 1.0031 * times[1]; c = step * 0.5 * times[2]; d = step * 1.0006 * times[3];
          if (w.saw) wave = table("saw", b);
          if (w.square) hollow = table("square", c);
          if (w.sines) { m2 = 0.1 * sine(t * 0.9); m3 = 0.16 * (0.6 + 0.4 * sine(t * 0.37)); m5 = 0.08 * (0.5 + 0.5 * sine(t * 0.51)); }
        }
        let x = 0;
        if (w.saw) { p = on(p, a); q = on(q, b); x = w.saw * (reads(wave, p) + reads(wave, q)) * 0.4; }
        if (w.square || w.sub) {
          s = on(s, c);
          if (w.square) x += w.square * reads(hollow, s) * 0.3;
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
      const n = to - from;
      all.fill(0, 0, n);
      voices.run(all, none, 0, n);
      for (let i = 0; i < n; i++) { top.run(all[i]); wide.run(top.high, L, R, from + i); }
    },
  };
}, { octave: 3, level: -10, trim: { warm: 7.9, air: 9.3, dark: 6.6, strings: 9, glass: 4.5 }[kind], room: -10, duck: 0.3, cut: 130, ...strip }, KNOBS.held);

const STABS = {
  // A minor chord out of a sampler, played with one finger: the same each time, but for how high.
  rave: { taped: true, partials: [0, 3, 7, 12], open: 3200, env: 0.75, decay: 0.22, square: 0.3, drive: 1.6 },
  hoover: { partials: [0, 0, 12, -12], open: 5200, env: 0.2, decay: 0.7, square: 0.9, drive: 2.2, bend: 5, wobble: 0.012 },
  organ: { taped: true, partials: [0, 12, 19, 24], open: 2400, env: 0.5, decay: 0.12, sines: true, drive: 1.3 },
  brass: { partials: [0, 0.08, 12, 7], open: 2600, env: -0.6, decay: 0.09, square: 0, drive: 1.8 },
};
/** One key, a whole chord: `rave`, `hoover`, `organ`, `brass`. */
export const stab = (kind = "rave", { release = 0.12, ...strip } = {}) => player(({ rate }) => {
  const w = chosen(STABS, kind, "stab"), ups = w.partials.map((x) => 2 ** (x / 12)), m = ups.length;
  return new Poly((e) => {
    const base = hz(e.midi), noise = chances(e), lid = new Ladder(rate, 1.2, 2), tl = new Drive(), tr = new Drive(), now = new Float64Array(2 * m), { how = {} } = e;
    const strays = w.taped ? null : new Strays(2 * m, noise, rate), ph = w.taped ? now.map((_, i) => (i * 0.37) % 1) : turns(2 * m, noise), most = Math.max(...ups);
    let loud = 1, wave = null, hollow = null;
    return held(e, { rise: 0.03, end: 1 - keep(release, rate) }, (swell, L, R, from, to) => {
      for (let i = from; i < to; i++) {
        const { n } = swell, amp = swell.next();
        if (!(n & 15)) {
          const t = n / rate, x = Math.exp(-t / w.decay), at = n / e.n;
          lid.set(0.9 * clamp(w.open * (0.4 + 0.8 * e.heat) * (w.env >= 0 ? 1 - w.env + w.env * x : 1 + w.env * x) * 2 ** (1.5 * leans(how.bright, at)), 90, 15000));
          loud = 2 ** (0.8 * leans(how.force, at));
          const step = (base * (w.bend ? 2 ** ((-w.bend / 12) * Math.exp(-t / 0.05)) : 1) * (1 + (w.wobble ?? 0) * sine(t * 6.1)) * bent(e.bend, at) * (1 + 0.006 * Math.max(0, leans(how.rock, at)) * sine(t * 5.6))) / rate;
          if (strays && !(n & 31)) strays.move();
          for (let j = 0; j < 2 * m; j++) now[j] = step * ups[j >> 1] * (j & 1 ? 1.0035 : 0.9965) * (strays ? strays.times[j] : 1);
          wave = table("saw", step * most); hollow = w.square ? table("square", step * most) : null;
        }
        let l = 0, r = 0;
        for (let j = 0; j < 2 * m; j++) {
          const p = (ph[j] = on(ph[j], now[j])), x = (w.sines ? sine(p) + 0.3 * sine(p * 2) : reads(wave, p)) + (hollow ? w.square * reads(hollow, p) * 0.6 : 0);
          if (j & 1) r += x; else l += x;
        }
        const g = ((amp * e.vel) / m) * loud * 1.4;
        l = lid.both(l * 0.5, r * 0.5);
        L[i] += tl.run(l * w.drive) * g; R[i] += tr.run(lid.r * w.drive) * g;
      }
    });
  }, 10);
}, { octave: 4, level: -7, trim: { rave: -0.4, hoover: 0.4, organ: -1.1, brass: -1.9 }[kind], room: -13, echo: -15, duck: 0.35, cut: 150, ...strip }, KNOBS.held);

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
  const f = hz(e.midi), noise = chances(e), strays = new Strays(6, noise, rate), ladders = [new Ladder(rate, 3.4), new Ladder(rate, 3.4)], ph = turns(6, noise), { how = {} } = e;
  const tune = [0.5, 1, 1.0021, 0.9984, 1.4983, 2.0007].map((k) => (f * k) / rate), now = new Float64Array(6);
  let loud = 1, wave = null;
  return held(e, { rise: 1 - keep(1.4, rate), end: 1 - keep(1.8, rate), top: e.vel }, (swell, L, R, from, to) => {
    for (let i = from; i < to; i++) {
      const { n } = swell, amp = swell.next();
      if (!(n & 31)) {
        // (What rocks here is the resonance, up and down over the overtones.)
        const t = n / rate, x = n / e.n, wide = 2 ** leans(how.rock, x), lit = 1.5 * leans(how.bright, x);
        for (let k = 0; k < 2; k++) ladders[k].set(open * (0.5 + e.heat) * 2 ** ((1.1 * sine(t * 0.047 + 0.3 * k) + 0.5 * sine(t * 0.113)) * wide + lit));
        loud = 2 ** (0.8 * leans(how.force, x));
        strays.move();
        for (let k = 0; k < 6; k++) now[k] = tune[k] * strays.times[k];
        wave = table("saw", now[5]);
      }
      let l = 0, r = 0;
      for (let k = 0; k < 6; k++) {
        const x = reads(wave, (ph[k] = on(ph[k], now[k])));
        if (k & 1) l += x; else r += x;
        if (k < 2) { l += x * 0.4; r += x * 0.4; }
      }
      L[i] += ladders[0].run(l * 0.35) * amp * loud; R[i] += ladders[1].run(r * 0.35) * amp * loud;
    }
  });
}, 4), { octave: 2, level: -12, trim: 3.3, room: -10, cut: 40, ...strip }, KNOBS.held);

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
