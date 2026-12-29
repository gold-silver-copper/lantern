// What breakcore and living share: a knife with a notation of its own, tunes
// made of one motif, and what a drummer hears in a tune.

import { best } from "./compose.js";
import { inBars, join, phrase, rest } from "./phrase.js";
import { pitch, readKey } from "./song.js";
import { q } from "./time.js";

const mod = (x, n) => ((x % n) + n) % n;
const spell = (x) => String(q(x));

// ---- The knife ----

const PIECE = /([a-pA-P.])([^a-pA-P.\s]*)/g;
/**
 * Two beats of tape cut by a line of text, an eighth a letter: `a` to `p` are
 * the eighths of two bars, `A` to `P` those of the `other` tape, `.` is silence.
 * After a letter: `_` an eighth longer, `4` so many times in its time, `/` and
 * `\` each time higher or lower, `<` backwards, `^` and `v` a fourth up or
 * down, `~` drawn out, `#` through too few numbers. So `ab c4 ef g6/_`.
 */
export function cut(loop, text, other = loop) {
  const reels = [loop, other].map((l) => l.loop(16));
  const left = text.replace(PIECE, "").trim();
  if (left) throw new SyntaxError(`a cut cannot read "${left}" in "${text}"`);
  return join([...text.matchAll(PIECE)].map(([, letter, marks]) => {
    const len = q((1 + (marks.match(/_/g)?.length ?? 0)) / 2);
    if (letter === ".") return rest(len);
    const low = letter.toLowerCase(), from = (low.charCodeAt(0) - 97) / 2;
    const has = (x) => marks.includes(x), times = Number(/\d+/.exec(marks)?.[0] ?? 1), each = len.over(times);
    let piece = reels[low === letter ? 0 : 1].slice(from, len.plus(from));
    if (has("~")) piece = piece.take(len.over(2)).lasting(len).map((e) => ({ ...e, dur: e.dur.times(2) })).slow(2, 0.04);
    if (has("<")) piece = piece.reverse();
    if (has("^")) piece = piece.pitch(5);
    if (has("v")) piece = piece.pitch(-5);
    if (has("#")) piece = piece.crush(14);
    if (times === 1) return piece;
    // (A roll is played: it grows.)
    const one = piece.take(each), way = has("/") ? 1 : has("\\") ? -1 : 0;
    return join(Array.from({ length: times }, (_, i) => one.pitch((way * 12 * i) / times).loud(times > 3 ? 0.6 + (0.4 * (i + 1)) / times : 1)));
  }));
}

/** A tune said by a drum: the stroke on the second beat of a tape, as high as each note. */
export function sings(loop, line, key, bpm, octave = 4) {
  const own = readKey(key), stroke = loop.slice(1, 3 / 2);
  const heard = 55.3 + 12 * Math.log2(bpm / (loop.events[0].tape.bpm ?? bpm));
  const up = line.events.map((e) => pitch(own, e.degree, octave) - heard);
  // (All of it by the same octaves: it is the shape that is known again.)
  const mean = up.reduce((a, b) => a + b, 0) / (up.length || 1), fold = 12 * Math.round((mean - 3) / 12);
  return line.map((e, i) => { const [s] = stroke.pitch(up[i] - fold).events; return { ...s, at: e.at, dur: e.dur <= s.dur ? e.dur : s.dur }; });
}

/** Everybody but those `left` silent from a beat of a section on, for so many. */
export function hush(parts, from, beats, { left = [], meter = 4 } = {}) {
  return Object.fromEntries(Object.entries(parts).map(([who, line]) => [who, !line?.events || who === "over" || left.includes(who) ? line : quiet(line.loop(meter * parts.bars), from, beats)]));
}
const quiet = (line, from, beats) => join(line.take(from), rest(beats), line.skip(q(from).plus(beats)));

// ---- What is heard in a tune ----

