// Drums. Each is made once, as a short recording, when a song is set up; then
// a stroke only plays it, which costs next to nothing. A tape is a whole beat
// played by a kit into a small room and a tired compressor.

import { Noise, Room, Svf, blep, clamp, keep, player, sine, soft } from "./dsp.js";

const TAKES = 3;

/** A stretch written sample by sample: `f(t, k)` with `t` in seconds. */
function made(rate, seconds, f) {
  const out = new Float32Array(Math.round(seconds * rate));
  const fade = Math.min(out.length, Math.round(0.005 * rate));
  for (let i = 0; i < out.length; i++) out[i] = f(i / rate, i);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  return out;
}

function kick(rate, seed, { low, sweep, fall, ring, drive, click }) {
  const noise = new Noise(seed);
  const top = new Svf(rate);
  top.set(3600, 0.8);
  let turns = 0;
  return made(rate, ring * 5, (t) => {
    turns += (low + sweep * Math.exp(-t / fall) + sweep * 3 * Math.exp(-t / (fall * 0.12))) / rate;
    top.run(noise.next());
    const body = sine(turns) * Math.exp(-t / ring);
    return soft((body + click * top.band * Math.exp(-t / 0.004)) * drive) * 0.95;
  });
}

function snare(rate, seed, { low, ring, wires, wireRing, bright, drive, tail = 0 }) {
  const noise = new Noise(seed + 40);
  const [cut, air] = [new Svf(rate), new Svf(rate)];
  cut.set(bright, 0.6); air.set(9000, 0.7);
  let [a, b] = [0, 0];
  return made(rate, Math.max(ring, wireRing) * 5 + tail * 3, (t) => {
    const bend = 1 + 0.55 * Math.exp(-t / 0.009);
    a += (low * bend) / rate; b += (low * 1.72 * bend) / rate;
    const n = noise.next();
    cut.run(n); air.run(n);
    const body = (sine(a) + 0.55 * sine(b) * Math.exp(-t / 0.03)) * Math.exp(-t / ring);
    const hiss = (cut.band * 1.3 + cut.high * 0.5) * (Math.exp(-t / wireRing) + (tail && 0.16 * Math.exp(-t / tail)));
    const crack = air.high * 0.9 * Math.exp(-t / 0.006);
    return soft((body * 0.8 + hiss * wires + crack) * drive) * 0.9;
  });
}

function clap(rate, seed) {
  const noise = new Noise(seed + 80);
  const band = new Svf(rate);
  band.set(1350, 1.3);
  const at = [0, 0.011, 0.021, 0.031].map((t, i) => t + 0.0012 * i * (seed % 3));
  return made(rate, 0.5, (t) => {
    band.run(noise.next());
    let e = 0;
    for (const a of at) if (t >= a) e = Math.max(e, Math.exp(-(t - a) / 0.006));
    if (t > at[3]) e = Math.max(e, 0.75 * Math.exp(-(t - at[3]) / 0.075));
    return soft((band.band * 1.9 + band.high * 0.25) * e * 1.6) * 0.8;
  });
}

const METAL = [205.3, 304.4, 369.6, 522.7, 540, 800];
/** Six squares out of tune and noise, high-passed: hats, rides and crashes. */
function metal(rate, seed, { up = 1, ring, hiss, cut, ping = 0, seconds, attack = 0 }) {
  const noise = new Noise(seed + 120);
  const [one, two] = [new Svf(rate), new Svf(rate)];
  one.set(cut, 0.9); two.set(cut * 0.8, 0.7);
  const turns = METAL.map((_, i) => (i * 0.37 + seed * 0.11) % 1);
  return made(rate, seconds, (t) => {
    let x = 0;
    for (let i = 0; i < 6; i++) {
      const step = (METAL[i] * up * 6.1) / rate;
      const p = (turns[i] = (turns[i] + step) % 1);
      x += (p < 0.5 ? 1 : -1) + blep(p, step) - blep((p + 0.5) % 1, step);
    }
    one.run(x * 0.12 * (1 - hiss) + noise.next() * hiss);
    two.run(one.high);
    const bell = ping ? ping * sine(t * 3120) * Math.exp(-t / 0.28) + ping * 0.6 * sine(t * 4730) * Math.exp(-t / 0.12) : 0;
    return (two.high * (attack ? 1 - Math.exp(-t / attack) : 1) + bell * 0.2) * Math.exp(-t / ring);
  });
}

const tock = (rate, f, ring, drive = 1.5) =>
  made(rate, ring * 6, (t) => soft((sine(t * f) + 0.5 * sine(t * f * 1.504)) * Math.exp(-t / ring) * drive) * 0.7);

