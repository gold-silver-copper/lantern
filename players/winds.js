// Woodwinds, and what they share with the brass (players/brass.js): somebody
// blowing into a tube.
//
// What sounds a tube is a valve (a reed, two lips) or a jet of air, and how
// hard it is blown decides how sharp the corners of its wave are: a soft note
// is nearly a sine, and each harmonic grows faster with the breath than the one
// under it. What is heard of it is what the open holes or the bell let out:
// little under their cutoff, all over it. So a note is worked out once, for ten
// breaths from none to all there is, as one turn of its wave each; and while it
// sounds the breath of its player goes about among them. That one breath is
// everything: it is what the tongue lets go, what vibrato rocks, what wavers
// and what runs out, so the high harmonics come last, shake most and go first
// without being told to.
//
// Where the numbers are from: `body`, `hard`, `first`, `push` and `even` are
// least squares over the harmonics of recorded notes, two instruments of each
// kind (University of Iowa pp, mf and ff; VSCO 2): a few dozen numbers for a
// hundred and more notes. They meet a note's harmonics within 4 to 6 dB, notes
// left out of the fit too, where one flute is 5 from another, one clarinet 8
// and one horn 9. `air` is the noise between those harmonics, of the quieter
// recording. `speaks`, `opens` and `chiff` come of a search over notes that
// test/like/ has not, and are a little quicker than it said, for a player who
// is to be in time. `strays`, `wavers`, `lets` and `vibrato` are set so that a
// note moves and ends as those do.

import { Noise, Poly, Svf, TAU, asks, clamp, hz, on, player, sown } from "./dsp.js";

/** Breaths a note is worked out for, and how far apart they are (0.6 is mezzoforte). */
const BREATHS = 10, APART = 1.2 / (BREATHS - 1);
/** Samples from one look at the player to the next. */
const STEP = 32;
/** Octaves from one point of a `body` to the next. */
const OCTAVES = 0.667;
/** Where `air` is given, in Hz; and after how many samples the noise goes round. */
const AIR = [500, 1000, 2000, 3000, 4000, 6000, 8000, 11000, 15000], ROUND = 65536;
/** The longest a note may be, in seconds, to be slurred to for no other reason than that it touches the last. */
const SHORT = 0.32;

/** Adds up waves in place: number `k` goes round `k` times in the whole length (a fast Fourier transform). */
function turn(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let long = 2; long <= n; long <<= 1) {
    const half = long >> 1, c = Math.cos(TAU / long), s = Math.sin(TAU / long);
    for (let i = 0; i < n; i += long) for (let k = 0, u = 1, v = 0; k < half; k++) {
      const a = i + k, b = a + half, x = re[b] * u - im[b] * v, y = re[b] * v + im[b] * u;
      re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
      const w = u * c - v * s; v = u * s + v * c; u = w;
    }
  }
}

/** Between the points of a line, `x` of them along. */
function along(line, x) {
  const y = clamp(x, 0, line.length - 1.000001), i = Math.floor(y);
  return line[i] + (line[i + 1] - line[i]) * (y - i);
}
/** The dB at `f` between points in Hz, by octaves; past the last it goes on a little. */
export function curve(hertz, dB, f) {
  let i = 0;
  while (i < hertz.length - 2 && f > hertz[i + 1]) i++;
  return dB[i] + (dB[i + 1] - dB[i]) * clamp(Math.log2(f / hertz[i]) / Math.log2(hertz[i + 1] / hertz[i]), 0, 1.5);
}
/** A chance that is the same for the same two numbers: -1 to 1. */
function lot(a, b) { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return 2 * (x - Math.floor(x)) - 1; }
/** `x` after `dt` on its way to `to`, of which it goes 63% in `s` seconds. */
const nearer = (x, to, dt, s) => x + (to - x) * (1 - Math.exp(-dt / s));

/** Harmonic `k` of a note of `f` Hz blown with `breath`, in dB, before a mute. */
function harmonic(kind, k, f, breath) {
  if (kind.law) return kind.law(k, f);
  const up = Math.log2((k * f) / kind.low) / OCTAVES, hard = breath - 0.6;
  // (A tube shut at one end has no even harmonics of its own, up to where its holes let the wave by.)
  const even = kind.even && k % 2 === 0 && f < 450 ? along(kind.even, Math.log2((k * f) / 300)) : 0;
  return along(kind.body, up) + hard * along(kind.hard, up / 2) + (kind.first[k - 1] ?? 0) + hard * (kind.push[k - 1] ?? 0) + even;
}

