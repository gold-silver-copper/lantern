// What has keys and strings: pianos, harpsichord, clavinet, and the electric
// piano's tines. A key's string is its partials, each rung by the push that sets
// it going; when the key comes up a damper falls on it.

import { Noise, Svf, clamp, hz, player, sine, soft } from "./dsp.js";
import { Bank, along, blow, own, strength } from "./struck.js";

/**
 * A piano as it is built, by the note (MIDI). The hammers' weights (kg), felt
 * (N/m^power) and how far a note's strings give (m/s a newton) began from `vau`'s
 * table, which names Chabassier, Chaigne and Joly (2013; not checked here); the rest is
 * fitted to a Steinway B and a Kawai, each struck from soft to hard.
 */
export const GRAND = {
  mass: [[21, 0.0125], [36, 0.0102], [53, 0.009], [60, 0.0085], [73, 0.0036], [91, 0.0038], [108, 0.003]],
  stiff: [[24, 1.31e10], [36, 1.31e10], [48, 1.91e10], [60, 4.9e10], [72, 2.15e11], [84, 1.24e12], [96, 4.88e12], [108, 9.94e12]],
  power: [[27, 2.4], [36, 2.27], [53, 2.4], [73, 2.6], [91, 3]],
  gives: [[27, 0.0425], [36, 0.0606], [53, 0.0725], [73, 0.0885], [91, 0.111]],
  // A soft stroke only meets the outer felt, which is so much softer (a power of the force).
  layer: [[24, 2.17], [36, 2.66], [48, 3.21], [60, 3.47], [72, 3.03], [84, 1.99], [96, 1.12], [108, 0.712]],
  // How stiff the strings are, and where along them the hammer lands.
  bends: [[21, 3e-4], [28, 1.6e-4], [36, 1.27e-4], [48, 1.6e-4], [60, 3.5e-4], [72, 9e-4], [84, 0.00305], [96, 0.009], [108, 0.018]],
  place: [[24, 0.122], [36, 0.121], [48, 0.12], [60, 0.12], [72, 0.119], [84, 0.118], [96, 0.0909], [108, 0.07]],
  // Seconds to -60 dB: while a note's strings move as one, and once they go against each other.
  prompt: [[24, 6.45], [36, 3.9], [48, 2.22], [60, 1.47], [72, 1.22], [84, 1.06], [96, 0.698], [108, 0.374]],
  after: [[24, 36.4], [36, 21.2], [48, 18.3], [60, 25.5], [72, 19.4], [84, 9.9], [96, 6.14], [108, 3.92]],
  // Over so many Hz they ring half as long.
  dulls: [[24, 10600], [36, 11500], [48, 7290], [60, 3120], [72, 2130], [84, 2620], [96, 2160], [108, 1370]],
  // How much of the stroke is left to ring on, and how far apart its strings are (cents).
  left: [[24, 0.341], [36, 0.297], [48, 0.25], [60, 0.226], [72, 0.172], [84, 0.102], [96, 0.092], [108, 0.12]],
  apart: 0.5,
  // What the board gives the air (Hz, a factor), and how uneven it is (dB).
  board: [[30, 0.0226], [60, 0.232], [120, 0.497], [250, 0.522], [500, 0.533], [1000, 0.39], [2000, 0.237], [4000, 0.11], [8000, 0.0486], [14000, 0.00666]],
  uneven: 2.69,
  // How hard the hammer knocks the wood, against its strings.
  knock: [[24, 12.5], [36, 13.5], [48, 14], [60, 10.9], [72, 7.52], [84, 5.36], [96, 2.33], [108, 0.928]],
  // A string stretches as it swings and pulls the bridge lengthwise by the square of it: the sums of its
  // partials are heard, most where the wire rings along its length (Hz). (Read from the same Steinway.)
  along: [[21, 850], [24, 930], [36, 1380], [48, 2230], [60, 3960]], phantom: [[24, 0.0026], [36, 0.0016], [48, 0.0026], [60, 0.045]],
  // And how loud its free ringing along its length is, an octave over that.
  clang: 0.0659,
  // With the pedal down the strings nobody struck answer.
  answers: 0.17,
  // The key on its bed.
  thud: 5.36e-4,
  // How far the scale is stretched, against a curve of 40 cents from end to end (Smith gives 45 and 60 for two Steinways; less here, to agree with other players).
  stretch: 0.75,
};
/** What an upright has otherwise: shorter strings, a smaller board, other felt (fitted to the C sharps of a Knight and the Cs of a Yamaha; over C7 to nothing). */
export const UPRIGHT = {
  // (No strings along their length nor sums of partials: not measured on one.)
  phantom: null, clang: 0, thud: 3.89e-4,
  board: [[30, 0.0671], [60, 0.0419], [120, 0.491], [250, 0.818], [500, 0.687], [1000, 0.386], [2000, 0.295], [4000, 0.139], [8000, 0.11], [14000, 0.00873]],
  uneven: 0.5,
  stiff: [[24, 5.84e9], [36, 1.05e9], [48, 4.33e9], [60, 2.83e10], [72, 6.92e10], [84, 3.72e11], [96, 2.11e12], [108, 1.6e13]],
  layer: [[24, 2.69], [36, 2.12], [48, 3.34], [60, 1.19], [72, 1.39], [84, 2.17], [96, 1.75], [108, 0.3]],
  prompt: [[24, 8], [36, 0.929], [48, 3.69], [60, 2.59], [72, 0.775], [84, 0.511], [96, 0.3], [108, 0.859]],
  after: [[24, 21.8], [36, 16.1], [48, 18.7], [60, 10.6], [72, 7.26], [84, 5.3], [96, 10.3], [108, 1]],
  dulls: [[24, 2230], [36, 13800], [48, 14000], [60, 5100], [72, 1510], [84, 9910], [96, 1200], [108, 3460]],
  left: [[24, 0.6], [36, 0.352], [48, 0.146], [60, 0.514], [72, 0.431], [84, 0.203], [96, 0.485], [108, 0.0502]],
  knock: [[24, 8.93], [36, 2.86], [48, 9.21], [60, 10], [72, 9.22], [84, 23.4], [96, 13.2], [108, 0.737]],
};

