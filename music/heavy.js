// What a heavy band writes with: strokes that bend, tunes that ache, beats that are
// kept, a bass that goes somewhere, screams in phrases.

import { best, RHYTHMS, steps } from "./compose.js";
import { against, pitches, written } from "./counterpoint.js";
import { chordAt, hits, inBars, join, noted, onto, riff } from "./phrase.js";
import { pitch, readKey } from "./song.js";
import { least, mod, q } from "./time.js";

/**
 * A song told: one of `plans`, each word of it a scene, those with a `?` in one
 * song of two. What a scene leaves empty is left out.
 */
export function told(rand, plans, scenes) {
  const words = rand.pick(plans).split(" ").filter((word) => !word.endsWith("?") || rand.chance(0.5));
  return words.map((word) => {
    const scene = { bars: 4, ...scenes[word.replace("?", "")]() };
    return Object.fromEntries(Object.entries(scene).filter(([, said]) => said));
  });
}

// ---- Riffs ----

/**
 * A `riff` for a hand that also bends: in what a stroke goes on for, `^` pulls it
 * up a half step, `_` lets it down a tone, and `~` slides it into the next
 * without a pick. `V` is the open string let fall by a whole octave.
 */
export function strokes(text) {
  return riff(text.replace(/[\^_~]/g, "-").replaceAll("V", "v")).map((e) => {
    const goes = text.slice(e.src.to).replace(/[ |]/g, "").match(/^[-^_~]*/)[0];
    const bend = text[e.src.from] === "V" ? -12 : goes.includes("^") ? 1 : goes.includes("_") ? -2 : e.bend;
    return { ...e, src: { ...e.src, by: "strokes", text }, ...(bend && { bend }), ...(goes.endsWith("~") && { slide: true }) };
  });
}

/** What stands on its own in a bar: its first stroke, what is left to ring, what is bent. */
const heft = (e) => (e.at.n === 0 ? 4 : 0) + (e.at % 2 === 0 ? 1.5 : e.at % 1 === 0 ? 0.6 : 0) + Math.min(2, Number(e.dur)) * 0.6 + (e.bend ? 1.2 : 0) + (e.semis ? 1 : 0) - (e.mute ? 2 : 0);
/** Only the `keep` heaviest strokes of each bar, and each may ring for so long: a riff made heavier by what is not there. */
export const gutted = (line, keep, ring = 3 / 2) => join(line.bars().map((bar) => {
  const left = [...bar.events].sort((a, b) => heft(b) - heft(a)).slice(0, keep);
  return bar.filter((e) => left.includes(e)).map(({ mute, slide, ...e }, i, all) => {
    const next = all[i + 1]?.at ?? bar.len;
    return { ...e, vel: 1, dur: least(q(ring), next.minus(e.at)) };
  });
}));
/** A riff on the roots of chords, wherever they go. */
export const follows = (line, way) => line.map((e) => ({ ...e, degree: chordAt(way, Number(e.at))[0] }));
/** What the bass has of a riff: all of it, but never up the neck. */
export const floor = (line) => line.map(({ tone, ...e }) => (e.semis > 12 ? { ...e, semis: 0, bend: 0, vel: 0.9 } : e));

// ---- Who drums to a riff ----

/** A kick wherever a low string is struck. */
export const feet = (line) => line.map(({ at, src, semis = 0, vel, mute }) => (semis > 15 ? null : { at, dur: q(1 / 4), src, hit: "kick", vel: mute ? 0.72 : Math.max(0.85, vel) }));

/**
 * Beats kept for so many bars each, `[beat, bars]`: a crash where one begins and one
 * of `runs` where it ends. In the middle of a long one a word is said in passing,
 * and the right hand goes to another plate.
 */
export const kept = (rand, runs, meter, ...parts) => join(parts.map(([beat, bars]) => {
  const run = rand.pick(runs), word = rand.pick(runs.filter((r) => r.len <= 1)), plate = rand.pick("bell", "crash", "open");
  const until = (end, n, line = beat) => join(line.loop(q(meter * n).minus(end.len)), end);
  const moved = beat.map((e) => (e.hit === "ride" || e.hit === "hat" ? { ...e, hit: plate } : e));
  const all = bars > 4 ? join(until(word, 4), until(run, bars - 4, moved)) : until(run, bars);
  return all.and(hits({ crash: "X" }, meter));
}));

// ---- Tunes ----

/** The degrees of a key whose chord has no true fifth: a hand laid on those is only sour. */
export function sour(key) {
  const k = readKey(key);
  return [1, 2, 3, 4, 5, 6, 7].filter((d) => pitch(k, d + 4, 4) - pitch(k, d, 4) !== 7);
}

