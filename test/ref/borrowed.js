// What a breakcore remix takes from its neighbours, as Lantern knows them. From trap an 808 that slides and
// falls, and hats that roll. From witch house a tape that is copied from its copy, until the damage is the music.
// Time is in sixteenths; pitches are semitones over the note a bar stands on.

import { best } from "../../remix/breaks.js";

const evenly = (n, f) => Array.from({ length: n }, (_, i) => f(i));

// ---- Trap: what is low, and what ticks ----

/** A bar of an 808: `{ at, len, up, slide, bend, hard }`. It leaves the clap alone, and stands where nobody speaks (`loud` says how much somebody does, beat by beat). `hard` is the kick's too. */
export function under808(rand, loud = [], { busy = 0.5, slide = 0.4, turns = false } = {}) {
  const steps = best(16, () => [0, ...[2, 3, 4, 6, 7, 10, 11, 12, 14].filter(() => rand.chance(busy * 0.5))],
    (x) => -2 * Math.abs(x.length - 2 - 3 * busy) - x.reduce((s, t) => s + (t ? loud[t >> 2] ?? 0.5 : 0), 0) + (x.includes(6) || x.includes(10) ? 1 : 0) - 2 * x.filter((t, i) => x[i + 1] - t === 1).length);
  return steps.map((at, i) => {
    const len = (steps[i + 1] ?? 16) - at, last = i === steps.length - 1, up = i && rand.chance(last ? 0.7 : 0.35) ? rand.pick(12, 7, 12, -5) : 0;
    // (A note that slides goes on into the next, which is not struck again; the last of a line falls.)
    return { at, len, up, ...(!last && rand.chance(slide) ? { slide: true } : last && turns && len >= 3 ? { bend: rand.pick(-12, -7, -5) } : {}), hard: !i || (!up && rand.chance(0.75)) };
  });
}
/** Four bars of a machine's hats: eighths, holes, and rolls where a line turns over, each leaning up or down. As strokes. */
export function hats(rand, { busy = 0.45 } = {}) {
  const bar = (turns) => evenly(16, (i) => {
    if (i % 2) return rand.chance(busy * 0.5) ? [{ at: i, vel: 0.34 }] : [];
    if (rand.chance((turns && i >= 12 ? 0.6 : 0.1) * (0.5 + busy))) { const n = rand.pick(2, 3, 3, 4, 6), long = n > 4 ? 2 : 1, lean = rand.pick(-7, -4, 5, 9, 0); return evenly(n, (k) => ({ at: i + (k * long) / n, vel: 0.45 + (0.35 * (k + 1)) / n, rate: 2 ** ((lean * k) / n / 12) })); }
    return i % 8 && rand.chance(0.06) ? [] : [{ at: i, vel: i % 8 ? 0.62 : 0.85 }];
  }).flat();
  const [a, b] = [bar(false), bar(true)], open = rand.pick(6, 10, 14);
  return [a, b, a, bar(true)].flatMap((x, k) => [...x.filter((e) => k % 2 === 0 || Math.floor(e.at) !== open).map((e) => ({ ...e, at: 16 * k + e.at, hit: "hat" })), ...(k % 2 ? [{ at: 16 * k + open, hit: "open", vel: 0.6 }] : [])]);
}

// ---- Witch house: what a copy does ----

/** What becomes of a tape. `x` are its beats, sixteen, each `{ place, rev, sinks }` with `place` counted in beats, or nothing where it is silent. Each damage has a first bar or beat, and goes on from there with every copy (`deep`, from 1). */
const WEARS = {
  "a hole widens": (x, at, deep) => x.map((e, b) => (b >= 4 * (at % 4) + 2 && b < 4 * (at % 4) + 2 + Math.min(3, deep) ? null : e)),
  "a bar sticks": (x, at, deep) => { const bar = at % 3, wide = deep > 1 ? 1 : 2; return x.map((e, b) => (b >= 4 * bar && b < 4 * (bar + Math.min(2, deep)) ? x[4 * bar + ((b - 4 * bar) % wide)] : e)); },
  "a note sinks": (x, at, deep) => x.map((e, b) => (e && b === 4 * (at % 4) + 3 ? { ...e, sinks: Math.min(7, 2 * deep) } : e)),
  "a bar is spliced backwards": (x, at) => { const bar = at % 4; return x.map((e, b) => { if (Math.floor(b / 4) !== bar) return e; const o = x[4 * bar + 3 - (b % 4)]; return o && { ...o, rev: !o.rev }; }); },
  "the head jumps": (x, at) => x.map((_, b) => (b < 4 + (at % 8) ? x[b] : x[b + 1] ?? null)),
};
/** So many copies of a phrase, one after another, each made of the last: two damages, taking turns, that never heal. */
export function copied(rand, many) {
  const names = rand.shuffle(Object.keys(WEARS)).slice(0, 3), at = names.map(() => rand.int(0, 11)), out = [evenly(16, (place) => ({ place }))];
  for (let k = 1; k < many; k++) {
    let x = out[0];
    // (From the first again, with each damage as deep as it has come: so a hole is one hole that widens.)
    names.forEach((name, i) => { const deep = Math.floor((k - 1 - i) / 2) + 1; if (deep > 0) x = WEARS[name](x, at[i], deep); });
    out.push(x);
  }
  return out;
}
