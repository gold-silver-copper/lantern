// What sounds for as long as a key is down: pipes on one wind, a tonewheel organ
// before its turning speaker, and the free reeds of accordion and bandoneon.
//
// A pipe that has spoken repeats itself exactly (its air is locked to one note),
// so it is a few tables of its harmonics that are read round. All that is alive in
// it is how the harmonics come and go: each at its own time, on a wind that is
// never quite steady, with air rushing over the lip.

import { Noise, Svf, asks, chosen, clamp, db, hz, keep, on, player, sine, soft } from "./dsp.js";
import { Tap, along, block, own } from "./struck.js";

/** The foot or the arm that all keys share: it does what the last note asks, and nothing at once. */
class Limb {
  force = 0; rock = 0; e = { n: 1 }; at = 0;
  take(e) { this.e = e; this.at = 0; }
  /** `n` frames on, `s` seconds. */
  pass(n, s) {
    const { e: { how = {}, n: long } } = this, by = Math.min(1, s * 35);
    this.at += n;
    for (const name of ["force", "rock"]) this[name] += (asks(how[name], this.at / long) - this[name]) * by;
  }
  /** How strong that makes what is under it: half as much, to `most` doublings. */
  push(most = 0.35) { return 2 ** (this.force * (this.force > 0 ? most : 1)); }
}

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
 * breath, `sways` how much it follows the wind (its pitch), `lives` how unsteady
 * its upper harmonics are, `times` which harmonic of its key it stands for.
 */