/** How many of the last two beats of a bar it leaves free. */
export const room = (line, bar, meter = 4) => {
  const from = meter * bar + meter - 2, struck = line.events.filter((e) => e.at >= from && e.at < from + 2);
  return struck.length ? Math.min(2, Number(struck[0].at) - from) : 2;
};
/** A beat played by somebody who listens: a fill where the tune has room at the end of a line, and no ghost twice the same. */
export function heard(rand, beat, tune, fills, bars = 8) {
  return join(beat.loop(4 * bars).bars().map((b, i) => {
    const alive = b.filter((e) => e.vel > 0.4 || rand.chance(0.7));
    const much = i % 4 === 3 ? 2 : i % 2 && room(tune, i) >= 2 ? 1 : 0;
    return much ? join(alive.take(4 - much), rand.pick(fills).skip(2 - much)) : alive;
  }));
}
/** Leant on where it is strong, and grown towards its highest. */
export function phrased(line) {
  const high = Math.max(...line.events.map((e) => e.degree)), top = Number(line.events.find((e) => e.degree === high)?.at ?? 0), all = Number(line.len);
  return line.map((e) => ({ ...e, vel: Math.min(1, 0.6 + (e.at.d === 1 ? 0.1 : 0) + (e.dur >= 3 / 2 ? 0.05 : 0) + 0.22 * Math.max(0, 1 - Math.abs(Number(e.at) - top) / (all / 2))) }));
}
/** A tune of four beats told in three: its last two go by in one. */
export const waltzed = (line) => join(line.bars().map((bar) => phrase(bar.map((e) => {
  const to = (t) => (t <= 2 ? q(t) : q(t).plus(2).over(2)), at = to(e.at), end = to(e.at.plus(e.dur));
  return { ...e, at, dur: end.minus(at) };
}).events, 3)));
/** Its eighths long and short, as a rider's are. */
export const swung = (line) => line.map((e) => {
  const to = (t) => { const x = q(t), half = x.minus(Math.floor(x)); return half.is(1 / 2) ? x.plus(1 / 6) : x; }, at = to(e.at);
  return { ...e, at, dur: to(e.at.plus(e.dur)).minus(at) };
});
const chordAt = (way, at) => way.events.find((c) => c.at <= mod(at, way.len) && mod(at, way.len) < c.at.plus(c.dur))?.chord ?? [1, 3, 5];
const onto = (degree, chord, way = -1) => {
  for (let d = 0; d < 7; d++) for (const x of [degree + d * way, degree - d * way]) if (chord.some((c) => mod(c - x, 7) === 0)) return x;
  return degree;
};
/** A line moved over other chords: what it leans on becomes theirs. */
export const fits = (line, way) => line.map((e) => (e.at.d === 1 && (e.at.n % 2 === 0 || e.dur >= 3 / 2) ? { ...e, degree: onto(e.degree, chordAt(way, Number(e.at))) } : e));
/** A bass that walks: root, on through the chord, and by a step into the next. */
export function walk(rand, way, beats = way.len) {
  const text = [];
  for (let b = 0; b < beats; b++) {
    const chord = chordAt(way, b), next = chordAt(way, b + 1), root = chord[0] > 4 ? chord[0] - 7 : chord[0], to = next[0] > 4 ? next[0] - 7 : next[0];
    if (b && b % 4 === 0) text.push("|");
    const first = b === 0 || chordAt(way, b - 1) !== chord;
    text.push(first ? `${root}` : next !== chord ? `${to + rand.pick(-1, 1)}` : `${root + rand.pick(2, 4, 4, 5)}`);
  }
  return inBars(4).notes(text.join(" "));
}

// ---- A tune one keeps ----

