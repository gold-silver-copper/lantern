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
import { Noise, Wander, asks, chosen, clamp, hz, keep, player, sine, sown } from "./dsp.js";

/** Samples from one look at the hands to the next. */
const LOOK = 32;
/** How many notes one player or section holds at once. */
const LINES = 6;

// `strings` are the open ones. `corner` is how sharp the string's corner is under a plain
// bow (Hz), for the string in the middle; `apart` octaves more for each string up.
// `speaks` and `rings` are seconds: how long a soft start takes, how long the string goes
// on. `rock` is a vibrato's times a second and its cents to each side.
//
// `db` is what the box passes on at each sixth of an octave from `low` Hz: fitted to the
// partials (less a saw's own) of some 250 notes each, all strings, pp to ff, of the
// University of Iowa's instruments (a violin's: the mean of two). The air's mode and the
// box's first ones are where they are known to be: 280, 450 and 550 Hz on a violin.
//
// `strip` is how one alone stands, `section` the trim of eight of them.
export const KINDS = {
  violin: {
    strings: [55, 62, 69, 76], corner: 3800, apart: 0.32, speaks: 0.17, rings: 0.4, rock: [5.7, 16], hiss: 0.013, pizz: { ring: 0.75, dull: 0.16, where: 0.22 },
    low: 180, db: [-24, -24, -17, -2, 6, 1, 1, 2, 3, -2, 2, -3, -1, 5, 1, -4, 1, -3, -1, 1, 1, 6, 6, 2, 2, 1, 1, 1, -2, -5, -8, -10, -12, -14, -16, -18, -19, -20, -22],
    strip: { octave: 4, trim: -1.5, cut: 150 }, section: -9,
  },
  viola: {
    strings: [48, 55, 62, 69], corner: 2900, apart: 0.36, speaks: 0.19, rings: 0.5, rock: [5.4, 15], hiss: 0.011, pizz: { ring: 1.0, dull: 0.2, where: 0.22 },
    low: 125, db: [-24, -34, -30, -20, -10, -2, -6, -6, -3, 4, -1, 0, -3, -5, -2, 5, 5, 2, 2, -1, 0, 7, 3, 4, 9, 4, -1, -3, -3, -9, -12, -15, -17, -19, -22, -24, -26, -28, -30, -32, -31, -31],
    strip: { octave: 4, trim: -3.5, cut: 100 }, section: -9.5,
  },
  cello: {
    strings: [36, 43, 50, 57], corner: 2300, apart: 0.36, speaks: 0.2, rings: 0.7, rock: [5.2, 14], hiss: 0.009, pizz: { ring: 1.7, dull: 0.26, where: 0.2 },
    low: 64, db: [-21, -26, -21, -7, -7, -13, -12, -12, -10, -1, 1, -4, -8, -3, -4, -3, 6, -2, -2, -2, -4, 1, 3, 5, 1, 2, 3, 0, 4, 5, 5, 0, -2, -7, -11, -14, -14, -17, -19, -18, -20, -21, -22, -26, -28, -27, -27],
    strip: { octave: 3, room: -13, cut: 50 }, section: -7,
  },
  contrabass: {
    strings: [24, 28, 33, 38, 43], corner: 1700, apart: 0.25, speaks: 0.24, rings: 1.1, rock: [4.8, 11], hiss: 0.007, pizz: { ring: 3, dull: 0.36, where: 0.2 },
    low: 38, db: [-5, -3, 2, 8, 15, 17, 15, 15, 21, 22, 17, 14, 14, 15, 17, 15, 5, 4, 6, 8, 8, 11, 8, 1, 0, -3, -1, 3, 3, 2, -1, 1, -1, 3, -1, -2, -4, -6, -7, -8, -7, -7, -9, -11, -9, -11, -11, -11, -12, -12, -12, -12],
    strip: { octave: 2, trim: -11, room: -15, cut: 30 }, section: -19,
  },
  // (An erhu's hair runs between its two strings and never leaves them; its finger has no board under it, and rocks far.
  // Its box is drawn, not measured: a small one behind a skin has little under its first resonance near 400 Hz, a broad
  // hill where the voice has its own, from 700 to 1500, a second near 3 kHz, and is as nasal as that sounds.)
  erhu: {
    strings: [62, 69], corner: 4200, apart: 0.35, speaks: 0.12, rings: 0.3, rock: [5.8, 34], hiss: 0.02, pizz: { ring: 0.5, dull: 0.25, where: 0.2 },
    low: 220, db: [-20, -15, -9, -3, 3, 6, 3, 1, 4, 7, 9, 8, 9, 7, 3, 0, -2, -3, 0, 4, 5, 3, -1, -5, -9, -12, -15, -17, -20, -23, -25, -27, -29, -31, -33, -34],
    strip: { octave: 5, trim: -5, cut: 180 }, section: -12,
  },
};

