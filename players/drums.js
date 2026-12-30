// Whoever plays drums. A stroke is made once, as a short recording of what it
// physically is (drums-head.js, drums-plate.js, drums-machine.js), as hard as
// it is struck and several times over; then it only has to be played, which
// costs next to nothing. The room they all stand in is played live. A whole beat
// can be on a tape, and that be cut (tape.js).

import { Room, asks, chosen, clamp, keep, player, soft } from "./dsp.js";
import { KITS } from "./drums-kits.js";
import { dice, pair, trimmed } from "./drums-ring.js";
import { Front, Playing, Tapes } from "./tape.js";

/** How hard strokes are made; one between two is the nearer, a little louder or softer. */
const FORCES = [0.12, 0.24, 0.36, 0.5, 0.66, 0.82, 1];
const nearest = (vel, all = FORCES) => all.reduce((a, b) => (Math.abs(b - vel) < Math.abs(a - vel) ? b : a));
/** Loudness goes by force: 40 dB from the softest to the hardest that is played. */
const loud = (vel) => vel ** 1.55;

/** What a drummer can be asked for, at the stroke: after it the drum is on its own. */
const CAN = { open: "how far the foot lets the hats part under a stroke on them: pressed shut at -1, all but open at 1" };
/** Who can do less than that: two are people without hats, and in a circuit there is nobody. */
const LESS = { march: {}, hand: {}, machine: undefined, tight: undefined, dusty: undefined, wide: undefined, gabber: undefined };

