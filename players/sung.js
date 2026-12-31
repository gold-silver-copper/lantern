// Whoever sings: folds that give a pulse a period, and a mouth that is never still.

import { Biquad, Noise, Svf, TAU, asks, chosen, clamp, hz, keep, on, player, sine, soft } from "./dsp.js";

/** Frames between two looks at where everything is going. */
const LOOK = 32;
/** `x` a part of its way (0 to 1) nearer to `goal`. */
const near = (x, goal, part) => x + (goal - x) * part;
/** What of `x` is over nothing. */
const up = (x) => Math.max(0, x);
/** Which of a rising list is the last under `x` (the first, if none is). */
const lastUnder = (list, x) => { let k = list.length - 1; while (k > 0 && list[k] >= x) k--; return k; };
/** How much of a pitch a filter lets through (a power). */
const passes = ({ b0, b1, b2, a1, a2 }, f, rate) => {
  const w = (TAU * f) / rate, [c, s, d, t] = [Math.cos(w), Math.sin(w), Math.cos(2 * w), Math.sin(2 * w)];
  return ((b0 + b1 * c + b2 * d) ** 2 + (b1 * s + b2 * t) ** 2) / ((1 + a1 * c + a2 * d) ** 2 + (a1 * s + a2 * t) ** 2);
};
/** What takes its time to make is made when it is first asked for, and once. */
const once = (make) => { let made; return () => (made ??= make()); };

/** A pitch that goes to its goal as a weight on a spring does, and swings about it: `deep` semitones either way. */
class Glide {
  constructor(turn = 0) { this.hz = this.goal = this.going = this.deep = 0; this.turn = turn; }
  moves(seconds, stiff, drag) { this.going += (stiff * (this.goal - this.hz) - drag * this.going) * seconds; this.hz += this.going * seconds; }
  /** So many turns on: where it is in its swing, -1 to 1. */
  sways(turns) { this.turn = on(this.turn, turns); return sine(this.turn); }
}

// ---- The folds ----

/** How the folds shut (Rd of Fant's pulse; Lu 2002): 0.4 pressed and bright, 1 as one speaks, 2.7 all breath. */
export const SHAPES = [0.4, 0.6, 0.8, 1.05, 1.4, 1.8, 2.25, 2.7];
const LONG = 2048;
/** The most partials a table has: half an octave between one and the next. */
const PARTIALS = [4, 6, 8, 11, 16, 23, 32, 45, 64, 90, 128, 181, 256];
const [COS, SIN] = [Math.cos, Math.sin].map((wave) => Float64Array.from({ length: LONG }, (_, i) => wave((TAU * i) / LONG)));

/** One period of the air's flow, differentiated (the model of Liljencrants and Fant), its sharpest point at -1. */
function pulse(rd) {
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
  return Float64Array.from({ length: LONG }, (_, i) => {
    const t = (i + 0.5) / LONG;
    return t < shut ? (-Math.exp(low * (t - shut)) * Math.sin(w * t)) / s : -(Math.exp(-e * (t - shut)) - Math.exp(-e * rest)) / (e * ra);
  });
}

/** A wave with ever more partials, so that none need lie over half the rate; `partial(k)` is how much cosine and sine the k-th has. */
function tables(partial) {
  const sum = new Float64Array(LONG);
  let k = 1;
  return PARTIALS.map((most) => {
    for (; k <= most; k++) {
      const [a, b] = partial(k);
      for (let i = 0; i < LONG; i++) { const j = (i * k) % LONG; sum[i] += a * COS[j] + b * SIN[j]; }
    }
    return Float32Array.from({ length: LONG + 1 }, (_, i) => sum[i % LONG]);
  });
}
export const pulses = once(() => SHAPES.map((rd) => {
  const wave = pulse(rd);
  return tables((k) => {
    let [a, b] = [0, 0];
    for (let i = 0; i < LONG; i++) { const j = (i * k) % LONG; a += wave[i] * COS[j]; b += wave[i] * SIN[j]; }
    return [(a * 2) / LONG, (b * 2) / LONG];
  });
}));
/** A keyboard's saw in the place of the folds: the same however hard. */
const saws = once(() => new Array(SHAPES.length).fill(tables((k) => [0, -(k ** -1.15) * 0.35])));

// ---- What is said ----

/** What is not said as its letter: two letters that are one sound, and letters that sound as another. */
const SPELT = { ah: "a", aa: "a", eh: "e", ee: "i", oh: "o", oo: "u", uh: "x", ay: "ei", ey: "ei", ai: "ai", ow: "au", au: "au", oy: "oi", sh: "S", ch: "tS", th: "T", ng: "N", c: "k", j: "dS", y: "j" };
const SPELLING = new RegExp(Object.keys(SPELT).join("|"), "g");
/** Words not said as they are written. */
const WORDS = { hey: "hei", yo: "jou", go: "gou", no: "nou", rewind: "riwaind", what: "wxt", drop: "drap", come: "kxm", fire: "faix", bass: "beis", one: "wxn", you: "ju", me: "mi", the: "Tx", two: "tu", who: "hu", low: "lou", remember: "rimembxr" };

/** A word as `{ on, vowels, off }`, one for each syllable; nothing if it cannot be said. */
export function says(word) {
  if (!/^[a-pr-wyz]+$/.test(word)) return null;
  const said = WORDS[word] ?? word.replace(SPELLING, (letters) => SPELT[letters]);
  const all = [...said.matchAll(/([^aeioux]*)([aeioux]+)([^aeioux]*$)?/g)].map(([, on, vowels, off = ""]) => ({ on: [...on], vowels: [...vowels], off: [...off] }));
  return all.length ? all : null;
}
function read(word) {
  const said = says(word);
  if (!said) throw new RangeError(`nobody can sing "${word}"`);
  return said;
}

// ---- The mouth ----

/**
 * Where a mouth rings on each vowel (Hz), a man's and a woman's, and how he
 * uses it: fitted to long notes of twenty singers (VocalSet: Wilkins and others
 * 2018, zenodo.org/records/1193957, CC BY 4.0). A strong man draws
 * the third to the fifth together: the singer's formant (Sundberg 1994).
 */
export const MOUTHS = {
  man: {
    a: [649, 983, 2700, 2990, 3280], e: [462, 1780, 2620, 2940, 3340], i: [254, 1850, 2660, 3190, 3360], o: [439, 887, 2710, 2930, 3240], u: [294, 874, 2600, 2680, 3490], x: [509, 1290, 2650, 2940, 3340],
    small: 1, uneven: 1.7, sway: 0.72, wide: [162, 66.9, 61.2, 93.6, 69.2], top: 3150, air: 1.73, folds: [2.07, 1.55], collar: [2650, 1.3, 9, 18], swell: [0.328, 0.197], rise: [0.0575, 0.002],
  },
  woman: {
    a: [727, 1310, 3170, 3740, 4310], e: [502, 2230, 3020, 3770, 4280], i: [327, 2100, 2910, 3770, 4410], o: [477, 1100, 3120, 3720, 3880], u: [304, 1000, 2980, 3620, 4240], x: [574, 1550, 3020, 3710, 4230],
    small: 1.16, uneven: 0.7, sway: 1.05, wide: [137, 241, 83, 90, 238], top: 3580, air: 1.57, folds: [2.06, 1.36], collar: [3410, 0.89, 6.79, 11.7], swell: [0.459, 0.247], rise: [0.008, 0.0309],
  },
};

/** All a sound may ask of the mouth; what it does not say is so. `quick` is how soon the mouth is there (s), `even` what makes it as loud as another. */
const SOUND = { to: [], voice: 0, breath: 0, nose: 0, hiss: 0, at: 0, q: 0, shut: 0, back: false, burst: 0, puff: 0, long: 0, quick: 0.014, even: 1 };
/**
 * Consonants: where the mouth goes (where the vowel has it, if they do not say),
 * how much voice, breath and hiss there is, where it hisses, how long it is (s).
 * `shut` ones let go with a burst, some with a puff of breath, and what is shut at the `back` as high as the vowel's
 * second ring. Where a man's mouth aims is Klatt's (1980); a woman's is a sixth shorter.
 */
