// What has keys and strings: pianos, harpsichord, clavinet, and the electric
// piano's tines. A key's string is its partials, each rung by the push that sets
// it going; when the key comes up a damper falls on it.

import { Noise, Svf, TAU, asks, chosen, clamp, db, hz, keep, player, sine, soft } from "./dsp.js";
import { Bank, Case, Keys, Tap, along, block, blow, mallet, own, strength } from "./struck.js";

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
const UPRIGHT = {
  // (No ringing along its strings nor sums of partials: not measured on one.)
  phantom: null, thud: 3.89e-4,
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
/** How well a low pitch is heard, against a high one. */
const hearing = (f) => (f * f) / (f * f + 14000);

/** Cents a tuner stretches the scale by, that its octaves do not beat. */
const stretched = (m) => (m < 60 ? -18 * ((60 - m) / 39) ** 2 : 22 * ((m - 60) / 48) ** 2);
/** Hills and dips a board has, the same for every note: dB at a pitch, about `by`. */
function hills(f, by) {
  const x = 9 * Math.log2(f / 25), k = Math.floor(x), t = x - k, s = t * t * (3 - 2 * t);
  return by * 1.7 * (own(k, 5) * (1 - s) + own(k + 1, 5) * s);
}

/** What of a pitch a board gives the air. */
const gives = (it, f) => along(it.board, f) * db(hills(f, it.uneven));

/** The partials of a string as stiff as `b`: which, and its pitch. */
function partials(f, b, most, top) {
  const all = Array.from({ length: most }, (_, i) => [i + 1, f * (i + 1) * Math.sqrt((1 + b * (i + 1) ** 2) / (1 + b))]);
  return all.filter(([, at]) => at <= top);
}
/**
 * The string of note `m`, by the tables of `it` for note `high`: every partial as a stroke at `place` moves it and the
 * board gives it out, `lean` how much less the higher ones are moved. They die soon while a note's strings move as one
 * (`prompt`); what those do against each other, `astray(k)` cents off, stays on them (`after`), told for the first `beside`.
 * `cloth(f)` is how much of its ring a stop leaves. Gives its modes, and how well each partial is heard.
 */
export function wire(rate, it, m, { f, high = m, place, side, most, top, beside, lean = 0, loud = 1, cloth = () => 1, astray }) {
  const [b, prompt, after, dulls, left] = [it.bends, it.prompt, it.after, it.dulls, it.left].map((t) => along(t, high));
  const all = partials(f, b, most, top).map(([k, at]) => {
    const push = (Math.sin(Math.PI * k * place) * (k & 1 ? 1 : -1)) / k ** lean, rings = cloth(at) / (1 + (at / dulls) ** 1.2), out = loud * gives(it, at), x = side + 0.3 * own(m, k + 40);
    const one = [at, prompt * rings * (1 + 0.25 * own(m, k + 80)), push, out, x];
    const other = [at * 2 ** (astray(k) / 1200), after * rings * (1 + 0.3 * own(m, k + 120)), push * left * 10 ** (0.35 * own(m, k + 200)), out, x];
    return { heard: [at, push * out * hearing(at)], modes: k <= beside ? [one, other] : [one] };
  });
  return { modes: all.flatMap((p) => p.modes), heard: all.map((p) => p.heard) };
}

/** What a pianist can be asked for: the rest of his touch is how fast the key goes down, and when. */
const CAN = {
  bright: "the left foot: the hammers moved aside to where their felt is soft, or all the way back on the hard grooves the strings have cut in it",
  rings: "the right foot: down over a fifth, until the next stroke",
};

/**
 * A grand piano; `worn` (0 to 1, or true) makes it an upright that has seen
 * better days, that far out of tune.
 */
export const piano = ({ worn = 0, ...strip } = {}) => player(({ rate }) => {
  const it = worn ? { ...GRAND, ...UPRIGHT } : GRAND, off = clamp(Number(worn), 0, 1);
  const board = new Case(rate, WOOD, { tap: new Tap(77, 0.03, 0.9985) }), [sumL, sumR, oneL, oneR, drive] = [0, 1, 2, 3, 4].map(block);
  /** Cents a key is off the even scale. */
  const cents = (m) => it.stretch * stretched(m) + off * 9 * own(m, 1);
  const make = (m) => {
    const f = hz(m + cents(m) / 100), place = along(it.place, m), side = clamp((m - 64) / 44, -1, 1) * 0.3;
    const { modes, heard } = wire(rate, it, m, { f, place, side, most: 110, top: 15000, beside: 44, astray: (k) => (it.apart + off * 5) * own(m, k % 3 + 300) + 0.1 * own(m, k + 400) });
    const common = { heard: heard.slice(0, 39), f, place, knock: along(it.knock, m) };
    if (!it.phantom || m >= 66) return { bank: new Bank(rate, modes), ...common };
    const at = along(it.along, m), by = along(it.phantom, m) * along(it.board, at) * 0.0045 * at;
    const clang = [at * (2.02 + 0.1 * own(m, 9)), 3.5, it.clang * Math.sin(Math.PI * place * 6), 0.4, side];
    return { bank: new Bank(rate, [...modes, clang]), ring: new Bank(rate, [[at, 0.01, by * 2, 1, side], [at * 1.5, 0.008, by * 0.8, 1, side]]), ...common };
  };
  // (The bass rings on for half a second under its damper, and the top has none.)
  const keys = new Keys(rate, { make, damper: (m) => m < 90 && [0.5 * 2 ** (-(m - 21) / 45), 1500] });
  // Every string from E2 up by its lowest partial, a little off the scale as they all are: free while the pedal is down. (Made when it first is.)
  const strings = () => new Bank(rate, Array.from({ length: 60 }, (_, i) => {
    const m = 40 + i, f = hz(m + (cents(m) + 1.5 * own(m, 7)) / 100);
    // (The heavy ones low down hardly move for what the bridge gives them.)
    return [f, along(it.after, m) * 0.7, (f * f) / (f * f + 160000), gives(it, f), 0.6 * own(m, 8)];
  }));
  // Those, and for how many frames more they are heard once it is up.
  let free = null, left = 0;

  /** The hammer's push on a key. */
  const hammer = (e) => ({ bank, heard, f, place, knock }) => {
    const m = e.midi, vel = clamp(e.vel, 0.02, 1), round = rate / f, near = Math.max(1, Math.round(round * place));
    const force = blow({
      speed: 4.5 * vel ** 1.2, mass: along(it.mass, m), power: along(it.power, m),
      stiff: along(it.stiff, m) * vel ** along(it.layer, m) * (1 + 0.12 * own(e.f % 9973, 3)) * 40 ** asks(e.how?.bright, 0),
      gives: along(it.gives, m), near, far: Math.max(1, Math.round(round) - near),
    }, rate);
    board.tap.hit(it.thud * knock * vel ** 3);
    // (A key struck again is the same strings: what sounds goes on under the hammer, a little less.)
    bank.hush(0.6);
    // How hard is hard enough is what a pianist knows of every key: at one force all are as loud (a Kawai's are, within 4 dB).
    const loud = Math.hypot(...heard.map(([at, a]) => a * strength(force, at, rate))), by = (0.34 * vel ** 1.75 * along(EVEN, m)) / loud;
    return force.map((x) => x * by);
  };
  return {
    note(e) {
      // (The dampers brush every string on their way.)
      if (keys.chord(e)) free?.hush(0.25);
      if (keys.pedal) { free ??= strings(); left = 0.3 * rate; }
      // (A hammer never meets a note's three strings twice alike: a decibel more of this partial, less of that.)
      keys.strike(e, hammer(e), 0.1);
    },
    run(L, R, from, to) {
      const n = to - from;
      sumL.fill(0); sumR.fill(0);
      for (const key of keys.all) {
        const { bank, ring, force, at } = key;
        board.knock(key, n, key.knock * 1.25e-4);
        if (!ring) { bank.run(force, at, sumL, sumR, 0, n); continue; }
        oneL.fill(0); oneR.fill(0);
        bank.run(force, at, oneL, oneR, 0, n);
        for (let i = 0; i < n; i++) { const y = oneL[i] + oneR[i]; drive[i] = y * y; sumL[i] += oneL[i]; sumR[i] += oneR[i]; }
        ring.run(drive, 0, sumL, sumR, 0, n);
      }
      keys.pass(n);
      if (left > 0) {
        const { pedal } = keys;
        if (!pedal) { free.hush(keep(0.025, rate / n)); left -= n; }
        for (let i = 0; i < n; i++) drive[i] = pedal ? (sumL[i] + sumR[i] + board.knocks[i] * 0.2) * it.answers * 0.0011 : 0;
        free.run(drive, 0, sumL, sumR, 0, n);
      }
      board.run(sumL, sumR, 0, n);
      for (let i = 0; i < n; i++) { L[from + i] += sumL[i]; R[from + i] += sumR[i]; }
    },
  };
}, { octave: 4, level: -5, trim: worn ? 5.2 : 7.1, room: -16, ...strip }, CAN);

// ---- Harpsichord ----

/**
 * A harpsichord by the note, after recordings of five of them. A quill bends the
 * string and slips off: every partial at once, each by how far the string is off its
 * rest there. It lets go at one force however the key is struck.
 */
const HARPSICHORD = {
  bends: [[29, 2.5e-4], [48, 1e-4], [60, 6e-5], [76, 6e-5], [101, 2.5e-4]],
  prompt: [[29, 13.5], [48, 8.35], [60, 4.72], [72, 2.41], [84, 1.23], [101, 0.975]],
  after: [[29, 18.4], [48, 16.8], [60, 11.9], [72, 6.73], [84, 3.63], [101, 2.44]],
  dulls: [[29, 3490], [48, 3890], [72, 4670], [89, 5600]],
  left: [[60, 0.106]], apart: 0.5,
  board: [[40, 0.0721], [90, 0.36], [180, 1.01], [400, 1.43], [900, 0.247], [2000, 0.916], [4000, 0.447], [8000, 1.34], [14000, 1.01]],
  uneven: 1.21,
  // Seconds the quill takes to slip off.
  slip: 4.45e-5,
  // Leather on the strings: how much of their ring it leaves, and over what pitch (Hz) hardly any.
  cloth: 0.75, muffles: 2500,
  // How loud the quill scrapes along the wire before it slips (best of six on a Flemish and a French one).
  scrape: 0.2,
};
/** Its stops, by their jacks: times the note, where along the string the quill plucks, seconds after the first, how loud. */
const JACKS = {
  front: { jacks: [[1, 0.1, 0, 1]], trim: 3.9 },
  back: { jacks: [[1, 0.17, 0, 1]], trim: 1.4 },
  both: { jacks: [[1, 0.17, 0, 0.75], [1, 0.1, 0.004, 0.75]], trim: 3.3 },
  full: { jacks: [[1, 0.17, 0, 0.7], [1, 0.1, 0.004, 0.7], [2, 0.13, 0.008, 0.5]], trim: 3.6 },
  lute: { jacks: [[1, 0.1, 0, 1]], trim: 5.8, lute: true },
};
const CASE = [[95, 0.5, 0.7], [142, 0.4, 0.9], [203, 0.35, 1], [275, 0.35, 0.5], [418, 0.3, 0.5], [552, 0.3, 0.6], [711, 0.25, 0.8], [1020, 0.16, 1], [1610, 0.1, 1.2], [2750, 0.05, 1.3]];

/** `stop`: `front` (bright), `back` (rounder), `both`, `full` (and one an octave up), or `lute` (leather on the strings). */
export const harpsichord = ({ stop = "back", ...strip } = {}) => {
  const kind = chosen(JACKS, stop, "stop"), { jacks, lute } = kind, it = HARPSICHORD;
  return player(({ rate }) => {
    const noise = new Noise(31), board = new Case(rate, CASE, { tap: new Tap(32, 0.3, 0.9975) });
    // The quill scrapes along the wire as it bends it, the harder the nearer it is to slipping; then it slips off, a push some twentieth of a millisecond long.
    const slips = Math.max(2, Math.round((lute ? 2 : 1) * it.slip * 2 * rate)), bends = Math.round(0.003 * rate);
    const quill = Float64Array.from({ length: bends + slips }, (_, i) => (i < bends ? it.scrape * noise.next() * (i / bends) ** 2 : 1 - Math.cos((TAU * (i - bends + 0.5)) / slips)) / slips);
    // (Two strings at one pitch are each other's: only one alone is told by its own two ways of swinging.)
    const alone = jacks.length === 1, [most, top, beside] = alone ? [110, 14000, 39] : [70, 9500, 0];
    const make = (m, part) => {
      const [times, place, , loud] = jacks[part];
      const { modes } = wire(rate, it, m, {
        f: hz(m + 0.013 * own(m, times * 10 + place * 100)) * times, high: m + 12 * Math.log2(times), place, loud, most, top, beside, lean: 1,
        side: clamp((m - 60) / 50, -0.5, 0.5) * 0.5, astray: (k) => it.apart * own(m, k + 300), cloth: (f) => (lute ? it.cloth / (1 + (f / it.muffles) ** 1.2) : 1),
      });
      return { bank: new Bank(rate, modes) };
    };
    // (The jack falls back past the string, and its cloth lands on it.)
    const keys = new Keys(rate, { make, damper: (m) => [0.12 * 2 ** (-(m - 60) / 30), 2500], lands: () => board.tap.hit(0.005) });
    return {
      note(e) {
        const force = 0.5 * (0.82 + 0.18 * e.vel) * (1 + 0.06 * own(e.f % 9973, e.midi));
        jacks.forEach(([, , late], part) => {
          const wait = Math.round(late * (1.3 - 0.6 * e.vel) * rate), push = new Float64Array(wait + quill.length);
          push.set(quill.map((x) => x * force), wait);
          keys.strike(e, () => push, 0.06, part);
        });
        // (The key and its jack are heard in the wood before the string is.)
        board.tap.hit(0.0035 * (0.5 + e.vel));
      },
      run(L, R, from, to) {
        for (const key of keys.all) {
          board.knock(key, to - from, 0.006);
          key.bank.run(key.force, key.at, L, R, from, to);
        }
        keys.pass(to - from);
        board.run(L, R, from, to);
      },
    };
  }, { octave: 4, level: -6, room: -15, ...kind, ...strip });
};

// ---- Clavinet ----

/**
 * A clavinet: a rubber tip throws the string on an anvil and is its end from then on,
 * so it sets out swinging whole about its far end. Two pickups hear it, one by the
 * bridge (`thin`) and one further in (`round`), and a small amp; when the key comes
 * up, yarn round the string stills it at once.
 */
export const clavinet = ({ thin = 1, round = 0.5, drive = 0.4, ...strip } = {}) => player(({ rate }) => {
  const tap = new Tap(14, 0.12, 0.998), [low, peak, out] = [new Svf(rate, 5200, 0.7), new Svf(rate, 1700, 0.9), new Svf(rate, 70, 0.7)], [mix, other] = [block(), block()];
  const make = (m, part, e) => {
    const f = hz(m + 0.02 * own(m, 1)), long = Math.max(0.12, 0.977 - 0.01329 * (m - 29)), b = along([[29, 9e-5], [60, 4e-5], [88, 1e-4]], m);
    const rings = along([[29, 7], [48, 5], [60, 3.6], [72, 2.2], [88, 1.2]], m), sharp = 450 * (9000 / 450) ** clamp(e.vel, 0, 1);
    const modes = partials(f, b, 100, 13000).map(([k, at]) => {
      const hears = thin * Math.sin((Math.PI * k * 0.04) / long) + round * Math.sin((Math.PI * k * 0.12) / long);
      return [at, (rings * (1 + 0.25 * own(m, k + 50))) / (1 + (at / 2600) ** 1.1), 1, (1.32 * hears) / k / (1 + (at / sharp) ** 2) ** 0.75, 0];
    });
    return { bank: new Bank(rate, modes) };
  };
  const keys = new Keys(rate, { make, damper: (m) => [0.09 * 2 ** (-(m - 60) / 40), 3000], lands: () => tap.hit(0.02) });
  return {
    note(e) {
      // (The same key again is the same string: what it was doing ends as it is thrown.)
      for (const key of keys.all) if (key.m === e.midi && !key.off) keys.stop(key, [0.03]);
      keys.strike(e, () => Float64Array.of(e.vel ** 1.3), 0.12);
      tap.hit(0.03 * e.vel);
    },
    run(L, R, from, to) {
      const n = to - from, push = 0.5 + 2 * drive, even = 1 / push ** 0.75;
      mix.fill(0);
      for (const { bank, force, at } of keys.all) bank.run(force, at, mix, other, 0, n);
      keys.pass(n);
      for (let i = 0; i < n; i++) {
        low.run(mix[i] + tap.next()); peak.run(low.low);
        out.run((soft((low.low + peak.band * 0.5) * push + 0.15) - soft(0.15)) * even);
        L[from + i] += out.high; R[from + i] += out.high;
      }
    },
  };
}, { octave: 3, level: -6, trim: -5.6, room: -20, ...strip });

// ---- Electric piano ----

/**
 * The tines of an electric piano, measured on a 1977 Mark I: how far a tine's tip
 * swings before its pickup struck as hard as can be (in widths of the pickup's field),
 * how far off its middle it rests, how long it rings, where its second mode is and how
 * long that rings.
 */
const TINES = {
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

/** All that is left to who plays one, but how hard he strikes: its bark is in that. */
const TINED = { rings: CAN.rings };
/**
 * An electric piano: rubber hammers on steel tines before magnetic pickups. All its
 * bark is that field's: a tine struck hard swings right through it. `bark` is how close
 * the pickups stand, `tremolo` how far it swings from side to side.
 */
export const epiano = ({ bark = 1, tremolo = 0.4, speed = 4.8, drive = 0.3, chime = 1, ...strip } = {}) => player(({ rate }) => {
  const it = TINES, harp = new Case(rate, it.harp, { wide: 0 }), tap = new Tap(23, 1, 0.9985), [tip, none, mix] = [block(), block(), block()];
  const [thud, tone] = [new Svf(rate, 110, 1.2), new Svf(rate, 9000, 0.7)];
  const make = (m) => {
    const f = hz(m + 0.03 * own(m, 4)), reach = along(it.reach, m) * bark, rests = along(it.rests, m) + 0.28 * own(m, 3) * 0.6;
    // (Struck near its root, the rod's higher ways of swinging: a bell for a moment.)
    const second = along(it.second, m) * (1 + 0.012 * own(m, 5)), bell = along(it.chime, m) * chime;
    const chimes = [[1, 1], [2.68, 0.45], [4.95, 0.2]].map(([ratio, a]) => [f * second * ratio, along(it.bell, m) * a, a * bell * (1 + 0.3 * own(m, ratio * 9)), 1, 0]);
    const bank = new Bank(rate, [[f, along(it.rings, m) * (1 + 0.2 * own(m, 2)), 1, 1, 0], ...chimes]);
    // How loud it would be: what a technician evens between the keys.
    const swing = Array.from({ length: 49 }, (_, i) => field(0.7 * reach * sine(i / 48) - rests)), loud = Math.hypot(...swing.slice(1).map((x, i) => x - swing[i]));
    // (`flux` is the field in its coil just now, `dc` what of its change is only drift.)
    return { bank, f, reach, rests, even: ((loud / Math.sqrt(48)) * 7.6) ** -0.7, flux: field(-rests), dc: 0, per: rate / (TAU * f) };
  };
  const keys = new Keys(rate, { make, damper: (m) => [0.14 * 2 ** (-(m - 60) / 34), 2500], lands: () => tap.hit(0.004), brush: 0.03 });
  let turn = 0;
  return {
    note(e) {
      const m = e.midi, vel = clamp(e.vel, 0.02, 1);
      keys.chord(e);
      keys.strike(e, ({ f, reach }) => {
        // (No two strokes meet the rubber alike.)
        const lies = along(it.lies, m) * (1 + 0.12 * own((e.f % 9973) + m, 1)), force = blow({ ...mallet([0.012, lies, 0, 2.4], 1, vel), keeps: 0.1 }, rate);
        const by = (reach * vel ** 1.1) / strength(force, f, rate);
        return force.map((x) => x * by);
      }, 0.12);
      tap.hit(vel * vel * 0.02);
    },
    run(L, R, from, to) {
      const n = to - from;
      mix.fill(0);
      for (const key of keys.all) {
        const { bank, force, at, reach, rests, per, even } = key;
        let { flux, dc } = key;
        harp.knock(key, n, 1 / reach);
        tip.fill(0);
        bank.run(force, at, tip, none, 0, n);
        for (let i = 0; i < n; i++) {
          const now = field(tip[i] - rests), y = (now - flux) * per;
          flux = now; dc += (y - dc) * 0.002;
          mix[i] += (y - dc) * even;
        }
        key.flux = flux; key.dc = dc;
      }
      keys.pass(n);
      harp.run(mix, none, 0, n);
      const g0 = sine(turn), push = 0.25 + 1.2 * drive;
      turn = (turn + (speed * n) / rate) % 1;
      const g1 = sine(turn);
      for (let i = 0; i < n; i++) {
        thud.run(tap.next());
        tone.run(mix[i] * 0.5 + thud.band * 1.5);
        const y = soft((tone.low + 0.3 * tone.band) * push) / push, g = (g0 + ((g1 - g0) * i) / n) * tremolo * 0.5;
        L[from + i] += y * (1 - tremolo * 0.5 + g); R[from + i] += y * (1 - tremolo * 0.5 - g);
      }
    },
  };
}, { octave: 4, level: -6, trim: -3.4, room: -17, ...strip }, TINED);