/** One turn of a note's wave for each breath, one after the other, and one of what goes astray in it. */
function turns(kind, midi, rate, slot = 0) {
  const f = hz(midi), size = f < 180 ? 4096 : 2048, many = Math.min(size / 8, Math.floor(Math.min(16000, rate * 0.4) / f)), at = Math.round(midi);
  const line = new Float32Array((size + 1) * (BREATHS + 1)), re = new Float64Array(size), im = new Float64Array(size);
  // The holes a finger leaves open are not the same for two notes: each has a colour a little its own, and in an ensemble each bore does too.
  const levels = (breath) => Float64Array.from({ length: many + 1 }, (_, k) => {
    const bore = slot && k ? 2.2 * lot(slot, 1) * clamp(Math.log2((k * f) / 800) / 3, -1, 1) + 1.8 * lot(slot, 2 + (k & 3)) : 0;
    return harmonic(kind, k, f, breath) + 1.2 * lot(at, k) + bore + (kind.mute?.(k * f) ?? 0);
  });
  // The phases are those of a tube that rings after each puff: of the least delay for its spectrum.
  const spectrum = levels(0.7);
  for (let k = 0; k < size; k++) re[k] = (Math.LN10 / 20) * spectrum[clamp(Math.min(k, size - k), 1, many)];
  turn(re, im);
  for (let i = 0; i < size; i++) re[i] *= (i % (size / 2) === 0 ? 1 : i < size / 2 ? 2 : 0) / size;
  im.fill(0);
  turn(re, im);
  const late = im.map((x) => -x);
  /** Writes one of the turns, each harmonic as strong as `changed` makes it. */
  const write = (row, breath, changed = (a) => a) => {
    const dB = levels(breath);
    // As loud as another to an ear, which hears little under 200 Hz.
    let heard = 0;
    for (let k = 1; k <= many; k++) { const g = k * f, ear = (g * g) / (g * g + 150 * 150); heard += 10 ** (dB[k] / 10) * ear * ear; }
    const gain = (0.12 / Math.sqrt(heard / 2)) * 10 ** ((kind.loud * (breath - 0.6)) / 20) * clamp(breath / 0.2, 0, 1) ** 1.5;
    re.fill(0); im.fill(0);
    for (let k = 1; k <= many; k++) { const a = changed(gain * 10 ** (dB[k] / 20), k); re[k] = a * Math.cos(late[k]); im[k] = a * Math.sin(late[k]); }
    turn(re, im);
    line.set(re, row * (size + 1)); line[row * (size + 1) + size] = re[0];
  };
  for (let b = 0; b < BREATHS; b++) write(b, b * APART);
  // (No two harmonics stray together: a tenth of each, some up when others are down, the high ones more.)
  write(BREATHS, 0.6, (a, k) => a * kind.strays * Math.min(1, 0.25 + k * 0.2) * lot(k, at + 0.5));
  return { line, size };
}
/** Where a note's turns are at a phase, for a breath (one is `APART`) and for so much gone astray. */
function wave(line, size, phase, breath, stray) {
  const wide = size + 1, x = phase * size, i = x | 0, p = x - i;
  const low = breath < BREATHS - 2 ? breath | 0 : BREATHS - 2, q = low * wide + i, r = BREATHS * wide + i;
  const u = line[q] + (line[q + 1] - line[q]) * p, v = line[q + wide] + (line[q + wide + 1] - line[q + wide]) * p;
  return u + (v - u) * (breath - low) + stray * (line[r] + (line[r + 1] - line[r]) * p);
}

/** The breath's own noise as it is heard through this tube, for a tone of one. */
function rush(kind, rate) {
  const re = new Float64Array(ROUND), im = new Float64Array(ROUND), noise = new Noise(77);
  for (let k = 1; k < ROUND / 2; k++) {
    const f = (k * rate) / ROUND, dB = curve(AIR, kind.air, f) - (f < 400 ? 12 * Math.log2(400 / f) : 0);
    const a = 10 ** (dB / 20) * Math.sqrt(rate / ROUND), t = Math.PI * noise.next();
    re[k] = a * Math.cos(t); im[k] = a * Math.sin(t);
  }
  turn(re, im);
  return Float32Array.from(re);
}

const cast = new Map();
/** What a kind has worked out already: notes and noise are made once. */
function kept(key, make) {
  if (!cast.has(key)) { if (cast.size > 400) cast.delete(cast.keys().next().value); cast.set(key, make()); }
  return cast.get(key);
}