// One alone and one of many. `unlike` is how far each may be from the usual: how true (cents), how late (seconds), how
// wide and how fast the hand rocks, how bright the string (octaves). `misses` is how far a finger lands from its note
// (cents). A long note is let in: `eases` times as slowly, and when soft less by `shy` at first, for `opens` seconds.
// `boxes` are where they stand, `wide` how wide one is, `rolls` the seconds from string to string of a chord of three or
// four: one bow lies on two, and the low ones are first; many share them out.
const ALONE = { unlike: [0, 0, 0.1, 0.03, 0], waits: 0, misses: 2.5, eases: 1, shy: 0.62, opens: 0.35, boxes: [0], wide: 0.45, rolls: 0.016 };
// (Orchestral string section spread: +-10 cents, ~35 ms onset spread, independent drift and vibrato: Patynen 2011.)
const AMONG = { unlike: [11, 0.024, 0.35, 0.14, 0.35], waits: 0.038, misses: 6, eases: 1.5, shy: 0.8, opens: 0.6, boxes: [-0.68, 0.68], wide: 0.9, rolls: 0 };

// The ways to play a note, against a plain stroke: how much more it bites, how many octaves duller and how many times
// louder it is, and, where it says so, in how many seconds the bow gets there, how much of its scratch is heard and how
// much longer the string rings. A word of somebody else's is a plain stroke.
const STROKE = { bites: 0, dulls: 0, louder: 1 };
const TONES = {
  long: { ...STROKE, sings: true },
  trem: { ...STROKE, turns: true, louder: 1.1, takes: 0.012 },
  spic: { ...STROKE, bounces: true, bites: 0.5, dulls: 0.6, louder: 1.5, takes: 0.016, scratch: 0.3, rings: 1.5 },
  pizz: { ...STROKE, plucked: true },
};

/** What a bowed player can be asked for. */
const CAN = {
  force: "the weight of the arm: louder and brighter",
  bright: "where the bow lies: over the fingerboard, dark, to beside the bridge, all edge",
  rock: "how wide the hand rocks, and a little faster; -1 not at all",
  tone: Object.keys(TONES),
};

/** `x` on its way to `to`: 63 parts in 100 of it in `s` seconds, looked at `often` times a second. */
const towards = (x, to, s, often) => to + (x - to) * keep(s, often);

/** One string under one hand and one arm. */
class Arm {
  // The note it plays and the one it waits for, as `bowings` read them; the samples to wait, and those since it began.
  now = null; next = null; wait = Infinity; t = 0;
  // Whether the bow is at the string, how loud that is, and what a new stroke or finger takes off it for a moment.
  on = false; amp = 0; dip = 0;
  // Where the finger is; how far on the rocking hand and the bow of a tremolo are, which way that goes, how hard this time.
  pitch = 60; stroke = 0; up = false; pull = 1;
  // Hands are never quite still: how far off the pitch is, how heavy the arm, how the bow shakes, and where it lies.
  drift = 0; wander = 0; heldOff = 0; lean = 0; shake = 0; quake = 0; far = 0;

