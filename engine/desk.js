// The desk's own work: what sounds after the players. Rooms and echoes in an order in which each is
// done after all that goes into it, and whatever a section moves. Where a fader stands follows from the frame alone: so a place
// that is gone to finds it where it would be.

import { INTO, SILENT, sent } from "../music/desk.js";
import { Clock, Echo, Room, clamp, db, filters, keep, pass, soft } from "../players/dsp.js";

/** What so many dB are, and nothing for what is silent. */
const gain = (x) => (x > SILENT ? db(x) : 0);
/** Seconds in which a fader goes over from where one section leaves it to where the next has it. */
const OVER = 0.01;

/** One fader: where the sections have it, and `base` where none says anything. */
class Lane {
  constructor({ rate, bpm, clock, sections }, who, what, base) {
    Object.assign(this, { sections, map: clock, base, clock: new Clock({ rate, bpm, clock }), over: Math.round(OVER * rate), k: 0 });
    this.parts = sections.map((s) => s.move?.[who]?.[what] ?? null);
  }
  /** Where it stands at a frame: along the points of its section, evenly by the beat. */
  at(frame) {
    const { sections, parts, base, map, over } = this;
    while (this.k && sections[this.k].f > frame) this.k--;
    while (sections[this.k + 1]?.f <= frame) this.k++;
    const { k } = this, points = parts[k], m = map[k], since = frame - sections[k].f;
    let y = base;
    if (points) {
      const last = points.length - 1, x = clamp((this.clock.at(frame).beat - m.beat) / m.beats, 0, 1) * last, i = Math.min(x | 0, Math.max(0, last - 1));
      y = last ? points[i] + (points[i + 1] - points[i]) * (x - i) : points[0];
    }
    if (!k || since >= over) return y;
    const was = parts[k - 1]?.at(-1) ?? base;
    return was + ((y - was) * Math.max(0, since)) / over;
  }
}
const lane = (score, who, what, base) => (score.sections.some((s) => s.move?.[who]?.[what]) ? new Lane(score, who, what, base) : null);

/** The loudest that goes round in an echo: what would be more is torn. */
const FULL = 0.5;
/**
 * An echo that waits so many beats and not so many seconds: what it says now is what was sent so many beats
 * ago. So it stays on the beat while the song slows down, and falls in pitch meanwhile, as a tape's does whose motor is slowed. Each
 * time round it loses its top and its floor, and it is driven into the tape: that is what it swells against when more comes back than went in.
 */
export class Dub {
  constructor(time, { beats, dark }) {
    const { rate, bpm, clock } = time;
    this.map = clock?.length ? clock : [{ beat: 0, beats: 1, f: 0, from: 1, to: 1 }];
    this.clock = new Clock(time); this.perBeat = (60 / bpm) * rate; this.beats = beats;
    /** The most samples it can ever have to wait. */
    this.long = Math.ceil((beats * this.perBeat) / Math.min(...this.map.flatMap((m) => [m.from, m.to])));
    this.l = new Float32Array(this.long + 8); this.r = new Float32Array(this.long + 8);
    this.open = 1 - dark; this.under = 1 - keep(1 / (2 * Math.PI * 90), rate);
    this.a = this.b = this.lowA = this.lowB = 0;
  }
  /** The frame a beat is on; before the first the song has always gone as it begins. */
  frameOf(beat) {
    const { map, perBeat } = this, m = map.findLast((x) => x.beat <= beat) ?? map[0], x = beat - m.beat, inside = Math.min(x, m.beats);
    if (x <= 0) return m.f + (perBeat * x) / m.from;
    return m.f + perBeat * (inside / m.from + ((1 / m.to - 1 / m.from) * inside * inside) / (2 * m.beats) + (x - inside) / m.to);
  }
  waits(frame) { return clamp(frame - this.frameOf(this.clock.at(frame).beat - this.beats), 4, this.long + 3); }
  /** Adds the echoes of `inL`, `inR` from a frame on to `L`, `R`; how much is said again goes from `again` by `more` a sample. */
  run(inL, inR, L, R, n, begin, again, more) {
    const { l, r, open, under } = this, size = l.length, d0 = this.waits(begin), dd = (this.waits(begin + n) - d0) / n;
    let { a, b, lowA, lowB } = this, at = begin % size;
    for (let i = 0; i < n; i++) {
      let p = at - d0 - dd * i;
      if (p < 0) p += size;
      if (p >= size) p = 0;
      const k = p | 0, t = p - k, k0 = k ? k - 1 : size - 1, k2 = k + 1 === size ? 0 : k + 1, k3 = k2 + 1 === size ? 0 : k2 + 1;
      const x = l[k] + 0.5 * t * (l[k2] - l[k0] + t * (2 * l[k0] - 5 * l[k] + 4 * l[k2] - l[k3] + t * (3 * (l[k] - l[k2]) + l[k3] - l[k0])));
      const y = r[k] + 0.5 * t * (r[k2] - r[k0] + t * (2 * r[k0] - 5 * r[k] + 4 * r[k2] - r[k3] + t * (3 * (r[k] - r[k2]) + r[k3] - r[k0])));
      a += (x - a) * open; b += (y - b) * open;
      lowA += (a - lowA) * under; lowB += (b - lowB) * under;
      const u = a - lowA, v = b - lowB;
      l[at] = FULL * soft(((inL[i] + inR[i]) * 0.6 + v * (again + more * i)) / FULL) + 1e-18;
      r[at] = u * 0.9;
      if (++at === size) at = 0;
      L[i] += u; R[i] += v;
    }
    this.a = a; this.b = b; this.lowA = lowA; this.lowB = lowB;
  }
}

