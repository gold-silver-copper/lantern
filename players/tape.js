// Tape: any player's line, or a kit's beat, as a recording that is made once and then cut. A reel is
// recorded a little at a time, ahead of whoever asks for it, through a tired compressor, and its end
// rings into its beginning, for a tape goes round. What is asked of it is only read off it, any speed and either
// way round; where the song slows down so does the tape, and it falls in pitch, as a machine does.

import { part } from "../music/phrase.js";
import { Clock, Noise, Room, Svf, TAU, clamp, db, keep, sine, soft } from "./dsp.js";

/** Two sides of nothing yet. */
const pair = (n) => [new Float32Array(n), new Float32Array(n)];

/** A sound `t` of the way from its sample `k` to the next, by the four about it. */
export function between(x, k, t) {
  const a = x[k ? k - 1 : 0], b = x[k], c = x[k + 1], d = x[k + 2 < x.length ? k + 2 : k + 1];
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}
/** The same for a grain, by two; or, crushed, the last sample there is. */
const read = (x, p, crush) => { const k = crush > 1 ? Math.floor(p / crush) * crush : p | 0; return crush > 1 ? x[k] : x[k] + (x[k + 1] - x[k]) * (p - k); };

/**
 * A recording being played: from a sample `at`, any speed and either way round,
 * for so many `frames`, let in over `into` of them and out over `edge`, after
 * `wait`. One that `strikes` is not let in: only the step it would begin with is taken off it. A tape may be
 * crushed (every so many samples one) or slowed at the same pitch, and `goes` says how much of it has gone by after so many frames,
 * where that is not as many. Each sample follows from how far in it is and nothing else, so it can be begun `in` the middle.
 */
export class Playing {
  constructor([l, r = l], { at, step, gain, side = 0, frames, into = 0, edge, strikes = false, crush = 1, slow = 1, grain, goes = null, wait = 0, in: i = -wait, tint = 0, send = 0 }) {
    Object.assign(this, { l, r, at, step, gl: gain * Math.min(1, 1 - side), gr: gain * Math.min(1, 1 + side), frames, into, edge, strikes, crush, slow, grain, goes, i, tint, send });
    // What lies under its top on either side; how much a hand on it has left of it, and leaves each sample.
    this.a = this.b = 0; this.left = this.leaves = 1;
    // The step it would begin with.
    const first = Math.floor(at / crush) * crush; this.u = strikes ? l[first] : 0; this.v = strikes ? r[first] : 0;
  }
  /** Adds itself to L and R, and what the room hears of it to `x`, `y`. Says whether there is more. */
  run(L, R, from, to, x, y) {
    const silent = clamp(-this.i, 0, to - from);
    this.i += silent;
    const { l, r, at, step, gl, gr, frames, into, edge, strikes, crush, slow, grain, goes, send, leaves } = this, last = l.length - 2;
    if (step === 1 && crush === 1 && slow === 1 && !goes && this.i >= into) return this.plain(L, R, from + silent, to, x, y);
    let { i, left } = this;
    for (let n = from + silent; n < to; n++, i++) {
      if (i >= frames) return false;
      const t = goes ? goes(i) : i;
      let [u, v] = [0, 0];
      if (slow !== 1) {
        // Two grains that hand over to each other, and one hears it.
        const half = grain / 2;
        for (let g = 0; g < 2; g++) {
          const s = t + g * half, k = Math.floor(s / grain), z = s - k * grain, p = at + (((k * grain - g * half) / slow) + z) * step;
          if (p < 0 || p > last) continue;
          const much = 0.5 - 0.5 * sine(z / grain + 0.25);
          u += read(l, p, crush) * much; v += read(r, p, crush) * much;
        }
      } else {
        const p = at + t * step;
        if (p < 0 || p > last) return false;
        const k = crush > 1 ? Math.floor(p / crush) * crush : p | 0;
        // (Between two samples by four: by those two alone a cymbal would lose its top.)
        if (crush > 1) { u = l[k]; v = r[k]; } else { u = between(l, k, p - k); v = between(r, k, p - k); }
      }
      if (i < into) {
        const a = i / into;
        if (strikes) { u -= this.u * (1 - a); v -= this.v * (1 - a); } else { u *= a; v *= a; }
      }
      const e = (left *= leaves) * (frames - i < edge ? (frames - i) / edge : 1);
      u *= gl * e; v *= gr * e;
      L[n] += u; R[n] += v;
      if (send) { x[n] += u * send; y[n] += v * send; }
    }
    this.i = i; this.left = left;
    return left > 1e-4 && i < frames;
  }
  /** As it was made, which most are: it begins with its own attack, and no two are quite as bright (`tint`). Nearly all the work there is, so nothing else is asked. */
  plain(L, R, from, to, x, y) {
    const { l, r, gl, gr, frames, edge, tint, send, leaves } = this, out = frames - this.i - edge;
    let { a, b, left } = this, at = this.at + this.i;
    const end = Math.min(to, from + l.length - at, from + frames - this.i);
    for (let n = from; n < end; n++, at++) {
      a += (l[at] - a) * 0.35; b += (r[at] - b) * 0.35; left *= leaves;
      const e = n - from > out ? (left * (out + edge - n + from)) / edge : left, u = (l[at] + tint * (l[at] - a)) * gl * e, v = (r[at] + tint * (r[at] - b)) * gr * e;
      L[n] += u; R[n] += v;
      if (send) { x[n] += u * send; y[n] += v * send; }
    }
    this.a = a; this.b = b; this.left = left; this.i += to - from;
    return at < l.length && left > 1e-4 && this.i < frames;
  }
  /** A hand, a pedal or a beater on it: out of the way in `s` seconds. */
  stop(rate, s) { this.leaves = Math.min(this.leaves, keep(s / 3, rate)); }
}

