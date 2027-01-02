// Plays a score. One path for everything: what is heard live, what is written
// to a file and what the tests measure are the same samples.

import { part } from "../music/phrase.js";
import { Desk, gain, stands, swells } from "./desk.js";
import { stands as comes } from "./under.js";
import { Biquad, Svf, clamp, db, keep, soft, yields } from "../players/dsp.js";

/** Frames worked on at a time. */
export const BLOCK = 128;
/** Seconds played unheard before a place that is gone to, so that it rings. (A slow machine is asked for fewer.) */
const BEFORE = 3;
/** Seconds of running strokes to reconstruct per strip. The longest rises are 16 beats (under 18 s at thall’s 56 bpm); 32-beat falls sound for 4 s. */
const REPLAY = 32;
/** And the most of them where an echo swells. */
const SWELL = 12;
/** The highest a sample goes. */
const CEILING = db(-2.2);

/** What a master does to the whole: a glue, a soft edge, and a limiter that looks ahead. */
class Master {
  constructor(rate, { loud = 0, top = -1 } = {}) {
    this.gain = db(loud);
    // One Butterworth section narrows the lows without delaying the attack in the middle.
    this.floor = new Biquad(rate, "high", 110, Math.SQRT1_2);
    this.tops = [new Biquad(rate, "shelf", 6000, 0.6, top), new Biquad(rate, "shelf", 6000, 0.6, top)];
    this.lows = [new Svf(rate, 24), new Svf(rate, 24)];
    this.level = 0; this.limit = 1; this.held = 0;
    this.rise = keep(0.012, rate); this.fall = keep(0.16, rate);
    this.back = keep(0.07, rate);
    this.ahead = Math.round(0.003 * rate);
    this.l = new Float32Array(this.ahead); this.r = new Float32Array(this.ahead);
    this.at = 0;
    this.ease = keep(0.0007, rate);
    this.past = new Float64Array(8);
  }
  between(x, at) {
    const p = this.past;
    const y = Math.abs(0.5625 * (p[at + 1] + p[at + 2]) - 0.0625 * (p[at] + x)) * 1.03;
    p[at] = p[at + 1]; p[at + 1] = p[at + 2]; p[at + 2] = x;
    return y;
  }
  run(L, R, n) {
    const { gain, lows: [hl, hr], rise, fall, back, ahead, l, r, ease } = this;
    for (let i = 0; i < n; i++) {
      const mid = (L[i] + R[i]) * 0.5 * gain, side = this.floor.run((L[i] - R[i]) * 0.5 * gain);
      hl.run(mid + side); hr.run(mid - side);
      let [a, b] = [this.tops[0].run(hl.high), this.tops[1].run(hr.high)];
      const x = Math.max(Math.abs(a), Math.abs(b));
      this.level = x > this.level ? x + (this.level - x) * rise : x + (this.level - x) * fall;
      const glue = this.level > 0.35 ? (this.level / 0.35) ** -0.35 : 1;
      a = 1.25 * soft(a * glue * 0.95); b = 1.25 * soft(b * glue * 0.95);
      // (And what lies half way between two samples, which can be higher than both.)
      const high = Math.max(Math.abs(a), Math.abs(b), this.between(a, 0), this.between(b, 4));
      const want = high > CEILING ? CEILING / high : 1;
      // Down at once for as long as the peak is on its way, then slowly up.
      if (want < this.limit) { this.limit = want; this.held = ahead; }
      else if (this.held > 0) this.held--;
      else this.limit = 1 + (this.limit - 1) * back;
      this.now = this.limit + ((this.now ?? 1) - this.limit) * ease;
      const { at } = this;
      const [y, z] = [l[at], r[at]];
      l[at] = a; r[at] = b;
      this.at = at + 1 === ahead ? 0 : at + 1;
      L[i] = clamp(y * this.now, -CEILING, CEILING); R[i] = clamp(z * this.now, -CEILING, CEILING);
    }
  }
}

/**
 * How near one stroke of the drummers is, 0 to 1, by the score and not by its sound: there in a millisecond, held for as
 * long as a kick has its weight, and soon gone. (That it is only the lows, only the kick and over at once is how Odeholm
 * mixes, Herbst and Mynett 2025; for how long is ours.)
 */
