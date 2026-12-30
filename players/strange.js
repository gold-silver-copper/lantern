// Instruments nobody can build. What pushes is of one, what rings of another, each as it
// was measured on the real thing: only that they meet is made up. What a hand does goes
// through what it holds, as anywhere, so all follows from the two and no sound is painted on.
//
//   strange({ by: "bow", on: "strings" })      a piano's strings, bowed: they come slowly, and ring on
//   strange({ by: "pluck", on: "throat" })     a string that has a mouth for its box
//   strange({ by: "breath", on: "bell" })      a temple bell that is never struck, but blown over
//   strange({ by: "breath", on: "strings" })   a harp the wind plays, each partial coming and going by itself
//
// `seed` is which one of its kind it is, and `ring` how many times as long it rings.
// Strings: `stands`, how far along them they are moved (0.5: the middle, and every other partial is
// missing); `others` that sound with each, so many times as high; `body`, what they are
// strung on: `piano`, `violin`, `throat` or `none`. A throat: its `size` (times a man's), and three
// vowels it `says`. A bell: `of` which kind, `templebell`, `bowl`, `saron` or `bonang`. Breath:
// `wind`, how many times as sharp it is as one's own.

import { KINDS } from "./bowed.js";
import { Bowed, Plucked } from "./bowed-string.js";
import { Noise, Poly, TAU, asks, bent, chosen, clamp, db, hz, keep, on as onward, player, sine } from "./dsp.js";
import { GRAND, wire } from "./keys.js";
import { Bank, THINGS, along, block, own } from "./struck.js";
import { MOUTHS } from "./sung.js";

/** How loud a note at full force is (its mean square's root), whatever pushes whatever. */
const LOUD = 0.12;
/** ln 1000: a mode is 60 dB down after its seconds. */
const DIES = 6.907755;

// ---- What pushes ----

