// What sounds for as long as a key is down: pipes on one wind, a tonewheel organ
// before its turning speaker, and the free reeds of accordion and bandoneon.
//
// A pipe that has spoken repeats itself exactly (its air is locked to one note),
// so it is a few tables of its harmonics that are read round. All that is alive in
// it is how the harmonics come and go: each at its own time, on a wind that is
// never quite steady, with air rushing over the lip.

import { Noise, Svf, clamp, hz, keep, player, sine, soft } from "./dsp.js";
import { along, own } from "./struck.js";

const SIZE = 1024;
/** Three tables side by side: the note, its next three harmonics, and what is over them. */
function tables(rate, f, loud, times) {
  const t = new Float32Array((SIZE + 1) * 3), top = Math.min(48, Math.floor(Math.min(15000, rate * 0.45) / f));
  for (let h = 1; h <= Math.max(1, top); h++) {
    const a = loud(h), b = h === 1 ? 0 : h < 5 ? 1 : 2, turn = own(h * times, 71) * 0.5 + 0.5;
    if (a > 1e-5) for (let i = 0; i <= SIZE; i++) t[i * 3 + b] += a * sine((i * h) / SIZE + turn);
  }
  return t;
}

/**
 * A pipe or a reed. `loud(h)` is how strong its harmonics are, `speaks` the
 * periods each of its three tables takes to come, `chiff` its first rough
 * breath, `sways` how much it follows the wind (its pitch),
 * `lives` how unsteady its upper harmonics are.
 */
class Pipe {
  constructor(rate, { f, loud, speaks, chiff = 0, level = 1, side = 0, sways = 0.4, lives = 1, scoops = 0, seed = 1, times = 0 }) {
    Object.assign(this, { rate, f, level, sways, lives, scoops, chiff });
    this.t = tables(rate, f, loud, times || 1); this.times = times;
    this.l = level * Math.min(1, 1 - side); this.r = level * Math.min(1, 1 + side);
    this.p = own(seed, 9) * 0.5 + 0.5;
    this.a = new Float64Array(3); this.w = new Float64Array([1, 1, 1]);
    // (A great pipe takes longer, a tiny one no less than its valve.)
    this.up = speaks.map((n) => 1 - keep(Math.max(0.004, Math.min(0.12, n / f)), rate));
    this.down = [6, 4, 2.5].map((n) => 1 - keep(clamp(n / f, 0.006, 0.09), rate));
    this.noise = new Noise(seed + 3); this.slow = new Noise(seed + 91);
    this.lip = new Svf(rate); this.lip.set(Math.min(9000, f * 2.6), 2.2);
    this.rough = 0; this.fades = keep(clamp(9 / f, 0.012, 0.045), rate);
    this.on = false; this.wait = 0; this.left = 0; this.n = 0;
  }
  start(n, wait) {
    // (Where two ranks of a key share a harmonic they set out together, or one key would be hollow and the next full.)
    if (!this.on && this.times) this.p = 1 - (((wait * this.f) / this.rate) % 1);
    this.on = true; this.left = n; this.wait = wait; this.rough = 1; this.n = 0;
  }
  /** On a wind of `was` going to `now` (1 is what it is tuned on). */
  run(L, R, from, to, was, now) {
    const { t, a, w, up, down, l, r, rate } = this;
    let i = from;
    if (this.wait > 0) { const n = Math.min(this.wait, to - from); this.wait -= n; i += n; if (i >= to) return true; }
    const held = this.left > 0;
    this.left -= to - i;
    // (What is high in it hangs on little: it comes and goes with every breath.)
    for (let k = 1; k < 3; k++) w[k] += (this.slow.next() * this.lives * (k === 1 ? 0.12 : 0.4) + 1 - w[k]) * 0.09;
    const goal = held ? now : 0, by = held ? up : down;
    const [g0, g1, g2] = [goal, goal * w[1] * (held ? now : 1), goal * w[2] * (held ? now * now : 1)], [k0, k1, k2] = by;
    const bent = 1 + this.sways * 0.5 * ((was + now) / 2 - 1) - this.scoops * Math.exp(-this.n / rate / 0.03);
    const step = (this.f * bent) / rate;
    let [a0, a1, a2] = a, { p, rough } = this;
    const { lip, noise, fades, chiff } = this;
    this.n += to - i;
    for (; i < to; i++) {
      p += step; if (p >= 1) p -= 1;
      const x = p * SIZE, j = x | 0, e = x - j, q = j * 3;
      a0 += (g0 - a0) * k0; a1 += (g1 - a1) * k1; a2 += (g2 - a2) * k2;
      let y = a0 * (t[q] + (t[q + 3] - t[q]) * e) + a1 * (t[q + 1] + (t[q + 4] - t[q + 1]) * e) + a2 * (t[q + 2] + (t[q + 5] - t[q + 2]) * e);
      if (rough > 0.004) { lip.run(noise.next()); rough *= fades; y += lip.band * chiff * rough; }
      L[i] += y * l; R[i] += y * r;
    }
    a[0] = a0; a[1] = a1; a[2] = a2; this.p = p; this.rough = rough;
    return (this.on = held || a0 > 3e-5 || a1 > 3e-5);
  }
}