/** The board knocked by every hammer: resonances between a Steinway B's partials (Hz, s to -60 dB, level). */
const WOOD = [[61, 0.67, 0.35], [76, 0.8, 0.9], [96, 0.76, 0.6], [113, 0.95, 0.64], [153, 0.54, 0.35], [176, 0.7, 0.32], [216, 0.55, 0.48], [246, 0.7, 0.36], [303, 0.57, 0.88], [349, 0.4, 0.94], [407, 0.34, 1.23], [478, 0.38, 1.01], [567, 0.4, 1.13], [621, 0.3, 1.26], [742, 0.28, 1.6], [893, 0.24, 1.6], [1087, 0.2, 2.5], [1342, 0.17, 2.5], [1690, 0.14, 3.5], [2130, 0.11, 3.5]];

/** How loud keys are voiced: the top, soon gone, is let down a little. */
const EVEN = [[21, 0.9], [60, 1], [84, 0.8], [108, 0.45]];
const KNOCK = 1.25e-4;
/** How well a low pitch is heard, against a high one. */
const hearing = (f) => (f * f) / (f * f + 14000);

/** Cents a tuner stretches the scale by, that its octaves do not beat. */
const stretched = (m) => (m < 60 ? -18 * ((60 - m) / 39) ** 2 : 22 * ((m - 60) / 48) ** 2);
/** Hills and dips a board has, the same for every note: dB at a pitch, about `by`. */
function hills(f, by) {
  const x = 9 * Math.log2(f / 25), k = Math.floor(x), t = x - k, s = t * t * (3 - 2 * t);
  return by * 1.7 * (own(k, 5) * (1 - s) + own(k + 1, 5) * s);
}

/**
 * A grand piano; `worn` (0 to 1, or true) makes it an upright that has seen
 * better days, that far out of tune. With `pedal` the dampers stay up until the
 * next chord is struck. `own` changes how it is built.
 */