// `(rate, e, f, id, made)`, where `made` is what was asked of its maker, gives what a note's push is: `tones`, its partials when it is steady ([Hz, how much]), and `hiss(f)`,
// how much noise it has at a pitch, by which its loudness is known before it sounds; `fill(x, n, t, pitch)`, its next `n`
// samples added to `x`, `t` frames in and `pitch` times as high as its note; `few`, how many partials of strings are worth their cost under it; and `on`, whether it still pushes.
const PUSHES = {
  /** A bow, drawn evenly: nothing it holds could follow a hand that rocks. A light one leaves the string's corner round: these strings are long, and take a heavy one. */
  bow(rate, e, f, id, { others }) {
    // (No stroke is as the last: it lies a little elsewhere, and weighs a little more or less.)
    const corner = 2000 * 2 ** (3 * (e.vel - 0.7) + 0.35 * own(id, 1)), lies = 0.1 * (1 + 0.2 * own(id, 2)), weighs = 1 + 0.1 * own(id, 3);
    const strings = [1, ...others].map((times, k) => {
      const string = new Bowed(rate, id + k);
      string.step = (f * times) / rate; string.uneven = 0.0008; string.rough = 0.3 * e.vel; string.corner = corner;
      return { string, times, share: k ? BESIDE : 1 };
    });
    return {
      on: true, few: 20, hiss: () => 0,
      tones: strings.flatMap(({ times, share }) => Array.from({ length: MOST }, (_, k) => [f * times * (k + 1), share / (Math.PI * (k + 1)) / (1 + (f * times * (k + 1) / corner) ** 2)])),
      fill(x, n, t, pitch) {
        const often = rate / n, force = asks(e.how?.force, t / e.n), edge = asks(e.how?.bright, t / e.n), goal = t < e.n ? weighs * 2 ** (1.3 * force) : 0;
        for (const { string, times, share } of strings) {
          string.hz = f * times * pitch;
          string.loud = share * goal + (string.loud - share * goal) * keep(goal ? 0.09 : 0.05, often);
          string.place = lies * 2 ** (-1.2 * edge); string.corner = corner * 2 ** (1.6 * force + 2 * edge);
          string.rough *= keep(0.04, often); string.hiss = 0.006 * goal;
          string.run(x, 0, n);
        }
        this.on = strings[0].string.loud > 1e-5;
      },
    };
  },
  /** A finger that pulls a string aside and lets it go: a long thin one, as a tambura has. What rings is that string; what it hangs on only answers. */
  pluck(rate, e, f, id, { ring }) {
    const edge = asks(e.how?.bright, 0), where = 0.21 * 2 ** (-1.3 * edge) * (1 + 0.15 * own(id, 1)), string = new Plucked(rate, f * 0.4, id);
    string.pluck({ hz: f, vel: 1, ring: (e.mute ? 0.4 : 11 * ring) * (131 / f) ** 0.4, dull: clamp(0.07 - 0.05 * e.vel - 0.03 * edge, 0.01, 0.2), tip: clamp(1 - 0.6 * e.vel - 0.4 * edge, 0.1, 1.4), where });
    const late = rate / f - string.long;
    return {
      get on() { return string.on; },
      tones: Array.from({ length: 30 }, (_, k) => [f * (k + 1), (2 * Math.abs(Math.sin(Math.PI * (k + 1) * where))) / (Math.PI * (k + 1))]), hiss: () => 0,
      fill(x, n, t, pitch) {
        string.long = rate / (f * pitch) - late;
        // (Its time over, a hand is laid on it.)
        if (t >= e.n) string.lose = Math.min(string.lose, 10 ** (-3 / (f * 0.35)));
        if (string.on) string.run(x, 0, n);
      },
    };
  },
  /** Breath over a rim: mostly noise, and a little of it finds the lowest that rings there and stays with it. */
  breath(rate, e, f, id, { wind }) {
    // (The higher, the sooner what it finds is still again, and the more of it has to stay: or the noise would pull the note off.)
    const noise = new Noise(id), found = 0.009 * clamp(f / 250, 1, 2.4), usual = 1100 * wind * 2 ** (2.4 * (e.vel - 0.7));
    let [level, low, turn, gust] = [0, 0, 0, 0];
    return {
      on: true, few: 16, tones: [[f, found]], hiss: (at) => 1 / Math.hypot(1, at / usual),
      fill(x, n, t, pitch) {
        const force = asks(e.how?.force, t / e.n), open = 1 - Math.exp((-TAU * usual * 2 ** (1.8 * force)) / rate), step = (f * pitch) / rate;
        gust += (noise.next() - gust) * 0.08;
        const goal = t < e.n ? 2 ** (1.2 * force) * clamp(1 + 1.5 * gust, 0.5, 1.6) : 0, goes = 1 - keep(goal ? 0.14 : 0.07, rate);
        for (let i = 0; i < n; i++) {
          level += (goal - level) * goes; low += (noise.next() - low) * open; turn = onward(turn, step);
          x[i] += (low + found * sine(turn)) * level;
        }
        this.on = level > 1e-5;
      },
    };
  },
};

// ---- What rings ----

/** Every mode of a bank `by` times as high as it is. */
function turned(bank, by) {
  const { c, s } = bank;
  for (let k = 0; k < bank.n; k++) { const long = Math.hypot(c[k], s[k]), at = Math.atan2(s[k], c[k]) * by; c[k] = long * Math.cos(at); s[k] = long * Math.sin(at); }
}
/**
 * Modes that stay as they are but for a bend; once let go of, `damped` (as `Bank.damp` has it), they sound until they are still.
 * Only the `few` are there that this push wakes most, and none 50 dB under the first: the others nobody would hear, but pay for. (But the lowest is, however faint: it is the note.)
 */