const dB = (x) => 10 ** (x / 20);
/** How strong harmonic `h` of a pipe is (dB), by what it is and its note. */
const RANKS = {
  // A stopped pipe: the odd ones, the higher the fewer (read from an organ's stopped flute).
  flute: { of: (h, m) => (h & 1 ? 0 : -33) - along([[36, 1.4], [60, 2.6], [84, 9]], m) * Math.log2(h) ** 3, speaks: [9, 5, 3], chiff: 0.55, level: 0.34 },
  // An open one of middling width (an estimate: no recording of one alone was to be had).
  principal: { of: (h, m) => -6 * Math.log2(h) - along([[36, 1.2], [60, 2], [84, 3.4]], m) * Math.log2(h) ** 2, speaks: [13, 6, 4], chiff: 0.3, level: 0.26 },
  // A tongue beating on brass: rich up to where its cone stops helping it.
  reed: { of: (h, m) => -3.5 * Math.log2(h) - 8 * Math.max(0, Math.log2((h * hz(m)) / 1500)) + 2.5 * Math.exp(-(((h * hz(m) - 900) / 500) ** 2)), speaks: [4, 4, 7], chiff: 0.05, level: 0.15, sways: 0.05, scoops: 0.012 },
  bass: { of: (h, m) => (h & 1 ? 0 : -20) - 2.2 * Math.log2(h) ** 2, speaks: [5, 3, 2], chiff: 0.4, level: 0.5 },
};
/** A stop's ranks: which, how many octaves up (a third of one is a fifth and so on), and how loud. */
const STOPS = {
  principal: [["principal", 1, 1], ["principal", 2, 0.45]],
  flute: [["flute", 1, 1], ["flute", 2, 0.22]],
  reed: [["reed", 1, 1], ["principal", 2, 0.35]],
  full: [["principal", 1, 0.8], ["principal", 2, 0.7], ["principal", 3, 0.32], ["principal", 4, 0.5], ["principal", 6, 0.24], ["reed", 1, 0.55]],
  pedal: [["bass", 1, 1], ["principal", 2, 0.55], ["reed", 1, 0.35]],
};
/** The highest pipe there is (Hz): a rank that would go over it falls back an octave. */
const TOP = 6500;

/**
 * One manual of a pipe organ with a stop drawn: `principal`, `flute`, `reed`,
 * `full`, `pedal`. Its keys know nothing of force. `tremulant` (0 to 1) rocks the wind.
 */
