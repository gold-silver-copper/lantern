// Instruments nobody can build. What pushes is of one, what rings of another, each as it
// was measured on the real thing: only that they meet is made up. What a hand does goes
// through what it holds, as anywhere, so all follows from the two and no sound is painted on.
//
//   strange({ by: "bow", on: "strings" })      a piano's strings, bowed: they come slowly, and ring on
//   strange({ by: "pluck", on: "throat" })     a string that has a mouth for its box
//   strange({ by: "breath", on: "bell" })      a temple bell that is never struck, but blown over
//
// `seed` is which one of its kind it is, and `ring` how many times as long it rings. A throat has
// a `size` (times a man's) and three vowels it `says`; strings are up to so many cents `apart`;
// a bell is `of` a kind there is, `templebell`, `bowl`, `saron` or `bonang`.

import { Bowed, Plucked } from "./bowed-string.js";
import { Noise, Poly, TAU, asks, bent, chosen, clamp, hz, keep, on as onward, player, sine } from "./dsp.js";
import { GRAND, wire } from "./keys.js";
import { Bank, THINGS, along, block, own } from "./struck.js";
import { MOUTHS } from "./sung.js";

/** Frames between two looks at what the hands do. */
const LOOK = 32;
/** How loud a note at full force is (its mean square's root), whatever pushes whatever. */
const LOUD = 0.12;
/** ln 1000: a mode is 60 dB down after its seconds. */
const DIES = 6.907755;

// ---- What pushes ----