/** Somebody, for one breath: a note, and those slurred to it. */
class Blower {
  // The player: his breath, what gathers behind the tongue, the air beside the note, how far his vibrato has grown, what in him is never still.
  breath = 0.008; gathers = 0.008; air = 0; grown = 0; sway = [0, 0, 0];
  // The sound as it is: the breath, turns a sample, the air, what goes astray. (Where they go to is in `blows`, `pitches`, `hisses`, `strays`.)
  blown = 0; pitch = 0; hiss = 0; stray = 0; phase = 0;
  // The hand at the bell, once there is one, and how open it leaves it (and is to: `opens`).
  hand = null; open = 0; opens = 0;
  // The note that sounds, and the one that is asked for.
  now = null; next = null;
  constructor(kind, rate, { seed = 1, gain = 1, pan = 0, off = 0, late = 0, slot = 0, first = null }) {
    this.kind = kind; this.rate = rate; this.off = off; this.noteOff = 0; this.late = late; this.slot = slot;
    if (slot) {
      const theta = (clamp(pan, -1, 1) + 1) * (Math.PI / 4);
      this.left = gain * 1.26 * Math.cos(theta); this.right = gain * 1.26 * Math.sin(theta);
    } else {
      this.left = gain * Math.min(1, 1 - pan); this.right = gain * Math.min(1, 1 + pan);
    }
    this.noise = new Noise(seed); if (slot) this.noise.s = sown(first, slot);
    this.rocked = 0.25 * (1 + this.noise.next());
    this.rush = kept(`${kind.name}/${rate}`, () => rush(kind, rate)); this.at = Math.floor((this.noise.next() + 1) * 0.5 * ROUND);
    this.pipe = kind.pipe ? new Float32Array(4096) : null;
  }
  /** The next note; before it the tongue is shut for `shut` seconds, if it says so. */
  play(e) {
    // (Among many, what he does to a note he does to it wherever one has come from.)
    if (this.slot) this.noise.s = sown(e, 100 + this.slot);
    const dur = (e.whole ?? e).n / this.rate;
    const extra = this.slot ? Math.min(0.16 * dur, Math.max(0, this.late * (1 + 0.55 * this.noise.next()) + 0.01 * this.noise.next())) : this.late * (1 + 0.4 * this.noise.next());
    this.next = { e, wait: Math.round(((e.shut ?? 0) + extra) * this.rate) };
  }
  /** Lets go of what sounds, in so many seconds. */
  stop(lets) { const { now } = this; if (now) { now.long = Math.min(now.long, now.n); now.lets = lets; } }
  get done() { const { now } = this; return !this.next && now.n >= now.long && this.breath < 5e-5 && this.air < 5e-5; }

  /** The note asked for sounds, tied to the one there is. */
  begin() {
    const { kind, rate, noise, now: last, next: { e } } = this, f = hz(e.midi), key = Math.round(e.midi * 2) / 2, stac = e.tone === "stac";
    const force = clamp(e.vel * (1 + 0.04 * noise.next()) + (e.hard ? 0.1 : 0), 0.05, 1.12);
    // Low notes and soft ones are slower to speak: a tube has to fill, and a soft breath fills it slowly.
    const [quick, low, soft] = kind.speaks;
    const rise = quick * (440 / f) ** low * 2 ** ((0.75 - force) * soft) * (1 + 0.15 * noise.next()) * (e.hard || stac ? 0.65 : 1);
    if (last) this.grown *= 0.7;
    this.now = {
      e, f, force, n: 0, past: (e.f - (e.whole ?? e).f) / rate || 0, turns: kept(`${kind.name}/${rate}/${key}/${this.slot}`, () => turns(kind, key, rate, this.slot)), from: last?.turns,
      long: stac ? Math.min(e.n, Math.round((0.105 + 8 / f) * rate)) : e.n, lets: stac ? 0.022 : kind.lets,
      // (Who has little time says it quicker.)
      rise: Math.min(rise, (0.14 * e.n) / rate + 0.003),
      // Semitones from the note where it begins, slurred, and where it begins, tongued; whether a finger says it anew.
      apart: last ? Math.log2(last.f / f) * 12 : 0, under: last ? 0 : -kind.scoop * (1 + 0.5 * noise.next()) * (e.hard ? 0.5 : 1), flick: kind.flicks && last?.e.midi === e.midi,
      rocks: kind.vibrato[0] * (1 + (this.slot ? 0.14 : 0.05) * noise.next()), waits: kind.vibrato[3] * (1 + 0.25 * noise.next()),
    };
    this.noteOff = this.slot ? 4 * noise.next() : 0;
    if (e.how?.open) this.hand ??= new Svf(rate);
    this.next = null;
  }