class Near {
  constructor(rate, strokes) {
    this.strokes = strokes; this.next = 0; this.until = -1; this.hard = this.now = 0; this.out = new Float32Array(BLOCK);
    this.hold = Math.round(0.04 * rate); this.up = keep(0.0005, rate); this.down = keep(0.02, rate);
  }
  run(begin) {
    const { strokes, out, hold, up, down } = this;
    for (let i = 0; i < BLOCK; i++) {
      for (let e; (e = strokes[this.next])?.f <= begin + i; this.next++) { this.hard = e.vel; this.until = e.f + hold; }
      const want = begin + i < this.until ? this.hard : 0;
      this.now = want + (this.now - want) * (want > this.now ? up : down);
      if (this.now < 1e-6) this.now = 0;
      out[i] = this.now;
    }
  }
}

/** Blocks in one trace, and how many samples of a player's sound become one of it. */
const TRACE = 15, THIN = 8;
const WIDE = TRACE * (BLOCK / THIN);

/** How loud a strip is where lines ran through sections, as `[frame, times]` one after another: as it is before them, and again with the next note after. */
function ridden(rides, events, rate) {
  if (!rides.length) return null;
  const out = [[0, 1]], step = Math.round(0.003 * rate), put = (f, g) => { const [was] = out.at(-1); out.push([Math.max(f, was + 1), g]); };
  rides.sort((a, b) => a.points[0][0] - b.points[0][0]).forEach(({ points, ends }, i, all) => {
    put(points[0][0] - step, out.at(-1)[1]);
    for (const [f, g] of points) put(f, g);
    // (What still rings of the last note rings as loud as it was.)
    const next = events.find((e) => e.f >= ends - step)?.f;
    if (next !== undefined && next !== all[i + 1]?.points[0][0]) { put(next - step, out.at(-1)[1]); put(next, 1); }
  });
  return out;
}

/** One player at the desk: his instrument, what he has yet to play, and how his strip stands. */
class Strip {
  constructor(name, p, of, { rate, bpm, clock, events, sections, rides = [], tape = null }, desk) {
    Object.assign(this, { name, p, of, perBeat: (60 / bpm) * rate, inst: of.make({ rate, bpm, clock, tape }), events: events.filter((e) => e.p === p), next: 0, held: 0, lid: null, until: 0, began: 0, quiet: 1e9 });
    const gain = db(of.level + of.trim), filters = (f) => [new Svf(rate, f), new Svf(rate, f)];
    this.left = gain * Math.min(1, 1 - of.pan); this.right = gain * Math.min(1, 1 + of.pan);
    this.sends = desk.sends(name, of); this.faders = desk.faders(name, of);
    this.cuts = of.cut > 20 ? filters(of.cut) : null; this.lids = filters(1000);
    // (What a section leaves shut is still shut while it rings on, in the next one or after the last.)
    this.sweeps = sections.flatMap((s, i) => (name in s.sweep ? [{ f: s.f, n: s.n, of: s.sweep[name], last: i === sections.length - 1 }] : []));
    // A line held through sections goes with their heat, and is still in their gaps.
    this.ride = ridden(rides.filter((x) => x.p === p), this.events, rate); this.rode = 0;
    // Who gives way only under a corner: how much of that, what he has there, and whom he hears (from whoever has the desk).
    const low = of.drums ? null : yields(of.duck);
    this.by = low?.by; this.much = low?.much ?? 0; this.corner = low ? 1 - Math.exp((-2 * Math.PI * low.under) / rate) : 0; this.lowL = this.lowR = 0; this.near = null;
    this.squeeze = keep(0.0015, rate); this.ease = keep(0.09, rate); this.rate = rate;
  }

  /** Has a note played. A tape head can jump straight to the frame heard. */
  strike(e, elapsed = 0) {
    if (!elapsed) this.inst.note(e);
    else if (this.inst.resume) this.inst.resume(e, elapsed);
    else {
      const from = e.from + (e.rev ? 0 : elapsed * e.rate / this.perBeat / (e.slow ?? 1));
      this.inst.note({ ...e, from, f: e.f + elapsed, n: e.n - elapsed });
    }
    this.until = Math.max(this.until, e.f + e.n); this.quiet = 0; this.began = e.f;
  }

