// What breakcore and living share: a knife with a notation of its own, tunes
// made of one motif, and what a drummer hears in a tune.

import { best } from "./compose.js";
import { hits, inBars, join, rest } from "./phrase.js";
import { pitch, readKey } from "./song.js";
import { least, q } from "./time.js";

const mod = (x, n) => ((x % n) + n) % n;

// ---- How a song is told ----

/** The scenes of a story one by one; one with a `?` is told by some and left out by others. */
export function* told(story, rand) {
  for (const scene of story.split(" ")) if (!scene.endsWith("?") || rand.chance(0.5)) yield scene.replace("?", "");
}
/** Every line of a section changed: `f(line, who)`. */
export const lines = (section, f) => Object.fromEntries(Object.entries(section).map(([who, x]) => [who, x?.events ? f(x, who) : x]));
/** Everybody but those `left` silent from a beat of a section on, for so many. */
export const hush = (section, from, beats, { left = [], meter = 4 } = {}) => lines(section, (line, who) => {
  if (who === "over" || left.includes(who)) return line;
  const all = line.loop(meter * section.bars);
  return join(all.take(from), rest(beats), all.skip(q(from).plus(beats)));
});
const NOTES = "c c# d d# e f f# g g# a a# b".split(" ");
/** A key so many semitones higher: `d minor`, `f minor`. */
export const keyUp = (key, semis) => `${NOTES[(readKey(key).tonic + semis) % 12]} ${key.split(" ")[1]}`;

// ---- The knife ----

/** Two bars each, in the manner of the records everybody cuts, or of nobody's. */
export const BREAKS = {
  brother: { kit: "break", bpm: [134, 144], beat: hits({ kick: "X-x-------xx---- X-x-------x-----", snare: "----X--o-o--X--o -o--X--o-o----X-", ride: "x-x-x-x-x-x-x-x-", crash: "---------------- ----------x-----" }) },
  drummer: { kit: "studio", bpm: [112, 126], beat: hits({ kick: "X-x---x---x--x-- X-x---x---x--x--", snare: "----X--o-o-oX--o ----X--o-o-oX-oo", hat: "xxxxxxx-xxxxx-xx", open: "-------x-----x--" }) },
  thinker: { kit: "break", bpm: [124, 138], beat: hits({ kick: "X-----x--xx----- X--x--x---x-----", snare: "----X--x-o--X--- ----X--o-x--X-o-", hat: "x-x-x-x-x-x-x-x-", bell: "x---x---x---x---" }) },
  rider: { kit: "studio", bpm: [116, 128], beat: hits({ kick: "X--x----X-xx---- X--x--x-X--x----", snare: "----X-------X--o ----X--o----X---", tom: "--x---xx--x---x- --x---xx--x-xx--", floor: "---------------- -------------xx-", rim: "x--x--x-x--x--x-" }) },
  steamer: { kit: "break", bpm: [138, 150], beat: hits({ kick: "X--x--x---x----- X-x---x--x------", snare: "----X--o----X--o ----X--o-o--X-oo", hat: "x-xxx-x-x-xxx-x-", open: "---------------- --------------x-" }) },
  stumbler: { kit: "studio", bpm: [120, 134], beat: hits({ kick: "X-----x-x-x----- X-----x---xx----", snare: "----X-o--o--X--- o---X--o-o--X-X-", ride: "x---x---x---x---", foot: "--x---x---x---x-" }) },
  giant: { kit: "heavy", bpm: [118, 130], beat: hits({ kick: "X-x-----X-x---x- X-x-----X--x----", snare: "----X-------X--- ----X--o----X-x-", hat: "x-x-x-x-x-x-x-x-", crash: "x--------------- ----------------" }) },
  marcher: { kit: "march", bpm: [126, 140], beat: hits({ bass: "X-----x-X------- X--x----X-x-----", snare: "x-ooX-ooxoxoX-oo xoooX-oo3-3-X3x-", cymbal: "x---------------  ---------------x" }) },
};

/** A tape drawn out to twice its length, as high as it was, by grains of so many seconds. */
export const drawn = (tape, grain = 0.06) => tape.slow(2, grain).map((e) => ({ ...e, dur: e.dur.times(2) })).lasting(tape.len.times(2));

