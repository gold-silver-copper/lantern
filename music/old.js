// What the old genres share: tunes for a voice, how they are told again, how
// they are played, and how one scene of a song becomes the next.

import { best } from "./compose.js";
import { against, around, chordAt, under, written } from "./counterpoint.js";
import { Phrase, hits, inBars, join, phrase, rest } from "./phrase.js";
import { readKey } from "./song.js";
import { q } from "./time.js";

const mod = (x, n) => ((x % n) + n) % n;
const sum = (all) => all.reduce((a, b) => a + b, 0);

/** Rhythms of a tune: the bar it is known by, the bar that answers, and the one that runs up to its top. A minus is a rest. */
export const AIRS = {
  4: [
    [[3 / 2, 1 / 2, 1, 1], [3, 1], [1, 1, 1, 1]], [[1, 1 / 2, 1 / 2, 1, 1], [3 / 2, 1 / 2, 2], [3 / 2, 1 / 2, 1, 1]], [[1, 1, 1, 1], [2, 2], [1, 1, 3 / 2, 1 / 2]],
    [[2, 1, 1], [3, 1], [3 / 2, 1 / 2, 1, 1]], [[1 / 2, 1 / 2, 1 / 2, 1 / 2, 1, 1], [2, 1, 1], [1, 1 / 2, 1 / 2, 2]], [[3 / 2, 1 / 2, 3 / 2, 1 / 2], [3, 1], [1, 1 / 2, 1 / 2, 1, 1]],
    [[-1, 1, 1, 1], [3, 1], [1, 1, 1, 1]], [[1, 3 / 2, 1 / 2, 1], [3, 1], [3 / 2, 1 / 2, 3 / 2, 1 / 2]], [[2, 3 / 2, 1 / 2], [2, 2], [1, 1, 1, 1]], [[3 / 2, 3 / 2, 1], [3 / 2, 5 / 2], [1, 1, 1, 1]],
  ],
  3: [
    [[2, 1], [2, 1], [1, 1, 1]], [[3 / 2, 1 / 2, 1], [2, 1], [1, 1 / 2, 1 / 2, 1]], [[1, 1, 1], [2, 1], [3 / 2, 1 / 2, 1]], [[1, 1 / 2, 1 / 2, 1], [2, 1], [1, 1, 1]],
    [[1, 2], [1, 2], [1, 1, 1]], [[3 / 2, 1 / 2, 1 / 2, 1 / 2], [2, 1], [1, 1, 1]], [[2, 1 / 2, 1 / 2], [2, 1], [3 / 2, 1 / 2, 1]], [[1 / 2, 1 / 2, 1, 1], [5 / 2, 1 / 2], [1, 1 / 2, 1 / 2, 1]],
  ],
  // Few notes and long, for whoever chants.
  chant: [[[1, 1, 2], [4], [2, 1, 1]], [[2, 1, 1], [2, 2], [1, 1, 1, 1]], [[3 / 2, 1 / 2, 2], [3, 1], [1, 1, 2]], [[1, 1, 1, 1], [4], [2, 2]], [[2, 2], [1, 1, 2], [2, 1, 1]]],
};

/**
 * Eight bars somebody could sing on the way home. One bar is what it is known by:
 * its rhythm and its way are heard three times, from other places. Between
 * them it is answered; half way it hangs open; then it goes once to its highest
 * note, and comes home by step. `from` is where it begins, `top` how high it
 * may go over home and `low` how far under it, `rhythm` its bars, `leap` how likely its bar has a leap.
 */