function stays(rate, modes, e, id, damped, hand, few) {
  const [lowest] = modes;
  const all = modes.filter(([at]) => at < rate * 0.46).map((mode) => [mode, wakes([mode], hand, 1, rate)]).sort((a, b) => b[1] - a[1]);
  modes = all.slice(0, few).filter(([, much]) => much > 1e-5 * all[0][1]).map(([mode]) => mode);
  if (!modes.includes(lowest)) modes[modes.length - 1] = lowest;
  const bank = new Bank(rate, modes);
  let [is, over, still] = [1, false, false];
  // (Nobody meets them twice alike.)
  bank.wake(0.25, id);
  if (e.mute) bank.damp(0.5, 1500);
  return {
    bank, as: [modes], hush() { bank.damp(0.3, 4000); }, get on() { return !still; },
    looks(t, n, pitch, pushed) {
      if (Math.abs(pitch / is - 1) > 1e-6) { turned(bank, pitch / is); is = pitch; }
      if (!over && t >= e.n) { over = true; bank.damp(...damped); }
      if (over && !pushed && t % 1024 < n) still = !bank.rest(1e-7);
    },
  };
}
/** A grand piano's strings but that a bow holds them, which pulls every partial true: `GRAND`, with nothing of their stiffness. */
const PULLED = { ...GRAND, bends: [[21, 1e-12], [108, 1e-12]] };
/** What strings can be strung on: how much of each pitch it gives the air (Hz, times), instead of a piano's board. */
const BODIES = {
  piano: {}, none: { uneven: 0, board: [[30, 1], [15000, 1]] },
  violin: { uneven: 0, board: KINDS.violin.db.map((x, i) => [KINDS.violin.low * 2 ** (i / 6), db(x)]) },
  // (A mouth that stays on one vowel.)
  throat: { uneven: 0, board: Array.from({ length: 72 }, (_, i) => { const f = 50 * 2 ** (i / 9); return [f, MOUTHS.man.a.reduce((much, at, k) => much / Math.hypot(1 - (f / at) ** 2, (f * MOUTHS.man.wide[k]) / at ** 2), 1)]; }) },
};
/** How many partials a string has here, and how loud one that sounds along with it is. */
const MOST = 18, BESIDE = 0.6;