/**
 * A record's kit stands in front of one, not around: the two sides brought to `wide` of what they do not share, and to less and less
 * of it under 350 Hz. What both share is left as it was: a break strikes there. (By one pole: it never turns the
 * difference by more than a quarter, so nothing comes out on the other side.)
 */
export class Front {
  constructor(rate, wide) { this.wide = wide / 2; this.a = 1 - Math.exp((-TAU * 350) / rate); this.low = 0; }
  run(l, r, n) {
    const { a, wide } = this;
    let { low } = this;
    for (let i = 0; i < n; i++) {
      const mid = 0.5 * (l[i] + r[i]), side = wide * (l[i] - r[i]);
      low += (side - low) * a;
      l[i] = mid + side - low; r[i] = mid - side + low;
    }
    this.low = Math.abs(low) < 1e-12 ? 0 : low;
  }
}

/** The most frames any player may be asked for at once. */
const BLOCK = 128;
/** A player before the microphone, as loud as anybody (his `trim`) and where he stands; the rest of his strip is the deck's to say. */
class Sitter {
  constructor({ make, trim, pan, cut }, rate, bpm, events) {
    this.inst = make({ rate, bpm });
    this.inst.ready?.(events, 0);
    this.left = db(trim) * Math.min(1, 1 - pan); this.right = db(trim) * Math.min(1, 1 + pan);
    this.cuts = cut > 20 ? [new Svf(rate, cut), new Svf(rate, cut)] : null;
    this.sides = pair(BLOCK);
  }
  note(e) { this.inst.note(e); }
  run(L, R, from, to) {
    const { inst, left, right, cuts, sides: [l, r] } = this;
    for (let a = from; a < to; a += BLOCK) {
      const n = Math.min(BLOCK, to - a);
      l.fill(0); r.fill(0);
      inst.run(l, r, 0, n);
      for (let i = 0; i < n; i++) {
        let [x, y] = [l[i], r[i]];
        if (cuts) { cuts[0].run(x); cuts[1].run(y); x = cuts[0].high; y = cuts[1].high; }
        L[a + i] += x * left; R[a + i] += y * right;
      }
    }
  }
}