export const organ = (stop = "principal", { tremulant = 0, chiff = 1, own: built = {}, ...strip } = {}) => player(({ rate }) => {
  const ranks = STOPS[stop];
  if (!ranks) throw new RangeError(`no stop "${stop}" (there are ${Object.keys(STOPS).join(", ")})`);
  const make = { ...RANKS, ...built.ranks }, keys = new Map(), live = [];
  const gust = new Noise(stop.length * 7 + 1), air = new Svf(rate), hiss = new Noise(5);
  air.set(700, 0.6);
  let [wind, slow, sag, t, breath] = [1, 0, 0, 0, 0];
  /** The ranks of a key as they are voiced: no two pipes are alike, a cent off, a decibel, a harmonic more. */
  const voiced = (m) => (built.stops ?? ranks).map(([name, times, loud], k) => {
    const rank = make[name], id = m * 16 + k;
    let f = hz(m) * times;
    while (f > TOP) f /= 2;
    const high = 69 + 12 * Math.log2(f / 440);
    return { rank, id, k, f, draw: loud, times: f / hz(m), level: rank.level * loud * dB(0.8 * own(id, 4)), loud: (h) => dB(rank.of(h, high) + (h > 1 ? 2.5 * own(id, h + 20) : 0)) };
  });
  /** How strong a key is, its ranks heard together. */
  const strong = (all) => {
    const by = new Map();
    for (const { times, level, loud, f } of all) for (let h = 1; h < 25 && h * f < 12000; h++) { const at = Math.round(h * times * 12); by.set(at, (by.get(at) ?? 0) + level * loud(h)); }
    let sum = 0;
    for (const a of by.values()) sum += a * a;
    return Math.sqrt(sum);
  };
  const usual = [48, 53, 58, 63, 68, 73].reduce((s, m) => s + strong(voiced(m)) / 6, 0);
  const pipes = (m) => {
    let all = keys.get(m);
    if (all) return all;
    const made = voiced(m), even = usual / strong(made);
    all = made.map(({ rank, id, k, f, draw, times, level, loud }) => {
      const pipe = new Pipe(rate, {
        ...rank, f: f * 2 ** ((0.9 * own(id, 1) + (k ? 0.8 * own(id, 2) : 0)) / 1200), loud, chiff: rank.chiff * chiff * (1 + 0.3 * own(id, 3)),
        level: level * even, side: (Math.round(m) & 1 ? 0.35 : -0.35) + 0.2 * own(k, 5), seed: id + 1, times,
      });
      pipe.draws = Math.min(1.5, (130 / f) ** 0.5) * draw;
      return pipe;
    });
    keys.set(m, all);
    return all;
  };
  return {
    note(e) {
      pipes(e.midi).forEach((p, k) => { if (!p.on) live.push(p); p.start(e.n, Math.round((0.002 + 0.002 * (own(e.midi, k) + 1)) * rate)); });
    },
    run(L, R, from, to) {
      const n = to - from, s = n / rate;
      let draws = 0;
      for (const p of live) if (p.left > 0) draws += p.draws;
      // The wind: what the pipes draw pulls it down before the bellows answer, and it is never still.
      sag += (draws * 0.004 - sag) * Math.min(1, s / 0.05);
      slow += (gust.next() - slow) * Math.min(1, s * 14);
      t += s;
      const now = 1 - (sag - draws * 0.003) + slow * 0.03 + tremulant * 0.09 * sine(t * 5.6);
      let kept = 0;
      for (const p of live) if (p.run(L, R, from, to, wind, now)) live[kept++] = p;
      live.length = kept;
      wind = now;
      const goal = kept ? 0.0016 : 0;
      if (kept || breath > 1e-6) for (let i = from; i < to; i++) { breath += (goal - breath) * 0.0004; const y = air.run(hiss.next()) * breath; L[i] += y; R[i] += y; }
    },
  };
}, { octave: stop === "pedal" ? 2 : 4, level: -6, trim: { principal: -3.8, flute: -4.9, reed: -2.9, full: -5.6, pedal: -7.6 }[stop], room: -6, ...strip });

// ---- Tonewheels ----

/** A drawbar's half steps from the key: 16', 5 1/3', 8', 4', 2 2/3', 2', 1 3/5', 1 1/3', 1'. */
const AWAY = [-12, 7, 0, 12, 19, 24, 28, 31, 36];
/** The gears of a B-3, C to B: every wheel is a little off, always the same. */
const GEARS = [85 / 104, 71 / 82, 67 / 73, 105 / 108, 69 / 67, 84 / 77, 74 / 64, 98 / 80, 96 / 74, 88 / 64, 67 / 46, 108 / 70];
/** The wheel (from 0, a C at 32.7 Hz) of a note, folded into the ones there are, and its pitch. */
function wheel(midi) {
  let n = Math.round(midi) - 24;
  while (n < 12) n += 12;
  while (n > 90) n -= 12;
  return n < 84 ? 40 * 2 ** Math.floor(n / 12) * GEARS[n % 12] : 20 * 192 * GEARS[n - 84 + 5];
}