export const piano = ({ worn = 0, pedal = false, own: built = {}, ...strip } = {}) => player(({ rate }) => {
  const it = { ...GRAND, ...(worn ? UPRIGHT : {}), ...built }, off = clamp(Number(worn), 0, 1);
  const wood = new Bank(WOOD.length), knocks = new Float64Array(4096), felt = new Noise(77);
  const [sumL, sumR, oneL, oneR, drive] = [0, 1, 2, 3, 4].map(() => new Float64Array(4096));
  for (const [f, t, a] of WOOD) wood.add(rate, f, t, 1, a * (1 + 0.3 * own(f)), a * (1 - 0.3 * own(f)));
  const keys = [];
  let [last, thud, dull, quiet] = [-1e9, 0, 0, 1e9];
  // Every string from E1 up by its lowest partial, a little off the scale as they all are: free while the pedal is down.
  const free = pedal ? new Bank(80) : null;
  for (let m = 28; free && m < 100; m++) {
    const f = hz(m + (it.stretch * stretched(m) + 1.5 * own(m, 7) + off * 9 * own(m, 1)) / 100), a = along(it.board, f) * 10 ** (hills(f, it.uneven) / 20), x = 0.6 * own(m, 8);
    // (The heavy ones low down hardly move for what the bridge gives them.)
    free.add(rate, f, along(it.after, m) * 0.7, (f * f) / (f * f + 160000), a * (1 - x), a * (1 + x));
  }

  /** The strings of a key, still. */
  function strings(m) {
    const cents = it.stretch * stretched(m) + off * 9 * own(m, 1), f = hz(m + cents / 100);
    const b = along(it.bends, m), place = along(it.place, m);
    const [prompt, after, dulls, left] = [it.prompt, it.after, it.dulls, it.left].map((t) => along(t, m));
    const bank = new Bank(240), side = clamp((m - 64) / 44, -1, 1) * 0.3, rung = [];
    for (let k = 1; k <= 110; k++) {
      const at = f * k * Math.sqrt((1 + b * k * k) / (1 + b));
      if (at > 15000) break;
      const heard = along(it.board, at) * 10 ** (hills(at, it.uneven) / 20) * (k & 1 ? 1 : -1);
      const push = Math.sin(Math.PI * k * place), lose = 1 / (1 + (at / dulls) ** 1.2);
      const x = side + 0.3 * own(m, k + 40), a = left * 10 ** (0.35 * own(m, k + 200));
      const [l, r] = [heard * (1 - x), heard * (1 + x)];
      if (k < 40) rung.push([at, push * heard * hearing(at)]);
      bank.add(rate, at, prompt * lose * (1 + 0.25 * own(m, k + 80)), push, l, r);
      if (k > 44) continue;
      // (What two strings do against each other stays on them, and beats with the rest.)
      bank.add(rate, at * 2 ** (((it.apart + off * 5) * own(m, k % 3 + 300) + 0.1 * own(m, k + 400)) / 1200), after * lose * (1 + 0.3 * own(m, k + 120)), push * a, l, r);
    }
    const ring = it.phantom && m < 66 ? new Bank(4) : null;
    if (ring) {
      const at = along(it.along, m), by = along(it.phantom, m) * along(it.board, at) * 0.0045 * at;
      ring.add(rate, at, 0.01, by * 2, 1 - side, 1 + side); ring.add(rate, at * 1.5, 0.008, by * 0.8, 1 - side, 1 + side);
      if (it.clang) bank.add(rate, at * (2.02 + 0.1 * own(m, 9)), 3.5, it.clang * Math.sin(Math.PI * place * 6), 0.4 * (1 - side), 0.4 * (1 + side));
    }
    return { m, f, bank, ring, place, rung, knock: along(it.knock, m), force: null, at: 0, left: 0, down: false, off: false };
  }
  function strike(key, e) {
    const { m, f } = key, vel = clamp(e.vel, 0.02, 1);
    const round = rate / f, near = Math.max(1, Math.round(round * key.place));
    const force = blow({
      speed: 4.5 * vel ** 1.2, mass: along(it.mass, m), power: along(it.power, m),
      stiff: along(it.stiff, m) * vel ** along(it.layer, m) * (1 + 0.12 * own(e.f % 9973, 3)),
      gives: along(it.gives, m), near, far: Math.max(1, Math.round(round) - near),
    }, rate);
    // How hard is hard enough is what a pianist knows of every key: at one force all are as loud (a Kawai's are, within 4 dB).
    let loud = 0;
    for (const [at, a] of key.rung) loud += (a * strength(force, at, rate)) ** 2;
    const by = (0.34 * vel ** 1.75 * along(EVEN, m)) / Math.sqrt(loud);
    for (let i = 0; i < force.length; i++) force[i] *= by;
    // (A key struck again is the same strings: what sounds goes on under the hammer, a little less.)
    for (let k = 0; k < key.bank.n; k++) { key.bank.re[k] *= 0.6; key.bank.im[k] *= 0.6; }
    // (And it never meets a note's three strings twice alike: a decibel more of this partial, less of that.)
    key.bank.wake(0.1, (e.f % 9973) + m);
    Object.assign(key, { force, at: 0, left: e.n, down: true, off: false });
    thud = Math.max(thud, it.thud * key.knock * vel ** 3);
  }
  return {
    note(e) {
      if (pedal && e.f - last > 0.03 * rate) {
        for (const k of keys) if (!k.down) lift(k);
        // (The dampers brush all of them on the way.)
        for (let k = 0; k < free.n; k++) { free.re[k] *= 0.25; free.im[k] *= 0.25; }
      }
      last = e.f;
      // (Strings that have gone still, or been damped, are set up anew.)
      let key = keys.find((k) => k.m === e.midi && !k.off && k.bank.n > 0);
      if (!key) { key = strings(e.midi); keys.push(key); }
      strike(key, e);
      if (keys.length > 40) { const old = keys.find((k) => !k.off && k !== key); if (old) { old.off = true; old.bank.damp(rate, 0.1); } }
    },
    run(L, R, from, to) {
      const n = to - from;
      let on = 0;
      if (!keys.length && thud < 1e-7 && (quiet += n) > rate * 2 && !free?.n) return;
      if (keys.length) quiet = 0;
      sumL.fill(0, 0, n); sumR.fill(0, 0, n);
      for (const key of keys) {
        const { force, bank, ring } = key;
        if (key.at < force.length) for (let i = 0, k = Math.min(n, force.length - key.at); i < k; i++) knocks[i] += force[key.at + i] * key.knock;
        if (ring) {
          oneL.fill(0, 0, n); oneR.fill(0, 0, n);
          bank.run(force, key.at, oneL, oneR, 0, n);
          for (let i = 0; i < n; i++) { const y = oneL[i] + oneR[i]; drive[i] = y * y; sumL[i] += oneL[i]; sumR[i] += oneR[i]; }
          ring.run(drive, 0, sumL, sumR, 0, n);
        } else bank.run(force, key.at, sumL, sumR, 0, n);
        key.at += n;
        if (key.down && (key.left -= n) <= 0) { key.down = false; if (!pedal) lift(key); }
        if ((key.at & 1023) < n && key.at > force.length) bank.rest();
        if (bank.n) keys[on++] = key;
      }
      keys.length = on;
      if (free) {
        const by = it.answers * 0.0011;
        for (let i = 0; i < n; i++) drive[i] = (sumL[i] + sumR[i] + knocks[i] * KNOCK * 0.2) * by;
        free.run(drive, 0, sumL, sumR, 0, n);
      }
      for (let i = 0; i < n; i++) { dull += (felt.next() * thud - dull) * 0.03; knocks[i] = knocks[i] * KNOCK + dull; thud *= 0.9985; }
      wood.run(knocks, 0, sumL, sumR, 0, n);
      knocks.fill(0, 0, n);
      for (let i = 0; i < n; i++) { L[from + i] += sumL[i]; R[from + i] += sumR[i]; }
    },
  };
  /** Its damper falls: the bass rings on for half a second, and the top has none. */
  function lift(key) {
    if (key.m >= 90 || key.off) return;
    key.off = true;
    key.bank.damp(rate, 0.5 * 2 ** (-(key.m - 21) / 45), 1500);
  }
}, { octave: 4, level: -5, trim: worn ? 6.3 : pedal ? 3.6 : 7.1, room: -16, ...strip });