/** Bars to say something in: of them a tune takes one or two, and stays with them. */
export const SAYS = {
  sung: [[3 / 2, 1 / 2, 2], [1, 1 / 2, 1 / 2, 2], [1 / 2, 1 / 2, 1, 2], [3 / 2, 3 / 2, 1], [1, 1, 3 / 2, 1 / 2], [-1 / 2, 1 / 2, 1, 2], [-1, 1, 1, 1], [3 / 2, 1, 3 / 2]],
  broad: [[3, 1], [2, 1, 1], [2, 2], [5 / 2, 1 / 2, 1], [1, 3], [3 / 2, 1 / 2, 2], [1 / 2, 7 / 2]],
  quick: [[1 / 2, 1 / 2, 1 / 2, 1 / 2, 1, 1], [3 / 4, 3 / 4, 1 / 2, 1, 1], [1 / 2, 1 / 2, 1, 1 / 2, 1 / 2, 1], [3 / 4, 3 / 4, 1 / 2, 3 / 4, 3 / 4, 1 / 2], [1, 1 / 2, 1 / 2, 1 / 2, 3 / 2], [-1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2, 3 / 2]],
  holes: [[1 / 2, 1 / 2, 1, -2], [3 / 4, 3 / 4, 3 / 2, -1], [-1, 1 / 2, 1 / 2, 1, -1], [1, -1 / 2, 1 / 2, 1, -1], [1 / 2, 1, 1 / 2, -2], [3 / 2, 1 / 2, -2]],
  seven: [[3 / 2, 1 / 2, 1, 1, 3], [1, 1 / 2, 1 / 2, 2, 3], [1, 1, 2, 1, 2], [2, 1, 1, 1, 2], [3 / 2, 3 / 2, 1, 1, 2], [3, 1, 3 / 2, 3 / 2], [1 / 2, 1 / 2, 1, 2, 1, 2], [2, 1 / 2, 1 / 2, 1, 3]],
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
    const thought = { a: cell(), b: cell() }, plan = rand.pick(bars > 4 ? PLANS : SHORT);
    // (It goes to the top in the rhythm it is known by.)
    const top = { ...thought.a, goes: thought.a.goes.map((x, i) => (i === 1 ? rand.pick(1, 2, 3) : x)), from: rand.pick(3, 4) };
    const leaves = rand.pick([1, meter - 1], [meter], [1 / 2, 1 / 2, meter - 1], [3 / 2, meter - 3 / 2]);
    const ends = rand.pick([1, meter - 2, -1], [1 / 2, 1 / 2, meter - 2, -1], [3 / 2, meter - 5 / 2, -1], [meter - 1, -1], [1, 1, meter - 2]);
    return plan.split(" ").flatMap((said, bar) => {
      const { long, goes, from } = said === "^" ? top : said === "?" ? { long: leaves, goes: leaves.map(() => rand.pick(-1, 1)), from: 0 } : said === "." ? { long: ends, goes: ends.map(() => -1), from: rand.pick(-2, -1, 0) } : thought[said[0]];
      let at = onto(middle + from + (Number(said.slice(1)) || 0), chordAt(way, meter * bar)), beat = 0;
      return long.map((n, i) => {
        if (n < 0) { beat -= n; return { bar, long: -n }; }
        const step = goes[i] ?? 0;
        if (i) at += step;
        if (i && (beat % 2 === 0 || n >= 3 / 2)) at = onto(at, chordAt(way, meter * bar + beat), Math.sign(step) || -1);
        if (said === "." && !(ends[i + 1] > 0)) at = onto(at, [1]);
        beat += n;
        return { bar, long: n, degree: at, open: said === "?" };
      });
    });
  };
  const good = (all) => {
    const sung = all.filter((n) => n.degree !== undefined), d = sung.map((n) => n.degree), top = Math.max(...d), span = top - Math.min(...d);
    const steps = d.slice(1).map((x, i) => x - d[i]), first = sung.filter((n) => n.bar === 0), own = first.slice(1).map((n, i) => n.degree - first[i].degree);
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
  return phrased(inBars(meter).notes(Array.from({ length: bars }, (_, b) => kept.filter((n) => n.bar === b).map((n) => `${n.degree ?? "-"}:${spell(n.long)}`).join(" ")).join(" | ")));
}
/** Said in one breath: what goes on by a step is slid into. */
export const legato = (line) => line.map((e, i, all) => { const next = all[i + 1]; return next && next.at.is(e.at.plus(e.dur)) && next.at % 4 !== 0 && Math.abs(next.degree - e.degree) <= 2 && next.degree !== e.degree ? { ...e, slide: true } : e; });
