// The violin and its family, and the erhu: one alone, or a section of them.
//
//   violin(), viola(), cello(), contrabass(), erhu()     one player, on up to four strings at once
//   strings("violin")                                    a section: eight of them
//
// A note's `tone`: `pizz` plucked, `trem` the bow back and forth, `spic` a bow that
// bounces; `mute`, of a note or of the whole player, is a mute on the bridge.
//
// The string is in bowed-string.js, the boxes in bowed-body.js. Here is who plays: an
// arm that takes its time, hands that are never quite still, and a head that has read
// the line and knows which notes go under one bow.

import { Body } from "./bowed-body.js";
import { Bowed, Plucked } from "./bowed-string.js";
import { Noise, clamp, hz, player, sine } from "./dsp.js";

/** Samples from one look at the hands to the next. */
const LOOK = 32;
/** How many notes one player or section holds at once. */
const LINES = 6;

// `strings` are the open ones. `corner` is how sharp the string's corner is under a plain
// bow (Hz), for the string in the middle; `apart` octaves more for each string up.
// `speaks` and `rings` are seconds: how long a soft start takes, how long the string goes
// on. `rock` is a vibrato's times a second and its cents to each side.
const KINDS = {
  violin: { strings: [55, 62, 69, 76], corner: 3800, apart: 0.32, speaks: 0.17, rings: 0.4, rock: [5.7, 16], hiss: 0.013, pizz: { ring: 0.75, dull: 0.16, where: 0.22 } },
  viola: { strings: [48, 55, 62, 69], corner: 2900, apart: 0.36, speaks: 0.19, rings: 0.5, rock: [5.4, 15], hiss: 0.011, pizz: { ring: 1.0, dull: 0.2, where: 0.22 } },
  cello: { strings: [36, 43, 50, 57], corner: 2300, apart: 0.36, speaks: 0.2, rings: 0.7, rock: [5.2, 14], hiss: 0.009, pizz: { ring: 1.7, dull: 0.26, where: 0.2 } },
  // (An erhu's hair runs between its two strings and never leaves them; its finger has no board under it, and rocks far.
  // From piano to forte it gains 15 dB and hardly any brightness: a twelfth, in the clips its box is fitted to.)
  erhu: { strings: [62, 69], corner: 4200, apart: 0.35, speaks: 0.12, rings: 0.3, slope: 0.9, rock: [5.8, 34], hiss: 0.02, pizz: { ring: 0.5, dull: 0.25, where: 0.2 } },
  contrabass: { strings: [24, 28, 33, 38, 43], corner: 1700, apart: 0.25, speaks: 0.24, rings: 1.1, rock: [4.8, 11], hiss: 0.007, pizz: { ring: 3, dull: 0.36, where: 0.2 } },
};

/** The string a note is played on: the highest that is not higher. */
function stringOf(kind, midi) {
  let s = 0;
  while (s + 1 < kind.strings.length && kind.strings[s + 1] <= midi + 0.01) s++;
  return s;
}