/** Seconds of a tape's end that are played before its beginning, unkept, so that it loops; frames over which a player's end becomes those; and the most of him recorded at a time. */
const ROUND = 3, SEAM = 480, PIECE = 4800;
/** A tape's sound: its line, recorded a stroke at a time and no further than somebody asks for. (What is recorded is the same, whoever asks and when.) */
class Reel {
  constructor(tape, songBpm, rate, kitOf) {
    this.perBeat = (60 / (tape.bpm ?? songBpm)) * rate; this.len = Math.round(Number(tape.beat.len) * this.perBeat);
    // The sample it has come to; and who comes to play, once somebody asks for it.
    this.at = -Math.min(this.len, ROUND * rate); this.begin = () => this.sitDown(tape, rate, kitOf);
  }
  sitDown({ beat, kit, player, events, worn, room }, rate, kitOf) {
    const { perBeat, len } = this, before = -this.at, samples = (beats) => Math.round(Number(beats) * perBeat);
    Object.assign(this, { begin: null, worn, wet: room, sides: pair(len + 2), small: new Room(rate, 0.42, 0.35, 0.34), front: new Front(rate, 0.75), hiss: new Noise(9) });
    // Each stroke, and the sample it is struck at.
    if (player) {
      // (What is held into the time before the beginning is struck there. A player's own clock never stands under nothing.)
      this.strokes = events.flatMap((e) => [e.f - len, e.f].filter((f) => f < len && f >= (e.hit ? -before : 1 - before - e.n)).map((f) => {
        const at = Math.max(f, -before), n = f + e.n - at;
        return { at, e: { ...(at > f ? part(e, (at - f) / e.n, 1) : e), f: at + before, n } };
      })).sort((x, y) => x.at - y.at);
      this.band = new Sitter(player, rate, (60 * rate) / perBeat, this.strokes.map(({ e }) => e));
      this.seam = pair(Math.min(SEAM, before));
    } else {
      const strokes = beat.events.map((e) => ({ ...e, f: samples(e.at), n: samples(e.dur) })).sort((x, y) => x.f - y.f);
      this.strokes = [...strokes.filter((e) => e.f >= len - before).map((e) => ({ at: e.f - len, e: { ...e, f: e.f - len } })), ...strokes.map((e) => ({ at: e.f, e }))];
      this.band = kitOf(kit);
    }
    this.tops = [0, 1].map(() => new Svf(rate, 17000 - 8500 * worn, 0.7));
    this.fall = keep(0.09, rate); this.rise = keep(0.002, rate); this.level = 0;
    // The stroke that is next.
    this.next = 0;
  }
  /** Records on to the next stroke. Whether it is still not as long as `to`. */
  more(to) {
    this.begin?.();
    const { sides: [l, r], len, strokes, band, seam } = this;
    if (this.at >= to) return false;
    const stroke = strokes[this.next], till = Math.min(stroke?.at ?? len, this.at < 0 ? 0 : len, seam ? this.at + PIECE : Infinity);
    if (till > this.at) this.record(till - this.at);
    if (stroke?.at === this.at) { band.note(stroke.e); this.next++; }
    // (It is all there: who played it goes home.)
    if (this.at === len) { l[len] = l[0]; r[len] = r[0]; this.band = this.small = this.front = this.strokes = null; }
    return this.at < to;
  }
  record(n) {
    const { sides, band, small, front, hiss, tops: [tl, tr], fall, rise, worn, wet, at, len, seam } = this, [L, R] = pair(n), [wl, wr] = pair(n);
    band.run(L, R, 0, n);
    small.run(L, R, wl, wr, 0, n);
    let { level } = this;
    for (let i = 0; i < n; i++) {
      const [a, b] = [L[i] + wl[i] * wet, R[i] + wr[i] * wet], x = Math.max(Math.abs(a), Math.abs(b));
      level = x + (level - x) * (x > level ? rise : fall);
      const g = (1.5 + worn) / (0.35 + level * (0.9 + worn)), z = hiss.next() * 0.0012 * worn;
      L[i] = tl.run(soft(a * g + z)) * 0.8; R[i] = tr.run(soft(b * g + z)) * 0.8;
    }
    this.level = level;
    // (Its small room was on both sides of it.)
    front.run(L, R, n);
    if (seam) [L, R].forEach((x, side) => {
      // What was played just before the beginning takes over at the end: a held note never stands twice alike, and there would be a step.
      const last = seam[side], many = last.length;
      for (let i = 0; i < n; i++) {
        const k = at + i < 0 ? at + i + many : at + i - len + many;
        if (k < 0) continue;
        if (at < 0) last[k] = x[i]; else x[i] += ((last[k] - x[i]) * (k + 1)) / (many + 1);
      }
    });
    if (at >= 0) { sides[0].set(L, at); sides[1].set(R, at); }
    this.at = at + n;
  }
}

/** Reels kept for whoever asks for the same again, the longest unasked first; and how many frames of them. */
const shelf = new Map(), MOST = 1.2e7;
function shelved(key, make) {
  const reel = shelf.get(key) ?? make();
  shelf.delete(key); shelf.set(key, reel);
  let all = 0;
  for (const x of shelf.values()) all += x.len;
  for (const [old, x] of shelf) { if (all <= MOST || x === reel) break; shelf.delete(old); all -= x.len; }
  return reel;
}

