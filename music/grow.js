// Songs that rewrite themselves. A line is a program: a tree of moves over the
// material it was made of, `["then", "tune", ["turn", "tune"]]`. A rule says
// what a tree may become, and is data too: rules are joined, turned round and
// handed from one voice to another while the song goes on. `grown` lets a line
// be rewritten step by step: each step is near enough to the last to be
// followed, and each further from where it all began.
//
//   const life = grown(rand, "tune", { env: { tune }, many: 6 });
//   life[0].line is the tune; life[5].line what became of it, life[5].term how
//
// Whatever is written is a line as long as the first and ends: a move cannot
// fail, only be a bad idea, and which ideas are kept is up to `good`.

import { Phrase, chordAt, join, onto, stack } from "./phrase.js";
import { lived } from "./rules.js";
import { mod } from "./time.js";

/** So many beats from the start put last. */
const turned = (x, beats) => { const n = mod(beats, Number(x.len)); return n ? join(x.skip(n), x.take(n)) : x; };
const half = (x, k) => x.slices(2)[k];
/** Lines of one length, whatever became of them. */
const sized = (x, len) => (x.len.is(len) ? x : x.loop(len));
/** A note's weight in its bar: 3 on the first beat, 0 between the eighths. */
const weight = (e) => (e.at % 4 === 0 ? 3 : e.at % 1 === 0 ? 2 : e.at % 0.5 === 0 ? 1 : 0);

/**
 * The moves: `terms` says how many of what follows are lines, the rest are numbers.
 * Each takes and gives a line; `way`, where there are chords, is what it is over.
 */
export const MOVES = {
  // ---- Of a tune ----
  up: { terms: 1, make: (_, x, n) => x.up(n) },
  turn: { terms: 1, make: (_, x) => { const d = x.events.map((e) => e.degree).filter((v) => v !== undefined); return d.length ? x.mirror(d[0]) : x.reverse(); } },
  back: { terms: 1, make: (_, x) => x.reverse() },
  // Onto the chords there are now.
  fits: { terms: 1, make: ({ way }, x) => (way ? x.map((e) => (e.degree !== undefined && (weight(e) > 1 || e.dur >= 1) ? { ...e, degree: onto(e.degree, chordAt(way, e.at)) } : e)) : x) },
  // A step between two notes a third apart; a note that is held says its neighbour too.
  dress: { terms: 1, make: (_, x) => new Phrase(x.events.flatMap((e, i, all) => {
    const next = all[i + 1], far = next?.degree - e.degree, cut = e.dur.over(2);
    if (e.degree === undefined || e.dur < 1) return [e];
    const by = Math.abs(far) === 2 ? far / 2 : e.dur >= 2 ? 1 : 0;
    return by ? [{ ...e, dur: cut }, { ...e, at: e.at.plus(cut), dur: cut, degree: e.degree + by, vel: e.vel * 0.85 }] : [e];
  }), x.len) },
  // One line in the rhythm of another.
  sung: { terms: 2, make: (_, x, y) => (x.events.length && y.events.length ? y.map((e, i) => { const { at, dur, src, ...own } = x.events[i % x.events.length]; return { ...own, src: e.src, at: e.at, dur: e.dur, vel: e.vel }; }) : x) },
  // ---- Of anything ----
  then: { terms: 2, make: (_, x, y) => join(half(x, 0), half(sized(y, x.len), 1)) },
  swap: { terms: 1, make: (_, x) => join(half(x, 1), half(x, 0)) },
  late: { terms: 1, make: (_, x, beats) => turned(x, beats) },
  thin: { terms: 1, make: (_, x, least) => x.filter((e) => weight(e) >= least || e.dur >= 2) },
  // The first so many beats again and again.
  again: { terms: 1, make: (_, x, beats) => x.take(beats).loop(x.len) },
  // Only its last bar does that.
  sticks: { terms: 1, make: (_, x, beats) => { const at = x.len.minus(4); return x.len > 4 ? join(x.take(at), x.skip(at).take(beats).loop(4)) : x; } },
  twice: { terms: 1, make: (_, x) => x.fast(2).loop(x.len) },
  half: { terms: 1, make: (_, x) => x.fast(1 / 2).take(x.len) },
  // Every other bar holds its breath; and somebody answers in the holes.
  breathes: { terms: 1, make: (_, x) => join(x.bars().map((b, i) => (i % 2 ? b.take(2).lasting(b.len) : b))) },
  answers: { terms: 2, make: (_, x, y, up) => join(x.bars().map((b, i) => (i % 2 ? join(b.take(2), sized(y, x.len).slice(4 * i - 4, 4 * i - 2).up(up)) : b))) },
  both: { terms: 2, make: (_, x, y) => stack(x, sized(y, x.len)) },
};