/** Eight bars of a tune: which thought each says, and how many steps from where it began. */
export const SHAPES = {
  asks: "a0 b0 a0 c1 a1 b2 c4 z", falls: "a4 a3 a2 b0 a4 a3 c1 z", climbs: "a0 a1 b2 c0 a2 a3 b5 z", waits: "a0 -0 a2 -0 a1 b3 c4 z",
  turns: "a0 b1 c0 b-1 a3 b4 c1 z", insists: "a0 a0 b2 b1 a0 a0 c4 z", sinks: "a5 b3 a2 c1 a4 b2 a1 z", calls: "a2 c0 a2 c-1 b3 a5 c1 z",
};
/** Ways home in the last bar: degrees from home, and their beats. */
const ENDS = {
  4: [[[2, 1], [1, 3]], [[2, 3 / 2], [1, 5 / 2]], [[3, 1], [2, 1], [1, 2]], [[0, 1], [1, 3]], [[2, 2], [1, 2]]],
  3: [[[2, 1], [1, 2]], [[3, 1 / 2], [2, 1 / 2], [1, 2]], [[0, 1], [1, 2]], [[2, 3 / 2], [1, 3 / 2]]],
};
/** One bar's thought: its rhythm, the steps it takes, and whether it sets out with a sigh. */
const thought = (rand, { rhythms, leap, sighs }) => {
  const rhythm = rand.pick(rhythms);
  const steps = rhythm.map(() => (rand.chance(leap) ? rand.pick(-3, 3, 4, 5) : rand.pick(-2, -1, -1, 1, 1, 2)));
  return { rhythm, steps, sigh: rand.chance(sighs) };
};
/** A thought from a degree on, as `{ long, degree, leans }`; a rest has no degree. `chord(beat)` is what sounds under it. */
function sung({ rhythm, steps, sigh }, from, chord) {
  let [at, end, leans] = [from, 0, false];
  return rhythm.map((long, i) => {
    const beat = end;
    end += Math.abs(long);
    if (long < 0) return { long: -long };
    if (i && !leans) at += steps[i];
    if (!leans && (beat % 2 === 0 || long >= 1.5)) at = onto(at, chord(beat));
    leans = sigh && i === 0 && rhythm[1] > 0 && long <= 2;
    return { long, degree: at + (leans ? 1 : 0), leans };
  });
}
/** How much a tune, a list of bars, is one that aches. */
function aches(bars, middle) {
  const said = bars.map((bar) => bar.filter((n) => n.degree !== undefined)), all = said.flat(), d = all.map((n) => n.degree);
  const [low, high] = [Math.min(...d), Math.max(...d)], leaps = steps(d);
  const top = said.findIndex((bar) => bar.some((n) => n.degree === high)), first = d.indexOf(high), sighs = all.filter((n) => n.leans).length;
  let x = -2.5 * Math.max(0, high - low - 9) - 2.5 * Math.max(0, 6 - (high - low)) - 2 * (d.filter((v) => v === high).length - 1);
  x += (top >= 4 && top <= 6 ? 3 : -2) + Math.min(3, all[first].long) * 0.8;
  x -= 12 * Math.max(0, leaps.filter((s) => s === 0).length / leaps.length - 0.12) + 1.5 * leaps.filter((s) => Math.abs(s) > 6).length;
  // (Two or three sighs are felt, eight are a habit.)
  x += sighs >= 1 && sighs <= 3 ? 2 : -1.5 * Math.max(0, sighs - 3);
  // A leap is made good by a step back.
  leaps.slice(0, -1).forEach((s, i) => { if (Math.abs(s) >= 3) x += Math.sign(leaps[i + 1]) === -Math.sign(s) && Math.abs(leaps[i + 1]) <= 2 ? 1.2 : -1.2; });
  // It breathes: some bars rise and some fall.
  const goes = said.filter((bar) => bar.length).map((bar) => Math.sign(bar.at(-1).degree - bar[0].degree));
  x -= 1.5 * Math.max(0, 3 - goes.filter((g) => g > 0).length) + Math.max(0, 2 - goes.filter((g) => g < 0).length);
  // The way to the highest note is a leap, or a climb.
  x += first > 0 && leaps[first - 1] >= 2 ? 1.5 : 0;
  return x + Math.min(7, new Set(d).size) - 0.8 * Math.abs(d.reduce((a, b) => a + b) / d.length - middle);
}
/**
 * A tune that aches: one thought, moved about and answered; on a strong beat it
 * leans on the note over the chord's and gives in; it leaps up to its one highest
 * note, late, and holds it; and it comes home. Where its shape waits it holds a
 * note, or is `still`.
 */