const PIECE = /([a-pA-P.])([^a-pA-P.\s]*)/g;
/**
 * Two beats of tape cut by a line of text, an eighth a letter: `a` to `p` are
 * the eighths of two bars, `A` to `P` those of the `other` tape, `.` is silence.
 * After a letter: `_` an eighth longer, `4` so many times in its time, `/` and
 * `\` each time higher or lower, `<` backwards, `^` and `v` a fourth up or
 * down, `~` drawn out, `#` through too few numbers. So `ab c4 ef g6/_`.
 */
export function cut(loop, text, other = loop) {
  const left = text.replace(PIECE, "").trim();
  if (left) throw new SyntaxError(`a cut cannot read "${left}" in "${text}"`);
  return join([...text.matchAll(PIECE)].map(([, letter, marks]) => {
    const has = (x) => marks.includes(x), len = q(marks.split("_").length / 2);
    if (letter === ".") return rest(len);
    const low = letter.toLowerCase(), from = (low.charCodeAt(0) - 97) / 2;
    let piece = (low === letter ? loop : other).loop(16).slice(from, len.plus(from));
    if (has("~")) piece = drawn(piece.take(len.over(2)), 0.04);
    if (has("<")) piece = piece.reverse();
    if (has("^")) piece = piece.pitch(5);
    if (has("v")) piece = piece.pitch(-5);
    if (has("#")) piece = piece.crush(14);
    // (A roll is played: it grows.)
    const times = Number(/\d+/.exec(marks)?.[0] ?? 1), one = piece.take(len.over(times)), way = has("/") ? 12 : has("\\") ? -12 : 0;
    return join(Array.from({ length: times }, (_, i) => one.pitch((way * i) / times).loud(times > 3 ? 0.6 + (0.4 * (i + 1)) / times : 1)));
  }));
}

/** A tune said by a drum: the stroke on the second beat of a tape, as high as each note. */
export function sings(loop, line, key, bpm) {
  const own = readKey(key), stroke = loop.slice(1, 3 / 2);
  const heard = 55.3 + 12 * Math.log2(bpm / (loop.events[0].tape.bpm ?? bpm));
  const up = line.events.map((e) => pitch(own, e.degree, 4) - heard);
  // (All of it by the same octaves: it is the shape that is known again.)
  const mean = up.reduce((a, b) => a + b, 0) / (up.length || 1), fold = 12 * Math.round((mean - 3) / 12);
  return line.map((e, i) => { const [s] = stroke.pitch(up[i] - fold).events; return { ...s, at: e.at, dur: least(e.dur, s.dur) }; });
}

// ---- What is heard in a tune ----

/** The note or chord of a phrase that sounds at a beat. */
export const soundsAt = (line, at) => line.events.find((e) => e.at <= at && at < e.at.plus(e.dur));
/** How many of the last two beats of a bar it leaves free. */
export const room = (line, bar) => {
  const from = 4 * bar + 2, struck = line.events.find((e) => e.at >= from && e.at < from + 2);
  return struck ? Number(struck.at) - from : 2;
};
/** Eight bars of a beat played by somebody who listens: a fill where the tune has room at the end of a line, and no ghost twice the same. */
export const heard = (rand, beat, tune, fills) => join(beat.loop(32).bars().map((b, i) => {
  const alive = b.filter((e) => e.vel > 0.4 || rand.chance(0.7));
  const much = i % 4 === 3 ? 2 : i % 2 && room(tune, i) >= 2 ? 1 : 0;
  return much ? join(alive.take(4 - much), rand.pick(fills).skip(2 - much)) : alive;
}));
/** Leant on where it is strong, and grown towards its highest. */
export function phrased(line) {
  const high = Math.max(...line.events.map((e) => e.degree)), top = Number(line.events.find((e) => e.degree === high)?.at ?? 0), half = line.len / 2;
  return line.map((e) => ({ ...e, vel: Math.min(1, 0.6 + (e.at.d === 1 ? 0.1 : 0) + (e.dur >= 3 / 2 ? 0.05 : 0) + 0.22 * Math.max(0, 1 - Math.abs(Number(e.at) - top) / half)) }));
}
/** Said in one breath: what goes on by a step is slid into. */
export const legato = (line) => line.map((e, i, all) => {
  const next = all[i + 1], step = Math.abs(next?.degree - e.degree);
  return next?.at.is(e.at.plus(e.dur)) && next.at % 4 !== 0 && step > 0 && step <= 2 ? { ...e, slide: true } : e;
});
/** Every time in a phrase moved to another. */
const bent = (line, to) => line.map((e) => { const at = to(e.at); return { ...e, at, dur: to(e.at.plus(e.dur)).minus(at) }; });
/** Nothing over `top`, a MIDI number, for whoever plays in that octave: what is higher is sung an octave lower, or two. */
export const tucked = (line, key, octave, top) => line.map((e) => ({ ...e, degree: e.degree - 7 * Math.max(0, Math.ceil((pitch(readKey(key), e.degree, octave) - top) / 12)) }));
/** A tune of four beats told in three: its last two go by in one. */
export const waltzed = (line) => join(line.bars().map((bar) => bent(bar, (t) => (t <= 2 ? t : t.plus(2).over(2))).lasting(3)));
/** Its eighths long and short, as a rider's are. */
export const swung = (line) => bent(line, (t) => (t.minus(Math.floor(t)).is(1 / 2) ? t.plus(1 / 6) : t));

