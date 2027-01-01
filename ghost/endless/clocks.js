// Time as a function, for who writes songs: a line that is no whole bar long, and a tempo that another one grows out of. All of it is reckoned here as it will be heard, so that a blow can be put where they meet.
//
//   const r = odd(rand, { meter: 4 })                             // `const riff = (root = 1) => ${r.rows()}`, for a bass and as `.kick(riff())`: the blow after r.bars bars
//   const t = turn(rand, s.head.bpm)                              // `.cow(${t.rows})` beforehand, then s.head.bpm = t.bpm and s.head.says = t.says
import { num } from "./deal.js";

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

/**
 * A line of so many sixteenths that is no whole bar: it goes on over the bar lines, and they meet again after `bars` of them. `steps` is how long it is, `lengths` its strokes in beats (the last a rest, where `gap`), `line(root)` how it is written, for a bass or a guitar,
 * and for a drum too: `.kick(riff())` strikes where it does.
 */
export function odd(rand, { steps = [17, 15, 13, 23, 19, 11], meter = 4, gap = true } = {}) {
  const many = rand.pick(steps), lengths = [];
  for (let left = many - (gap ? 2 : 0); left > 0;) { const x = left <= 4 && left !== 1 ? (left === 4 ? rand.pick(4, 2) : left) : rand.pick(3, 2, 2, 3, 1); lengths.push(x / 4); left -= x; }
  const bar = 4 * meter, bars = many / gcd(many, bar);
  return { steps: many, beats: many / 4, bars, lengths, gap, rows: () => `[${lengths.map((b) => `[root, ${num(b)}]`).join(", ")}${gap ? ", [rest, 1/2]" : ""}]`, notes: (root = 1) => [...lengths.map((b) => [root, b]), ...(gap ? [[null, 1 / 2]] : [])] };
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