// ---- Harpsichord ----

/**
 * A harpsichord by the note, after recordings of five of them. A quill bends the
 * string and slips off: every partial at once, each by how far the string is off its
 * rest there. It lets go at one force however the key is struck.
 */
export const HARPSICHORD = {
  bends: [[29, 2.5e-4], [48, 1e-4], [60, 6e-5], [76, 6e-5], [101, 2.5e-4]],
  prompt: [[29, 13.5], [48, 8.35], [60, 4.72], [72, 2.41], [84, 1.23], [101, 0.975]],
  after: [[29, 18.4], [48, 16.8], [60, 11.9], [72, 6.73], [84, 3.63], [101, 2.44]],
  dulls: [[29, 3490], [48, 3890], [72, 4670], [89, 5600]],
  left: 0.106, apart: 0.5,
  board: [[40, 0.0721], [90, 0.36], [180, 1.01], [400, 1.43], [900, 0.247], [2000, 0.916], [4000, 0.447], [8000, 1.34], [14000, 1.01]],
  uneven: 1.21, knock: 1, slip: 4.45e-5,
  // Leather on the strings: how much of their ring it leaves, and over what pitch (Hz) hardly any.
  cloth: 0.75, muffles: 2500,
  // How loud the quill scrapes along the wire before it slips (best of six on a Flemish and a French one).
  scrape: 0.2,
};
/** Its registers: octaves up, where along the string the quill plucks, seconds after the first, how loud. */
const JACKS = {
  front: [[1, 0.1, 0, 1]],
  back: [[1, 0.17, 0, 1]],
  both: [[1, 0.17, 0, 0.75], [1, 0.1, 0.004, 0.75]],
  full: [[1, 0.17, 0, 0.7], [1, 0.1, 0.004, 0.7], [2, 0.13, 0.008, 0.5]],
  lute: [[1, 0.1, 0, 1]],
};
const CASE = [[95, 0.5, 0.7], [142, 0.4, 0.9], [203, 0.35, 1], [275, 0.35, 0.5], [418, 0.3, 0.5], [552, 0.3, 0.6], [711, 0.25, 0.8], [1020, 0.16, 1], [1610, 0.1, 1.2], [2750, 0.05, 1.3]];

