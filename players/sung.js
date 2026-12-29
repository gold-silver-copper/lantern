// Whoever sings: folds that give a pulse a period, and a mouth that is never still.

import { Biquad, Noise, Svf, TAU, clamp, hz, keep, player, sine, soft } from "./dsp.js";

// ---- The folds ----

/** How the folds shut (Fant's Rd, 1995): 0.4 pressed and bright, 1 as one speaks, 2.7 all breath. */
export const SHAPES = [0.4, 0.6, 0.8, 1.05, 1.4, 1.8, 2.25, 2.7];
const LONG = 2048;
/** The most partials a table has: half an octave between one and the next. */
const PARTIALS = [4, 6, 8, 11, 16, 23, 32, 45, 64, 90, 128, 181, 256];

/** One period of the air's flow, differentiated (Fant, Liljencrants and Lin 1985), its sharpest point at -1. */
function pulse(rd, n) {
  const ra = (4.8 * rd - 1) / 100, rk = (22.4 + 11.8 * rd) / 100, rg = rk / (4 * ((0.11 * rd) / (0.5 + 1.2 * rk) - ra));
  const top = 1 / (2 * rg), shut = top * (1 + rk), rest = 1 - shut, w = Math.PI / top;
  let e = 1 / ra;
  for (let i = 0; i < 60; i++) e = (1 - Math.exp(-e * rest)) / ra;
  const back = ((1 - Math.exp(-e * rest)) / e - rest * Math.exp(-e * rest)) / (e * ra);
  const [s, c] = [Math.sin(w * shut), Math.cos(w * shut)];
  // (As much air stops as began: that says how fast the flow grows.)
  let [low, high] = [-60, 200];
  for (let i = 0; i < 80; i++) {
    const a = (low + high) / 2;
    if (-(a * s - w * c + w * Math.exp(-a * shut)) / (s * (a * a + w * w)) > back) low = a; else high = a;
  }
  return Float64Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return t < shut ? (-Math.exp(low * (t - shut)) * Math.sin(w * t)) / s : -(Math.exp(-e * (t - shut)) - Math.exp(-e * rest)) / (e * ra);
  });
}

let made = null;
/** The pulse of each shape with ever more partials, so that none lies over half the rate. */
export function pulses() {
  if (made) return made;
  const [cos, sin] = [Math.cos, Math.sin].map((g) => Float64Array.from({ length: LONG }, (_, i) => g((TAU * i) / LONG)));
  made = SHAPES.map((rd) => {
    const x = pulse(rd, LONG), sum = new Float64Array(LONG), tables = [];
    let k = 1;
    for (const most of PARTIALS) {
      for (; k <= most; k++) {
        let [a, b] = [0, 0];
        for (let i = 0; i < LONG; i++) { const j = (i * k) & (LONG - 1); a += x[i] * cos[j]; b += x[i] * sin[j]; }
        a *= 2 / LONG; b *= 2 / LONG;
        for (let i = 0; i < LONG; i++) { const j = (i * k) & (LONG - 1); sum[i] += a * cos[j] + b * sin[j]; }
      }
      const t = new Float32Array(LONG + 1);
      t.set(sum); t[LONG] = t[0];
      tables.push(t);
    }
    return tables;
  });
  return made;
}
/** Which table a pitch may have. */
export function tableFor(f, rate) {
  let k = 0;
  while (k + 1 < PARTIALS.length && PARTIALS[k + 1] * f < rate * 0.46) k++;
  return k;
}

// ---- What is said ----

const VOWELS = { a: "a", ah: "a", aa: "a", e: "e", eh: "e", i: "i", ee: "i", o: "o", oh: "o", u: "u", oo: "u", uh: "x", ay: "ei", ey: "ei", ai: "ai", ow: "au", au: "au", oy: "oi" };
const SOUNDS = { sh: "S", ch: "tS", th: "T", ng: "N", b: "b", c: "k", d: "d", f: "f", g: "g", h: "h", j: "dS", k: "k", l: "l", m: "m", n: "n", p: "p", r: "r", s: "s", t: "t", v: "v", w: "w", y: "j", z: "z" };
/** Words not said as they are written. */
const WORDS = { hey: "h ei", yo: "j ou", go: "g ou", no: "n ou", rewind: "r i w ai nd", what: "w x t", drop: "d r a p", come: "k x m", fire: "f ai x", bass: "b ei s", one: "w x n", you: "j u", me: "m i", the: "T x" };
const OPEN = /[aeioux]/;

/** A word as `{ on, vowels, off }`, one for each syllable; nothing if it cannot be said. */
export function says(word) {
  let said = WORDS[word]?.replaceAll(" ", "");
  if (!said) {
    said = "";
    for (let i = 0; i < word.length;) {
      const two = word.slice(i, i + 2), one = word[i];
      const s = VOWELS[two] ?? SOUNDS[two] ?? VOWELS[one] ?? SOUNDS[one];
      if (!s) return null;
      i += two in VOWELS || two in SOUNDS ? two.length : 1;
      said += s;
    }
  }
  const all = [...said.matchAll(/([^aeioux]*)([aeioux]+)/g)].map(([, on, vowels]) => ({ on: [...on], vowels: [...vowels], off: [] }));
  if (!all.length) return null;
  all.at(-1).off = [...said.slice(said.search(/[^aeioux]*$/))].filter((c) => !OPEN.test(c));
  return all;
}

// ---- The mouth ----

/**
 * Where a mouth rings on each vowel (Hz), a man's and a woman's: first from
 * Peterson and Barney (1952) and Sundberg (1987), then fitted to long notes of
 * twenty singers (VocalSet). A strong man draws the third to the fifth together:
 * the singer's formant.
 */
export const MOUTHS = {
  man: {
    a: [649, 983, 2700, 2990, 3280], e: [462, 1780, 2620, 2940, 3340], i: [254, 1850, 2660, 3190, 3360], o: [439, 887, 2710, 2930, 3240], u: [294, 874, 2600, 2680, 3490], x: [509, 1290, 2650, 2940, 3340],
    wide: [162, 66.9, 61.2, 93.6, 69.2], top: 3150, air: 1.73, folds: [2.07, 1.55], collar: [2650, 1.3, 9, 18], swell: [0.328, 0.197, 0.12], rise: [0.0575, 0.002], hiss: 0.03, slope: 0.42,
  },
  woman: {
    a: [727, 1310, 3170, 3740, 4310], e: [502, 2230, 3020, 3770, 4280], i: [327, 2100, 2910, 3770, 4410], o: [477, 1100, 3120, 3720, 3880], u: [304, 1000, 2980, 3620, 4240], x: [574, 1550, 3020, 3710, 4230],
    wide: [137, 241, 83, 90, 238], top: 3580, air: 1.57, folds: [2.06, 1.36], collar: [3410, 0.89, 6.79, 11.7], swell: [0.459, 0.247, 0.12], rise: [0.008, 0.0309], hiss: 0.03, slope: 0.42,
  },
};

