// What a club asks of a writer: a hook made of one cell and the chords that fit
// it, hats that say something, growls that speak in sentences, and scenes that
// know how often they have been and who is left standing at their end.

import { best, trade } from "./compose.js";
import { Phrase, hits, join, notes, rest, stack } from "./phrase.js";
import { readKey } from "./song.js";
import { q } from "./time.js";

const mod = (x, n) => ((x % n) + n) % n;
const spell = (x) => String(q(x));

/** How badly notes sit on chords, a way of saying so for each: a semitone held against one hurts. */
function sours(way, scale) {
  const step = (d) => scale[mod(d - 1, 7)], len = Number(way.len);
  // (For each half beat, how far every step of the key is from its chord.)
  const off = Array.from({ length: 2 * len }, (_, i) => {
    const { chord } = way.events.find((c) => c.at <= i / 2 && i / 2 < c.at.plus(c.dur));
    return scale.map((s) => Math.min(...chord.map((c) => { const x = mod(s - step(c), 12); return Math.min(x, 12 - x); })));
  });
  return (bars) => {
    let bad = 0;
    bars.forEach((bar, b) => {
      let at = 4 * b;
      for (const { long, degree } of bar) {
        if (degree !== null) { const x = off[Math.floor(2 * (at % len))][mod(degree - 1, 7)]; bad += (x === 1 ? 3 : x ? 0.7 : 0) * long * (at % 2 === 0 || long >= 1 ? 1 : 0.4); }
        at += long;
      }
    });
    return bad;
  };
}

/**
 * A hook of eight bars from one cell, and whichever of the `ways` fits it. The
 * `cells` are rhythms of a bar (`3/2 1/2 1 -1`; a minus is a rest). A `plan`
 * says what each bar does: `a` the cell, `i` it asks (another last note), `e`
 * moved a step, `o` its longest note alone, `b` and `c` another cell and that
 * asking, `p` the one highest place, `h` home, `.` nothing.
 */
export function hook(rand, ways, { cells, plan, key, middle = 5 }) {
  const { scale } = readKey(`c ${key}`), sour = new Map(ways.map((way) => [way, sours(way, scale)]));
  const cell = (rhythm) => {
    let at = middle + rand.pick(-4, -2, 0, 0, 2);
    let first = true;
    const parts = rhythm.split(" ");
    // (Two of its lengths change places, now and then.)
    if (rand.chance(0.35)) { const i = rand.int(0, parts.length - 2); if (!(parts[i] + parts[i + 1]).includes("-")) [parts[i], parts[i + 1]] = [parts[i + 1], parts[i]]; }
    return parts.map((x) => {
      const long = Number(q(x.replace("-", "")));
      if (x[0] === "-") return { long, degree: null };
      if (!first) at += rand.pick(0, 0, -1, -1, 1, 1, -2, 2, rand.pick(-3, 3, 4, -4));
      first = false;
      return { long, degree: at };
    });
  };
  const sung = (bar) => bar.filter((n) => n.degree !== null);
  const moved = (bar, by) => bar.map((n) => (n.degree === null ? n : { ...n, degree: n.degree + by }));
  const ending = (bar, degree) => { const last = bar.findLastIndex((n) => n.degree !== null); return bar.map((n, i) => (i === last ? { ...n, degree } : n)); };
  const make = () => {
    const [one, two] = [cell(rand.pick(cells)), cell(rand.pick(cells))];
    const top = Math.max(...sung(one).map((n) => n.degree)), step = rand.pick(-1, -1, 1, -2), asks = rand.pick(2, 5, 4, 7);
    const long = one.reduce((a, n) => (n.degree !== null && n.long > a.long ? n : a), { long: 0 });
    const says = {
      a: one, b: two, i: ending(one, asks), e: moved(one, step), c: ending(two, rand.pick(2, 4, 5)),
      o: [{ long: 2, degree: long.degree }, { long: 2, degree: null }], h: ending(one, rand.pick(1, 1, 8)), ".": [{ long: 4, degree: null }],
    };
    // (The peak goes over all the rest of it.)
    const below = Math.max(...[...plan].filter((x) => x !== "p").flatMap((x) => sung(says[x])).map((n) => n.degree));
    says.p = moved(one, Math.max(2, middle + 3 - top, below + 1 - top));
    return { one, two, bars: [...plan].map((x) => says[x]), way: rand.pick(ways) };
  };
  const good = ({ one, two, bars, way }) => {
    const all = bars.flatMap(sung).map((n) => n.degree), d = sung(one).map((n) => n.degree), high = Math.max(...all), wide = high - Math.min(...all);
    const steps = d.slice(1).map((x, i) => x - d[i]), leap = steps.findIndex((s) => Math.abs(s) >= 3);
    let x = -0.8 * sour.get(way)(bars) - 2 * Math.max(0, wide - 9) - 2 * Math.max(0, 5 - wide) - 3 * Math.max(0, high - middle - 5);
    // Few pitches, one of them said twice or leapt to: that is what stays in an ear.
    x -= 4 * Math.abs(new Set(d).size - 3) + (steps.every((s) => Math.abs(s) === 1) ? 4 : 0) + (steps.filter((s) => s === 0).length > 1 ? 5 : 0);
    x -= 4 * Math.max(0, 2 - new Set(sung(two).map((n) => n.degree)).size) + (d[0] === sung(two)[0].degree ? 2 : 0);
    x += steps.includes(0) ? 1.5 : 0;
    if (leap >= 0) x += leap === steps.length - 1 || Math.sign(steps[leap + 1]) !== Math.sign(steps[leap]) ? 2 : -3;
    x -= 4 * steps.filter((s) => Math.abs(s) > 4).length;
    if (one.map((n) => n.long).join() === two.map((n) => n.long).join()) x -= 4;
    return x;
  };
  const { bars, way } = best(300, make, good);
  return { hook: phrased(notes(bars.map((bar) => bar.map((n) => `${n.degree ?? "-"}:${spell(n.long)}`).join(" ")).join(" | "))), way };
}
/** As somebody would play it: a bar leans on its first note and on its highest, what is quick goes by, and its last word is let fall. */
const phrased = (line) => line.map((e, i, all) => {
  const bar = all.filter((x) => Math.floor(x.at / 4) === Math.floor(e.at / 4)), high = Math.max(...bar.map((x) => x.degree));
  const lean = e === bar[0] || (e.degree === high && e.degree !== bar[0].degree) ? 0.12 : e.at.d > 1 && e.dur < 1 ? -0.1 : 0;
  return { ...e, vel: 0.75 + lean - (bar.length > 2 && e === bar.at(-1) && e.degree !== high ? 0.08 : 0) };
});