  /** Rebuild only the strokes still going, yielding to the worker every few blocks. */
  *seek(at, L, R) {
    const held = [], strokes = [];
    for (let e; (e = this.events[this.next])?.f < at; this.next++) {
      // Players do not report how long a stroke rings past its gate. Only the usual preroll catches those tails.
      if (e.f + e.n <= at) continue;
      // A pitched drum can choke another stroke. Replay them in order or skip them, never strike late.
      if (e.hit || (this.of.drums && !e.tape)) {
        if (e.f >= at - REPLAY * this.rate) strokes.push(e);
      } else held.push(e);
    }
    let frame = strokes[0]?.f ?? at, blocks = 0, next = 0;
    while (frame < at) {
      while (strokes[next]?.f <= frame) this.strike(strokes[next++]);
      const n = Math.min(BLOCK, (strokes[next]?.f ?? at) - frame);
      L.fill(0); R.fill(0); this.inst.run(L, R, 0, n); frame += n;
      if (++blocks % 16 === 0) yield;
    }
    for (const e of held) {
      if (e.tape) this.strike(e, at - e.f);
      else this.strike({ ...part(e, (at - e.f) / e.n, 1), n: e.f + e.n - at, f: at, began: e.f, whole: e });
    }
  }

  /** The block that begins at a frame, into `L` and `R`. False if there is nothing in it. */
  run(L, R, begin) {
    const { events, inst } = this;
    const due = () => events[this.next]?.f < begin + BLOCK;
    // (Who has been silent for a second, and has nothing to play, is not asked.)
    if (!due() && begin >= this.until && this.quiet > this.rate) return false;
    L.fill(0); R.fill(0);
    let from = 0;
    while (due()) {
      const e = events[this.next++], to = Math.max(from, e.f - begin);
      if (to > from) inst.run(L, R, from, to);
      this.strike(e);
      from = to;
    }
    if (from < BLOCK) inst.run(L, R, from, BLOCK);
    if (this.ride) this.rides(L, R, begin);
    this.shut(L, R, begin);
    if (this.of.press) this.press(L, R, this.of.press);
    return true;
  }

  /** As loud as the line that runs through is there: straight from point to point, by the frame. */
  rides(L, R, begin) {
    const { ride } = this;
    while (this.rode && ride[this.rode][0] > begin) this.rode--;
    for (let i = 0; i < BLOCK; i++) {
      const f = begin + i;
      while (ride[this.rode + 1]?.[0] <= f) this.rode++;
      const [a, g] = ride[this.rode], next = ride[this.rode + 1], k = f <= a || !next ? g : g + ((next[1] - g) * (f - a)) / (next[0] - a);
      if (k !== 1) { L[i] *= k; R[i] *= k; }
    }
  }

  /** The strip's lid: how far it is open where a section moves it, along all of its points. */
  shut(L, R, at) {
    const there = (at) => this.sweeps.find((x) => at >= x.f && (x.last || at < x.f + x.n)), w = there(at) ?? (at >= this.until ? there(this.began) : undefined);
    let want = 1;
    if (w) {
      const { of } = w, last = of.length - 1, x = Math.min(1, (at - w.f) / w.n) * last, i = Math.min(x | 0, Math.max(0, last - 1));
      want = last ? of[i] + (of[i + 1] - of[i]) * (x - i) : of[0];
    }
    this.lid = this.lid === null ? want : this.lid + (want - this.lid) * 0.12;
    if (this.lid > 0.995) return;
    const f = 90 * 200 ** clamp(this.lid, 0, 1), [l, r] = this.lids;
    l.set(f, 0.9); r.set(f, 0.9);
    for (let i = 0; i < BLOCK; i++) { L[i] = l.run(L[i]); R[i] = r.run(R[i]); }
  }

  /** Beside the strip as it is, the same squeezed flat: what is soft comes up, what is hard keeps its point. */
  press(L, R, much) {
    let level = this.held;
    for (let i = 0; i < BLOCK; i++) {
      const x = Math.max(Math.abs(L[i]), Math.abs(R[i]));
      level = x > level ? x + (level - x) * this.squeeze : x + (level - x) * this.ease;
      const g = 0.42 / (0.12 + level);
      L[i] = L[i] * (1 - 0.35 * much) + soft(L[i] * g * 1.3) * 0.5 * much;
      R[i] = R[i] * (1 - 0.35 * much) + soft(R[i] * g * 1.3) * 0.5 * much;
    }
    this.held = level < 1e-9 ? 0 : level;
  }
}

