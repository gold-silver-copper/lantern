// The parts players and the desk are built of. Each works on numbers or on a
// stretch of a Float32Array; none allocates once made.

export const TAU = 2 * Math.PI;
export const db = (x) => 10 ** (x / 20);
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
/** Seconds of silence after which a note that was to be slid into is struck again: one that ends just as the next begins is not over. */
export const HOLE = 0.004;
/** What a one-pole keeps each sample to be 63% there in `s` seconds. */
export const keep = (s, rate) => Math.exp(-1 / Math.max(1, s * rate));

/** The straight beat and pace at a score frame. `at` moves and returns this cursor. */
export class Clock {
  constructor({ rate, bpm, clock = [] }) {
    this.perBeat = (60 / bpm) * rate; this.clock = clock; this.i = 0;
  }
  at(frame) {
    const { clock, perBeat } = this;
    while (this.i && clock[this.i].f > frame) this.i--;
    while (clock[this.i + 1]?.f <= frame) this.i++;
    const m = clock[this.i];
    if (!m) { this.beat = frame / perBeat; this.pace = 1; return this; }
    // Seconds per beat are linear in beats. Invert the integral without subtracting nearly equal roots.
    const t = (frame - m.f) / perBeat, a = 1 / m.from, b = 1 / m.to, end = (a + b) * m.beats / 2;
    const x = clamp(t, 0, end), period = Math.sqrt(a * a + 2 * x * (b - a) / m.beats);
    this.beat = m.beat + 2 * x / (a + period) + (t - x) / period;
    this.pace = 1 / period;
    return this;
  }
}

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