  /** What the player does now: the breath, the pitch and the air, for the next few samples. */
  look() {
    const { kind, rate, noise, sway, now } = this, { e, rise } = now, { how = {} } = e, x = now.n / e.n, s = now.n / rate, dt = STEP / rate, held = now.n < now.long, tied = !!now.from;
    for (let k = 0; k < 3; k++) { const r = [1.1, 2.6, 6][k] * dt * 6.2832; sway[k] += Math.sqrt(6 * r) * noise.next() - r * sway[k]; }
    // What he means by it: how hard he blows, and what lips and throat make of the breath.
    const force = clamp(now.force + 0.3 * asks(how.force, x), 0.05, 1.12), airs = asks(how.air, x), rasp = asks(how.grit, x);
    // The breath behind the tongue comes all at once, and the last of it slowly; between slurred notes it gives way a little.
    const short = tied ? kind.dips * Math.exp(-(((s - 0.012) / 0.014) ** 2)) : kind.opens * Math.exp(-s / (3.5 * rise));
    const want = held ? (1 + 0.12 * kind.swell * (Math.exp(-s / 0.25) - 0.4 * clamp((s + now.past) / 3, 0, 1))) * (1 - short) : 0;
    const goes = !held ? now.lets : tied ? 0.008 : rise;
    // (It gathers before it is let go, so a note creeps in and then opens: a real one is 20 dB down for a hundredth of a second or more.)
    if (held && !tied) { this.gathers = nearer(this.gathers, want, dt, goes); this.breath = nearer(this.breath, this.gathers, dt, 0.8 * goes); }
    else this.gathers = this.breath = nearer(this.breath, want, dt, goes);
    this.air = nearer(this.air, held ? 1 : 0, dt, held ? goes * 0.45 : goes);
    // Vibrato comes late, grows, and is never as wide or as quick twice.
    this.rocked += now.rocks * (1 + 0.09 * sway[1]) * dt;
    this.grown += (clamp((s - now.waits) / 0.5, 0, 1) - this.grown) * (dt * 8);
    const rock = Math.sin(6.2832 * this.rocked) * this.grown * (1 + 0.25 * sway[0]);
    const cents = this.off + this.noteOff + kind.vibrato[2] * rock + kind.wavers[1] * (0.7 * sway[1] + 0.5 * sway[2]) + now.under * Math.exp(-s / (0.35 * kind.nods));
    let blown = force * this.breath * (1 + kind.vibrato[1] * rock + kind.wavers[0] * (sway[0] + 0.6 * sway[2])) * (this.slot ? 1 + 0.09 * sway[0] : 1);
    let rough = tied ? 0 : kind.chiff * (0.6 + 0.8 * force) * (e.hard ? 1.6 : 1) * Math.exp(-s / (rise * 1.2));
    let bent = now.apart * Math.exp(-(s + dt) / kind.glides) + (e.bend ?? 0) * clamp((x - 0.3) / 0.6, 0, 1) + kind.slides * asks(how.pitch, x);
    if (rasp > 0) {
      // A growl: the voice shuts the breath off some 75 times a second, and more of it is pushed through, and is heard.
      blown *= 1 + rasp * (0.45 - 1.1 * clamp(0.5 + Math.sin(6.2832 * 75 * s) + 0.2 * sway[2], 0, 1)); rough += 24 * rasp;
    }
    // (A finger off its hole and on again: a fourth or so up, for a twentieth of a second.)
    if (now.flick && s < 0.045) bent += 5;
    if (e.tone === "fall") {
      // Down some three semitones in as many tenths of a second, slowly at first, and by then it is gone (22 falls of a trombone, VSCO 2).
      const gone = clamp((s - Math.max(0.1, (now.long / rate) * 0.5)) / 0.3, 0, 1.12);
      bent -= 2.9 * gone ** 1.5; blown *= 1 - 0.9 * gone ** 1.6;
    }
    if (e.tone === "flutter") {
      // A rolled tongue shuts the breath off some 25 times a second, and never quite evenly.
      const r = Math.sin(6.2832 * 25 * s * (1 + 0.01 * sway[0]));
      blown *= 1 - 0.42 * clamp(0.5 + 0.9 * r + 0.15 * sway[2], 0, 1); rough += 0.6;
    }
    this.blows = clamp(blown, 0, 1.19) / APART;
    this.pitches = (now.f * 2 ** ((bent + cents / 100) / 12)) / rate;
    this.hisses = this.air * force * 10 ** ((kind.airy * (force - 0.6) + kind.breathy * airs * (2 - airs)) / 20) * 0.12 * (1 + 0.12 * sway[2] + rough);
    this.strays = clamp(0.8 * sway[1], -2, 2) * clamp(this.breath, 0, 1);
    if (this.hand) { this.opens = nearer(this.opens, asks(how.open, x), dt, 0.01); this.hand.set(kind.bell * 2 ** (1.3 * this.opens), 1.5); }
  }