export class Renderer {
  /**
   * The sound begins at `start`, a frame of the score. `tell`, if given, hears what a page
   * may draw, before it is heard: `{ f, scope, seen }` for each 1920 frames from `f`, with
   * each player's own sound, thinned, and his instrument's pitch and how far its mouth is open.
   * `before` is how many seconds are played unheard before the first.
   */
  constructor(score, song, start = 0, tell = null, before = BEFORE) {
    const { rate, players } = score, m = song.master;
    this.score = score; this.tell = tell; this.blocks = 0; this.gains = !!score.under || score.sections.some((s) => s.gain);
    // (Where an echo swells it is played from where that begins, unless the machine is slow.)
    const from = Math.min(start - before * rate, before < BEFORE ? start : Math.max(swells(score, start), start - SWELL * rate));
    // (A fader goes straight from block to block: so where one moves the blocks lie as they do for who hears it from the beginning.)
    const lies = score.desk || score.sections.some((x) => x.move) ? BLOCK : 1;
    this.at = Math.max(0, Math.floor(from / lies) * lies);
    this.desk = new Desk(score, m, this.at, BLOCK);
    this.strips = players.map((name, p) => new Strip(name, p, song.players[name], score, this.desk));
    this.near = new Map();
    for (const s of this.strips) if (s.by) {
      if (!this.near.has(s.by)) this.near.set(s.by, new Near(rate, score.events.filter((e) => e.hit === s.by && song.players[players[e.p]].drums)));
      s.near = this.near.get(s.by).out;
    }
    // Whoever has much to make gives it as jobs: `make` does a part of it and says if there is more, `at` is when it is needed.
    // What is `first` takes long, and is made before that; the rest when there is time, or as it is struck.
    const jobs = this.strips.flatMap((s) => s.inst.ready?.(s.events, from) ?? []).sort((a, b) => a.at - b.at);
    this.first = jobs.filter((j) => j.first); this.later = jobs.filter((j) => !j.first);
    this.enter = this.seek();
    this.scope = new Int8Array(players.length * WIDE);
    this.master = new Master(rate, m);
    // The mix, a strip, and that behind its fader; how hard the drums strike, and how far the others give way.
    for (const name of ["L", "R", "sl", "sr", "struck", "duck"]) this[name] = new Float32Array(BLOCK);
    this.pl = new Float64Array(BLOCK); this.pr = new Float64Array(BLOCK);
    this.follow = 0;
    this.down = keep(0.002, rate); this.up = keep(0.085, rate);
    // (A master hears everything a little late.)
    this.skip = start + this.master.ahead - this.at;
    this.have = 0;
    this.position = start;
  }

  *seek() {
    for (const strip of this.strips) yield* strip.seek(this.at, this.sl, this.sr);
    this.enter = null;
  }

  /** The section of the next `n` frames of which nobody knows yet how loud it is; or -1. */
  unknown(n) { const { score, position } = this; return score.under ? score.sections.findIndex((s, i) => s.f < position + n + 2 * BLOCK && s.f + s.n > position && comes(score, i) === null) : -1; }
  /** Whether something has to be made before the next `n` frames are played. */
  due(n) { return this.first[0]?.at < this.at + n + BLOCK; }
  /** Does a little of what will be needed, the soonest first; `now` only what cannot wait. Whether there was any. */
  prepare(now = false) {
    const [a] = this.first, [b] = this.later, jobs = a && (now || !b || a.at <= b.at) ? this.first : this.later;
    if (!jobs.length) return false;
    if (!jobs[0].make()) jobs.shift();
    return true;
  }
  /** Plays a little of what is not heard, before the place it begins at. Whether there was any. */
  warm() {
    if (this.enter && !this.enter.next().done) return true;
    if (this.have || this.skip < BLOCK) return false;
    for (let i = 0; i < 16 && this.skip >= BLOCK; i++) { this.block(); this.skip -= BLOCK; }
    return true;
  }

  get over() { return this.position >= this.score.frames; }

  /** Fills `L` and `R` from where it is. */
  fill(L, R) {
    for (let done = 0; done < L.length;) {
      if (!this.have) {
        this.block();
        const unheard = Math.min(BLOCK, this.skip);
        this.skip -= unheard;
        this.have = BLOCK - unheard;
      }
      const n = Math.min(this.have, L.length - done), from = BLOCK - this.have;
      L.set(this.L.subarray(from, from + n), done);
      R.set(this.R.subarray(from, from + n), done);
      this.have -= n; done += n;
    }
    // (One that is over soon after its last note goes out with the room, and is not cut off.)
    const { frames, fades, rate } = this.score, out = 0.9 * rate;
    if (fades && this.position + L.length > frames - out) for (let i = 0; i < L.length; i++) { const g = Math.min(1, Math.max(0, (frames - this.position - i) / out)); L[i] *= g; R[i] *= g; }
    this.position += L.length;
  }