class Pipe {
  constructor(rate, { f, loud, speaks, chiff = 0, level = 1, side = 0, sways = 0.4, lives = 1, scoops = 0, seed = 1, times = 1 }) {
    Object.assign(this, { rate, f, sways, lives, scoops, chiff });
    this.t = tables(rate, f, loud, times);
    this.l = level * Math.min(1, 1 - side); this.r = level * Math.min(1, 1 + side);
    // Where in its turn it is, how far each table has come, and what the wind makes of the upper two.
    this.p = own(seed, 9) * 0.5 + 0.5;
    this.a = new Float64Array(3); this.w = new Float64Array([1, 1, 1]);
    // (A great pipe takes longer, a tiny one no less than its valve.)
    this.up = speaks.map((n) => 1 - keep(Math.max(0.004, Math.min(0.12, n / f)), rate));
    this.down = [6, 4, 2.5].map((n) => 1 - keep(clamp(n / f, 0.006, 0.09), rate));
    this.noise = new Noise(seed + 3); this.slow = new Noise(seed + 91);
    this.lip = new Svf(rate, Math.min(9000, f * 2.6), 2.2);
    this.fades = keep(clamp(9 / f, 0.012, 0.045), rate);
    this.on = false;
  }
  /** Its key goes down for `n` frames; the wind is there after `wait`. */
  start(n, wait) { this.on = true; this.left = n; this.wait = wait; this.rough = 1; this.n = 0; }
  /** On a wind of `was` going to `now` (1 is what it is tuned on); `push`: how loud it is let be, and its upper harmonics by the square and the cube of that. */
  run(L, R, from, to, was, now, push) {
    const { t, a, w, up, down, l, r, rate } = this;
    let i = from;
    if (this.wait > 0) { const n = Math.min(this.wait, to - from); this.wait -= n; i += n; if (i >= to) return true; }
    const held = this.left > 0;
    this.left -= to - i;
    // (What is high in it hangs on little: it comes and goes with every breath.)
    for (let k = 1; k < 3; k++) w[k] += (this.slow.next() * this.lives * (k === 1 ? 0.12 : 0.4) + 1 - w[k]) * 0.09;
    const full = held ? now * push : 1, goal = held ? full : 0, by = held ? up : down;
    const [g0, g1, g2] = [goal, goal * w[1] * full, goal * w[2] * (full * full)], [k0, k1, k2] = by;
    const bent = 1 + this.sways * 0.5 * ((was + now) / 2 - 1) - this.scoops * Math.exp(-this.n / rate / 0.03);
    const step = (this.f * bent) / rate;
    let [a0, a1, a2] = a, { p, rough } = this;
    const { lip, noise, fades, chiff } = this;
    this.n += to - i;
    for (; i < to; i++) {
      p = on(p, step);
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
/** A stop's ranks: which, how many times the key's pitch, and how loud. And what is its own of its strip. */
const STOPS = {
  principal: { ranks: [["principal", 1, 1], ["principal", 2, 0.45]], trim: -3.8 },
  flute: { ranks: [["flute", 1, 1], ["flute", 2, 0.22]], trim: -4.9 },
  reed: { ranks: [["reed", 1, 1], ["principal", 2, 0.35]], trim: -2.9 },
  full: { ranks: [["principal", 1, 0.8], ["principal", 2, 0.7], ["principal", 3, 0.32], ["principal", 4, 0.5], ["principal", 6, 0.24], ["reed", 1, 0.55]], trim: -5.6 },
  pedal: { ranks: [["bass", 1, 1], ["principal", 2, 0.55], ["reed", 1, 0.35]], octave: 2, trim: -7.6 },
};
/** The highest pipe there is (Hz): a rank that would go over it falls back an octave. */
const TOP = 6500;

/** The ranks of a key as they are voiced: no two pipes are alike, a cent off, a decibel, a harmonic more. */
const voiced = (ranks, m) => ranks.map(([name, times, draw], k) => {
  const rank = RANKS[name], id = m * 16 + k;
  let f = hz(m) * times;
  while (f > TOP) f /= 2;
  const high = 69 + 12 * Math.log2(f / 440);
  return { rank, id, k, f, draw, times: f / hz(m), level: rank.level * draw * db(0.8 * own(id, 4)), loud: (h) => db(rank.of(h, high) + (h > 1 ? 2.5 * own(id, h + 20) : 0)) };
});
/** How strong a key is, its ranks heard together. */
function strong(all) {
  const by = new Map();
  for (const { times, level, loud, f } of all) {
    for (let h = 1; h < 25 && h * f < 12000; h++) {
      const at = Math.round(h * times * 12);
      by.set(at, (by.get(at) ?? 0) + level * loud(h));
    }
  }
  return Math.sqrt([...by.values()].reduce((s, a) => s + a * a, 0));
}

/** What an organist can be asked for: not of the full organ, for with so many ranks over the note the shutters only make it louder. */
const PIPES = { force: "the shutters of the box his pipes stand in: shut, soft and dull, to wide open" };
/**
 * One manual of a pipe organ with a stop drawn: `principal`, `flute`, `reed`,
 * `full`, `pedal`. Its keys know nothing of force.
 */
export const organ = (stop = "principal", { chiff = 1, ...strip } = {}) => {
  const kind = chosen(STOPS, stop, "stop"), { ranks } = kind;
  return player(({ rate }) => {
    // The pipes of each key once it has been played, and those that sound.
    const keys = new Map(), live = [], foot = new Limb();
    const gust = new Noise(stop.length * 7 + 1), air = new Svf(rate, 700, 0.6), hiss = new Noise(5);
    let [wind, slow, sag, breath] = [1, 0, 0, 0];
    const usual = [48, 53, 58, 63, 68, 73].reduce((s, m) => s + strong(voiced(ranks, m)) / 6, 0);
    const pipes = (m) => {
      const made = voiced(ranks, m), even = usual / strong(made);
      return made.map(({ rank, id, k, f, draw, times, level, loud }) => {
        const pipe = new Pipe(rate, {
          ...rank, f: f * 2 ** ((0.9 * own(id, 1) + (k ? 0.8 * own(id, 2) : 0)) / 1200), loud, chiff: rank.chiff * chiff * (1 + 0.3 * own(id, 3)),
          level: level * even, side: (Math.round(m) & 1 ? 0.35 : -0.35) + 0.2 * own(k, 5), seed: id + 1, times,
        });
        pipe.draws = Math.min(1.5, (130 / f) ** 0.5) * draw;
        return pipe;
      });
    };
    return {
      note(e) {
        foot.take(e);
        if (!keys.has(e.midi)) keys.set(e.midi, pipes(e.midi));
        keys.get(e.midi).forEach((p, k) => {
          const wait = Math.round((0.002 + 0.002 * (own(e.midi, k) + 1)) * rate);
          // (Where two ranks of a key share a harmonic they set out together, or one key would be hollow and the next full.)
          if (!p.on) { live.push(p); p.p = 1 - (((wait * p.f) / rate) % 1); }
          p.start(e.n, wait);
        });
      },
      run(L, R, from, to) {
        const s = (to - from) / rate;
        let draws = 0;
        foot.pass(to - from, s);
        for (const p of live) if (p.left > 0) draws += p.draws;
        // The wind: what the pipes draw pulls it down before the bellows answer, and it is never still.
        sag += (draws * 0.004 - sag) * Math.min(1, s / 0.05);
        slow += (gust.next() - slow) * Math.min(1, s * 14);
        const now = 1 - (sag - draws * 0.003) + slow * 0.03, push = foot.push();
        let kept = 0;
        for (const p of live) if (p.run(L, R, from, to, wind, now, push)) live[kept++] = p;
        live.length = kept;
        wind = now;
        const goal = kept ? 0.0016 : 0;
        for (let i = from; i < to; i++) { breath += (goal - breath) * 0.0004; const y = air.run(hiss.next()) * breath; L[i] += y; R[i] += y; }
      },
    };
  }, { octave: 4, level: -6, room: -6, ...kind, ...strip }, stop === "full" ? undefined : PIPES);
};

// ---- Tonewheels ----

/** A drawbar's half steps from the key: 16', 5 1/3', 8', 4', 2 2/3', 2', 1 3/5', 1 1/3', 1'. */
const AWAY = [-12, 7, 0, 12, 19, 24, 28, 31, 36];
/** The gears of a B-3, C to B: every wheel is a little off, always the same. */
const GEARS = [85 / 104, 71 / 82, 67 / 73, 105 / 108, 69 / 67, 84 / 77, 74 / 64, 98 / 80, 96 / 74, 88 / 64, 67 / 46, 108 / 70];
/** The wheel (from 0, a C at 32.7 Hz) of a note, folded into the ones there are, and its pitch. (Between two wheels there is nothing.) */
function wheel(midi) {
  let n = Math.round(midi) - 24;
  while (n < 12) n += 12;
  while (n > 90) n -= 12;
  return n < 84 ? 40 * 2 ** Math.floor(n / 12) * GEARS[n % 12] : 20 * 192 * GEARS[n - 84 + 5];
}

/** A horn or a drum that turns before two microphones: further and nearer, louder and duller. */
class Rotor {
  constructor(rate, how) {
    Object.assign(this, how);
    this.rate = rate; this.line = new Float32Array(1024); this.at = 0; this.turn = 0.3; this.speed = this.slow;
    this.ears = [-0.45, 0.45].map((side) => ({ side, now: this.from(side), dull: 0 }));
  }
  turns(seconds) { this.turn = (this.turn + this.way * this.speed * seconds + 16) % 1; }
  /** What a microphone so far to the side has of it: how late (samples), how loud, how bright. */
  from(side) {
    const [x, y] = [this.reach * sine(this.turn + 0.25), this.reach * sine(this.turn)], far = Math.hypot(side - x, 0.7 - y);
    const faces = 0.5 + (0.5 * ((side - x) * x + (0.7 - y) * y)) / far / this.reach;
    return [(far / 343) * this.rate, (0.83 / far) * (this.behind + (1 - this.behind) * faces), 0.3 + 0.7 * faces];
  }
  run(x, L, R, from, to, spin) {
    const n = to - from, s = n / this.rate, goal = this.slow + (this.fast - this.slow) * spin, { line, at } = this;
    this.speed += (goal - this.speed) * Math.min(1, s / (goal > this.speed ? this.up : this.down));
    this.turns(s);
    for (let i = 0; i < n; i++) line[(at + i) & 1023] = x[i];
    for (const ear of this.ears) {
      const out = ear.side > 0 ? R : L, next = this.from(ear.side), [dd, dg, dl] = next.map((v, k) => (v - ear.now[k]) / n);
      let [[d, g, bright], dull] = [ear.now, ear.dull];
      for (let i = 0; i < n; i++) {
        d += dd; g += dg; bright += dl;
        const w = d | 0, a = line[(at + i - w) & 1023], b = line[(at + i - w - 1) & 1023], y = a + (b - a) * (d - w);
        dull += (y - dull) * 0.18;
        out[from + i] += (dull + (y - dull) * bright) * g;
      }
      ear.now = [d, g, bright]; ear.dull = dull;
    }
    this.at = (at + n) & 1023;
  }
}

/** What who plays one can be asked for. */
const WHEELS = {
  force: "the pedal before its valve: louder is rougher, and brighter, for it moves the bass less",
  bright: "the drawbars over the key's own pitch, pushed in or pulled out as he strikes",
  rock: "the switch of its speaker: fast over a half, slow under it",
};
/**
 * A tonewheel organ. `bars` are its nine drawbars (0 to 8), `spin` how fast its
 * speaker turns (0 slow, 1 fast), `ping` its
 * percussion, `drive` how hard its valve is pushed, `click` how loud its contacts are.
 */
export const tonewheels = ({ bars = "888000000", spin = 0, ping = 0.6, drive = 0.4, click = 1, ...strip } = {}) => {
  if (!/^[0-8]{9}$/.test(bars)) throw new RangeError(`drawbars "${bars}" (nine digits, 0 to 8)`);
  const drawn = [...bars].map(Number), loud = drawn.filter((x) => x > 5).length;
  /** How loud drawbar `k` is, its upper ones moved by `x`. (Its eight steps are 3 dB each.) */
  const draws = (k, x) => { const at = clamp(drawn[k] + (k > 2 ? 5 * x : 0), 0, 8); return at && db(-3 * (8 - at)); };
  return player(({ rate }) => {
    const keys = [], foot = new Limb(), [mix, low, high] = [block(), block(), block()];
    const [cross, cross2, voice] = [new Svf(rate, 800, 0.707), new Svf(rate, 800, 0.707), new Svf(rate, 5600, 0.8)], hum = new Noise(9);
    const horn = new Rotor(rate, { reach: 0.19, slow: 0.8, fast: 6.8, up: 0.45, down: 0.6, way: 1, behind: 0.5 });
    const drum = new Rotor(rate, { reach: 0.12, slow: 0.67, fast: 5.7, up: 1.9, down: 1.6, way: -1, behind: 0.8 });
    const lows = 1 - keep(0.00064, rate), through = 1 - keep(0.00009 / Math.max(0.05, click), rate), fall = keep(0.9 / 6.9, rate);
    /** A wheel turns whether it is heard or not: where it is as a contact closes on it. */
    const turning = (midi, frame) => { const f = wheel(midi); return { f: f / rate, p: ((frame * f) / rate) % 1, a: 0 }; };
    // What its valve lets through of nothing; whether the percussion's condenser is full, as it is when no key is down.
    let [dc, full, bass] = [0, true, 0];
    return {
      // (A temperament it leaves alone, as the real one would; a quarter tone it does not have, and says so.)
      ready(events) { for (const { midi } of events) if (Math.abs(midi - Math.round(midi)) > 0.3) throw new RangeError(`tonewheels have a wheel for each key and none between two: not for ${midi}`); },
      note(e) {
        // (A key's nine contacts close one after another: that is its click.)
        const slow = 0.0015 + 0.005 * (1 - e.vel), pulled = asks(e.how?.bright, 0);
        const contacts = AWAY.map((away, k) => ({
          ...turning(e.midi + away, e.f), loud: draws(k, pulled), at: Math.round(((k * slow) / 9 + (slow / 9) * (own(e.midi, k) + 1) * 0.5) * rate), off: Math.round(own(e.midi, k + 9) * 0.001 * rate + 0.001 * rate),
          fades: 1,
        }));
        // (The percussion is one contact more, on a condenser that runs empty.)
        contacts.push({ ...turning(e.midi + 19, e.f), loud: full ? ping * 0.8 : 0, at: 0, off: 0, fades: fall });
        keys.push({ contacts: contacts.filter((c) => c.loud), left: e.n, n: 0 });
        full = false; foot.take(e);
      },
      run(L, R, from, to) {
        const n = to - from;
        mix.fill(0);
        if (!keys.some((key) => key.left > 0)) full = true;
        let kept = 0;
        for (const key of keys) {
          let sounds = key.left > 0;
          for (const c of key.contacts) {
            let { p, a, loud } = c;
            for (let i = 0; i < n; i++) {
              const at = key.n + i, closed = at >= c.at && at < key.n + key.left + c.off;
              a += ((closed ? loud : 0) - a) * through; loud *= c.fades;
              p = on(p, c.f);
              mix[i] += a * sine(p);
            }
            c.p = p; c.a = a; c.loud = loud;
            if (a > 1e-5) sounds = true;
          }
          key.n += n; key.left -= n;
          if (sounds) keys[kept++] = key;
        }
        keys.length = kept;
        const was = foot.push(1.7);
        foot.pass(n, n / rate);
        const more = foot.push(1.7) - was, push = 0.35 + 1.6 * drive, even = 0.62 / push ** 0.6, hiss = kept ? 0.0006 : 0;
        for (let i = 0; i < n; i++) {
          // The valve leans one way: what is loud turns warm before it turns rough.
          const open = was + (more * i) / n;
          bass += (mix[i] - bass) * lows;
          let y = (mix[i] * open + bass * (Math.sqrt(Math.sqrt(open)) - open)) * 0.3 * push + hum.next() * hiss;
          y = (soft(y + 0.18) - soft(0.18)) * even;
          dc += (y - dc) * 0.003; y -= dc;
          cross.run(y); low[i] = cross2.run(cross.low);
          high[i] = voice.run(y - low[i]);
        }
        const fast = spin + foot.rock > 0.5 ? 1 : 0;
        horn.run(high, L, R, from, to, fast);
        drum.run(low, L, R, from, to, fast);
      },
    };
  }, { octave: 4, level: -6, trim: -5.5 - 0.45 * Math.max(0, loud - 3), room: -16, ...strip }, WHEELS);
};

// ---- Free reeds ----

/** A free reed: steel through a slot that the air is cut off by, twice a swing, in a wooden box. */
const freely = (slope, boxes) => (h, f) => {
  let x = -slope * Math.log2(h) - 5 * Math.max(0, Math.log2((h * f) / 3500)) ** 1.5;
  for (const [at, wide, by] of boxes) x += by * Math.exp(-((Math.log2((h * f) / at) / wide) ** 2));
  return x;
};
const BOXES = {
  // Its `reeds`: times the note, cents flat of it, cents apart, how loud. Two a little apart and one an octave under them; its box is hollow round 900 Hz.
  accordion: { of: freely(5, [[600, 0.5, 4], [1900, 0.4, 5], [3200, 0.3, 3]]), reeds: [[1, 2.5, 0, 1], [1, 2.5, 9, 0.6], [0.5, 0, 0, 0.45]], speaks: [5, 4, 6], level: 0.12, trim: 0.5 },
  // Two an octave apart that never beat, long square boxes: its nose is forward.
  bandoneon: { of: freely(3.6, [[1100, 0.4, 5], [2600, 0.45, 4], [450, 0.4, -3]]), reeds: [[1, 0, 0, 1], [2, 0, 0.5, 0.5]], speaks: [4, 3, 5], level: 0.13, trim: -0.3 },
};
/** What the arm at the bellows can be asked for. */
const BELLOWS = {
  force: "how hard it leans on them: louder and brighter",
  rock: "how far it shakes them to and fro: at each turn there is nearly no air",
};
/** The bellows: a hand that leans in, swells a little, and is never even. */
const reeds = (box) => (strip) => player(({ rate }) => {
  const keys = [], arm = new Limb(), strays = new Noise(3), tap = new Tap(8, 1, 0.997), wood = new Svf(rate, 1300, 1.5), seen = { pitch: 0 };
  let [lean, sway, t] = [1, 0, 0];
  return {
    seen,
    note(e) {
      arm.take(e);
      const force = 0.35 + 0.65 * e.vel;
      const all = box.reeds.map(([times, flat, apart, loud], k) => {
        const f = hz(e.midi) * times, id = e.midi * 8 + k;
        const pipe = new Pipe(rate, {
          f: f * 2 ** ((apart * (0.8 + 0.2 * own(e.midi, 1)) + 1.2 * own(id, 2) - flat) / 1200),
          // (Leant on, a reed swings wider and is cut off more sharply.)
          loud: (h) => db(box.of(h, f) - (1 - force) * 5 * Math.log2(h) + 1.5 * own(id, h + 20)), speaks: box.speaks, chiff: 0.02,
          level: box.level * loud * force, side: clamp((e.midi - 62) / 40, -0.5, 0.5), sways: -0.12, scoops: 0.004, lives: 0.35, seed: id + (e.f % 97),
        });
        pipe.start(e.n, Math.round((0.001 + 0.004 * (1 - e.vel)) * rate * (1 + k * 0.4)));
        return pipe;
      });
      keys.push({ all, n: 0, len: e.n });
      if (keys.length > 14) for (const pipe of keys.at(-15).all) pipe.left = 0;
      tap.hit(0.02 + 0.03 * e.vel); seen.pitch = e.midi;
    },
    run(L, R, from, to) {
      const s = (to - from) / rate;
      arm.pass(to - from, s); t += s; sway += (strays.next() - sway) * Math.min(1, s * 9);
      const now = 1 + sway * 0.12 + 0.03 * sine(t * 0.7);
      // (Half a shake is most of one: the arm turns or it does not.)
      const rock = Math.max(0, arm.rock), push = arm.push() * (1 + rock * (2 - rock) * (0.6 * sine(t * 6.5) - 0.25));
      let kept = 0;
      for (const key of keys) {
        let any = false;
        // (A held note is leant into, and eased before it ends.)
        const way = key.n / key.len, swell = 0.86 + 0.2 * Math.sin(Math.PI * Math.min(1, way)) ** 0.7;
        for (const p of key.all) if (p.run(L, R, from, to, lean * swell, now * swell, push)) any = true;
        key.n += to - from;
        if (any) keys[kept++] = key; else tap.hit(0.012);
      }
      keys.length = kept; lean = now;
      for (let i = from; i < to; i++) { wood.run(tap.next()); L[i] += wood.band; R[i] += wood.band; }
    },
  };
}, { octave: 4, level: -6, room: -15, trim: box.trim, ...strip }, BELLOWS);
/** An accordion, its two middle reeds apart so that they beat. */
export const accordion = reeds(BOXES.accordion);
export const bandoneon = reeds(BOXES.bandoneon);
