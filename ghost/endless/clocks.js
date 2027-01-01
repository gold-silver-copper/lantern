// Time as a function, for who writes songs: several clocks that agree at one moment, a line that is no whole bar long, and a tempo that another one grows out of. All of it is reckoned here as it will be heard, so that a blow can be put where they meet.
//
//   const c = canon(rand, { line: s.motif.notes(8), name: "tune", meter: 4, voices: 3 })   // or `beats`, if it is known how long the line is
//   s.put({ id: "lead", ..., needs: ["clock"], rows: () => `  .play(${c.call(0)})` })      // `new Held(rand, cards, { ...words, helpers: c.helpers })`
//   s.say("open", c.enters[1]); s.put({ id: "second", ... c.call(1) ... }); …              // the blow after c.bars bars, counted from where all began anew
import { num } from "./deal.js";

const long = (line) => line.reduce((n, [, b]) => n + b, 0), gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** Where the notes of a line begin, in beats; silence left out. */
export const begins = (line) => { let at = 0; return line.flatMap(([n, b]) => { const was = at; at += b; return n === null ? [] : [was]; }); };
/** How many of some moments another one has as well. */
const shared = (a, b) => a.filter((x) => b.some((y) => Math.abs(x - y) < 1e-3)).length;

/** Ratios of clocks that are heard as such, from the plain to the odd. */
export const RATES = [[3, 2], [4, 3], [2, 1], [5, 4], [5, 3], [7, 4], [7, 5]];

/**
 * A canon whose voices go at different speeds and are at its end at the same moment: each comes in the later the faster it goes. `voices` in all, the first at speed 1. `bars` is where they meet, counted from where all began anew (so it begins at a drop,
 * or at a commit that is `anew`), `enters` the bar in which each begins, `rates` how they are written; `call(k, line)` is what the `k`th plays, `line` the name of what he plays if it is another (`up(tune, 2)`).
 * `meets` says how many of their notes fall together before that, 0 to 1: the less, the more one hears of it. Nothing, if the line fills no whole bars however often it is said. `rush` has every clock go faster the nearer it gets.
 */
export function canon(rand, { line = null, beats = line && long(line), name = "tune", meter = 4, voices = 3, rates = RATES, rush = false, least = 4 }) {
  // (The slowest has the whole of it: where that is soon over, or is no whole bars, he says it twice, or four times.)
  let noon = beats, times = 1;
  while (times < 16 && (noon / meter < least || !Number.isInteger(noon / meter))) { noon *= 2; times *= 2; }
  if (!Number.isInteger(noon / meter)) return null;
  const own = [[1, 1], ...rand.shuffle(rates).slice(0, voices - 1).sort((a, b) => a[0] / a[1] - b[0] / b[1])], speed = own.map(([a, b]) => a / b), when = (k) => (x) => (rush ? noon - (noon - x) ** 2 / noon / speed[k] : noon - (noon - x) / speed[k]);
  const all = line && own.map((_, k) => begins(Array.from({ length: times }, () => line).flat()).map(when(k)).filter((x) => x < noon - 1e-6)), pairs = all?.flatMap((a, i) => all.slice(i + 1).map((b) => shared(b, a) / b.length)) ?? [];
  return {
    noon, bars: noon / meter, times, rates: own.map(([a, b]) => (b === 1 ? String(a) : `${a}/${b}`)), enters: own.map((_, k) => Math.floor(when(k)(0) / meter + 1e-9)), meets: pairs.length ? pairs.reduce((a, b) => a + b) / pairs.length : null,
    helpers: { clock: { code: `const noon = ${num(noon)}\nconst clock = rate => x =>\n  noon - (noon - x)${rush ? " ** 2 / noon" : ""} / rate` } },
    call(k, tune = name) { return `timed(${times === 1 ? tune : `[${Array(times).fill(`...${tune}`).join(", ")}]`}, clock(${this.rates[k]}))`; },
  };
}

/**
 * A line of so many sixteenths that is no whole bar: it goes on over the bar lines, and they meet again after `bars` of them. `steps` is how long it is, `lengths` its strokes in beats (the last a rest, where `gap`), `line(root)` how it is written, for a bass or a guitar,
 * and for a drum too: `.kick(riff())` strikes where it does.
 */
export function odd(rand, { steps = [17, 15, 13, 23, 19, 11], meter = 4, gap = true } = {}) {
  const many = rand.pick(steps), lengths = [];
  for (let left = many - (gap ? 2 : 0); left > 0;) { const x = left <= 4 && left !== 1 ? (left === 4 ? rand.pick(4, 2) : left) : rand.pick(3, 2, 2, 3, 1); lengths.push(x / 4); left -= x; }
  const bar = 4 * meter, bars = many / gcd(many, bar);
  return { steps: many, beats: many / 4, bars, lengths, gap, rows: (name) => `[${lengths.map((b) => `[root, ${num(b)}]`).join(", ")}${gap ? ", [rest, 1/2]" : ""}]`, notes: (root = 1) => [...lengths.map((b) => [root, b]), ...(gap ? [[null, 1 / 2]] : [])] };
}

/**
 * Another tempo that is there before it comes: a pulse between the beats becomes the beat. `pulse` is that pulse, a line for a drum (`.cow([[1, 2/3]])`), `bpm` the new tempo, `says` how it is written (`140 * 3/2`, for `head.says`), and `beats` after how many of the old ones pulse and beat
 * fall together: a turn stands at the end of so many. From `low` to `high` bpm; nothing, if no turn leads there.
 */
export function turn(rand, bpm, { low = 60, high = 220, ratios = [[3, 2], [4, 3], [5, 4], [2, 3], [3, 4], [4, 5], [7, 4], [4, 7]] } = {}) {
  const fits = ratios.filter(([a, b]) => bpm * a / b >= low && bpm * a / b <= high);
  if (!fits.length) return null;
  const [a, b] = rand.pick(fits);
  return { bpm: (bpm * a) / b, says: `${num(bpm)} * ${a}/${b}`, ratio: a / b, pulse: [[1, b / a]], rows: `[[1, ${b}/${a}]]`, beats: b };
}