/**
 * Consonants: where the mouth goes (0: where the vowel has it), how much voice,
 * breath and hiss there is, where it hisses, how long it is (s). `shut` ones let
 * go with a burst.
 */
const CONSONANTS = {
  m: { to: [250, 1000, 2200], voice: 0.45, nose: 1, long: 0.075 }, n: { to: [260, 1650, 2600], voice: 0.45, nose: 1, long: 0.065 }, N: { to: [270, 2000, 2500], voice: 0.45, nose: 1, long: 0.08 },
  l: { to: [340, 1150, 2700], voice: 0.6, long: 0.06 }, r: { to: [360, 1150, 1650], voice: 0.55, long: 0.07 }, w: { to: [300, 650, 2250], voice: 0.55, long: 0.07 }, j: { to: [280, 2200, 3000], voice: 0.6, long: 0.07 },
  v: { to: [280, 1100, 2300], voice: 0.4, hiss: 0.05, at: 5500, q: 0.5, long: 0.06 }, z: { to: [280, 1700, 2600], voice: 0.35, hiss: 0.22, at: 6800, q: 1.6, long: 0.075 },
  f: { to: [320, 1100, 2300], hiss: 0.09, at: 6000, q: 0.5, long: 0.08 }, s: { to: [320, 1700, 2600], hiss: 0.42, at: 7200, q: 1.8, long: 0.095 }, S: { to: [320, 1900, 2500], hiss: 0.45, at: 3300, q: 1.4, long: 0.095 }, T: { to: [320, 1400, 2600], hiss: 0.07, at: 6500, q: 0.6, long: 0.06 },
  h: { to: [0, 0, 0], breath: 1, long: 0.055 },
  b: { to: [260, 850, 2250], voice: 0.12, shut: 0.35, at: 900, q: 0.7, long: 0.05 }, d: { to: [260, 1700, 2700], voice: 0.12, shut: 0.45, at: 3900, q: 1, long: 0.045 }, g: { to: [260, 2050, 2350], voice: 0.12, shut: 0.45, at: 1900, q: 2, long: 0.05 },
  p: { to: [300, 850, 2250], shut: 0.6, at: 900, q: 0.6, puff: 0.045, long: 0.07 }, t: { to: [300, 1750, 2700], shut: 0.8, at: 4300, q: 1, puff: 0.04, long: 0.06 }, k: { to: [300, 2000, 2350], shut: 0.8, at: 1950, q: 2, puff: 0.05, long: 0.065 },
};
const RINGS = 5;
/** Frames between two looks at where everything is going. */
const LOOK = 32;

