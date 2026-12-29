// Whoever plays drums. A stroke is made once, as a short recording of what it
// physically is (drums-head.js, drums-plate.js, drums-machine.js), as hard as
// it is struck and several times over; then it only has to be played, which
// costs next to nothing. The room they all stand in is played live. A tape is
// a whole beat by a kit, through a tired compressor.

import { Noise, Room, Svf, clamp, keep, player, sine, soft } from "./dsp.js";
import { KITS } from "./drums-kits.js";
import { between, dice, pair, trimmed } from "./drums-ring.js";

/** How hard strokes are made; one between two is the nearer, a little louder or softer. */
const FORCES = [0.12, 0.24, 0.36, 0.5, 0.66, 0.82, 1];
const nearest = (vel, all = FORCES) => all.reduce((a, b) => (Math.abs(b - vel) < Math.abs(a - vel) ? b : a));
/** Loudness goes by force: 40 dB from the softest to the hardest that is played. */
const loud = (vel) => vel ** 1.55;

const chosen = (all, name, no, have) => { if (!all[name]) throw new RangeError(`${no} "${name}" (${have} ${Object.keys(all).join(", ")})`); return all[name]; };
const kitOf = (name) => chosen(KITS, name, "no kit", "there are");
const drumOf = (name, hit) => chosen(kitOf(name).hits, hit, `the ${name} kit has no`, "it has");

/** How loud a stroke is: its loudest 40 ms, its lows for less, as they are to an ear. */
function weight(l, r, rate) {
  const n = Math.round(0.02 * rate), a = 1 - keep(0.0012, rate);
  let [low, e, past, best] = [0, 0, 0, 0];
  for (let i = 0; i < l.length && i < rate; i++) {
    const x = (l[i] + r[i]) / 2;
    low += (x - low) * a;
    e += (x - 0.55 * low) ** 2 + 0.25 * (l[i] - r[i]) ** 2;
    if (i % n === n - 1) { best = Math.max(best, e + past); past = e; e = 0; }
  }
  return Math.sqrt(Math.max(best, e + past) / (2 * n)) || 1;
}

/** One take of a stroke, as loud as every other of its drum: its sides, or the one they share. */
function made({ make, d, gain, down = 72 }, vel, take, rate, midi) {
  const s = trimmed(make(rate, d, vel, 1 + take * 13 + Math.round(vel * 50) * 101 + midi * 7, midi), rate, down);
  let top = 1e-9;
  for (const x of s) for (let i = 0; i < x.length; i++) top = Math.max(top, Math.abs(x[i]));
  // (What is all point would stand further out than a desk lets it: it is pressed there, not turned down.)
  const w = gain / weight(s[0], s.at(-1), rate), over = clamp((w * top) / 0.95, 1, 1.9), k = Math.min(w, (0.95 * over) / top) / 0.95;
  for (const x of s) for (let i = 0; i < x.length; i++) {
    const y = x[i] * k * Math.min(1, i / 12);
    x[i] = 0.95 * (over > 1 ? soft(y) : y);
  }
  return s;
}

/** Takes kept for the next song, the longest unheard first; and how many samples of them, past which those are let go. */
const kept = new Map(), MOST = 6e7;
function sound(kit, hit, vel, take, rate, midi) {
  const key = [kit, hit, vel, take, rate, midi].join("/"), s = kept.get(key) ?? made(drumOf(kit, hit), vel, take, rate, midi);
  if (!kept.delete(key)) {
    let all = s.length * s[0].length;
    for (const x of kept.values()) all += x.length * x[0].length;
    for (const [old, x] of kept) { if (all <= MOST) break; kept.delete(old); all -= x.length * x[0].length; }
  }
  kept.set(key, s);
  return s;
}

/**
 * A recording being played: from a sample `at`, any speed and either way round,
 * for so many `frames`, let in over `into` of them and out over `edge`, after
 * `wait`. A tape may be crushed (every so many samples one) or slowed at the
 * same pitch.
 */