/** Whole numbers stirred into one that looks like chance and is always the same. */
function stirred(a, b, c = 0) {
  let h = Math.imul(a + 1, 2654435761) ^ Math.imul(b + 1, 1597334677) ^ Math.imul(c + 1, 3266489909);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
/**
 * Where a `Noise` begins (its `s`) for one note and who plays it: what he does to that note is drawn from there, and so the same
 * for who comes to it from the beginning of a song and for who jumps to it, or into it.
 */
export const sown = (e, seat = 0) => { const { f = 0, midi = 0 } = e.whole ?? e; return stirred(f, Math.round(100 * midi), seat) || 1; };
/**
 * What wanders in somebody by the song's clock and not by his own: `at(frame)` strays by `far` in the mean and is as good as elsewhere after so many
 * `seconds`. At a frame it is where it is, whoever comes there and from where.
 */
export class Wander {
  constructor(rate, seed, seconds, far) {
    this.seed = seed; this.k = -Infinity; this.x = this.was = 0;
    this.stays = Math.exp(-256 / (seconds * rate)); this.push = far * Math.sqrt(3 * (1 - this.stays ** 2)); this.back = Math.ceil((8 * seconds * rate) / 256);
  }
  at(frame) {
    const k = Math.floor(frame / 256);
    // (What lies eight times so long ago nobody remembers: from there on it is the same.)
    if (k < this.k || k > this.k + this.back) { this.k = k - this.back; this.x = 0; }
    while (this.k < k) { this.was = this.x; this.x = this.x * this.stays + this.push * (stirred(++this.k, this.seed) / 2147483648 - 1); }
    return this.was + (this.x - this.was) * (frame / 256 - k);
  }
}

/** The step of a saw or square made round, so that it does not alias much. */
export function blep(phase, step) {
  if (phase < step) { const t = phase / step; return t + t - t * t - 1; }
  if (phase > 1 - step) { const t = (phase - 1) / step; return t * t + t + t + 1; }
  return 0;
}

/** A saw and a square at a phase (0 to 1) that moves by `step` a sample. */
export const saw = (phase, step) => 2 * phase - 1 - blep(phase, step);
export const square = (phase, step) => (phase < 0.5 ? 1 : -1) + blep(phase, step) - blep(phase < 0.5 ? phase + 0.5 : phase - 0.5, step);
/** A phase one step on. */
export const on = (phase, step) => { const p = phase + step; return p >= 1 ? p - 1 : p; };
/** What a bend of so many semitones does to a pitch `x` of the way through its note: it begins at `from` and takes `over`. */
export const bent = (semis, x, from = 0, over = 1) => (semis ? 2 ** ((semis / 12) * clamp((x - from) / over, 0, 1)) : 1);

/** Low, band and high at once (Zavalishin's state variable filter). */
export class Svf {
  constructor(rate, f = 1000, q = 0.7) { this.rate = rate; this.a = this.b = this.low = this.band = this.high = 0; this.set(f, q); }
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

/** A biquad, as the well-known cookbook has them: `high`, `low`, `peak`, `shelf` (the top). */
export class Biquad {
  constructor(rate, kind, f, q = 0.707, gain = 0) { this.rate = rate; this.kind = kind; this.x = this.y = 0; this.set(f, q, gain); }
  set(f, q = 0.707, gain = 0) {
    const w = (2 * Math.PI * clamp(f, 5, this.rate * 0.47)) / this.rate;
    const [c, a, g] = [Math.cos(w), Math.sin(w) / (2 * q), 10 ** (gain / 40)];
    let b0, b1, b2, a0, a1, a2;
    if (this.kind === "low") { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; }
    else if (this.kind === "high") { b1 = -(1 + c); b0 = b2 = -b1 / 2; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; }
    else if (this.kind === "peak") { b0 = 1 + a * g; b1 = a1 = -2 * c; b2 = 1 - a * g; a0 = 1 + a / g; a2 = 1 - a / g; }
    else {
      const r = 2 * Math.sqrt(g) * a;
      b0 = g * (g + 1 + (g - 1) * c + r); b1 = -2 * g * (g - 1 + (g + 1) * c); b2 = g * (g + 1 + (g - 1) * c - r);
      a0 = g + 1 - (g - 1) * c + r; a1 = 2 * (g - 1 - (g + 1) * c); a2 = g + 1 - (g - 1) * c - r;
    }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
  }
  run(x) {
    const y = this.b0 * x + this.x;
    this.x = this.b1 * x - this.a1 * y + this.y + 1e-20;
    this.y = this.b2 * x - this.a2 * y;
    return y;
  }
}

/** A stretch is worked in pieces of this many frames: as often as a hand moves. */
export const PIECE = 32;
export const pieces = (from, to, play) => { for (let a = from; a < to; a += PIECE) play(a, Math.min(PIECE, to - a)); };

/** Filters in a row, each as `Biquad` has it, and the first `n` of `x` through them. */
export const filters = (rate, ...all) => all.filter(Boolean).map((how) => new Biquad(rate, ...how));
export function pass(all, x, n) {
  let k = 0;
  // (Two in one loop: each waits for its own last sample, and while one does the other works.)
  for (; k + 1 < all.length; k += 2) {
    const p = all[k], q = all[k + 1], { b0, b1, b2, a1, a2 } = p, c0 = q.b0, c1 = q.b1, c2 = q.b2, d1 = q.a1, d2 = q.a2;
    let { x: u, y: v } = p, { x: w, y: z } = q;
    for (let i = 0; i < n; i++) {
      const s = x[i], y = b0 * s + u, r = c0 * y + w;
      u = b1 * s - a1 * y + v + 1e-20; v = b2 * s - a2 * y; w = c1 * y - d1 * r + z + 1e-20; z = c2 * y - d2 * r; x[i] = r;
    }
    p.x = u; p.y = v; q.x = w; q.y = z;
  }
  for (; k < all.length; k++) {
    const q = all[k], { b0, b1, b2, a1, a2 } = q;
    let { x: u, y: v } = q;
    for (let i = 0; i < n; i++) { const s = x[i], y = b0 * s + u; u = b1 * s - a1 * y + v + 1e-20; v = b2 * s - a2 * y; x[i] = y; }
    q.x = u; q.y = v;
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

/** Smears a click into a cloud: allpasses in a row. */
class Cloud {
  constructor(rate, ms) { this.lines = ms.map((m) => new Float32Array(Math.max(1, Math.round((m * rate) / 1000)))); this.at = new Int32Array(ms.length); }
  run(x) {
    for (let k = 0; k < this.lines.length; k++) {
      const line = this.lines[k], i = this.at[k];
      const y = line[i], v = x - 0.62 * y;
      line[i] = v; x = y + 0.62 * v;
      this.at[k] = i + 1 === line.length ? 0 : i + 1;
    }
    return x;
  }
}

/** A room: a cloud on each side, then eight delays that feed each other and are never quite still: they move by a clock that stands at frame `at`. */
export class Room {
  constructor(rate, seconds = 2, dark = 0.4, size = 1, at = 0) {
    const ms = [29.7, 37.1, 41.1, 43.7, 53.3, 59.9, 67.3, 73.1];
    const long = ms.map((m) => Math.round((m * size * rate) / 1000));
    this.lines = long.map((n) => new Float32Array(n + 32));
    this.long = Int32Array.from(long);
    this.at = 0;
    this.low = new Float64Array(8);
    this.gain = Float64Array.from(long, (n) => 10 ** ((-3 * n) / rate / seconds));
    this.dark = dark;
    this.clouds = [new Cloud(rate, [4.7, 7.9, 12.3].map((m) => m * size)), new Cloud(rate, [5.3, 8.7, 11.1].map((m) => m * size))];
    this.pre = [0, 1].map(() => new Float32Array(Math.max(1, Math.round(0.014 * size * rate))));
    this.preAt = 0; this.t = at; this.rate = rate;
    this.o = new Float64Array(8);
    this.move = new Float64Array(8);
  }
  /** Adds the room of `inL`, `inR` to `L`, `R`. */
  run(inL, inR, L, R, from, to) {
    const { lines, long, low, gain, dark, o, move, clouds: [ca, cb], pre: [pl, pr] } = this;
    for (let k = 0; k < 8; k++) move[k] = 8 + 7 * sine((this.t / this.rate) * (0.31 + 0.083 * k) + k * 0.13);
    this.t += to - from;
    for (let i = from; i < to; i++) {
      const p = this.preAt;
      const a = ca.run(pl[p]), b = cb.run(pr[p]);
      pl[p] = inL[i] + 1e-18; pr[p] = inR[i] - 1e-18;
      this.preAt = p + 1 === pl.length ? 0 : p + 1;
      const at = this.at;
      for (let k = 0; k < 8; k++) {
        const line = lines[k], size = line.length;
        const m = move[k], whole = m | 0, part = m - whole;
        let j = at % size - long[k] - 16 + whole + 16; j = ((j % size) + size) % size;
        const y = line[j] + (line[j + 1 === size ? 0 : j + 1] - line[j]) * part;
        low[k] += (y - low[k]) * (1 - dark);
        o[k] = low[k] * gain[k];
      }
      // (A Hadamard matrix: everything reaches everything.)
      for (let h = 1; h < 8; h <<= 1) for (let k = 0; k < 8; k += h << 1) for (let j = k; j < k + h; j++) { const u = o[j], v = o[j + h]; o[j] = u + v; o[j + h] = u - v; }
      for (let k = 0; k < 8; k++) lines[k][at % lines[k].length] = o[k] * 0.35355339 + (k & 1 ? b : a) * 0.5;
      this.at = at + 1;
      L[i] += (low[0] + low[2] - low[4] + low[6]) * 0.42;
      R[i] += (low[1] - low[3] + low[5] + low[7]) * 0.42;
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

/** About three milliseconds at the desk rate, short enough for a voice's block buffers. */
const FADE = 128;

/** A player whose notes each have a voice: `make(event)` gives one. */
export class Poly {
  constructor(make, most = 24) { this.make = make; this.most = most; this.voices = []; this.heard = 0; this.at = FADE; }
  note(e) {
    if (this.voices.length >= this.most) {
      const oldest = this.voices.shift();
      if (this.heard) { this.heard--; this.fade(oldest); }
    }
    this.voices.push(this.make(e));
  }
  // Sum the tails now, so even a burst of notes cannot leave unbounded work in run.
  fade(voice) {
    const [l, r, a, b] = this.tail ??= Array.from({ length: 4 }, () => new Float32Array(FADE));
    l.fill(0); r.fill(0);
    voice.run(l, r, 0, FADE);
    for (let i = 0; i < FADE; i++) {
      const k = this.at + i, gain = 1 - i / FADE;
      a[i] = (k < FADE ? a[k] : 0) + gain * l[i];
      b[i] = (k < FADE ? b[k] : 0) + gain * r[i];
    }
    this.at = 0;
  }
  run(L, R, from, to) {
    let kept = 0;
    for (const v of this.voices) if (v.run(L, R, from, to)) this.voices[kept++] = v;
    this.heard = this.voices.length = kept;
    for (let i = from; i < to && this.at < FADE; i++, this.at++) {
      L[i] += this.tail[2][this.at]; R[i] += this.tail[3][this.at];
    }
  }
}

/** What swells to `top` for so many samples and then dies away: `rise` and `end` are the parts of the way it goes each sample. */
class Swell {
  constructor(long, { rise, end, top = 1 }) { this.long = long; this.rise = rise; this.end = end; this.top = top; this.n = 0; this.amp = 0; }
  next() { return (this.amp += this.n++ < this.long ? (this.top - this.amp) * this.rise : -this.amp * this.end); }
}
/**
 * A note of a `Poly` that swells while it is held and dies away once it is let go.
 * `play(swell, L, R, from, to)` adds its samples: `swell.n` counts them, and `swell.next()`
 * is how loud the next one is. (It has the loop, so that a loop calls nothing it cannot see.)
 */
export function held(e, shape, play) {
  const swell = new Swell(e.n, shape);
  return { run(L, R, from, to) { play(swell, L, R, from, to); return swell.n < e.n || swell.amp > 1e-4; } };
}

/** One of a list of kinds by its name, or an error that says which there are. */
export function chosen(all, name, what) {
  if (!Object.hasOwn(all, name)) throw new RangeError(`no ${what} "${name}" (there are ${Object.keys(all).join(", ")})`);
  return all[name];
}

/** How steeply a curve goes through a point between two others: not at all where it turns. */
const steep = (a, b, c) => { const d = b - a, e = c - b; return d * e <= 0 ? 0 : (2 * d * e) / (d + e); };
/** What a gesture asks for `x` of the way through its note: a line from point to point, or a `smooth` curve (Fritsch and Butland 1984). */
export function asks(gesture, x) {
  if (!gesture) return 0;
  const { points, from, to, smooth } = gesture, last = points.length - 1, at = clamp(from + (to - from) * x, 0, 1) * last, i = Math.min(at | 0, last - 1);
  if (smooth && last) {
    const a = points[i], b = points[i + 1], u = at - i, v = 1 - u, p = i ? steep(points[i - 1], a, b) : b - a, q = i + 2 <= last ? steep(a, b, points[i + 2]) : b - a;
    return v * v * (1 + 2 * u) * a + u * v * v * p + u * u * (3 - 2 * u) * b - u * u * v * q;
  }
  return last ? points[i] + (points[i + 1] - points[i]) * (at - i) : points[0];
}

/** How hot it is at a frame for a note that is held from section to section: `heats` are its frames and heats, `heat` where it began. */
export function warmth({ heat, heats }, frame) {
  let was = null;
  for (const at of heats ?? []) {
    if (frame < at[0]) return was ? was[1] + ((at[1] - was[1]) * (frame - was[0])) / (at[0] - was[0]) : at[1];
    was = at;
  }
  return was ? was[1] : heat;
}

/** What a strip that gives way under a corner asks for, `{ by, under, much }`; nothing, if its `duck` is a number. */
export function yields(duck) {
  if (typeof duck === "number") return null;
  const { by, under, much } = duck ?? {};
  if (typeof by !== "string" || !(under >= 20 && under <= 1000) || !(much >= 0 && much <= 1)) throw new RangeError(`a strip gives way by a number or by { by: "kick", under: 20 to 1000, much: 0 to 1 }, not by ${JSON.stringify(duck)}`);
  return duck;
}

/** The same for who is moved whenever chords are: a small wish moves him little, a whole one all the way. */
export const leans = (gesture, x) => { const y = asks(gesture, x); return y * (0.25 + 0.75 * Math.abs(y)); };
/** What a hand can move on a machine: one that holds its notes, one that strikes them, one that plays a single line. */
export const KNOBS = {
  held: { force: "how loud, while it sounds", bright: "how far its filter opens: an octave and a half either way", rock: "how wide it rocks" },
  struck: { bright: "how much edge a stroke has" },
  line: { open: "its filter: two octaves shut to two octaves open, over all that its notes do", grit: "how hard it is driven" },
};

/** What was said of a player's strip, by his `make`: he may send to rooms that only his song knows. */
export const laid = new WeakMap();
/**
 * A player: how its strip stands (`level` in dB, alike for all: `trim` is what
 * makes them so; `duck` is how far all of it gives way to all the drums, or
 * `{ by: "kick", under: 120, much: 0.6 }`: only what lies under so many Hz, and
 * only to that stroke in the score), and `make({ rate, bpm, clock })`, which gives
 * `{ note(event), run(L, R, from, to) }`. A song may bring one of its own. `can` is
 * what it can be asked for, each with what that does: gestures by name, and `tone`,
 * the words a note may say. Nothing else may be asked of it.
 */
export function player(make, strip = {}, can) {
  const { level = 0, pan = 0, room = -60, echo = -60, duck = 0, cut = 20, octave = 4, loose = 0, rings = false, drums = false, press = 0, trim = 0 } = strip;
  yields(duck);
  laid.set(make, strip);
  return Object.freeze({ make, level, pan, room, echo, duck, cut, octave, loose, rings, drums, press, trim, can });
}

/** How a player was asked for, by its `make`: `{ name, given, made }`. One that is changed by hand, `{ ...cello(), pan: 0.3 }`, is still that one. */
export const asked = new WeakMap();
/** The players of a file, each remembered as it is asked for: so a song can be written out as text. */
export const named = (makers) => Object.fromEntries(Object.entries(makers).map(([name, maker]) => [name, (...given) => {
  const made = maker(...given);
  asked.set(made.make, { name, given, made });
  return made;
}]));
