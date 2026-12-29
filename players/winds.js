// Woodwinds, and what they share with the brass (players/brass.js): somebody
// blowing into a tube.
//
// What sounds a tube is a valve (a reed, two lips) or a jet of air, and how
// hard it is blown decides how sharp the corners of its wave are: a soft note
// is nearly a sine, and each harmonic grows faster with the breath than the one
// under it (docs/research/winds.md). What is heard of it is what the open
// holes or the bell let out: little under their cutoff, all over it. So a note
// is worked out once, for ten breaths from none to all there is, as one turn
// of its wave each; and while it sounds the breath of its player goes about
// among them. That one breath is everything: it is what the tongue lets go,
// what vibrato rocks, what wavers and what runs out, so the high harmonics
// come last, shake most and go first without being told to.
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

import { Noise, clamp, hz, player } from "./dsp.js";
import { BASSOON, OBOE } from "./winds-fingers.js";

/** Breaths a note is worked out for, and how far apart they are (0.6 is mezzoforte). */
const BREATHS = 10, APART = 1.2 / (BREATHS - 1);
/** Samples from one look at the player to the next. */
const STEP = 32;
/** The lowest and highest noise is given for; the noise goes round after so many samples. */
const AIR = [500, 1000, 2000, 3000, 4000, 6000, 8000, 11000, 15000];
const ROUND = 65536;