class Playing {
  constructor([l, r = l], { at, step, gain, side = 0, frames, into = 0, edge, crush = 1, slow = 1, grain, wait = 0, tint = 0, send = 0 }) {
    Object.assign(this, { l, r, at, step, gl: gain * Math.min(1, 1 - side), gr: gain * Math.min(1, 1 + side), frames, into, edge, crush, slow, grain, tint, send });
    // Its samples so far; what lies under its top on either side; how much a hand on it has left of it, and leaves each sample.
    this.i = -wait; this.a = this.b = 0; this.left = this.leaves = 1;
  }
  /** Adds itself to L and R, and what the room hears of it to `x`, `y`. Says whether there is more. */
  run(L, R, from, to, x, y) {
    const silent = clamp(-this.i, 0, to - from);
    this.i += silent;
    if (this.step === 1 && this.crush === 1 && this.slow === 1) return this.plain(L, R, from + silent, to, x, y);
    const { l, r, step, gl, gr, frames, into, edge, crush, slow, grain, send, leaves } = this, last = l.length - 2;
    let { at, i, left } = this;
    for (let n = from + silent; n < to; n++, i++) {
      if (i >= frames || at < 0 || at > last) return false;
      let [u, v] = [0, 0];
      if (slow !== 1) {
        // Two grains that hand over to each other, and one hears it.
        const half = grain / 2;
        for (let g = 0; g < 2; g++) {
          const t = i + g * half, k = Math.floor(t / grain), z = t - k * grain, p = at + (((k * grain - g * half) / slow) + z) * step;
          if (p < 0 || p > last) continue;
          const w = p | 0, part = p - w, much = 0.5 - 0.5 * sine(z / grain + 0.25);
          u += (l[w] + (l[w + 1] - l[w]) * part) * much; v += (r[w] + (r[w + 1] - r[w]) * part) * much;
        }
      } else {
        const k = crush > 1 ? Math.floor(at / crush) * crush : at | 0;
        // (Between two samples by four: by those two alone a cymbal would lose its top.)
        if (crush > 1) { u = l[k]; v = r[k]; } else { u = between(l, k, at - k); v = between(r, k, at - k); }
        at += step;
      }
      const e = (left *= leaves) * (i < into ? i / into : frames - i < edge ? (frames - i) / edge : 1);
      u *= gl * e; v *= gr * e;
      L[n] += u; R[n] += v;
      if (send) { x[n] += u * send; y[n] += v * send; }
    }
    this.at = at; this.i = i; this.left = left;
    return left > 1e-4 && i < frames;
  }
  /** As it was made, which most are: it begins with its own attack, and no two are quite as bright (`tint`). Nearly all the work there is, so nothing else is asked. */
  plain(L, R, from, to, x, y) {
    const { l, r, gl, gr, frames, edge, tint, send, leaves } = this, end = Math.min(to, from + l.length - this.at, from + frames - this.i), out = frames - this.i - edge;
    let { at, a, b, left } = this;
    for (let n = from; n < end; n++, at++) {
      a += (l[at] - a) * 0.35; b += (r[at] - b) * 0.35; left *= leaves;
      const e = n - from > out ? (left * (out + edge - n + from)) / edge : left, u = (l[at] + tint * (l[at] - a)) * gl * e, v = (r[at] + tint * (r[at] - b)) * gr * e;
      L[n] += u; R[n] += v;
      if (send) { x[n] += u * send; y[n] += v * send; }
    }
    this.at = at; this.a = a; this.b = b; this.left = left; this.i += to - from;
    return at < l.length && left > 1e-4 && this.i < frames;
  }
  /** A hand, a pedal or a beater on it: out of the way in `s` seconds. */
  stop(rate, s) { this.leaves = Math.min(this.leaves, keep(s / 3, rate)); }
}

/** A record's kit stands in front of one, not around: the two sides brought to `wide` of what they do not share, and to less and less of it under 350 Hz. What both share is left as it was. */
class Front {
  constructor(rate, wide) { this.wide = wide / 2; this.a = 1 - Math.exp((-2 * Math.PI * 350) / rate); this.u = this.v = 0; }
  run(l, r, n) {
    const { a, wide } = this;
    let { u, v } = this;
    for (let i = 0; i < n; i++) {
      const mid = 0.5 * (l[i] + r[i]), side = wide * (l[i] - r[i]);
      u += (side - u) * a; const once = side - u;
      v += (once - v) * a;
      l[i] = mid + once - v; r[i] = mid - once + v;
    }
    this.u = Math.abs(u) < 1e-12 ? 0 : u; this.v = Math.abs(v) < 1e-12 ? 0 : v;
  }
}

/** How any drum is rolled that has no roll of its own (seconds between strokes, how hard at first and at the end), and the softest stroke of a roll against what it is at there. */
const ROLLED = { every: 0.074, from: 0.8, to: 1 }, SOFTEST = 0.84;
/** The most samples a kit is asked for at once. */
const PART = 512;