// `(rate, e, f, id, made, hand)`, where `made` is what was asked of its maker and `hand` what pushes, gives a thing: `as`, its modes as `Bank` has them, once for each way it is while it sounds; the `bank` they are in;
// `looks(t, n, pitch, pushed)`, before each `n` frames; `hush()`, if it has to make room for others; and `on`, whether it sounds.
const THROUGH = {
  /** Partials, the lowest two and two; without a damper they would outlast the song. */
  strings(rate, e, f, id, { ring, stands, others, body }, hand) {
    const it = { ...PULLED, ...BODIES[body] }, modes = [1, ...others].flatMap((times, k) => {
      const m = clamp(e.midi + 12 * Math.log2(times), 21, 108);
      return wire(rate, it, m, { f: f * times, place: stands, side: clamp((m - 64) / 44, -1, 1) * 0.3 + 0.3 * k, most: k ? MOST / 2 : MOST, top: 9000, beside: k ? 1 : 3, astray: (h) => 0.6 * own(m, (h % 3) + 300) }).modes;
    });
    return stays(rate, modes.map(([at, t60, ...more]) => [at, Math.min(t60, 5) * ring, ...more]), e, id, [1.3 * ring, 2500], hand, hand.few);
  },
  /** A man's throat: five hollows one behind the other, which is these five side by side, and as narrow as those of who sings overtones: of a string only
   * what lies in them is heard. It is a third of its note on its way to the second vowel, and as long again and more to the last. */
  throat(rate, e, f, id, { size, says }) {
    const { wide: usual, ...mouth } = MOUTHS.man, wide = usual.map((w) => w * 0.4), way = clamp(e.n, 0.3 * rate, 1.8 * rate), strays = wide.map((_, k) => 1 + 0.03 * own(id, k)), at = new Float64Array(5);
    /** Where it rings at a place along what it says, the jaw `open` more or less. */
    const lies = (x, open) => {
      const i = Math.min(x | 0, 1), [a, b] = [mouth[says[i]], mouth[says[i + 1]]];
      for (let k = 0; k < 5; k++) at[k] = a[k] * (b[k] / a[k]) ** (x - i) * (strays[k] / size) * 2 ** ([0.75, 0.35][k] * open || 0);
    };
    /** How much of the whole the `k`th gives. */
    const share = (k) => {
      let much = (TAU * at[k]) / rate;
      for (let j = 0; j < 5; j++) if (j !== k) { const d = 1 - (at[k] / at[j]) ** 2; much /= Math.sign(d) * Math.max(0.12, Math.abs(d)) || 0.12; }
      return much;
    };
    const as = [0.4, 1, 1.6].map((x) => { lies(x, 0); return wide.map((w, k) => [at[k], DIES / (Math.PI * w), 1, share(k), 0.25 * own(id, k + 9)]); }), bank = new Bank(rate, as[1]);
    let on = true;
    return {
      bank, as, hush() {}, get on() { return on; },
      looks(t, n, pitch, pushed) {
        const x = t / way;
        lies(Math.min(1, x / 0.35) + clamp((x - 0.35) / 0.5, 0, 1), asks(e.how?.open, t / e.n));
        for (let k = 0; k < 5; k++) {
          const long = Math.exp((-Math.PI * wide[k]) / rate), w = (TAU * at[k]) / rate, much = share(k), side = as[1][k][4];
          bank.c[k] = long * Math.cos(w); bank.s[k] = long * Math.sin(w); bank.l[k] = much * (1 - side); bank.r[k] = much * (1 + side);
        }
        on = pushed || t < 0.1 * rate;
      },
    };
  },
  /** A bell as small as its note is high; one that is blown over is not let ring half a minute. */
  bell(rate, e, f, id, { ring, of }, hand) {
    const modes = THINGS[of].modes.flatMap(([ratio, loud, secs, , , beats = 0], k) => {
      // (The two of its lowest, which is its note, are no further apart than leaves it one.)
      const apart = k ? beats : Math.min(beats, 0.002), t60 = Math.min(secs, 3.6) * ring, side = k ? 0.5 * own(id, k) : 0;
      return apart > 0 ? [[f * ratio * (1 - 0.3 * apart), t60, 1, 0.7 * loud, side], [f * ratio * (1 + 0.7 * apart), t60, 1, 0.5 * loud, -side]] : [[f * ratio, t60, 1, loud, side]];
    });
    return stays(rate, modes, e, id, [2.4 * ring, 4000], hand, 12);
  },
};

/** How well a pitch is heard, against a high one. */
const hearing = (f) => (f * f) / (f * f + 14000);
/** How loud modes are `s` seconds into a push of so many `tones` and so much `hiss`: a mean square. */
function wakes(modes, { tones, hiss }, s, rate) {
  let all = 0;
  for (const [f, much] of tones) {
    let [a, b] = [0, 0];
    for (const [at, t60, push, loud] of modes) {
      const g = DIES / t60, d = TAU * (f - at), left = Math.exp(-g * s), p = 1 - left * Math.cos(d * s), q = left * Math.sin(d * s), by = (push * loud * much * rate) / 2 / (g * g + d * d);
      a += by * (p * g + q * d); b += by * (q * g - p * d);
    }
    all += (hearing(f) * (a * a + b * b)) / 2;
  }
  for (const [at, t60, push, loud] of modes) { const g = DIES / t60; all += (hearing(at) * (hiss(at) * push * loud) ** 2 * rate * (1 - Math.exp(-2 * g * s))) / 12 / g; }
  return all;
}

/**
 * The pairs that are worth having. `beside`: how much of the push itself is heard past what it rings; `leans`: how much
 * louder a harder note is (a power); `lows`: how many dB less loud than it reckons one is at A2, and nothing from A sharp 3
 * up (a bell low down is all weight: by itself it was 4 dB over a high one); `highs`: how many dB louder one is at B4, and
 * nothing from A sharp 3 down (high up a throat lets little of a string through); `can`: what it can be asked for. The rest is its strip.
 */