/** What a tree sounds like. `env` has the material by its names. */
export function made(term, ctx, known = new Map()) {
  if (typeof term === "string") { if (!ctx.env[term]) throw new RangeError(`there is no material called "${term}"`); return ctx.env[term]; }
  const key = JSON.stringify(term);
  if (!known.has(key)) {
    const [name, ...given] = term, move = (ctx.moves ?? MOVES)[name];
    if (!move) throw new RangeError(`there is no move called "${name}"`);
    const lines = given.slice(0, move.terms).map((x) => made(x, ctx, known));
    known.set(key, sized(move.make(ctx, ...lines, ...given.slice(move.terms)), lines[0].len));
  }
  return known.get(key);
}
/** A tree as one would write it by hand. */
export const spelled = (term) => (Array.isArray(term) ? `${term[0]}(${term.slice(1).map(spelled).join(", ")})` : String(term));
export const size = (term) => (Array.isArray(term) ? 1 + term.slice(1).reduce((n, x) => n + size(x), 0) : typeof term === "string" ? 1 : 0);

// ---- Rules ----

/**
 * What may become what. `?x` is any line and the same wherever it stands; `["one of", 1, 2]`
 * is drawn when the rule is used. `both` is a rule made of two, used one after the other.
 */
export const RULES = [
  { name: "answers itself", from: "?x", to: ["then", "?x", ["turn", "?x"]] },
  { name: "asks higher", from: "?x", to: ["then", "?x", ["up", "?x", ["one of", 1, 2, 4, -1, -2]]] },
  { name: "changes its end", from: "?x", to: ["sticks", "?x", ["one of", 1, 2]] },
  { name: "is dressed", from: "?x", to: ["dress", "?x"] },
  { name: "is laid bare", from: "?x", to: ["thin", "?x", ["one of", 1, 1, 2]] },
  { name: "comes late", from: "?x", to: ["late", "?x", ["one of", 1, 1 / 2, 2, 3]] },
  { name: "changes places", from: "?x", to: ["swap", "?x"] },
  { name: "holds its breath", from: "?x", to: ["breathes", "?x"] },
  { name: "is answered", from: "?x", to: ["answers", "?x", "?x", ["one of", 2, 4, -3]] },
  { name: "finds its chords", from: "?x", to: ["fits", "?x"] },
  { name: "goes backwards at the end", from: "?x", to: ["then", "?x", ["back", "?x"]] },
  { name: "is stood on its head", from: ["then", "?x", "?y"], to: ["then", "?y", "?x"] },
  { name: "takes another's rhythm", from: ["then", "?x", "?y"], to: ["then", "?x", ["sung", "?y", "?x"]] },
  { name: "forgets", from: ["?move", "?x"], to: "?x", weight: 0.35 },
];

/** Those that say something of strokes too: a drum has no steps to go up, and is not struck backwards. */
export const BEATEN = RULES.filter(({ to }) => !/"(up|turn|back|dress|fits|sung|answers)"/.test(JSON.stringify(to)));

const held = (x) => typeof x === "string" && x[0] === "?";
/** What the names in a pattern stand for in a tree, or nothing if it is not like that. */
export function matched(pattern, term, bound = {}, moves = MOVES) {
  if (held(pattern)) return !(pattern in bound) ? { ...bound, [pattern]: term } : JSON.stringify(bound[pattern]) === JSON.stringify(term) ? bound : null;
  if (!Array.isArray(pattern)) return pattern === term ? bound : null;
  if (!Array.isArray(term)) return null;
  // (`["?move", "?x"]` is any move of one line, whatever numbers it has.)
  if (held(pattern[0])) return moves[term[0]]?.terms === 1 ? matched(pattern[1], term[1], bound, moves) : null;
  if (pattern.length !== term.length) return null;
  return pattern.reduce((b, p, i) => b && matched(p, term[i], b, moves), bound);
}
const filled = (to, bound, rand) => (held(to) ? bound[to] : !Array.isArray(to) ? to : to[0] === "one of" ? rand.pick(to.slice(1)) : to.map((x) => filled(x, bound, rand)));
/** The places in a tree where a line stands, each as a way to put another there. */
function places(term, moves, put = (x) => x) {
  if (!Array.isArray(term)) return [{ term, put }];
  return [{ term, put }, ...term.slice(1, 1 + moves[term[0]].terms).flatMap((x, i) => places(x, moves, (y) => put(term.map((t, k) => (k === i + 1 ? y : t)))))];
}
/** A tree by a rule at a place that chance picks, or nothing where it does not fit. */
export function rewritten(rand, term, rule, moves = MOVES) {
  if (rule.both) { const first = rewritten(rand, term, rule.both[0], moves); return first && rewritten(rand, first, rule.both[1], moves); }
  const fits = places(term, moves).flatMap(({ term: x, put }) => { const bound = matched(rule.from, x, {}, moves); return bound ? [{ bound, put }] : []; });
  if (!fits.length) return null;
  // (Mostly all of it: what is changed deep down is a detail.)
  const { bound, put } = rand.chance(0.55) ? fits[0] : rand.pick(fits);
  return put(filled(rule.to, bound, rand));
}