/** A line dressed for its return: what was held is turned about its neighbour, and falls back. */
export const dressed = (line) => line.map((e) => (e.dur >= 1 && e.dur < 2 ? { ...e, dur: q(1 / 2) } : e)).and(line.events.filter((e) => e.dur >= 1 && e.dur < 2)
  .flatMap((e) => [[1 / 2, 1 / 4, 1], [3 / 4, Number(e.dur) - 3 / 4, 0]].map(([late, dur, by]) => ({ ...e, at: e.at.plus(late), dur: q(dur), degree: e.degree + by, vel: e.vel * 0.8 }))));

/**
 * A bar of an 808 against a bar of a tune: where the tune is silent (`answers`)
 * or where it speaks. It leaves the clap alone. `ends` is how its last note may fall.
 */
export function under808(rand, tune, { busy = 0.5, slide = 0.3, answers = true, leaps = ["^1'", "^5", "^3", "^7,"], ends = [">-12", ">-7", ">-5"] } = {}) {
  const struck = new Set(tune.events.map((e) => Number(e.at)));
  const at = best(16, () => [0, ...[1 / 2, 3 / 4, 1, 3 / 2, 7 / 4, 5 / 2, 11 / 4, 3, 7 / 2].filter(() => rand.chance(busy * 0.5))],
    (x) => -2 * Math.abs(x.length - 2 - 3 * busy) + x.filter((t) => t && struck.has(t) !== answers).length + (x.includes(3 / 2) || x.includes(5 / 2) ? 1 : 0) - 2 * x.filter((t, i) => x[i + 1] - t === 1 / 4).length);
  return at.map((from, i) => {
    const long = (at[i + 1] ?? 4) - from, last = i === at.length - 1;
    const note = i && rand.chance(last ? 0.7 : 0.35) ? rand.pick(leaps) : "^1";
    const mark = last ? (long >= 1 && note !== "^1" && note !== "^7," ? rand.pick(ends) : "") : rand.chance(slide) ? "~" : "";
    return `${note}:${spell(long)}${!i || (note === "^1" && rand.chance(0.75)) ? "!" : ""}${mark}`;
  }).join(" ");
}

/** Where a line holds its breath for `least` beats or more: `[from, beats]`. */
export function holes(line, least = 1) {
  const out = [];
  let at = 0;
  for (const e of [...line.events, { at: line.len, dur: 0 }]) {
    if (e.at - at >= least) out.push([at, e.at - at]);
    at = Math.max(at, Number(e.at.plus(e.dur)));
  }
  return out;
}
/** In every other hole of a line, the first at `from`, what `say(at, long, i)` gives, cut to fit it. */
export const inHoles = (line, say, from = 0) => stack(rest(line.len),
  ...holes(line).filter((_, i) => i % 2 === from).map(([at, long], i) => join(rest(at), say(at, long, i).take(long))));