const PAIRS = {
  "bow on strings": { beside: 0.03, leans: 1.4, octave: 3, level: -7, trim: 7.8, room: -10, can: { force: "the weight of the bow: louder and brighter", bright: "where it lies: far along the strings, dark, to beside the bridge, all edge" } },
  "pluck on throat": { beside: 0.02, leans: 1.2, highs: 4, octave: 3, level: -7, trim: 9, room: -14, can: { open: "the jaw: all but shut, to wide open", bright: "where it is plucked: round, to all edge" } },
  "breath on bell": { beside: 0.012, leans: 1.3, lows: 2.5, octave: 4, level: -8, trim: 8.5, room: -8, can: { force: "how hard one blows: louder, and more of the crown of the bell wakes" } },
  "breath on strings": { beside: 0.012, leans: 1.3, octave: 3, level: -8, trim: 6.8, room: -9, can: { force: "how hard the wind blows: louder, and higher partials wake" } },
};

/** The vowels a throat has, and the bells whose lowest is their note and their loudest. */
const VOWELS = /^[aeioux]{3}$/, BELLS = ["templebell", "bowl", "saron", "bonang"];

export const strange = ({ by = "bow", on = "strings", seed = 1, ring = 1, stands = 0.12, others = [], body = "piano", wind = 1, size = 1, says = "uao", of = "templebell", ...strip } = {}) => {
  const { beside, leans, lows = 0, highs = 0, can, ...row } = chosen(PAIRS, `${by} on ${on}`, "instrument"), made = { ring, stands, others, body, wind, size, says, of };
  chosen(BODIES, body, "body");
  if (!VOWELS.test(says)) throw new RangeError(`no throat says "${says}": three of a, e, i, o, u and x`);
  if (!BELLS.includes(of)) throw new RangeError(`no bell "${of}" (there are ${BELLS.join(", ")})`);
  return player(({ rate }) => {
    const x = block();
    const notes = new Poly((e) => {
      const f = hz(e.midi), id = Math.round((e.f % 9973) + 31 * e.midi + 977 * seed), hand = PUSHES[by](rate, e, f, id, made), thing = THROUGH[on](rate, e, f, id, made, hand);
      // How loud the push makes what it meets, between a short note's end and a long one's middle, and how loud it is by itself: so each can be as loud as it should. (Of a hard one more is heard past it: hair, nail, wind.)
      const met = Math.sqrt(thing.as.reduce((a, modes) => a + (wakes(modes, hand, 0.5, rate) + wakes(modes, hand, 1.5, rate)) / 2, 0) / thing.as.length), bare = Math.sqrt(hand.tones.reduce((a, [, much]) => a + much ** 2 / 2, 0) + hand.hiss(f) ** 2 / 40);
      const loud = (LOUD * clamp(e.vel, 0.02, 1) ** leans * db(highs * clamp((e.midi - 58) / 13, 0, 1) - lows * clamp((58 - e.midi) / 13, 0, 1))) / met, past = (beside * met * 2 ** (3 * (e.vel - 0.7))) / bare;
      let t = 0;
      return {
        get over() { return t >= e.n; }, hushed: false,
        hush() { this.hushed = true; thing.hush(); },
        run(L, R, from, to) {
          const n = to - from, pitch = bent(e.bend, t / e.n, 0.3, 0.6);
          thing.looks(t, n, pitch, hand.on);
          x.fill(0, 0, n);
          if (hand.on) {
            hand.fill(x, n, t, pitch);
            for (let i = 0; i < n; i++) { x[i] *= loud; L[from + i] += x[i] * past; R[from + i] += x[i] * past; }
          }
          thing.bank.run(hand.on ? x : null, 0, L, R, from, to);
          t += n;
          return thing.on;
        },
      };
    }, 16);
    return {
      note(e) {
        // (The note before rings on under the next. Of more, one would hear no more, and have to pay for them.)
        const ringing = notes.voices.filter((v) => v.over && !v.hushed);
        for (const v of ringing.slice(0, -1)) v.hush();
        notes.note(e);
      },
      run(L, R, from, to) { notes.run(L, R, from, to); },
    };
  }, { ...row, ...strip }, can);
};