/** What is his own: 0 to 1, the same whenever it is asked. */
const own = (id, which) => { const x = Math.sin(id * 127.1 + which * 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * One who sings, one note at a time: a pulse from the folds, through a mouth
 * that rings at five places one after another. `how` is who he is and how he
 * sings; two of different `id` are different people.
 */
export class Singer {
  constructor(rate, { id = 1, kind = "woman", size = 1, effort = [0.12, 1], tail = 1, vibrato = 1, scoop = 1, breath = 1, growl = 0, fry = 0, rough = 1, whisper = 0, catches = 1, glide = 1, loose = 0, late = 0, tune = 1, saw = null, spread = 1, old = 0, ring = 1, overtone = 0, drive = 0, life = null, rasp = 0 } = {}) {
    this.rate = rate; this.mouth = MOUTHS[kind]; this.tables = saw ?? pulses();
    // (Measured: men's pulses are the less even.)
    rough *= kind === "man" ? 1.7 : 0.7;
    Object.assign(this, { id, effort, growl, fry, rough, whisper, tune, late: Math.round(late * rate), ring, overtone, drive, machine: !!saw, breath, life, rasp, tail });
    this.air0 = whisper; this.crack = 0; this.scrape = 0; this.spent = 0; this.live = 1; this.rasped = 0;
    // Nobody's mouth is another's: each of its rings a little off, and all of them by its length.
    this.shift = Float64Array.from({ length: RINGS }, (_, k) => (1 + 0.06 * spread * (own(id, 10 + k) - 0.5)) / (size * (1 + 0.06 * spread * (own(id, 1) - 0.5))));
    this.off = (loose * 2 * (own(id, 2) - 0.5)) / 100;
    this.vib = { rate: 4.9 + 0.7 * own(id, 3) - 0.8 * old, deep: (kind === "man" ? 0.72 : 1.05) * (0.85 + 0.3 * own(id, 4)) * vibrato, waits: 0.16 + 0.2 * own(id, 5), uneven: 0.05 + 0.06 * own(id, 6) + 0.15 * old };
    this.habit = { scoop: scoop * (0.3 + 0.8 * own(id, 7)), rises: 0.035 + 0.04 * own(id, 8), moves: (30 + 12 * own(id, 9)) / glide, checks: 0.7 + 0.3 * own(id, 20), catches: (0.028 + 0.02 * own(id, 21)) * catches, unrest: (0.03 + 0.03 * own(id, 22)) * rough * (1 + 3 * old) };
    this.noise = new Noise(id * 97 + 5); this.luck = new Noise(id * 31 + 11);
    this.f = new Float64Array(RINGS); this.to = new Float64Array(RINGS); this.aim = new Float64Array(RINGS);
    this.w = new Float64Array(RINGS); this.g = new Float64Array(RINGS); this.b = new Float64Array(RINGS); this.c = new Float64Array(RINGS);
    this.y1 = new Float64Array(RINGS); this.y2 = new Float64Array(RINGS);
    this.hiss = new Svf(rate); this.over = 1 - Math.exp((-TAU * this.mouth.top) / size / rate); this.h1 = this.h2 = 0; this.nasal = new Biquad(rate, "peak", 900, 1.6, 0); this.collar = new Biquad(rate, "peak", 3000, 1.4, 0);
    this.plan = []; this.sang = 0; this.busy = false; this.on = false;
    this.phase = 0; this.hz = this.goal = 220; this.going = 0; this.under = 0; this.turn = own(id, 23); this.deep = 0; this.drift = [own(id, 24), own(id, 25)];
    this.press = this.caught = this.voice = this.air = this.nose = this.fizz = this.burst = this.unrest = this.wander = 0;
    this.pulse = this.stray = 1; this.odd = 0; this.even = this.evenTo = 1; this.t = 0; this.n = 0; this.left = 0; this.look = 0; this.shape = 1; this.level = 0; this.dull = 0; this.push = 1;
    this.voiceTo = this.airTo = this.noseTo = this.fizzTo = 0; this.quick = 0.03; this.step = 0; this.peak = this.pick = 0; this.open = 0.6;
  }

  /** Where the mouth has to be for a sound: into `aim`. */
  shapes(to, vowel) {
    const { mouth, shift, aim } = this;
    const base = mouth[vowel];
    for (let k = 0; k < RINGS; k++) aim[k] = (to && k < 3 && to[k] ? to[k] : base[k]) * shift[k];
  }

  /**
   * Sings: `said` is what `says` gives, `then` what is said next if it follows
   * at once (its consonant is made before its beat, as singers do).
   */
  sing({ f = 0, midi, vel = 0.75, n, bend = 0, slide = false }, said, { then = null, tied = false, begun = false, heat = 0.7, whisper = false } = {}) {
    this.whisper = whisper ? 1 : this.air0; this.crack = this.spent = 0; this.live = 1; this.rasped = this.rasp;
    const { rate } = this;
    const sounds = this.busy;
    // (Its own chance, from when and how high it is, and where his slow drifts are by then: the same wherever one began to listen.)
    this.sang = (f * 31 + Math.round(midi * 8)) % 9973; this.luck = new Noise(this.sang * 97 + this.id * 31 + 11);
    for (let j = 0; j < 2; j++) this.drift[j] = (own(this.id, 24 + j) + (this.slow(j) * f) / rate) % 1;
    const today = (k) => 2 * own(this.id * 17 + this.sang, k) - 1;
    this.goal = hz(midi + this.off); this.n = n; this.left = n; this.t = 0; this.bend = bend; this.on = true; this.busy = true;
    this.force = clamp(this.effort[0] + (this.effort[1] - this.effort[0]) * (vel * (1 + 0.05 * today(1))), 0, 1.15);
    this.depth = this.vib.deep * (1 + 0.15 * today(2)); this.waits = this.vib.waits * (1 + 0.3 * today(3)) * rate; this.heat = heat;
    if (!tied) {
      this.turn = (1 + today(6)) / 2;
      if (!sounds) { this.hz = this.goal; this.going = 0; this.phase = (1 + today(9)) / 2; this.press = this.caught = 0; this.wait = Math.round(this.late * (1 + 0.4 * today(4))); this.deep = 0; }
      else { this.wait = 0; this.caught *= 0.25; this.press *= 0.6; if (Math.abs(this.hz / this.goal - 1) < 0.02 || this.machine) this.hz = this.goal; this.deep *= 0.3; }
      this.under = this.habit.scoop * (1 + 0.6 * today(5)) * (sounds ? 0.3 : 1) * (1.2 - 0.6 * vel);
    } else { this.wait = 0; this.deep *= 0.6; }
    this.plans(said, then, tied && slide, sounds, begun);
    if (!sounds) { this.strength = this.force; this.gain = this.life ? 0.5 : 1; for (let k = 0; k < RINGS; k++) { this.f[k] = this.to[k] = this.aim[k]; this.y1[k] = this.y2[k] = 0; } this.even = this.evenTo; this.look = 0; }
  }

  /** How often in a second each of his two drifts goes round. */
  slow(j) { return 0.19 + 0.17 * j + 0.05 * own(this.id, 26 + j); }

  /** What the mouth does and when: `[seconds, sound, vowel]` in a row. */
  plans(said, then, held, sounds, begun) {
    const { plan } = this;
    const all = this.n / this.rate;
    plan.length = 0; this.next = 0;
    if (!held) {
      const share = all / said.length;
      said.forEach(({ on, vowels, off }, i) => {
        let at = i * share;
        // (What was begun before the beat only lets go here; and what shuts out of silence is not heard until it opens.)
        on.forEach((c, k) => {
          const x = CONSONANTS[c], first = i === 0 && k === 0;
          if (i === 0 && begun) { if (x.shut) { plan.push([at, "!" + c, vowels[0]]); at += x.puff ?? 0.008; } return; }
          const long = first && !sounds && x.shut ? (x.voice ? 0.02 : 0.004) : Math.min(x.long, share * 0.3);
          plan.push([at, c, vowels[0]]); at += long;
          if (x.shut) { plan.push([at, "!" + c, vowels[0]]); at += x.puff ?? 0.008; }
        });
        vowels.forEach((v, k) => plan.push([k ? at + (Math.min(share - (at - i * share), 0.9) * (0.32 + 0.4 * k)) / (vowels.length - 1) : at, v, v]));
        const end = (i + 1) * share;
        let long = off.reduce((s, c) => s + Math.min(CONSONANTS[c].long, share * 0.22), 0);
        for (const c of off) { plan.push([Math.max(at, end - long), c, vowels.at(-1)]); long -= Math.min(CONSONANTS[c].long, share * 0.22); if (CONSONANTS[c].shut && i === said.length - 1) plan.push([end - 0.003, "!" + c, vowels.at(-1)]); }
      });
    }
    if (then?.[0].on.length) {
      let long = then[0].on.reduce((s, c) => s + CONSONANTS[c].long, 0);
      const fit = Math.min(1, (all * 0.35) / long);
      for (const c of then[0].on) { plan.push([all - long * fit, c, then[0].vowels[0]]); long -= CONSONANTS[c].long; }
    }
    plan.sort((a, b) => a[0] - b[0]);
    if (plan.length && plan[0][0] <= 0) this.does(plan[this.next++]);
  }

  does([, sound, vowel]) {
    const burst = sound[0] === "!", c = CONSONANTS[burst ? sound[1] : sound];
    if (!c || burst) {
      // A vowel, or what comes when a shut mouth opens.
      this.shapes(null, vowel);
      this.voiceTo = burst && c.puff ? 0 : 1; this.airTo = burst && c.puff ? 0.7 : 0; this.noseTo = 0; this.fizzTo = 0;
      if (burst) { this.burst = c.shut; this.hiss.set(c.at, c.q); }
      this.quick = burst ? 0.012 : sound === vowel && this.t > 0.12 * this.rate ? 0.045 : 0.022;
    } else {
      this.shapes(c.to, vowel);
      this.voiceTo = c.voice ?? 0; this.airTo = c.breath ?? 0; this.noseTo = c.nose ?? 0; this.fizzTo = c.hiss ?? 0; this.quick = 0.014;
      if (c.at) this.hiss.set(c.at, c.q);
    }
    this.evenTo = this.evens(vowel);
  }

  /** What makes a vowel as loud as another on this pitch: singers even them, though not wholly. */
  evens(vowel) {
    const { mouth, shift } = this, base = mouth[vowel];
    let all = 0;
    for (let k = 1; k <= 16; k++) {
      const f = k * this.goal;
      if (f > 5000) break;
      let p = k ** -2.2;
      for (let j = 0; j < 5; j++) {
        const at = j === 0 ? Math.max(base[0] * shift[0], this.tune * this.goal * 0.98) : base[j] * shift[j], x = (f / at) ** 2;
        p /= (1 - x) ** 2 + (x * mouth.wide[j] ** 2) / at ** 2;
      }
      all += p;
    }
    return 2.2 / all ** mouth.slope;
  }

  looks() {
    const { rate, f, to, aim, w, g, b, c, mouth, vib, habit } = this;
    const s = LOOK / rate, now = this.t / rate, singing = this.left > 0 && this.wait <= 0;
    while (this.next < this.plan.length && now >= this.plan[this.next][0] && this.left > 0) this.does(this.plan[this.next++]);
    this.strength += (this.force - this.strength) * (1 - Math.exp(-s / 0.07));
    const e = this.strength, luck = this.luck;
    // The breath comes up, and the folds catch in it; a strong one is there sooner. Then it still grows a while.
    const swell = mouth.swell[0] + (1 - mouth.swell[0]) * (1 - Math.exp(-now / (mouth.swell[1] - mouth.swell[2] * Math.min(1, e))));
    this.press += ((singing ? swell : 0) - this.press) * (1 - Math.exp(-s / (singing ? mouth.rise[0] + mouth.rise[1] * Math.max(0, 1 - e) : 0.055 * this.tail)));
    this.caught += ((singing ? 1 : 0) - this.caught) * (1 - Math.exp(-s / (singing ? habit.catches * (1.5 - 0.9 * Math.min(1, e)) : 0.05 * this.tail)));
    const to_ = 1 - Math.exp(-s / 0.009);
    this.voice += (this.voiceTo - this.voice) * to_; this.air += (this.airTo - this.air) * to_; this.nose += (this.noseTo - this.nose) * to_; this.fizz += ((singing ? this.fizzTo : 0) - this.fizz) * to_;
    this.even += (this.evenTo - this.even) * (1 - Math.exp(-s / 0.03));
    // The pitch goes from note to note as a weight on a spring; under it lie a drift, an unrest, and once the note is held, the vibrato.
    const m = habit.moves, k = (m / habit.checks) ** 2;
    this.going += (k * (this.goal - this.hz) - 2 * m * this.going) * s; this.hz += this.going * s;
    this.under *= Math.exp(-s / habit.rises);
    this.unrest += (luck.next() - this.unrest) * 0.09; this.wander += (luck.next() - this.wander) * 0.006;
    for (let j = 0; j < 2; j++) { this.drift[j] += this.slow(j) * s; if (this.drift[j] > 1) this.drift[j] -= 1; }
    if (this.t > this.waits) this.deep += (this.depth * (1 + 3 * this.wander) - this.deep) * (1 - Math.exp(-s / 0.22));
    this.turn += vib.rate * (1 + vib.uneven * 4 * this.unrest) * s; if (this.turn > 1) this.turn -= 1;
    const sway = sine(this.turn);
    let semis = this.deep * sway - this.under + habit.unrest * 3 * this.unrest + habit.unrest * 1.2 * (sine(this.drift[0]) + sine(this.drift[1]));
    if (this.bend) semis += this.bend * clamp((this.t / this.n - 0.3) / 0.6, 0, 1);
    if (this.life) semis += this.lives(s);
    // (A breath that gives out lets the pitch sag.)
    if (!singing) semis -= 0.5 * (1 - this.caught);
    this.f0 = this.hz * 2 ** (semis / 12) * this.push;
    this.step = this.f0 / rate;
    // The mouth: it sets off gently and arrives gently. Sung high, it opens until it rings no lower than the note (Sundberg 1975; Joliveau 2004).
    const goes = 1 - Math.exp(-s / this.quick);
    for (let j = 0; j < RINGS; j++) { to[j] += (aim[j] - to[j]) * goes; f[j] += (to[j] - f[j]) * goes; }
    const tuned = this.tune * this.f0 * 0.98, lift = Math.max(0, tuned - f[0]);
    const strong = clamp(e * this.press * this.live, 0, 1.15);
    // (Who sings overtones brings the second and the third ring together on one partial, and presses hard; Bergevin and others 2020.)
    if (this.overtone) { const want = this.tenor(f[1] * (1.05 + 0.3 * sine(this.drift[0]))); this.pick = this.pick ? this.pick + (want - this.pick) * 0.03 : want; }
    for (let j = 0; j < RINGS; j++) {
      let at = f[j], wide = mouth.wide[j] * (1 + 0.5 * (1 - this.caught) + (j ? 0 : 1.2 * this.nose));
      if (j === 0) { at = this.overtone ? 620 : Math.max(at, tuned); wide *= 1 + lift / 700; }
      else if (j === 1) { at = Math.max(at + lift * 0.3, f[0] + lift + 180); if (this.overtone) { at = this.pick; wide = 100; } }
      else if (j === 2 && this.overtone) { at = this.pick; wide = 100; }
      at = Math.min(at * (1 + 0.03 * sine(this.drift[j & 1] + j * 0.21)), rate * 0.42);
      const r = Math.exp((-Math.PI * wide) / rate);
      c[j] = -r * r; b[j] = 2 * r * Math.cos((TAU * at) / rate); g[j] = 1 - b[j] - c[j];
    }
    // (Over the folds is a narrow collar that rings by itself, the more the harder one sings: by that a voice carries.)
    const [at, q_, soft_, hard] = mouth.collar;
    this.collar.set(at * this.shift[3], q_, this.ring * (soft_ + (hard - soft_) * strong));
    if (this.nose > 0.01) this.nasal.set(900, 1.6, -16 * this.nose);
    // Pressed harder, the folds shut faster and stay shut longer; before they catch and as they let go they only flutter.
    const rd = clamp(this.press1(strong) - (this.overtone ? 0.6 : 0) + 1.6 * (1 - this.caught) + 0.5 * this.air, 0.4, 2.7);
    let q = 0; while (q < SHAPES.length - 2 && rd > SHAPES[q + 1]) q++;
    this.low = q; this.part = clamp((rd - SHAPES[q]) / (SHAPES[q + 1] - SHAPES[q]), 0, 1);
    this.open = 0.35 + 0.18 * rd;
    this.table = tableFor(this.f0, rate);
    this.loudTo = this.press * this.caught * this.even * (0.04 + 0.96 * Math.min(1, e) ** 2.2) * (1 + 0.05 * sway * Math.min(1, this.deep));
  }
  /**
   * A long scream: it swells, cracks into another register for a moment, and
   * runs out: rougher, more breath, lower. Gives semitones off the note.
   */
  lives(s) {
    const { life, luck } = this, x = this.t / this.n, sec = this.t / this.rate;
    // (A short one is all there at once.)
    const held = 0.5 * clamp(this.n / this.rate / 2, 0, 1);
    this.live = (1 - held + held * Math.min(1, x / 0.35)) * (1 + 0.5 * this.wander) * (1 - 0.45 * this.spent);
    this.spent = clamp((x - 0.62) / 0.38, 0, 1) ** 1.4 * clamp(sec / 1.2, 0, 1);
    this.rasped = this.rasp * (0.55 + 0.45 * Math.min(1, x / 0.3) + 0.6 * this.spent + 1.5 * this.wander);
    if (this.crack > 0) this.crack -= s;
    else if (sec > 0.35 && luck.next() * 0.5 + 0.5 < s * life.cracks * (0.5 + 1.6 * this.spent + x)) { this.crack = 0.04 + 0.09 * (luck.next() + 1); this.jump = luck.next() > -0.2 ? life.up : -12; }
    let y = 0;
    for (let k = 1; k < life.way.length; k++) { const [a, from] = life.way[k - 1], [b, to] = life.way[k]; if (x >= a) { const t = clamp((x - a) / (b - a), 0, 1); y = from + (to - from) * t * t * (3 - 2 * t); } }
    return y + (this.crack > 0 ? this.jump : 0) + 2.2 * this.wander - 1.5 * this.spent;
  }
  press1(strong) { return this.mouth.folds[0] - this.mouth.folds[1] * strong; }
  /** The partial an overtone singer picks out. */
  tenor(at) { return Math.round(clamp(at / this.f0, 6, 12)) * this.f0; }

  /** A period begins: each a little its own; in a growl the false folds shut over every other one. */
  begins() {
    const { noise, fry } = this, growl = this.growl * (1 + 0.3 * this.spent), rough = this.rough * (1 + 2 * this.spent);
    this.odd ^= 1;
    const deep = Math.min(0.97, growl) * (0.75 + 0.25 * noise.next());
    this.pulse = Math.max(0.02, (this.odd ? 1 - deep : 1) * (1 + (0.035 * rough + 0.2 * growl + 0.45 * fry) * noise.next()) * (1 + 0.35 * growl));
    // (Jitter: about half a hundredth of a period, much more where the folds are rough.)
    this.stray = 1 + (0.004 * rough + 0.02 * growl + 0.22 * fry) * noise.next();
  }

  /** Adds itself to `out`; says whether it still sounds. */
  run(out, from, to) {
    if (!this.busy) return false;
    const { noise, hiss, nasal, collar, g, b, c, y1, y2, whisper, tables, drive, machine, mouth } = this;
    let i = from;
    while (i < to) {
      if (this.look === 0) { this.looks(); this.look = LOOK; }
      const end = Math.min(to, i + this.look), did = end - i;
      const one = tables[this.low][this.table], two = tables[this.low + 1][this.table], part = this.part, open = this.open;
      const airy = (mouth.hiss * this.breath * (1.6 - this.strength) + 0.1 * this.air + 0.035 * this.spent + 0.02 * (1 - this.caught)) * (1 - whisper) + 0.12 * whisper;
      // (It hisses less the less it is pressed, as the voice does; a whisper is all there is of it.)
      const breath = airy * this.press * (0.1 + 0.9 * Math.min(1, this.strength) ** (2.2 - 1.2 * whisper)), voiced = (1 - whisper), fizz = this.fizz * this.press * (0.2 + 0.5 * this.strength);
      const rasp = clamp(this.rasped, 0, 0.9), rate2 = 78 / this.rate, evenly = this.even, nose = this.nose > 0.01, steady = 1 / (0.004 * this.rate), let_ = 1 / (0.003 * this.rate), loudTo = this.loudTo;
      let { phase, level, burst, dull, peak, h1, h2, pulse, gain } = this;
      const { life, live } = this;
      const { over, step } = this;
      let stray = this.stray;
      const voiceTo = this.voice;
      let a1 = y1[0], a2 = y2[0], b1 = y1[1], b2 = y2[1], c1 = y1[2], c2 = y2[2], d1 = y1[3], d2 = y2[3], e1 = y1[4], e2 = y2[4];
      const g0 = g[0], g1 = g[1], g2 = g[2], g3 = g[3], g4 = g[4], p0 = b[0], p1 = b[1], p2 = b[2], p3 = b[3], p4 = b[4], q0 = c[0], q1 = c[1], q2 = c[2], q3 = c[3], q4 = c[4], top = mouth.air;
      for (; i < end; i++) {
        phase += step * stray;
        if (phase >= 1) { phase -= 1; if (!machine) { this.begins(); pulse = this.pulse; stray = this.stray; } }
        level += (loudTo * voiceTo - level) * steady;
        if (rasp > 0) { this.scrape += rate2 * (1 + 0.6 * dull); if (this.scrape > 1) this.scrape -= 1; }
        const x = phase * LONG, j = x | 0, r = x - j;
        const u = one[j] + (one[j + 1] - one[j]) * r, v = two[j] + (two[j + 1] - two[j]) * r;
        const white = noise.next();
        dull += (white - dull) * 0.45;
        // (The breath hisses in the gap: while the folds are open.)
        const gap = phase < open ? 1 : 0.3;
        let y = (u + (v - u) * part) * level * pulse * voiced * (rasp > 0 ? 1 - rasp * (0.5 + 0.5 * sine(this.scrape)) : 1) + (white - 0.6 * dull) * breath * evenly * (whisper ? 1 : gap);
        let z = g0 * y + p0 * a1 + q0 * a2; a2 = a1; a1 = z;
        z = g1 * z + p1 * b1 + q1 * b2; b2 = b1; b1 = z;
        z = g2 * z + p2 * c1 + q2 * c2; c2 = c1; c1 = z;
        z = g3 * z + p3 * d1 + q3 * d2; d2 = d1; d1 = z;
        z = g4 * z + p4 * e1 + q4 * e2; e2 = e1; e1 = z;
        z = collar.run(z);
        // (Over the fifth a throat rings on, a thousand Hz apart, too many to hear one: all of them at once.)
        h1 += (y - h1) * over; const h = y - h1; h2 += (h - h2) * over; z += (h - h2) * top;
        if (nose) z = nasal.run(z);
        if (fizz > 1e-5 || burst > 1e-4) { hiss.run(white * (fizz + burst * this.strength)); burst -= burst * let_; z += hiss.band; }
        if (drive) z = soft(z * drive) / Math.sqrt(drive);
        if (life) { gain += (live - gain) * let_; z *= gain; }
        const loud = z < 0 ? -z : z; if (loud > peak) peak = loud;
        out[i] += z;
      }
      y1[0] = a1; y2[0] = a2; y1[1] = b1; y2[1] = b2; y1[2] = c1; y2[2] = c2; y1[3] = d1; y2[3] = d2; y1[4] = e1; y2[4] = e2;
      this.phase = phase; this.gain = gain; this.h1 = h1; this.h2 = h2; this.level = level; this.burst = burst; this.dull = dull; this.peak = peak * 0.995;
      this.look -= did; this.t += did;
      if (this.wait > 0) { this.wait -= did; this.t = 0; } else if (this.left > 0) this.left -= did;
    }
    if (this.left <= 0 && this.press < 0.002 && this.peak < 1e-4) { this.busy = false; y1.fill(0); y2.fill(0); this.h1 = this.h2 = 0; this.burst = this.fizz = 0; this.peak = 0; }
    return this.busy;
  }
}

// ---- Those who sing ----

const NAMES = { ah: "a", eh: "e", ee: "i", oh: "o", oo: "u" };
/** The kinds of voice: the range (midi), and who it is. */
const TYPES = {
  soprano: { low: 60, top: 84, how: { kind: "woman", size: 0.98 } }, alto: { low: 53, top: 76, how: { kind: "woman", size: 1.06 } },
  tenor: { low: 48, top: 72, how: { kind: "man", size: 0.96, ring: 0.8 } }, bass: { low: 36, top: 64, how: { kind: "man", size: 1.05 } },
  treble: { low: 57, top: 84, how: { kind: "woman", size: 0.9, vibrato: 0.12, scoop: 0.4, breath: 1.7, effort: [0.15, 0.75] } },
};
const read = (word) => {
  const said = says(word);
  if (!said) throw new RangeError(`nobody can sing "${word}"`);
  return said;
};

/** Singers who share out the notes: `people` are `{ singer, low, top, pan }`, `each` how many take a note. */
class Singers {
  constructor(rate, people, { words = null, vowel = "a", each = 1, near = 0.06 }) {
    this.rate = rate; this.each = each; this.near = near * rate; this.gain = 1 / Math.sqrt(each); this.said = (words ?? [vowel]).map(read); this.words = !!words;
    this.people = people.map((p) => ({ until: -1e9, from: -1, midi: 0, slid: false, begun: false, ...p, l: Math.min(1, 1 - (p.pan ?? 0)), r: Math.min(1, 1 + (p.pan ?? 0)) }));
    this.out = new Float32Array(1024); this.score = new Map(); this.count = 0; this.seen = { pitch: 0, on: 0, mouth: 0 };
  }
  ready(events) {
    // Notes of one moment say the same; a note slid into goes on with what was said.
    let last = null;
    for (const e of [...events].sort((a, b) => a.f - b.f)) {
      if (last && e.f === last.f) continue;
      const held = !!last?.slide && last.end >= e.f - this.near;
      const now = { f: e.f, end: e.f + e.n, slide: !!e.slide, held, said: held && !e.tone ? last.said : this.word(e, held ? 0 : this.count++), next: null };
      if (last) last.next = now;
      this.score.set(e.f, now); last = now;
    }
  }
  word(e, i) { return (e.tone && e.tone !== "whisper" && says(e.tone)) || this.said[i % this.said.length]; }
  note(e) {
    const { near, people } = this;
    const now = this.score.get(e.f) ?? { said: this.word(e, this.count++), held: false, next: null };
    const then = now.next && !now.next.held && now.next.f - (e.f + e.n) < near && now.next.f > e.f ? now.next.said : null;
    this.seen.pitch = e.midi; this.seen.on = 1;
    // Who has it: those in whose range it lies, best those whose last note ends here and lies near.
    const cost = (p) => (p.from === e.f ? 1e6 : 0) + (p.until > e.f + near ? 400 : 0) + 6 * Math.max(0, p.low - e.midi, e.midi - p.top) + 0.35 * Math.abs(e.midi - (p.low + p.top) / 2) + (p.singer.busy && Math.abs(p.until - e.f) <= near ? 0.6 * Math.abs(p.midi - e.midi) - 12 : 0);
    for (let k = 0; k < this.each; k++) {
      let best = null, least = Infinity;
      for (const p of people) { const c = cost(p); if (c < least) [best, least] = [p, c]; }
      if (!best || least >= 1e6) break;
      const p = best, follows = p.singer.busy && Math.abs(p.until - e.f) <= near;
      const again = follows && Math.abs(p.midi - e.midi) < 0.05;
      p.singer.sing(e, now.said, { then, tied: follows && (!again || p.slid), begun: follows && p.begun, heat: e.heat, whisper: e.tone === "whisper" });
      p.from = e.f; p.until = e.f + e.n; p.midi = e.midi; p.slid = !!e.slide; p.begun = !!then?.[0].on.length;
    }
  }
  run(L, R, from, to) {
    const { out, gain } = this;
    let any = false;
    if (to - from > out.length) { this.run(L, R, from, from + out.length); this.run(L, R, from + out.length, to); return; }
    const n = to - from;
    for (const { singer, l, r } of this.people) {
      if (!singer.busy) continue;
      any = true;
      out.fill(0, 0, n);
      singer.run(out, 0, n);
      for (let i = 0; i < n; i++) { const x = out[i] * gain; L[from + i] += x * l; R[from + i] += x * r; }
      this.seen.mouth = clamp(singer.f[0] / 900, 0, 1);
    }
    if (!any) this.seen.on = 0;
  }
}

const strip = (level, trim, more) => ({ octave: 4, level, trim, room: -13, echo: -20, duck: 0.15, cut: 90, ...more });
/** A few of one kind (a chord needs as many), the first of them the one who sings a tune. */
const few = (rate, how, { low = 0, top = 127, many = 4, id = 3 } = {}) => Array.from({ length: many }, (_, k) => ({ singer: new Singer(rate, { ...how, id: id + 7 * k }), low, top, pan: k ? (k & 1 ? 0.25 : -0.25) : 0 }));
const known = (all, name, what) => { if (!Object.hasOwn(all, name)) throw new RangeError(`no ${what} "${name}" (there are ${Object.keys(all).join(", ")})`); return all[name]; };

/** One who sings alone: `soprano`, `alto`, `tenor`, `bass`, `treble`. `words` go round, one a note. */
export const singer = (type = "soprano", { words = null, vowel = "a", id = 3, vibrato = 1, scoop = 1, breath = 1, effort, ...rest } = {}) => {
  const { low, top, how } = known(TYPES, type, "singer");
  return player(({ rate }) => new Singers(rate, few(rate, { ...how, vibrato: vibrato * (how.vibrato ?? 1), scoop: scoop * (how.scoop ?? 1), breath: breath * (how.breath ?? 1), ...(effort && { effort }) }, { low, top, id }), { words, vowel }),
    strip(-6, { soprano: -10.5, alto: -10.5, tenor: -8.5, bass: -3.5, treble: -5.5 }[type], { octave: type === "bass" ? 2 : type === "tenor" ? 3 : 4, ...rest }));
};

/** Many different people: `singers` on each note of a chord, of those `parts` that have it. */
export const choir = ({ words = null, vowel = "a", parts = ["soprano", "alto", "tenor", "bass"], singers = 3, vibrato = 0.4, effort = [0.12, 0.85], ...rest } = {}) => player(({ rate }) => {
  // (How far apart people of a choir are in pitch and time: 10 to 15 cents, 30 ms: Ternstrom 1993, 2003.)
  const people = parts.flatMap((name, p) => {
    const { low, top, how } = known(TYPES, name, "part");
    return Array.from({ length: singers }, (_, k) => ({ low, top, pan: clamp(((p + 0.5) / parts.length - 0.5) * 0.9 + ((k + 0.5) / singers - 0.5) * 0.7, -0.85, 0.85),
      singer: new Singer(rate, { ...how, id: 40 + 10 * p + k, vibrato: vibrato * (how.vibrato ?? 1), scoop: 0.35, effort, loose: 20, late: 0.006 + 0.034 * own(p * 9 + k, 3), catches: 1.8, spread: 1.6 }) }));
  });
  return new Singers(rate, people, { words, vowel, each: singers });
}, strip(-9, -3.5, { octave: 3, room: -8, ...rest }));

/** Low men on one note; with `undertone` the false folds sing along an octave under it, with `overtone` one partial whistles over it. */
export const monks = ({ words = null, vowel = "o", singers = 4, undertone = true, overtone = false, ...rest } = {}) => player(({ rate }) => new Singers(rate,
  Array.from({ length: singers * 2 }, (_, k) => ({ low: 30, top: 60, pan: (((k * 3) % 8) / 7 - 0.5) * 1.1,
    singer: new Singer(rate, { kind: "man", size: 1.08, id: 90 + k, vibrato: 0.1, scoop: 0.5, effort: [0.25, 0.8], loose: 11, late: 0.01 + 0.05 * own(k, 5), glide: 1.8, catches: 2, spread: 1.5, growl: undertone ? 0.55 + 0.3 * own(k, 6) : 0, overtone: overtone && k % singers === 0 ? 1 : 0 }) })),
  { words, vowel, each: singers }), strip(-8, overtone ? -11 : -1.5, { octave: 2, room: -7, cut: 40, ...rest }));

/** An old one who mostly whispers. */
export const witch = ({ words = null, vowel = "a", voiced = 0.25, ...rest } = {}) => player(({ rate }) => new Singers(rate,
  few(rate, { kind: "woman", size: 0.97, whisper: 1 - voiced, old: 0.8, rough: 4, growl: 0.25, fry: 0.12, vibrato: 0.7, scoop: 2, breath: 3, glide: 2.2 }), { words, vowel }), strip(-8, 1.5, { room: -9, echo: -14, cut: 150, ...rest }));

/** Screams rasp 30 to 150 times a second (Arnal and others 2015), and double and break. */
const SCREAMS = {
  shriek: { octave: 5, vowel: "a", how: { kind: "woman", size: 0.93, effort: [0.8, 1.1], vibrato: 0.5, scoop: 5, rough: 5, growl: 0.12, rasp: 0.5, breath: 5, drive: 2, catches: 0.6, life: { cracks: 1.1, up: 5, way: [[0, -2], [0.12, 1], [0.6, 0], [1, -4]] } } },
  howl: { octave: 4, vowel: "aou", how: { kind: "man", size: 0.98, effort: [0.6, 1], vibrato: 1.1, scoop: 6, rough: 3, growl: 0.15, rasp: 0.12, breath: 3, drive: 1.2, life: { cracks: 0.35, up: 7, way: [[0, -5], [0.25, 0], [0.7, 0], [1, -9]] } } },
  growl: { octave: 3, vowel: "o", how: { kind: "man", size: 1.12, effort: [0.8, 1.1], vibrato: 0, scoop: 2, rough: 9, growl: 0.8, fry: 0.12, rasp: 0.5, breath: 7, drive: 2.4, life: { cracks: 0.15, up: 3, way: [[0, 1], [0.2, 0], [0.8, -1], [1, -5]] } } },
};
/** One who screams: `shriek`, `howl`, `growl`. */
export const scream = (kind = "shriek", { words = null, vowel, ...rest } = {}) => {
  const { octave, vowel: his, how } = known(SCREAMS, kind, "scream");
  return player(({ rate }) => new Singers(rate, few(rate, how, { many: 2 }), { words, vowel: vowel ?? his }), strip(-7, { shriek: -10.5, howl: -10, growl: -9 }[kind], { octave, echo: -14, cut: 120, ...rest }));
};

/** A word thrown out short: `hey`, `yo`, `rewind`; another by a note's `tone`. */
export const shout = (word = "hey", { who = "man", ...rest } = {}) => player(({ rate }) => new Singers(rate,
  few(rate, { kind: who, effort: [0.6, 1.1], vibrato: 0, scoop: 3, rough: 2.5, growl: 0.1, catches: 0.45, glide: 0.6, tail: 0.3, drive: 1.4, life: { cracks: 0, up: 0, way: [[0, 1], [0.25, 2], [1, -5]] } }, { many: 3 }), { words: Array.isArray(word) ? word : [word], near: 0.01 }), strip(-6, -12.5, { octave: 3, echo: -18, cut: 130, ...rest }));

/** `voice(vowel)`: cut out of somewhere, or a small choir (`choir: true`) that holds. */
export const voice = (vowel = "ah", { choir: many = false, ...rest } = {}) => {
  const v = known(NAMES, vowel, "vowel");
  if (many) return choir({ vowel: v, octave: 4, level: -8, trim: v === "i" || v === "u" ? -4 : -5, cut: 180, ...rest });
  return player(({ rate }) => new Singers(rate, few(rate, { kind: "woman", vibrato: 0.6, scoop: 1.6, catches: 0.5, tail: 0.5, effort: [0.3, 1] }), { vowel: v, near: 0.01 }), strip(-8, { a: -12, e: -10, o: -10, i: -9, u: -9 }[v], { echo: -16, duck: 0.2, cut: 180, ...rest }));
};

let saws_ = null;
/** A keyboard's saw with ever more partials, in the place of the folds. */
function sawTables() {
  if (saws_) return saws_;
  const sum = new Float64Array(LONG);
  let k = 1;
  const row = PARTIALS.map((most) => {
    for (; k <= most; k++) for (let i = 0; i < LONG; i++) sum[i] -= Math.sin((TAU * ((i * k) % LONG)) / LONG) * k ** -1.15 * 0.35;
    const t = new Float32Array(LONG + 1);
    t.set(sum); t[LONG] = t[0];
    return t;
  });
  return (saws_ = SHAPES.map(() => row));
}
/** A synth sung into through a hose: `words` say what the mouth does. */
export const talkbox = ({ words = null, vowel = "a", drive = 2.2, ...rest } = {}) => player(({ rate }) => new Singers(rate,
  few(rate, { kind: "man", size: 0.95, saw: sawTables(), vibrato: 0.35, scoop: 0, rough: 0, breath: 0.3, catches: 0.4, glide: 0.5, tune: 0, effort: [0.7, 1], drive }), { words: words ?? ["wa", "ya", "o", "we"], vowel }), strip(-8, -12.5, { octave: 3, cut: 140, ...rest }));

/** What glides and never stops between two notes: a hand in the air, a bow on a saw. */
class Wire {
  constructor(rate, how) { Object.assign(this, { rate, how, hz: 440, goal: 440, going: 0, level: 0, want: 0, phase: 0, left: 0, turn: 0, deep: 0, t: 0, stray: 0, rub: 0, noise: new Noise(how.seed), body: new Svf(rate), seen: { pitch: 0, on: 0 }, under: 0 }); this.step = 0; this.look = 0; }
  note(e) {
    const f = hz(e.midi);
    this.noise = new Noise(((e.f * 31 + Math.round(e.midi * 8)) % 9973) * 97 + this.how.seed);
    if (this.level < 0.002) { this.hz = f * 2 ** (-this.how.from / 12); this.going = 0; this.t = 0; this.deep = 0; this.turn = 0; }
    this.goal = f; this.left = e.n; this.want = 0.25 + 0.75 * e.vel; this.seen.pitch = e.midi; this.seen.on = 1; this.hard = e.vel;
    this.body.set(Math.min(f * 2.5, 9000), 0.6);
  }
  run(L, R, from, to) {
    const { rate, how, noise } = this;
    if (this.left <= 0 && this.level < 1e-4) { this.seen.on = 0; return; }
    const rise = 1 - keep(how.rise * (1.3 - 0.6 * (this.hard ?? 1)), rate), fall = keep(how.fall * clamp((440 / this.hz) ** 0.4, 0.5, 1.5), rate), quick = 1 - keep(0.03, rate);
    for (let i = from; i < to; i++) {
      if (this.look-- <= 0) {
        this.look = LOOK - 1;
        const s = LOOK / rate, m = how.moves;
        this.going += (m * m * (this.goal - this.hz) - 1.7 * m * this.going) * s; this.hz += this.going * s;
        this.stray += (noise.next() - this.stray) * 0.02;
        this.t += s;
        if (this.t > 0.15) this.deep += (how.deep * (1 + 2 * this.stray) - this.deep) * s * 4;
        this.turn += how.rate * (1 + 0.6 * this.stray) * s; if (this.turn > 1) this.turn -= 1;
        this.step = (this.hz * 2 ** ((this.deep * sine(this.turn) + 0.12 * this.stray) / 12)) / rate;
        this.sway = 1 + how.swells * sine(this.turn + 0.2);
      }
      const held = this.left-- > 0;
      if (held) this.level += (this.want * this.sway - this.level) * rise; else this.level *= fall;
      this.rub += ((held ? 1 : 0) - this.rub) * quick;
      this.phase += this.step; if (this.phase >= 1) this.phase -= 1;
      const x = this.level, p = this.phase;
      // (Harder is fuller: each partial comes with the loudness.)
      let y = x * (sine(p) + how.two * x * sine(2 * p + 0.1) + how.three * x * sine(3 * p + 0.3) + how.four * x * x * sine(4 * p));
      if (how.bow) { this.body.run(noise.next()); y += this.body.band * how.bow * this.rub * this.want; }
      L[i] += y * 0.4; R[i] += y * 0.4;
    }
  }
}
/** A hand in the air by an aerial. */
export const theremin = (rest = {}) => player(({ rate }) => new Wire(rate, { seed: 3, from: 1.5, rise: 0.07, fall: 0.06, moves: 26, rate: 6.1, deep: 0.45, swells: 0.12, two: 0.42, three: 0.2, four: 0.12, bow: 0 }), strip(-8, -5, { octave: 4, room: -9, ...rest }));
/** A bowed saw: one way of the blade sings, and goes on when the bow has left it. */
export const saw = (rest = {}) => player(({ rate }) => new Wire(rate, { seed: 5, from: 0.8, rise: 0.13, fall: 0.3, moves: 17, rate: 5.4, deep: 0.38, swells: 0.18, two: 0.035, three: 0.05, four: 0.01, bow: 0.02 }), strip(-8, -5, { octave: 5, room: -8, ...rest }));
