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

/** Where a round head rings, over its lowest, and how loud and long each is. */
const HEAD = [[1, 1, 1], [1.594, 0.55, 0.62], [2.136, 0.36, 0.5], [2.296, 0.3, 0.46], [2.653, 0.22, 0.38], [2.918, 0.16, 0.34], [3.5, 0.1, 0.26]];

function kick(rate, seed, { low, sweep, fall, ring, drive, click, beater = 3600, shell = 0 }) {
  const noise = new Noise(seed);
  const [top, wood] = [new Svf(rate), new Svf(rate)];
  top.set(beater, 0.9); wood.set(320, 1.2);
  let [turns, second] = [0, 0];
  return made(rate, ring * 5.5, (t) => {
    const f = low + sweep * Math.exp(-t / fall) + sweep * 3 * Math.exp(-t / (fall * 0.12));
    turns += f / rate; second += (f * 1.594) / rate;
    const n = noise.next();
    top.run(n); wood.run(n);
    const body = sine(turns) * Math.exp(-t / ring) + shell * (sine(second) * Math.exp(-t / (ring * 0.4)) + wood.band * 1.4 * Math.exp(-t / 0.018));
    return soft((body + click * (top.band * Math.exp(-t / 0.0035) + 0.5 * top.high * Math.exp(-t / 0.0012))) * drive) * 0.95;
  });
}

function snare(rate, seed, { low, ring, wires, wireRing, bright, drive, crack = 1, head = 1, body = 190 }) {
  const noise = new Noise(seed + 40);
  const [cut, air, chest] = [new Svf(rate), new Svf(rate), new Svf(rate)];
  cut.set(bright, 0.55); air.set(7600, 0.8); chest.set(body * 1.1, 1);
  const turns = HEAD.map((_, i) => ((seed * 0.17 + i * 0.29) % 1));
  let buzz = 0;
  return made(rate, Math.max(ring * 4.5, wireRing * 6), (t) => {
    const bend = 1 + 0.42 * Math.exp(-t / 0.007) + 0.05 * Math.exp(-t / 0.05);
    let x = 0;
    for (let i = 0; i < HEAD.length; i++) {
      const [f, loud, long] = HEAD[i];
      turns[i] += (low * f * bend * (1 + 0.004 * seed * (i & 1 ? 1 : -1))) / rate;
      x += sine(turns[i]) * (i ? loud * head : 1) * Math.exp(-t / (ring * long));
    }
    // The wires rattle as the head throws them, and a little on their own.
    buzz += (Math.abs(x) - buzz) * 0.02;
    const n = noise.next();
    cut.run(n); air.run(n); chest.run(n);
    const e = Math.exp(-t / wireRing);
    const hiss = (cut.high * 0.62 + cut.band * 0.85) * (e * 0.75 + buzz * 0.45 * Math.sqrt(e)) + chest.band * 0.5 * Math.exp(-t / (ring * 0.8));
    const snap = (air.high * 1.3 + n * 0.5) * Math.exp(-t / 0.0045);
    return soft((x * 0.52 + hiss * wires + snap * crack) * drive) * 0.92;
  });
}

function clap(rate, seed, { at: f = 1350, ring = 0.075, bright = 0.3 } = {}) {
  const noise = new Noise(seed + 80);
  const [band, top] = [new Svf(rate), new Svf(rate)];
  band.set(f, 1.2); top.set(5200, 0.7);
  const at = [0, 0.011, 0.021, 0.031].map((t, i) => t + 0.0014 * i * (seed % 3));
  return made(rate, 0.5, (t) => {
    const n = noise.next();
    band.run(n); top.run(n);
    let e = 0;
    for (const a of at) if (t >= a) e = Math.max(e, Math.exp(-(t - a) / 0.0055));
    if (t > at[3]) e = Math.max(e, 0.75 * Math.exp(-(t - at[3]) / ring));
    return soft((band.band * 1.9 + top.high * bright) * e * 1.7) * 0.8;
  });
}

/** Two sounds as one. */
const over = (a, b, k = 1) => { const [x, y] = a.length >= b.length ? [a, b] : [b, a]; const [i, j] = x === a ? [1, k] : [k, 1]; return x.map((v, n) => v * i + (y[n] ?? 0) * j); };