  constructor(rate, beat, kind, who, seed, seat = 0, many = 1) {
    this.rate = rate; this.beat = beat; this.kind = kind; this.who = who; this.noise = new Noise(seed * 31 + 7);
    this.string = new Bowed(rate, seed * 13 + 5); this.finger = new Plucked(rate, hz(kind.strings[0] - 5), seed + 77);
    [this.true, this.late, this.wide, this.fast, this.bright] = who.unlike.map((by) => by && by * this.noise.next());
    this.turn = 0.5 + 0.5 * this.noise.next();
    // The frame of the song he is at; of the note that sounds how much was over (seconds) when he came to it, and how long all of it is.
    this.at = 0; this.seed = seed; this.past = 0; this.whole = 1;
    if (many > 1) {
      // (Stratify intonation and entry across both boxes so a section never clusters by draw.)
      const pSlot = (((seat * 5 + 2) % many) + 0.5) / many - 0.5;
      const tSlot = (((seat * 3 + 1) % many) + 0.5) / many - 0.5;
      this.true = who.unlike[0] * (1.8 * pSlot + 0.25 * this.noise.next());
      this.late = who.unlike[1] * (1.8 * tSlot + 0.3 * this.noise.next());
      this.drifts = new Wander(rate, seed, 0.167, 0.0258); this.wanders = new Wander(rate, seed + 1e6, 0.74, 0.0122);
    }
  }
  /** A note as `bowings` read it, on that box, so many seconds late. */
  note(next, body, late) {
    const { rate, who } = this;
    this.body = body;
    if (this.wait < Infinity) this.start();
    this.next = next; this.at = next.e.f ?? 0;
    // (Among many, what he does to a note he does to it wherever one has come from.)
    if (who.waits) this.noise.s = sown(next.e, this.seed);
    const dur = (next.e.whole ?? next.e).n / rate, tight = clamp(dur / 0.3, 0.35, 1) * (1.2 - 0.5 * clamp(next.e.vel ?? 0.7, 0.05, 1));
    const spread = who.waits ? Math.min(0.18 * dur, Math.max(0, who.waits + this.late + 0.022 * (this.noise.next() + this.noise.next())) * tight) : 0;
    this.wait = Math.max(0, Math.round((late + spread) * rate));
    if (!this.wait) this.start();
  }
  start() {
    const { rate, kind, who, noise, string, now: before, next: now } = this, { e } = now, r = () => noise.next();
    const all = e.whole ?? e, long = (this.whole = all.n / rate), f = hz(e.midi), tone = TONES[e.tone ?? "long"] ?? STROKE, vel = clamp(e.vel * (e.hard ? 1.12 : 1), 0.05, 1);
    const was = this.on && this.amp > 0.02 && this.t < before.e.n + 0.06 * rate, slides = before?.e.slide;
    this.past = (e.f - all.f) / rate || 0;
    if (who.waits) { noise.s = sown(e, this.seed + 1e6); string.noise.s = sown(e, this.seed + 2e6); }
    this.now = now; this.wait = Infinity; this.t = 0; this.tone = tone; this.vel = vel; this.from = this.pitch;
    this.even = this.body.evens(f);
    this.off = this.true + who.misses * r();
    this.heldOff = who.waits ? who.misses * r() : 0;
    if (tone.plucked) {
      const { ring, dull, where } = kind.pizz, over = clamp((e.midi - kind.strings[0]) / 36, 0, 1.3);
      this.finger.pluck({ hz: hz(e.midi + this.off / 100), vel: 1.1 * this.even * vel ** 1.3 * (1 + 0.08 * r()), ring: ring * 2 ** (-1.4 * over) * (1 + 0.15 * r()), dull: dull * (1 - 0.35 * vel) * (1 - 0.6 * over), tip: 1.2 - 0.8 * vel, where: where * (1 + 0.25 * r()) });
      // (The bow is off: what it left goes on by itself.)
      this.held = 0;
      return;
    }
    // Which string: the highest that is not over the note. The further up it is stopped, the duller.
    const s = Math.max(0, kind.strings.findLastIndex((open) => open <= e.midi));
    this.sharp = kind.apart * (s - (kind.strings.length - 1) / 2) - 0.018 * Math.min(e.midi - kind.strings[s], 24) + this.bright;
    this.held = tone.bounces ? Math.min(long, 0.05 + 0.035 * (1 - vel) + 2.5 / f) : e.n / rate;
    this.slurred = was && (now.slur || slides) && tone.sings && !e.hard;
    if (this.slurred) {
      // (A finger falls, or slides: the bow knows nothing of it but a breath less weight.)
      this.glide = slides ? Math.min(0.05 + 0.008 * Math.abs(e.midi - this.pitch), long * 0.5) : 0.006 + 0.004 * Math.abs(r());
      this.dip = slides ? 0.1 : 0.22; string.rough = Math.max(string.rough, 0.1); this.quiet = 0.7;
      return;
    }
    // How long the string takes to come: a hard or a short stroke bites, a soft long one is let in.
    const bite = (this.bite = clamp(1.25 * vel - 0.15 + (e.hard ? 0.3 : 0) + (long < 0.3 ? 0.3 : 0) + tone.bites, 0, 1));
    this.from = e.midi; this.glide = 0.004;
    if (who.waits) this.turn = 0.5 + 0.5 * r();
    if (was) this.dip = 0.72;
    else {
      this.from -= 0.12 * Math.abs(r()); this.glide = 0.035;
      // (A string that is still begins at one place, whatever it last did.)
      if (this.amp < 0.003) { this.amp = 0; if (who.waits) { string.phase = 0.5; string.next = 1; string.early = string.gone = 0; } }
      // (Under a bow that bites the top is there first, under a soft one last.)
      string.corner = 300 + 1.3 * bite * kind.corner;
    }
    this.rise = clamp(kind.speaks * (long > 0.7 ? who.eases : 1) * (1.05 - 0.95 * bite) * (1 + 0.2 * r()), 0.004 + 1.1 / f, Math.max(0.012, long * 0.35));
    this.settle = clamp(11 / f, 0.012, 0.13) * (1.2 - 0.5 * bite) * (1 + 0.3 * r());
    string.rough = 0.35 + 0.5 * bite + 0.15 * r();
    string.tap = (was ? 0.03 : 0.1) * this.even * vel ** 1.5 * (0.3 + 0.7 * bite) * (1 + 0.4 * r());
    this.scratch = 0.4 + 2.2 * bite; this.quiet = tone.scratch ?? clamp(long * 4, 0.25, 0.7);
    this.waits = 0.16 + 0.14 * Math.abs(r());
    this.stroke = 0; this.on = true;
  }
  /** A step of what is never still: `by` is how quick it is. */
  strays(x, by) { return x + (this.noise.next() - x) * by; }
  /** The hands, `n` samples on. */
  look(n) {
    const { rate, kind, who, string, vel, tone, slurred, now: { e, goes } } = this, { how = {} } = e, often = rate / n, part = n / LOOK;
    this.t += n;
    const t = this.t / rate, long = e.n / rate, slow = this.whole > 0.7, over = (t + this.past) / this.whole;
    const force = asks(how.force, t / long), edge = asks(how.bright, t / long), rocking = asks(how.rock, t / long);
    if (who.waits) { this.drift = this.drifts.at(this.at); this.wander = this.wanders.at(this.at); }
    else this.drift = this.strays(this.drift, 0.004 * part);
    this.lean = this.strays(this.lean, 0.012 * part);
    this.shake = this.strays(this.shake, 0.05 * part); this.quake += (this.shake - this.quake) * 0.05 * part;
    this.far = this.strays(this.far, 0.006 * part);
    string.place = 0.115 * 2 ** (-1.1 * edge) * (1 - 0.2 * vel) * (1 + clamp(3.5 * this.far, -0.4, 0.4));
    // Its pitch: where the finger is, how it rocks once it has settled.
    const g = clamp(t / this.glide, 0, 1), [usual, wide] = kind.rock;
    this.pitch = this.from + (e.midi - this.from) * g * g * (3 - 2 * g);
    this.turn += (e.wob ? e.wob * this.beat : usual * (1 + 0.12 * rocking) * (1 + this.fast) * (0.92 + 0.12 * vel + 0.9 * this.drift)) / often;
    const rocks = this.whole > 0.28 && tone.sings ? wide * clamp((t + (slurred && this.whole > 0.3 ? 0.1 : 0) - this.waits) / 0.45, 0, 1) * Math.min(0.45 + 0.65 * vel, 1.1) * clamp(1 + 3 * this.lean, 0.5, 1.5) : 0;
    const rock = rocks * (1 + rocking * (rocking > 0 ? 1.7 : 1)) * (1 + this.wide) * (sine(this.turn) + 0.12 * sine(2 * this.turn + 0.2)) * (e.midi > kind.strings.at(-1) + 12 ? 1.15 : 1);
    const bend = e.bend ? e.bend * clamp((over - 0.4) / 0.5, 0, 1) : 0;
    string.hz = hz(this.pitch + bend + (this.off * Math.exp(-t / 0.35) + this.true + this.heldOff + rock - 0.12 * rocks + 9 * this.drift + 320 * this.wander) / 100);
    // The arm: in, a swell, and away.
    const loud = this.even * vel ** 1.55, bows = t < this.held || (goes && this.t < e.n + 0.05 * rate);
    let to = 0, takes;
    if (bows) {
      to = loud * 2 ** (1.5 * force) * tone.louder * clamp(1 + 3.2 * this.lean, 0.5, 1.6);
      takes = tone.takes ?? (slurred ? 0.03 : this.rise * 0.55);
      if (!slurred) {
        // (A soft long note is let in: a third of itself at first, all of it after half a second.)
        const shy = slow ? who.shy * (1 - this.bite) : 0.2;
        to *= 1 - shy + shy * Math.min(1, t / (this.rise * 2.5 + (slow ? who.opens : 0.02)));
        if (slow) to *= 0.74 + 0.26 * sine(0.02 + (who.waits ? 0.12 * this.wide : 0) + 0.42 * Math.min(1, over));
      }
      if (tone.turns) {
        // (An arm goes 10 to 14 times a second to and fro, slower on heavier strings; up is weaker than down.)
        this.stroke += ((19.3 - 40 * kind.speaks) * (1 + this.fast + 0.25 * this.quake)) / often;
        if (this.stroke >= 1) {
          this.stroke -= 1; this.up = !this.up; this.pull = (this.up ? 0.88 : 1) * (0.85 + 0.2 * this.noise.next());
          this.dip = 0.65; string.rough = 0.3; this.quiet = 0.8;
        }
        to *= this.pull;
      }
    } else {
      // (The bow is off, or stands: the string goes on for as long as it does.)
      takes = (kind.rings / 6.9) * 2 ** ((kind.strings[0] + 12 - e.midi) / 30) * (tone.rings ?? (this.amp > loud * 0.55 ? 0.6 : 1));
      if (this.amp < 4e-5) { this.on = false; this.amp = 0; }
    }
    if (this.dip > 0.01) { to *= 1 - this.dip; takes = Math.min(takes, 0.009); this.dip *= keep(0.016, often); }
    this.amp = towards(this.amp, to, takes, often);
    string.loud = this.amp * (1 + 0.5 * this.quake);
    // How sharp the corner is: by the weight, by the string; on a string left alone the top goes first.
    const weight = 0.9 * force + 1.2 * edge + 2.3 * (vel - 0.62) + 4 * this.lean + 0.35 * (this.amp / (loud + 1e-9) - 0.9), corner = kind.corner * 2 ** (weight + this.sharp - tone.dulls);
    string.corner = bows ? towards(string.corner, corner, 0.008 + this.rise * 0.6, often) : towards(string.corner, 0.45 * corner, 0.05, often);
    this.scratch *= keep(0.012 + this.settle * 0.5, often);
    string.rough *= bows ? keep(this.settle, often) : 0;
    string.uneven = 0.0009 + 0.0007 * (1 - vel) + 0.02 * string.rough;
    string.hiss = bows ? kind.hiss * (1.5 - 0.7 * vel + 5 * this.scratch * this.quiet + 2 * this.dip) : 0;
  }
  /** The first `n` samples of a block, added to what its box is pushed with. */
  run(n) {
    const { body: { x }, string, finger } = this;
    this.body.quiet = 0;
    for (let i = 0; i < n;) {
      if (!this.wait) this.start();
      const to = i + Math.min(LOOK, n - i, this.wait);
      this.wait -= to - i; this.at += to - i;
      if (this.on) { this.look(to - i); string.run(x, i, to); }
      if (finger.on) finger.run(x, i, to);
      i = to;
    }
  }
  get sounds() { return this.on || this.finger.on || this.wait < Infinity; }
}