const chordAt = (way, at) => soundsAt(way, mod(at, way.len)).chord;
/** The note of a chord nearest to a degree, looked for first the `way` one is going. */
const onto = (degree, chord, way = -1) => {
  for (let d = 0; d < 7; d++) for (const x of [degree + d * way, degree - d * way]) if (chord.some((c) => mod(c - x, 7) === 0)) return x;
  return degree;
};
/** A line moved over other chords: what it leans on becomes theirs. */
export const fits = (line, way) => line.map((e) => (e.at.d === 1 && (e.at.n % 2 === 0 || e.dur >= 3 / 2) ? { ...e, degree: onto(e.degree, chordAt(way, e.at)) } : e));
/** A bass that walks: root, on through the chord, and by a step into the next. */
export function walk(rand, way, beats = way.len) {
  const root = ([low]) => (low > 4 ? low - 7 : low);
  return inBars(4).notes(Array.from({ length: Number(beats) }, (_, b) => {
    const [before, chord, next] = [b - 1, b, b + 1].map((at) => chordAt(way, at));
    const degree = b === 0 || before !== chord ? root(chord) : next !== chord ? root(next) + rand.pick(-1, 1) : root(chord) + rand.pick(2, 4, 4, 5);
    return b && b % 4 === 0 ? `| ${degree}` : degree;
  }).join(" "));
}

// ---- A tune one keeps ----

/** Rhythms of a bar in beats, a minus a rest: `3/2 1/2 2 | 1 3`. */
const rhythms = (text) => text.split(" | ").map((bar) => bar.split(" ").map((x) => Number(q(x))));
/** Bars to say something in: of them a tune takes one or two, and stays with them. */
export const SAYS = {
  sung: rhythms("3/2 1/2 2 | 1 1/2 1/2 2 | 1/2 1/2 1 2 | 3/2 3/2 1 | 1 1 3/2 1/2 | -1/2 1/2 1 2 | -1 1 1 1 | 3/2 1 3/2"),
  broad: rhythms("3 1 | 2 1 1 | 2 2 | 5/2 1/2 1 | 1 3 | 3/2 1/2 2 | 1/2 7/2"),
  quick: rhythms("1/2 1/2 1/2 1/2 1 1 | 3/4 3/4 1/2 1 1 | 1/2 1/2 1 1/2 1/2 1 | 3/4 3/4 1/2 3/4 3/4 1/2 | 1 1/2 1/2 1/2 3/2 | -1/2 1/2 1/2 1/2 1/2 3/2"),
  holes: rhythms("1/2 1/2 1 -2 | 3/4 3/4 3/2 -1 | -1 1/2 1/2 1 -1 | 1 -1/2 1/2 1 -1 | 1/2 1 1/2 -2 | 3/2 1/2 -2"),
  seven: rhythms("3/2 1/2 1 1 3 | 1 1/2 1/2 2 3 | 1 1 2 1 2 | 2 1 1 1 2 | 3/2 3/2 1 1 2 | 3 1 3/2 3/2 | 1/2 1/2 1 2 1 2 | 2 1/2 1/2 1 3"),
};
/** Which bar says what: `a`, `b` a bar and how far up it is said, `?` left open, `^` to the top, `.` home. */
const PLANS = ["a0 b0 a0 ? a0 b0 ^ .", "a0 a1 a2 ? a0 a1 ^ .", "a0 a-1 b0 ? a0 a-1 ^ .", "a0 a0 b0 ? a0 a0 ^ .", "a0 ? a1 ? a0 a2 ^ .", "a0 a2 b1 ? a0 a2 ^ ."];
const SHORT = ["a0 b0 ^ .", "a0 a1 ^ .", "a0 a-1 ^ .", "a0 ? ^ ."];