const KITS = {
  // A small wooden kit: what a break is played on.
  break: (rate, k) => ({
    kick: kick(rate, k, { low: 58 + k, sweep: 95, fall: 0.02, ring: 0.085, drive: 1.7, click: 0.9 }),
    snare: snare(rate, k, { low: 196 + 3 * k, ring: 0.07, wires: 0.95, wireRing: 0.085, bright: 3300, drive: 1.5 }),
    rim: tock(rate, 1720 + 20 * k, 0.016),
    hat: metal(rate, k, { ring: 0.034, hiss: 0.55, cut: 7200, seconds: 0.2 }),
    open: metal(rate, k, { ring: 0.16, hiss: 0.5, cut: 6400, seconds: 0.7 }),
    ride: metal(rate, k, { up: 1.13, ring: 0.42, hiss: 0.25, cut: 6000, ping: 1, seconds: 1.4 }),
    crash: metal(rate, k, { up: 0.91, ring: 0.7, hiss: 0.7, cut: 3800, seconds: 2.6, attack: 0.002 }),
    tom: kick(rate, k, { low: 118, sweep: 60, fall: 0.05, ring: 0.14, drive: 1.3, click: 0.3 }),
  }),
  // A drum machine: long, plain and dry.
  machine: (rate, k) => ({
    kick: kick(rate, k, { low: 47, sweep: 130, fall: 0.016, ring: 0.13, drive: 1.8, click: 0.7 }),
    snare: snare(rate, k, { low: 178, ring: 0.08, wires: 0.75, wireRing: 0.12, bright: 2600, drive: 1.5 }),
    clap: clap(rate, k),
    rim: tock(rate, 1640, 0.014, 2),
    perc: tock(rate, 830 + 30 * k, 0.045),
    hat: metal(rate, k, { up: 1.05, ring: 0.026, hiss: 0.3, cut: 8800, seconds: 0.16 }),
    open: metal(rate, k, { up: 1.05, ring: 0.19, hiss: 0.3, cut: 7800, seconds: 0.8 }),
    crash: metal(rate, k, { ring: 0.8, hiss: 0.75, cut: 4600, seconds: 2.6, attack: 0.003 }),
  }),
  // Two blows a whole floor waits for.
  heavy: (rate, k) => ({
    kick: kick(rate, k, { low: 51, sweep: 210, fall: 0.021, ring: 0.105, drive: 2.9, click: 1.3 }),
    snare: snare(rate, k, { low: 205, ring: 0.1, wires: 1.25, wireRing: 0.12, bright: 2500, drive: 2.4, tail: 0.24 }),
    clap: clap(rate, k),
    hat: metal(rate, k, { up: 1.2, ring: 0.03, hiss: 0.5, cut: 8400, seconds: 0.18 }),
    open: metal(rate, k, { up: 1.2, ring: 0.15, hiss: 0.5, cut: 7400, seconds: 0.6 }),
    ride: metal(rate, k, { up: 1.3, ring: 0.3, hiss: 0.3, cut: 6600, ping: 0.7, seconds: 1 }),
    crash: metal(rate, k, { ring: 0.95, hiss: 0.75, cut: 3600, seconds: 3, attack: 0.002 }),
    rim: tock(rate, 1500, 0.02, 2.4),
    tom: kick(rate, k, { low: 92, sweep: 80, fall: 0.06, ring: 0.17, drive: 1.8, click: 0.4 }),
  }),
  // One drum that is the whole song: a kick put through too much of everything.
  gabber: (rate, k) => {
    const hard = kick(rate, k, { low: 54, sweep: 260, fall: 0.034, ring: 0.17, drive: 7, click: 1 });
    return { kick: hard.map((x, i) => soft(x * 1.6 + 0.25 * sine((i / rate) * 108)) * Math.exp(-i / rate / 0.24) * 0.9) };
  },
};

const LOUD = { kick: 1, snare: 0.86, clap: 0.72, rim: 0.5, perc: 0.42, hat: 0.4, open: 0.36, ride: 0.3, crash: 0.42, tom: 0.75 };
/** How much louder a kit's strokes are than another's. */
const LIFT = { machine: { hat: 2.6, open: 2.2, clap: 1.35, snare: 1.15, perc: 1.3 }, heavy: { hat: 1.5, open: 1.5, snare: 1.1 } };
const SIDE = { hat: 0.16, open: 0.2, ride: -0.24, crash: 0.3, tom: -0.2, perc: -0.34, rim: 0.12 };

