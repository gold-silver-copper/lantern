// The song that was dropped, as a tape that goes round on a machine: the whole of it, its voice, its drums, or what is left without
// those two (its bed). It is told where to play from in the song's own beats, so every cut lies on them however they drift; and how
// long that lasts in ours. Where the tempo is the song's own, and the key as much higher as that makes it, the tape only runs faster, and follows the song's beats without a splice;
// else time and pitch are two things, and what has to go faster is spliced where the sound is most like itself.

import { PARTS } from "../ear/tape.js";
import { Clock, Noise, Svf, clamp, player, sine, soft } from "./dsp.js";

/** Frames between two looks at where the head should be, and how far it may have strayed from there (samples) before it is put right. */
const LOOK = 256, STRAY = 620;
/** How far about its place a better one is looked for, how much is compared, and over how many frames one goes into the other. */
const ABOUT = 500, LIKE = 560, OVER = 480;
/** A stroke is entered so many samples before it, over so many frames; and what ends is let go over so many. */
const BEFORE = 72, IN = 60, OUT = 220;
/** The same where somebody sings or holds a note: there a quick edge is heard as a click. */
const SOFTLY = { in: 150, out: 420 };
/** How far its own speed may lie from what the beats ask for, so that the tape simply follows them: a fifth of a semitone, which nobody hears who hears it drift. */
const NEARLY = 0.012, SLIDES = 360;
/** How strong a stroke of the song has to be (0 to 1) for the tape to be laid on it anew. */
const STRUCK = 0.3;
/** So many samples further before its stroke the head may be laid, if the sound goes on better there: two thousandths of a second, and never so late that the stroke loses its beginning. Once in so many eighths it is laid exactly, so that whatever began elsewhere goes with the others from there. */
const ASIDE = 96, ANEW = 8, STEPS = 960;

export const TAPES = Object.keys(PARTS);