/** A sound where it was played: dry in the middle, the room to both sides (and cut off by a gate, if it says). */
function placed(rate, dry, { seconds = 0.35, size = 0.34, much = 0.3, gate = 0, dark = 0.3 }) {
  const tail = Math.round((gate || seconds * 1.1) * rate);
  const n = gate ? Math.max(dry.length, tail) : dry.length + tail;
  const [x, L, R] = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  x.set(dry);
  new Room(rate, seconds, dark, size).run(x, x, L, R, 0, n);
  const end = Math.round(0.03 * rate);
  for (let i = 0; i < n; i++) {
    const g = gate && i > tail - end ? Math.max(0, (tail - i) / end) : Math.min(1, (n - i) / end);
    L[i] = x[i] + L[i] * much * g; R[i] = x[i] + R[i] * much * g;
  }
  return { l: L, r: R };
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
  // A small wooden kit, tuned high: what a break is played on.
  break: { room: { seconds: 0.4, size: 0.36, much: 0.42 }, make: (rate, k) => ({
    kick: () => kick(rate, k, { low: 61 + k, sweep: 70, fall: 0.018, ring: 0.09, drive: 1.7, click: 0.55, beater: 2600, shell: 0.42 }),
    snare: () => snare(rate, k, { low: 222 + 4 * k, ring: 0.085, wires: 0.95, wireRing: 0.075, bright: 2700, drive: 1.75, crack: 1.1, head: 1.25 }),
    ghost: () => snare(rate, k + 4, { low: 214, ring: 0.05, wires: 1.1, wireRing: 0.045, bright: 3000, drive: 1.1, crack: 0.5 }),
    rim: () => tock(rate, 1720 + 20 * k, 0.016),
    hat: () => metal(rate, k, { ring: 0.034, hiss: 0.5, cut: 6400, seconds: 0.2 }),
    open: () => metal(rate, k, { ring: 0.17, hiss: 0.45, cut: 5600, seconds: 0.7 }),
    ride: () => metal(rate, k, { up: 1.13, ring: 0.42, hiss: 0.25, cut: 5200, ping: 1.2, seconds: 1.4 }),
    crash: () => metal(rate, k, { up: 0.91, ring: 0.7, hiss: 0.7, cut: 3400, seconds: 2.6, attack: 0.002 }),
    tom: () => snare(rate, k, { low: 128, ring: 0.19, wires: 0.08, wireRing: 0.03, bright: 2000, drive: 1.5, crack: 0.35, head: 0.8, body: 130 }),
  }) },
  // A drum machine: plain and dry.
  machine: { room: { seconds: 0.5, size: 0.5, much: 0.1 }, make: (rate, k) => ({
    kick: () => kick(rate, k, { low: 50, sweep: 150, fall: 0.015, ring: 0.095, drive: 2.1, click: 1 }),
    snare: () => over(snare(rate, k, { low: 186, ring: 0.085, wires: 0.9, wireRing: 0.11, bright: 2300, drive: 1.7, head: 0.5 }), clap(rate, k), 0.3),
    clap: () => over(clap(rate, k, { ring: 0.09, bright: 0.5 }), snare(rate, k, { low: 205, ring: 0.05, wires: 0.7, wireRing: 0.08, bright: 2600, drive: 1.3 }), 0.42),
    snap: () => clap(rate, k, { at: 2100, ring: 0.03, bright: 0.2 }),
    rim: () => tock(rate, 1640, 0.014, 2), perc: () => tock(rate, 830 + 30 * k, 0.045), cow: () => tock(rate, 560, 0.09, 2.4),
    hat: () => metal(rate, k, { up: 1.05, ring: 0.026, hiss: 0.3, cut: 7200, seconds: 0.16 }),
    open: () => metal(rate, k, { up: 1.05, ring: 0.19, hiss: 0.3, cut: 6200, seconds: 0.8 }),
    crash: () => metal(rate, k, { ring: 0.8, hiss: 0.75, cut: 4200, seconds: 2.6, attack: 0.003 }),
  }) },
  // Two blows a whole floor waits for: the snare's room is cut off as it blooms.
  heavy: { room: { seconds: 1.3, size: 0.7, much: 0.5, gate: 0.3, dark: 0.2 }, dry: ["hat", "open", "ride", "kick"], make: (rate, k) => ({
    kick: () => kick(rate, k, { low: 52, sweep: 230, fall: 0.019, ring: 0.1, drive: 3, click: 1.5, beater: 3900 }),
    snare: () => over(snare(rate, k, { low: 204, ring: 0.13, wires: 1.15, wireRing: 0.12, bright: 1900, drive: 2.5, crack: 1.4, head: 0.7 }), clap(rate, k, { ring: 0.06, bright: 0.6 }), 0.45),
    clap: () => clap(rate, k),
    hat: () => metal(rate, k, { up: 1.2, ring: 0.03, hiss: 0.5, cut: 7600, seconds: 0.18 }),
    open: () => metal(rate, k, { up: 1.2, ring: 0.15, hiss: 0.5, cut: 6600, seconds: 0.6 }),
    ride: () => metal(rate, k, { up: 1.3, ring: 0.3, hiss: 0.3, cut: 6000, ping: 0.7, seconds: 1 }),
    crash: () => metal(rate, k, { ring: 0.95, hiss: 0.75, cut: 3200, seconds: 3, attack: 0.002 }),
    rim: () => tock(rate, 1500, 0.02, 2.4),
    tom: () => snare(rate, k, { low: 96, ring: 0.24, wires: 0.05, wireRing: 0.03, bright: 2000, drive: 2, crack: 0.5, head: 0.6, body: 100 }),
  }) },
  // A metal kit in a big room: a kick with a point on it, a snare that is all of 190 Hz.
  metal: { room: { seconds: 0.9, size: 0.8, much: 0.36, dark: 0.25 }, dry: ["kick"], make: (rate, k) => ({
    kick: () => kick(rate, k, { low: 53, sweep: 105, fall: 0.012, ring: 0.075, drive: 2.3, click: 2.3, beater: 4600 }),
    snare: () => snare(rate, k, { low: 188, ring: 0.17, wires: 0.85, wireRing: 0.13, bright: 2300, drive: 2.3, crack: 1.5, head: 0.95 }),
    ghost: () => snare(rate, k + 4, { low: 184, ring: 0.06, wires: 1, wireRing: 0.05, bright: 2800, drive: 1, crack: 0.4 }),
    hat: () => metal(rate, k, { up: 0.95, ring: 0.05, hiss: 0.5, cut: 6000, seconds: 0.3 }),
    open: () => metal(rate, k, { up: 0.95, ring: 0.28, hiss: 0.6, cut: 4600, seconds: 1.1 }),
    ride: () => metal(rate, k, { up: 1.05, ring: 0.5, hiss: 0.2, cut: 4800, ping: 1.6, seconds: 1.6 }),
    crash: () => metal(rate, k, { up: 0.86, ring: 0.95, hiss: 0.72, cut: 2700, seconds: 3.4, attack: 0.002 }),
    // (A plate turned up at its edge, and struck there: trash.)
    china: () => metal(rate, k, { up: 0.71, ring: 0.42, hiss: 0.6, cut: 2100, seconds: 1.7 }).map((x) => soft(x * 3.2) * 0.62),
    tom: () => snare(rate, k, { low: 116, ring: 0.26, wires: 0.04, wireRing: 0.03, bright: 2000, drive: 1.8, crack: 0.6, head: 0.6, body: 118 }),
    floor: () => snare(rate, k, { low: 76, ring: 0.34, wires: 0.04, wireRing: 0.03, bright: 1800, drive: 1.9, crack: 0.6, head: 0.5, body: 80 }),
  }) },
  // One drum that is the whole song: a kick put through too much of everything.
  gabber: { room: { seconds: 0.3, size: 0.4, much: 0.12 }, make: (rate, k) => ({
    kick: () => kick(rate, k, { low: 54, sweep: 260, fall: 0.034, ring: 0.17, drive: 7, click: 1 })
      .map((x, i) => soft(x * 1.6 + 0.25 * sine((i / rate) * 108)) * Math.exp(-i / rate / 0.24) * 0.9),
  }) },
};