export function air(rand, { meter = 4, rhythm = rand.pick(AIRS[meter]), from = [1, 3, 5], top = 10, low = -2, leap = 0.85 } = {}) {
  const [known, answer, climb] = rhythm, again = rand.pick(0, 0, 1, -1), lift = rand.pick(0, 0, 1, 2, 3), open = rand.pick(2, 2, 5, 0, 4);
  const line = () => {
    const way = known.map(() => rand.pick(-1, 1, 1, -1, 2, -2));
    if (rand.chance(leap)) way[rand.int(1, Math.min(2, way.length - 1))] = rand.pick(3, 4, 4, -3, 5, -4, 2);
    const back = answer.map(() => rand.pick(-1, -1, 1, -2)), up = climb.map(() => rand.pick(1, 1, 2, -1)), down = Array.from({ length: 8 }, () => rand.pick(-1, -1, -2, 1));
    const a = rand.pick(from), b = a + sum(way.slice(1)) + rand.pick(-1, 1, 1, -2, 0), high = rand.pick(8, 8, 9, 10, 7);
    /** A bar in a rhythm: from a degree, its own way. */
    const bar = (said, from, goes) => { let d = null; return said.map((long, i) => (long < 0 ? [null, -long] : [(d = d === null ? from : d + goes[i]), long])); };
    return [bar(known, a, way), bar(answer, b, back), bar(known, a + again, way), [[open, meter - 1], [null, 1]],
      bar(known, a + lift, way), bar(climb, Math.min(high, a + lift + 2), up), bar(rand.chance(0.5) ? answer : climb, high - rand.pick(0, 1, 2), down), [[1, meter]]];
  };
  const good = (bars) => {
    const said = bars.flat().filter(([d]) => d !== null), d = said.map(([x]) => x), steps = d.slice(1).map((x, i) => x - d[i]);
    const most = Math.max(...d), least = Math.min(...d), at = bars.findIndex((b) => b.some(([x]) => x === most));
    let x = -2.5 * Math.max(0, most - top) - 2.5 * Math.max(0, low - least) - 1.5 * Math.max(0, 6 - (most - least)) - 2 * Math.max(0, most - least - 10);
    x += at === 5 || at === 6 ? 4 : at === 4 ? 1 : -4;
    x -= 1.5 * (d.filter((v) => v === most).length - 1);
    x -= 1.6 * steps.filter((s) => s === 0).length + 2 * steps.filter((s) => Math.abs(s) > 5).length;
    steps.forEach((s, i) => { if (Math.abs(s) > 2 && i + 1 < steps.length) x += Math.sign(steps[i + 1]) === -Math.sign(s) && Math.abs(steps[i + 1]) < 3 ? 0.8 : -1.8; });
    // It comes home by step, and from over it or from just under.
    x += Math.abs(steps.at(-1)) === 1 ? 4 : -4;
    // What a bar leans on is what a chord is made of: the tune says its own harmony.
    x += bars.filter((b) => [1, 3, 5].includes(mod((b.find(([v]) => v !== null) ?? [2])[0] - 1, 7) + 1)).length * 0.7;
    return x;
  };
  const text = best(160, line, good).map((bar) => bar.map(([d, long]) => `${d ?? "-"}:${q(long)}`).join(" "));
  return inBars(meter).notes(text.join(" | "));
}

/** What few notes lean on: a step over home, over the fifth, or a fall past where one would stop. */
const OMENS = [[1, 2, 1], [5, 6, 5], [8, 9, 5], [3, 2, 1], [5, 4, 2], [1, 5, 6], [6, 5, 2], [8, 7, 6], [1, 3, 2], [5, 1, 2], [3, 6, 5], [8, 5, 6], [1, 6, 5], [5, 6, 3, 2], [8, 6, 5, 2], [1, 2, 5, 4], [5, 8, 6, 5], [3, 2, 0, 1], [6, 8, 5, 6]];
const DRAGGED = { 3: [[3 / 2, 1 / 2, 2], [1, 1, 2], [2, 1, 1], [3 / 2, 3 / 2, 1], [1 / 2, 3 / 2, 2], [1 / 2, 1 / 2, 3]], 4: [[1, 1, 1, 1], [3 / 2, 1 / 2, 1, 1], [1 / 2, 1 / 2, 1, 2], [1, 1 / 2, 3 / 2, 1], [3 / 2, 3 / 2, 1 / 2, 1 / 2]] };
/**
 * Eight bars that are one idea: a few notes that lean, the same rhythm leaning
 * elsewhere, the first again, and a long note, with a silence after it; then all
 * of it once more, and another end.
 */