  block() {
    while (this.enter) this.enter.next();
    const { L, R, struck, duck, strips, desk } = this;
    for (const b of [L, R, struck]) b.fill(0);
    desk.clear();
    // The drums first: the others make way for them.
    for (const s of strips) if (s.of.drums) this.mix(s, 0);
    for (let i = 0; i < BLOCK; i++) {
      const x = Math.min(1, struck[i] * 0.9), f = this.follow;
      duck[i] = this.follow = x + (f - x) * (x > f ? this.down : this.up);
    }
    for (const x of this.near.values()) x.run(this.at);
    for (const s of strips) if (!s.of.drums) this.mix(s, s.near ? 0 : s.of.duck);
    desk.run(L, R, this.sl, this.sr, this.at);
    this.master.run(L, R, BLOCK);
    // (After the master, or it would give back what is taken away here. What comes out of it is a little late.)
    if (this.gains) { const a = this.stands(this.at - this.master.ahead), b = this.stands(this.at - this.master.ahead + BLOCK); if (a !== 1 || b !== 1) for (let i = 0; i < BLOCK; i++) { const g = a + ((b - a) * i) / BLOCK; L[i] *= g; R[i] *= g; } }
    this.at += BLOCK;
    if (this.tell && ++this.blocks % TRACE === 0) {
      const seen = Float32Array.from({ length: 2 * strips.length }, (_, i) => strips[i >> 1].inst.seen?.[i & 1 ? "mouth" : "pitch"] ?? 0);
      this.tell({ f: this.at - TRACE * BLOCK, scope: this.scope.slice(), seen });
      this.scope.fill(0);
    }
  }

  /** How loud all of it is at a frame, by its section: it goes over from one to the next in a hundredth of a second. */
  stands(frame) {
    const { score } = this, { sections, rate } = score, k = Math.max(0, sections.findLastIndex((s) => s.f <= frame)), own = comes(score, k) ?? 0, now = db(own), since = (frame - sections[k].f) / (0.01 * rate);
    return since >= 1 || !k ? now : now + (db(comes(score, k - 1) ?? own) - now) * (1 - Math.max(0, since));
  }

  /** Puts a strip into the mix, giving way as far as it does. */
  mix(s, away) {
    const { L, R, sl, sr, pl, pr, struck, duck, scope, tell, at } = this, { cuts, near, much, corner, faders, sends, of: { drums } } = s;
    if (!s.run(sl, sr, at)) return;
    const [left, right] = faders ? stands(faders, s.of, at) : [s.left, s.right], [l1, r1] = faders ? stands(faders, s.of, at + BLOCK) : [left, right], dl = (l1 - left) / BLOCK, dr = (r1 - right) / BLOCK;
    const trace = s.p * WIDE + (this.blocks % TRACE) * (BLOCK / THIN);
    let peak = 0, all = 0;
    for (let i = 0; i < BLOCK; i++) {
      let x = sl[i], y = sr[i];
      if (cuts) { cuts[0].run(x); cuts[1].run(y); x = cuts[0].high; y = cuts[1].high; }
      // (One pole, taken away from what it was taken of: it only ever takes, and nothing over it is moved.)
      if (near) { s.lowL += (x - s.lowL) * corner; s.lowR += (y - s.lowR) * corner; x -= much * near[i] * s.lowL; y -= much * near[i] * s.lowR; }
      const g = 1 - away * duck[i];
      x = x * (left + dl * i) * g; y = y * (right + dr * i) * g;
      const h = Math.abs(x) + Math.abs(y);
      if (h > peak) peak = h;
      // (Whose fader is shut still plays.)
      if (faders && (sl[i] > 1e-5 || sl[i] < -1e-5 || sr[i] > 1e-5 || sr[i] < -1e-5)) peak = 1;
      all += h;
      if (drums) struck[i] += h;
      if (tell && i % THIN === 0) scope[trace + i / THIN] = clamp((x + y) * 90, -127, 127);
      L[i] += x; R[i] += y; pl[i] = x; pr[i] = y;
    }
    for (const { to: { l, r }, much: usual, lane } of sends) {
      const g = lane ? gain(lane.at(at)) : usual, dg = lane ? (gain(lane.at(at + BLOCK)) - g) / BLOCK : 0;
      if (g || dg) for (let i = 0; i < BLOCK; i++) { l[i] += pl[i] * (g + dg * i); r[i] += pr[i] * (g + dg * i); }
    }
    // (One that is no number would stay in every filter after it.)
    if (!(all < 1e6)) throw new RangeError(`${s.name} writes sound that is no number`);
    s.quiet = this.at < s.until || peak > 1e-5 ? 0 : s.quiet + BLOCK;
  }
}