const CONSONANTS = {
  m: { to: [270, 1270, 2130], voice: 0.45, nose: 1, long: 0.075 }, n: { to: [270, 1340, 2470], voice: 0.45, nose: 1, long: 0.065 }, N: { to: [270, 1990, 2850], voice: 0.45, nose: 1, long: 0.08 },
  l: { to: [310, 1050, 2880], voice: 0.6, long: 0.06 }, r: { to: [310, 1060, 1380], voice: 0.55, long: 0.07 }, w: { to: [290, 610, 2150], voice: 0.55, long: 0.07 }, j: { to: [260, 2070, 3020], voice: 0.6, long: 0.07 },
  v: { to: [220, 1100, 2080], voice: 0.4, hiss: 0.05, at: 5500, q: 0.5, long: 0.06 }, z: { to: [240, 1390, 2530], voice: 0.35, hiss: 0.22, at: 6800, q: 1.6, long: 0.075 },
  f: { to: [340, 1100, 2080], hiss: 0.09, at: 6000, q: 0.5, long: 0.08 }, s: { to: [320, 1390, 2530], hiss: 0.42, at: 7200, q: 1.8, long: 0.095 }, S: { to: [300, 1840, 2750], hiss: 0.45, at: 3300, q: 1.4, long: 0.095 }, T: { to: [320, 1290, 2540], hiss: 0.07, at: 6500, q: 0.6, long: 0.06 },
  h: { breath: 1, long: 0.055 },
  b: { to: [200, 1100, 2150], voice: 0.12, shut: 0.35, at: 900, q: 0.7, long: 0.05 }, d: { to: [200, 1600, 2600], voice: 0.12, shut: 0.45, at: 3900, q: 1, long: 0.045 }, g: { to: [200, 1990, 2850], voice: 0.12, shut: 0.45, back: true, q: 2, long: 0.05 },
  p: { to: [400, 1100, 2150], shut: 0.6, at: 900, q: 0.6, puff: 0.045, long: 0.07 }, t: { to: [400, 1600, 2600], shut: 0.8, at: 4300, q: 1, puff: 0.04, long: 0.06 }, k: { to: [300, 1990, 2850], shut: 0.8, back: true, q: 2, puff: 0.05, long: 0.065 },
};
/** Where a shut mouth rings that only hums: rounder than an m on its way to a vowel. */
const HUM = [250, 1000, 2200];
/** Extra formant bandwidth (Hz) when the glottis stays open in breathy or whispered voice (Klatt and Klatt 1990). */
const WIDE_OPEN = [260, 110, 220, 260, 160];
/** What a shut mouth does when it opens. */
const lets = ({ shut, back, at, q, puff }) => ({ back, voice: puff ? 0 : 1, breath: puff ? 0.7 : 0, burst: shut, at, q, quick: 0.012 });

/** What the mouth does in a note of so many seconds, and when (s). What was `begun` before it only lets go here; out of silence (`fresh`) nobody hears what is shut. */
function plans(seconds, said, then, { begun, fresh }) {
  const plan = [];
  const add = (when, vowel, sound) => plan.push({ ...SOUND, ...sound, when, vowel });
  /** Consonants that are over at `end`, one after another. */
  const before = (end, sounds, vowel, { from = 0, most = Infinity, room = Infinity }) => {
    const long = (c) => Math.min(CONSONANTS[c].long, most);
    let left = sounds.reduce((s, c) => s + long(c), 0);
    const fit = Math.min(1, room / left);
    for (const c of sounds) { add(Math.max(from, end - left * fit), vowel, CONSONANTS[c]); left -= long(c); }
  };
  const share = seconds / said.length;
  said.forEach(({ on, vowels, off }, i) => {
    let at = i * share;
    on.forEach((c, k) => {
      const sound = CONSONANTS[c];
      if (i || !begun) {
        add(at, vowels[0], sound);
        at += fresh && sound.shut && i + k === 0 ? (sound.voice ? 0.02 : 0.004) : Math.min(sound.long, share * 0.3);
      }
      if (sound.shut) { add(at, vowels[0], lets(sound)); at += sound.puff ?? 0.008; }
    });
    // (A double vowel is held on its first half, however long the note, and turns at the end. Three, a howl or
    // a "fire", go by at once: he is through two of them within half a second, and stays on the last.)
    const end = (i + 1) * share, last = vowels.at(-1), shuts = end - off.reduce((s, c) => s + Math.min(CONSONANTS[c].long, share * 0.22), 0);
    vowels.forEach((vowel, k) => add(!k ? at : vowels.length > 2 ? at + (Math.min(end - at, 0.9) * (0.32 + 0.4 * k)) / (vowels.length - 1) : Math.max(at + (end - at) * 0.35, shuts - 0.2), vowel, { voice: 1, quick: 0 }));
    before(end, off, last, { from: at, most: share * 0.22 });
    for (const c of off) if (CONSONANTS[c].shut) add(end - 0.003, last, lets(CONSONANTS[c]));
  });
  // (What the next note begins with is made before its beat, as singers do.)
  if (then) before(seconds, then[0].on, then[0].vowels[0], { room: seconds * 0.35 });
  return plan.sort((a, b) => a.when - b.when);
}

// ---- One who sings ----

/** What anybody who sings can be asked for. */
const SINGS = {
  force: "the breath behind it: louder, brighter, quicker to speak",
  rock: "how wide the voice swings, and how soon; -1 not at all",
  pitch: "off its note, up to two semitones: a scoop, a sob, a cry",
  bright: "lips and collar: rounded and dark, to spread and ringing",
  open: "the jaw: shut to a hum, the vowel, wide open",
  air: "the folds: pressed together, to more breath than voice",
  grit: "the false folds: out of the way, to rasping over all of it, breath and voice; where there are none, how hard it is torn",
};
const without = (can, ...names) => Object.fromEntries(Object.entries(can).filter(([name]) => !names.includes(name)));
/** And one alone, or several. (Who screams cracks by himself.) */
const ALONE = { ...SINGS, cracks: "how likely the voice breaks on a note, up into its thin register and back, and how far (under 0: never)" };
const SEVERAL = { ...SINGS, apart: "how they hold together: as one voice, as people do, to a cloud where each has his own pitch, time and vowel" };