/** One string under one hand and one arm. */
class Arm {
  constructor(rate, kind, seed, { own = false } = {}) {
    this.rate = rate; this.kind = kind; this.own = own; this.noise = new Noise(seed * 31 + 7);
    this.string = new Bowed(rate, seed * 13 + 5); this.finger = null; this.seed = seed;
    const r = () => this.noise.next();
    // (Who this is: how true, how late, how wide and fast the hand rocks, how bright the string.)
    this.true = own ? 5 * r() : 0; this.late = own ? r() : 0; this.wide = 1 + (own ? 0.35 : 0.1) * r(); this.fast = 1 + (own ? 0.1 : 0.03) * r(); this.bright = own ? 0.3 * r() : 0;
    this.amp = 0; this.on = false; this.wait = -1; this.turn = r() * 0.5 + 0.5; this.drift = this.lean = this.shake = this.quake = this.far = 0; this.left = 0; this.t = 0;
    this.pitch = this.from = 60; this.glide = 0; this.e = null; this.way = null; this.dip = 0; this.stroke = 0;
  }
  /** `way`: { slur, on, late }: under the bow of the one before; goes on into the next; so many seconds late. */
  note(e, way) {
    const { rate } = this;
    if (this.wait >= 0) this.start();
    this.next = e; this.how = way;
    this.wait = Math.max(0, Math.round((way.late + (this.own ? Math.max(0, 0.006 + (0.7 * this.late + 0.5 * this.noise.next() + 0.35) * clamp(0.02 + 0.055 * (e.n / rate), 0.012, 0.1)) : 0)) * rate));
    if (this.wait < 1) this.start();
  }
  start() {
    const { rate, kind, noise, string } = this, e = this.next, way = this.how, r = () => noise.next();
    this.wait = -1;
    const was = this.on && this.amp > 0.02 && this.left > -0.06 * rate, before = this.e;
    this.e = e; this.way = way; this.left = e.n; this.t = 0;
    const vel = clamp(e.vel * (e.hard ? 1.12 : 1), 0.05, 1);
    this.vel = vel; this.tone = e.tone ?? "";
    this.even = this.box.evens(hz(e.midi));
    this.off = this.true + (this.own ? 4 : 2.5) * r();
    if (this.tone === "pizz") {
      this.finger ??= new Plucked(rate, hz(kind.strings[0] - 5), this.seed + 77);
      const { ring, dull, where } = kind.pizz, over = clamp((e.midi - kind.strings[0]) / 36, 0, 1.3);
      this.finger.pluck({ hz: hz(e.midi + this.off / 100), vel: 1.1 * this.even * vel ** 1.3 * (1 + 0.08 * r()), ring: ring * 2 ** (-1.4 * over) * (1 + 0.15 * r()), dull: dull * (1 - 0.35 * vel) * (1 - 0.6 * over), tip: 1.2 - 0.8 * vel, where: where * (1 + 0.25 * r()), thud: 0.5 });
      this.finger.out = Math.exp(-1 / (rate * 60)); this.on = true;
      if (this.amp > 0) this.left = 0;
      return;
    }
    const s = stringOf(kind, e.midi), up = e.midi - kind.strings[s];
    // (No finger is on the lowest note there is, so none can rock it; and the further up a string, the
    // wider the same hand rocks: some 3 cents at the nut, 16 half way, 30 beyond, on cellos, Hu and others 2025.)
    this.free = up < 0.3 && (s === 0 || e.n < 0.25 * rate); this.reach = 0.62 + 0.75 * (1 - 2 ** (-Math.max(0, up) / 12));
    this.sharp = kind.apart * (s - (kind.strings.length - 1) / 2) - 0.018 * Math.min(up, 24) + this.bright;
    const long = e.n / rate;
    this.long = this.held = long;
    this.slurred = was && (way.slur || before?.slide) && this.tone === "" && !e.hard; this.crossed = !was && !!way.crossed;
    if (this.slurred) {
      // (A finger falls, or slides: the bow knows nothing of it but a breath less weight.)
      const far = Math.abs(e.midi - this.pitch);
      this.from = this.pitch; this.glided = 0;
      this.glide = before?.slide ? Math.min(0.05 + 0.008 * far, long * 0.5) : 0.006 + 0.004 * Math.abs(r());
      this.dip = before?.slide ? 0.1 : 0.22; string.rough = Math.max(string.rough, 0.1);
      this.quiet = 0.7;
      return;
    }
    this.from = e.midi - (was ? 0 : 0.12 * Math.abs(r())); this.glide = was ? 0.004 : 0.035; this.glided = 0;
    if (was) this.dip = 0.72; else if (!this.on || this.amp < 0.003) this.amp = 0;
    this.quiet = this.tone === "spic" ? 0.3 : clamp(long * 4, 0.25, 0.7);
    // How long the string takes to come: a hard or a short stroke bites, a soft long one is let in.
    const bite = clamp(1.25 * vel - 0.15 + (e.hard ? 0.3 : 0) + (long < 0.3 ? 0.3 : 0) + (this.tone === "spic" ? 0.5 : 0), 0, 1);
    this.bite = bite;
    // (Under a bow that bites the top is there first, under a soft one last.)
    if (!was) string.corner = 300 + 1.3 * bite * kind.corner;
    this.rise = clamp(kind.speaks * (this.own && long > 0.7 ? 1.5 : 1) * (1.05 - 0.95 * bite) * (1 + 0.2 * r()), 0.004 + 1.1 / hz(e.midi), Math.max(0.012, long * 0.35));
    this.settle = clamp(11 / hz(e.midi), 0.012, 0.13) * (1.2 - 0.5 * bite) * (1 + 0.3 * r());
    // Of real starts 44 in 100 are right from the first letting go; the others let go twice a period for up to 90 ms,
    // more so the softer, or, never when soft, hold on too long, up to 50 ms (Guettler and Askenfelt, 1694 of them).
    const lot = 0.5 + 0.5 * r(), harsh = 0.28 * clamp((vel - 0.4) * 2.2, 0, 1) + (e.hard ? 0.3 : 0);
    string.rough = string.creak = 0;
    if (lot < harsh) { string.creak = 0.5 + 0.3 * r(); this.settle = Math.min(0.016, 3 / hz(e.midi)); }
    else if (lot > harsh + 0.44) string.rough = 0.6 + 0.3 * r();
    else string.rough = 0.12;
    this.scratch = 0.4 + 2.2 * bite;
    this.stroke = 0; this.on = true;
    if (this.crossed) {
      // (The bow leans over, moving all the while: the weight grows, the string at first lets go twice, and no start is heard: Woodhouse, euphonics 9.9.)
      this.rise = clamp(0.03 * (1 + 0.3 * r()), 0.004, long * 0.3); string.rough = 0.45; string.creak = 0; this.scratch = 0.5; string.corner = kind.corner * 0.7; this.quiet = 0.5; this.waits = 0.05;
    }
    string.tap = (was || this.crossed ? 0.03 : 0.1) * this.even * vel ** 1.5 * (0.3 + 0.7 * bite) * (1 + 0.4 * r());
    if (this.tone === "spic") this.held = Math.min(long, 0.05 + 0.035 * (1 - vel) + 2.5 / hz(e.midi));
    this.waits = 0.16 + 0.14 * Math.abs(r());
  }
  /** The bow leaves this string for another: it goes on by itself. */
  lift() { this.left = Math.min(this.left, 0); this.held = 0; this.way = { ...this.way, on: false }; if (this.wait >= 0) this.wait = -1; }
  /** The hands, `n` samples on. */
  look(n) {
    const { rate, kind, noise, string, e } = this, dt = n / rate;
    const t = (this.t += n) / rate;
    this.left -= n;
    // Nothing is ever quite still: how far off, how heavy.
    this.drift += (noise.next() - this.drift) * 0.004 * (n / LOOK);
    this.lean += (noise.next() - this.lean) * 0.012 * (n / LOOK);
    this.shake += (noise.next() - this.shake) * 0.05 * (n / LOOK); this.quake += (this.shake - this.quake) * 0.05 * (n / LOOK);
    this.far += (noise.next() - this.far) * 0.006 * (n / LOOK);
    string.place = 0.115 * (1 - 0.2 * this.vel) * (1 + clamp(3.5 * this.far, -0.4, 0.4));
    // Its pitch: where the finger is, how it rocks once it has settled.
    this.glided += dt;
    const g = clamp(this.glided / this.glide, 0, 1);
    this.pitch = this.from + (e.midi - this.from) * g * g * (3 - 2 * g);
    const [usual, wide] = kind.rock;
    const often = e.wob ? e.wob * this.beat : usual * this.fast * (0.92 + 0.12 * this.vel + 0.9 * this.drift);
    this.turn += often * dt; if (this.turn > 8) this.turn -= 8;
    const held = this.slurred && this.long > 0.3 ? t + 0.1 : t;
    const rocks = this.long > 0.28 && this.tone === "" && !this.free ? clamp((held - this.waits) / 0.45, 0, 1) * clamp(0.45 + 0.65 * this.vel, 0, 1.1) * clamp(1 + 3 * this.lean, 0.5, 1.5) : 0;
    const rock = rocks * wide * this.wide * this.reach * (sine(this.turn + 1) + 0.12 * sine(2 * this.turn + 1.2));
    const bend = e.bend ? e.bend * clamp((t / this.long - 0.4) / 0.5, 0, 1) : 0;
    string.hz = hz(this.pitch + bend + (this.off * Math.exp(-t / 0.35) + this.true + rock - 0.12 * rocks * wide + 9 * this.drift) / 100);
    // The arm: in, a swell, and away.
    const loud = this.even * this.vel ** 1.55;
    let to, takes;
    const goes = this.way.on && this.left > -0.05 * rate && this.tone === "";
    if (t < this.held || goes) {
      const x = clamp(t / this.long, 0, 1), swell = this.long > 0.7 && !this.slurred ? 0.74 + 0.26 * sine(0.02 + 0.42 * x) : 1;
      // (A soft long note is let in: a third of itself at first, all of it after half a second.)
      const shy = this.long > 0.7 ? (this.own ? 0.8 : 0.62) * (1 - this.bite) : 0.2, near = 1 - shy + shy * clamp(t / (this.rise * 2.5 + (this.long > 0.7 ? (this.own ? 0.6 : 0.35) : 0.02)), 0, 1);
      to = loud * swell * (this.slurred ? 1 : near) * clamp(1 + 3.2 * this.lean, 0.5, 1.6);
      takes = this.slurred ? 0.03 : this.rise * 0.55;
      if (this.tone === "trem") {
        this.stroke += dt * (12.5 - (kind.speaks - 0.17) * 40) * (this.fast + 0.25 * this.quake);
        if (this.stroke >= 1) { this.stroke -= 1; this.dip = 0.65; string.rough = 0.3; this.quiet = 0.8; this.up = !this.up; this.pull = 0.85 + 0.2 * noise.next(); }
        to *= (this.up ? 0.88 : 1) * (this.pull ?? 1) * 1.1; takes = 0.012;
      } else if (this.tone === "spic") { to *= 1.5; takes = 0.016; }
    } else {
      // (The bow is off, or stands: the string goes on for as long as it does.)
      to = 0; takes = (kind.rings / 6.9) * 2 ** ((kind.strings[0] + 12 - e.midi) / 30);
      if (this.free) takes *= 2; else if (this.tone === "spic") takes *= 1.5; else if (this.amp > loud * 0.55) takes *= 0.6;
      if (this.amp < 4e-5) { this.on = false; this.amp = 0; }
    }
    if (this.dip > 0.01) { to *= 1 - this.dip; takes = Math.min(takes, 0.009); this.dip *= Math.exp(-dt / 0.016); }
    this.amp += (to - this.amp) * (1 - Math.exp(-dt / takes));
    string.loud = this.amp * (1 + 0.5 * this.quake);
    // How sharp the corner is: by the weight, by the string; on a string left alone the top goes first.
    const weight = (kind.slope ?? 2.3) * (this.vel - 0.62) + 4 * this.lean + 0.35 * (this.amp / (loud + 1e-9) - 0.9), bows = to > 0;
    const want = kind.corner * 2 ** (weight + this.sharp - (this.tone === "spic" ? 0.6 : 0)) * (bows ? 1 : 0.45);
    string.corner += (want - string.corner) * (1 - Math.exp(-dt / (bows ? 0.008 + this.rise * 0.6 : 0.05)));
    const s = Math.exp(-dt / this.settle);
    string.rough = bows ? string.rough * s : 0; string.creak = bows ? string.creak * s : 0; this.scratch *= Math.exp(-dt / (0.012 + this.settle * 0.5));
    string.uneven = 0.0009 + 0.0007 * (1 - this.vel) + 0.02 * string.rough;
    string.hiss = bows ? kind.hiss * (1.5 - 0.7 * this.vel + 5 * this.scratch * this.quiet + 2 * this.dip) : 0;
  }
  run(out, from, to) {
    for (let i = from; i < to;) {
      if (this.wait >= 0 && this.wait <= 0) this.start();
      let n = Math.min(LOOK, to - i);
      if (this.wait > 0) { n = Math.min(n, this.wait); this.wait -= n; }
      if (this.on && this.tone !== "pizz" || this.amp > 4e-5) { this.look(n); this.string.run(out, i, i + n); }
      if (this.finger?.on) this.finger.run(out, i, i + n);
      i += n;
    }
  }
  get sounds() { return this.wait >= 0 || (this.on && this.tone !== "pizz") || this.amp > 4e-5 || !!this.finger?.on; }
}

