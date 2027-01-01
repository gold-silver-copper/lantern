// The song that was dropped, as a tape that goes round on a machine: the whole of it, its voice, its drums, or what is left without
// those two (its bed). It is told where to play from in the song's own beats, so every cut lies on them however they drift; and how
// long that lasts in ours. Time and pitch are two things: what has to go faster is spliced where the sound is most like itself.

import { PARTS } from "../hear/tape.js";
import { Clock, Noise, Svf, clamp, player, sine, soft } from "./dsp.js";

/** Frames between two looks at where the head should be, and how far it may have strayed from there (samples) before it is put right. */
const LOOK = 256, STRAY = 620;
/** How far about its place a better one is looked for, how much is compared, and over how many frames one goes into the other. */
const ABOUT = 500, LIKE = 560, OVER = 480;
/** A stroke is entered so many samples before it, over so many frames; and what ends is let go over so many. */
const BEFORE = 72, IN = 60, OUT = 220;
/** How strong a stroke of the song has to be (0 to 1) for the tape to be laid on it anew. */
const STRUCK = 0.3;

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
    // A short piece is only cut out; a longer one keeps to the song's beat; a drummer's is cut at each eighth, and goes at his own speed between.
    const short = e.runs || beats <= 0.51;
    this.follows = !e.runs && !(short && n * this.step <= there * 1.04) && !(machine.part === "drums" && short);
    this.chops = this.follows && machine.part === "drums" && !e.rev;
    this.locks = this.follows && !e.rev && (this.chops || machine.part === "all" || machine.part === "band");
    // (What is only cut out ends where the next stroke of the song would come.)
    this.ends = short && !e.runs && machine.part === "drums" ? Math.min(n, Math.floor((there - BEFORE) / this.step)) : n;
    this.edge = Math.max(8, Math.min(OUT, this.ends >> 2));
    this.x = a - (e.rev ? 0 : BEFORE); this.old = 0; this.fade = 0; this.long = OVER;
    this.amp = 1; this.falls = 0; this.till = this.chops ? this.place((Math.floor((2 * this.from) / e.tape.each + 1e-6) + 1) * (e.tape.each / 2)) - 270 : Infinity;
    this.heldL = this.heldR = this.count = 0;
    this.next = this.i;
    if (gone) { this.x = this.place(this.tapeBeat(gone)); if (!this.follows) this.x = a + this.dir * this.gone(gone); this.since = gone; if (this.chops) this.catch(gone); }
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
    if (this.locks && i > 0) {
      // The next eighth of the song: is it now, or before we look again?
      const k = Math.round(b / half), at = k * half, off = (at - b) * this.slow * m.perBeat;
      if (Math.abs(off) < 1 && this.lock !== k) {
        this.lock = k;
        if (this.chops || m.struck(at, e.tape.each)) { this.jump(this.place(at) - BEFORE, 72); this.amp = 1; this.falls = 0; this.till = this.chops ? this.place(at + half) - 270 : Infinity; return this.soon(b, half); }
      }
    }
    if (this.locks) this.soon(b, half);
    if (this.chops) return;
    const want = this.place(b), err = this.x - want;
    if (this.fade > 0) return;
    // (A head that is ahead would strike the next stroke before its time: it is put where it comes to it just then.)
    if (this.locks) { const at = (Math.floor(b / half + 1e-4) + 1) * half, left = (at - b) * this.slow * m.perBeat, there = this.place(at) - BEFORE; if (m.struck(at, e.tape.each) && this.x + left * this.step > there + 40 && this.x + (LOOK + OVER) * this.step > there) { this.jump(this.alike(there - left * this.step, 0), Math.min(OVER, Math.max(60, Math.floor((there - this.x) / this.step)))); return; } }
    if (Math.abs(err) < STRAY) return;
    this.jump(this.alike(want - Math.sign(err) * STRAY * 0.45), OVER);
  }
  /** So that no eighth is stepped over. */
  soon(b, half) {
    const k = Math.floor(b / half + 1e-4) + 1, off = Math.round((k * half - b) * this.slow * this.m.perBeat);
    if (off > 0 && off < LOOK) this.next = this.i + off;
  }
  jump(to, long) { this.old = this.x; this.x = to; this.fade = this.long = long; }
  /** About a sample, the place where the tape goes on most like it does here. */
  alike(about, after = ABOUT) {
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
    tries(-ABOUT, after, 10);
    const rough = best - about;
    tries(rough - 8, Math.min(after, rough + 8), 2);
    return best;
  }
  /** Adds itself; says whether there is more. */
  run(L, R, from, to) {
    const { m } = this, { l, r, ol, or } = m;
    if (this.i < 0) { const n = Math.min(-this.i, to - from); this.i += n; from += n; }
    while (from < to) {
      if (this.i >= this.ends) return false;
      if (this.i >= this.next) this.look();
      let n = Math.min(to - from, this.next - this.i, this.ends - this.i);
      const { i, e, dir, edge, ends, gain, crush } = this, wow = m.wow(e.f + i);
      let s0 = this.step * dir * wow, s1 = s0;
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
        if (begun < IN) g *= (begun + 1) / IN;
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
class Machine {
  constructor(part, { up, worn, crush }, { rate, bpm, clock, tape }) {
    if (!tape) throw new TypeError("there is no song on the tape");
    const p = PARTS[part];
    Object.assign(this, { part, up, worn, crush, rate, tape, perBeat: (60 / bpm) * rate, clock: new Clock({ rate, bpm, clock }), playing: [], runs: new Map() });
    // (A tape that nobody has taken apart has only its whole.)
    this.from = p.map(([side, much]) => [tape[side], much]).filter(([sides]) => sides);
    for (const name of ["l", "r", "ol", "or", "sl", "sr"]) this[name] = new Float32Array(LOOK);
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
    for (const [[l, r], much] of this.from) for (let k = 0; k < points; k++) { const p = x0 + 4 * dir * k; if (p >= 0 && p < l.length) out[k] += much * (l[p] + r[p]); }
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

/** The song's tape: `all` of it, its `voice`, its `drums`, its `bed` (neither of them), its `band` (no voice) or its `groove` (no drums); `up` semitones higher at the same speed, `worn` so far, `crush` every so many samples one. */
export const reel = (part = "all", { up = 0, worn = 0, crush = 1, ...strip } = {}) => {
  if (!Object.hasOwn(PARTS, part)) throw new RangeError(`there is no "${part}" on the tape (there is ${TAPES.join(", ")})`);
  const ok = (what, x, a, b) => { if (!(typeof x === "number" && x >= a && x <= b)) throw new RangeError(`a tape's ${what} goes from ${a} to ${b}, not ${JSON.stringify(x)}`); };
  ok("up", up, -24, 24); ok("worn", worn, 0, 1); ok("crush", crush, 1, 64);
  return player((time) => new Machine(part, { up, worn, crush }, time), { level: -6, room: -22, duck: 0.25, cut: 30, ...strip });
};

// ---- Her voice as an instrument ----

/** How much is in the way of a syllable that is moved by a semitone, whose length is another (by a factor of two), that lies outside the hook, and of which the ear is not sure; and what speaks for one that follows the last. */
const MOVED = 0.55, LENGTH = 0.8, ELSEWHERE = 0.9, UNSURE = 1.2, FOLLOWS = 1.6;
/** Notes are played by her own syllables: the one that is most like the note, moved by as little as that takes, in her own octave. Those that come one after another as she sang them are one piece of tape, and no cut is heard between them. */
class Words {
  constructor(how, time) {
    const { tape } = time;
    if (!tape) throw new TypeError("there is no song on the tape");
    this.each = how.each ?? 1; this.m = new Machine(tape.who, how, time); this.cuts = new Map(); this.seen = { pitch: 0 };
  }
  ready(events) {
    const { words } = this.m.tape, { m, each, cuts } = this, known = new Map(), on = (e) => m.clock.at(e.f).beat;
    let last = null, was = null;
    for (const e of [...events].sort((a, b) => a.f - b.f || b.midi - a.midi)) {
      // (Of a chord she sings the highest.)
      if (!words.length || (was && was.f === e.f)) continue;
      const beats = m.clock.at(e.f + e.n).beat - on(e), gone = was ? on(e) - on(was) : 0, far = (w) => { const d = (((e.midi - w.midi) % 12) + 18) % 12 - 6; return d; };
      const cost = (w) => MOVED * Math.abs(far(w)) + LENGTH * Math.abs(Math.log2(beats / (w.long * each))) + (w.hook ? 0 : ELSEWHERE) + UNSURE * (1 - w.sure);
      const after = last !== null && words[last + 1] && Math.abs((words[last + 1].from - words[last].from) * each - gone) < 0.06 ? last + 1 : null;
      const name = `${Math.round(e.midi * 2)}:${beats.toFixed(2)}`;
      let k = known.get(name);
      if (k === undefined) { k = 0; words.forEach((w, i) => { if (cost(w) < cost(words[k])) k = i; }); known.set(name, k); }
      if (after !== null && cost(words[after]) < cost(words[k]) + FOLLOWS) k = after;
      const w = words[k], own = w.long * each, slow = beats > own * 1.15 ? Math.min(2.2, beats / own) : 1;
      cuts.set(e, { f: e.f, n: e.n, vel: Math.min(1, 0.55 + 0.45 * (e.vel ?? 0.75) / 0.75), tape: { each }, from: w.from * each, up: far(w), slow, rate: 1 });
      last = k; was = e;
    }
    return m.ready([...cuts.values()]);
  }
  note(e) { const c = this.cuts.get(e.whole ?? e); if (!c) return; this.seen.pitch = e.midi; if (e.whole) this.m.resume(c, e.f - c.f); else this.m.note(c); }
  run(L, R, from, to) { this.m.run(L, R, from, to); }
}
export const words = ({ up = 0, worn = 0, crush = 1, each = 1, ...strip } = {}) => player((time) => new Words({ up, worn, crush, each }, time), { octave: 4, level: -4, room: -16, echo: -20, duck: 0.1, cut: 130, ...strip });
