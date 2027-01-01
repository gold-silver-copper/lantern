// One thing made of itself, for who writes songs: a bar plan whose rooms are houses again, and a word that grows by rules. At one depth it is a tune, at another strokes, and over a whole song it is the form. The text calls itself, so the page shows its rooms and how deep one is.
//
//   const h = house(rand, { beats: 16 })                          // s.put({ id: "lead", ..., fn: () => h.code, rows: () => `  .play(${h.call(2)})` }), and another: `.kick(${h.call(3)})`
//   h.given(2)                                                    // what that gives, for who seats it: [[step, beats], ...]
//   h.form(128, 2)                                                // how long the parts of a song are, in bars, and on which step each stands: [{ bars, step, rooms: [0, 2] }, ...]
import { WIDE, num, wrapped } from "./deal.js";

/** Plans: how high each room stands over its house, and how much of it it is. All their lengths are so that three depths of them are still strokes. */
const PLANS = [
  [[0, 3 / 8], [4, 3 / 8], [2, 1 / 4]], [[0, 1 / 2], [2, 1 / 4], [4, 1 / 4]], [[4, 1 / 4], [0, 3 / 8], [2, 3 / 8]], [[0, 3 / 8], [-2, 1 / 4], [2, 3 / 8]], [[0, 1 / 4], [4, 1 / 2], [1, 1 / 4]], [[2, 1 / 4], [0, 1 / 4], [4, 1 / 2]],
  [[0, 1 / 4], [2, 1 / 4], [4, 1 / 4], [1, 1 / 4]], [[0, 3 / 8], [3, 1 / 8], [0, 1 / 4], [4, 1 / 4]],
];

/**
 * A house whose rooms are the house again. `call(depth, step, beats)` is how it is asked for, `given` what that gives. `least` is the shortest stroke that there shall be: `deepest` says to which depth that holds. `changes` are its smallest changes, `{ from, to }`, pieces of `code` for others, each of which
 * is heard at every depth at once: one wall moved, or the plan read from behind.
 */
export function house(rand, { beats = 16, least = 1 / 4, names = ["plan", "house"], plan = rand.pick(PLANS) } = {}) {
  const [what, self] = names, rooms = plan.map(([up, part]) => `[${up}, ${num(part)}]`), given = (n, d = 1, b = beats, own = plan) => (n === 0 ? [[d, b]] : own.flatMap(([up, part]) => given(n - 1, d + up, b * part, own)));
  let deepest = 1;
  while (deepest < 6 && Math.min(...given(deepest + 1).map(([, b]) => b)) >= least - 1e-9) deepest++;
  const k = rand.int(0, plan.length - 1), by = rand.pick(1, -1), wall = plan.map(([up, part], i) => (i === k ? [up + by, part] : [up, part]));
  return {
    plan, deepest, given, code: `${wrapped(`const ${what} = [`, rooms, "]")}\nconst ${self} = (n, d = 1, b = ${num(beats)}) =>\n  n === 0 ? [[d, b]] : ${what}.flatMap(\n    ([up, part]) => ${self}(n - 1, d + up, b * part))`,
    call: (n, d = 1, b = beats) => `${self}(${[n, ...(d !== 1 || b !== beats ? [d] : []), ...(b !== beats ? [num(b)] : [])].join(", ")})`,
    changes: [{ from: rooms[k], to: `[${plan[k][0] + by}, ${num(plan[k][1])}]`, given: (n, d, b) => given(n, d, b, wall) }, { from: `${rooms.at(-1)}]`, to: `${rooms.at(-1)}].reverse()`, given: (n, d, b) => given(n, d, b, [...plan].reverse()) }].filter(({ from, to }) => wrapped(`const ${what} = [`, rooms, "]").split("\n").every((row) => row.replace(from, () => to).length <= WIDE)),
    /** The parts of a song of so many bars: whole bars, none under `least`, and all together as many as there are. */
    form(bars, depth = 2, least = 2) {
      const all = given(depth, 1, bars), ends = [];
      let at = 0;
      for (const [, b] of all) { at += b; ends.push(Math.round(at / least) * least); }
      ends[ends.length - 1] = bars;
      const rooms = (i) => Array.from({ length: depth }, (_, k) => Math.floor(i / plan.length ** (depth - 1 - k)) % plan.length);
      return all.map(([step], i) => ({ step, bars: ends[i] - (ends[i - 1] ?? 0), rooms: rooms(i) })).filter((x) => x.bars > 0);
    },
  };
}

/** Rules by which a word grows, each letter into others; and how long a letter is, in beats, and on which step. */
const WORDS = [
  { rules: { a: "ab", b: "a" }, is: { a: 1 / 2, b: 1 / 4 } }, { rules: { a: "ab", b: "ba" }, is: { a: 1 / 2, b: 1 / 4 } }, { rules: { a: "aba", b: "bb" }, is: { a: 1 / 2, b: 1 / 4 } }, { rules: { a: "ab", b: "ac", c: "a" }, is: { a: 1 / 2, b: 1 / 4, c: 3 / 4 } }, { rules: { a: "abb", b: "a" }, is: { a: 3 / 4, b: 1 / 4 } },
];
/**
 * A word that grows by its rules, age by age: `call(age)` is the word, `lengths(age)` its letters in beats, `beats(age)` how long all of it is: mostly no whole bars, so it goes its own way over them. `line` is how it is written for a drum or somebody who plays, `${self}(5).map(x => [1, long[x]])`.
 * `steps` gives each letter a step of its own. `aged(beats)` is the first age that is so long.
 */
export function word(rand, { names = ["rules", "grow", "long"], steps = null } = {}) {
  const { rules, is } = rand.pick(WORDS), [what, self, long] = names, first = Object.keys(rules)[0], grown = (n, s = first) => (n ? grown(n - 1, [...s].map((c) => rules[c]).join("")) : [...s]), lengths = (n) => grown(n).map((c) => is[c]), on = steps && Object.fromEntries(Object.keys(rules).map((c, i) => [c, steps[i % steps.length]]));
  return {
    rules, is, lengths, beats: (n) => lengths(n).reduce((a, b) => a + b, 0), aged: (beats) => { let n = 1; while (n < 9 && lengths(n).reduce((a, b) => a + b, 0) < beats) n++; return n; },
    given: (n) => grown(n).map((c) => [on ? on[c] : 1, is[c]]),
    code: `const ${what} = { ${Object.entries(rules).map(([a, b]) => `${a}: "${b}"`).join(", ")} }\nconst ${long} = { ${Object.entries(is).map(([a, b]) => `${a}: ${on ? `[${on[a]}, ${num(b)}]` : num(b)}`).join(", ")} }\nconst ${self} = (n, s = "${first}") => n === 0 ? [...s]\n  : ${self}(n - 1, [...s].map(x => ${what}[x]).join(""))`,
    call: (n) => `${self}(${n})`, line: (n) => (on ? `${self}(${n}).map(x => ${long}[x])` : `${self}(${n}).map(x => [1, ${long}[x]])`),
  };
}