// `(rate, e, f, id)` gives what a note's push is: `tones`, its partials when it is steady ([Hz, how much]), and `hiss(f)`,
// how much noise it has at a pitch, by which its loudness is known before it sounds; `fill(x, n, t, pitch)`, its next `n`
// samples added to `x`, `t` frames in and `pitch` times as high as its note; and `on`, whether it still pushes.
const PUSHES = {
  /** A bow, drawn evenly: nothing it holds could follow a hand that rocks. A light one leaves the string's corner round: these strings are long, and take a heavy one. */
  bow(rate, e, f, id) {
    const string = new Bowed(rate, id), corner = 2000 * 2 ** (3 * (e.vel - 0.7));
    string.step = f / rate; string.uneven = 0.0008; string.rough = 0.3 * e.vel; string.corner = corner;
    return {
      on: true, tones: Array.from({ length: 26 }, (_, k) => [f * (k + 1), 1 / (Math.PI * (k + 1)) / (1 + (f * (k + 1) / corner) ** 2)]), hiss: () => 0,
      fill(x, n, t, pitch) {
        const often = rate / n, force = asks(e.how?.force, t / e.n), edge = asks(e.how?.bright, t / e.n), goal = t < e.n ? 2 ** (1.3 * force) : 0;
        string.hz = f * pitch;
        string.loud = goal + (string.loud - goal) * keep(goal ? 0.09 : 0.05, often);
        string.place = 0.1 * 2 ** (-1.2 * edge); string.corner = corner * 2 ** (1.6 * force + 2 * edge);
        string.rough *= keep(0.04, often); string.hiss = 0.006 * goal;
        string.run(x, 0, n);
        this.on = string.loud > 1e-5;
      },
    };
  },
  /** A finger that pulls a string aside and lets it go. What rings is that string; what it hangs on only answers. */
  pluck(rate, e, f, id) {
    const edge = asks(e.how?.bright, 0), where = 0.21 * 2 ** (-1.3 * edge) * (1 + 0.15 * own(id, 1)), string = new Plucked(rate, f * 0.4, id);
    string.pluck({ hz: f, vel: 1, ring: (e.mute ? 0.3 : 2.6) * (131 / f) ** 0.4, dull: clamp(0.2 - 0.14 * e.vel - 0.05 * edge, 0.02, 0.3), tip: clamp(1 - 0.6 * e.vel - 0.4 * edge, 0.1, 1.4), where });
    const late = rate / f - string.long;
    return {
      get on() { return string.on; },
      tones: Array.from({ length: 30 }, (_, k) => [f * (k + 1), (2 * Math.abs(Math.sin(Math.PI * (k + 1) * where))) / (Math.PI * (k + 1))]), hiss: () => 0,
      fill(x, n, t, pitch) {
        string.long = rate / (f * pitch) - late;
        // (Its time over, a hand is laid on it.)
        if (t >= e.n) string.lose = Math.min(string.lose, 10 ** (-3 / (f * 0.22)));
        if (string.on) string.run(x, 0, n);
      },
    };
  },
  /** Breath over a rim: mostly noise, and a little of it finds the lowest that rings there and stays with it. */
  breath(rate, e, f, id) {
    const noise = new Noise(id), found = 0.009, usual = 1100 * 2 ** (2.4 * (e.vel - 0.7));
    let [level, low, turn, gust] = [0, 0, 0, 0];
    return {
      on: true, tones: [[f, found]], hiss: (at) => 1 / Math.hypot(1, at / usual),
      fill(x, n, t, pitch) {
        const force = asks(e.how?.force, t / e.n), open = 1 - Math.exp((-TAU * usual * 2 ** (1.8 * force)) / rate), step = (f * pitch) / rate;
        gust += (noise.next() - gust) * 0.02;
        const goal = t < e.n ? 2 ** (1.2 * force) * clamp(1 + 3 * gust, 0.5, 1.6) : 0, goes = 1 - keep(goal ? 0.14 : 0.07, rate);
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
/** Modes that stay as they are but for a bend; once let go of, `damped` (as `Bank.damp` has it), they sound until they are still. */
function stays(rate, modes, e, damped) {
  modes = modes.filter(([at]) => at < rate * 0.46);
  const bank = new Bank(rate, modes);
  let [is, over, still] = [1, false, false];
  if (e.mute) bank.damp(0.5, 1500);
  return {
    bank, modes, get on() { return !still; },
    looks(t, pitch, pushed) {
      if (Math.abs(pitch / is - 1) > 1e-6) { turned(bank, pitch / is); is = pitch; }
      if (!over && t >= e.n) { over = true; bank.damp(...damped); }
      if (over && !pushed && t % 1024 < LOOK) still = !bank.rest();
    },
  };
}
/** A grand piano's strings but that a bow holds them, which pulls every partial true: `GRAND`, with nothing of their stiffness. */
const PULLED = { ...GRAND, bends: [[21, 1e-12], [108, 1e-12]] };

// `(rate, e, f, id, made)`, where `made` is what was asked of its maker, gives a thing's `modes`, as `Bank` has them, and the `bank` they are in; `looks(t, pitch, pushed)`, once a look; `on`.
const THROUGH = {
  /** Three octaves of partials, the low ones two and two; without a damper they would outlast the song. */
  strings(rate, e, f, id, { ring, apart }) {
    const m = e.midi, { modes } = wire(rate, PULLED, m, { f, place: along(GRAND.place, m), side: clamp((m - 64) / 44, -1, 1) * 0.3, most: 26, top: 9000, beside: 8, astray: (k) => apart * own(m, (k % 3) + 300) });
    return stays(rate, modes.map(([at, t60, ...more]) => [at, Math.min(t60, 5) * ring, ...more]), e, [1.3 * ring, 2500]);
  },
  /** A man's throat: five hollows one behind the other, which is these five side by side. It is a tenth of a second on its way to the second vowel, and six to the last. */
  throat(rate, e, f, id, { size, says }) {
    const { wide, ...mouth } = MOUTHS.man, strays = wide.map((_, k) => 1 + 0.03 * own(id, k)), at = new Float64Array(5);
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
    lies(1, 0);
    const modes = wide.map((w, k) => [at[k], DIES / (Math.PI * w), 1, share(k), 0.25 * own(id, k + 9)]), bank = new Bank(rate, modes);
    let on = true;
    return {
      bank, modes, get on() { return on; },
      looks(t, pitch, pushed) {
        const s = t / rate;
        lies(Math.min(1, s / 0.1) + clamp((s - 0.1) / 0.6, 0, 1), asks(e.how?.open, t / e.n));
        for (let k = 0; k < 5; k++) {
          const long = Math.exp((-Math.PI * wide[k]) / rate), w = (TAU * at[k]) / rate, much = share(k), side = modes[k][4];
          bank.c[k] = long * Math.cos(w); bank.s[k] = long * Math.sin(w); bank.l[k] = much * (1 - side); bank.r[k] = much * (1 + side);
        }
        on = pushed || t < 0.1 * rate;
      },
    };
  },
  /** A bell as small as its note is high; one that is blown over is not let ring half a minute. */
  bell(rate, e, f, id, { ring, of }) {
    const modes = THINGS[of].modes.flatMap(([ratio, loud, secs, , , beats = 0], k) => {
      // (The two of its lowest, which is its note, are no further apart than leaves it one.)
      const apart = k ? beats : Math.min(beats, 0.002), t60 = Math.min(secs, 3.6) * ring, side = k ? 0.5 * own(id, k) : 0;
      return apart > 0 ? [[f * ratio * (1 - 0.3 * apart), t60, 1, 0.7 * loud, side], [f * ratio * (1 + 0.7 * apart), t60, 1, 0.5 * loud, -side]] : [[f * ratio, t60, 1, loud, side]];
    });
    return stays(rate, modes, e, [2.4 * ring, 4000]);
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
 * louder a harder note is (a power); `can`: what it can be asked for. The rest is its strip.
 */
const PAIRS = {
  "bow on strings": { beside: 0.03, leans: 1.4, octave: 3, level: -7, trim: 6.8, room: -10, can: { force: "the weight of the bow: louder and brighter", bright: "where it lies: far along the strings, dark, to beside the bridge, all edge" } },
  "pluck on throat": { beside: 0.1, leans: 1.2, octave: 3, level: -7, room: -14, can: { open: "the jaw: all but shut, to wide open", bright: "where it is plucked: round, to all edge" } },
  "breath on bell": { beside: 0.012, leans: 1.3, octave: 4, level: -8, room: -8, can: { force: "how hard one blows: louder, and more of the crown of the bell wakes" } },
};

/** The vowels a throat has, and the bells whose lowest is their note and their loudest. */
const VOWELS = /^[aeioux]{3}$/, BELLS = ["templebell", "bowl", "saron", "bonang"];

export const strange = ({ by = "bow", on = "strings", seed = 1, ring = 1, apart = 0.6, size = 1, says = "uao", of = "templebell", ...strip } = {}) => {
  const { beside, leans, can, ...stands } = chosen(PAIRS, `${by} on ${on}`, "instrument"), made = { ring, apart, size, says, of };
  if (!VOWELS.test(says)) throw new RangeError(`no throat says "${says}": three of a, e, i, o, u and x`);
  if (!BELLS.includes(of)) throw new RangeError(`no bell "${of}" (there are ${BELLS.join(", ")})`);
  return player(({ rate }) => {
    const x = block();
    return new Poly((e) => {
      const f = hz(e.midi), id = Math.round((e.f % 9973) + 31 * e.midi + 977 * seed), hand = PUSHES[by](rate, e, f, id), thing = THROUGH[on](rate, e, f, id, made);
      // How loud the push makes what it meets, and how loud it is by itself: so each can be as loud as it should. (Of a hard one more is heard past it: hair, nail, wind.)
      const met = Math.sqrt(wakes(thing.modes, hand, 0.5, rate)), bare = Math.sqrt(hand.tones.reduce((a, [, much]) => a + much ** 2 / 2, 0) + hand.hiss(f) ** 2 / 40);
      const loud = (LOUD * clamp(e.vel, 0.02, 1) ** leans) / met, past = (beside * met * 2 ** (3 * (e.vel - 0.7))) / bare;
      let t = 0;
      return { run(L, R, from, to) {
        for (let a = from; a < to; a += LOOK) {
          const n = Math.min(LOOK, to - a), pitch = bent(e.bend, t / e.n, 0.3, 0.6);
          thing.looks(t, pitch, hand.on);
          x.fill(0, 0, n);
          if (hand.on) hand.fill(x, n, t, pitch);
          for (let i = 0; i < n; i++) { x[i] *= loud; L[a + i] += x[i] * past; R[a + i] += x[i] * past; }
          thing.bank.run(x, 0, L, R, a, a + n);
          t += n;
        }
        return thing.on;
      } };
    }, 16);
  }, { ...stands, ...strip }, can);
};