/** Rules out of rules: two that followed each other become one; one that can be is turned round. */
export const joined = (a, b) => ({ name: `${a.name}, and ${b.name}`, both: [a, b], weight: 1.5, voice: a.voice });
const names = (x) => new Set(JSON.stringify(x).match(/\?\w+/g));
export function undone(rule) {
  if (rule.both || held(rule.from) || JSON.stringify(rule.to).includes("one of") || [...names(rule.from)].some((n) => !names(rule.to).has(n))) return null;
  return { name: `${rule.name}, undone`, from: rule.to, to: rule.from, voice: rule.voice };
}

/** Every number that is drawn when a rule is used, drawn now: this one's own. */
export const bent = (rand, to) => (!Array.isArray(to) ? to : to[0] === "one of" ? rand.pick(to.slice(1)) : to.map((x) => bent(rand, x)));
/** One rule's words put in the place of another's: `?x` becomes what the first makes of it. */
export const within = (outer, inner) => (outer === "?x" ? inner : Array.isArray(outer) ? outer.map((x) => within(x, inner)) : outer);

/**
 * The rules one song is born with, out of its genre's: no two songs have the same. Some it
 * never learnt (`lost`), some it does in one way of its own (`bent`), some are its alone, two
 * rules grown into one (`born`); and to each it leans more or less. What its genre would not be
 * itself without is in `keep`, by name. Each says by `kin` what has happened to it.
 */
export function rulebook(rand, rules, { lost = 3, bent: many = 3, born = 2, keep = [] } = {}) {
  const spine = rules.filter((r) => keep.includes(r.name)), others = rand.shuffle(rules.filter((r) => !keep.includes(r.name)));
  const left = others.slice(Math.min(lost, Math.max(0, others.length - 4))), free = left.filter((r) => !r.both && JSON.stringify(r.to).includes("one of"));
  const own = new Set(free.slice(0, many)), whole = left.filter((r) => r.from === "?x" && Array.isArray(r.to));
  const kids = Array.from({ length: whole.length > 3 ? born : 0 }, () => {
    const [a, b] = rand.shuffle(whole);
    return { name: `${a.name} and ${b.name}`, from: "?x", to: bent(rand, within(b.to, a.to)), weight: 1.6, kin: "born" };
  });
  const leans = (r) => ({ ...r, weight: (r.weight ?? 1) * rand.between(0.5, 1.6) });
  return [...spine, ...left.map((r) => leans(own.has(r) ? { ...r, name: `${r.name}, its own way`, to: bent(rand, r.to), was: r.to, kin: "bent" } : r)), ...kids];
}

// ---- How far apart two lines are ----

/** 0: the same; 1: nothing in common. By quarters of a beat: who is struck, and how high. */
export function unlike(a, b) {
  const steps = Math.round(4 * Math.max(a.len, b.len)), at = (x) => { const out = new Map(); for (const e of x.events) { const k = Math.round(4 * e.at); out.set(k, [...(out.get(k) ?? []), e.hit ?? e.degree ?? 0]); } return out; };
  const [x, y] = [at(a), at(b)];
  let [sum, all] = [0, 0];
  for (let k = 0; k < steps; k++) {
    const [p, r] = [x.get(k), y.get(k)];
    if (!p && !r) continue;
    all++;
    if (!p || !r) { sum += 1; continue; }
    const same = p.filter((v) => r.includes(v)).length / Math.max(p.length, r.length);
    sum += typeof p[0] === "string" ? 1 - same : same ? 0.5 * (1 - same) : Math.min(0.8, 0.3 + 0.08 * Math.abs(p[0] - r[0]));
  }
  return all ? sum / all : 0;
}

/** How well a tune sits in a voice: not too wide, few wild leaps, neither crowded nor empty. The usual `good`. */
export function singable(x) {
  const d = x.events.map((e) => e.degree).filter((v) => v !== undefined), beats = Number(x.len);
  if (!d.length) return -4;
  const wide = Math.max(...d) - Math.min(...d), leaps = d.slice(1).filter((v, i) => Math.abs(v - d[i]) > 5).length / d.length, much = d.length / beats;
  return -0.4 * Math.max(0, wide - 10) - 3 * leaps - 3 * Math.max(0, 0.3 - much) - 2 * Math.max(0, much - 2.2) + 0.15 * Math.min(6, new Set(d).size) - 0.1 * Math.max(0, Math.abs(d.reduce((a, b) => a + b, 0) / d.length - 5) - 3);
}