const LOUD = { kick: 1, snare: 0.86, ghost: 0.7, clap: 0.8, snap: 0.6, rim: 0.5, perc: 0.42, cow: 0.4, hat: 0.4, open: 0.36, ride: 0.3, crash: 0.42, china: 0.5, tom: 0.75, floor: 0.85 };
/** How much louder a kit's strokes are than another's. */
const LIFT = { machine: { hat: 2, open: 1.8, clap: 1.2 }, heavy: { hat: 1.3, open: 1.3 }, metal: { hat: 1.1, open: 1.2, crash: 1.1 } };
const SIDE = { hat: 0.22, open: 0.26, ride: -0.34, crash: 0.42, china: -0.45, tom: 0.3, floor: -0.35, perc: -0.42, cow: 0.3, rim: 0.2, snap: -0.15 };

const kept = new Map();
/** What rings long is made once, and the rest three times over, so that no two strokes running are the same. */
const ONCE = new Set(["crash", "china", "ride", "open"]);
function sound(kit, hit, take, rate) {
  const of = KITS[kit];
  if (!of) throw new RangeError(`no kit "${kit}" (there are ${Object.keys(KITS).join(", ")})`);
  if (ONCE.has(hit)) take = 0;
  const key = `${kit}/${hit}/${take}/${rate}`;
  if (!kept.has(key)) {
    const all = of.make(rate, take + 1);
    if (!all[hit]) throw new RangeError(`the ${kit} kit has no "${hit}" (it has ${Object.keys(all).join(", ")})`);
    const dry = all[hit]();
    kept.set(key, of.dry?.includes(hit) ? { l: dry, r: dry } : placed(rate, dry, of.room));
  }
  return kept.get(key);
}