/** What is his own: 0 to 1, the same whenever it is asked. */
const own = (id, which) => { const x = Math.sin(id * 127.1 + which * 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * Who sings and how, unless it is said: the notes he has (`low`, `top`), his
 * mouth's length, his softest and hardest, how long he takes to let go (`tail`);
 * times the usual for much of the rest. `tune`: his mouth opens with the note.
 * `closes`: how far the false folds over the true ones shut; `flaps`: how often
 * in a second, if they do not keep step. `throat`: multi-regime laryngeal rasp
 * before the mouth (screams). `lifts`: how many doublings louder all his breath makes him, beside its colour; `takes`: how much he takes back of what his jaw, lips and folds do to that. `life`: how he screams, see `lives`; `machine`:
 * a saw for his folds.
 */
const PLAIN = {
  kind: "woman", low: 0, top: 127, pan: 0, slot: null, size: 1, spread: 1, effort: [0.12, 1], tail: 1, catches: 1, vibrato: 1, scoop: 1, glide: 1, loose: 0, late: 0, tune: 1, ring: 1,
  breath: 1, whisper: 0, rough: 1, old: 0, closes: 0, flaps: 67, overtone: false, drive: 0, lifts: 0.25, takes: 1, throat: null, life: null, machine: false,
};

/** From where on (Hz) a voice is evened by what its mouth does to it just now, within how many octaves it is wholly, and how loud it is then: as a woman's in the middle of her voice. */
const HIGH = 1110, WITHIN = 0.25, MIDDLE = 1.7;

/** One look's worth of what a mouth gives, and of noise. (All sing in turn: they share it.) */
const [sung, white] = [0, 1].map(() => new Float64Array(LOOK));

/**
 * One who sings, one note at a time: a pulse from the folds, through a mouth
 * that rings at five places one after another. Two of different `id` are
 * different people. A note within `joins` frames of the last goes on from it.
 */
function person(rate, joins, how) {
  const { id, life, throat } = how, mouth = MOUTHS[how.kind], waves = how.machine ? saws() : pulses();
  const seconds = LOOK / rate;
  /** The part of its way that something goes in a look, to be 63% there in `s` seconds. */
  const part = (s) => 1 - Math.exp(-seconds / s);
  // ---- Who he is ----
  // (Measured: men's pulses are the less even.)
  const drawn = (which, least, more) => least + more * own(id, which);
  const rough = how.rough * mouth.uneven;
  const off = how.slot === null ? (how.loose * 2 * (own(id, 2) - 0.5)) / 100 : (how.loose * (0.9 * how.slot + 0.3 * (own(id, 2) - 0.5))) / 100;
  const often = (how.loose > 0 ? drawn(3, 4.6, 1.5) : drawn(3, 4.9, 0.7)) - 0.8 * how.old, deep = mouth.sway * drawn(4, 0.85, 0.3) * how.vibrato, waits = drawn(5, 0.16, 0.2), uneven = drawn(6, 0.05, 0.06) + 0.15 * how.old;
  const scoop = how.scoop * drawn(7, 0.3, 0.8), rises = Math.exp(-seconds / drawn(8, 0.035, 0.04)), moves = drawn(9, 30, 12) / how.glide, stiff = (moves / drawn(20, 0.7, 0.3)) ** 2;
  const catches = drawn(21, 0.028, 0.02) * how.catches, shakes = drawn(22, 0.03, 0.03) * rough * (1 + 3 * how.old);
  const drifts = [0, 1].map((j) => drawn(26 + j, 0.19 + 0.17 * j, 0.05) * seconds);
  const [leftward, rightward] = how.loose > 0
    ? [1.26 * Math.cos((clamp(how.pan, -1, 1) + 1) * (Math.PI / 4)), 1.26 * Math.sin((clamp(how.pan, -1, 1) + 1) * (Math.PI / 4))]
    : [Math.min(1, 1 - how.pan), Math.min(1, 1 + how.pan)];
  // (A vowel beside an m or an n is nasal too, for a moment: `leaves`.)
  const [firms, soon, swift, evenly, leaves, grows] = [part(0.07), part(0.009), part(0.015), part(0.03), part(0.035), part(0.22)];
  const over = 1 - Math.exp((-TAU * mouth.top) / how.size / rate), [steady, dies] = [1 / (0.004 * rate), 1 / (0.003 * rate)];
  // Nobody's mouth is another's: each of its rings a little off, and all of them by its length.
  // (People who sing together read one gesture, each in his own time: up to a tenth of a second behind.)
  const behind = 0.005 * how.loose * own(id, 28) * rate;
  // (And where each goes when they come apart: semitones off, how lazily he follows, to which vowel. Places by the
  // golden cut of who he is: people who stand together never crowd on one side, as they do when it is drawn.)
  const place = 2.6 * (2 * ((id * 0.618034) % 1) - 1), lazy = drawn(32, 3, 14), other = mouth["aeiou"[Math.floor(5 * own(id, 31))]];
  const strays = (which) => 1 + 0.06 * how.spread * (own(id, which) - 0.5);
  const rings = Array.from({ length: 5 }, (_, k) => ({ shift: strays(10 + k) / (how.size * strays(1)), wide: mouth.wide[k], aim: 0, f: 0, to: 0, at: 0, w: 0, g: 0, b: 0, c: 0, y1: 0, y2: 0 }));
  const collar = new Biquad(rate, "peak", 3000, 1.4), nasal = new Biquad(rate, "peak", 900, 1.6), hiss = new Svf(rate);
  // (Each scream has its own false-fold rate, epilarynx collar and jet turbulence band.)
  const flapRate = throat ? how.flaps * drawn(41, 0.86, 0.28) : how.flaps;
  const epiAt = throat ? throat.epi[0] * drawn(42, 0.93, 0.14) : 0, jetAt = throat ? throat.jet[0] * drawn(43, 0.88, 0.24) : 0;
  const hp2 = throat ? new Biquad(rate, "high", 1200, 0.707) : null, jetBp = throat ? new Svf(rate) : null;
  const noise = new Noise(id * 97 + 5), luck = new Noise(id * 31 + 11);

  // ---- What he is at ----
  const glide = new Glide(own(id, 23));
  // The note: its frames, bend, strength, when and how far it swings, when it breaks (never: 0) and how far. And of notes: how many, the last, whether the next has begun.
  let note = null, count = 0, last = { f: -1, n: -1e9, midi: 0 }, begun = false, busy = false;
  // Frames: since it began, that it has left, until he begins, until the next look.
  let t = 0, left = 0, wait = 0, look = 0, aimHz = 0, aimAt = 0;
  // What the mouth will do, is asked to do, and does; how loud its vowel makes it.
  let plan = [], want = SOUND, even = 1, evenN = 1;
  const now = { voice: 0, breath: 0, nose: 0, hiss: 0, burst: 0 };
  // How strong he is, and would be if nobody asked him for more or less, the breath under the folds, how far they have caught, how loud they are to be, and how many times as loud he was asked to be.
  let strength = 0, stands = 0, press = 0, caught = 0, loud = 0, push = 1;
  // How many times as loud he has to be up where the mouth rings with the note (1: anywhere else).
  let levels = 1;
  // How far under the note he still is, his unrest and slow wandering, two slow turns, the pitch it comes to, the partial he picks.
  let under = 0, unrest = 0, wander = 0, f0 = 0, pick = 0;
  const drift = [own(id, 24), own(id, 25)];
  // The folds: two tables, how much of the second, the part of a period they are open; where in it they are, how loud, the low of their noise, where the false ones are, and what of them is under the throat's top.
  const folds = { one: null, two: null, part: 0, open: 0, phase: 0, level: 0, dull: 0, rumble: 0, cut: 0, top: 0, flap: 0, low: 0, mid: 0 };
  // This pulse: how strong, how long, and how far the false folds shut in it.
  let pulse = 1, stray = 1, shuts = 0, macroLeft = 0, macroGain = 1;
  // What he is asked for at this moment (0: his own way), and how far his false folds close for it.
  const ask = { force: 0, rock: 0, pitch: 0, bright: 0, open: 0, air: 0, grit: 0, cracks: 0, apart: 0 };
  let closes = how.closes;
  // A scream: how alive and how spent it is, seconds of a crack and how far it jumps. And how loud that is now, and what was heard last.
  let live = 1, spent = 0, crack = 0, jump = 0, gain = 1, peak = 0;

  const follows = (e) => busy && Math.abs(last.f + last.n - e.f) <= joins;
  /** How much of the voice is breath or whisper right now, 0 to 1. */
  const whispered = () => (ask.air > 0 ? near(note.whisper, 1, 0.4 * ask.air) : note.whisper * (1 + 0.6 * ask.air));

  /** What makes a vowel as loud as another on this pitch: singers even them, though not wholly. */
  function evens(vowel) {
    let all = 0;
    for (let k = 1; k <= 16 && k * glide.goal <= 5000; k++) all += rings.reduce((p, { shift, wide }, j) => {
      const at = Math.max(mouth[vowel][j] * shift, j ? 0 : how.tune * glide.goal * 0.98), x = ((k * glide.goal) / at) ** 2;
      return p / ((1 - x) ** 2 + (x * wide ** 2) / at ** 2);
    }, k ** -2.2);
    return 2.2 / all ** 0.42;
  }
  /** Goes on to what is due of the plan. */
  function speaks() {
    while (left > 0 && t / rate >= plan[0]?.when) {
      want = plan.shift();
      if (want.at || want.back) hiss.set(want.back ? clamp(1.15 * mouth[want.vowel][1], 1000, 2900) : want.at, want.q);
      if (want.burst) now.burst = want.burst;
      want.even = evens(want.vowel);
      rings.forEach((ring, k) => { ring.aim = (want.to[k] * mouth.small || mouth[want.vowel][k]) * ring.shift; });
      want.quick ||= t > 0.12 * rate ? 0.045 : 0.022;
    }
  }

  /** Sings `said`, and what of `then` comes before its beat. */
  function sing(e, said, then) {
    const joined = follows(e), tied = joined && (last.slide || Math.abs(last.midi - e.midi) >= 0.05), fresh = !busy;
    count++;
    // (`today` goes by how many notes he has sung, `here` by the note itself: the same for who jumps to it.)
    const today = (which) => 2 * own(id * 17 + count, which) - 1, here = (which) => own(id * 17 + ((e.f + e.n) % 9973), which);
    const noteOff = how.loose > 0 ? (how.loose * 0.45 * today(6)) / 100 : 0;
    const goal = hz(e.midi + off + noteOff);
    // (How hard a note is, is his colour. How loud, only by a quarter of what a meaning adds to it.)
    const hard = (vel) => clamp(near(...how.effort, vel * (1 + 0.05 * today(1))), 0, 1.15);
    note = {
      n: e.n, bend: e.bend ?? 0, how: e.how ?? {}, breaks: 0, leaps: 0, noteOff, whisper: e.tone === "whisper" ? 1 : how.whisper,
      force: hard(e.vel), stands: hard(e.leans ? e.vel / e.leans ** 0.75 : e.vel), deep: deep * (1 + 0.15 * today(2)), waits: waits * (1 + 0.3 * today(3)) * rate,
    };
    [t, left, live, spent, crack] = [0, e.n, 1, 0, 0];
    for (const name in ask) if (fresh || !(name in note.how)) ask[name] = asks(note.how[name], 0);
    // (Read as it begins, as one feels it coming; a short note has no room for it.)
    const cracks = asks(note.how.cracks, 0);
    if (here(11) < cracks && e.n > 0.3 * rate) { note.breaks = Math.min(0.35 * e.n, drawn(33, 0.15, 0.3) * rate); note.leaps = 4 + 6 * cracks; }
    // (Choir singers stagger both fresh attacks and mid-phrase note transitions: Chandna and others 2020.)
    const lag = how.late > 0 ? Math.min(Math.round(0.25 * e.n), Math.round(Math.round(how.late * rate) * (1 + 0.4 * today(4)) * (1 - up(-ask.apart)))) : 0;
    wait = fresh ? lag + Math.round(Math.min(0.6 * rate, 0.5 * e.n) * up(ask.apart) * here(12)) : 0;
    if (!fresh && lag > 0) { aimHz = goal; aimAt = lag; }
    else { glide.goal = goal; aimHz = 0; aimAt = 0; }
    // (How much stays of the folds' hold, the breath and the vibrato: out of silence, in one breath, and struck again.)
    const [holds, breathes, swings] = fresh ? [0, 0, 0] : tied ? [1, 1, 0.6] : [0.25, 0.6, 0.3];
    caught *= holds; press *= breathes; glide.deep *= swings;
    if (!tied) {
      under = scoop * (1 + 0.6 * today(5)) * (fresh ? 1 : 0.3) * (1.2 - 0.6 * e.vel);
      if (fresh || how.machine || Math.abs(glide.hz / glide.goal - 1) < 0.02) glide.hz = glide.goal;
    }
    if (fresh) {
      glide.going = 0; folds.phase = own(count, 9); folds.flap = folds.phase / 2; now.hiss = now.burst = 0; folds.low = folds.mid = 0;
      [strength, stands, gain, peak, look] = [note.force, note.stands, life ? 0.5 : 1, 0, 0];
      if (throat) { macroLeft = 0; macroGain = 1; folds.rumble = folds.cut = folds.top = 0; hp2.x = hp2.y = 0; jetBp.a = jetBp.b = 0; }
    }
    plan = plans(e.n / rate, said, then, { begun: joined && begun, fresh });
    if (!fresh && lag > 0) { const shift = lag / rate, end = Math.max(0, e.n / rate - 0.004); for (const step of plan) step.when = Math.min(step.when + shift, end); }
    speaks();
    if (fresh) { even = evenN = want.even; for (const ring of rings) { ring.f = ring.to = ring.aim; ring.y1 = ring.y2 = 0; } }
    last = e; begun = !!then?.[0].on.length; busy = true;
  }

  /**
   * A long scream: it swells, cracks into another register for a moment, and
   * runs out: rougher, more breath, lower. Gives semitones off the note.
   */
  function lives() {
    const x = t / note.n, since = t / rate;
    // (A short one is all there at once.)
    const held = 0.5 * clamp(note.n / rate / 2, 0, 1);
    live = (1 - held + held * Math.min(1, x / 0.35)) * (1 + 0.5 * wander) * (1 - 0.45 * spent);
    spent = clamp((x - 0.62) / 0.38, 0, 1) ** 1.4 * clamp(since / 1.2, 0, 1);
    if (crack > 0) crack -= seconds;
    else if (since > 0.35 && luck.next() * 0.5 + 0.5 < seconds * life.cracks * (0.5 + 1.6 * spent + x)) { crack = 0.04 + 0.09 * (luck.next() + 1); jump = luck.next() > -0.2 ? life.up : -12; }
    const k = life.way.findLastIndex(([at], i) => x >= at && i + 1 < life.way.length), [a, from] = life.way[k], [b, to] = life.way[k + 1], y = clamp((x - a) / (b - a), 0, 1);
    return from + (to - from) * y * y * (3 - 2 * y) + (crack > 0 ? jump : 0) + 2.2 * wander - 1.5 * spent;
  }

  function looks() {
    const singing = left > 0 && wait <= 0;
    if (aimAt > 0 && t >= aimAt) { glide.goal = aimHz; aimAt = 0; }
    speaks();
    // (One note's gesture may end where the next one's does not begin.)
    for (const name in note.how) ask[name] = near(ask[name], asks(note.how[name], (t - behind) / note.n), swift);
    const { force, rock, grit, bright, open, air } = ask, hum = up(-ask.open), cloud = up(ask.apart), close = up(-ask.apart);
    if (note.breaks && t >= note.breaks) { crack = drawn(34, 0.09, 0.1); jump = note.leaps; note.breaks = 0; caught *= 0.5; }
    // (Only `force` says how loud: the others colour what there is, or a soft voice asked for several at once is gone.)
    // (Asked for more, one who sings gets another colour, and only a little louder: 3 or 4 dB either way, colour and all. Once it made him as much louder as a hard note
    // is than a soft one, and half as much again: from breath to breath of a line that `sings` he went up and down by 15 dB. Who screams has a throat that holds him.)
    // (And what makes him brighter, wider open or less breathy makes him louder too, by some 6 dB where a line asks for all of it at once: of that he takes back what
    // that much is. One who whispers has less of it.)
    push = throat ? 1 + (force > 0 ? 0.5 : 0.3) * force : 2 ** ((force > 0 ? how.lifts : 0.42) * force + (0.5 * air - 0.33 * open - 0.28 * bright) * how.takes * (1 - 0.5 * note.whisper));
    stands = near(stands, note.stands, firms);
    // (Less is a share of what there is: who sings softly already would be left with nothing.)
    strength = near(strength, clamp(note.force + 0.3 * force * (force < 0 ? Math.min(1, note.force / 0.8) : 1), 0, 1.15), firms);
    closes = grit > 0 ? how.closes + grit * up(0.9 - how.closes) : how.closes * (1 + grit);
    const firm = Math.min(1, strength), [first, slow] = mouth.swell, [rise, softly] = mouth.rise;
    // The breath comes up, and the folds catch in it; a strong one is there sooner. Then it still grows a while.
    press = near(press, singing ? near(first, 1, 1 - Math.exp(-(t / rate) / (slow - 0.12 * firm))) : 0, part(singing ? rise + softly * (1 - firm) : 0.055 * how.tail));
    caught = near(caught, singing ? 1 : 0, part(singing ? catches * (1.5 - 0.9 * firm) : 0.05 * how.tail));
    now.voice = near(now.voice, want.voice, soon); now.breath = near(now.breath, want.breath, soon); now.nose = near(now.nose, Math.max(want.nose, throat ? 0.45 * hum : hum), want.nose < now.nose ? leaves : soon); now.hiss = near(now.hiss, singing ? want.hiss : 0, soon);
    // Under the pitch lie a drift, an unrest, and once the note is held, the vibrato. (A breath that gives out lets it sag.)
    const heeds = 1 / (1 + cloud * lazy);
    glide.moves(seconds, stiff * heeds * heeds, 2 * moves * heeds);
    under *= rises;
    unrest = near(unrest, luck.next(), 0.09); wander = near(wander, luck.next(), 0.006);
    drift[0] = on(drift[0], drifts[0]); drift[1] = on(drift[1], drifts[1]);
    if (t > note.waits * (1 - 0.6 * up(rock))) glide.deep = near(glide.deep, (rock > 0 ? note.deep + rock * (0.25 + 0.5 * note.deep) : note.deep * (1 + rock)) * (1 + 3 * wander) * (1 - 0.8 * close), grows);
    const sway = glide.sways(often * (1 + uneven * 4 * unrest) * seconds);
    const restless = shakes * (1 - 0.8 * close);
    const choirDrift = how.loose > 0 ? (0.06 * sine(drift[0]) + 0.04 * sine(drift[1])) * (1 - 0.8 * close) : 0;
    let semis = glide.deep * sway - under + restless * 3 * unrest + restless * 1.2 * (sine(drift[0]) + sine(drift[1])) + choirDrift + note.bend * clamp((t / note.n - 0.3) / 0.6, 0, 1) + 2 * ask.pitch + cloud * (place + 0.5 * sine(drift[0])) - close * (off + note.noteOff);
    // (Broken into its upper register a voice is thin: the folds only touch.)
    const thin = !life && crack > 0 ? 1 : 0;
    if (life) semis += lives(); else if (thin) { crack -= seconds; semis += jump; }
    if (!singing) semis -= 0.5 * (1 - caught);
    f0 = glide.hz * 2 ** (semis / 12);
    const strong = clamp(strength * press * live, 0, 1.15);
    const breathy = clamp(whispered() + 0.45 * up(ask.air), 0, 1), damp = breathy > 0 ? Math.sqrt(breathy) : 0;
    opens(strong, breathy, damp);
    if (throat) { hp2.set(clamp(4 * f0, 600, 3200), 0.707); jetBp.set(clamp(jetAt * (1 + 0.12 * spent), 900, 7000), throat.jet[1]); }
    // Pressed harder, the folds shut faster and stay shut longer; before they catch and as they let go they only flutter.
    // In breathy or whispered voice an open glottis steepens the source tilt toward Rd 2.7 (Klatt and Klatt 1990).
    const rd = clamp(mouth.folds[0] - mouth.folds[1] * strong - (how.overtone ? 0.6 : 0) + 1.6 * (1 - caught) + 0.5 * now.breath + 0.8 * ask.air - 0.4 * ask.bright - 0.5 * up(grit) + 0.8 * thin + (breathy > 0 ? 1.15 * damp : 0), 0.4, 2.7);
    if (breathy > 0) {
      // Level voiced harmonics and broadband breath separately on the live tract so leaps never jump into a formant.
      const tilt = 1.8 + 1.8 * rd, snap = press < 0.01;
      let allV = 0, allN = 0;
      for (let k = 1; k <= 16 && k * f0 <= 5000; k++) {
        let p = k ** -tilt;
        for (let j = 0; j < 5; j++) { const { at, w } = rings[j], x = ((k * f0) / at) ** 2; p /= (1 - x) ** 2 + (x * w * w) / (at * at); }
        allV += p;
      }
      for (let f = 250; f <= 4500; f *= 1.38) {
        let p = 1;
        for (let j = 0; j < 5; j++) { const { at, w } = rings[j], x = (f / at) ** 2; p /= (1 - x) ** 2 + (x * w * w) / (at * at); }
        allN += p;
      }
      const goalV = clamp(1.6 / Math.sqrt(Math.max(allV, 1e-4)), 0.15, 2.5), goalN = clamp(4.8 / Math.sqrt(Math.max(allN, 1e-4)), 0.25, 2.5);
      even = snap ? goalV : near(even, goalV, evenly);
      evenN = snap ? goalN : near(evenN, goalN, evenly);
    } else {
      even = near(even, want.even, evenly);
      evenN = even;
    }
    // Up there a note is hardly more than one partial, and the mouth rings with it: its first ring stands on the note and pushes the second along before it, or leaves it far
    // behind. `evens` knows the vowel but not that: an "ah" on C7 was 15 dB over one on A4, an "ee" 10 under it.
    // (Whoever screams is torn before the mouth, and as loud as he can be.)
    const high = throat ? 0 : clamp(Math.log2(f0 / HIGH) / WITHIN, 0, 1);
    levels = 1;
    if (high > 0) {
      // (By the very numbers the mouth is run with: between two rings that stand close, half a hertz is a decibel.)
      let all = 0;
      for (let k = 1; k <= 8 && k * f0 < rate * 0.42; k++) {
        let p = k ** -2.2 * passes(collar, k * f0, rate);
        const w = (TAU * k * f0) / rate, [x, y, u, v] = [Math.cos(w), Math.sin(w), Math.cos(2 * w), Math.sin(2 * w)];
        for (const { g, b, c } of rings) p *= g ** 2 / ((1 - b * x - c * u) ** 2 + (b * y + c * v) ** 2);
        all += p;
      }
      levels = clamp(MIDDLE / (even * Math.sqrt(all)), 1e-5, 4) ** high;
    }
    const q = Math.min(lastUnder(SHAPES, rd), SHAPES.length - 2), reach = lastUnder(PARTIALS, (rate * 0.46) / f0);
    folds.one = waves[q][reach]; folds.two = waves[q + 1][reach]; folds.part = clamp((rd - SHAPES[q]) / (SHAPES[q + 1] - SHAPES[q]), 0, 1); folds.open = 0.35 + 0.18 * rd;
    loud = press * caught * even * (0.04 + 0.96 * (throat ? firm : Math.min(1, stands)) ** 2.2) * (1 + 0.05 * sway * Math.min(1, glide.deep)) * push * (1 - 0.35 * thin);
    if (how.loose > 0) loud *= 1 + 0.16 * sine(drift[1]) * (1 - 0.8 * close);
    if (high > 0) loud *= levels;
  }

  /** The mouth: it sets off gently and arrives gently. Sung high, it opens until it rings no lower than the note (Garnier and others 2010; Henrich and others 2011). */
  function opens(strong, breathy, damp) {
    // Singers tune R1 to f0 only in loud modal singing above ~480 Hz, not when whispering or breathing (Garnier and others 2010; Henrich and others 2011).
    const goes = part(want.quick), tuned = (breathy > 0 ? how.tune * (1 - damp) * clamp((f0 - 460) / 140, 0, 1) * clamp(strong / 0.5, 0, 1) : how.tune) * f0 * 0.98, slack = 1 + 0.5 * (1 - caught);
    const { open, bright } = ask, jaw = 1 + 0.41 * up(open), lips = 1 + 0.12 * bright;
    const astray = 0.9 * up(ask.apart) * (0.5 + 0.5 * sine(drift[1]));
    /** Where a ring lies: on the way to a vowel of his own, moved by jaw and lips, and by a jaw that shuts. */
    const lies = (ring, k) => near(near(ring.f, other[k] * ring.shift, astray) * (k ? lips : jaw), k < 3 ? HUM[k] * ring.shift : ring.f, (throat ? 0.55 : 0.9) * up(-open));
    for (const ring of rings) { ring.to = near(ring.to, ring.aim, goes); ring.f = near(ring.f, ring.to, goes); }
    const first = lies(rings[0], 0), lift = Math.max(0, tuned - first);
    // (Who sings overtones brings the second and the third ring together on one partial, and presses hard: Bergevin and others 2020.)
    if (how.overtone) { const partial = Math.round(clamp((rings[1].f * (1.05 + 0.3 * sine(drift[0]))) / f0, 6, 12)) * f0; pick = pick ? near(pick, partial, 0.03) : partial; }
    for (let k = 0; k < rings.length; k++) {
      const ring = rings[k];
      let at = lies(ring, k), wide = ring.wide * slack;
      if (k === 0) { at = Math.max(breathy > 0 ? at * (1 + 0.08 * breathy) : at, tuned); wide = ring.wide * (slack + 1.2 * now.nose) * (1 + lift / 700); }
      if (k === 1) at = Math.max(at + lift * 0.3, first + lift + 180);
      if (breathy > 0) wide += WIDE_OPEN[k] * damp;
      if (throat) wide *= throat.wide;
      if (how.overtone && k < 3) { at = k ? pick : 620; if (k) wide = 100; }
      at = Math.min(at * (1 + 0.03 * sine(drift[k & 1] + k * 0.21)), rate * 0.42);
      ring.at = at; ring.w = wide;
      const r = Math.exp((-Math.PI * wide) / rate);
      ring.c = -r * r; ring.b = 2 * r * Math.cos((TAU * at) / rate); ring.g = 1 - ring.b - ring.c;
    }
    // (Over the folds is a narrow collar that rings by itself, the more the harder one sings: by that a voice carries.)
    if (throat) {
      collar.set(epiAt, throat.epi[1], (how.ring * near(throat.epi[2], throat.epi[3], strong) + 11 * bright) * (1 - 0.9 * damp));
    } else {
      const [at, q, softest, hardest] = mouth.collar;
      collar.set(at * rings[3].shift, q, (how.ring * near(softest, hardest, strong) + 11 * bright) * (1 - 0.9 * damp));
    }
  }

  /** A period begins: each a little its own. */
  function begins() {
    const uneasy = rough * (1 + 2 * spent + 3 * up(ask.grit));
    shuts = (0.75 + 0.25 * luck.next()) * (note.whisper < 1 ? Math.min(0.97, closes * (1 + 0.3 * spent)) : 0);
    pulse = Math.max(0.02, 1 + 0.035 * uneasy * luck.next());
    // (Jitter: about half a hundredth of a period, much more where the folds are rough.)
    stray = 1 + 0.004 * uneasy * luck.next();
    // (In rough screams, glottal pulses cluster in groups of two to five: Nieto 2008; Anikin 2025.)
    if (throat) {
      const [mMin, mMax] = throat.macro;
      if (--macroLeft <= 0) { macroLeft = Math.min(mMax, mMin + Math.floor((luck.next() + 1) * 0.5 * (mMax - mMin + 1))); macroGain = 1; }
      else macroGain = Math.max(0.08, 1 - shuts * (0.5 + 0.35 * luck.next()));
    }
  }

  /** `n` frames of the folds and what the mouth makes of them, into `sung`. (One loop, its numbers all at hand: ring after ring took a third longer.) */
  function blows(n) {
    const { one, two, part, open } = folds, { machine, flaps } = how, tears = how.closes || closes, whisper = whispered(), step = f0 / rate, target = loud * now.voice, evened = evenN * levels;
    // (It hisses less the less it is pressed, as the voice does; a whisper is all there is of it.)
    const airy = (0.03 * how.breath * (1.6 - strength) + 0.1 * now.breath + 0.035 * spent + 0.02 * (1 - caught) + 0.8 * up(ask.grit)) * (1 - whisper) + 0.12 * whisper;
    const breath = airy * press * (0.1 + 0.9 * Math.min(1, throat ? strength : stands) ** (2.2 - 1.2 * whisper)) * push;
    const [r0, r1, r2, r3, r4] = rings, { g: g0, b: b0, c: c0 } = r0, { g: g1, b: b1, c: c1 } = r1, { g: g2, b: b2, c: c2 } = r2, { g: g3, b: b3, c: c3 } = r3, { g: g4, b: b4, c: c4 } = r4, { air } = mouth;
    let { y1: p0, y2: q0 } = r0, { y1: p1, y2: q1 } = r1, { y1: p2, y2: q2 } = r2, { y1: p3, y2: q3 } = r3, { y1: p4, y2: q4 } = r4;
    let { phase, level, dull, low, mid } = folds, strong = pulse, long = stray, shut = shuts;
    if (throat) {
      const flapStep = flapRate / rate, drive = throat.drive * 2 ** (1.8 * ask.grit), scale = 0.58 / Math.sqrt(drive);
      const angus = throat.angus * (1 - whisper) * (1 + 0.5 * up(ask.grit)), hpMix = throat.hpMix, slope = throat.slope, bypass = throat.air * air;
      const base = now.voice * press * (0.1 + 0.9 * Math.min(1, strength) ** 1.8) * evened * push * (1 + 0.7 * up(ask.grit) + 0.4 * spent) * (1 - whisper);
      const jetLevel = throat.jet[2] * base, rumLevel = (throat.rumble ?? 0) * base, rumStep = 1 - Math.exp((-TAU * 220) / rate);
      const cutStep = throat.cut ? 1 - Math.exp((-TAU * throat.cut) / rate) : 0, topStep = 1 - Math.exp((-TAU * 6000) / rate);
      let { flap, rumble, cut, top } = folds, mg = macroGain;
      for (let i = 0; i < n; i++) {
        phase += step * long;
        if (phase >= 1) { phase -= 1; if (!machine) { begins(); strong = pulse; long = stray; shut = shuts; mg = macroGain; } }
        level += (target - level) * steady;
        const x = phase * LONG, j = x | 0, r = x - j;
        const u = one[j] + (one[j + 1] - one[j]) * r, v = two[j] + (two[j + 1] - two[j]) * r;
        const w = (white[i] = noise.next());
        dull += (w - dull) * 0.45;
        rumble += (w - rumble) * rumStep;
        // Supraglottal ventricular / aryepiglottic logistic gate (Bailly and others 2014; Anikin 2025).
        flap = on(flap, flapStep * (1 + 0.55 * dull));
        const am = (1 - shut * (0.5 + 0.5 * soft(slope * sine(flap + 0.45)))) * (1 + 0.35 * shut);
        const raw = (u + (v - u) * part) * level * strong * mg * (1 - whisper);
        const br = (w - 0.6 * dull) * breath * evened * (whisper || phase < open ? 1 : 0.3);
        // Subharmonic roughness over 4*f0 (ANGUS: Arias and others 2020) and false-fold jet noise (Nomura and Funada 2007), clipped before the tract.
        const ySub = hp2.run(raw * (am - 1));
        jetBp.run(w);
        const jet = jetBp.band * jetLevel * (0.35 + 0.65 * am);
        let y = soft((raw * (1 - hpMix + hpMix * am) + angus * ySub + br * am + jet + rumble * rumLevel * am) * drive) * scale;
        if (cutStep) { cut += (y - cut) * cutStep; y -= cut; }
        let z = g0 * y + b0 * p0 + c0 * q0; q0 = p0; p0 = z;
        z = g1 * z + b1 * p1 + c1 * q1; q1 = p1; p1 = z;
        z = g2 * z + b2 * p2 + c2 * q2; q2 = p2; p2 = z;
        z = g3 * z + b3 * p3 + c3 * q3; q3 = p3; p3 = z;
        z = g4 * z + b4 * p4 + c4 * q4; q4 = p4; p4 = z;
        low += (y - low) * over;
        const high = y - low;
        mid += (high - mid) * over;
        top += ((high - mid) - top) * topStep;
        sung[i] = collar.run(z) + top * bypass;
      }
      folds.flap = flap; folds.rumble = rumble; folds.cut = cut; folds.top = top;
    } else {
      for (let i = 0; i < n; i++) {
        phase += step * long;
        if (phase >= 1) { phase -= 1; if (!machine) { begins(); strong = pulse; long = stray; shut = shuts; } }
        level += (target - level) * steady;
        // The false folds shut once in two pulses, over the second (Bailly and others 2010), an octave under it (`flaps`: 0); or, driven
        // too hard to keep step, as often as they ring by themselves, unevenly (2014). What passes them is torn, breath and all.
        let torn = 1;
        if (tears) { folds.flap = on(folds.flap, flaps ? (flaps / rate) * (1 + 0.6 * dull) : (step * long) / 2); torn = (1 - shut * (0.5 + 0.5 * sine(folds.flap + 0.45))) * (1 + 0.35 * shut); }
        const x = phase * LONG, j = x | 0, r = x - j;
        const u = one[j] + (one[j + 1] - one[j]) * r, v = two[j] + (two[j + 1] - two[j]) * r;
        const w = (white[i] = noise.next());
        dull += (w - dull) * 0.45;
        // (The breath hisses in the gap: while the folds are open.)
        const y = ((u + (v - u) * part) * level * strong * (1 - whisper) + (w - 0.6 * dull) * breath * evened * (whisper || phase < open ? 1 : 0.3)) * torn;
        let z = g0 * y + b0 * p0 + c0 * q0; q0 = p0; p0 = z;
        z = g1 * z + b1 * p1 + c1 * q1; q1 = p1; p1 = z;
        z = g2 * z + b2 * p2 + c2 * q2; q2 = p2; p2 = z;
        z = g3 * z + b3 * p3 + c3 * q3; q3 = p3; p3 = z;
        z = g4 * z + b4 * p4 + c4 * q4; q4 = p4; p4 = z;
        // (Over the fifth a throat rings on, a thousand Hz apart, too many to hear one: all of them at once.)
        low += (y - low) * over;
        const high = y - low;
        mid += (high - mid) * over;
        sung[i] = collar.run(z) + (high - mid) * air;
      }
    }
    r0.y1 = p0; r0.y2 = q0; r1.y1 = p1; r1.y2 = q1; r2.y1 = p2; r2.y2 = q2; r3.y1 = p3; r3.y2 = q3; r4.y1 = p4; r4.y2 = q4;
    folds.phase = phase; folds.level = level; folds.dull = dull; folds.low = low; folds.mid = mid;
  }

  /** What is there only now and then, one after another: the nose, a hiss, a torn throat, a scream's life. */
  function adds(n) {
    if (now.nose > 0.01) { nasal.set(900, 1.6, -16 * now.nose); for (let i = 0; i < n; i++) sung[i] = nasal.run(sung[i]); }
    const fizz = now.hiss * press * (0.2 + 0.5 * strength);
    for (let i = 0; i < n && (fizz > 1e-5 || now.burst > 1e-4); i++) { hiss.run(white[i] * (fizz + now.burst * strength)); now.burst -= now.burst * dies; sung[i] += hiss.band; }
    if (how.drive) { const drive = how.drive * 2 ** (2.5 * ask.grit); for (let i = 0; i < n; i++) sung[i] = soft(sung[i] * drive) / Math.sqrt(drive); }
    if (life) { let g = gain; for (let i = 0; i < n; i++) { g += (live - g) * dies; sung[i] *= g; } gain = g; }
  }

  return {
    sing,
    get busy() { return busy; },
    /** How ill a note suits him: best is one in his range that goes on from his last, and near it. */
    cost: (e) => (last.f === e.f ? Infinity : (last.f + last.n > e.f + joins ? 400 : 0) + 6 * Math.max(0, how.low - e.midi, e.midi - how.top) + 0.35 * Math.abs(e.midi - (how.low + how.top) / 2) + (follows(e) ? 0.6 * Math.abs(last.midi - e.midi) - 12 : 0)),
    /** Adds himself, so many times as loud; says how far his mouth is open, 0 to 1. */
    run(L, R, from, to, times) {
      for (let i = from; i < to;) {
        if (look === 0) { looks(); look = LOOK; }
        const n = Math.min(look, to - i);
        blows(n); adds(n);
        let high = peak;
        for (let k = 0; k < n; k++, i++) { const z = sung[k], y = Math.fround(z) * times; if (z > high) high = z; else if (-z > high) high = -z; L[i] += y * leftward; R[i] += y * rightward; }
        peak = high * 0.995;
        look -= n; t += n;
        if (wait > 0) { wait -= n; t = 0; } else if (left > 0) left -= n;
      }
      if (left <= 0 && press < 0.002 && peak < 1e-4) busy = false;
      return clamp(rings[0].f / 900, 0, 1);
    },
  };
}

// ---- Those who sing ----

const STRIP = { room: -13, echo: -20, duck: 0.15, cut: 90 };
/**
 * A player of these people, who share out the notes: `each` is how many take one, if they sing together.
 * `words` go round, one a note; without them all is sung on `vowel`. `vibrato`,
 * `scoop` and `breath` are times each one's own, `effort` the softest and hardest of all.
 */
const cast = (people, { words, vowel = "a", each, joins = 0.06, vibrato = 1, scoop = 1, breath = 1, effort, can = each ? SEVERAL : ALONE, ...strip }) => player(({ rate }) => {
  const touch = joins * rate, all = (words ?? [vowel]).map(read), times = 1 / Math.sqrt(each ?? 1);
  const singers = people.map((his) => ({ ...PLAIN, ...his })).map((his) => person(rate, touch, { ...his, vibrato: vibrato * his.vibrato, scoop: scoop * his.scoop, breath: breath * his.breath, effort: effort ?? his.effort }));
  const score = new Map(), seen = { pitch: 0, mouth: 0 };
  let count = 0;
  /** A note by its end and its pitch: so it is known again when one jumps into it. */
  const key = (e) => `${e.f + e.n} ${e.midi}`;
  const word = (e, i) => (e.tone && e.tone !== "whisper" && says(e.tone)) || all[i % all.length];
  return {
    seen, score, people: singers,
    ready(events) {
      // Notes of one moment say the same; a note slid into goes on with what was said, unless it has a word of its own.
      let last = null;
      for (const e of events) {
        if (last?.f === e.f) { score.set(key(e), last); continue; }
        const held = !!last?.slide && last.f + last.n >= e.f - touch;
        const goes = held && !e.tone, now = { ...e, held, goes, said: goes ? last.said : word(e, held ? 0 : count++) };
        if (last) last.next = now;
        score.set(key(e), now); last = now;
      }
    },
    note(e) {
      const { f, said, next, ...was } = score.get(key(e)), goes = was.goes || f !== e.f;
      // (Over notes slid into one another a syllable begins once, stays on its vowel, and ends once.)
      const end = said.at(-1), last = goes ? { on: [], vowels: end.vowels.slice(-1), off: end.off } : end;
      const sung = [...(goes ? [] : said.slice(0, -1)), next?.goes ? { ...last, off: [] } : last];
      const then = next && !next.held && next.f - (e.f + e.n) < touch ? next.said : null;
      seen.pitch = e.midi;
      const suited = singers.map((who) => ({ who, cost: who.cost(e) })).filter(({ cost }) => cost < Infinity).sort((a, b) => a.cost - b.cost);
      for (const { who } of suited.slice(0, each ?? 1)) who.sing(e, sung, then);
    },
    run(L, R, from, to) { for (const who of singers) if (who.busy) seen.mouth = who.run(L, R, from, to, times); },
  };
}, { ...STRIP, ...strip }, can);

/** A few of one kind (a chord needs as many), the first of them the one who sings a tune. */
const few = (how, many = 4, id = 3) => Array.from({ length: many }, (_, k) => ({ ...how, id: id + 7 * k, pan: k ? (k & 1 ? 0.25 : -0.25) : 0 }));

/** The kinds of voice: the range (midi), who it is, and how it stands. */
const TYPES = {
  soprano: { low: 60, top: 84, size: 0.98, trim: -10.5 }, alto: { low: 53, top: 76, size: 1.06, trim: -10.5 },
  tenor: { low: 48, top: 72, kind: "man", size: 0.96, ring: 0.8, octave: 3, trim: -8.5 }, bass: { low: 36, top: 64, kind: "man", size: 1.05, octave: 2, trim: -3.5 },
  treble: { low: 57, top: 84, size: 0.9, vibrato: 0.12, scoop: 0.4, breath: 1.7, effort: [0.15, 0.75], trim: -5.5, can: without(ALONE, "rock") },
};
/** One who sings alone: `soprano`, `alto`, `tenor`, `bass`, `treble`. Another `id` is another person. */
export const singer = (type = "soprano", { id, ...rest } = {}) => {
  const { octave, trim, can, ...his } = chosen(TYPES, type, "singer");
  return cast(few(his, 4, id), { level: -6, octave, trim, can, ...rest });
};

/** Many different people: `singers` on each note of a chord, of those `parts` that have it. */
export const choir = ({ parts = ["soprano", "alto", "tenor", "bass"], singers = 3, ...rest } = {}) => cast(parts.flatMap((name, p) => {
  const his = chosen(TYPES, name, "part");
  // (With all that moves them, those of a part are 23 to 31 cents apart; real ones 16 to 30: Cuesta and others 2018.)
  return Array.from({ length: singers }, (_, k) => ({
    ...his, id: 40 + 10 * p + k, slot: ((k + 0.5) / singers - 0.5) * 2, scoop: 0.35, loose: 19, late: 0.008 + 0.056 * ((k + 0.25 + 0.5 * own(p * 9 + k, 3)) / singers), catches: 1.8, spread: 1.8,
    pan: clamp(((p + 0.5) / parts.length - 0.5) * 0.65 + ((k + 0.5) / singers - 0.5) * 1.9, -0.92, 0.92),
  }));
}), { each: singers, vibrato: 0.2, effort: [0.12, 0.85], level: -9, trim: -3.5, octave: 3, room: -8, ...rest });

/** Low men on one note; with `undertone` the false folds sing along an octave under it, with `overtone` one partial whistles over it. */
export const monks = ({ singers = 4, undertone = true, overtone = false, ...rest } = {}) => cast(Array.from({ length: singers * 2 }, (_, k) => ({
  kind: "man", low: 30, top: 60, size: 1.08, id: 90 + k, vibrato: 0.1, scoop: 0.5, effort: [0.25, 0.8], loose: 11, late: 0.01 + 0.05 * own(k, 5), glide: 1.8, catches: 2, spread: 1.5,
  // (Against a Tuvan singer's partials, Bergevin and others 2020: 5 to 7 dB apart.)
  rough: undertone ? 3 : 1, closes: undertone ? 0.55 + 0.3 * own(k, 6) : 0, flaps: 0, overtone: overtone && k % singers === 0, pan: (((k * 3) % 8) / 7 - 0.5) * 1.1,
})), { vowel: "o", each: singers, level: -8, trim: overtone ? -11 : -1.5, octave: 2, room: -7, cut: 40, ...rest });

/** An old one who mostly whispers. */
export const witch = ({ voiced = 0.25, ...rest } = {}) => cast(
  few({ size: 0.97, whisper: 1 - voiced, old: 0.8, rough: 4, closes: 0.4, flaps: 0, vibrato: 0.7, scoop: 2, breath: 3, glide: 2.2, tune: 0 }), { level: -8, trim: 3.5, room: -9, echo: -14, cut: 150, ...rest });

/**
 * Screams rasp before the mouth: clustered pulses (Nieto 2008), ventricular logistic gating
 * (Bailly and others 2014; Anikin 2025), high-passed subharmonic grit over 4*f0 (Arias and
 * others 2020), false-fold jet noise (Nomura and Funada 2007) and epilaryngeal ring (Moisik
 * and Esling 2010). `shriek` tears high and cold, `fry` crackles dry and tight, `howl` holds
 * pitch, and `growl` lowers the larynx (tract 1.22x, ~18% lower formants). `way`: semitones
 * off the note, by the part of it that is over.
 */
const SCREAMS = {
  shriek: { octave: 5, trim: -7.7, vowel: "a", who: {
    size: 0.96, effort: [0.8, 1.1], vibrato: 0.45, scoop: 5, rough: 7.5, closes: 0.92, flaps: 67, breath: 14, tune: 0.47, ring: 1, catches: 0.55,
    throat: { macro: [2, 3], slope: 2.6, angus: 0.85, hpMix: 0.5, drive: 2, wide: 1.7, rumble: 2.1, cut: 0, jet: [2450, 0.7, 0.9], epi: [3100, 1.5, 4.5, 6.5], air: 0.9 },
    life: { cracks: 1.1, up: 5, way: [[0, -2], [0.12, 1], [0.6, 0], [1, -4]] },
  } },
  fry: { octave: 4, trim: -9.0, vowel: "a", who: {
    kind: "man", size: 0.93, effort: [0.75, 1.05], vibrato: 0.2, scoop: 3, rough: 9.5, closes: 0.88, flaps: 46, breath: 8, tune: 0.35, ring: 1, catches: 0.45,
    throat: { macro: [2, 5], slope: 3.8, angus: 0.95, hpMix: 0.3, drive: 2.4, wide: 2.48, rumble: 0, cut: 300, jet: [3975, 0.55, 1], epi: [1800, 1, 4, 7.5], air: 0.45 },
    life: { cracks: 0.65, up: 4, way: [[0, -1], [0.15, 0.5], [0.7, 0], [1, -3]] },
  } },
  howl: { trim: -6.3, vowel: "aou", who: {
    kind: "man", size: 0.98, effort: [0.6, 1], vibrato: 1.1, scoop: 6, rough: 1.5, closes: 0.1, flaps: 127, breath: 3.1, ring: 1,
    throat: { macro: [1, 1], slope: 1.2, angus: 0.12, hpMix: 0.12, drive: 1.15, wide: 1, rumble: 0, cut: 0, jet: [2000, 0.8, 0.08], epi: [2350, 1.2, 5.5, 10.5], air: 0.9 },
    life: { cracks: 0.35, up: 7, way: [[0, -5], [0.25, 0], [0.7, 0], [1, -9]] },
  } },
  growl: { octave: 3, trim: -5.0, vowel: "o", who: {
    kind: "man", size: 1.28, effort: [0.8, 1.1], vibrato: 0, scoop: 2, rough: 11.5, closes: 0.72, flaps: 56, breath: 10, tune: 0.25, ring: 0.85,
    throat: { macro: [3, 4], slope: 2.1, angus: 0.45, hpMix: 0.82, drive: 1.8, wide: 2.0, rumble: 0, cut: 240, jet: [1150, 0.75, 1.1], epi: [1125, 1.1, 3.5, 9], air: 0.45 },
    life: { cracks: 0.15, up: 3, way: [[0, 1], [0.2, 0], [0.8, -1], [1, -5]] },
  } },
};
/** What is left to ask of one at the top of his lungs. */
const FULL = without(SINGS, "rock", "bright");
/** One who screams: `shriek`, `fry`, `howl`, `growl`. Another `seed` (or `id`) is another throat. */
export const scream = (kind = "shriek", { id, seed, ...rest } = {}) => {
  const { who, ...his } = chosen(SCREAMS, kind, "scream");
  return cast(few(who, 2, seed ?? id ?? 3), { level: -7, echo: -14, cut: 120, can: FULL, ...his, ...rest });
};

/** A word thrown out short: `hey`, `yo`, `rewind`; another by a note's `tone`. */
export const shout = (word = "hey", { who = "man", ...rest } = {}) => cast(
  few({ kind: who, effort: [0.6, 1.1], vibrato: 0, scoop: 3, rough: 2.8, closes: 0.1, flaps: 0, catches: 0.45, glide: 0.6, tail: 0.3, drive: 1.4, life: { cracks: 0, up: 0, way: [[0, 1], [0.25, 2], [1, -5]] } }, 3),
  { words: [word].flat(), joins: 0.01, level: -6, trim: -12.5, octave: 3, echo: -18, cut: 130, ...rest });

/** What a cut voice says, and its trim alone and as a choir. */
const CUT = { ah: ["a", -12, -5], eh: ["e", -10, -5], ee: ["i", -9, -4], oh: ["o", -10, -5], oo: ["u", -9, -4] };
/** `voice(vowel)`: cut out of somewhere, or a small choir (`choir: true`) that holds. */
// (Cut so short and pressed as this one is, more breath is all edge and less weight: he needs more of a lift than others to be louder by it, and has more to take back when a line asks for all of him at once.)
export const voice = (said = "ah", { choir: many = false, ...rest } = {}) => {
  const [vowel, alone, together] = chosen(CUT, said, "vowel");
  if (many) return choir({ vowel, octave: 4, level: -8, trim: together, cut: 180, ...rest });
  return cast(few({ vibrato: 0.6, scoop: 1.6, catches: 0.5, tail: 0.5, effort: [0.3, 1], lifts: 0.88, takes: 1.6 }), { vowel, joins: 0.01, level: -8, trim: alone, echo: -16, duck: 0.2, cut: 180, ...rest });
};

/** (A synth has no folds to breathe through or to break.) */
const HOSE = without(SINGS, "air");
/** A synth sung into through a hose: `words` say what the mouth does. */
export const talkbox = ({ words = ["wa", "ya", "o", "we"], drive = 2.2, ...rest } = {}) => cast(
  few({ kind: "man", size: 0.95, machine: true, vibrato: 0.35, scoop: 0, rough: 0, breath: 0.3, catches: 0.4, glide: 0.5, tune: 0, effort: [0.7, 1], drive }), { words, level: -8, trim: -12.5, octave: 3, cut: 140, can: HOSE, ...rest });

// ---- What glides and never stops between two notes ----

/** What they can be asked for. */
const GLIDES = {
  force: "the hand by the loop, the weight of the bow: louder and fuller",
  rock: "how wide the hand trembles; -1 not at all",
  pitch: "off its note, up to two semitones",
};

/**
 * A hand in the air, a bow on a saw. `from`: semitones under a first note that it
 * begins at; `rise` and `fall` of its loudness (s); `rate`, `deep` and `swells` of
 * its vibrato; how much of the second to fourth partial it has; the bow's noise.
 */
class Wire {
  constructor(rate, how) {
    Object.assign(this, { rate, how, glide: new Glide(), noise: new Noise(how.seed), body: new Svf(rate), seen: { pitch: 0 } });
    // Seconds since it was silent, frames left of the note and until the next look, how hard it is; its loudness, the bow's, where in its period it is, its unrest.
    this.t = this.left = this.look = this.vel = this.level = this.rub = this.phase = this.stray = 0;
  }
  note({ midi, n, vel, how = {} }) {
    const { glide } = this;
    glide.goal = hz(midi);
    if (this.level < 0.002) { glide.hz = glide.goal * 2 ** (-this.how.from / 12); glide.going = glide.deep = this.t = 0; }
    this.left = this.long = n; this.asked = how; this.vel = vel; this.seen.pitch = midi;
    this.body.set(Math.min(glide.goal * 2.5, 9000), 0.6);
  }
  run(L, R, from, to) {
    const { rate, how, glide, noise, body } = this, { moves } = how, seconds = LOOK / rate, want = 0.25 + 0.75 * this.vel;
    if (this.left <= 0 && this.level < 1e-4) return;
    const rise = 1 - keep(how.rise * (1.3 - 0.6 * this.vel), rate), fall = keep(how.fall * clamp((440 / glide.hz) ** 0.4, 0.5, 1.5), rate), quick = 1 - keep(0.03, rate);
    for (let i = from; i < to; i++) {
      if (this.look-- <= 0) {
        this.look = LOOK - 1;
        glide.moves(seconds, moves * moves, 1.7 * moves);
        const [force, rock, off] = [this.asked.force, this.asked.rock, this.asked.pitch].map((gesture) => asks(gesture, 1 - this.left / this.long));
        this.stray = near(this.stray, noise.next(), 0.02);
        this.t += seconds;
        if (this.t > 0.15) glide.deep = near(glide.deep, how.deep * (1 + (rock > 0 ? 2 : 1) * rock) * (1 + 2 * this.stray), seconds * 4);
        const sway = glide.sways(how.rate * (1 + 0.6 * this.stray) * seconds);
        this.step = (glide.hz * 2 ** ((glide.deep * sway + 0.12 * this.stray + 2 * off) / 12)) / rate;
        this.swell = (1 + how.swells * sine(glide.turn + 0.2)) * 2 ** (0.9 * force);
      }
      const held = this.left-- > 0;
      if (held) this.level += (want * this.swell - this.level) * rise; else this.level *= fall;
      this.rub += ((held ? 1 : 0) - this.rub) * quick;
      this.phase = on(this.phase, this.step);
      const x = this.level, p = this.phase;
      // (Harder is fuller: each partial comes with the loudness.)
      let y = x * (sine(p) + how.two * x * sine(2 * p + 0.1) + how.three * x * sine(3 * p + 0.3) + how.four * x * x * sine(4 * p));
      if (how.bow) { body.run(noise.next()); y += body.band * how.bow * this.rub * want; }
      L[i] += y * 0.4; R[i] += y * 0.4;
    }
  }
}
const wire = (how, strip) => player(({ rate }) => new Wire(rate, how), { ...STRIP, level: -8, trim: -5, ...strip }, GLIDES);
/** A hand in the air by an aerial. */
export const theremin = (rest) => wire({ seed: 3, from: 1.5, rise: 0.07, fall: 0.06, moves: 26, rate: 6.1, deep: 0.45, swells: 0.12, two: 0.42, three: 0.2, four: 0.12, bow: 0 }, { room: -9, ...rest });
/** A bowed saw: bent to an S, one way of the blade sings, and goes on when the bow has left it (Shankar and others 2022). */
export const saw = (rest) => wire({ seed: 5, from: 0.8, rise: 0.13, fall: 0.3, moves: 17, rate: 5.4, deep: 0.38, swells: 0.18, two: 0.035, three: 0.05, four: 0.01, bow: 0.02 }, { octave: 5, room: -8, ...rest });