/** A kit with somebody at it, in its room. */
class Band {
  constructor(name, rate) {
    const { room: { seconds, dark, size } } = this.kit = kitOf(name);
    this.name = name; this.rate = rate;
    this.die = dice(7);
    this.playing = []; this.rolls = [];
    // The take each drum had last.
    this.last = new Map();
    this.room = new Room(rate, seconds, dark, size); this.front = new Front(rate, 0.4);
    // The room's: samples it may still be heard, how loud it is, how far its gate stands open, and samples until that shuts.
    this.tail = this.level = this.gate = this.open = 0;
    // What is played, what the room hears of it, and what it answers.
    [this.dry, this.sent, this.wet] = [0, 1, 2].map(() => pair(PART));
  }
  /** What is meant by an event: which drum (a pitch alone is a kettle's), and how that is rolled, if it is. */
  meant(e) {
    const hit = e.hit ?? (e.midi !== undefined && this.kit.hits.timpani ? "timpani" : undefined);
    return [hit, drumOf(this.name, hit).roll ?? (e.tone === "roll" ? { of: hit, ...ROLLED } : null)];
  }
  /** A hand drum has several voices: which, by a word (`.with({ tone: "tek" })`) or else by how hard. */
  spoken(hit, { tone, vel }) { const { hits } = this.kit, { voices } = hits[hit]; return !voices ? hit : hits[tone] ? tone : voices(vel); }
  /** The note a drum is made on, if it has one. (To the half semitone: the rest is the speed it is played at.) */
  noteOf({ pitch }, midi = pitch) { return pitch ? Math.round(2 * clamp(midi, 31, 64)) / 2 : 0; }
  /** What these events will need, as jobs in the order it is heard: who is not made by then is made when he is struck. */
  ready(events) {
    const jobs = new Map();
    for (const e of events) {
      const [hit, roll] = this.meant(e), of = roll?.of ?? hit, all = this.kit.hits[of].forces ?? FORCES;
      const most = nearest(e.vel, all), least = roll ? nearest(e.vel * Math.min(roll.from, roll.to) * SOFTEST, all) : most;
      for (const vel of all) if (vel >= least && vel <= most) {
        const which = this.spoken(of, roll ? { vel } : e), drum = this.kit.hits[which], midi = this.noteOf(drum, e.midi);
        for (let k = 0; k < (drum.takes ?? 4); k++) jobs.set(`${which}/${vel}/${k}/${midi}`, () => sound(this.name, which, vel, k, this.rate, midi));
      }
    }
    return [...jobs.values()];
  }
  note(e) {
    const [hit, roll] = this.meant(e);
    // (A roll has strokes `i` so far, the next `at` samples from now, `gone` into it.)
    if (roll) this.rolls.push({ bow: 1, ...roll, e, i: 0, at: 0, gone: 0 });
    else this.strike(hit, e, 0);
  }
  strike(hit, e, wait) {
    const { rate, die, kit, playing, last } = this, which = this.spoken(hit, e), drum = kit.hits[which];
    const { takes = 4, steady, side, group, stops, most = 9 } = drum, choked = e.tone === "choke";
    // (Never the take that was just heard.)
    let take = Math.floor(die() * takes);
    if (take === last.get(which)) take = (take + 1) % takes;
    last.set(which, take);
    const force = clamp(e.vel * (1 + 0.07 * (die() - 0.5)), 0.02, 1), midi = this.noteOf(drum, e.midi), heard = sound(this.name, which, nearest(e.vel, drum.forces), take, rate, midi), tint = steady ? 0 : 0.22 * (die() - 0.5);
    const step = (e.rate ?? 1) * (midi && e.midi !== undefined ? 2 ** ((e.midi - midi) / 12) : 1), end = heard[0].length - 2;
    const p = new Playing(heard, {
      wait, side, tint, send: drum.d.send, gain: loud(steady ? e.vel : force),
      ...(e.rev ? { at: Math.min(end, Math.round(e.n * step)), step: -step, frames: Math.min(e.n, end), into: 96, edge: 96 }
        : { at: 0, step, frames: choked ? e.n : Infinity, edge: Math.round(0.05 * rate) }),
    });
    // The pedal shuts what is open; the beater comes back onto its own head; of many strokes on a plate only the last ones count.
    if (group) for (const o of playing) if (o.drum.group === group && o.i >= 0) o.stop(rate, stops);
    playing.filter((o) => o.drum === drum).reverse().slice(most - 1).forEach((o) => o.stop(rate, 0.12));
    playing.push(Object.assign(p, { drum }));
    if (drum.gated && kit.room.gate) this.open = wait + Math.round(kit.room.gate * rate);
  }
  /** Hands taking turns for as long as a roll lasts. */
  rolling(n) {
    const { rate, die } = this;
    this.rolls = this.rolls.filter((r) => {
      const { e, of, from, to, bow, every } = r;
      while (r.at < n) {
        const second = r.i++ & 1, vel = e.vel * (from + (to - from) * (r.gone / e.n) ** bow) * (second ? 0.9 : 1) * (0.93 + 0.14 * die());
        this.strike(of, { ...e, tone: undefined, n: 1, vel: clamp(vel, e.vel * Math.min(from, to) * SOFTEST, e.vel) }, Math.round(r.at));
        const gap = every * rate * (0.93 + 0.14 * die()) * (second ? 0.97 : 1.03);
        r.at += gap; r.gone += gap;
        if (r.gone > e.n - 0.4 * gap) return false;
      }
      r.at -= n;
      return true;
    });
  }
  run(L, R, from, to) {
    for (let a = from; a < to; a += PART) this.part(L, R, a, Math.min(PART, to - a));
  }
  part(L, R, from, n) {
    const { rate, playing, dry: [l, r], sent: [x, y], wet: [p, q], kit: { room: { seconds, much, squash = 0, gate } } } = this;
    if (this.rolls.length) this.rolling(n);
    if (playing.length) this.tail = seconds * 1.3 * rate;
    if (!(this.tail > 0)) return;
    this.tail -= n;
    for (const b of [l, r, x, y, p, q]) b.fill(0, 0, n);
    let more = 0;
    for (const v of playing) if (v.run(l, r, 0, n, x, y)) playing[more++] = v;
    playing.length = more;
    this.room.run(x, y, p, q, 0, n);
    const up = 1 - keep(0.004, rate), down = 1 - keep(0.12, rate), shut = keep(0.012, rate);
    let { level } = this;
    for (let i = 0; i < n; i++) {
      // The far microphones, pressed flat, as they are on records: the room breathes between strokes.
      const a = Math.max(Math.abs(p[i]), Math.abs(q[i]));
      level += (a - level) * (a > level ? up : down);
      let g = much / (1 + squash * 6 * level) * (1 + squash);
      if (gate) { this.gate = i < this.open ? this.gate + (1 - this.gate) * 0.004 : this.gate * shut; g *= 0.12 + 0.88 * this.gate; }
      l[i] += p[i] * g; r[i] += q[i] * g;
    }
    this.level = level < 1e-9 ? 0 : level;
    this.open -= n;
    this.front.run(l, r, n);
    for (let i = 0; i < n; i++) { L[from + i] += l[i]; R[from + i] += r[i]; }
  }
}