/** By how much a song likes the rule better that is its alone, when that leads. */
export const LEADS = 2;

/**
 * A line and what becomes of it in `many` steps: `[{ term, line, by, rule, step, far }]`, `by` the
 * name of the rule that did it, `step` how unlike it is to the one before, `far` to the first.
 * `near` is how small and how great a step may be; `reach` how far the last is to be.
 * `good` says how well a line does, `apart` how far two of them are from each other (0 to 1), where
 * more than time and pitch counts: a growl's mouth, a cut's text. `falls` is how much worse than the
 * line it comes from one may do: if nothing better comes to mind it stays as it is. `habits`, a Map from a rule's name to how often it was
 * used, may be one for several voices: what one has done the others are the likelier to do.
 * So may `learnt`, the rules that were born: hand it to another life, or to the same voice's
 * after the turning point, and that begins with what this one found out. What is `quiet` is only tried, and not
 * written in the song's book. A rule that is this song's alone (a child's, `kin: "own"`) is thought of
 * first at step `leads`, and done unless it is bad. By `voice` the steps are remembered for who comes after: a
 * child goes through all of its second parent's in as many steps as it `takes`.
 */
export function grown(rand, start, { env, way = null, moves = MOVES, rules = RULES, many = 6, near = [0.08, 0.45], reach = 0.75, good = singable, apart = unlike, falls = Infinity, most = 18, tries = 28, habits = new Map(), learnt = [], quiet = false, leads = 1, voice = null, takes = 0 }) {
  const ctx = { env, way, moves }, known = new Map(), first = made(start, ctx, known), life = [{ term: start, line: first, by: null, step: 0, far: 0 }];
  // All that was done to a parent's line is done to this one, in its first steps, as far as anything is left of it.
  const path = rand.book?.parents?.paths.get(voice)?.steps ?? [], taken = path.length ? Math.min(takes, many - 1) : 0;
  const inherits = (k, last) => {
    for (const { term, rule } of path.slice(0, Math.ceil((k * path.length) / taken)).reverse()) {
      const line = made(term, ctx, known);
      if (line.events.length >= 4) return { term, line, by: rule, step: apart(line, last.line), far: apart(line, first) };
    }
    return null;
  };
  // (What has been through that has to have room to go on.)
  const room = most + (taken ? size(path.at(-1).term) : 0);
  for (let k = 1; k < many; k++) {
    const last = life.at(-1), wants = (reach * k) / (many - 1), was = good(last.line, ctx);
    const all = [...rules, ...learnt];
    const mine = leads && k === leads + taken && rules.find((r) => r.kin === "own");
    let best = k <= taken ? inherits(k, last) : null;
    for (let i = 0; i < tries && all.length && k > taken; i++) {
      const rule = mine && 2 * i < tries ? mine : rand.pick(all), term = rewritten(rand, last.term, rule, moves);
      if (!term || size(term) > room) continue;
      const line = made(term, ctx, known), step = apart(line, last.line);
      if (step < near[0] || step > near[1] * (rule === mine ? 1.5 : 1)) continue;
      // (The best that came to mind may still be a bad idea.)
      const does = good(line, ctx);
      if (does < was - falls) continue;
      const far = apart(line, first), been = life.slice(0, -1).some((x) => apart(x.line, line) < 0.05);
      const score = does - 3 * Math.abs(far - wants) - 0.03 * size(term) - (been ? 1.5 : 0) + 0.25 * Math.log(1 + (habits.get(rule.name) ?? 0)) + 0.4 * ((rule.weight ?? 1) - 1) + 0.3 * rand() + (rule === mine ? LEADS : 0);
      if (!best || score > best.score) best = { score, term, line, by: rule, step, far };
    }
    // (Nothing near enough was found: it stays as it is, and tries again from there.)
    if (!best) { life.push({ ...last, by: null, rule: null, step: 0 }); continue; }
    const { score, by, ...next } = best, before = life.at(-1).by && all.find((r) => r.name === life.at(-1).by);
    life.push({ ...next, by: by.name, rule: by });
    if (!quiet) lived(rand, life.at(-1));
    habits.set(by.name, (habits.get(by.name) ?? 0) + 1);
    // What it has just learned it may do again, in one breath; and take back.
    for (const more of [before && before !== by && !by.both && !before.both && joined(before, by), undone(by)]) if (more && !all.some((r) => r.name === more.name)) learnt.push(more);
  }
  if (voice) rand.book?.paths.set(voice, { start: first, steps: life.filter((x) => x.rule).map(({ term, rule, line }) => ({ term, rule, line })) });
  return life;
}