/** `stop`: `front` (bright), `back` (rounder), `both`, `full` (and one an octave up), or `lute` (leather on the strings). */
export const harpsichord = ({ stop = "back", own: built = {}, ...strip } = {}) => player(({ rate }) => {
  const jacks = JACKS[stop];
  if (!jacks) throw new RangeError(`no stop "${stop}" (there are ${Object.keys(JACKS).join(", ")})`);
  const it = { ...HARPSICHORD, ...built }, lute = stop === "lute";
  const wood = new Bank(CASE.length), noise = new Noise(31), knocks = new Float64Array(4096), keys = [];
  for (const [f, t, a] of CASE) wood.add(rate, f, t, 1, a * (1 + 0.3 * own(f)), a * (1 - 0.3 * own(f)));
  // The slip off the quill: a push some twentieth of a millisecond long.
  // Before that it scrapes along the wire as it bends it (`scrape`), the harder the nearer it is to slipping.
  const slips = Math.max(2, Math.round((lute ? 2 : 1) * it.slip * 2 * rate)), bends = it.scrape ? Math.round(0.003 * rate) : 0;
  const slip = Float64Array.from({ length: bends + slips }, (_, i) => (i < bends ? (it.scrape * noise.next() * (i / bends) ** 2) / slips : (1 - Math.cos((2 * Math.PI * (i - bends + 0.5)) / slips)) / slips));
  let [tap, soft_, still] = [0, 0, 1e9];

  function strings(m, [times, place, late, loud]) {
    const f = hz(m + 0.013 * own(m, times * 10 + place * 100)) * times, high = m + (times > 1 ? 12 : 0), b = along(it.bends, high), bank = new Bank(200);
    const many = jacks.length > 1, [prompt, after, dulls] = [it.prompt, it.after, it.dulls].map((t) => along(t, high)), side = clamp((m - 60) / 50, -0.5, 0.5) * 0.5;
    for (let k = 1; k <= (many ? 70 : 110); k++) {
      const at = f * k * Math.sqrt((1 + b * k * k) / (1 + b));
      if (at > (many ? 9500 : 14000)) break;
      const heard = (loud * along(it.board, at) * 10 ** (hills(at, it.uneven) / 20) * (k & 1 ? 1 : -1)) / k ** 0.5;
      const push = Math.sin(Math.PI * k * place) / k ** 0.5, lose = (lute ? it.cloth / (1 + (at / it.muffles) ** 1.2) : 1) / (1 + (at / dulls) ** 1.2), x = side + 0.3 * own(m, k + 40);
      bank.add(rate, at, prompt * lose * (1 + 0.3 * own(m, k + 80)), push, heard * (1 - x), heard * (1 + x));
      // (Two strings at one pitch are each other's: one alone has only its own two ways of swinging.)
      if (!many && k < 40) { const a = it.left * 10 ** (0.35 * own(m, k + 200)); bank.add(rate, at * 2 ** ((it.apart * own(m, k + 300)) / 1200), after * lose, push * a, heard * (1 - x), heard * (1 + x)); }
    }
    return { bank, wait: Math.round(late * rate), force: null, at: 0 };
  }
  return {
    note(e) {
      let key = keys.find((k) => k.m === e.midi && !k.off);
      if (!key) { key = { m: e.midi, off: false, sets: jacks.map((j) => strings(e.midi, j)) }; keys.push(key); }
      const force = (0.82 + 0.18 * e.vel) * (1 + 0.06 * own(e.f % 9973, e.midi));
      key.left = e.n;
      key.sets.forEach((s, k) => { s.bank.wake(0.06, (e.f % 9973) + e.midi + k); s.at = -Math.round(jacks[k][2] * (1.3 - 0.6 * e.vel) * rate) - (bends ? 0 : Math.round(0.003 * rate)); s.force = slip.map((v) => v * force * 0.5); });
      // (The key and its jack are heard in the wood before the string is.)
      tap = Math.max(tap, 0.0035 * (0.5 + e.vel) * it.knock);
    },
    run(L, R, from, to) {
      const n = to - from;
      let kept = 0;
      for (const key of keys) {
        let any = false;
        for (const s of key.sets) {
          let i = from;
          if (s.at < 0) { const wait = Math.min(-s.at, n); s.bank.run(null, 0, L, R, from, from + wait); s.at += wait; i += wait; }
          if (i < to) { for (let k = i, j = s.at; k < to && j < s.force.length; k++, j++) knocks[k - from] += s.force[j] * 0.006 * it.knock; s.bank.run(s.force, s.at, L, R, i, to); s.at += to - i; }
          if (s.at < s.force.length || (s.at & 1023) >= n || s.bank.rest()) any = true;
        }
        if (!key.off && (key.left -= n) <= 0) {
          key.off = true; tap = Math.max(tap, 0.005 * it.knock);
          // (The jack falls back past the string and its cloth lands on it.)
          for (const s of key.sets) s.bank.damp(rate, 0.12 * 2 ** (-(key.m - 60) / 30), 2500);
        }
        if (any) keys[kept++] = key;
      }
      keys.length = kept;
      still = kept || tap > 1e-5 ? 0 : still + n;
      if (still > rate) return;
      for (let i = 0; i < n; i++) { soft_ += (noise.next() * tap - soft_) * 0.3; tap *= 0.9975; knocks[i] += soft_; }
      wood.run(knocks, 0, L, R, from, to);
      knocks.fill(0, 0, n);
    },
  };
}, { octave: 4, level: -6, trim: { front: 2.7, back: 0, both: 1.9, full: 2.2, lute: 5.1 }[stop], room: -15, ...strip });