function drumOf(kit, hit) {
  const { hits } = KITS[kit];
  if (!hits[hit]) throw new RangeError(`the ${kit} kit has no "${hit}" (it has ${Object.keys(hits).join(", ")})`);
  return hits[hit];
}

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
  // The driven kick needs headroom for the beater: pressing its peak must not turn down the whole drum.
  const punch = d.punch ?? 1, w = gain / weight(s[0], s.at(-1), rate), over = clamp((w * top * punch) / 0.95, 1, punch > 1 ? 3 : 1.9);
  const k = Math.min(w, (0.95 * over) / (top * punch)) / 0.95;
  for (const x of s) for (let i = 0; i < x.length; i++) {
    const lift = punch > 1 ? 1 + (punch - 1) * clamp((0.012 - i / rate) / 0.007, 0, 1) : 1;
    const y = x[i] * k * Math.min(1, i / 12) * lift;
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

/** How any drum is rolled that has no roll of its own (seconds between strokes, how hard at first and at the end), and the softest stroke of a roll against what it is at there. */
const ROLLED = { every: 0.074, from: 0.8, to: 1 }, SOFTEST = 0.84;
/** The most samples a kit is asked for at once. */
const PART = 512;

/** A run across the skins, one on the plates, or two beaters at the kick.
 * At speed the second hand has less height. A harder stroke bounces higher.
 * The times and differences are playing choices. */
class Hands {
  constructor() {
    this.at = -Infinity; this.height = this.place = 0; this.other = false;
  }
  strike(at, vel, foot, accent, scatter) {
    const quick = this.quick = clamp((0.18 - (at - this.at)) / 0.1, 0, 1);
    this.other = quick > 0 && !this.other;
    const hand = this.other ? -1 : 1, bounce = quick * this.height;
    this.height = vel + 0.35 * bounce;
    this.place = 0.55 * quick * this.place + 0.45 * scatter + 0.25 * quick * hand;
    this.lift = accent ? 1 : 1 + (foot ? 0.012 : 0.04) * (hand * quick + bounce - quick * 0.8);
    this.at = at;
  }
}

/** Leave the previous two out. With three takes that would merely turn ABAB into ABCABC. */
function another(past, takes, draw) {
  const skip = takes >= 4 || (takes === 3 && past.one === past.three);
  const choices = takes - (past.one >= 0 ? 1 : 0) - (skip && past.two >= 0 ? 1 : 0);
  let left = Math.floor(draw * choices), take = 0;
  for (; take < takes; take++) if (take !== past.one && !(skip && take === past.two) && left-- === 0) break;
  past.three = past.two; past.two = past.one; past.one = take;
  return take;
}

/** A kit with somebody at it, in its room. */
export class Band {
  constructor(name, rate) {
    const { room: { seconds, dark, size, wide = 0.4 } } = this.kit = chosen(KITS, name, "kit");
    this.name = name; this.rate = rate;
    this.die = dice(7);
    this.playing = []; this.rolls = [];
    // The take each drum had last.
    this.last = new Map();
    this.skins = new Hands(); this.plates = new Hands(); this.feet = new Hands();
    this.frame = 0;
    this.room = new Room(rate, seconds, dark, size); this.front = new Front(rate, wide);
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
  /** A hand drum has several voices: which, by a word (`.with({ tone: "tek" })`) or else by how hard. Hats that the foot lets part are open ones, let ring for less. */
  spoken(hit, { tone, vel, how }) {
    if (hit === "hat" && asks(how?.open, 0) > 0) return "open";
    const { hits } = this.kit, { voices } = hits[hit];
    return !voices ? hit : hits[tone] ? tone : voices(vel);
  }
  /** The note a drum is made on, if it has one. (To the half semitone: the rest is the speed it is played at.) */
  noteOf({ pitch }, midi = pitch) { return pitch ? Math.round(2 * clamp(midi, 31, 64)) / 2 : 0; }
  /** What these events will need, as jobs in the order it is heard, `at` the frame it is: who is not made by then is made when he is struck. */
  ready(events) {
    const jobs = new Map();
    for (const e of events) {
      const [hit, roll] = this.meant(e), of = roll?.of ?? hit, all = this.kit.hits[of].forces ?? FORCES;
      const most = nearest(e.vel, all), least = roll ? nearest(e.vel * Math.min(roll.from, roll.to) * SOFTEST, all) : most;
      for (const vel of all) if (vel >= least && vel <= most) {
        const which = this.spoken(of, roll ? { vel } : e), drum = this.kit.hits[which], midi = this.noteOf(drum, e.midi);
        for (let k = 0; k < (drum.takes ?? 4); k++) { const key = `${which}/${vel}/${k}/${midi}`; if (!jobs.has(key)) jobs.set(key, { at: e.f, make: () => { sound(this.name, which, vel, k, this.rate, midi); } }); }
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
  strike(hit, e, wait, rolling = false) {
    const { rate, die, kit, playing, last } = this, which = this.spoken(hit, e), drum = kit.hits[which];
    const { takes = 4, steady, side, group, stops, most = 9 } = drum, choked = e.tone === "choke";
    const foot = hit === "hat" ? asks(e.how?.open, 0) : 0;
    // A steady circuit takes no colour draw. The next drum on this beat needs that draw.
    const draw = die(), stray = die() - 0.5, colour = steady ? 0 : die() - 0.5;
    let take = Math.floor(draw * takes), force = e.vel * (1 + 0.07 * stray), tint = 0.22 * colour, damp = stops;
    if (!(this.name in LESS) && !steady && !drum.d.parts && hit !== "foot" && takes > 1) {
      const hands = hit === "kick" ? this.feet : drum.d.direct ? this.plates : this.skins;
      hands.strike((this.frame + wait) / rate, e.vel, hit === "kick", e.hard || e.rev || rolling, 2 * colour);
      force *= hands.lift;
      tint += hands.quick * hands.place * 0.09;
      if (hit === "kick") damp *= 1 - 0.5 * hands.quick;
      if (!last.has(which)) last.set(which, { one: -1, two: -1, three: -1 });
      take = another(last.get(which), takes, draw);
    } else {
      if (take === last.get(which)) take = (take + 1) % takes;
      last.set(which, take);
    }
    const midi = this.noteOf(drum, e.midi), heard = sound(this.name, which, nearest(e.vel, drum.forces), take, rate, midi);
    const step = (e.rate ?? 1) * (midi && e.midi !== undefined ? 2 ** ((e.midi - midi) / 12) : 1), end = heard[0].length - 2;
    const p = new Playing(heard, {
      wait, side, tint, send: drum.d.send, gain: loud(steady ? e.vel : clamp(force, 0.02, 1)) * (foot > 0 ? kit.hits.hat.gain / drum.gain : 1),
      ...(e.rev ? { at: Math.min(end, Math.round(e.n * step)), step: -step, frames: Math.min(e.n, end), into: 96, edge: 96 }
        : { at: 0, step, frames: choked ? e.n : Infinity, edge: Math.round(0.05 * rate) }),
    });
    if (foot) p.stop(rate, foot > 0 ? 0.15 + 0.7 * foot : 0.06 / -foot);
    // The pedal shuts what is open; the beater comes back onto its own head; of many strokes on a plate only the last ones count.
    if (group && !(foot > 0)) for (const o of playing) if (o.drum.group === group && o.i >= 0) o.stop(rate, damp);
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
        this.strike(of, { ...e, tone: undefined, n: 1, vel: clamp(vel, e.vel * Math.min(from, to) * SOFTEST, e.vel) }, Math.round(r.at), true);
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
    this.frame += n;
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

/** Whoever plays strokes and tapes: `break`, `studio`, `metal`, `blast`, `heavy` (and `tight-heavy`, `dub`, `steel`), `machine` (and `tight`, `dusty`, `wide`), `gabber`, `march`, `hand`. */
export const drums = (kit = "break", strip = {}) => player((time) => {
  const { rate } = time, band = new Band(kit, rate), tapes = new Tapes(time, (name) => new Band(name, rate));
  return {
    /** The tapes and strokes of a song, to be made while it plays. */
    ready(all, from = 0) { return [...tapes.ready(all, from), ...band.ready(all.filter((e) => !e.tape && e.f + e.n >= from))]; },
    note(e) { if (e.tape) tapes.note(e); else band.note(e); },
    resume(e, elapsed) { tapes.note(e, elapsed); },
    run(L, R, from, to) {
      tapes.run(L, R, from, to);
      band.run(L, R, from, to);
    },
  };
}, { level: -5, drums: true, room: -26, press: 0.35, ...strip }, kit in LESS ? LESS[kit] : CAN);
