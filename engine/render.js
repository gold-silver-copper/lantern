// Plays a score. One path for everything: what is heard live, what is written
// to a file and what the tests measure are the same samples.

import { Biquad, Echo, Room, Svf, clamp, db, keep, soft } from "../players/dsp.js";

/** Frames worked on at a time. */
export const BLOCK = 128;
/** Seconds played unheard before a place that is gone to, so that it rings. */
const BEFORE = 3;
/** The highest a sample goes. */
const CEILING = db(-2.2);

/** What a master does to the whole: a glue, a soft edge, and a limiter that looks ahead. */
class Master {
  constructor(rate, { loud = 0, top = -1 } = {}) {
    this.gain = db(loud);
    // (Under 110 Hz both sides are one: a floor has no left and right.)
    this.floor = [new Biquad(rate, "high", 110, 0.541), new Biquad(rate, "high", 110, 1.307)];
    this.tops = [new Biquad(rate, "shelf", 6000, 0.6, top), new Biquad(rate, "shelf", 6000, 0.6, top)];
    this.lows = [new Svf(rate), new Svf(rate)];
    for (const f of this.lows) f.set(24, 0.7);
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
      const mid = (L[i] + R[i]) * 0.5 * gain, side = this.floor[1].run(this.floor[0].run((L[i] - R[i]) * 0.5 * gain));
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

/** Blocks in one trace, and how many samples of a player's sound become one of it. */
const TRACE = 15;
const THIN = 8;

export class Renderer {
  /**
   * `players` are the song's; the sound begins at `start`, a frame of the score.
   * `waits`, if given, is called as each player is set up: that can take a while.
   * `tell`, if given, hears `{ f, scope, seen }` for each 1920 frames, before they are heard.
   */
  constructor(score, song, start = 0, tell = null, waits = null) {
    this.score = score;
    // What a page may draw: each player's own sound, thinned, and what its instrument is at.
    this.tell = tell; this.told = 0;
    const many = score.players.length;
    if (tell) this.trace = { scope: new Int8Array(many * TRACE * (BLOCK / THIN)), seen: new Float32Array(many * 3) };
    const { rate, bpm } = score;
    const made = song.players;
    // (The drums first: the others make way for them.)
    const later = this.later = [];
    this.strips = score.players
      .map((name, p) => ({ name, p, of: made[name] }))
      .sort((a, b) => Number(b.of.drums) - Number(a.of.drums))
      .map(({ name, p, of }) => {
        const inst = of.make({ rate, bpm });
        const events = score.events.filter((e) => e.p === p);
        // (Whoever has much to make gives it as jobs, for when there is time.)
        const jobs = inst.ready?.(events, start - BEFORE * rate);
        if (Array.isArray(jobs)) later.push(...jobs);
        waits?.();
        const cuts = [new Svf(rate), new Svf(rate)];
        for (const f of cuts) f.set(of.cut, 0.7);
        const lids = [new Svf(rate), new Svf(rate)];
        const gain = db(of.level + of.trim);
        return {
          name, p, of, inst, events, next: 0, held: 0, cuts, lids, lid: 1, quiet: 1e9, peak: 0,
          left: gain * Math.min(1, 1 - of.pan), right: gain * Math.min(1, 1 + of.pan),
          room: of.room > -50 ? db(of.room) : 0, echo: of.echo > -50 ? db(of.echo) : 0,
          sweeps: score.sections.filter((s) => name in s.sweep).map((s) => ({ f: s.f, n: s.n, of: s.sweep[name] })),
        };
      });
    const m = song.master;
    this.room = new Room(rate, m.room ?? 2.2, m.dark ?? 0.4, m.size ?? 1.1);
    this.echo = new Echo(rate, (60 / bpm) * (m.echo ?? 0.75), m.again ?? 0.42);
    this.master = new Master(rate, m);
    const buffer = () => new Float32Array(BLOCK);
    [this.L, this.R, this.sl, this.sr, this.rl, this.rr, this.el, this.er] = Array.from({ length: 8 }, buffer);
    this.duck = buffer();
    this.struck = buffer();
    this.follow = 0;
    this.down = keep(0.002, rate); this.up = keep(0.085, rate);
    this.squeeze = keep(0.0015, rate); this.ease = keep(0.09, rate);
    // (A master hears everything a little late.)
    const late = this.master.ahead;
    this.at = Math.max(0, start - BEFORE * rate);
    for (const s of this.strips) {
      for (; s.next < s.events.length && s.events[s.next].f < this.at; s.next++) {
        const e = s.events[s.next];
        // What is held into this place is struck there.
        if (!e.hit && !e.tape && e.f + e.n > this.at) s.inst.note({ ...e, n: e.f + e.n - this.at, f: this.at });
      }
    }
    this.skip = start + late - this.at;
    this.a = buffer(); this.b = buffer(); this.have = 0;
    this.position = start;
  }

  /** Does one thing ahead that will be needed. Whether there was one. */
  prepare() { const job = this.later.shift(); job?.(); return !!job; }

  get over() { return this.position >= this.score.frames; }

  /** Fills `L` and `R` from where it is. */
  fill(L, R) {
    let done = 0;
    while (done < L.length) {
      if (!this.have) {
        this.block();
        this.have = BLOCK;
        if (this.skip >= BLOCK) { this.skip -= BLOCK; this.have = 0; continue; }
        this.have -= this.skip; this.skip = 0;
      }
      const n = Math.min(this.have, L.length - done);
      const from = BLOCK - this.have;
      L.set(this.a.subarray(from, from + n), done);
      R.set(this.b.subarray(from, from + n), done);
      this.have -= n; done += n;
    }
    this.position += done;
  }

  block() {
    const { L, R, sl, sr, rl, rr, el, er, duck, score } = this;
    L.fill(0); R.fill(0); rl.fill(0); rr.fill(0); el.fill(0); er.fill(0);
    const begin = this.at;
    const { struck } = this;
    struck.fill(0);
    let drumming = true;
    for (const s of this.strips) {
      if (drumming && !s.of.drums) { this.makeWay(); drumming = false; }
      const more = s.next < s.events.length && s.events[s.next].f < begin + BLOCK;
      // (Who has been silent for a second, and has nothing to play, is not asked.)
      if (!more && s.quiet > score.rate) { s.peak = 0; continue; }
      sl.fill(0); sr.fill(0);
      let from = 0;
      while (s.next < s.events.length && s.events[s.next].f < begin + BLOCK) {
        const e = s.events[s.next++];
        const to = Math.max(from, e.f - begin);
        if (to > from) s.inst.run(sl, sr, from, to);
        s.inst.note(e);
        // (It may take its time to be heard.)
        s.quiet = -e.n;
        from = to;
      }
      if (from < BLOCK) s.inst.run(sl, sr, from, BLOCK);
      this.lid(s, begin);
      if (s.of.press) this.press(s);
      const { cuts: [cl, cr], left, right, room, echo } = s;
      const drums = s.of.drums, bare = s.of.cut <= 20, away = s.of.duck;
      let [peak, all] = [0, 0];
      const scope = this.trace?.scope, wide = TRACE * (BLOCK / THIN);
      for (let i = 0; i < BLOCK; i++) {
        let [x, y] = [sl[i], sr[i]];
        if (!bare) { cl.run(x); cr.run(y); x = cl.high; y = cr.high; }
        x *= left; y *= right;
        if (away && !drums) { const g = 1 - away * duck[i]; x *= g; y *= g; }
        const h = Math.abs(x) + Math.abs(y);
        if (h > peak) peak = h;
        all += h;
        if (scope && !(i & (THIN - 1))) scope[s.p * wide + this.told * (BLOCK / THIN) + i / THIN] = Math.max(-127, Math.min(127, (x + y) * 90));
        if (drums) struck[i] += h;
        L[i] += x; R[i] += y;
        if (room) { rl[i] += x * room; rr[i] += y * room; }
        if (echo) { el[i] += x * echo; er[i] += y * echo; }
      }
      // (One that is no number would stay in every filter after it.)
      if (!(all < 1e6)) throw new RangeError(`${s.name} writes sound that is no number`);
      s.peak = peak;
      s.quiet = peak > 1e-5 ? 0 : s.quiet + BLOCK;
    }
    this.echo.run(el, er, L, R, 0, BLOCK);
    for (let i = 0; i < BLOCK; i++) { rl[i] += el[i] * 0.3; rr[i] += er[i] * 0.3; }
    this.room.run(rl, rr, L, R, 0, BLOCK);
    this.master.run(L, R, BLOCK);
    this.a.set(L); this.b.set(R);
    if (this.tell) this.show(begin);
    this.at += BLOCK;
  }

  show(begin) {
    if (this.told === 0) this.from = begin;
    if (++this.told < TRACE) return;
    this.told = 0;
    const { scope, seen } = this.trace;
    for (const s of this.strips) {
      const now = s.inst.seen;
      seen[3 * s.p] = now?.pitch ?? 0; seen[3 * s.p + 1] = s.quiet > BLOCK * 4 ? 0 : now?.on ?? Math.min(1, s.peak * 2); seen[3 * s.p + 2] = now?.mouth ?? 0;
    }
    this.tell({ f: this.from, scope: scope.slice(), seen: seen.slice() });
    scope.fill(0);
  }

  /** Beside the strip as it is, the same squeezed flat: what is soft comes up, what is hard keeps its point. */
  press(s) {
    const { sl, sr } = this, much = s.of.press;
    let level = s.held;
    for (let i = 0; i < BLOCK; i++) {
      const x = Math.max(Math.abs(sl[i]), Math.abs(sr[i]));
      level = x > level ? x + (level - x) * this.squeeze : x + (level - x) * this.ease;
      const g = 0.42 / (0.12 + level);
      sl[i] = sl[i] * (1 - 0.35 * much) + soft(sl[i] * g * 1.3) * 0.5 * much;
      sr[i] = sr[i] * (1 - 0.35 * much) + soft(sr[i] * g * 1.3) * 0.5 * much;
    }
    s.held = level < 1e-9 ? 0 : level;
  }

  /** How hard the drums strike in this block, as the others hear it: 0 to 1. */
  makeWay() {
    const { struck, duck, down, up } = this;
    let f = this.follow;
    for (let i = 0; i < BLOCK; i++) {
      const x = Math.min(1, struck[i] * 0.9);
      f = x > f ? x + (f - x) * down : x + (f - x) * up;
      duck[i] = f;
    }
    this.follow = f;
  }

  /** A strip's lid: how far it is open where a section moves it. */
  lid(s, at) {
    let want = 1;
    for (const w of s.sweeps) if (at >= w.f && at < w.f + w.n) want = w.of[0] + ((w.of[1] - w.of[0]) * (at - w.f)) / w.n;
    s.lid += (want - s.lid) * 0.12;
    if (s.lid > 0.995) return;
    const [l, r] = s.lids;
    const f = 90 * 200 ** clamp(s.lid, 0, 1);
    l.set(f, 0.9); r.set(f, 0.9);
    for (let i = 0; i < BLOCK; i++) { this.sl[i] = l.run(this.sl[i]); this.sr[i] = r.run(this.sr[i]); }
  }
}