/** What answers a hook: its own last notes, an octave up if they are not high already, in the holes it leaves; at once where there is little room. */
export const echoes = (line, { up = 7, from = 0 } = {}) => inHoles(line, (at, long) => {
  const said = line.events.filter((e) => e.at < at).slice(-2).map((e) => e.degree), lift = Math.max(...said) > 8 ? 0 : up;
  const [x = 1, y = x] = said.map((degree) => degree + lift);
  return join(rest(long < 3 / 2 ? 0 : 1 / 2), notes(`${y}:1/2 ${x}:1/2 ${y}:1`));
}, from);

/** Four bars of hats out of halves of a bar: a roll asks at the end of the second, another answers at the end of the last. */
export function ticks(rand, halves, licks) {
  const bend = rand.pick(-7, -4, 5, 9);
  const [a, b, c] = [rand.pick(halves), rand.pick(halves), rand.pick(halves)];
  const [ask, answer] = rand.shuffle(licks);
  const ends = (half, lick) => half.slice(0, 8 - lick.length) + lick;
  const line = hits({ hat: `${a}${b} ${a}${ends(b, ask)} ${a}${c} ${a}${ends(c, answer)}` });
  // A roll climbs or falls as it goes; a hand leans on the beat.
  return line.map((e) => (e.dur < 0.2 ? { ...e, rate: 2 ** ((bend * (Number(e.at) % 1)) / 12) } : { ...e, vel: e.vel * (e.at % 1 === 0 ? 1.08 : 0.9) }));
}

/** `talk("AxA! B-", { A, B, x }, ["wub", "growl", "bark"])`: capitals are the first one's, small letters the second's, `!` the third's; so many beats each. */
export const talk = (text, words, [one, two, three], beats = 2) =>
  trade(...[...text.replace(/[ |]/g, "")].map((c) => [c === "!" ? three : c >= "a" ? two : one, c === "-" ? rest(beats) : words[c].loop(beats)]));

// ---- What leads up ----

export const ROLL = hits({ snare: "x---x---x---x--- x---x---x---x--- x-x-x-x-x-x-x-x- xxxxxxxx33334466" });
/** Four bars of strokes, louder and louder by `loud`, and higher the smaller `slow` is. */
export const swell = (line, loud, slow, from = 1) => line.map((e) => ({ ...e, vel: 0.2 + (loud * Number(e.at)) / 16, rate: from + Number(e.at) / slow }));
/** A cymbal the wrong way round. */
export const back = hits({ crash: "x" }, 4).reverse();

/** The first of a line, then less and less of it: how something closes in. */
export const closing = (line) => join(line.take(4), line.take(4), line.take(2), line.take(2), line.take(1), line.take(1), line.take(1 / 2).loop(2));

// ---- Scenes ----

/** A scene with every line in it changed, but for the air and those who stay. */
const all = (scene, stay, f) => ({
  ...scene, ...Object.fromEntries(Object.entries(scene)
    .filter(([who, line]) => line instanceof Phrase && !["air", ...stay].includes(who))
    .map(([who, line]) => [who, f(line.loop(4 * scene.bars))])),
});
/** All but these are silent for the last beats of a scene. */
export const leave = (scene, beats, ...stay) => all(scene, stay, (line) => line.take(line.len.minus(beats)).lasting(line.len));
/** All but these come in so many beats late. */
export const wait = (scene, beats, ...stay) => all(scene, stay, (line) => join(rest(beats), line.skip(beats)));
/** The last beats of a scene are these lines instead. */
export const into = (scene, beats, lines) => ({
  ...scene, ...Object.fromEntries(Object.entries(lines)
    .map(([who, line]) => [who, join((scene[who] ?? rest(4)).loop(4 * scene.bars - beats), line.loop(beats))])),
});

/**
 * The scenes of an order such as `door hook all4`; a number is how many bars of it.
 * `scenes[name](times)` writes one, or a few in a row, of eight bars and by that name if it
 * says nothing else; `times("hook", "all")` is how often any of those has come before. `ending(name, next, scene, past)` names which of
 * `ways` the scene goes into the next by, or none; `past` is the way gone before.
 */
export function staged(order, scenes, ways, ending) {
  const names = order.split(" ").map((x) => { const [, name, bars] = /^(\D+)(\d*)$/.exec(x); return { name, bars: Number(bars) }; });
  let past = "";
  return names.flatMap(({ name, bars }, i) => {
    const times = (...these) => names.slice(0, i).filter((x) => these.includes(x.name)).length;
    const made = [scenes[name](times)].flat().map((s) => ({ name, ...s, bars: bars || s.bars || 8 }));
    const scene = made.pop(), next = names[i + 1]?.name;
    const way = next && ending(name, next, scene, past);
    if (!way) return [...made, scene];
    past = way;
    return [...made, ways[way](scene)];
  });
}