  /** The next `n` samples, no more than to the next look. */
  sound(L, R, from, n) {
    const { now, rush, pipe, hand, left, right, kind } = this, { turns: { line, size }, from: old } = now, around = kind.pipe, crosses = kind.crosses / this.rate;
    let { blown, pitch, hiss, stray, phase, at, open } = this, blend = old ? now.n * crosses : 1;
    const still = STEP - (now.n % STEP);
    const db = (this.blows - blown) / still, dp = (this.pitches - pitch) / still, dh = (this.hisses - hiss) / still, ds = (this.strays - stray) / still, dl = (this.opens - open) / still;
    const back = Math.min(4000, Math.round(1 / this.pitches));
    for (const to = from + n; from < to; from++) {
      blown += db; pitch += dp; hiss += dh; stray += ds;
      phase = on(phase, pitch);
      let y = wave(line, size, phase, blown, stray);
      if (blend < 1) { const was = wave(old.line, old.size, phase, blown, stray); y = was + (y - was) * blend; blend += crosses; }
      at = (at + 1) & (ROUND - 1);
      let h = rush[at] * hiss;
      // (Air blown over a tube sounds the tube: what is near its note goes round in it.)
      if (pipe) { h += pipe[(at - back) & 4095] * around; pipe[at & 4095] = h; h *= 1 - 0.5 * around; }
      else h *= 1 + 2.5 * y;
      y += h;
      // (Shut, it leaves what the hollow of the hand rings with; lifted at who listens, a bell lets him have all its top.)
      if (hand) { open += dl; hand.run(y); y += open < 0 ? open * (y - 0.5 * hand.low - hand.band) : open * hand.high; }
      L[from] += y * left; R[from] += y * right;
    }
    this.blown = blown; this.pitch = pitch; this.hiss = hiss; this.stray = stray; this.phase = phase; this.at = at; this.open = open;
    now.n += n;
  }

  run(L, R, from, to) {
    while (from < to) {
      if (this.next?.wait === 0) this.begin();
      const { now, next } = this;
      // (In step with the note, however the blocks fall; its first pitch is where it begins.)
      if (now && now.n % STEP === 0) { this.look(); this.pitch ||= this.pitches; }
      const n = Math.min(to - from, now ? STEP - (now.n % STEP) : Infinity, next ? next.wait : Infinity);
      if (now) this.sound(L, R, from, n);
      if (next) next.wait -= n;
      from += n;
    }
  }
}

/** Whether a note goes on from the last on one breath. */
const ties = (last, e, rate) => last.slide || (e.n < SHORT * rate && !e.hard && e.midi !== last.midi && ![e.tone, last.tone].includes("stac"));

/**
 * Whoever plays an instrument of this `kind`: one, or with `ensemble` some
 * (true is four, or say how many) who never begin, stand or shake alike. Notes
 * of one moment are a chord, and each has players of its own. A note is tied to
 * the one it touches if that one says `slide`, or if it is short and not `hard`;
 * any other is tongued.
 */
const blown = (kind, ensemble = false) => ({ rate }) => {
  const many = ensemble === true ? 4 : clamp(Math.round(ensemble || 1), 1, 8), near = 0.012 * rate, seen = { pitch: 0 };
  let seat = 0;
  const parts = new Poly((first) => {
    const who = Array.from({ length: many }, (_, k) => {
      // (In an ensemble each player has his own bore colour, pitch, entry and slow sway.)
      const pos = many > 1 ? (2 * k) / (many - 1) - 1 : 0;
      const apart = many > 1 ? { slot: k + 1, pan: 0.85 * pos, off: 11 * pos + 3 * lot(k, 3), late: 0.004 + 0.042 * ((k + 0.35 * Math.abs(lot(k, 9))) / many) } : {};
      return new Blower(kind, rate, { seed: 1000 + ++seat * 7919, gain: many ** -0.5, first, ...apart });
    });
    const part = {
      who,
      play(e) { part.e = e; for (const w of who) w.play(e); },
      run(L, R, from, to) { let sounds = false; for (const w of who) if (!w.done) { w.run(L, R, from, to); sounds = true; } return sounds; },
    };
    part.play(first);
    return part;
  }, 16);
  return {
    seen,
    note(e) {
      const far = (p) => Math.abs(p.e.midi - e.midi);
      const [last] = parts.voices.filter((p) => p.e.f !== e.f && Math.abs(p.e.f + p.e.n - e.f) < near).sort((a, b) => far(a) - far(b));
      seen.pitch = e.midi;
      if (last && ties(last.e, e, rate)) return last.play(e);
      // (The tongue is on the reed, or shuts the lips, for a moment before it lets the next one go.)
      last?.who.forEach((w) => w.stop(0.009));
      parts.note({ ...e, shut: last ? 0.012 : 0 });
    },
    run(L, R, from, to) { parts.run(L, R, from, to); },
  };
};

