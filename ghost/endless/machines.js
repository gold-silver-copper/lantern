// Machines with a memory, for who writes songs: a row of cells that look at their neighbours, and a number that is made of itself. Each is run here silently first, and only one is taken that is neither dead nor noise.
//
//   const m = lamps(rand, { cells: 8, many: 32 })                 // for 32 steps, one a bar or one a beat, as you like
//   s.put({ id: "feet", ..., fn: () => `${m.code}\nconst ${m.letter} = ${m.law}\nfunction* mill(${m.it} = ${m.born}) { for (;;) { const row = ${m.step} … } }` })
//   m.run(110, 32)                                                // what its rows will be; `m.others` are laws that are good as well, and sound otherwise: the ghost's one number
import { dec } from "./deal.js";

/**
 * Whether what a machine gives row by row is worth hearing: `{ why, lit, still, order }`. `why` is "dead" (it stands still, goes to and fro between two rows, is all but empty or all but full), "noise" (one hears no order in it), or nothing. `lit` is how much of it is not 0, `still` how much of a row is as in the one before. `order` is how well ONE
 * movement tells all of it: so many rows back, so many places along, the same for every row; 1 if it always does, 0 if chance would do as well. (That each row is like some other one says nothing: with coins it is so too.) Rows are lists of numbers; they are the same if they are so to a tenth.
 */
export function lively(rows) {
  const mean = (x) => x.reduce((a, b) => a + b, 0) / (x.length || 1), one = (a, b) => Math.abs(a - b) < 0.1, like = (a, b, by = 0) => mean(a.map((x, i) => (one(x, b.at((i + by + b.length) % b.length)) ? 1 : 0)));
  const later = rows.slice(Math.min(8, rows.length >> 2)), all = later.flat(), lit = mean(all.map((x) => (Math.abs(x) > 1e-9 ? 1 : 0))), still = mean(later.slice(1).map((r, k) => like(r, later[k])));
  const share = new Map(); for (const x of all) { const k = Math.round(5 * x); share.set(k, (share.get(k) ?? 0) + 1 / all.length); }
  const chance = [...share.values()].reduce((a, b) => a + b * b, 0), width = rows[0].length;
  let best = 0;
  for (let back = 1; back <= Math.min(12, later.length >> 1); back++) for (let by = 0; by < width; by++) best = Math.max(best, mean(later.slice(back).map((r, k) => like(r, later[k], by))));
  const order = chance < 1 ? Math.max(0, (best - chance) / (1 - chance)) : 1;
  // (One that only goes round is dead if its round is two rows or less; a longer one is a tune.)
  const short = later.length > 4 && later.slice(2).every((r, k) => like(r, later[k]) > 0.99);
  return { why: still > 0.97 || short || lit < 0.1 || (lit > 0.95 && chance > 0.9) ? "dead" : order < 0.4 ? "noise" : "", lit, still, order };
}

/** Laws for a row of cells that each look at themselves and at the two beside them. */
const LAWS = [110, 30, 54, 90, 150, 73, 105, 22, 26, 45, 60, 62, 75, 106, 118, 124, 126, 137, 169, 182, 193];
/** Its rows under a law. */
const rows = (law, first, many) => { const out = [first]; while (out.length < many) out.push(out.at(-1).map((x, i, a) => (law >> (4 * a.at(i - 1) + 2 * x + a[(i + 1) % a.length])) & 1)); return out; };

/**
 * A row of lamps in a circle, each of which looks at itself and at the two beside it. `law` is its law, `others` laws under which the same first row is good too and goes another way; `first` its first row. `code` is a class, `born` a new one, `it` a name for it, `step` its next row (and it remembers it: in a `function*`, for what stands at the top of a program is
 * made anew by every text). `letter` is a name for the law. Nothing, if none is good for `many` steps.
 */
export function lamps(rand, { cells = 8, many = 32, laws = LAWS, names = ["Loom", "loom", "law"] } = {}) {
  const [Kind, it, letter] = names;
  for (let tries = 0; tries < 24; tries++) {
    const first = Array.from({ length: cells }, () => 0), lit = tries < 6 ? 1 : rand.int(2, Math.max(2, cells >> 1));
    for (let k = 0; k < lit; k++) first[rand.int(0, cells - 1)] = 1;
    const good = rand.shuffle(laws).filter((law) => !lively(rows(law, first, many)).why), law = good[0], far = (other) => { const [a, b] = [rows(law, first, many), rows(other, first, many)]; return a.filter((r, k) => r.join("") !== b[k].join("")).length / many; };
    if (good.length < 2) continue;
    const others = good.slice(1).filter((x) => far(x) > 0.5);
    if (!others.length) continue;
    return {
      law, others, first, letter, it, run: (law, many) => rows(law, first, many), step: `${it}.next(${letter})`, born: `new ${Kind}()`,
      code: `class ${Kind} {\n  row = [..."${first.join("")}"].map(Number)\n  next(law) {\n    const last = this.row\n    this.row = last.map((x, i) => law >> 2*x\n      + 4*last.at(i - 1) + last[(i + 1) % ${cells}] & 1)\n    return last\n  }\n}`,
    };
  }
  return null;
}

/**
 * A number between 0 and 1 that is made of itself, `x = load * x * (1 - x)`: under 3 it comes to rest, a little over it goes to and fro, and from 3.57 on it never comes again, but nearly. `load` is where the song has it, `calm` one at which it goes round in a short circle, `wild` one at which it does not: each way from `load` is one number, turned.
 * `run(load, many)` gives its values, `rows` how it is written, one line for the inside of a `function*` whose `x` is `first`. It is judged by `steps` of it a bar, in so many heights.
 */
export function load(rand, { many = 64, steps = 8, heights = 5, letter = "load" } = {}) {
  const first = dec(0.2 + 0.05 * rand.int(0, 8)), run = (r, n) => { const out = []; let x = Number(first); for (let i = 0; i < n; i++) { x = r * x * (1 - x); out.push(x); } return out; };
  const seen = (r) => { const all = run(r, many).map((x) => Math.floor(x * heights)); return lively(Array.from({ length: Math.floor(many / steps) }, (_, k) => all.slice(k * steps, (k + 1) * steps))); }, round = (r) => { const all = run(r, 400).slice(200); for (let n = 1; n <= 16; n++) if (all.slice(n).every((x, i) => Math.abs(x - all[i]) < 1e-4)) return n; return Infinity; };
  const from = rand.shuffle(Array.from({ length: 40 }, (_, i) => Math.round(100 * (3.45 + i * 0.0135)) / 100)), good = from.filter((r) => round(r) > 3 && seen(r).why !== "dead"), own = good[0] ?? 3.7;
  return { load: own, calm: from.find((r) => [4, 8].includes(round(r)) && r !== own) ?? 3.5, wild: good.find((r) => r !== own && round(r) === Infinity) ?? 3.9, first, run, letter, rows: `x = ${letter} * x * (1 - x)`, seen, round };
}