/** Whoever has tapes to play: a drummer or a deck. `kitOf(name)` gives a kit with somebody at it. */
export class Tapes {
  constructor({ rate, bpm, clock }, kitOf) {
    Object.assign(this, { rate, bpm, kitOf, perBeat: (60 / bpm) * rate, clock: new Clock({ rate, bpm, clock }), reels: new Map(), joins: new Map(), playing: [] });
  }
  reel(tape) {
    const { reels, bpm, rate, kitOf } = this, make = () => new Reel(tape, bpm, rate, kitOf);
    if (!reels.has(tape)) reels.set(tape, tape.print ? shelved(`${rate}/${bpm}/${tape.print}`, make) : make());
    return reels.get(tape);
  }
  /** How a cut is played: from which sample, how fast, how much of it goes by (`whole`, in frames of a song that keeps its pace), for how long there is tape, and up to which sample it is heard. */
  cut({ tape, f = 0, n, from, rate: speed = 1, rev, slow = 1, grain: seconds = 0.05 }) {
    const { rate, bpm, clock, perBeat } = this, reel = this.reel(tape), { len } = reel, fast = speed * ((bpm * reel.perBeat) / (60 * rate));
    const paced = clock.at(f + 1).pace !== 1 || clock.at(f + n - 1).pace !== 1, begins = paced ? clock.at(f).beat : 0;
    const goes = paced ? (i) => (clock.at(f + i).beat - begins) * perBeat : null, gone = goes ?? ((i) => i), whole = gone(n);
    const at = Math.round(clamp(from * reel.perBeat + (rev ? (whole * fast) / slow : 0), 0, len)), grain = Math.round(seconds * rate);
    // (Where there is not enough of it, it is let go at its end and not cut off.)
    const there = ((rev ? at : len - at) * slow) / fast;
    let frames = n;
    if (whole > there + 2) for (let low = 0; frames - low > 1;) { const mid = (low + frames) >> 1; if (gone(mid) <= there) low = mid; else frames = mid; }
    return {
      reel, at, step: rev ? -fast : fast, slow, grain, goes, frames, ends: at + ((rev ? -1 : 1) * fast * whole) / slow,
      to: Math.min(len, Math.ceil(at + 4 + (rev ? 0 : fast * (whole / Math.min(1, slow) + (slow === 1 ? 0 : grain))))),
    };
  }
  /** The tapes of a song, to be made while it plays, each as far as a cut of it is heard. */
  ready(all, from = 0) {
    const events = all.filter((e) => e.tape), begins = Map.groupBy(events, (e) => e.f), cuts = new Map(events.map((e) => [e, this.cut(e)]));
    // Where one cut goes on from the very place the last has come to, that is no cut.
    for (const [e, a] of cuts) for (const o of [-1, 0, 1].flatMap((k) => begins.get(e.f + e.n + k) ?? [])) {
      const b = cuts.get(o), { len } = a.reel, near = (x, y) => Math.abs(x - y) <= 2;
      if (o === e || a.reel !== b.reel || a.step !== b.step || a.slow !== 1 || b.slow !== 1 || (e.crush ?? 1) !== (o.crush ?? 1) || e.vel !== o.vel || a.frames < e.n) continue;
      if (near(a.ends, b.at) || (a.step > 0 ? near(a.ends, len) && b.at === 0 : near(a.ends, 0) && near(b.at, len))) { this.join(e).out = true; this.join(o).in = true; }
    }
    return events.filter((e) => e.f + e.n >= from).map((e) => { const { reel, to } = cuts.get(e); return { at: e.f, first: true, make: () => reel.more(to) }; });
  }
  join(e) { if (!this.joins.has(e)) this.joins.set(e, {}); return this.joins.get(e); }
  /** Plays a cut, or goes on with it as it would be after so many frames. */
  note(e, elapsed = 0) {
    const { reel, to, at, ...how } = this.cut(e), joined = this.joins.get(e) ?? {}, edge = Math.min(how.frames >> 1, Math.round(0.0012 * this.rate)) || 1;
    // (Mostly it is there already.)
    while (reel.more(to));
    // (Most cuts begin on a stroke, and it keeps its attack. What is turned round or drawn out has none there.)
    this.playing.push(new Playing(reel.sides, { ...how, at, gain: e.vel, into: joined.in ? 0 : edge, edge: joined.out ? 0 : edge, strikes: how.slow === 1 && !e.rev, crush: e.crush, in: elapsed }));
  }
  run(L, R, from, to) {
    let more = 0;
    for (const p of this.playing) if (p.run(L, R, from, to)) this.playing[more++] = p;
    this.playing.length = more;
  }
}