/** What anybody can be asked for who blows with his own mouth. */
export const CAN = {
  force: "how hard he blows: louder, and brighter still",
  pitch: "how far lips and fingers have it off its note: two semitones",
  tone: ["stac", "flutter", "fall"],
};
/** Whose lips may let some of the breath by: not on the slit of a double reed, nor where a windway leads it. */
const BREATHY = { ...CAN, air: "how much breath is heard beside the note: 1 nearly as much as there is note" };
/**
 * What a kind is where its row says nothing else. Of its harmonics, in dB:
 * `body` by where they lie, from `low` Hz on, and `hard`, how that goes with
 * force; `first` and `push` the same by their number; `even` what those of even
 * number lose, by octaves from 300 Hz; or a `law` that gives them all; `mute`
 * what is in its bell; `air` its noise; `strays` how far each wanders; `loud`
 * and `airy` how much louder force makes the note and the air.
 *
 * Of its player: `speaks`, seconds to 63% at A4 played rather hard, how much
 * longer an octave lower, how many times longer (octaves) for a softer breath.
 * `opens`: how much of the breath comes late; `swell`: how much more it is at
 * first; `chiff`: the air a tongue lets go; `scoop`: cents under the note where
 * it is begun, for `nods` seconds; `lets`: seconds to let go. `vibrato`: how many
 * a second, how much of the breath, how many cents, seconds before it begins;
 * `slides`: how many semitones off its note it can be asked for;
 * `breathy`: how many dB more of its air (from a player's own to a few dB under the note).
 * `wavers`: how much breath and how many cents he is never sure of. Slurred,
 * `glides`: seconds to the next pitch, `crosses`: how many times a second the
 * colour could change, `dips`: how far the breath gives way; `flicks`: a finger
 * says again what no tongue can. `pipe`: how much of the air goes round in the tube.
 *
 * And its strip, with a `trim` for one and for many, and what its player `can`
 * be asked for.
 */
const PLAIN = {
  even: null, law: null, mute: null, loud: 18, airy: 16, strays: 0.3, swell: 0.5, opens: 0.3, dips: 0.3, lets: 0.035, scoop: 6, nods: 0.08, chiff: 0.36, vibrato: [5, 0, 0, 0.4], slides: 2, wavers: [0.012, 2], glides: 0.006, crosses: 60, flicks: false, pipe: 0, breathy: 0,
  octave: 4, level: -5, trims: [-0.8, 0.8], room: -14, cut: 120, can: CAN,
};
/** An instrument by its name and its row. */
export const wind = (name, row) => ({ ensemble, ...strip } = {}) => {
  const kind = { ...PLAIN, name, ...row };
  return player(blown(kind, ensemble), { ...kind, trim: kind.trims[ensemble ? 1 : 0], ...strip }, kind.can);
};

// Its vibrato is breath: the note's own sine hardly moves, what is over it does. (Recorded: 4.9 a second, 1.4 dB.)
const FLUTE = {
  low: 246, body: [0, -1.1, -0.9, -5.6, -11, -21, -36, -51, -59, -67], hard: [-9.6, -1.8, 2.9, 4, 3, 1.5], first: [7.8, 3.4, 7.4, 3.3, 5.3, 3], push: [-16, -1.9, -6.2, -1.2], air: [-82, -80, -72, -77, -79, -85, -86, -87, -99],
  airy: 24, strays: 1.1, speaks: [0.032, 0.6, 2.6], chiff: 1.5, scoop: 9, lets: 0.045, vibrato: [4.9, 0.15, 5, 0.25], wavers: [0.03, 3.5], glides: 0.005, crosses: 55, pipe: 0.55, octave: 5, breathy: 36, can: BREATHY,
};
// Bamboo, its holes under bare fingers: it slides from note to note. (Fitted to a bass bansuri and a Carnatic flute, both on Wikimedia Commons; how it answers force is a flute's.)
const BANSURI = {
  low: 161, body: [-12, -2.9, 0, -5, -9, -14, -18, -21, -27, -34, -42], hard: [-10, -4, 2, 4, 3.5, 2, 1], first: [24, 15, 8, 4.5, -1.4, 1.7], push: [-16, -2, -5, -1], air: [-64, -67, -69, -72, -75, -81, -87, -93, -98],
  loud: 16, airy: 20, strays: 1, speaks: [0.024, 0.5, 1.6], chiff: 0.84, scoop: 28, nods: 0.12, lets: 0.06, vibrato: [5, 0.05, 11, 0.45], wavers: [0.03, 5], glides: 0.03, crosses: 25, dips: 0.12, pipe: 0.6, room: -12, breathy: 30, can: BREATHY,
};