export function plaint(rand, way, { rhythms = RHYTHMS.broad, middle = 8, shape = rand.pick(Object.keys(SHAPES)), leap = 0.3, sighs = 0.4, still = false, meter = 4 } = {}) {
  const draw = () => {
    const thoughts = {}, bars = [];
    SHAPES[shape].split(" ").forEach((word, b) => {
      const name = word[0], chord = (beat) => chordAt(way, meter * b + beat), last = bars.flat().findLast((n) => n.degree !== undefined)?.degree;
      if (name === "-") bars.push([{ long: meter, ...(!still && { degree: onto(last, chord(0)) }) }]);
      else if (name === "z") {
        const home = 7 * Math.round((last - 1.5) / 7);
        bars.push(rand.pick(ENDS[meter]).map(([degree, long]) => ({ long, degree: home + degree })));
      } else {
        thoughts[name] ??= thought(rand, { rhythms, leap, sighs });
        bars.push(sung(thoughts[name], onto(middle - 2 + Number(word.slice(1)), chord(0)), chord));
      }
    });
    return bars;
  };
  const bars = best(60, draw, (bars) => aches(bars, middle));
  return noted(bars, meter);
}

/** What a second line says in a bar of four, by how many notes the tune has there. */
const REPLIES = { 1: [[1, 1, 1, 1], [3 / 2, 1 / 2, 1, 1], [1, 1, 2]], 2: [[2, 1, 1], [1, 1, 2]], 3: [[4], [2, 2]] };
/** A second line of its own to a tune: it moves where the tune holds, holds where that moves, and goes the other way. */
export function apart(rand, tune, way, key, { meter = 4 } = {}) {
  const k = readKey(key), octave = 3;
  const line = tune.events.map((e) => ({ at: Number(e.at), long: Number(e.dur), midi: pitch(k, e.degree, octave) }));
  const rhythm = tune.bars(meter).flatMap((bar, b, all) => {
    const busy = bar.events.length;
    const said = b === all.length - 1 ? [meter] : meter === 3 ? (busy > 1 ? [3] : [1, 1, 1]) : rand.pick(REPLIES[Math.min(3, busy)]);
    return said.map((long, i) => ({ long, at: said.slice(0, i).reduce((x, y) => x + y, meter * b) }));
  });
  const mean = line.reduce((s, n) => s + n.midi, 0) / line.length, [low, high] = [Math.round(mean - 15), Math.round(mean + 1)];
  const found = against(rand, [line], rhythm, {
    scale: pitches(k, low, high), low, high, from: Math.round(mean - 6), width: 6, higher: [line],
    chord: (at) => chordAt(way, at).map((d) => mod(pitch(k, d, 4), 12)), strong: (at) => at % meter === 0,
  });
  return inBars(meter).notes(written(found, k, octave, { meter, beats: Number(tune.len) }));
}

/** A bar of a bass, in steps over the root and their beats; `to` leads to the next root. */
const WALKS = {
  4: { held: "0:3 to:1", walk: "0:1 2:1 4:1 to:1", lilt: "0:3/2 4:1/2 7:1 to:1", drive: "0:2 7:1 to:1" },
  3: { held: "0:2 to:1", walk: "0:1 4:1 to:1", lilt: "0:1 4:1/2 7:1/2 to:1", drive: "0:2 to:1" },
};
/** A bass under chords that is going somewhere: `held`, `walk`, `lilt` or `drive`. */
export function walks(way, how, { meter = 4 } = {}) {
  const roots = way.bars(meter).map((bar) => bar.events[0].chord[0]).map((d) => (d > 5 ? d - 7 : d));
  return inBars(meter).notes(roots.map((root, b) => {
    const gap = roots[(b + 1) % roots.length] - root, side = Math.sign(gap);
    // From a step on the far side of it, or, where it is itself only a step off, from beyond; round a root that stays, by turns.
    const to = gap === 0 ? root + (b % 2 ? 4 : -1) : root + (Math.abs(gap) === 1 ? 2 * side : gap - side);
    return WALKS[meter][how].replace(/(\w+)(?=:)/g, (step) => (step === "to" ? to : root + Number(step)));
  }).join(" | "));
}

/** Where one screams in eight bars: `s` a short word, `l` most of a bar, `L` most of two; and seldom. */
const SELDOM = ["- | - | - | s l | L | - | -", "- | - | L | - | - | L"];
const CRIES = [
  "- | s l | - | s s l | - | - | L", "L | - | s s s | l | - | - | l", SELDOM[0], "- | l | s s l | - | - | l | s s l | -",
  "s s l | - | s s l | - | s s s | L | -", SELDOM[1], "l | s s | - | - | l | s s l | - | -",
];
/** Eight bars of screams, in phrases: a few words and a long one, and time to breathe. */
export function cries(rand, { meter = 4, sparse = false } = {}) {
  return inBars(meter).notes(rand.pick(sparse ? SELDOM : CRIES).split(" | ").map((bar) => {
    if (bar === "-") return `-:${meter}`;
    const words = bar.split(" "), up = 5 + rand.pick(0, 0, -2), left = (bar.endsWith("L") ? 2 : 1) * meter - words.filter((w) => w === "s").length / 2;
    const breath = { s: left, l: 1 / 2, L: 3 / 2 }[words.at(-1)];
    return [...words.map((w, i) => (w === "s" ? `${up - (i % 2)}:1/2` : `${up + 1}:${q(left - breath)}`)), `-:${q(breath)}`].join(" ");
  }).join(" | ")).means("rages");
}