// ---- Clavinet ----

/**
 * A clavinet: a rubber tip throws the string on an anvil and is its end from then on,
 * so it sets out swinging whole about its far end. Two pickups hear it, one by the
 * bridge (`thin`) and one further in (`round`), and a small amp; when the key comes
 * up, yarn round the string stills it at once.
 */
export const clavinet = ({ thin = 1, round = 0.5, drive = 0.4, ...strip } = {}) => player(({ rate }) => {
  const keys = [], noise = new Noise(14), [low, peak, block] = [new Svf(rate), new Svf(rate), new Svf(rate)];
  low.set(5200, 0.7); peak.set(1700, 0.9); block.set(70, 0.7);
  const [mix, other] = [new Float64Array(4096), new Float64Array(4096)];
  let [tap, dull, still] = [0, 0, 1e9];
  return {
    note(e) {
      const m = e.midi, f = hz(m + 0.02 * own(m, 1)), long = Math.max(0.12, 0.977 - 0.01329 * (m - 29)), b = along([[29, 9e-5], [60, 4e-5], [88, 1e-4]], m), bank = new Bank(110);
      const rings = along([[29, 7], [48, 5], [60, 3.6], [72, 2.2], [88, 1.2]], m), sharp = 450 * (9000 / 450) ** clamp(e.vel, 0, 1), loud = e.vel ** 1.3 * 0.55;
      // (The same key again is the same string: what it was doing ends as it is thrown.)
      for (const k of keys) if (k.m === m && !k.off) { k.off = true; k.bank.damp(rate, 0.03); }
      for (let k = 1; k <= 100; k++) {
        const at = f * k * Math.sqrt((1 + b * k * k) / (1 + b));
        if (at > 13000) break;
        const hears = thin * Math.sin((Math.PI * k * 0.04) / long) + round * Math.sin((Math.PI * k * 0.12) / long);
        const a = (loud * hears * (1 + 0.12 * own(m + e.f % 97, k))) / k / (1 + (at / sharp) ** 2) ** 0.75;
        bank.add(rate, at, (rings * (1 + 0.25 * own(m, k + 50))) / (1 + (at / 2600) ** 1.1), 1, a * 2.4, 0);
      }
      keys.push({ m, bank, at: 0, left: e.n, off: false });
      if (keys.length > 14) { const old = keys.find((k) => !k.off); if (old) { old.off = true; old.bank.damp(rate, 0.05); } }
      tap = Math.max(tap, 0.03 * e.vel);
    },
    run(L, R, from, to) {
      const n = to - from;
      mix.fill(0, 0, n);
      let kept = 0;
      for (const key of keys) {
        key.bank.run(ONCE, key.at, mix, other, 0, n);
        key.at += n;
        if (!key.off && (key.left -= n) <= 0) { key.off = true; key.bank.damp(rate, 0.09 * 2 ** (-(key.m - 60) / 40), 3000); tap = Math.max(tap, 0.02); }
        if ((key.at & 1023) >= n || key.bank.rest()) keys[kept++] = key;
      }
      keys.length = kept;
      still = kept ? 0 : still + n;
      if (still > rate * 0.3) return;
      const push = 0.5 + 2 * drive, even = 1 / push ** 0.75, lean = soft(0.15);
      for (let i = 0; i < n; i++) {
        dull += (noise.next() * tap - dull) * 0.12; tap *= 0.998;
        low.run(mix[i] + dull); peak.run(low.low);
        block.run((soft((low.low + peak.band * 0.5) * push + 0.15) - lean) * even);
        const y = block.high;
        L[from + i] += y; R[from + i] += y;
      }
    },
  };
}, { octave: 3, level: -6, trim: -5.6, room: -20, ...strip });
const ONCE = Float64Array.of(1);