const kept = new Map();
function drumsOf(name, rate) {
  const make = KITS[name];
  if (!make) throw new RangeError(`no kit "${name}" (there are ${Object.keys(KITS).join(", ")})`);
  const key = `${name}/${rate}`;
  if (!kept.has(key)) kept.set(key, Array.from({ length: TAKES }, (_, k) => make(rate, k + 1)));
  return kept.get(key);
}

/** A recording being played: any speed, either way round, for so long. */
class Playing {
  constructor(l, r, { from, step, gain, left, right, frames, edge }) {
    Object.assign(this, { l, r, at: from, step, gl: gain * left, gr: gain * right, frames, edge, i: 0, over: false });
  }
  run(L, R, from, to) {
    const { l, r, step, gl, gr, frames, edge } = this;
    let { at, i } = this;
    const last = l.length - 2;
    for (let n = from; n < to; n++, i++) {
      if (i >= frames || at < 0 || at > last) { this.over = true; break; }
      const k = at | 0, x = at - k;
      const e = i < edge ? i / edge : frames - i < edge ? (frames - i) / edge : 1;
      L[n] += (l[k] + (l[k + 1] - l[k]) * x) * gl * e;
      R[n] += (r[k] + (r[k + 1] - r[k]) * x) * gr * e;
      at += step;
    }
    this.at = at; this.i = i;
    return !this.over;
  }
  /** Out of the way within a few milliseconds. */
  stop(rate) { this.frames = Math.min(this.frames, this.i + Math.round(0.004 * rate)); this.edge = Math.round(0.004 * rate); }
}

function strokes(kit, rate) {
  const drums = drumsOf(kit, rate);
  let turn = 0;
  let open = null;
  return (e) => {
    const all = drums[turn++ % TAKES];
    const sound = all[e.hit];
    if (!sound) throw new RangeError(`the ${kit} kit has no "${e.hit}" (it has ${Object.keys(all).join(", ")})`);
    if (open && (e.hit === "hat" || e.hit === "open")) { open.stop(rate); open = null; }
    const step = (e.rate ?? 1) * (0.99 + 0.02 * ((turn * 0.618) % 1));
    const pan = SIDE[e.hit] ?? 0;
    const p = new Playing(sound, sound, {
      from: e.rev ? sound.length - 2 : 0, step: e.rev ? -step : step,
      gain: e.vel ** 1.4 * LOUD[e.hit] * (LIFT[kit]?.[e.hit] ?? 1), left: Math.min(1, 1 - pan), right: Math.min(1, 1 + pan),
      frames: e.rev ? Math.min(e.n, sound.length) : Infinity, edge: e.rev ? 96 : 1,
    });
    if (e.hit === "open") open = p;
    return p;
  };
}

/** A tape's sound: its beat played twice, the second time round kept, so that it loops. */
function record({ beat, kit, bpm, worn, room }, songBpm, rate) {
  const perBeat = (60 / (bpm ?? songBpm)) * rate;
  const len = Math.round(Number(beat.len) * perBeat);
  const [L, R] = [new Float32Array(2 * len), new Float32Array(2 * len)];
  const stroke = strokes(kit, rate);
  for (let turn = 0; turn < 2; turn++) {
    for (const e of beat.events) {
      const from = turn * len + Math.round(Number(e.at) * perBeat);
      stroke({ ...e, n: Math.round(Number(e.dur) * perBeat) }).run(L, R, from, 2 * len);
    }
  }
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
  l[len] = l[0]; r[len] = r[0];
  return { l, r, perBeat };
}

/** Whoever plays strokes and tapes. */
export const drums = (kit = "break", strip = {}) => player(({ rate, bpm }) => {
  const stroke = strokes(kit, rate);
  const reels = new Map();
  let playing = [];
  return {
    /** Records every tape of a song before it begins. */
    ready(events) { for (const e of events) if (e.tape && !reels.has(e.tape)) reels.set(e.tape, record(e.tape, bpm, rate)); },
    note(e) {
      if (!e.tape) { playing.push(stroke(e)); return; }
      const { l, r, perBeat } = reels.get(e.tape);
      const speed = e.rate * (perBeat ? (bpm * perBeat) / (60 * rate) : 1);
      const from = e.from * perBeat;
      const len = l.length - 2;
      const span = e.n * speed;
      playing.push(new Playing(l, r, {
        from: clamp(e.rev ? from + span : from, 0, len), step: e.rev ? -speed : speed,
        gain: e.vel, left: 1, right: 1, frames: e.n, edge: Math.min(e.n >> 1, Math.round(0.0012 * rate)) || 1,
      }));
    },
    run(L, R, from, to) { playing = playing.filter((p) => p.run(L, R, from, to)); },
  };
}, { level: -5, drums: true, room: -26, ...strip });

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