/** A fast Fourier transform in place; `way` 1 is there, -1 back (and not divided). */
function turn(re, im, way) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let long = 2; long <= n; long <<= 1) {
    const half = long >> 1, [c, s] = [Math.cos((2 * Math.PI) / long), -way * Math.sin((2 * Math.PI) / long)];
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
/** A chance that is the same for the same two numbers: -1 to 1. */
function lot(a, b) { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return 2 * (x - Math.floor(x)) - 1; }

/** Harmonic `k` of a note of `f` Hz blown with `breath`, in dB, before a mute. */
export function harmonic(kind, k, f, breath) {
  if (kind.law) return kind.law(k, f);
  const up = Math.log2((k * f) / kind.low), hard = breath - 0.6;
  let x = along(kind.body, up / kind.step) + hard * along(kind.hard, up / kind.step / 2);
  if (k <= kind.first.length) x += kind.first[k - 1];
  if (k <= kind.push.length) x += hard * kind.push[k - 1];
  // (A tube shut at one end has no even harmonics of its own, up to where its holes let the wave by.)
  if (kind.even && k % 2 === 0 && f < kind.evenTo) x += along(kind.even, Math.log2((k * f) / 300));
  return x;
}

/** One turn of a note's wave for each breath, one after the other, and one of what wanders in it. */
class Turns {
  constructor(kind, midi, rate, mute) {
    const f = hz(midi), size = f < 180 ? 4096 : 2048, many = Math.min(size / 8, Math.floor(Math.min(16000, rate * 0.4) / f));
    this.size = size; this.wide = size + 1;
    this.line = new Float32Array(this.wide * (BREATHS + 1));
    const [re, im] = [new Float64Array(size), new Float64Array(size)];
    // The holes that fingers leave open are not the same for two notes of a reed: each has a colour of its own, the same
    // however it is blown. A brass tube is only made longer: its colour goes over from one note to the next.
    const at = Math.round(midi), [holes, tube] = kind.colour, near = Math.floor(midi / 5), far = midi / 5 - near;
    const own = Float64Array.from({ length: many + 1 }, (_, k) => holes * lot(at, k) + tube * (lot(near, k + 0.3) * (1 - far) + lot(near + 1, k + 0.3) * far) + (kind.fingers?.[at]?.[k - 1] ?? 0));
    const level = (k, breath) => harmonic(kind, k, f, breath) + own[k] + (mute ? mute(k * f) : 0);
    // The phases are those of a tube that rings after each puff: of the least delay for its spectrum.
    const late = new Float64Array(many + 1);
    for (let k = 0; k < size; k++) { const h = Math.min(k, size - k); re[k] = (Math.LN10 / 20) * level(clamp(h, 1, many), 0.7); im[k] = 0; }
    turn(re, im, -1);
    for (let i = 0; i < size; i++) { const w = (i === 0 || i === size / 2 ? 1 : i < size / 2 ? 2 : 0) / size; re[i] *= w; im[i] = 0; }
    turn(re, im, 1);
    for (let k = 1; k <= many; k++) late[k] = im[k];
    // As loud as another to an ear, which hears little under 200 Hz.
    const loud = (breath) => { let e = 0; for (let k = 1; k <= many; k++) { const g = k * f, ear = (g * g) / (g * g + 150 * 150); e += 10 ** (level(k, breath) / 10) * ear * ear; } return Math.sqrt(e / 2); };
    const turned = (out, amp) => {
      re.fill(0); im.fill(0);
      for (let k = 1; k <= many; k++) { const a = amp(k); re[k] = a * Math.cos(late[k]); im[k] = a * Math.sin(late[k]); }
      turn(re, im, -1);
      for (let i = 0; i < size; i++) this.line[out + i] = re[i];
      this.line[out + size] = re[0];
    };
    for (let b = 0; b < BREATHS; b++) {
      const breath = b * APART, gain = (0.12 / loud(breath)) * 10 ** ((kind.loud * (breath - 0.6)) / 20) * clamp(breath / 0.2, 0, 1) ** 1.5;
      turned(b * this.wide, (k) => gain * 10 ** (level(k, breath) / 20));
    }
    // (No two harmonics stray together: a tenth of each, some up when others are down, the high ones more.)
    const gain = 0.12 / loud(0.6);
    turned(BREATHS * this.wide, (k) => gain * 10 ** (level(k, 0.6) / 20) * kind.strays * Math.min(1, 0.25 + k * 0.2) * lot(k, Math.round(midi) + 0.5));
  }
}

const cast = new Map();
/** What a kind has worked out already: notes and noise are made once. */
function kept(key, make) {
  let x = cast.get(key);
  if (!x) { if (cast.size > 400) cast.delete(cast.keys().next().value); x = make(); cast.set(key, x); }
  return x;
}
/** The breath's own noise as it is heard through this tube, for a tone of one. */
function rush(kind, rate) {
  const [re, im] = [new Float64Array(ROUND), new Float64Array(ROUND)], noise = new Noise(77);
  for (let k = 1; k < ROUND / 2; k++) {
    const f = (k * rate) / ROUND;
    let i = 0;
    while (i < AIR.length - 2 && f > AIR[i + 1]) i++;
    const x = clamp(Math.log2(f / AIR[i]) / Math.log2(AIR[i + 1] / AIR[i]), 0, 1.5);
    const level = kind.air[i] + (kind.air[i + 1] - kind.air[i]) * x - (f < 400 ? 12 * Math.log2(400 / f) : 0);
    const a = 10 ** (level / 20) * Math.sqrt(rate / ROUND), t = Math.PI * noise.next();
    re[k] = a * Math.cos(t); im[k] = a * Math.sin(t);
  }
  turn(re, im, -1);
  return Float32Array.from(re);
}

/** Someone who plays one note after another. */
class Blower {
  constructor(kind, rate, { seed, gain = 1, pan = 0, off = 0, late = 0, mute = null, muted = "" }) {
    Object.assign(this, { kind, rate, seed, off, late, mute, muted });
    this.noise = new Noise(seed); this.rush = kept(`${kind.name}/${rate}`, () => rush(kind, rate));
    this.left = gain * Math.min(1, 1 - pan); this.right = gain * Math.min(1, 1 + pan);
    this.phase = 0; this.breath = this.gathers = 0; this.air = 0; this.sway = [0, 0, 0]; this.turns = 0.25 * (1 + this.noise.next());
    this.at = Math.floor((this.noise.next() + 1) * 0.5 * ROUND); this.pipe = kind.pipe ? new Float32Array(4096) : null; this.i = 0;
    this.next = null; this.now = null; this.old = null; this.blend = 1; this.b0 = 0; this.f0 = 0; this.g0 = 0; this.d0 = 0; this.lean = 0; this.still = 0;
  }
  /** The next note: `tied` goes on from the one before, on the same breath. */
  play(e, tied, after = 0) { this.next = { e, tied, wait: Math.round((after + this.late * (1 + 0.4 * this.noise.next())) * this.rate) }; }
  begin({ e, tied }) {
    const { kind, rate, noise } = this, f = hz(e.midi);
    const key = Math.round(e.midi * 2) / 2;
    const made = kept(`${kind.name}/${rate}/${key}/${this.muted}`, () => new Turns(kind, key, rate, this.mute));
    this.old = tied ? this.now : null; this.blend = tied ? 0 : 1;
    this.now = made;
    const from = tied ? this.f : f;
    this.e = e; this.f = f; this.n = 0; this.tied = tied;
    this.stac = e.tone === "stac"; this.fall = e.tone === "fall"; this.flutter = e.tone === "flutter";
    this.long = this.stac ? Math.min(e.n, Math.round((0.105 + 8 / f) * rate)) : e.n;
    this.force = clamp(e.vel * (1 + 0.04 * noise.next()) + (e.hard ? 0.1 : 0), 0.05, 1.12);
    // Low notes and soft ones are slower to speak: a tube has to fill, and a soft breath fills it slowly.
    const [quick, low, soft] = kind.speaks;
    this.rise = quick * (440 / f) ** low * 2 ** ((0.75 - this.force) * soft) * (1 + 0.15 * noise.next()) * (e.hard || this.stac ? 0.65 : 1);
    // (Who has little time says it quicker.)
    this.rise = Math.min(this.rise, (0.14 * e.n) / rate + 0.003);
    this.apart = Math.log2(from / f) * 12;      // semitones it still is from the note
    this.under = tied ? 0 : -kind.scoop * (1 + 0.5 * noise.next()) * (e.hard ? 0.5 : 1);
    this.pushed = tied ? 0 : kind.tongue * (0.6 + 0.8 * this.force) * (e.hard ? 1.6 : 1);
    this.rocks = kind.vibrato[0] * (1 + 0.05 * noise.next());
    this.waits = kind.vibrato[3] * (1 + 0.25 * noise.next());
    this.grown = tied ? this.grown * 0.7 : 0;
    // (Never from nothing: who is silent in the first block after a rest is not asked for the next one.)
    if (!tied) this.breath = this.gathers = 0.008;
    this.stopped = !!e.tongued;
    // A flute's lips are never set twice alike: how strong each harmonic is differs from one try at a note to the next.
    this.lean = tied ? this.lean : kind.lean * noise.next();
  }
  /** Let go at once: the tongue is on the reed, for a note that is said anew. */
  stop() { this.stopped = true; this.long = Math.min(this.long, this.n); }
  get done() { return !this.next && (!this.now || (this.n >= this.long && this.breath < 2e-5 && this.air < 2e-5)); }

  /** What the player does now: the breath, the pitch and the air, for the next few samples. */
  look() {
    const { kind, rate, noise, sway, e } = this, s = this.n / rate, dt = STEP / rate;
    for (let k = 0; k < 3; k++) { const r = [1.1, 2.6, 6][k] * dt * 6.2832; sway[k] += Math.sqrt(6 * r) * noise.next() - r * sway[k]; }
    const held = this.n < this.long;
    let want = held ? 1 + 0.12 * kind.swell * (Math.exp(-s / 0.25) - 0.4 * clamp(s / 3, 0, 1)) : 0;
    // The breath behind the tongue comes all at once, and the last of it slowly.
    if (held && !this.tied) want *= 1 - kind.opens * Math.exp(-s / (3.5 * this.rise));
    if (held && this.tied) want *= 1 - kind.dips * Math.exp(-(((s - 0.012) / 0.014) ** 2));
    // A tongue on the reed stops all it makes at once, and the tube rings on by itself, low and dark, for as long as its
    // first resonance does (some twenty periods); a breath that ends lets the high harmonics go first and the low ones last.
    const goes = held ? (this.tied ? 0.008 : this.rise) : !(this.stopped || this.stac) ? kind.lets : this.breath * this.force > (this.stac ? 0.2 : 0.28) ? 0.005 : 1.5 * clamp(kind.rings / this.f, 0.006, 0.09);
    // (It gathers before it is let go, so a note creeps in and then opens: a real one is 20 dB down for a hundredth of a second or more.)
    this.gathers += (want - this.gathers) * (1 - Math.exp(-dt / goes));
    if (held && !this.tied) this.breath += (this.gathers - this.breath) * (1 - Math.exp(-dt / (0.8 * goes)));
    else { this.breath += (want - this.breath) * (1 - Math.exp(-dt / goes)); this.gathers = this.breath; }
    this.air += ((held ? 1 : 0) - this.air) * (1 - Math.exp(-dt / (held ? goes * 0.45 : goes)));
    // Vibrato comes late, grows, and is never as wide or as quick twice.
    this.turns += this.rocks * (1 + 0.09 * sway[1]) * dt;
    const grow = clamp((s - this.waits) / 0.5, 0, 1);
    this.grown += (grow - this.grown) * Math.min(1, dt * 8);
    const rock = Math.sin(6.2832 * this.turns) * this.grown * (1 + 0.25 * sway[0]);
    let cents = this.off + kind.vibrato[2] * rock + kind.wavers[1] * (0.7 * sway[1] + 0.5 * sway[2]) + this.under * Math.exp(-s / (0.35 * kind.nods));
    let blown = this.force * this.breath * (1 + kind.vibrato[1] * rock + kind.wavers[0] * (sway[0] + 0.6 * sway[2]));
    let rough = kind.chiff * this.pushed * Math.exp(-s / (this.rise * 1.2));
    let way = this.apart * Math.exp(-s / kind.glides);
    if (kind.catches && this.tied) {
      // Lips let go of one of the tube's notes and take hold of another: that takes 70 to 100 ms (Logie 2013, horns). Going up they
      // are most of the way at once; coming down they catch what lies between, flat.
      const x = clamp(s / (kind.catches * (0.75 + 0.02 * Math.min(12, Math.abs(this.apart)))), 0, 1), up = this.apart < 0;
      way = this.apart * (up ? (1 - x) ** 3 : 1 - x * x * (3 - 2 * x));
      if (x < 1 && Math.abs(this.apart) > 2.5) way -= (up ? 0.25 : 0.7) * Math.sin(Math.PI * x * Math.round(Math.abs(this.apart) / 3)) ** 2;
      if (x < 1) blown *= 1 - kind.lost * Math.sin(Math.PI * x) ** 2;
    }
    let bent = way + (e.bend ? e.bend * clamp((this.n / e.n - 0.3) / 0.6, 0, 1) : 0);
    // (A finger off its hole and on again: a fourth or so up, for a twentieth of a second.)
    if (e.flick && s < 0.045) bent += 5;
    if (this.fall) {
      // Down some three semitones in as many tenths of a second, slowly at first, and by then it is gone: 22 falls of a trombone (VSCO 2).
      const x = Math.max(0, (s - Math.max(0.1, (this.long / rate) * 0.5)) / 0.3);
      bent -= 2.9 * Math.min(x, 1.5) ** 1.5; blown *= Math.max(0, 1 - 0.9 * Math.min(x, 1.12) ** 1.6);
    }
    // A rolled tongue shuts the breath off some 25 times a second, and never quite evenly.
    if (this.flutter) { const r = Math.sin(6.2832 * 25 * s * (1 + 0.01 * sway[0])); blown *= 1 - 0.42 * clamp(0.5 + 0.9 * r + 0.15 * sway[2], 0, 1); rough += 0.6; }
    this.to = clamp(blown, 0, 1.19) / APART;
    this.turning = (this.f * 2 ** ((bent + cents / 100) / 12)) / rate;
    this.back = Math.min(4000, Math.round(1 / this.turning));
    this.stray = clamp(this.lean + 0.8 * sway[1], -2, 2) * clamp(this.breath, 0, 1);
    this.hiss = this.air * this.force * 10 ** ((kind.airy * (this.force - 0.6)) / 20) * 0.12 * (1 + 0.12 * sway[2] + rough);
  }

  run(L, R, from, to) {
    if (this.next && !this.now) { const wait = Math.min(this.next.wait, to - from); this.next.wait -= wait; from += wait; if (this.next.wait > 0) return; }
    const { left, right, pipe, kind } = this;
    while (from < to) {
      if (this.next && this.next.wait <= 0) { const { next } = this; this.next = null; this.begin(next); this.still = 0; }
      if (!this.still) {
        // (In step with the note, however the blocks fall.)
        if (this.n === 0 && !this.tied) { this.b0 = this.g0 = this.d0 = 0; this.look(); this.f0 = this.turning; }
        else this.look();
        this.still = STEP;
      }
      let n = Math.min(this.still, to - from);
      if (this.next) n = Math.min(n, this.next.wait);
      const { now, old, rush } = this, w = this.still;
      const [db, df, dg, dd] = [(this.to - this.b0) / w, (this.turning - this.f0) / w, (this.hiss - this.g0) / w, (this.stray - this.d0) / w];
      let { phase, b0: b, f0: f, g0: g, d0: d, at, i: j } = this;
      const { line, size, wide } = now, most = BREATHS - 2, { back } = this;
      for (let k = 0; k < n; k++, from++) {
        b += db; f += df; g += dg; d += dd;
        phase += f; if (phase >= 1) phase -= 1;
        const x = phase * size, i = x | 0, p = x - i, one = b < most ? b | 0 : most, part = b - one, q = one * wide + i;
        const u = line[q] + (line[q + 1] - line[q]) * p, v = line[q + wide] + (line[q + wide + 1] - line[q + wide]) * p;
        const r = BREATHS * wide + i;
        let y = u + (v - u) * part + d * (line[r] + (line[r + 1] - line[r]) * p);
        if (old && this.blend < 1) {
          const x2 = phase * old.size, i2 = x2 | 0, p2 = x2 - i2, q2 = one * old.wide + i2, l2 = old.line;
          const u2 = l2[q2] + (l2[q2 + 1] - l2[q2]) * p2, v2 = l2[q2 + old.wide] + (l2[q2 + old.wide + 1] - l2[q2 + old.wide]) * p2;
          const r2 = BREATHS * old.wide + i2, was = u2 + (v2 - u2) * part + d * (l2[r2] + (l2[r2 + 1] - l2[r2]) * p2);
          y = was + (y - was) * this.blend;
          this.blend += this.kind.crosses / this.rate;
        }
        at = (at + 1) & (ROUND - 1);
        let h = rush[at] * g;
        // (Air blown over a tube sounds the tube: what is near its note goes round in it.)
        if (pipe) { h += pipe[(j - back + 4096) & 4095] * kind.pipe; pipe[j] = h; j = (j + 1) & 4095; h *= 1 - 0.5 * kind.pipe; }
        else h *= 1 + 2.5 * y;
        y += h;
        L[from] += y * left; R[from] += y * right;
      }
      this.phase = phase; this.b0 = b; this.f0 = f; this.g0 = g; this.d0 = d; this.at = at; this.i = j;
      this.n += n; this.still -= n;
      if (this.next) this.next.wait -= n;
    }
  }
}

/** The longest a note may be, in seconds, to be slurred to for no other reason than that it touches the last. */
const SHORT = 0.32;

/**
 * Whoever plays an instrument of this `kind`: one, or with `ensemble` some
 * (true is four, or say how many) who never begin, stand or shake alike. Notes
 * of one moment are a chord, and each has players of its own. A note is tied to
 * the one it touches if that one says `slide`, or if it is short and not `hard`;
 * any other is tongued.
 */
export const blown = (kind, { ensemble = false, mute = null, muted = "" } = {}) => ({ rate }) => {
  const many = ensemble === true ? 4 : clamp(Math.round(Number(ensemble) || 1), 1, 8);
  let parts = [], frame = -1, seat = 0;
  const seen = { pitch: 0, on: 0 };
  const near = 0.012 * rate;
  /** Whether `e` goes on from `last` on the same breath. */
  const ties = (last, e) => !!last.slide || (e.n < SHORT * rate && !e.hard && e.tone !== "stac" && last.tone !== "stac" && last.midi !== e.midi);
  const cuts = new Map(), key = (e) => `${e.f}/${e.midi}`;
  const sit = () => ({ end: 0, midi: 0, slide: false, who: Array.from({ length: many }, (_, k) => {
    const x = many > 1 ? (2 * k) / (many - 1) - 1 : 0, id = ++seat;
    // (The first of them leads; the others are up to 20 ms behind and some cents off.)
    return new Blower(kind, rate, { seed: 1000 + id * 7919, gain: many ** -0.5, pan: 0.75 * x, off: many > 1 ? 7 * lot(k, 3) : 0, late: k ? 0.004 + 0.016 * Math.abs(lot(k, 9)) : 0, mute, muted });
  }) });
  return {
    seen,
    // Before a note that is tongued the tongue is on the reed for a moment, however fast or loud (Pamies-Vila and others 2018). So who
    // knows what comes ends a note that much sooner, and the next is in time. How long is set, `rests`, so that a chorale's notes are apart as
    // real players have them: under 3 dB less for 70 ms (oboe, horn, trumpet), 90 (flute, clarinet), 140 (trombone, tuba): ChoraleBricks.
    ready(events) {
      for (let i = 0; i < events.length; i++) {
        const e = events[i], end = e.f + e.n;
        let next = null;
        for (let k = i + 1; k < events.length && events[k].f <= end + near; k++) if (Math.abs(events[k].f - end) < near && (!next || Math.abs(events[k].midi - e.midi) < Math.abs(next.midi - e.midi))) next = events[k];
        if (next && !ties(e, next)) cuts.set(key(e), Math.max(1, Math.round(Math.min(kind.rests * rate, 0.22 * e.n) * (1 + 0.7 * lot(e.f, e.midi)))));
      }
    },
    note(e) {
      if (e.f !== frame) { for (const p of parts) p.taken = false; frame = e.f; }
      let part = null;
      for (const p of parts) if (!p.taken && Math.abs(p.end - e.f) < near && (!part || Math.abs(p.midi - e.midi) < Math.abs(part.midi - e.midi))) part = p;
      const tied = part && ties(part, e), cut = cuts.get(key(e)) ?? 0;
      // (The tongue is on the reed, or shuts the lips, for a moment before it lets the next one go.)
      const said = part && !tied && !part.cut;
      if (part && !tied) { for (const w of part.who) w.stop(); part = null; }
      if (!part) { part = sit(); parts.push(part); if (parts.length > 16) parts.shift(); }
      Object.assign(part, { taken: true, end: e.f + e.n, midi: e.midi, slide: !!e.slide, tone: e.tone, cut });
      for (const w of part.who) w.play(cut ? { ...e, n: e.n - cut, tongued: true } : e, !!tied, said ? 0.012 : 0);
      seen.pitch = e.midi; seen.on = 1;
    },
    run(L, R, from, to) {
      let kept = 0;
      for (const p of parts) {
        let on = false;
        for (const w of p.who) if (!w.done) { w.run(L, R, from, to); on = true; }
        if (on) parts[kept++] = p;
      }
      parts.length = kept;
      seen.on = kept ? 1 : seen.on * 0.8;
    },
  };
};

/** What a kind has that says nothing else. */
export const PLAIN = { even: null, evenTo: 450, colour: [0, 2], lean: 0, rings: 8, rests: 0.02, catches: 0, lost: 0, loud: 18, airy: 16, strays: 0.3, swell: 0.5, opens: 0.3, dips: 0.35, lets: 0.035, scoop: 6, nods: 0.08, tongue: 0.4, chiff: 0.6, vibrato: [5, 0, 0, 0.4], wavers: [0.012, 2], glides: 0.006, crosses: 60, pipe: 0 };

// `speaks`: seconds to 63% at A4 played rather hard, how much longer an octave
// lower, how many times longer (octaves) for a softer breath. `vibrato`: how many
// a second, how much of the breath, how many cents, seconds before it begins.
const KINDS = {
  // Its vibrato is breath: the note's own sine hardly moves, what is over it does. (Recorded: 4.9 a second, 1.4 dB.)
  flute: { name: "flute", low: 246, step: 0.667, body: [0, -1.1, -0.9, -5.6, -11, -21, -36, -51, -59, -67], hard: [-9.6, -1.8, 2.9, 4, 3, 1.5], first: [7.8, 3.4, 7.4, 3.3, 5.3, 3], push: [-16, -1.9, -6.2, -1.2], air: [-82, -80, -72, -77, -79, -85, -86, -87, -99],
    rests: 0.024, colour: [0.6, 0.6], lean: 0.5, loud: 18, airy: 24, strays: 1.1, speaks: [0.032, 0.6, 2.6], opens: 0.3, chiff: 3, tongue: 0.5, scoop: 9, lets: 0.045, vibrato: [4.9, 0.15, 5, 0.25], wavers: [0.03, 3.5], glides: 0.005, crosses: 55, dips: 0.3, pipe: 0.55 },
  // The steadiest of all (its first harmonic keeps within 0.1 dB), and without vibrato, as orchestras have it.
  clarinet: { name: "clarinet", low: 146, step: 0.667, body: [-6.6, 0, -0.2, -5.8, -15, -20, -33, -41, -59, -72, -75, -78], hard: [-3, -1.7, 0.9, 3.5, 2.9, 0, -2.6], first: [0, 1, 1.5, 1.8, 3.6, 1], push: [-24, -16, -5.7, -9.6], even: [-34, -19, -8.1, -1.3, -0.3], air: [-85, -80, -79, -80, -83, -90, -93, -96, -98],
    rests: 0.01, colour: [3, 0], rings: 7, loud: 20, airy: 16, strays: 0.2, speaks: [0.032, 0.6, 2], opens: 0.2, chiff: 0.7, scoop: 5, lets: 0.022, wavers: [0.003, 0.8], glides: 0.004, crosses: 90, dips: 0.25 },
  // Two reeds on a narrow cone: every harmonic, and most about 1200 Hz, whatever the note.
  oboe: { name: "oboe", low: 233, step: 0.667, body: [-3.1, -0.6, -2.9, -1.1, 0, -20, -22, -38, -59, -62, -65], hard: [-5.7, -3.7, -0.4, 2.4, 2.9, 2.5, 2], first: [-0.8, 4.3, 3.7, 3.8, 3.8, 2.6], push: [-8.9, -8.2, -4.7, -3.2], air: [-92, -84, -86, -85, -85, -93, -104, -107, -104],
    rests: 0.004, colour: [1.2, 0], fingers: OBOE, rings: 7, loud: 14, airy: 10, strays: 0.15, speaks: [0.018, 0.5, 2.4], opens: 0.5, chiff: 0.4, tongue: 0.5, scoop: 14, lets: 0.03, vibrato: [5.4, 0.075, 15, 0.35], wavers: [0.008, 1.8], glides: 0.004, crosses: 90, dips: 0.3 },
  // Its loudest is about 500 Hz, wherever the note is: under it a low note has little of its own.
  bassoon: { name: "bassoon", low: 58, step: 0.667, body: [-5.5, -4.7, -5.6, -7, -1.5, 0, -15, -27, -44, -56, -68, -76, -86, -89], hard: [-20, -19, -15, -6.1, 7.5, 16, 18, 19], first: [-6.5, 1.2, 1.6, 1.9, 1.5, 0.8], push: [-1.1, -3.8, -1.4, -4.4], air: [-78, -84, -99, -103, -98, -107, -113, -118, -121],
    rests: 0.012, colour: [2, 0], fingers: BASSOON, rings: 7, loud: 17, airy: 16, strays: 0.35, speaks: [0.016, 0.35, 1.4], opens: 0.48, chiff: 0.4, tongue: 0.5, scoop: 14, lets: 0.03, vibrato: [5.5, 0.06, 7, 0.4], wavers: [0.012, 3], glides: 0.005, crosses: 80, dips: 0.3 },
  // Bamboo, its holes under bare fingers: it slides from note to note. (Fitted to a bass bansuri and a Carnatic flute, both on Wikimedia Commons; how it answers force is a flute's.)
  bansuri: { name: "bansuri", low: 161, step: 0.667, body: [-12, -2.9, 0, -5, -9, -14, -18, -21, -27, -34, -42], hard: [-10, -4, 2, 4, 3.5, 2, 1], first: [24, 15, 8, 4.5, -1.4, 1.7], push: [-16, -2, -5, -1], air: [-64, -67, -69, -72, -75, -81, -87, -93, -98],
    colour: [0.6, 0.6], lean: 0.5, loud: 16, airy: 20, strays: 1, speaks: [0.024, 0.5, 1.6], opens: 0.3, chiff: 2.4, tongue: 0.35, scoop: 28, nods: 0.12, lets: 0.06, vibrato: [5, 0.05, 11, 0.45], wavers: [0.03, 5], glides: 0.03, crosses: 25, dips: 0.12, pipe: 0.6 },
  // Its player nods up into a note from under it (meri to kari), and shakes the head late and wide. (Fitted to an A of 440 Hz and, to 4.5 kHz, to an old record of Shika no Tone, both on Commons; how it answers force is a flute's.)
  shakuhachi: { name: "shakuhachi", low: 440, step: 0.667, body: [0, -0.8, -4, -11, -16, -18, -21, -24, -27], hard: [-3, 1, 4, 4, 3, 1], first: [20, 7.4, 6.3, -2.7, -2.7, -6.3], push: [-16, -2, -5, -1], air: [-60, -60, -62, -63, -66, -73, -80, -87, -92],
    colour: [0.6, 0.6], lean: 0.6, loud: 16, airy: 26, strays: 1.3, speaks: [0.026, 0.5, 1.6], opens: 0.25, chiff: 3.4, tongue: 0.8, scoop: 95, nods: 0.17, lets: 0.07, vibrato: [4.6, 0.13, 17, 0.6], wavers: [0.05, 7], glides: 0.028, crosses: 28, dips: 0.12, pipe: 0.66 },
  // What its bag presses, a reed gives, on a cone: its second harmonic is the strongest, and over 2 kHz it soon falls off.
  // (Fitted to a gaida in a street of Sofia, archive.org aporee_34245_39372; the air is less than was measured, for a street has its own.)
  chanter: { name: "chanter", low: 328, step: 0.667, body: [-0.5, 0, -3.2, -5.2, -9.6, -11, -18, -26, -34], hard: [0, 0], first: [-2.2, 7.5, 5.1, 4.7, 4.5, 0.9], push: [],
    air: [-86, -80, -78, -78, -80, -84, -88, -94, -100], colour: [3, 0], loud: 0, airy: 0, strays: 0.4, speaks: [0.006, 0.3, 0], opens: 0.1, scoop: 4, tongue: 0, lets: 0.02, wavers: [0.006, 3], vibrato: [5.6, 0.02, 9, 0.35], glides: 0.003, crosses: 200, dips: 0.05 },
  // A drone is a cylinder with a single reed: odd harmonics as 1 / k, the even ones what the reed's shutting leaves, all let out at one small end.
  drone: { name: "drone", law(k, f) { const g = k * f; return -20 * Math.log10(k) - (k % 2 ? 0 : 14) + 10 * Math.log10((g * g) / (g * g + 900 * 900)) - 20 * Math.log10(1 + (g / 1500) ** 2); },
    air: [-84, -82, -82, -84, -86, -90, -95, -100, -105], loud: 0, airy: 0, strays: 0.6, speaks: [0.05, 0.3, 0], opens: 0.3, scoop: 30, nods: 0.25, tongue: 0, lets: 0.12, wavers: [0.012, 2.5] },
};
// A recorder's jet meets the middle of its edge: next to no even harmonics, at any height. (Fitted to an alto and a soprano of
// the Versilian Community Sample Library; its tenor and bass were kept back.) Harder it is hardly brighter, only sharper.
KINDS.recorder = { ...KINDS.flute, name: "recorder", low: 220, body: [4, -4.3, 0, -1.2, -5.8, -7.3, -9.9, -21, -40, -54, -56], hard: [-3, -1, 2, 2.5, 2, 1], first: [21, -0.5, 6.4, 2.2, 6, 2.6], push: [-7, 2, 2, 2], even: [0, 3.5, 4.8, -5.9, -2.8], evenTo: 1e5,
  air: [-82, -80, -80, -80, -81, -87, -93, -98, -100], colour: [2.5, 0.6], loud: 9, airy: 10, strays: 0.7, speaks: [0.014, 0.5, 1], chiff: 3, scoop: 12, vibrato: [5.3, 0.1, 4, 0.5], wavers: [0.02, 3], pipe: 0.5, lets: 0.03 };
// A ney is blown over the bare rim of a cane, and much of the breath misses. (Harmonics fitted to the ney of a track of Carlos Carty's,
// jamendo-387990 on archive.org, which was made of a ney's recorded notes; its air has a room in it, so that is a bansuri's and some more.)
KINDS.ney = { ...KINDS.bansuri, name: "ney", low: 492, body: [0, -3.3, -4.6, -8.9, -16, -24, -35, -45], hard: [-3, 1, 4, 4, 3, 1], first: [24, 8.8, 11, 4.8, 3.4, 0.4], air: [-58, -57, -58, -60, -64, -72, -79, -86, -91], strays: 1.3, chiff: 2.6, scoop: 40, vibrato: [5.2, 0.09, 13, 0.5], wavers: [0.045, 6], pipe: 0.66, glides: 0.022 };
for (const k of Object.values(KINDS)) Object.assign(k, { ...PLAIN, ...k });

const wood = (name, own) => ({ ensemble, ...strip } = {}) => player(blown(KINDS[name], { ensemble }), { octave: 5, level: -5, trim: ensemble ? 0.8 : -0.8, room: -14, cut: 120, ...own, ...strip });
/** `@stac` is short, `@flutter` rolls the tongue, `@fall` falls off its end; `~` slurs. All take `ensemble`, too. */
export const flute = wood("flute");
export const clarinet = wood("clarinet", { octave: 4 });
export const oboe = wood("oboe", { octave: 4 });
export const bassoon = wood("bassoon", { octave: 2, cut: 50 });
export const recorder = wood("recorder");
export const shakuhachi = wood("shakuhachi", { octave: 4, room: -11 });
export const ney = wood("ney", { octave: 4, room: -11 });
export const bansuri = wood("bansuri", { octave: 4, room: -12 });

/**
 * A gaida: a chanter that cannot stop, for it is blown from a bag, and its
 * drone, two octaves under the note its tune rests on most (or `drone`, a
 * MIDI number; false for none). As no tongue can say a note again, its player
 * flicks a finger off between two of one pitch.
 */
export const gaida = ({ drone = null, ...strip } = {}) => player((at) => {
  const { rate, bpm } = at, chanter = blown(KINDS.chanter)(at), beat = (60 / bpm) * rate;
  let low = null, ends = new Map(), hum = null, until = 0, last = null;
  return {
    seen: chanter.seen,
    ready(events) {
      const held = new Float64Array(12);
      let least = 127;
      events.forEach((e, i) => {
        held[((Math.round(e.midi) % 12) + 12) % 12] += e.n * (i === events.length - 1 ? 3 : 1); least = Math.min(least, e.midi);
        // (Up to a beat of rest is filled: the bag is still full.)
        const next = events.slice(i + 1, i + 9).find((x) => x.f > e.f);
        ends.set(`${e.f}/${e.midi}`, next && next.f - e.f - e.n < beat ? next.f - e.f : e.n);
      });
      if (!events.length) return;
      let home = held.indexOf(Math.max(...held));
      while (home < least - 24) home += 12;
      while (home < 33) home += 12;
      low = home;
    },
    note(e) {
      const n = Math.max(e.n, ends.get(`${e.f}/${e.midi}`) ?? 0);
      const base = drone ?? low ?? e.midi - 24, sounds = drone !== false && drone !== 0;
      if (sounds && !hum) { hum = new Blower(KINDS.drone, rate, { seed: 5 }); hum.play({ f: e.f, n: 1e9, midi: base, vel: 0.6 }, false); }
      until = Math.max(until, e.f + n + 2 * beat);
      const again = last && last.midi === e.midi && Math.abs(last.end - e.f) < 0.012 * rate;
      chanter.note({ ...e, n, vel: 0.6, hard: false, tone: undefined, slide: true, flick: again });
      last = { midi: e.midi, end: e.f + n }; this.t = e.f;
    },
    run(L, R, from, to) {
      chanter.run(L, R, from, to);
      if (!hum) return;
      hum.run(this.l ??= new Float32Array(L.length), this.l, from, to);
      for (let i = from; i < to; i++) { const y = this.l[i] * 0.25; L[i] += y; R[i] += y; this.l[i] = 0; }
      this.t += to - from;
      if (this.t > until && hum.now) hum.long = Math.min(hum.long, hum.n);
      if (hum.done) hum = null;
    },
  };
}, { octave: 4, level: -6, trim: -1, room: -14, cut: 90, ...strip });