/** One stretch of tape being played: `n` frames from beat `from` on. */
class Cut {
  constructor(machine, e, n, gone = 0) {
    const { rate, tape, perBeat } = machine;
    Object.assign(this, { m: machine, e, n, i: gone, dir: e.rev ? -1 : 1, slow: e.slow ?? 1, gain: e.vel * tape.gains[machine.part], crush: Math.max(1, Math.round(e.crush ?? machine.crush)) });
    this.step = 2 ** (((e.up ?? 0) + machine.up - tape.tuning) / 12);
    this.beat0 = machine.clock.at(e.f).beat;
    // How many beats of ours go by, and how many of the tape's.
    const beats = this.beats(n), own = beats / this.slow;
    this.from = e.rev ? e.from + own : e.from;
    const a = this.place(this.from), b = this.place(this.from + this.dir * own), there = Math.abs(b - a);
    // An entire cut comes from the same take, even while the next stretch is arriving.
    this.source = machine.net && Math.max(a, b) + ABOUT + LIKE + STRAY < tape.until ? machine.net : machine.guess;
    // A short piece is only cut out; a longer one keeps to the song's beat; a drummer's is cut at each eighth, and goes at his own speed between.
    const short = e.runs || beats <= 0.51;
    this.follows = !e.runs && !(short && n * this.step <= there * 1.04) && !(machine.part === "drums" && short);
    this.runs = this.follows && !e.rev && this.steady(own, n); this.pace = 1;
    this.chops = this.follows && !this.runs && machine.part === "drums" && !e.rev;
    this.locks = this.follows && !this.runs && !e.rev && (this.chops || machine.part !== "drums");
    // (A beat begins on a whole frame, a little beside itself. Two that begin apart are so a hair apart, and would choose differently where to go on: what of ours lies on what of the tape is told in whole steps.)
    if (this.locks && !this.chops) { const lies = this.beat0 - this.from * this.slow; this.beat0 += Math.round(lies * STEPS) / STEPS - lies; }
    // (What is only cut out ends where the next stroke of the song would come.)
    this.ends = short && !e.runs && machine.part === "drums" ? Math.min(n, Math.floor((there - BEFORE) / this.step)) : n;
    const struck = machine.part === "drums" || machine.part === "all";
    this.edge = Math.max(8, Math.min(struck ? OUT : SOFTLY.out, this.ends >> 2)); this.enters = Math.min(struck ? IN : SOFTLY.in, this.ends >> 2);
    this.x = a - (e.rev ? 0 : BEFORE); this.old = 0; this.fade = 0; this.long = OVER; this.waits = 0;
    this.amp = 1; this.falls = 0; this.till = this.chops ? this.place((Math.floor((2 * this.from) / e.tape.each + 1e-6) + 1) * (e.tape.each / 2)) - 270 : Infinity;
    this.heldL = this.heldR = this.count = 0;
    this.next = this.i;
    if (gone) { this.x = this.place(this.tapeBeat(gone)); if (!this.follows) this.x = a + this.dir * this.gone(gone); this.since = gone; if (this.chops) this.catch(gone); }
  }
  /** Whether the song goes as fast as this runs, and evenly: on none of its beats is it further than `SLIDES` from where an even pace would have it. One that hurries and then tarries may be right all in all, and slides away from our beat in between. */
  steady(own, n) {
    const { from } = this, a = this.place(from), there = this.place(from + own) - a;
    if (Math.abs(there / (n * this.step) - 1) >= NEARLY) return false;
    for (let b = Math.ceil(from + 1e-6); b < from + own; b++) if (Math.abs(this.place(b) - a - (there * (b - from)) / own) > SLIDES) return false;
    return true;
  }
  /** Beats of ours after so many frames. */
  beats(i) { return this.m.clock.at(this.e.f + i).beat - this.beat0; }
  /** The beat of the tape after so many frames. */
  tapeBeat(i) { return this.from + (this.dir * this.beats(i)) / this.slow; }
  /** The sample a beat of the tape is on. */
  place(beat) { return this.m.place(beat, this.e.tape.each); }
  /** Samples gone by of one that only runs, as fast as it was let: its speed may go from one to another. */
  gone(i) { const [a, b] = this.e.runs ?? [1, 1]; return this.step * (a * i + ((b - a) * i * i) / (2 * this.n)); }
  /** Begun in the middle of an eighth. */
  catch(i) {
    const b = this.tapeBeat(i), half = this.e.tape.each / 2, k = Math.floor(b / half + 1e-6) * half, since = Math.max(0, (b - k) * this.slow * this.m.perBeat);
    this.x = this.place(k) + since * this.step; this.till = this.place(k + half) - 270;
    if (this.x >= this.till) this.amp = 0;
  }
  /** What has to be done at this frame, and when next. */
  look() {
    const { i, m, e } = this;
    this.next = i + LOOK;
    if (!this.follows) return;
    const b = this.tapeBeat(i), half = e.tape.each / 2;
    if (this.runs) {
      const now = this.place(b), next = this.place(this.tapeBeat(i + LOOK)), err = this.x - (now - BEFORE);
      // (Behind a place where the song itself stumbles it catches up within half a second.)
      if (Math.abs(err) < 2400) { this.pace = clamp((next - now) / (LOOK * this.step) - (0.5 * err) / m.rate, 1 - 2 * NEARLY, 1 + 2 * NEARLY); return; }
      this.runs = false; this.pace = 1;
    }
    if (this.locks && i > 0) {
      // The next eighth of the song: is it now, or before we look again?
      const k = Math.round(b / half), off = (k * half - b) * this.slow * m.perBeat;
      if (off > -1 && off <= 0.5 && this.lock !== k) {
        this.lock = k;
        if (this.lays(k)) {
          const there = this.place(b) - BEFORE;
          if (this.chops) { this.jump(there, 72); this.amp = 1; this.falls = 0; this.till = this.place((k + 1) * half) - 270; }
          else this.jump(k % ANEW ? this.alike(there, 0, ASIDE) : there, OVER, m.part === "voice" ? OVER : 72);
          return this.soon(b, half);
        }
      }
    }
    if (this.locks) this.soon(b, half);
    if (this.chops) return;
    const want = this.place(b), err = this.x - want;
    if (i < this.waits) return;
    // (A head that is ahead would strike the next stroke before its time: it is put where it comes to it just then.)
    if (this.locks) {
      const k = Math.floor(b / half + 1e-4) + 1, left = (k * half - b) * this.slow * m.perBeat, there = this.place(k * half) - BEFORE;
      if (this.lays(k)) {
        if (this.x + left * this.step > there + 40 && this.x + (LOOK + OVER) * this.step > there) { this.jump(this.alike(there - left * this.step, 0), Math.min(OVER, Math.max(60, Math.floor((there - this.x) / this.step)))); return; }
        // (It is laid there in a moment anyway: one going over into the other is not broken off by the next.)
        if (left < OVER) return;
      }
    }
    if (Math.abs(err) < STRAY) return;
    this.jump(this.alike(want - Math.sign(err) * STRAY * 0.45), OVER);
  }
  /** So that no eighth is stepped over. */
  soon(b, half) {
    const k = Math.floor(b / half + 1e-4) + 1, off = Math.round((k * half - b) * this.slow * this.m.perBeat);
    if (off > 0 && off < LOOK) this.next = this.i + off;
  }
  /** Whether the head is laid on an eighth of the song. */
  lays(k) { return this.chops || k % ANEW === 0 || this.m.struck((k * this.e.tape.each) / 2, this.e.tape.each); }
  /** Somewhere else from now on, and there for `long` frames at least; heard to go over within so many. */
  jump(to, long, heard = long) { this.old = this.x; this.x = to; this.fade = this.long = heard; this.waits = this.i + long; }
  /** About a sample, the place where the song goes on most like it does here. The whole song is asked, whichever part this plays: its voice and its bed are one recording, and go over at the same moment to the same place. */
  alike(about, after = ABOUT, before = ABOUT) {
    const { m, x, dir } = this, own = m.own, other = m.other, points = LIKE >> 2;
    const e0 = m.mono(own, x, dir, points);
    if (e0 < 1) return about;
    let best = about, most = -Infinity;
    const tries = (from, to, by) => {
      for (let d = from; d <= to; d += by) {
        const energy = m.mono(other, about + d, dir, points);
        let xy = 0;
        for (let k = 0; k < points; k++) xy += own[k] * other[k];
        const y = xy / Math.sqrt(energy + 1) - 1e-6 * Math.abs(d);
        if (y > most) { most = y; best = about + d; }
      }
    };
    tries(-before, after, 10);
    const rough = best - about;
    tries(Math.max(-before, rough - 8), Math.min(after, rough + 8), 2);
    return best;
  }
  /** Adds itself; says whether there is more. */
  run(L, R, from, to) {
    const { m } = this, { l, r, ol, or } = m;
    m.from = this.source;
    if (this.i < 0) { const n = Math.min(-this.i, to - from); this.i += n; from += n; }
    while (from < to) {
      if (this.i >= this.ends) return false;
      if (this.i >= this.next) this.look();
      let n = Math.min(to - from, this.next - this.i, this.ends - this.i);
      const { i, e, dir, edge, ends, gain, crush } = this, wow = m.wow(e.f + i);
      let s0 = this.step * this.pace * dir * wow, s1 = s0;
      if (e.runs) { const [a, b] = e.runs; s0 *= a + ((b - a) * i) / this.n; s1 *= a + ((b - a) * (i + n)) / this.n; }
      m.read(this.x, s0, s1, n, l, r);
      const fading = this.fade > 0;
      if (fading) m.read(this.old, s0, s1, n, ol, or);
      for (let k = 0; k < n; k++) {
        let u = l[k], v = r[k];
        if (fading && this.fade > 0) { const w = this.fade-- / this.long; u += (ol[k] - u) * w; v += (or[k] - v) * w; }
        if (crush > 1) { if (this.count-- <= 0) { this.count = crush - 1; this.heldL = u; this.heldR = v; } u = this.heldL; v = this.heldR; }
        // (A drummer's eighth is let go before his next stroke would come in too early.)
        if (this.x + s0 * k > this.till) this.falls = 1 / OUT;
        if (this.falls) this.amp = Math.max(0, this.amp - this.falls);
        const at = i + k, begun = at - (this.since ?? 0);
        let g = gain * this.amp;
        if (begun < this.enters) g *= (begun + 1) / this.enters;
        if (ends - at < edge) g *= (ends - at) / edge;
        L[from + k] += u * g; R[from + k] += v * g;
      }
      const by = ((s0 + s1) / 2) * n;
      this.x += by; this.old += by;
      this.i += n; from += n;
    }
    return this.i < this.ends;
  }
}