/**
 * A tune about one bar: that is said, moved, answered and left open, goes to
 * its highest once, and comes home. `says` are the rhythms it may be in.
 */
export function hook(rand, way, { says = SAYS.sung, middle = 4, meter = 4, bars = 8, high = 11 } = {}) {
  const write = () => {
    const cell = () => { const long = rand.pick(says); return { long, goes: long.map(() => rand.pick(-1, -1, 1, 1, 2, -2, rand.pick(3, 4, -3, 0))), from: rand.pick(-3, -1, 0, 1) }; };
    const [a, b] = [cell(), cell()], plan = rand.pick(bars > 4 ? PLANS : SHORT);
    // (It goes to the top in the rhythm it is known by.)
    const top = { ...a, goes: a.goes.map((x, i) => (i === 1 ? rand.pick(1, 2, 3) : x)), from: rand.pick(3, 4) };
    const leaves = rand.pick([1, meter - 1], [meter], [1 / 2, 1 / 2, meter - 1], [3 / 2, meter - 3 / 2]);
    const ends = rand.pick([1, meter - 2, -1], [1 / 2, 1 / 2, meter - 2, -1], [3 / 2, meter - 5 / 2, -1], [meter - 1, -1], [1, 1, meter - 2]);
    const thoughts = {
      a: () => a, b: () => b, "^": () => top,
      "?": () => ({ long: leaves, goes: leaves.map(() => rand.pick(-1, 1)), from: 0 }),
      ".": () => ({ long: ends, goes: ends.map(() => -1), from: rand.pick(-2, -1, 0) }),
    };
    return plan.split(" ").flatMap(([what, ...up], bar) => {
      const { long, goes, from } = thoughts[what]();
      let at = onto(middle + from + Number(up.join("")), chordAt(way, meter * bar)), beat = 0;
      return long.map((n, i) => {
        if (n < 0) { beat -= n; return { bar, long: -n }; }
        if (i) at += goes[i];
        if (i && (beat % 2 === 0 || n >= 3 / 2)) at = onto(at, chordAt(way, meter * bar + beat), Math.sign(goes[i]) || -1);
        if (what === "." && !(ends[i + 1] > 0)) at = onto(at, [1]);
        beat += n;
        return { bar, long: n, degree: at, open: what === "?" };
      });
    });
  };
  const good = (all) => {
    const sung = all.filter((n) => n.degree !== undefined), d = sung.map((n) => n.degree), top = Math.max(...d), span = top - Math.min(...d);
    const steps = d.slice(1).map((x, i) => x - d[i]), first = sung.filter((n) => n.bar === 0), own = steps.slice(0, first.length - 1);
    let x = -2 * Math.max(0, span - 9) - 2 * Math.max(0, 6 - span) - 3 * Math.max(0, top - high);
    const peaks = sung.filter((n) => n.degree === top);
    x -= 3 * (peaks.length - 1) + (peaks[0].bar === bars - 2 ? 0 : 7);
    // One bar to know it by: a leap in it, two lengths at least, and not a scale.
    x += (own.some((s) => Math.abs(s) >= 2) ? 3 : 0) + (new Set(first.map((n) => n.long)).size > 1 ? 2 : 0) - 3 * own.filter((s) => s === 0).length - (first.length < 3 ? 3 : 0);
    x -= 10 * Math.max(0, steps.filter((s) => s === 0).length / steps.length - 0.12) + 2 * steps.filter((s) => Math.abs(s) > 5).length;
    steps.forEach((s, i) => { if (Math.abs(s) >= 3 && i + 1 < steps.length) x += steps[i + 1] * s < 0 && Math.abs(steps[i + 1]) <= 2 ? 0.8 : -1.2; });
    // What is left open does not end at home.
    x -= 3 * sung.filter((n, i) => n.open && !sung[i + 1]?.open && mod(n.degree - 1, 7) === 0).length;
    return x + Math.min(6, new Set(d).size);
  };
  const kept = best(90, write, good);
  return phrased(inBars(meter).notes(Array.from({ length: bars }, (_, b) => kept.filter((n) => n.bar === b).map((n) => `${n.degree ?? "-"}:${q(n.long)}`).join(" ")).join(" | ")));
}