/** Today's desk: a room, and an echo of so many seconds that a third of goes into it. (If that echo is moved it is a `Dub`: today's knows nothing of a hand on it.) */
const usual = ({ room = 2.2, dark = 0.4, size = 1.1, echo = 0.75, again = 0.42 }) => ({
  echo: { kind: "echo", beats: echo, again, dark: 0.65, into: { room: null }, usual: true }, room: { kind: "room", seconds: room, dark, size, into: {}, usual: true },
});

export class Desk {
  constructor(score, master, at, block) {
    const { rate, bpm } = score, all = Object.entries(score.desk ?? usual(master));
    Object.assign(this, { score, block, by: {} });
    this.effects = all.map(([name, is]) => {
      const again = is.kind === "echo" ? lane(score, name, "again", is.again) : null, steady = is.usual && is.kind === "echo" && !again;
      const unit = is.kind === "room" ? new Room(rate, is.seconds, is.dark, is.size, at) : steady ? new Echo(rate, (60 / bpm) * is.beats, is.again) : new Dub(score, is);
      // (One of a song's own rests when nothing has gone into it or come out of it for longer than it can keep still.)
      // (And a room may be kept from hearing lows and tops, on either side.)
      const cuts = is.over || is.under ? [0, 1].map(() => filters(rate, is.over && ["high", is.over, 0.707], is.under && ["low", is.under, 0.707])) : null;
      return (this.by[name] = { name, is, unit, cuts, steady, again, level: lane(score, name, "level", 0), l: new Float32Array(block), r: new Float32Array(block), still: 0, rests: is.usual ? Infinity : rate + (is.kind === "echo" ? 2 * unit.long : 0) });
    });
    for (const e of this.effects) e.into = Object.entries(e.is.into).map(([name, x]) => ({ to: this.by[name], much: x === null ? INTO : gain(x), lane: lane(score, e.name, name, x ?? 20 * Math.log10(INTO)) }));
  }
  /** Whom a strip sends to: `{ to, much, lane }`, and nobody he never sends to. */
  sends(name, of) {
    return this.effects.map((to) => {
      // (A player's own `room` and `echo` are silent from -50 down, as they have always been.)
      const x = sent(of, to.name) ?? SILENT, much = ["room", "echo"].includes(to.name) && x <= -50 ? 0 : gain(x);
      if (this.score.desk && !(typeof x === "number" && x <= 12)) throw new RangeError(`${name} sends ${JSON.stringify(x)} to ${to.name}: it is a number of dB, 12 at most`);
      return { to, much, lane: lane(this.score, name, to.name, much ? x : SILENT) };
    }).filter(({ much, lane }) => much || lane);
  }
  /** Where a strip's own two faders are moved. */
  faders(name, of) { const level = lane(this.score, name, "level", of.level), pan = lane(this.score, name, "pan", of.pan); return level || pan ? { level, pan } : null; }

  clear() { for (const e of this.effects) { e.l.fill(0); e.r.fill(0); } }
  /** All of them for the block that begins at a frame, into the mix; `sl` and `sr` are for work. */
  run(L, R, sl, sr, begin) {
    const { block } = this, end = begin + block;
    for (const e of this.effects) {
      const { l, r, unit, cuts, level, again, into, is, steady } = e;
      if (e.still < e.rests) {
        // (Straight into the mix where nothing is done to it on the way: as it is today, to the last bit.)
        if (is.usual && is.kind === "room" && !level) { unit.run(l, r, L, R, 0, block); continue; }
      } else if (!l.some((x) => x) && !r.some((x) => x)) { if (is.kind === "room") unit.t += block; continue; }
      if (cuts) { pass(cuts[0], l, block); pass(cuts[1], r, block); }
      sl.fill(0); sr.fill(0);
      if (is.kind === "room" || steady) unit.run(l, r, sl, sr, 0, block);
      else { const x = again ? again.at(begin) : is.again; unit.run(l, r, sl, sr, block, begin, x, again ? (again.at(end) - x) / block : 0); }
      const g = level ? gain(level.at(begin)) : 1, dg = level ? (gain(level.at(end)) - g) / block : 0;
      let peak = 0;
      for (let i = 0; i < block; i++) {
        peak = Math.max(peak, Math.abs(sl[i]), Math.abs(sr[i]), Math.abs(l[i]), Math.abs(r[i]));
        const h = g + dg * i; sl[i] *= h; sr[i] *= h;
        L[i] += sl[i]; R[i] += sr[i];
      }
      e.still = peak > 1e-6 ? 0 : e.still + block;
      for (const { to, much, lane } of into) {
        const h = lane ? gain(lane.at(begin)) : much, dh = lane ? (gain(lane.at(end)) - h) / block : 0;
        for (let i = 0; i < block; i++) { to.l[i] += sl[i] * (h + dh * i); to.r[i] += sr[i] * (h + dh * i); }
      }
    }
  }
}

/** The frame from which a place has to be played unheard, so that an echo that swells there is as far as it would be: where its section begins. */
export function swells({ sections }, start) {
  const s = sections.findLast((x) => x.f <= start);
  return s?.move && Object.values(s.move).some((x) => x.again) ? s.f : start;
}
/** How loud a strip is on either side at a frame, by its faders. */
export function stands({ level, pan }, of, frame) {
  const x = level ? level.at(frame) : of.level, p = pan ? pan.at(frame) : of.pan, g = x > SILENT ? db(x + of.trim) : 0;
  return [g * Math.min(1, 1 - p), g * Math.min(1, 1 + p)];
}
export { gain };