/** A recording being played: any speed, either way round, for so long. */
class Playing {
  constructor(l, r, { from, step, gain, left, right, frames, edge, crush = 1, slow = 1, grain = 2400 }) {
    Object.assign(this, { l, r, at: from, step, gl: gain * left, gr: gain * right, frames, edge, crush, slow, grain, i: 0, over: false });
  }
  run(L, R, from, to) {
    const { l, r, step, gl, gr, frames, edge, crush, slow, grain } = this;
    let { at, i } = this;
    const last = l.length - 2;
    for (let n = from; n < to; n++, i++) {
      if (i >= frames || at < 0 || at > last) { this.over = true; break; }
      const e = i < edge ? i / edge : frames - i < edge ? (frames - i) / edge : 1;
      if (slow !== 1) {
        // Slower at the same pitch: two grains that hand over to each other, and one hears it.
        const half = grain / 2;
        for (let g = 0; g < 2; g++) {
          const t = i + g * half, k = Math.floor(t / grain), x = t - k * grain;
          const p = this.at + (((k * grain - g * half) / slow) + x) * step;
          if (p < 0 || p > last) continue;
          const w = p | 0, part = p - w, a = 0.5 - 0.5 * sine(x / grain + 0.25);
          L[n] += (l[w] + (l[w + 1] - l[w]) * part) * gl * e * a; R[n] += (r[w] + (r[w + 1] - r[w]) * part) * gr * e * a;
        }
        continue;
      }
      if (crush > 1) { const k = Math.floor(at / crush) * crush; L[n] += l[k] * gl * e; R[n] += r[k] * gr * e; at += step; continue; }
      const k = at | 0, x = at - k;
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
  const ghosts = !!KITS[kit]?.make(rate, 1).ghost;
  let turn = 0;
  let open = null;
  return (e) => {
    // (A soft stroke on a snare is another sound, not the same one softer.)
    const heard = sound(kit, e.hit === "snare" && e.vel < 0.5 && ghosts ? "ghost" : e.hit, turn++ % TAKES, rate);
    if (open && (e.hit === "hat" || e.hit === "open")) { open.stop(rate); open = null; }
    const step = (e.rate ?? 1) * (0.99 + 0.02 * ((turn * 0.618) % 1));
    const pan = SIDE[e.hit] ?? 0;
    const p = new Playing(heard.l, heard.r, {
      from: e.rev ? heard.l.length - 2 : 0, step: e.rev ? -step : step,
      gain: e.vel ** 1.4 * LOUD[e.hit] * (LIFT[kit]?.[e.hit] ?? 1), left: Math.min(1, 1 - pan), right: Math.min(1, 1 + pan),
      frames: e.rev ? Math.min(e.n, heard.l.length) : Infinity, edge: e.rev ? 96 : 1,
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
    // (Wider than it was played: what the two sides do not share, once more.)
    const m = (y + z) * 0.4, d = (y - z) * 0.72;
    if (i >= len) { l[i - len] = m + d; r[i - len] = m - d; }
  }
  l[len] = l[0]; r[len] = r[0];
  return { l, r, perBeat };
}

/** Whoever plays strokes and tapes. */
export const drums = (kit = "break", strip = {}) => player(({ rate, bpm }) => {
  const stroke = strokes(kit, rate);
  const reels = new Map();
  let playing = [];
  const seen = { on: 0, at: 0 };
  return {
    seen, reels,
    /** Records every tape of a song before it begins. */
    ready(events) {
      for (const e of events) if (e.tape && !reels.has(e.tape)) reels.set(e.tape, record(e.tape, bpm, rate));
      const seen = new Set();
      for (const e of events) if (e.hit && !seen.has(`${e.hit}${e.vel < 0.5}`)) { seen.add(`${e.hit}${e.vel < 0.5}`); for (let k = 0; k < TAKES; k++) stroke({ hit: e.hit, vel: e.vel, n: 1 }); }
    },
    note(e) {
      if (!e.tape) { playing.push(stroke(e)); return; }
      const { l, r, perBeat } = reels.get(e.tape);
      const speed = e.rate * (perBeat ? (bpm * perBeat) / (60 * rate) : 1);
      const from = e.from * perBeat;
      const len = l.length - 2;
      const span = (e.n * speed) / (e.slow ?? 1);
      playing.push(new Playing(l, r, {
        from: clamp(e.rev ? from + span : from, 0, len), step: e.rev ? -speed : speed,
        gain: e.vel, left: 1, right: 1, frames: e.n, crush: e.crush, slow: e.slow, grain: Math.round((e.grain ?? 0.05) * rate), edge: Math.min(e.n >> 1, Math.round(0.0012 * rate)) || 1,
      }));
    },
    run(L, R, from, to) { playing = playing.filter((p) => p.run(L, R, from, to)); },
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

