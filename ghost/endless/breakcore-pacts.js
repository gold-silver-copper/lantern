// What a break has with a tune. In each of these the tape is cut by somebody who lives: he hears her, keeps what he has heard, and nobody has written what comes of it. One number in it is its letter: the ghost turns
// that and nothing else, and all that follows is other.
//
// A pact is `{ letter, values, prep?, others?, code(s) }`: `const letter = …` stands above `code`, which makes the generator that `call` begins.
// It is written for `her` (the name of who leads), a tape of two bars with `many` eighths each, and `snare`, the first eighth on which one lies.

import { CLOCKS } from "./breakcore-clocks.js";
import { MACHINES } from "./breakcore-machines.js";
import { NESTED } from "./breakcore-nested.js";
import { STEAL } from "./breakcore-steal.js";

/** So many times as often as she has leapt far; a piece that is left alone is the one that belongs there. */
const own = (many) => `i + ${many}*(now.bar % 2)`;

/** A piece that is hurt: now the snare, now another, and every other one from behind. (The one of a bar is never hurt: it is where the foot is.) */
const torn = (snare) => `slice(i & 2 ? ${snare} : i,\n      { times: 2 + i%3, back: i%2 > 0 })`;

export const FAMILIES = {
  bonds: ["scar", "steal", "echo", "order"],
  machines: ["auto", "lfsr", "hunt", "chaos"],
  nested: ["fractal", "word"],
  clocks: ["mod", "canon", "odd"],
};

export const PACTS = {
  ...STEAL,
  ...MACHINES,
  ...NESTED,
  ...CLOCKS,
  // A wrong bit stays: where she leaps an eighth is hurt, and only another leap mends it.
  scar: {
    letter: ["leap", "bruise", "jolt"], values: [3, 2, 4],
    code: ({ her, many, snare, letter, cuts }) => `function* ${cuts}() { for (let w = 0, was = 0;;) {
  const i = 2*now.beat, n = ${her}.at() ?? was
  if (Math.abs(n - was) >= ${letter})
    w ^= 1 << (3*n + now.bar + ${7 * many}) % ${many}
  was = n
  yield show(w.toString(2).padStart(${many}, 0),
    i && w >> ${many - 1} - i & 1 ? ${torn(snare)}
      : ${own(many)})
} }`,
  },
  // Out of order: he puts pieces back where they belong, and for each that he has put back she throws two about.
  order: {
    letter: ["mends", "tidies", "sorts"], values: [1, 2, 3],
    code: ({ her, many, letter, cuts, row }) => `function* ${cuts}(row = [..."${row.join("")}"]) { for (;;) {
  const swap = k => row.splice(k, 2, row[k+1], row[k])
  for (const [i, x] of row.entries()) yield show(
    row.join(""), +x === i ? ${own(many)}
      : slice(+x, { times: 1 + i%2 }))
  for (let k = ${letter}; k--;) {
    const i = row.findIndex((x, i) => x > row[i + 1])
    if (i >= 0) swap(i)
    swap((${her}.at() + now.bar + k + ${7 * (many - 1)}) % ${many - 1})
  }
} }`,
  },
  // He says after her what she has said: as many strokes as she has gone steps, so many beats late.
  echo: {
    letter: ["late", "after", "behind"], values: [1, 2, 3, 1.5],
    code: ({ her, many, snare, letter, cuts }) => `function* ${cuts}() { for (;;) {
  const i = 2*now.beat, t = now.time - ${letter}
  const far = ${her}.at(t) - ${her}.at(t - 1/2)
  yield show(far, far
    ? slice(far > 0 ? ${snare} : i, { climb: 12*(far > 4),
      times: Math.min(8, 1 + Math.abs(far)) })
    : ${own(many)})
} }`,
  },
};

/** A pact as one song has it: its names, its number, and how it stands in the text. `turn()` gives the number its next value, and says whether there was one. */
export function pact(rand, kind, { her, many, snares, name, pace }) {
  const spec = PACTS[kind], letter = name(spec.letter), cuts = name(["cuts", "blade", "spin", "hand", "knife"]);
  const snare = snares[0], row = Array.from({ length: many }, (_, i) => i);
  // (Where it begins he has some bars of work before him: a few pairs in the wrong order, and the snares where they belong.)
  for (let k = rand.int(3, 6); k > 0; k--) { const i = rand.int(0, many - 2); [row[i], row[i + 1]] = [row[i + 1], row[i]]; }
  const more = spec.prep?.(rand, name, many, pace) ?? {};
  const vals = typeof spec.values === "function" ? spec.values(many, more) : spec.values;
  const keepFirst = ["auto", "chaos", "fractal", "word", "mod", "canon"].includes(kind);
  const order = keepFirst ? [vals[0], ...rand.shuffle(vals.slice(1))] : rand.shuffle(vals);
  const others = spec.others?.(more) ?? [];
  let at = 0;
  return {
    kind, letter, others, more, check: spec.check ? () => spec.check(more) : null, get value() { return order[at]; },
    turn() { if (order.length < 2) return false; at = (at + 1) % order.length; return true; },
    cut: { uses: [], lives: () => `const ${letter} = ${order[at]}\n${spec.code({ her, many, snare, letter, cuts, row, ...more })}`, code: () => `${cuts}()` },
  };
}
