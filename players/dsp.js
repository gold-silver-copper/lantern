// The parts players and the desk are built of. Each works on numbers or on a
// stretch of a Float32Array; none allocates once made.

export const TAU = 2 * Math.PI;
export const db = (x) => 10 ** (x / 20);
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
/** What a one-pole keeps each sample to be 63% there in `s` seconds. */
export const keep = (s, rate) => Math.exp(-1 / Math.max(1, s * rate));

const SIZE = 4096;
const SINE = Float64Array.from({ length: SIZE + 1 }, (_, i) => Math.sin((TAU * i) / SIZE));
/** A sine of turns (1 is once round), of a phase that is not negative. */
export function sine(turns) {
  const x = (turns - Math.floor(turns)) * SIZE;
  const i = x | 0;
  return SINE[i] + (SINE[i + 1] - SINE[i]) * (x - i);
}
/** A soft clip that ends at 1. */
export function soft(x) {
  if (x > 3) return 1;
  if (x < -3) return -1;
  const y = x * x;
  return (x * (27 + y)) / (27 + 9 * y);
}

/** White noise of its own seed. */
export class Noise {
  constructor(seed = 1) { this.s = (seed * 2654435761) >>> 0 || 1; }
  next() {
    let s = this.s;
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    this.s = s;
    return s / 2147483648;
  }
}

/** The step of a saw or square made round, so that it does not alias much. */
export function blep(phase, step) {
  if (phase < step) { const t = phase / step; return t + t - t * t - 1; }
  if (phase > 1 - step) { const t = (phase - 1) / step; return t * t + t + t + 1; }
  return 0;
}

/** Low, band and high at once (Zavalishin's state variable filter). */
export class Svf {
  constructor(rate) { this.rate = rate; this.a = this.b = this.low = this.band = this.high = 0; this.set(1000, 0.7); }
  set(f, q = 0.7) {
    this.g = Math.tan(Math.PI * clamp(f / this.rate, 0.0001, 0.45));
    this.k = 1 / q;
    this.d = 1 / (1 + this.g * (this.g + this.k));
  }
  run(x) {
    const high = (x - (this.g + this.k) * this.a - this.b) * this.d;
    const band = this.g * high + this.a;
    const low = this.g * band + this.b;
    this.a = this.g * high + band;
    this.b = this.g * band + low;
    if (this.a > -1e-15 && this.a < 1e-15) this.a = 0;
    if (this.b > -1e-15 && this.b < 1e-15) this.b = 0;
    this.high = high; this.band = band; this.low = low;
    return low;
  }
}

/** Two samples in, one out: what lies over half the rate is taken out first. */
export class Half {
  constructor() { this.z = new Float64Array(16); this.i = 0; }
  run(a, b) {
    const z = this.z;
    let i = this.i;
    z[i] = a; z[(i + 1) & 15] = b;
    i = (i + 2) & 15;
    this.i = i;
    // (Eleven taps of a half-band; every other one is nothing.)
    const at = (k) => z[(i - 1 - k) & 15];
    return 0.5 * at(5) + 0.2991 * (at(4) + at(6)) - 0.0615 * (at(2) + at(8)) + 0.0124 * (at(0) + at(10));
  }
}

/** A room: eight delays that feed each other, stereo. */
export class Room {
  constructor(rate, seconds = 2, dark = 0.4, size = 1) {
    const ms = [29.7, 37.1, 41.1, 43.7, 53.3, 59.9, 67.3, 73.1];
    this.lines = ms.map((m) => new Float32Array(Math.round((m * size * rate) / 1000)));
    this.at = new Int32Array(8);
    this.low = new Float64Array(8);
    this.gain = Float64Array.from(this.lines, (l) => 10 ** ((-3 * l.length) / rate / seconds));
    this.dark = dark;
    this.pre = new Float32Array(Math.round(0.012 * size * rate));
    this.preAt = 0;
    this.o = new Float64Array(8);
  }
  /** Adds the room of `inL`, `inR` to `L`, `R`. */
  run(inL, inR, L, R, from, to) {
    const { lines, at, low, gain, dark, pre, o } = this;
    for (let i = from; i < to; i++) {
      const x = pre[this.preAt];
      pre[this.preAt] = (inL[i] + inR[i]) * 0.5 + 1e-18;
      if (++this.preAt === pre.length) this.preAt = 0;
      let sum = 0;
      for (let k = 0; k < 8; k++) {
        const y = lines[k][at[k]];
        low[k] += (y - low[k]) * (1 - dark);
        o[k] = low[k] * gain[k];
        sum += o[k];
      }
      sum *= 0.25;
      const side = (inL[i] - inR[i]) * 0.3;
      for (let k = 0; k < 8; k++) {
        lines[k][at[k]] = o[k] - sum + (k & 1 ? x : -x) * 0.5 + (k & 2 ? side : -side);
        if (++at[k] === lines[k].length) at[k] = 0;
      }
      L[i] += (o[0] - o[2] + o[4] - o[6]) * 0.7;
      R[i] += (o[1] - o[3] + o[5] - o[7]) * 0.7;
    }
  }
}

/** An echo from side to side, duller each time. */
export class Echo {
  constructor(rate, seconds, again = 0.45) {
    this.l = new Float32Array(Math.max(1, Math.round(seconds * rate)));
    this.r = new Float32Array(this.l.length);
    this.at = 0; this.a = 0; this.b = 0; this.again = again;
  }
  run(inL, inR, L, R, from, to) {
    const { l, r, again } = this;
    let { at, a, b } = this;
    for (let i = from; i < to; i++) {
      const x = l[at], y = r[at];
      a += (x - a) * 0.35; b += (y - b) * 0.35;
      l[at] = (inL[i] + inR[i]) * 0.6 + b * again + 1e-18;
      r[at] = a * 0.9;
      if (++at === l.length) at = 0;
      L[i] += a; R[i] += b;
    }
    this.at = at; this.a = a; this.b = b;
  }
}

/** A player whose notes each have a voice: `make(event)` gives one. */
export class Poly {
  constructor(make, most = 24) { this.make = make; this.most = most; this.voices = []; }
  note(e) {
    if (this.voices.length >= this.most) this.voices.shift();
    this.voices.push(this.make(e));
  }
  run(L, R, from, to) {
    let kept = 0;
    for (const v of this.voices) if (v.run(L, R, from, to)) this.voices[kept++] = v;
    this.voices.length = kept;
  }
}

/**
 * A player: how its strip stands, and `make({ rate, bpm })`, which gives
 * `{ note(event), run(L, R, from, to) }`. A song may bring one of its own.
 */
export function player(make, strip = {}) {
  const { level = 0, pan = 0, room = -60, echo = -60, duck = 0, cut = 20, octave = 4, loose = 0, rings = false, drums = false } = strip;
  return Object.freeze({ make, level, pan, room, echo, duck, cut, octave, loose, rings, drums });
}
