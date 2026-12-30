// How a baroque idea lives. It is cut into smaller notes, one diminution after
// another; then, at the turn, it is stood on its head, said twice as fast, spun
// out and read backwards, and remembers what it was. What may happen to it are
// rules, for `grown` in grow.js; what of it lives, `sayable` decides.
//
//   const life = lineage(rand, subject(rand), {});
//   life[0].line is the subject, life.at(-1).line what became of it

import { MOVES, grown, rulebook } from "./grow.js";
import { Phrase, join } from "./phrase.js";
import { lined, phrased } from "./counterpoint.js";
import { ownRules } from "./rules.js";
import { mod } from "./time.js";

const says = (text) => { const parts = text.split(" ").map((x) => x.split(":").map(Number)); return () => parts.map(([step, long = 1]) => ({ step, long })); };
/**
 * What a note is cut into, by how far it is to the next: steps from it, towards that
 * one, and how long each is beside the others. Nothing, where it cannot be.
 */
export const FIGURES = {
  // A leap is walked.
  passes: (gap) => (gap > 1 && gap < 5 ? Array.from({ length: gap }, (_, step) => ({ step, long: 1 })) : null),
  nods: says("0 -1"), steps: says("0 1"), turns: says("0 1 0 -1"), shares: says("0 2"), breaks: says("0 2 4 2"), crosses: says("0 4 2 4"),
  leaps: says("0 7"), knocks: says("0 0"), dots: says("0:3 1:1"), snaps: says("1:1 0:3"), rolls: says("0 2 4"), circles: says("0 1 0"), runs: says("0 1 2 3"),
};
/** Upside down, 5 for 1. (What was raised is not, there.) */
const over = (x) => x.map(({ semis, ...e }) => ({ ...e, degree: 6 - e.degree }));
/** What a beat of a line is made of, quarters or thirds: a note that is no whole number of them limps. */
const grid = (events) => (events.some((e) => e.dur.d === 3) ? 3 : 4);
/** How many of them a note may last that is cut out of another: five would limp too. */
const LENGTHS = new Set([1, 2, 3, 4, 6, 8]);
/** The notes that last `least` beats or more, cut as a figure says. What a phrase ends on is left whole; a bar goes on into itself. */
const divided = (x, name, least) => new Phrase(x.events.flatMap((e, i, all) => {
  const fine = grid(all), next = all[i + 1] ?? (x.len < 8 ? all[0] : null), gap = next ? next.degree - e.degree : 0, parts = next && e.dur >= least && FIGURES[name](Math.abs(gap));
  if (!parts) return [e];
  const whole = parts.reduce((n, p) => n + p.long, 0), way = Math.sign(gap) || 1;
  if (parts.some((p) => !LENGTHS.has(Number(e.dur.times(p.long * fine).over(whole))))) return [e];
  let at = e.at;
  return parts.map((p, k) => {
    const dur = e.dur.times(p.long).over(whole), { semis, ...plain } = e, cut = { ...(p.step ? plain : e), at, dur, degree: e.degree + way * p.step, vel: k ? e.vel * 0.9 : e.vel };
    at = at.plus(dur);
    return cut;
  });
}), x.len);

/** The moves of counterpoint, beside those that any line has. */
export const TURNED = {
  ...MOVES,
  over: { terms: 1, make: (_, x) => over(x) },
  divide: { terms: 1, make: (_, x, name, least) => divided(x, name, least) },
  // Twice as fast, and once more some steps off.
  quick: { terms: 1, make: (_, x, steps) => { const fast = x.fast(2); return join(fast, fast.up(steps)); } },
  // Its first beats again and again, each time some steps on.
  spins: { terms: 1, make: (_, x, beats, steps) => { const cell = x.take(beats); return join(Array.from({ length: Math.ceil(x.len / cell.len) }, (_, i) => cell.up(i * steps))).take(x.len); } },
  // Its highest note goes higher.
  reaches: { terms: 1, make: (_, x, steps) => { const high = Math.max(...x.events.map((e) => e.degree)); return x.map((e) => (e.degree === high ? { ...e, degree: high + steps } : e)); } },
};