/** Which line each note is on, and which go under one bow (a map from each event to `{ line, slur, on, ... }`). */
export function bowings(events, { rate, bpm }) {
  const ways = new Map(), beat = (60 * rate) / bpm, near = 0.02 * rate;
  const all = events.filter((e) => e.midi !== undefined).sort((a, b) => a.f - b.f || b.midi - a.midi);
  const lines = Array.from({ length: LINES }, () => ({ end: -1e9, last: null, bow: 0 }));
  for (let i = 0; i < all.length;) {
    let j = i;
    while (j < all.length && all[j].f - all[i].f < 2) j++;
    const free = new Set(lines);
    for (let k = i; k < j; k++) {
      const e = all[k];
      const cost = (l) => (l.last === null ? 40 : l.end > e.f + near ? 1000 + l.end - e.f : e.f - l.end < near ? Math.abs(l.last.midi - e.midi) : 60);
      const line = [...free].reduce((a, b) => (cost(b) < cost(a) ? b : a));
      free.delete(line);
      const { last } = line, joined = last && Math.abs(e.f - line.end) <= near && !(e.tone || last.tone);
      const place = e.f / beat, on = (n) => Math.abs(place / n - Math.round(place / n)) * n < 0.02;
      const long = e.n / beat, quick = Math.min(long, last ? last.n / beat : 9) <= 0.55;
      // A new bow for a note struck hard or said again, for a long one, and where the bow is spent;
      // quick ones go by the beat, or each its own when it is hot.
      const slur = !!joined && (last.slide || (!e.hard && e.midi !== last.midi && line.bow + long <= 4.01 && !on(4) && Math.abs(e.midi - last.midi) <= 12
        && (quick ? !on(1) && !(e.heat > 0.85 && long < 0.3) : long <= 1.6 && !(on(2) && line.bow >= 1.9))));
      line.bow = slur ? line.bow + long : long;
      if (joined) ways.get(last).on = true;
      ways.set(e, { line: lines.indexOf(line), slur, on: false, many: j - i, order: j - 1 - k, late: 0 });
      line.last = e; line.end = e.f + e.n;
    }
    i = j;
  }
  return ways;
}