/** A tape's sound: its beat played twice, the second time round kept, so that it loops. */
function record({ beat, kit, bpm, worn, room }, songBpm, rate) {
  const perBeat = (60 / (bpm ?? songBpm)) * rate, samples = (beats) => Math.round(Number(beats) * perBeat), len = samples(beat.len);
  const [L, R] = pair(2 * len), [wl, wr] = pair(2 * len), [l, r] = pair(len + 2), band = new Band(kit, rate);
  let at = 0;
  for (const e of [0, len].flatMap((turn) => beat.events.map((e) => ({ ...e, f: turn + samples(e.at), n: samples(e.dur) }))).sort((a, b) => a.f - b.f)) { band.run(L, R, at, e.f); at = e.f; band.note(e); }
  band.run(L, R, at, 2 * len);
  new Room(rate, 0.42, 0.35, 0.34).run(L, R, wl, wr, 0, 2 * len);
  const [fall, rise] = [keep(0.09, rate), keep(0.002, rate)], hiss = new Noise(9);
  const [tl, tr] = [0, 1].map(() => { const lid = new Svf(rate); lid.set(17000 - 8500 * worn, 0.7); return lid; });
  let level = 0;
  for (let i = 0; i < 2 * len; i++) {
    const [a, b] = [L[i] + wl[i] * room, R[i] + wr[i] * room], x = Math.max(Math.abs(a), Math.abs(b));
    level = x + (level - x) * (x > level ? rise : fall);
    const g = (1.5 + worn) / (0.35 + level * (0.9 + worn)), n = hiss.next() * 0.0012 * worn;
    const [y, z] = [tl.run(soft(a * g + n)), tr.run(soft(b * g + n))];
    if (i >= len) { l[i - len] = y * 0.8; r[i - len] = z * 0.8; }
  }
  // (Its small room was on both sides of it.)
  new Front(rate, 0.75).run(l, r, len);
  l[len] = l[0]; r[len] = r[0];
  return { sides: [l, r], len, perBeat };
}