/** `@stac` is short, `@flutter` rolls the tongue, `@fall` falls off its end; `~` slurs. All take `ensemble`, too. */
export const flute = wind("flute", FLUTE);
// The steadiest of all (its first harmonic keeps within 0.1 dB), and without vibrato, as orchestras have it.
export const clarinet = wind("clarinet", {
  low: 146, body: [-6.6, 0, -0.2, -5.8, -15, -20, -33, -41, -59, -72, -75, -78], hard: [-3, -1.7, 0.9, 3.5, 2.9, 0, -2.6], first: [0, 1, 1.5, 1.8, 3.6, 1], push: [-24, -16, -5.7, -9.6], even: [-34, -19, -8.1, -1.3, -0.3], air: [-85, -80, -79, -80, -83, -90, -93, -96, -98],
  loud: 20, strays: 0.2, speaks: [0.032, 0.6, 2], opens: 0.2, chiff: 0.28, scoop: 5, lets: 0.022, wavers: [0.003, 0.8], glides: 0.004, crosses: 90, dips: 0.25, breathy: 38, can: BREATHY,
});
// Two reeds on a narrow cone: every harmonic, and most about 1200 Hz, whatever the note.
export const oboe = wind("oboe", {
  low: 233, body: [-3.1, -0.6, -2.9, -1.1, 0, -20, -22, -38, -59, -62, -65], hard: [-5.7, -3.7, -0.4, 2.4, 2.9, 2.5, 2], first: [-0.8, 4.3, 3.7, 3.8, 3.8, 2.6], push: [-8.9, -8.2, -4.7, -3.2], air: [-92, -84, -86, -85, -85, -93, -104, -107, -104],
  loud: 14, airy: 10, strays: 0.15, speaks: [0.018, 0.5, 2.4], opens: 0.5, chiff: 0.2, scoop: 14, lets: 0.03, vibrato: [4.8, 0.075, 9, 0.35], wavers: [0.008, 1.8], glides: 0.004, crosses: 90,
});
// Its loudest is about 500 Hz, wherever the note is: under it a low note has little of its own.
export const bassoon = wind("bassoon", {
  low: 58, body: [-5.5, -4.7, -5.6, -7, -1.5, 0, -15, -27, -44, -56, -68, -76, -86, -89], hard: [-20, -19, -15, -6.1, 7.5, 16, 18, 19], first: [-6.5, 1.2, 1.6, 1.9, 1.5, 0.8], push: [-1.1, -3.8, -1.4, -4.4], air: [-78, -84, -99, -103, -98, -107, -113, -118, -121],
  loud: 17, strays: 0.35, speaks: [0.016, 0.35, 1.4], opens: 0.48, chiff: 0.2, scoop: 14, lets: 0.03, vibrato: [5.5, 0.06, 7, 0.4], wavers: [0.012, 3], glides: 0.005, crosses: 80, octave: 2, cut: 50,
});
// A recorder's jet comes out of a slit that meets the middle of its edge, which leaves the second harmonic weak,
// and its player cannot blow much harder without going sharp: a flute that says one thing plainly.
export const recorder = wind("recorder", {
  ...FLUTE, first: [20, -2, 12, 1, 6, 0], push: [-7, 2, 2, 2], air: FLUTE.air.map((x) => x - 5),
  loud: 9, airy: 10, strays: 0.5, speaks: [0.012, 0.5, 1], scoop: 12, vibrato: [4.6, 0.03, 3, 0.7], wavers: [0.012, 2], pipe: 0.4, can: CAN,
});
// Its player nods up into a note from under it (meri to kari), and shakes the head late and wide. (Fitted to an A of 440 Hz and, to 4.5 kHz, to an old record of Shika no Tone, both on Commons; how it answers force is a flute's.)
export const shakuhachi = wind("shakuhachi", {
  low: 440, body: [0, -0.8, -4, -11, -16, -18, -21, -24, -27], hard: [-3, 1, 4, 4, 3, 1], first: [20, 7.4, 6.3, -2.7, -2.7, -6.3], push: [-16, -2, -5, -1], air: [-60, -60, -62, -63, -66, -73, -80, -87, -92],
  loud: 16, airy: 26, strays: 1.3, speaks: [0.026, 0.5, 1.6], opens: 0.25, chiff: 2.72, scoop: 95, nods: 0.17, lets: 0.07, vibrato: [4.6, 0.13, 17, 0.6], wavers: [0.05, 7], glides: 0.028, crosses: 28, dips: 0.12, pipe: 0.66, room: -11, breathy: 22, can: BREATHY,
});
// A ney is blown over the bare rim of a cane, and half of the breath misses. No recording was to be had: a bansuri's tube with
// a shakuhachi's edge and more air, set by reason and not by measure.
export const ney = wind("ney", {
  ...BANSURI, body: BANSURI.body.map((x, i) => x - (i > 5 ? 3 : 0)), first: [19, 16, 11, 5, 1, 0], air: [-58, -57, -58, -60, -64, -72, -79, -86, -91],
  strays: 1.3, chiff: 0.91, scoop: 40, vibrato: [5.2, 0.09, 13, 0.5], wavers: [0.045, 6], pipe: 0.66, glides: 0.022, room: -11, breathy: 22,
});
export const bansuri = wind("bansuri", BANSURI);