const bowed = (name, many, { mute = false, seed = 1, ...strip }, plain) => player(({ rate, bpm }) => {
  const kind = KINDS[name];
  if (!kind) throw new RangeError(`no strings "${name}" (there are ${Object.keys(KINDS).join(", ")})`);
  const sides = many > 1 ? 2 : 1;
  // (The box with a mute on it is another box: made when it is first asked for.)
  const boxes = [null, null];
  const box = (muted) => (boxes[+muted] ??= Array.from({ length: sides }, (_, k) => ({
    x: new Float64Array(128), body: new Body(rate, name, seed + 11 * k, { mute: muted, wide: many > 1 ? 0.9 : 0.45, pan: many > 1 ? k - 0.5 : 0 }),
  })));
  // (One alone has two strings to a line, so that the one left can ring on under the next.)
  const lines = Array.from({ length: LINES }, (_, l) => Array.from({ length: many === 1 ? 2 : many }, (_, k) => new Arm(rate, kind, seed * 97 + l * 17 + k * 5 + 1, { own: many > 1 })));
  for (const l of lines) for (const a of l) { a.beat = bpm / 60; a.muted = mute; a.side = 0; }
  lines.forEach((l) => l.forEach((a, k) => (a.side = k % sides)));
  box(mute);
  let ways = new Map(), turn = 0;
  const under = lines.map(() => 0);
  const seen = { pitch: 0, on: 0 };
  return {
    seen,
    ready(events) { ways = bowings(events, { rate, bpm }); if (!mute && events.some((e) => e.mute)) box(true); },
    note(e) {
      const way = ways.get(e) ?? { line: turn++ % LINES, slur: false, on: false, many: 1, order: 0, late: 0 };
      // (One bow lies on two strings: of three or four the low ones are first. A section shares them out.)
      if (many === 1 && way.many > 2) way.late = way.order * 0.016;
      const share = many === 1 ? 1 : Math.max(2, Math.round(many / way.many));
      let who = lines[way.line].slice(0, share);
      if (many === 1) {
        const pair = lines[way.line], now = pair[under[way.line]], from = now.e?.midi;
        if (now.sounds && from !== undefined && !now.e.slide && stringOf(kind, from) !== stringOf(kind, e.midi)) {
          way.crossed = way.slur && now.amp > 0.02;
          now.lift(); under[way.line] ^= 1;
        }
        who = [pair[under[way.line]]];
      }
      who.forEach((a) => { a.muted = mute || !!e.mute; a.box = box(a.muted)[a.side].body; a.note(e, way); });
      seen.pitch = e.midi; seen.on = 1;
    },
    run(L, R, from, to) {
      for (; from < to; from += 128) {
        const n = Math.min(128, to - from);
        for (const b of boxes) if (b) for (const s of b) { s.x.fill(0, 0, n); s.fed = false; }
        let any = false;
        for (const l of lines) for (const a of l) if (a.sounds) { const s = box(a.muted)[a.side]; a.run(s.x, 0, n); s.fed = any = true; }
        for (const b of boxes) if (b) for (const s of b) if (s.fed || s.body.quiet < rate * 0.1) s.body.run(s.x, L, R, from, from + n);
        if (!any) seen.on *= 0.9;
      }
    },
  };
}, { ...plain, ...strip });

/** A violin alone. */
export const violin = (strip = {}) => bowed("violin", 1, strip, { octave: 4, level: -7, trim: -1.5, room: -12, cut: 150 });
export const viola = (strip = {}) => bowed("viola", 1, strip, { octave: 4, level: -7, trim: -3.5, room: -12, cut: 100 });
export const cello = (strip = {}) => bowed("cello", 1, strip, { octave: 3, level: -7, room: -13, cut: 50 });
export const contrabass = (strip = {}) => bowed("contrabass", 1, strip, { octave: 2, level: -7, trim: -11, room: -15, cut: 30 });
/** Two strings, a skin, and the bow between them. */
export const erhu = (strip = {}) => bowed("erhu", 1, strip, { octave: 5, level: -7, trim: -5, room: -12, cut: 180 });
/** A section of `violin`, `viola`, `cello` or `contrabass`: `players` of them. */
export const strings = (kind = "violin", { players = 8, ...strip } = {}) => bowed(kind, players, strip, { octave: { violin: 4, viola: 4, cello: 3, contrabass: 2 }[kind] ?? 4, level: -9, trim: { violin: -9, viola: -9.5, cello: -7, contrabass: -19 }[kind] - 10 * Math.log10(players / 8), room: -9, cut: 30 });