/** A horn or a drum that turns before two microphones: further and nearer, louder and duller. */
class Rotor {
  constructor(rate, { reach, slow, fast, up, down, way, behind }) {
    Object.assign(this, { rate, reach, slow, fast, up, down, way, behind });
    this.line = new Float32Array(1024); this.at = 0; this.turn = 0.3; this.speed = slow;
    this.d = new Float64Array(2); this.g = new Float64Array(2); this.o = new Float64Array(2); this.dull = new Float64Array(2); this.by = new Float64Array(6);
    this.look(0, 1);
  }
  look(s, n) {
    this.turn = (this.turn + this.way * this.speed * s + 16) % 1;
    const [x, y] = [this.reach * sine(this.turn + 0.25), this.reach * sine(this.turn)];
    for (let k = 0; k < 2; k++) {
      const [mx, my] = [k ? 0.45 : -0.45, 0.7], far = Math.hypot(mx - x, my - y);
      const faces = 0.5 + (0.5 * ((mx - x) * x + (my - y) * y)) / far / this.reach;
      const d = (far / 343) * this.rate, g = (0.83 / far) * (this.behind + (1 - this.behind) * faces), o = 0.3 + 0.7 * faces;
      if (!s) { this.d[k] = d; this.g[k] = g; this.o[k] = o; }
      this.by[k] = (d - this.d[k]) / n; this.by[k + 2] = (g - this.g[k]) / n; this.by[k + 4] = (o - this.o[k]) / n;
    }
  }
  run(x, L, R, from, to, spin) {
    const n = to - from, s = n / this.rate, goal = this.slow + (this.fast - this.slow) * spin;
    this.speed += (goal - this.speed) * Math.min(1, s / (goal > this.speed ? this.up : this.down));
    this.look(s, n);
    const { line, d, g, o, dull, by } = this;
    for (let i = 0; i < n; i++) {
      line[this.at] = x[i];
      for (let k = 0; k < 2; k++) {
        const back = (d[k] += by[k]), w = back | 0, e = back - w;
        const a = line[(this.at - w) & 1023], b = line[(this.at - w - 1) & 1023], y = a + (b - a) * e;
        dull[k] += (y - dull[k]) * 0.18;
        g[k] += by[k + 2]; o[k] += by[k + 4];
        const z = (dull[k] + (y - dull[k]) * o[k]) * g[k];
        if (k) R[from + i] += z; else L[from + i] += z;
      }
      this.at = (this.at + 1) & 1023;
    }
  }
}

/**
 * A tonewheel organ. `bars` are its nine drawbars (0 to 8), `spin` how fast its
 * speaker turns (0 slow, 1 fast; nothing: fast where the music is hot), `ping` its
 * percussion, `drive` how hard its valve is pushed, `click` how loud its contacts are.
 */
