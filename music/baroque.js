// How a baroque idea lives. It is cut into smaller notes, one diminution after
// another; then, at the turn, it is stood on its head, said twice as fast, spun
// out and read backwards, and remembers what it was. What may happen to it are
// rules, for `grown` in grow.js; what of it lives, `sayable` decides.
//
//   const life = lineage(rand, subject(rand), {});
//   life[0].line is the subject, life.at(-1).line what became of it

import { MOVES, grown, unlike } from "./grow.js";
import { Phrase, join } from "./phrase.js";
import { lined, phrased } from "./counterpoint.js";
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
  leaps: says("0 7"), knocks: says("0 0"), dots: says("0:3 1:1"), snaps: says("1:1 0:3"), rolls: says("0 2 4"), runs: says("0 1 2 3"),
};
/** The shortest note there is. */
const SHORTEST = 1 / 4;

const degreed = (x, f) => x.map((e, i, all) => ({ ...e, degree: f(e.degree, i, all) }));
/** Upside down, 5 for 1. (What was raised is not, there.) */
const over = (x) => x.map(({ semis, ...e }) => ({ ...e, degree: 6 - e.degree }));
/** The notes that last `least` beats or more, cut as a figure says. What a phrase ends on is left whole; a bar goes on into itself. */
const divided = (x, name, least) => new Phrase(x.events.flatMap((e, i, all) => {
  const next = all[i + 1] ?? (x.len < 8 ? all[0] : null), gap = next ? next.degree - e.degree : 0, parts = next && e.dur >= least && FIGURES[name](Math.abs(gap));
  if (!parts) return [e];
  const whole = parts.reduce((n, p) => n + p.long, 0), way = Math.sign(gap) || 1;
  if (parts.some((p) => (e.dur * p.long) / whole < SHORTEST - 1e-6)) return [e];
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
  reaches: { terms: 1, make: (_, x, steps) => { const high = Math.max(...x.events.map((e) => e.degree)); return degreed(x, (d) => (d === high ? d + steps : d)); } },
};

const cut = (name, figure, least, weight = 1) => ({ name, from: "?x", to: ["divide", "?x", figure, least], weight });
/** Before the turn: the same notes, and more between them. */
export const DIMINUTIONS = [
  cut("walks its leaps", "passes", ["one of", 1, 1 / 2], 1.6), cut("nods", "nods", ["one of", 2, 1, 1 / 2]), cut("steps on", "steps", ["one of", 2, 1]),
  cut("turns about itself", "turns", ["one of", 2, 1]), cut("takes its third along", "shares", ["one of", 2, 1, 1 / 2]), cut("is broken", "breaks", ["one of", 2, 1]),
  cut("crosses the strings", "crosses", 1), cut("leaps the octave", "leaps", ["one of", 1, 1 / 2], 0.7), cut("knocks", "knocks", ["one of", 1, 1 / 2], 0.7),
  cut("is dotted", "dots", ["one of", 2, 1]), cut("snaps", "snaps", 1, 0.8), cut("runs on", "runs", ["one of", 2, 1]),
  { name: "reaches higher", from: "?x", to: ["reaches", "?x", ["one of", 1, 2]] },
];
/** For what goes in threes. */
export const GIGUED = [
  cut("walks its leaps", "passes", ["one of", 1, 2 / 3], 1.6), cut("rolls", "rolls", 1, 1.4), cut("nods", "nods", 2 / 3), cut("steps on", "steps", 2 / 3), cut("takes its third along", "shares", 2 / 3),
  { name: "reaches higher", from: "?x", to: ["reaches", "?x", ["one of", 1, 2]] },
];
/** After it: the idea itself is turned about. */
export const TRANSFORMATIONS = [
  { name: "is stood on its head", from: "?x", to: ["over", "?x"] },
  { name: "is answered by its mirror", from: "?x", to: ["then", "?x", ["over", "?x"]], weight: 1.3 },
  { name: "goes twice as fast", from: "?x", to: ["quick", "?x", ["one of", 1, -1, 2, -2, 4, -3]], weight: 1.3 },
  { name: "ends twice as fast", from: "?x", to: ["then", "?x", ["quick", "?x", ["one of", 1, -1, 2, -2]]] },
  { name: "spins out its head", from: "?x", to: ["then", ["spins", "?x", ["one of", 1, 2], ["one of", -1, 1, -2, 2]], "?x"], weight: 1.4 },
  { name: "ends in a sequence", from: "?x", to: ["then", "?x", ["spins", "?x", ["one of", 1, 2], ["one of", -1, 1]]] },
  { name: "comes back like a crab", from: "?x", to: ["then", "?x", ["back", "?x"]] },
  { name: "begins with its end", from: "?x", to: ["swap", "?x"] },
  { name: "answers on the fifth", from: "?x", to: ["then", "?x", ["up", "?x", ["one of", 4, -3]]] },
  { name: "takes its own rhythm", from: ["then", "?x", "?y"], to: ["then", "?x", ["sung", "?y", "?x"]] },
  { name: "changes places", from: ["then", "?x", "?y"], to: ["then", "?y", "?x"] },
  { name: "is cut in the mirror too", from: ["divide", ["over", "?x"], "?f", "?n"], to: ["over", ["divide", "?x", "?f", "?n"]] },
  { name: "forgets", from: ["?move", "?x"], to: "?x", weight: 0.4 },
];

/** How far apart two lines are to an ear that knows a tune upside down. */
export const apart = (a, b) => Math.min(unlike(a, b), 0.15 + unlike(over(a), b));

/**
 * What a master would say of a line, 0 where he has nothing against it. It keeps
 * the grid of its kind, stays in a voice, makes a leap good, does not say one note again
 * and again nor run about without a shape, and comes to `rest`. `lively` is what each
 * note to a beat is worth, up to `most` of them.
 */
export const sayable = ({ threes = false, rest = true, wide = 10, lively = 0, most = 2.6 } = {}) => (x) => {
  const all = x.events, d = all.map((e) => e.degree), goes = d.slice(1).map((v, i) => v - d[i]), many = Math.max(1, goes.length), much = all.length / x.len;
  if (all.length < 2) return -8;
  const share = (f) => goes.filter(f).length / many;
  let sum = lively * Math.min(most, much) - 3 * Math.max(0, much - most) - 4 * Math.max(0, 0.5 - much);
  // (A gigue has thirds, whatever else goes in quarters: a third that is not a triplet limps.)
  sum -= 8 * (all.filter((e) => { const at = Number(e.at) * (threes ? 3 : 4); return Math.abs(at - Math.round(at)) > 1e-6; }).length / all.length);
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
 * The life of a line of `beats` beats: `[{ line, by, term, step, far }]`, by the rules
 * of each of its `stages` in turn. At a turn a rule is born of what has been: it
 * remembers. `good` is what is asked of it besides being `sayable`, `habits` those of
 * others it learns from.
 */
export function lineage(rand, line, { beats = 8, many = 8, threes = false, stages = [threes ? GIGUED : DIMINUTIONS, TRANSFORMATIONS], good = () => 0, habits = new Map(), tries = 20, ...taste }) {
  const env = { idea: phrased(line, beats) }, learnt = [], said = sayable({ threes, ...taste }), each = Math.round((many - 1) / stages.length);
  let life = [{ term: "idea", line: env.idea, by: null, step: 0 }];
  stages.forEach((rules, i) => {
    const born = life.length > 1 ? [{ name: "remembers", from: "?x", to: ["then", "?x", life[1].term], weight: 1.6 }] : [];
    const next = grown(rand, life.at(-1).term, {
      env, habits, learnt, tries, apart, moves: TURNED, rules: [...rules, ...born], many: 1 + (i < stages.length - 1 ? each : many - life.length), near: [0.05, 0.5], reach: 0.55, good: (x) => said(x) + good(x),
    });
    life = [...life, ...next.slice(1)];
  });
  return life.map((x) => ({ ...x, far: apart(x.line, env.idea), line: lined(x.line) }));
}
/** What a line has come to at a time of its life, 0 to 1. */
export const aged = (life, time) => life[Math.round(Math.min(1, time) * (life.length - 1))].line;