/** Whoever plays strokes and tapes: `break`, `studio`, `metal`, `blast`, `heavy`, `machine`, `gabber`, `march`, `hand`. */
export const drums = (kit = "break", strip = {}) => player(({ rate, bpm }) => {
  const band = new Band(kit, rate), reels = new Map();
  const reel = (tape) => { if (!reels.has(tape)) reels.set(tape, record(tape, bpm, rate)); return reels.get(tape); };
  let playing = [];
  return {
    /** The tapes and strokes of a song, to be made while it plays. */
    ready(all, from = 0) {
      const events = all.filter((e) => e.f + e.n >= from), tapes = new Set(events.map((e) => e.tape).filter(Boolean));
      return [...tapes].map((tape) => () => reel(tape)).concat(band.ready(events.filter((e) => !e.tape)));
    },
    note(e) {
      if (!e.tape) { band.note(e); return; }
      const { sides, len, perBeat } = reel(e.tape), { crush = 1, slow = 1, grain = 0.05 } = e;
      const speed = e.rate * ((bpm * perBeat) / (60 * rate)), from = e.from * perBeat + (e.rev ? (e.n * speed) / slow : 0), step = e.rev ? -speed : speed;
      const edge = Math.min(e.n >> 1, Math.round(0.0012 * rate)) || 1;
      playing.push(new Playing(sides, { at: Math.round(clamp(from, 0, len)), step, gain: e.vel, frames: e.n, into: edge, edge, crush, slow, grain: Math.round(grain * rate) }));
    },
    run(L, R, from, to) {
      playing = playing.filter((p) => p.run(L, R, from, to));
      band.run(L, R, from, to);
    },
  };
}, { level: -5, drums: true, room: -26, press: 0.35, ...strip });

/** What rises into a drop and what falls out of it: `rise`, `fall`, `boom`. */
export const sweeps = (strip = {}) => player(({ rate }) => {
  let playing = [];
  const make = {
    rise: (e) => {
      const [n, f, g] = [new Noise(e.f + 7), new Svf(rate), new Svf(rate)];
      let [i, turns] = [0, 0];
      return { run(L, R, from, to) {
        for (let k = from; k < to; k++, i++) {
          const x = i / e.n;
          if (x >= 1) return false;
          if (!(i & 31)) { f.set(300 * 30 ** x, 2.2); g.set(420 * 30 ** x, 2.2); }
          turns += (110 * 8 ** x) / rate;
          const v = n.next(), tone = 0.1 * sine(turns) * x;
          f.run(v); g.run(-v);
          const a = x * x * 0.34 * e.vel * Math.min(1, (1 - x) * 60);
          L[k] += (f.band + tone) * a; R[k] += (g.band + tone) * a;
        }
        return true;
      } };
    },
    fall: (e) => {
      const [n, f] = [new Noise(e.f + 11), new Svf(rate)];
      let i = 0;
      return { run(L, R, from, to) {
        for (let k = from; k < to; k++, i++) {
          const t = i / rate;
          if (t > 4) return false;
          if (!(i & 31)) f.set(250 + 7000 * Math.exp(-t / 0.7), 0.9);
          f.run(n.next());
          const a = 0.3 * e.vel * Math.exp(-t / 0.9) * Math.min(1, (4 - t) * 50);
          L[k] += f.band * a; R[k] += f.low * a * 0.8;
        }
        return true;
      } };
    },
    boom: (e) => {
      let [i, turns] = [0, 0];
      return { run(L, R, from, to) {
        for (let k = from; k < to; k++, i++) {
          const t = i / rate;
          if (t > 3) return false;
          turns += (31 + 60 * Math.exp(-t / 0.09)) / rate;
          const x = soft(sine(turns) * 1.7) * 0.55 * e.vel * Math.exp(-t / 0.6) * Math.min(1, t * 400) * Math.min(1, (3 - t) * 50);
          L[k] += x; R[k] += x;
        }
        return true;
      } };
    },
  };
  return {
    note(e) {
      if (!make[e.hit]) throw new RangeError(`sweeps have ${Object.keys(make).join(", ")}, no "${e.hit}"`);
      playing.push(make[e.hit](e));
    },
    run(L, R, from, to) { playing = playing.filter((p) => p.run(L, R, from, to)); },
  };
}, { level: -8, room: -14, rings: true, ...strip });