export const tonewheels = ({ bars = "888000000", spin = null, ping = 0.6, drive = 0.4, click = 1, ...strip } = {}) => player(({ rate }) => {
  const drawn = [...String(bars)].map((c) => (c === "0" ? 0 : dB(-3 * (8 - Number(c)))));
  if (drawn.length !== 9 || drawn.some((x) => !Number.isFinite(x) || x > 1)) throw new RangeError(`drawbars "${bars}" (nine digits, 0 to 8)`);
  const keys = [], mix = new Float64Array(4096), low = new Float64Array(4096), high = new Float64Array(4096);
  const [cross, cross2, voice] = [new Svf(rate), new Svf(rate), new Svf(rate)], hum = new Noise(9);
  cross.set(800, 0.707); cross2.set(800, 0.707); voice.set(5600, 0.8);
  const horn = new Rotor(rate, { reach: 0.19, slow: 0.8, fast: 6.8, up: 0.45, down: 0.6, way: 1, behind: 0.5 });
  const drum = new Rotor(rate, { reach: 0.12, slow: 0.67, fast: 5.7, up: 1.9, down: 1.6, way: -1, behind: 0.8 });
  const through = 1 - keep(0.00009 / Math.max(0.05, click), rate), fall = keep(0.9 / 6.9, rate);
  let [now, hot, quiet, dc, full] = [0, 0, 1e9, 0, true];
  return {
    note(e) {
      // (A key's nine contacts close one after another onto wheels that turn already: that is its click.)
      const slow = 0.0015 + 0.005 * (1 - e.vel), held = keys.some((k) => k.left > 0 && e.f > k.f);
      const contacts = [];
      AWAY.forEach((away, k) => {
        if (!drawn[k]) return;
        const f = wheel(e.midi + away), at = (k * slow) / 9 + (slow / 9) * (own(e.midi, k) + 1) * 0.5;
        contacts.push({ f: f / rate, p: ((e.f * f) / rate) % 1, a: 0, loud: drawn[k], at: Math.round(at * rate), off: Math.round(own(e.midi, k + 9) * 0.001 * rate + 0.001 * rate) });
      });
      const f = wheel(e.midi + 19);
      keys.push({ contacts, f: e.f, left: e.n, n: 0, ping: held || !full ? 0 : ping * 0.8, pf: f / rate, pp: ((e.f * f) / rate) % 1, pa: 0 });
      full = false; hot = e.heat ?? 0.5; quiet = 0;
    },
    run(L, R, from, to) {
      const n = to - from;
      if (!keys.length && quiet > rate * 0.3) { now += n; horn.look(n / rate, 1); drum.look(n / rate, 1); return; }
      quiet += n; now += n;
      mix.fill(0, 0, n);
      let [kept, down] = [0, 0];
      for (const key of keys) {
        let sounds = key.left > 0;
        if (sounds) down++;
        for (const c of key.contacts) {
          let { p, a } = c;
          for (let i = 0; i < n; i++) {
            const at = key.n + i, on = at >= c.at && at < key.n + key.left + c.off;
            a += ((on ? c.loud : 0) - a) * through;
            p += c.f; if (p >= 1) p -= 1;
            mix[i] += a * sine(p);
          }
          c.p = p; c.a = a;
          if (a > 1e-5) sounds = true;
        }
        if (key.ping > 1e-4) for (let i = 0; i < n; i++) { key.pp += key.pf; if (key.pp >= 1) key.pp -= 1; key.pa += (key.ping - key.pa) * through; key.ping *= key.left > i ? fall : 0.99; mix[i] += key.pa * sine(key.pp); }
        key.n += n; key.left -= n;
        if (sounds) { keys[kept++] = key; quiet = 0; }
      }
      keys.length = kept;
      if (!down) full = true;
      const push = 0.35 + 1.6 * drive, even = 0.62 / push ** 0.6;
      for (let i = 0; i < n; i++) {
        // The valve leans one way: what is loud turns warm before it turns rough.
        let y = mix[i] * 0.3 * push + hum.next() * 0.0006;
        y = (soft(y + 0.18) - soft(0.18)) * even;
        dc += (y - dc) * 0.003; y -= dc;
        cross.run(y); cross2.run(cross.low); low[i] = cross2.low;
        high[i] = voice.run(y - cross2.low);
      }
      const fast = spin ?? (hot > 0.65 ? 1 : 0);
      horn.run(high, L, R, from, to, fast);
      drum.run(low, L, R, from, to, fast);
    },
  };
}, { octave: 4, level: -6, trim: -5.5 - 0.45 * Math.max(0, [...String(bars)].filter((c) => c > "5").length - 3), room: -16, ...strip });

// ---- Free reeds ----