// ---- Electric piano ----

/**
 * The tines of an electric piano, measured on a 1977 Mark I: how far a tine's tip
 * swings before its pickup struck as hard as can be (in widths of the pickup's field),
 * how far off its middle it rests, how long it rings, where its second mode is and how
 * long that rings.
 */
export const TINES = {
  reach: [[28, 3.8], [40, 3.5], [50, 2.4], [59, 1.8], [65, 0.95], [71, 0.62], [76, 0.42], [81, 0.27], [86, 0.19], [96, 0.13], [103, 0.09]],
  rests: [[28, 1.27], [40, 0.798], [50, 0.77], [62, 0.612], [76, 0.536], [91, 0.508]],
  rings: [[28, 33.8], [40, 23.8], [50, 24.2], [65, 16.8], [76, 5.06], [86, 8.25], [96, 2.1]],
  second: [[28, 7.7], [50, 7.35], [76, 7.3], [86, 6.5], [96, 6.27]],
  bell: [[28, 3], [65, 1.46], [76, 0.139], [91, 0.118]],
  // How strongly a stroke rings that second mode, and how long the rubber lies on the tine (s at 1 m/s).
  chime: [[28, 0.0976], [60, 1.89], [86, 3]],
  lies: [[28, 0.006], [60, 0.00237], [86, 4.86e-4]],
  // The wooden harp they are screwed to (Hz, s to -60 dB, level).
  harp: [[60, 3.07, 0.00542], [84, 1.76, 0.0114], [152, 0.652, 0.0205], [310, 0.236, 0.0269]],
};
/** The field through a coil with the tip `w` widths off its middle. */
const field = (w) => 1 / (1 + w * w);

/**
 * An electric piano: rubber hammers on steel tines before magnetic pickups. All its
 * bark is that field's: a tine struck hard swings right through it. `bark` is how close
 * the pickups stand, `tremolo` how far it swings from side to side, `pedal` keeps the dampers up.
 */