/**
 * How a player reads his line: for each event which `line` it is on, whether it goes on under the bow of the one before
 * (`slur`) and into the next (`goes`), how `many` sound with it, and its place among them from the lowest up (`order`).
 */
export function bowings(events, { rate, bpm }) {
  const read = new Map(), beat = (60 * rate) / bpm, near = 0.02 * rate, chords = [];
  for (const e of events.filter((e) => e.midi !== undefined).sort((a, b) => a.f - b.f || b.midi - a.midi)) {
    if (e.f - chords.at(-1)?.[0].f < 2) chords.at(-1).push(e); else chords.push([e]);
  }
  // Each line's last note, as it was read, and the beats its bow has been drawn for.
  const lines = Array.from({ length: LINES }, () => ({ last: null, bow: 0 }));
  for (const chord of chords) chord.forEach((e, k) => {
    // A line that is free, best one that was near just now.
    const gap = ({ last }) => e.f - last.e.f - last.e.n;
    const cost = (l) => (!l.last ? 40 : gap(l) < -near ? 1000 - gap(l) : gap(l) < near ? Math.abs(l.last.e.midi - e.midi) : 60);
    const line = lines.reduce((a, b) => (cost(b) < cost(a) ? b : a)), { last } = line;
    const place = e.f / beat, on = (n) => Math.abs(place / n - Math.round(place / n)) * n < 0.02, long = e.n / beat;
    const joined = last && Math.abs(gap(line)) <= near && !(e.tone || last.e.tone);
    // A new bow for a note struck hard or said again, for a long one, and where the bow is spent;
    // quick ones go by the beat, or each its own when it is hot.
    const slur = joined && (last.e.slide || (!e.hard && e.midi !== last.e.midi && Math.abs(e.midi - last.e.midi) <= 12 && line.bow + long <= 4.01 && !on(4)
      && (Math.min(long, last.e.n / beat) <= 0.55 ? !on(1) && !(e.heat > 0.85 && long < 0.3) : long <= 1.6 && !(on(2) && line.bow >= 1.9))));
    if (joined) last.goes = true;
    line.bow = slur ? line.bow + long : long;
    line.last = { e, line: lines.indexOf(line), slur, goes: false, many: chord.length, order: chord.length - 1 - k };
    read.set(e, line.last);
  });
  return read;
}