/** A free reed: steel through a slot that the air is cut off by, twice a swing, in a wooden box. */
const freely = (slope, boxes) => (h, f) => {
  let x = -slope * Math.log2(h) - 5 * Math.max(0, Math.log2((h * f) / 3500)) ** 1.5;
  for (const [at, wide, by] of boxes) x += by * Math.exp(-((Math.log2((h * f) / at) / wide) ** 2));
  return x;
};
const BOXES = {
  // Two reeds a little apart and one an octave under them; its box is hollow round 900 Hz.
  accordion: { of: freely(5, [[600, 0.5, 4], [1900, 0.4, 5], [3200, 0.3, 3]]), reeds: [[1, 0, 1], [1, 9, 0.6], [0.5, 0, 0.45]], speaks: [5, 4, 6], level: 0.12 },
  // Two an octave apart that never beat, long square boxes: its nose is forward.
  bandoneon: { of: freely(3.6, [[1100, 0.4, 5], [2600, 0.45, 4], [450, 0.4, -3]]), reeds: [[1, 0, 1], [2, 0.5, 0.5]], speaks: [4, 3, 5], level: 0.13 },
};
/** The bellows: a hand that leans in, swells a little, and is never even. */
const reeds = (kind, { shake = 0, ...strip } = {}) => player(({ rate }) => {
  const box = BOXES[kind], keys = [], arm = new Noise(3), wood = new Noise(8), knock = new Svf(rate);
  knock.set(1300, 1.5);
  let [lean, sway, t, tap] = [1, 0, 0, 0];
  const seen = { pitch: 0, on: 0 };
  return {
    seen,
    note(e) {
      const force = 0.35 + 0.65 * e.vel;
      const all = box.reeds.map(([times, cents, loud], k) => {
        const f = hz(e.midi) * times, id = e.midi * 8 + k;
        const pipe = new Pipe(rate, {
          f: f * 2 ** ((cents * (0.8 + 0.2 * own(e.midi, 1)) + 1.2 * own(id, 2) - (k < 2 && kind === "accordion" ? 2.5 : 0)) / 1200),
          // (Leant on, a reed swings wider and is cut off more sharply.)
          loud: (h) => dB(box.of(h, f) - (1 - force) * 5 * Math.log2(h) + 1.5 * own(id, h + 20)), speaks: box.speaks, chiff: 0.02,
          level: box.level * loud * force, side: clamp((e.midi - 62) / 40, -0.5, 0.5), sways: -0.12, scoops: 0.004, lives: 0.35, seed: id + (e.f % 97),
        });
        pipe.start(e.n, Math.round((0.001 + 0.004 * (1 - e.vel)) * rate * (1 + k * 0.4)));
        return pipe;
      });
      keys.push({ all, n: 0, len: e.n, bend: e.bend ?? 0 });
      if (keys.length > 14) keys.shift();
      tap = Math.max(tap, 0.02 + 0.03 * e.vel); seen.pitch = e.midi; seen.on = 1;
    },
    run(L, R, from, to) {
      const s = (to - from) / rate;
      t += s; sway += (arm.next() - sway) * Math.min(1, s * 9);
      const now = 1 + sway * 0.12 + 0.03 * sine(t * 0.7) + shake * 0.35 * sine(t * 6.5);
      let kept = 0;
      for (const key of keys) {
        let any = false;
        // (A held note is leant into, and eased before it ends.)
        const way = key.n / key.len, swell = 0.86 + 0.2 * Math.sin(Math.PI * Math.min(1, way)) ** 0.7;
        for (const p of key.all) if (p.run(L, R, from, to, lean * swell, now * swell)) any = true;
        key.n += to - from;
        if (any) keys[kept++] = key; else tap = Math.max(tap, 0.012);
      }
      keys.length = kept; lean = now; seen.on = kept ? 1 : seen.on * 0.9;
      if (tap > 1e-5) for (let i = from; i < to; i++) { knock.run(wood.next() * tap); tap *= 0.997; L[i] += knock.band; R[i] += knock.band; }
    },
  };
}, { octave: 4, level: -6, trim: kind === "accordion" ? 0.5 : -0.3, room: -15, ...strip });
/** An accordion, its two middle reeds apart so that they beat; `shake` works the bellows to and fro. */
export const accordion = (strip) => reeds("accordion", strip);
export const bandoneon = (strip) => reeds("bandoneon", strip);