const cut = (name, figure, least, weight = 1) => ({ name, from: "?x", to: ["divide", "?x", figure, least], weight });
/** Before the turn: the same notes, and more between them. */
export const DIMINUTIONS = [
  cut("walks its leaps", "passes", ["one of", 1, 1 / 2], 1.2), cut("nods", "nods", ["one of", 2, 1, 1 / 2]), cut("steps on", "steps", ["one of", 2, 1, 1 / 2]), cut("circles", "circles", 3 / 4),
  cut("turns about itself", "turns", ["one of", 2, 1]), cut("takes its third along", "shares", ["one of", 2, 1, 1 / 2]), cut("is broken", "breaks", ["one of", 2, 1]),
  cut("crosses the strings", "crosses", 1), cut("leaps the octave", "leaps", ["one of", 1, 1 / 2], 0.7), cut("knocks", "knocks", ["one of", 1, 1 / 2], 0.7),
  cut("is dotted", "dots", ["one of", 2, 1]), cut("snaps", "snaps", 1, 0.8), cut("runs on", "runs", ["one of", 2, 1]),
  { name: "reaches higher", from: "?x", to: ["reaches", "?x", ["one of", 1, 2]] },
];
/** For what goes in threes. */
export const GIGUED = [
  cut("walks its leaps", "passes", ["one of", 1, 2 / 3], 1.2), cut("rolls", "rolls", 1, 1.2), cut("nods", "nods", 2 / 3), cut("steps on", "steps", 2 / 3), cut("takes its third along", "shares", 2 / 3), cut("knocks", "knocks", 2 / 3, 0.8), cut("leaps the octave", "leaps", 2 / 3, 0.8),
  { name: "reaches higher", from: "?x", to: ["reaches", "?x", ["one of", 1, 2]] },
];
/** After it: the idea itself is turned about. */
export const TRANSFORMATIONS = [
  { name: "is stood on its head", from: "?x", to: ["over", "?x"], weight: 0.4 },
  { name: "is answered by its mirror", from: "?x", to: ["then", "?x", ["over", "?x"]], weight: 1.2 },
  { name: "begins in the mirror", from: "?x", to: ["then", ["over", "?x"], "?x"] },
  { name: "goes twice as fast", from: "?x", to: ["quick", "?x", ["one of", 1, -1, 2, -2, 4, -3]], weight: 1.2 },
  { name: "ends twice as fast", from: "?x", to: ["then", "?x", ["quick", "?x", ["one of", 1, -1, 2, -2]]] },
  { name: "spins out its head", from: "?x", to: ["then", ["spins", "?x", ["one of", 1, 2], ["one of", -1, 1, -2, 2]], "?x"], weight: 1.2 },
  { name: "ends in a sequence", from: "?x", to: ["then", "?x", ["spins", "?x", ["one of", 1, 2], ["one of", -1, 1]]] },
  { name: "comes back like a crab", from: "?x", to: ["then", "?x", ["back", "?x"]] },
  { name: "begins with its end", from: "?x", to: ["swap", "?x"] },
  { name: "answers on the fifth", from: "?x", to: ["then", "?x", ["up", "?x", ["one of", 4, -3]]] },
  { name: "takes its own rhythm", from: ["then", "?x", "?y"], to: ["then", "?x", ["sung", "?y", "?x"]] },
  { name: "changes places", from: ["then", "?x", "?y"], to: ["then", "?y", "?x"] },
  { name: "is cut in the mirror too", from: ["divide", ["over", "?x"], "?f", "?n"], to: ["over", ["divide", "?x", "?f", "?n"]] },
  { name: "forgets", from: ["?move", "?x"], to: "?x", weight: -0.6 },
];

/** The degree that begins on each quarter of a beat, kept for every line: it is asked for again and again. */
const profiles = new WeakMap();
function profile(x) {
  if (!profiles.has(x)) { const own = []; for (const e of x.events) own[Math.round(4 * e.at)] = e.degree; profiles.set(x, own); }
  return profiles.get(x);
}
/** How far apart two lines are, 0 to 1, by when their notes begin and how high they are; to an ear that knows a tune upside down. */
export function apart(a, b) {
  const [x, y] = [profile(a), profile(b)];
  let [plain, mirrored, all] = [0, 0, 0];
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if (x[i] === undefined && y[i] === undefined) continue;
    all++;
    const off = (d) => (x[i] === undefined || y[i] === undefined ? 1 : d === y[i] ? 0 : Math.min(0.8, 0.3 + 0.08 * Math.abs(d - y[i])));
    plain += off(x[i]); mirrored += off(6 - x[i]);
  }
  return all ? Math.min(plain / all, 0.25 + mirrored / all) : 0;
}