/** The machine: what is on it is the same for all (`time.tape`), and which part of it one hears is this one's own. */
export class Machine {
  constructor(part, { up, worn, crush }, { rate, bpm, clock, tape }) {
    if (!tape) throw new TypeError("there is no song on the tape");
    const p = PARTS[part];
    Object.assign(this, { part, up, worn, crush, rate, tape, perBeat: (60 / bpm) * rate, clock: new Clock({ rate, bpm, clock }), playing: [], runs: new Map() });
    // (A tape that nobody has taken apart has only its whole.)
    this.guess = p.map(([side, much]) => [tape[side], much]).filter(([sides]) => sides);
    this.net = tape.net && p.map(([side, much]) => [tape.net[side], much]);
    for (const name of ["l", "r", "ol", "or", "sl", "sr"]) this[name] = new Float32Array(LOOK);
    // What is asked where it goes on best: all of it, and who sings once more, for there it is heard most.
    const asked = (sides) => [sides.a, sides.v].filter(Boolean).map((x) => [x, 1]);
    this.asked = new Map([[this.guess, asked(tape)], [this.net, tape.net && asked(tape.net)]]);
    this.own = new Float32Array(LIKE >> 2); this.other = new Float32Array(LIKE >> 2);
    this.tops = [0, 1].map(() => new Svf(rate, 17000 - 13500 * Math.sqrt(worn), 0.7)); this.lows = [0, 1].map(() => new Svf(rate, 20 + 260 * worn * worn, 0.7)); this.hiss = new Noise(77);
  }
  /** Which cuts go on from the very place the last has come to: those are no cuts, and are played as one. */
  ready(events) {
    const perBeat = this.perBeat, all = events.filter((e) => e.tape).sort((a, b) => a.f - b.f);
    if (all.length < events.length) throw new TypeError("the song's tape is played by its eighths, and not by notes");
    const last = [];
    for (const e of all) {
      const k = e.runs || e.rev ? -1 : last.findIndex(({ o }) => Math.abs(o.f + o.n - e.f) <= 2 && !o.rev && !o.runs && (o.slow ?? 1) === (e.slow ?? 1) && (o.up ?? 0) === (e.up ?? 0) && (o.crush ?? 1) === (e.crush ?? 1) && Math.abs(o.vel - e.vel) < 0.02 && Math.abs(o.from + (this.clock.at(o.f + o.n - 1).beat - this.clock.at(o.f).beat) / (o.slow ?? 1) - e.from) < 0.02);
      if (k >= 0) { const { run } = last[k]; run.n = e.f + e.n - run.first.f; this.runs.set(e, run); last[k].o = e; }
      else { const run = { first: e, n: e.n, cut: null }; this.runs.set(e, run); last.push({ o: e, run }); }
      while (last.length > 12) last.shift();
    }
    return [];
  }
  note(e) { this.resume(e, 0); }
  resume(e, elapsed) {
    const run = this.runs.get(e) ?? { first: e, n: e.n, cut: null };
    if (run.cut && this.playing.includes(run.cut)) return;
    const gone = e.f - run.first.f + elapsed;
    run.cut = new Cut(this, run.first, run.n, gone);
    this.playing.push(run.cut);
  }
  /** Between its beats a song goes evenly; before the first and after the last as it did there. */
  place(beat, each) {
    const { beats, first } = this.tape, x = first + beat / each, k = clamp(Math.floor(x), 0, beats.length - 2);
    return beats[k] + (beats[k + 1] - beats[k]) * (x - k);
  }
  struck(beat, each) { const { hits, first } = this.tape, h = 2 * (first + beat / each), k = Math.round(h); return Math.abs(h - k) < 0.01 && hits[k] > STRUCK; }
  /** A worn machine's speed strays, slowly and quickly. */
  wow(frame) { const t = frame / this.rate, { worn } = this; return worn ? 1 + worn * (0.0045 * (sine(t * 0.63) - 0) + 0.0012 * sine(t * 7.1)) : 1; }
  /** So many samples about, every fourth of them and both sides as one, into `out`; gives their energy. */
  mono(out, x, dir, points) {
    let energy = 0;
    out.fill(0, 0, points);
    const x0 = Math.round(x);
    for (const [[l, r], much] of this.asked.get(this.from)) for (let k = 0; k < points; k++) { const p = x0 + 4 * dir * k; if (p >= 0 && p < l.length) out[k] += much * (l[p] + r[p]); }
    for (let k = 0; k < points; k++) energy += out[k] * out[k];
    return energy;
  }
  /** `n` samples from `x` on, each `s0` (going to `s1`) after the last, by the four about each. */
  read(x, s0, s1, n, L, R) {
    const { grain } = this.tape, by = (s1 - s0) / n;
    L.fill(0, 0, n); R.fill(0, 0, n);
    for (const [[l, r], much] of this.from) {
      const last = l.length - 3, g = much * grain;
      let p = x, s = s0;
      for (let i = 0; i < n; i++) {
        const k = Math.floor(p), t = p - k;
        if (k >= 1 && k < last) {
          let a = l[k - 1], b = l[k], c = l[k + 1], d = l[k + 2];
          L[i] += g * (b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))));
          a = r[k - 1]; b = r[k]; c = r[k + 1]; d = r[k + 2];
          R[i] += g * (b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))));
        }
        p += s; s += by;
      }
    }
  }
  run(L, R, from, to) {
    const { sl, sr, worn, playing } = this;
    for (let a = from; a < to; a += LOOK) {
      const n = Math.min(LOOK, to - a);
      if (!worn) { this.sum(L, R, a, a + n); continue; }
      const busy = playing.length > 0;
      sl.fill(0, 0, n); sr.fill(0, 0, n);
      this.sum(sl, sr, 0, n);
      const [tl, tr] = this.tops, [ll, lr] = this.lows, drive = 1 + 3 * worn;
      for (let i = 0; i < n; i++) {
        const z = busy ? this.hiss.next() * 0.003 * worn : 0;
        ll.run(tl.run(soft((sl[i] + z) * drive) / Math.sqrt(drive))); lr.run(tr.run(soft((sr[i] + z) * drive) / Math.sqrt(drive)));
        L[a + i] += ll.high; R[a + i] += lr.high;
      }
    }
  }
  sum(L, R, from, to) {
    const { playing } = this;
    let more = 0;
    for (const c of playing) if (c.run(L, R, from, to)) playing[more++] = c;
    playing.length = more;
  }
}

/** The song that was dropped: `all` of it, its `voice`, its `drums`, its `bed` (neither of them), its `band` (no voice) or its `groove` (no drums); `up` semitones higher, `each` beats of ours to one of its own, `worn` so far, `crush` every so many samples one. */
export const guest = (part = "all", { up = 0, each = 1, worn = 0, crush = 1, ...strip } = {}) => {
  if (!Object.hasOwn(PARTS, part)) throw new RangeError(`there is no "${part}" of a song (there is ${TAPES.join(", ")})`);
  const ok = (what, x, a, b) => { if (!(typeof x === "number" && x >= a && x <= b)) throw new RangeError(`a tape's ${what} goes from ${a} to ${b}, not ${JSON.stringify(x)}`); };
  ok("up", up, -36, 36); ok("each", each, 1 / 8, 8); ok("worn", worn, 0, 1); ok("crush", crush, 1, 64);
  return player((time) => new Machine(part, { up, worn, crush }, time), { level: -6, room: -22, duck: 0.25, cut: 30, ...strip });
};