// What its bag presses, a reed gives, on a cone: its second harmonic is the strongest, and over 2 kHz it soon falls off. (Fitted to a
// gaida in a street of Sofia, archive.org aporee_34245_39372, public domain; `air` is set by reason, for a street has its own.)
const CHANTER = {
  ...PLAIN, name: "chanter", low: 328, body: [-0.5, 0, -3.2, -5.2, -9.6, -11, -18, -26, -34], hard: [0, 0], first: [-2.2, 7.5, 5.1, 4.7, 4.5, 0.9], push: [], air: [-86, -80, -78, -78, -80, -84, -88, -94, -100],
  loud: 0, airy: 0, strays: 0.4, speaks: [0.006, 0.3, 0], opens: 0.1, chiff: 0, scoop: 4, lets: 0.02, vibrato: [5.6, 0.02, 9, 0.35], slides: 3, wavers: [0.006, 3], glides: 0.003, crosses: 200, dips: 0.05, flicks: true,
};
// A drone is a cylinder with a single reed: odd harmonics as 1 / k, the even ones what the reed's shutting leaves, all let out at
// one small end, which keeps back what is under 900 Hz and is dull over 1500. (By reason: in the street it could not be told apart.)
const DRONE = {
  ...PLAIN, name: "drone", law: (k, f) => { const g = k * f; return -20 * Math.log10(k) - (k % 2 ? 0 : 14) + 10 * Math.log10((g * g) / (g * g + 900 * 900)) - 20 * Math.log10(1 + (g / 1500) ** 2); }, air: [-84, -82, -82, -84, -86, -90, -95, -100, -105],
  loud: 0, airy: 0, strays: 0.6, speaks: [0.05, 0.3, 0], chiff: 0, scoop: 30, nods: 0.25, lets: 0.12, wavers: [0.012, 2.5],
};

/** A gaida's player: the bag blows, so he has his fingers and no more. */
const FINGERS = { pitch: "how far a finger still lies over the next hole: three semitones, the widest step of her scales" };

/**
 * A gaida: a chanter that cannot stop, for it is blown from a bag, and its
 * drone, two octaves under the note its tune rests on most (or `drone`, a
 * MIDI number; false for none). As no tongue can say a note again, its player
 * flicks a finger off between two of one pitch.
 */
export const gaida = ({ drone = true, ...strip } = {}) => player((at) => {
  const { rate, bpm } = at, beat = (60 / bpm) * rate, chanter = blown(CHANTER)(at), rests = new Map();
  let home = 0, hum = null, until = 0;
  return {
    seen: chanter.seen,
    ready(events) {
      const held = new Float64Array(12);
      let least = 127;
      events.forEach((e, i) => {
        held[Math.round(e.midi) % 12] += e.n * (i === events.length - 1 ? 3 : 1);
        least = Math.min(least, e.midi);
        rests.set(e, (events.find((x) => x.f > e.f)?.f ?? Infinity) - e.f - e.n);
      });
      home = held.indexOf(Math.max(...held));
      while (home < Math.max(33, least - 24)) home += 12;
    },
    note(e) {
      // (Up to a beat of rest is filled: the bag is still full.)
      const rest = rests.get(e), n = e.n + (rest > 0 && rest < beat ? rest : 0);
      chanter.note({ ...e, n, vel: 0.6, hard: false, tone: undefined, slide: true });
      if (drone && !hum) { hum = new Blower(DRONE, rate, { seed: 5, gain: 0.5 }); hum.play({ f: e.f, n: 1e9, midi: drone === true ? home : drone, vel: 0.6 }); }
      until = Math.max(until, e.f + n + 2 * beat);
    },
    run(L, R, from, to) {
      chanter.run(L, R, from, to);
      if (!hum) return;
      hum.run(L, R, from, to);
      if (hum.now.e.f + hum.now.n > until) hum.stop(DRONE.lets);
      if (hum.done) hum = null;
    },
  };
}, { octave: 4, level: -6, trim: -1, room: -14, cut: 90, ...strip }, FINGERS);