export const epiano = ({ bark = 1, tremolo = 0.4, speed = 4.8, drive = 0.3, chime = 1, pedal = false, own: built = {}, ...strip } = {}) => player(({ rate }) => {
  const it = { ...TINES, ...built }, harp = new Bank(8), knocks = new Float64Array(4096);
  for (const [f, t, a] of it.harp) harp.add(rate, f, t, 1, a, 0);
  const keys = [], noise = new Noise(23), [thud, tone] = [new Svf(rate), new Svf(rate)], [tip, none, mix] = [0, 1, 2].map(() => new Float64Array(4096));
  thud.set(110, 1.2); tone.set(9000, 0.7);
  let [turn, knock, land, last, still] = [0, 0, 0, -1e9, 1e9];
  return {
    note(e) {
      const m = e.midi, f = hz(m + 0.03 * own(m, 4)), vel = clamp(e.vel, 0.02, 1);
      if (pedal && e.f - last > 0.03 * rate) for (const k of keys) if (!k.down) lift(k);
      last = e.f;
      let key = keys.find((k) => k.m === m && !k.off);
      const reach = along(it.reach, m) * bark, rests = along(it.rests, m) + 0.28 * own(m, 3) * 0.6, second = along(it.second, m) * (1 + 0.012 * own(m, 5)), rings = along(it.bell, m);
      if (!key) {
        const bank = new Bank(6);
        bank.add(rate, f, along(it.rings, m) * (1 + 0.2 * own(m, 2)), 1, 1, 0);
        // (Struck near its root, the rod's higher ways of swinging: a bell for a moment.)
        const bell = along(it.chime, m) * chime;
        for (const [ratio, a, t] of [[1, 1, 1], [2.68, 0.45, 0.45], [4.95, 0.2, 0.2]]) bank.add(rate, f * second * ratio, rings * t, a * bell * (1 + 0.3 * own(m, ratio * 9)), 1, 0);
        // How loud it would be: what a technician evens between the keys.
        let [sum, was] = [0, field(-rests)];
        for (let i = 1; i <= 48; i++) { const now = field(0.7 * reach * sine(i / 48) - rests); sum += (now - was) ** 2; was = now; }
        key = { m, bank, reach, rests, even: (Math.sqrt(sum / 48) * 7.6) ** -0.7, flux: field(-rests), dc: 0, per: rate / (2 * Math.PI * f), was: 0 };
        keys.push(key);
      }
      // (No two strokes meet the rubber alike, nor quite where the last did.)
      const id = (e.f % 9973) + m, lies = along(it.lies, m) * (1 + 0.12 * own(id, 1)), mass = 0.012;
      key.bank.wake(0.12, id);
      const force = blow({ speed: SPED * vel, mass, power: 2.4, stiff: (3.4 * mass) / (2 * (lies / 2.9) ** 3.4), gives: 0, longest: 0.02 }, rate);
      const by = (reach * vel ** 1.1) / strength(force, f, rate);
      for (let i = 0; i < force.length; i++) force[i] *= by;
      Object.assign(key, { force, at: 0, left: e.n, down: true, off: false });
      if (keys.length > 24) { const old = keys.find((k) => !k.down && !k.off); if (old) lift(old); }
      knock = Math.max(knock, vel * vel * 0.02);
    },
    run(L, R, from, to) {
      const n = to - from;
      mix.fill(0, 0, n);
      let kept = 0;
      for (const key of keys) {
        tip.fill(0, 0, n);
        for (let i = 0, j = key.at; i < n && j < key.force.length; i++, j++) knocks[i] += key.force[j] / key.reach;
        key.bank.run(key.force, key.at, tip, none, 0, n);
        let { flux, dc } = key;
        const { rests, per, even } = key;
        for (let i = 0; i < n; i++) {
          const now = field(tip[i] - rests), y = (now - flux) * per;
          flux = now; dc += (y - dc) * 0.002;
          mix[i] += (y - dc) * even;
        }
        key.flux = flux; key.dc = dc; key.at += n;
        if (key.down && (key.left -= n) <= 0) { key.down = false; if (!pedal) lift(key); }
        if ((key.at & 1023) >= n || key.at < key.force.length || key.bank.rest(1e-10)) keys[kept++] = key;
      }
      keys.length = kept;
      still = kept ? 0 : still + n;
      const g0 = sine(turn); turn = (turn + (speed * n) / rate) % 1; const g1 = sine(turn);
      if (still > rate * 3) return;
      harp.run(knocks, 0, mix, none, 0, n); knocks.fill(0, 0, n);
      const push = 0.25 + 1.2 * drive;
      for (let i = 0; i < n; i++) {
        thud.run(noise.next() * (knock + land)); knock *= 0.9985; land *= 0.998;
        tone.run(mix[i] * 0.5 + thud.band * 1.5);
        const y = soft((tone.low + 0.3 * tone.band) * push) / push, g = (g0 + ((g1 - g0) * i) / n) * tremolo * 0.5;
        L[from + i] += y * (1 - tremolo * 0.5 + g); R[from + i] += y * (1 - tremolo * 0.5 - g);
      }
    },
  };
  function lift(key) {
    if (key.off) return;
    key.off = true; land = 0.004;
    key.bank.damp(rate, 0.14 * 2 ** (-(key.m - 60) / 34), 2500);
  }
}, { octave: 4, level: -6, trim: -3.4, room: -17, ...strip });
/** How hard its hammers come at full loudness (m/s). */
const SPED = 3;
