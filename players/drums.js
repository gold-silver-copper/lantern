// Whoever plays drums. A stroke is made once, as a short recording of what it
// physically is (drums-head.js, drums-plate.js, drums-machine.js), as hard as
// it is struck and several times over, when a song is set up; then it only has
// to be played, which costs next to nothing. The room they all stand in is
// played live. A tape is a whole beat by a kit, through a tired compressor.

import { Noise, Room, Svf, clamp, keep, player, sine, soft } from "./dsp.js";
import { KITS } from "./drums-kits.js";
import { dice, trimmed } from "./drums-ring.js";

/** How hard strokes are made; one between two is the nearer, a little louder or softer. */
const FORCES = [0.12, 0.24, 0.36, 0.5, 0.66, 0.82, 1];
/** (A plate rings long and is costly to make: it has fewer, `forces`.) */
const nearest = (vel, all = FORCES) => all.reduce((a, b) => (Math.abs(b - vel) < Math.abs(a - vel) ? b : a));
/** Loudness goes by force: 40 dB from the softest to the hardest that is played. */
const loud = (vel) => vel ** 1.55;

/** How loud a stroke is: its loudest 40 ms, its lows for less, as they are to an ear. */
export function weight(l, r, rate) {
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

/** The softest stroke of a roll, against what the roll is at there. */
const SOFTEST = 0.84;

const kept = new Map();
/** Samples kept for the next song; past these the longest unheard are let go. */
const MOST = 6e7;
let held = 0;
/** One take of a stroke: rendered when first asked for, as loud as every other of its drum. */
function sound(name, hit, vel, take, rate, midi = 0) {
  const kit = KITS[name];
  if (!kit) throw new RangeError(`no kit "${name}" (there are ${Object.keys(KITS).join(", ")})`);
  const drum = kit.hits[hit];
  if (!drum) throw new RangeError(`the ${name} kit has no "${hit}" (it has ${Object.keys(kit.hits).join(", ")})`);
  const key = `${name}/${hit}/${vel}/${take}/${rate}/${midi}`;
  if (!kept.has(key)) {
    const [L, R] = drum.make(rate, vel, 1 + take * 13 + Math.round(vel * 50) * 101 + midi * 7, midi);
    const s = trimmed(L, R, rate, drum.down ?? 72);
    let top = 1e-9;
    for (let i = 0; i < s.l.length; i++) top = Math.max(top, Math.abs(s.l[i]), Math.abs(s.r[i]));
    // (What is all point would stand further out than a desk lets it: it is pressed there, not turned down.)
    const w = drum.gain / weight(s.l, s.r, rate), over = clamp((w * top) / 0.95, 1, 1.9), k = Math.min(w, (0.95 * over) / top) / 0.95;
    for (const x of s.l === s.r ? [s.l] : [s.l, s.r]) for (let i = 0; i < x.length; i++) {
      const y = x[i] * k * Math.min(1, i / 12);
      x[i] = 0.95 * (over > 1 ? soft(y) : y);
    }
    kept.set(key, s);
    held += s.l.length * (s.l === s.r ? 1 : 2);
    for (const [old, o] of kept) { if (held <= MOST || o === s) break; kept.delete(old); held -= o.l.length * (o.l === o.r ? 1 : 2); }
    return s;
  }
  // (Heard now: to the end of the line.)
  const s = kept.get(key);
  kept.delete(key); kept.set(key, s);
  return s;
}

/** A recording being played: any speed, either way round, for so long. */
class Playing {
  constructor(l, r, { from, step, gain, left, right, frames, edge, crush = 1, slow = 1, grain = 2400, wait = 0, tint = 0, send = 0 }) {
    Object.assign(this, { l, r, at: from, step, gl: gain * left, gr: gain * right, frames, edge, crush, slow, grain, wait, tint, send, i: 0, a: 0, b: 0, gone: 1, going: 1 });
  }
  /** Adds itself to L and R, and what the room hears of it to `x`, `y`. */
  run(L, R, from, to, x, y) {
    if (this.wait >= to - from) { this.wait -= to - from; return true; }
    from += this.wait; this.wait = 0;
    if (this.step === 1 && this.crush === 1 && this.slow === 1) return this.straight(L, R, from, to, x, y);
    const { l, r, step, gl, gr, frames, edge, crush, slow, grain } = this;
    let { at, i } = this, over = false;
    const last = l.length - 2;
    for (let n = from; n < to; n++, i++) {
      if (i >= frames || at < 0 || at > last) { over = true; break; }
      let e = i < edge ? i / edge : frames - i < edge ? (frames - i) / edge : 1;
      if (this.going < 1) e *= this.gone *= this.going;
      let [u, v] = [0, 0];
      if (slow !== 1) {
        // Slower at the same pitch: two grains that hand over to each other, and one hears it.
        const half = grain / 2;
        for (let g = 0; g < 2; g++) {
          const t = i + g * half, k = Math.floor(t / grain), z = t - k * grain;
          const p = this.at + (((k * grain - g * half) / slow) + z) * step;
          if (p < 0 || p > last) continue;
          const w = p | 0, part = p - w, a = 0.5 - 0.5 * sine(z / grain + 0.25);
          u += (l[w] + (l[w + 1] - l[w]) * part) * a; v += (r[w] + (r[w + 1] - r[w]) * part) * a;
        }
      } else if (crush > 1) { const k = Math.floor(at / crush) * crush; u = l[k]; v = r[k]; at += step; }
      else {
        // (Through four points: between two alone a cymbal would lose its top.)
        const k = at | 0, t = at - k, h = k ? k - 1 : 0, j = k + 2 < l.length ? k + 2 : k + 1;
        u = l[k] + 0.5 * t * (l[k + 1] - l[h] + t * (2 * l[h] - 5 * l[k] + 4 * l[k + 1] - l[j] + t * (3 * (l[k] - l[k + 1]) + l[j] - l[h])));
        v = r[k] + 0.5 * t * (r[k + 1] - r[h] + t * (2 * r[h] - 5 * r[k] + 4 * r[k + 1] - r[j] + t * (3 * (r[k] - r[k + 1]) + r[j] - r[h])));
        at += step;
      }
      u *= gl * e; v *= gr * e;
      L[n] += u; R[n] += v;
      if (x) { x[n] += u * this.send; y[n] += v * this.send; }
    }
    if (slow === 1) this.at = at;
    this.i = i;
    return !over && this.gone > 1e-4;
  }
  /** As it was made: most strokes. No two are quite as bright (`tint`). */
  straight(L, R, from, to, x, y) {
    const { l, r, gl, gr, tint, send, going } = this;
    let { at, a, b, gone } = this;
    const end = Math.min(to, from + l.length - at), left = this.frames - this.i, edge = this.edge;
    for (let n = from; n < end; n++, at++) {
      a += (l[at] - a) * 0.35; b += (r[at] - b) * 0.35;
      gone *= going;
      let u = (l[at] + tint * (l[at] - a)) * gl * gone, v = (r[at] + tint * (r[at] - b)) * gr * gone;
      if (left < 1e9) { const k = left - (n - from); if (k < edge) { const e = k > 0 ? k / edge : 0; u *= e; v *= e; } }
      L[n] += u; R[n] += v;
      if (send) { x[n] += u * send; y[n] += v * send; }
    }
    this.at = at; this.a = a; this.b = b; this.gone = gone; this.i += to - from;
    return at < l.length && gone > 1e-4 && this.i < this.frames;
  }
  /** A hand, a pedal or a beater on it: out of the way in `s` seconds. */
  stop(rate, s) { this.going = Math.min(this.going, keep(s / 3, rate)); }
}

/** A hand drum has several voices: which, by a word (`.with({ tone: "tek" })`) or else by how hard. */
const spoken = (kit, hit, e) => (kit.hits[e.tone] && kit.hits[hit].by ? e.tone : kit.hits[hit].by?.(e.vel) ?? hit);

/** How much a kit keeps of what its two sides do not share, and the Hz under which less and less is kept. */
const WIDE = 0.4, NARROW = 350;
/** A record's kit stands in front of one, not around: the sides made less, and the lows one. What both share is left as it was. */
class Front {
  constructor(rate, wide) { this.wide = wide / 2; this.a = 1 - Math.exp((-2 * Math.PI * NARROW) / rate); this.u = this.v = 0; }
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

/** A kit with somebody at it, in its room. */
class Band {
  constructor(name, rate) {
    this.name = name; this.rate = rate; this.kit = KITS[name];
    if (!this.kit) sound(name);
    this.playing = []; this.rolls = []; this.die = dice(7); this.last = new Map(); this.clock = 0; this.front = new Front(rate, WIDE);
    const { room } = this.kit;
    if (room) {
      this.room = new Room(rate, room.seconds, room.dark, room.size); this.left = 0; this.level = 0; this.gate = 0; this.open = -1;
      [this.x, this.y, this.p, this.q] = [0, 1, 2, 3].map(() => new Float32Array(512));
    }
  }
  /** What these events will need, as jobs in the order it is heard: who is not made by then is made when he is struck. */
  ready(events) {
    const jobs = [];
    for (const e of events) {
      if (e.tape) continue;
      const hit = this.named(e), roll = this.roll(hit, e), all = this.kit.hits[roll?.of ?? hit].forces ?? FORCES;
      const most = nearest(e.vel, all), least = roll ? nearest(e.vel * Math.min(roll.from, roll.to) * SOFTEST, all) : most;
      for (const at of all) if (at >= least && at <= most) {
        const which = spoken(this.kit, roll?.of ?? hit, roll ? { vel: at } : e);
        for (let k = 0; k < this.takes(which); k++) { const midi = this.tuned(which, e); jobs.push([`${which}/${at}/${k}/${midi}`, () => sound(this.name, which, at, k, this.rate, midi)]); }
      }
    }
    return [...new Map(jobs).values()];
  }
  /** Which drum is meant: a pitch alone is a kettle's. */
  named(e) {
    const hit = e.hit ?? (e.midi !== undefined && this.kit.hits.timpani ? "timpani" : undefined);
    if (!this.kit.hits[hit]) sound(this.name, hit);
    return hit;
  }
  /** How it is rolled, if it is: a drum that is a roll, or any with `tone: "roll"`. */
  roll(hit, e) { return this.kit.hits[hit].roll ?? (e.tone === "roll" ? { of: hit, every: 0.074, from: 0.8, to: 1 } : null); }
  takes(hit) { return this.kit.hits[hit].takes ?? 4; }
  /** (To the half semitone: a kettle is tuned, and the rest is the speed it is played at.) */
  tuned(hit, e) { const { pitch } = this.kit.hits[hit]; return pitch ? Math.round(2 * clamp(e.midi ?? pitch, 31, 64)) / 2 : 0; }
  note(e) {
    const hit = this.named(e), roll = this.roll(hit, e);
    if (roll) this.rolls.push({ ...roll, e, i: 0, at: 0, gone: 0 });
    else this.strike(hit, e, 0);
  }
  strike(hit, e, wait) {
    const { rate, die, kit } = this, which = spoken(kit, hit, e), drum = kit.hits[which];
    // (Never the take that was just heard, on this drum or as hard as this.)
    const many = this.takes(which), before = this.last.get(which) ?? -1;
    let take = Math.floor(die() * many);
    if (take === before) take = (take + 1) % many;
    this.last.set(which, take);
    const force = clamp(e.vel * (1 + 0.07 * (die() - 0.5)), 0.02, 1), at = nearest(e.vel, drum.forces), midi = this.tuned(which, e);
    const heard = sound(this.name, which, at, take, rate, midi);
    const step = (e.rate ?? 1) * (midi && e.midi !== undefined ? 2 ** ((e.midi - midi) / 12) : 1), side = drum.side ?? 0;
    const last = heard.l.length - 2;
    const p = new Playing(heard.l, heard.r, {
      from: e.rev ? Math.min(last, Math.round(e.n * step)) : 0, step: e.rev ? -step : step, wait, tint: drum.steady ? 0 : 0.22 * (die() - 0.5),
      gain: loud(drum.steady ? e.vel : force), left: Math.min(1, 1 - side), right: Math.min(1, 1 + side), send: drum.send ?? 1,
      frames: e.rev ? Math.min(e.n, last) : e.tone === "choke" ? e.n : Infinity, edge: e.rev ? 96 : e.tone === "choke" ? Math.round(0.05 * rate) : 1,
    });
    p.hit = which; p.group = drum.group;
    // The pedal shuts what is open; the beater comes back onto its own head; of many strokes on a plate only the last ones count.
    if (drum.group) for (const o of this.playing) if (o.group === drum.group && !o.wait) o.stop(rate, drum.stops ?? 0.03);
    let same = 0;
    for (let k = this.playing.length - 1; k >= 0; k--) if (this.playing[k].hit === which && ++same >= (drum.most ?? 9)) this.playing[k].stop(rate, 0.12);
    this.playing.push(p);
    if (kit.room?.gate && drum.gated) { this.open = this.clock + wait + Math.round(kit.room.gate * rate); }
    return p;
  }
  /** Hands taking turns for as long as a roll lasts. */
  rolling(n) {
    const { rate, die } = this;
    this.rolls = this.rolls.filter((r) => {
      const { e } = r;
      while (r.at < n) {
        const swell = r.from + (r.to - r.from) * (r.gone / e.n) ** (r.bow ?? 1), left = r.i & 1;
        const vel = clamp(e.vel * swell * (left ? 0.9 : 1) * (0.93 + 0.14 * die()), e.vel * Math.min(r.from, r.to) * SOFTEST, e.vel);
        this.strike(r.of, { ...e, hit: r.of, tone: undefined, n: 1, vel }, Math.round(r.at));
        const gap = r.every * rate * (0.93 + 0.14 * die()) * (left ? 0.97 : 1.03);
        r.at += gap; r.gone += gap; r.i++;
        if (r.gone > e.n - 0.4 * gap) return false;
      }
      r.at -= n;
      return true;
    });
  }
  run(L, R, from, to) {
    for (let a = from; a < to; a += 512) this.part(L, R, a, Math.min(to, a + 512));
  }
  part(L, R, from, to) {
    const n = to - from, { room, rate } = this;
    if (this.rolls.length) this.rolling(n);
    if (!this.playing.length && !(this.left > 0)) { this.clock += n; return; }
    if (from || L.length < n || !this.dl) { this.dl ??= new Float32Array(512); this.dr ??= new Float32Array(512); }
    const { dl, dr, x, y, p, q } = this;
    dl.fill(0, 0, n); dr.fill(0, 0, n);
    if (room) { x.fill(0, 0, n); y.fill(0, 0, n); }
    let kept = 0;
    if (this.playing.length) this.left = (this.kit.room?.seconds ?? 0) * 1.3 * rate;
    for (const v of this.playing) if (v.run(dl, dr, 0, n, x, y)) this.playing[kept++] = v;
    this.playing.length = kept;
    if (room) {
      this.left -= n;
      p.fill(0, 0, n); q.fill(0, 0, n);
      room.run(x, y, p, q, 0, n);
      const { much, squash = 0, gate } = this.kit.room, up = 1 - keep(0.004, rate), down = 1 - keep(0.12, rate), shut = keep(0.012, rate);
      let { level } = this;
      for (let i = 0; i < n; i++) {
        // The far microphones, pressed flat, as they are on records: the room breathes between strokes.
        const a = Math.max(Math.abs(p[i]), Math.abs(q[i]));
        level += (a - level) * (a > level ? up : down);
        let g = much / (1 + squash * 6 * level) * (1 + squash);
        if (gate) { const now = this.clock + i < this.open; this.gate = now ? this.gate + (1 - this.gate) * 0.004 : this.gate * shut; g *= 0.12 + 0.88 * this.gate; }
        dl[i] += p[i] * g; dr[i] += q[i] * g;
      }
      this.level = level < 1e-9 ? 0 : level;
    }
    this.front.run(dl, dr, n);
    for (let i = 0; i < n; i++) { L[from + i] += dl[i]; R[from + i] += dr[i]; }
    this.clock += n;
  }
}

/** A tape's sound: its beat played twice, the second time round kept, so that it loops. */
function record({ beat, kit, bpm, worn, room }, songBpm, rate) {
  const perBeat = (60 / (bpm ?? songBpm)) * rate;
  const len = Math.round(Number(beat.len) * perBeat);
  const [L, R] = [new Float32Array(2 * len), new Float32Array(2 * len)];
  const band = new Band(kit, rate);
  const events = [0, 1].flatMap((turn) => beat.events.map((e) => ({ ...e, f: turn * len + Math.round(Number(e.at) * perBeat), n: Math.round(Number(e.dur) * perBeat) }))).sort((a, b) => a.f - b.f);
  let at = 0;
  for (const e of events) { if (e.f > at) { band.run(L, R, at, e.f); at = e.f; } band.note(e); }
  band.run(L, R, at, 2 * len);
  const [wl, wr] = [new Float32Array(2 * len), new Float32Array(2 * len)];
  new Room(rate, 0.42, 0.35, 0.34).run(L, R, wl, wr, 0, 2 * len);
  const [fall, rise] = [keep(0.09, rate), keep(0.002, rate)];
  const [tl, tr] = [new Svf(rate), new Svf(rate)];
  tl.set(17000 - 8500 * worn, 0.7); tr.set(17000 - 8500 * worn, 0.7);
  const hiss = new Noise(9);
  const [l, r] = [new Float32Array(len + 2), new Float32Array(len + 2)];
  let level = 0;
  for (let i = 0; i < 2 * len; i++) {
    const [a, b] = [L[i] + wl[i] * room, R[i] + wr[i] * room];
    const x = Math.max(Math.abs(a), Math.abs(b));
    level = x > level ? x + (level - x) * rise : x + (level - x) * fall;
    const g = (1.5 + worn) / (0.35 + level * (0.9 + worn));
    const n = hiss.next() * 0.0012 * worn;
    const [y, z] = [tl.run(soft(a * g + n)), tr.run(soft(b * g + n))];
    if (i >= len) { l[i - len] = y * 0.8; r[i - len] = z * 0.8; }
  }
  // (Its small room was on both sides of it.)
  new Front(rate, 0.75).run(l, r, len);
  l[len] = l[0]; r[len] = r[0];
  return { l, r, perBeat };
}

/** Whoever plays strokes and tapes: `break`, `studio`, `metal`, `blast`, `heavy`, `machine`, `gabber`, `march`, `hand`. */
export const drums = (kit = "break", strip = {}) => player(({ rate, bpm }) => {
  const band = new Band(kit, rate), reels = new Map();
  const reel = (tape) => { if (!reels.has(tape)) reels.set(tape, record(tape, bpm, rate)); return reels.get(tape); };
  let playing = [];
  return {
    /** The tapes and strokes of a song, to be made while it plays. */
    ready(all, from = 0) {
      const events = all.filter((e) => e.f + e.n >= from);
      return [...new Set(events.map((e) => e.tape).filter(Boolean))].map((tape) => () => reel(tape)).concat(band.ready(events));
    },
    note(e) {
      if (!e.tape) { band.note(e); return; }
      const { l, r, perBeat } = reel(e.tape);
      const speed = e.rate * (perBeat ? (bpm * perBeat) / (60 * rate) : 1);
      const from = e.from * perBeat;
      const len = l.length - 2;
      const span = (e.n * speed) / (e.slow ?? 1);
      playing.push(new Playing(l, r, {
        from: Math.round(clamp(e.rev ? from + span : from, 0, len)), step: e.rev ? -speed : speed,
        gain: e.vel, left: 1, right: 1, frames: e.n, crush: e.crush, slow: e.slow, grain: Math.round((e.grain ?? 0.05) * rate), edge: Math.min(e.n >> 1, Math.round(0.0012 * rate)) || 1,
      }));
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