/**
 * What a master would say of a line, 0 where he has nothing against it. It stays in a
 * voice, makes a leap good, does not say one note again and again nor run about without
 * a shape, and comes to `rest`. `pace` is how many notes it should have to a beat; if
 * nothing is asked, no more than a voice can sing.
 */
export const sayable = ({ rest = true, wide = 10, pace } = {}) => (x) => {
  const all = x.events, d = all.map((e) => e.degree), goes = d.slice(1).map((v, i) => v - d[i]), many = Math.max(1, goes.length), much = all.length / x.len;
  if (all.length < 2) return -8;
  const share = (f) => goes.filter(f).length / many;
  let sum = pace ? -1.5 * Math.abs(much - pace) : -3 * Math.max(0, much - 2.6) - 4 * Math.max(0, 0.5 - much);
  if (all.some((e) => !Number.isInteger(Number(e.dur.times(grid(all)))))) sum -= 6;
  sum -= 0.7 * Math.max(0, Math.max(...d) - Math.min(...d) - wide);
  sum -= 5 * share((v) => Math.abs(v) > 7) + 6 * Math.max(0, share((v) => v === 0) - 0.25);
  // (Of the fourth and the seventh a leap makes a tritone.)
  sum -= 3 * share((v, i) => Math.abs(v) % 7 === 3 && [d[i], d[i + 1]].map((n) => mod(n, 7)).sort().join() === "0,4");
  sum -= 2.5 * share((v, i) => Math.abs(v) > 3 && i + 1 < goes.length && Math.sign(goes[i + 1]) !== -Math.sign(v));
  // It has somewhere to go: neither up and down with every note, nor a scale from end to end.
  sum -= 2 * Math.max(0, share((v, i) => i > 0 && Math.sign(v) === -Math.sign(goes[i - 1])) - 0.7) + 2 * Math.max(0, share((v, i) => i > 0 && v === goes[i - 1] && v !== 0) - 0.6);
  if (rest) sum -= ([1, 3, 5].includes(mod(d.at(-1) - 1, 7) + 1) ? 0 : 1.5) + (all.at(-1).dur >= 1 / 2 ? 0 : 1.2);
  return sum;
};

/**
 * The life of a line of `beats` beats: `[{ line, by, term, step, far }]`. It goes through
 * its `stages`, each with `rules` (its own choice of them: no two lives have the same)
 * and maybe a `pace`. At a turn a rule is born of what has been: it remembers. `good` is
 * what is asked of it besides being `sayable`.
 */
export function lineage(rand, line, { beats = 8, many = 8, threes = false, stages = [{ rules: threes ? GIGUED : DIMINUTIONS }, { rules: TRANSFORMATIONS }], good = () => 0, ...taste } = {}) {
  const env = { idea: phrased(line, beats) }, learnt = [], habits = new Map(), drawn = new Map(stages.map(({ rules }) => [rules, rulebook(rand, rules, { lost: Math.round(rules.length / 5), born: 1, keep: ["forgets"] })]));
  const books = new Map([...drawn].map(([rules, book]) => [rules, ownRules(rand, rules === TRANSFORMATIONS ? "once it is turned about" : "while it is cut", () => book)]));
  let life = [{ term: "idea", line: env.idea, by: null, step: 0 }];
  stages.forEach(({ rules, pace }, i) => {
    const born = life.length > 1 ? [{ name: "remembers", from: "?x", to: ["then", "?x", life[1].term], voice: books.get(rules)[0]?.voice }] : [], said = sayable({ pace, ...taste });
    const next = grown(rand, life.at(-1).term, {
      env, habits, learnt, apart, moves: TURNED, rules: [...books.get(rules), ...born], many: 1 + Math.round((many - life.length) / (stages.length - i)),
      near: [0.05, 0.5], reach: 0.6, falls: 1.6, tries: 32, good: (x) => said(x) + good(x),
    });
    life = [...life, ...next.slice(1)];
  });
  return life.map((x) => ({ ...x, far: apart(x.line, env.idea), line: lined(x.line) }));
}
/** What a line has come to at a time of its life, 0 to 1. */
export const aged = (life, time) => life[Math.round(Math.min(1, time) * (life.length - 1))].line;