export function omen(rand, { quick = false } = {}) {
  const says = rand.pick(OMENS), rhythm = rand.pick(DRAGGED[says.length]), by = rand.pick(-1, 1, -2, 2);
  const bar = (all) => all.map((d, i) => `${d}:${q(rhythm[i])}`).join(" ");
  const other = says.map((d, i) => (i < says.length - 1 ? d + by : rand.pick(2, 6, 4, 7)));
  const end = (d) => (quick ? `${d}:3/2 ${says[1]}:1/2 ${d}:1 -:1` : `${d}:${rand.pick("3 -:1", "2 -:2", "5/2 -:3/2")}`), open = end(rand.pick(2, 5, 6)), home = `${rand.pick(1, 1, 8)}:3 -:1`;
  const one = `${bar(says)} | ${bar(other)} | ${bar(says)}`;
  return inBars(4).notes(`${one} | ${open} | ${one} | ${home}`);
}

// ---- Playing ----

/**
 * As somebody plays it who knows where it goes: the first of a bar leans, what
 * goes by is lighter, a line swells to its highest note and lets go at its end;
 * `slur` ties what goes by step to the note before.
 */
export function phrased(line, { meter = 4, bars = 4, slur = false } = {}) {
  const long = meter * bars, top = Math.max(...line.events.map((e) => e.degree ?? 0));
  return line.map((e, i, all) => {
    const at = Number(e.at), x = (at % long) / long, beat = at % 1, next = all[i + 1];
    const vel = e.vel * (0.86 + 0.2 * Math.sin(Math.PI * Math.min(1, x * 1.15)) + (at % meter === 0 ? 0.1 : beat ? -0.12 : 0) + (e.degree === top ? 0.1 : 0));
    const tied = slur && next && beat === 0 && Number(e.dur) <= 1 && Math.abs(next.degree - e.degree) < 3 && next.degree !== e.degree;
    return { ...e, vel: Math.min(1, vel), ...(tied && { slide: true }) };
  });
}

/** With what a hand adds that has played it for years: a note struck from the one over it, a turn before it moves on, a run where it leaps. */
export function graced(rand, line, much = 0.5) {
  const ways = (e, next) => {
    const long = Number(e.dur), goes = next ? next.degree - e.degree : 0, to = Math.sign(goes);
    if (long < 1 || !rand.chance(much)) return [[0, long]];
    if (Math.abs(goes) >= 3 && Math.abs(goes) <= 5) return [[0, long - 1 / 2], [to, 1 / 4], [2 * to, 1 / 4]];
    if (long >= 3 / 2 && rand.chance(0.5)) return [[0, long - 3 / 4], [1, 1 / 4], [0, 1 / 4], [-1, 1 / 4]];
    return rand.chance(0.5) ? [[1, 1 / 8], [0, long - 1 / 8]] : [[0, 1 / 8], [1, 1 / 8], [0, long - 1 / 4]];
  };
  return phrase(line.events.flatMap((e, i, all) => {
    let at = e.at;
    return ways(e, all[i + 1]).map(([d, long], k) => { const one = { ...e, at, dur: q(long), degree: e.degree + d, vel: e.vel * (k ? 0.88 : 1) }; at = at.plus(long); return one; });
  }), line.len);
}

/** What is held in a bar, over what goes by. */
export const bones = (line, meter) => join(line.bars(meter).map((bar) => {
  const long = bar.events.reduce((a, b) => (a && a.dur >= b.dur ? a : b), null);
  return long ? bar.map((e) => (e === long ? { ...e, at: q(0), dur: bar.len } : null)) : bar;
}));