const bowed = (kind, many, { mute = false, seed = 1, ...strip }) => player(({ rate, bpm }) => {
  const who = many > 1 ? AMONG : ALONE;
  // The boxes without a mute and with one, which is another box; each made when it is first asked for.
  const boxes = [[], []];
  const box = (muted, side) => (boxes[+muted][side] ??= new Body(rate, kind, seed + 11 * side, { mute: muted, wide: who.wide, pan: who.boxes[side] }));
  const lines = Array.from({ length: LINES }, (_, l) => Array.from({ length: many }, (_, k) => new Arm(rate, bpm / 60, kind, who, seed * 97 + l * 17 + k * 5 + 1, k, many)));
  const seen = { pitch: 0 };
  let read = new Map(), turn = 0;
  return {
    seen,
    ready(events) {
      read = bowings(events, { rate, bpm });
      for (const e of events) who.boxes.forEach((_, side) => box(mute || !!e.mute, side));
    },
    note(e) {
      // (One that is held into the place a song is begun at has been read as all of it.)
      const all = read.get(e.whole ?? e), now = (e.whole && all ? { ...all, e } : all) ?? { e, line: turn++ % LINES, many: 1 };
      lines[now.line].slice(0, Math.max(2, Math.round(many / now.many))).forEach((arm, k) => arm.note(now, box(mute || !!e.mute, k % who.boxes.length), now.many > 2 ? now.order * who.rolls : 0));
      seen.pitch = e.midi;
    },
    run(L, R, from, to) {
      for (; from < to; from += 128) {
        const end = Math.min(from + 128, to);
        for (const line of lines) for (const arm of line) if (arm.sounds) arm.run(end - from);
        for (const some of boxes) for (const body of some) if (body.quiet < rate * 0.1) body.run(L, R, from, end);
      }
    },
  };
}, strip, CAN);

const alone = (kind) => (strip) => bowed(kind, 1, { level: -7, room: -12, ...kind.strip, ...strip });
export const violin = alone(KINDS.violin);
export const viola = alone(KINDS.viola);
export const cello = alone(KINDS.cello);
export const contrabass = alone(KINDS.contrabass);
/** Two strings, a skin, and the bow between them. */
export const erhu = alone(KINDS.erhu);
/** A section of any of them: so many `players`. */
export const strings = (name = "violin", { players = 8, ...strip } = {}) => {
  const kind = chosen(KINDS, name, "strings");
  return bowed(kind, players, { octave: kind.strip.octave, level: -9, trim: kind.section - 10 * Math.log10(players / 8), room: -9, cut: 30, ...strip });
};