/** A second tune under the first (or over it, `up`), that moves where the first is held and holds where it moves. */
export function counter(rand, line, way, mode, { up = false, meter = 4, busy = 0.5 } = {}) {
  const k = around(`c ${mode}`), beats = Number(line.len), home = 60;
  const sung = line.events.map((e) => ({ at: Number(e.at), long: Number(e.dur), midi: k.midi(e.degree, 4 + (e.oct ?? 0)) }));
  const rhythm = [];
  for (let at = meter === 4 ? 1 : 0; at < beats - meter;) {
    const moves = sung.filter((n) => n.at >= at && n.at < at + 1).length, held = sung.some((n) => n.at <= at && n.at + n.long >= at + 2), left = meter - (at % meter);
    const long = held && rand.chance(busy) ? 1 / 2 : held || !moves ? 1 : Math.min(left, 2);
    rhythm.push({ at, long }); at += long;
    if (long === 1 / 2) { rhythm.push({ at, long }); at += long; }
  }
  rhythm.push({ at: beats - meter, long: meter });
  const range = up ? { from: home + 12, low: home + 5, high: home + 21, lower: [sung] } : { from: home - 5, low: home - 14, high: home + 5, higher: [sung] };
  const chord = (at) => chordAt(way, at % Number(way.len)).map((d) => k.midi(d, 0) % 12);
  return inBars(meter).notes(written(against(rand, [sung], rhythm, { scale: k.all, chord, ...range }), k, 4, { meter, beats }));
}

/** The tune begun again while it still goes, if it goes with itself: so many bars after, or nothing. */
export function round(line, meter) {
  const len = Number(line.len), at = (t) => line.events.find((e) => e.at <= t && t < e.at.plus(e.dur))?.degree;
  /** How many of the beats where both are heard are a unison, third, fourth, fifth or sixth. */
  const well = (late) => {
    const both = Array.from({ length: len - late }, (_, i) => [at(late + i), at(i)]).filter((pair) => !pair.includes(undefined));
    return both.filter(([a, b]) => [0, 2, 3, 4, 5].includes(mod(a - b, 7))).length / (both.length || 1);
  };
  const [late, how] = [1, 2, 3, 4].map((bars) => [bars * meter, well(bars * meter)]).reduce((a, b) => (b[1] > a[1] ? b : a));
  return how > 0.78 ? join(rest(late), line.take(line.len.minus(late))) : null;
}

/**
 * Chords under a tune, a bar each, as these songs like them: none diminished, the
 * fourth, sixth and seventh rather than the fifth over and over. `more` is what
 * this once is liked otherwise; `each` how many beats one lasts.
 */
export function ground(tune, mode, meter, { more = {}, each = meter, last = [1] } = {}) {
  const { scale } = readKey(`c ${mode}`), taste = { 4: -0.1, 5: 0.35, 6: -0.3, 7: -0.3 };
  for (let d = 0; d < 7; d++) if (mod(scale[(d + 4) % 7] - scale[d], 12) !== 7) taste[d + 1] = 2.5;
  for (const [d, x] of Object.entries(more)) taste[d] = (taste[d] ?? 0) + x;
  return under(tune, { each, meter, last, taste });
}

/**
 * What a low player makes of the chords, so many characters a bar: `1`, `3`, `5`,
 * `8` of the chord, `>` the step under the next one's root, `-` goes on, `.` is
 * silent: `stepped(way, "1-5>", 4)`.
 */
export function stepped(way, says, meter) {
  const step = q(meter).over(says.length), len = Number(way.len);
  const root = (at) => { const [r] = chordAt(way, at % len); return r > 6 ? r - 7 : r; };
  const events = [];
  let last = null;
  for (let k = 0; k < (len / meter) * says.length; k++) {
    const at = step.times(k), i = k % says.length, c = says[i];
    if (c === ".") last = null;
    else if (c === "-") { if (last) last.dur = last.dur.plus(step); }
    else {
      const degree = c === ">" ? root(Number(at.plus(step))) - 1 : root(Number(at)) + Number(c) - 1;
      events.push(last = { at, dur: step, degree, vel: i ? 0.66 : 0.8, src: { text: says, from: i, to: i + 1 } });
    }
  }
  return phrase(events, way.len);
}

/** Four bars of a beat by somebody who counts them: the last beat of the fourth is another. */
export const counted = (beat, turn, meter) => join(beat.loop(3 * meter), beat.loop(meter).take(meter - 1), turn);

/** A stroke on the first of every so many chords. */
export const every = (way, n) => way.roots().filter((e, i) => i % n === 0);
/** One blow as long as so many beats: a roll, a swell. */
export const long = (hit, beats) => hits({ [hit]: "x" }, beats);

const TONICS = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "ab", "a", "bb", "b"];
/** A key so many semitones up, in its own mode or another. */
export function transposed(key, up, as) {
  const [tonic, mode] = key.split(" ");
  return `${TONICS[(TONICS.indexOf(tonic) + up) % 12]} ${as ?? mode}`;
}

// ---- From one scene to the next ----

/** Steps that lead into the first note of a line, from under it or over it. */
export function upbeat(line, long = 1) {
  const to = line.events[0].degree, n = 2 * long, from = to > 5 ? -1 : 1;
  return inBars(16).notes(Array.from({ length: n }, (_, i) => `${to - from * (n - i)}:1/2`).join(" "));
}
/**
 * The end of a section written for what comes: `says` are phrases in the place of
 * their players' last beats, or `true` for who goes on; all others are silent for
 * the last `hush` beats.
 */
export function leading(section, meter, says, hush = 0) {
  const len = meter * section.bars, out = { ...section }, playing = Object.keys(section).filter((name) => name !== "over" && section[name] instanceof Phrase);
  for (const name of new Set([...playing, ...Object.keys(says)])) {
    const tail = says[name] ?? rest(hush);
    if (tail !== true && tail.len > 0) out[name] = join((section[name] ?? rest(len)).loop(len).take(len - tail.len), tail);
  }
  return out;
}

/**
 * The names on a route (`far near gate`; `gate/answer` is one of the two, `chapel?`
 * is there in two songs of three), each with how often it has been before.
 */
export function routed(rand, route) {
  const names = route.split(" ").filter((name) => !name.endsWith("?") || rand.chance(0.65)).map((name) => rand.pick(name.replace("?", "").split("/")));
  return names.map((name, i) => [name, names.slice(0, i).filter((n) => n === name).length]);
}
/**
 * Scenes in the order of a route. Each is asked for by how often it has been and
 * says who `sings`. Between two of them stands one of `ways`,
 * `(from, to) => section`, or nothing: none twice until all are gone.
 */
export function journey(rand, route, scenes, ways) {
  const all = routed(rand, route).map(([name, n]) => scenes[name](n));
  let left = rand.shuffle(ways);
  return all.map((from, i) => {
    const to = all[i + 1];
    // (What stands alone is left alone.)
    if (to && !from.bare) for (const way of left) {
      const made = way(from, to);
      if (!made) continue;
      left = left.filter((w) => w !== way);
      if (!left.length) left = rand.shuffle(ways);
      from = made;
      break;
    }
    const { sings, bare, ...section } = from;
    return section;
  });
}
/** Who sings next, with steps into it, if he is not there yet. */
const called = (from, { sings, ...to }) => sings && from.sings !== sings && to[sings] && !from[sings] && { [sings]: upbeat(to[sings]) };
/** Ways that any band has from one scene to the next. */
export const ways = (meter) => ({
  /** Who sings next is heard before the others are there. */
  calls: (from, to) => { const says = called(from, to); return says && leading(from, meter, says); },
  /** All stop, and he says it alone. */
  alone: (from, to) => from.sings && to.heat > from.heat && leading(from, meter, { [from.sings]: true, ...called(from, to) }, meter),
  /** A hole before something great. */
  hole: (from, to) => to.heat > from.heat + 0.15 && { ...from, gap: 1 },
  /** Time to breathe before something small. */
  breath: (from, to) => to.heat < from.heat - 0.2 && { ...from, gap: meter === 3 ? 1 : 2 },
});
