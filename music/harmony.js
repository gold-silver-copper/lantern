// Harmony that goes somewhere. A tune is given chords, not only those of its key, so that
// each leads on to the next and the whole of it to where it is to end:
//
//   travelled(rand, tune, { mode, meter, taste: TASTES.court, ends: "evaded" })
//
// A chord from outside the key says which steps it turns (`V7(#7)`, see phrase.js), and all who
// play over it turn with it, the tune too. So one tune can be told over other chords each time,
// and is another tune. Which chords a style knows at all is its `taste`: most know few.
//
//   standing(tune, { mode, meter })      and what comes before a homecoming: the tune in
//                                        pieces over the chord that wants to go home

import { Phrase, inBars, join, onto, phrase, rest } from "./phrase.js";
import { SCALES } from "./song.js";
import { mod, q } from "./time.js";

/** What chords are made of, in semitones over their roots. */
const MADE = { major: [0, 4, 7], minor: [0, 3, 7], seventh: [0, 4, 7, 10], shrunk: [0, 3, 6, 9] };

/** A chord by its root (semitones over home) as steps of a scale, the fewest of them turned; or nothing if it cannot be spelt. */
function spelt(root, kind, scale) {
  let best = null;
  for (let step = 0; step < 7; step++) {
    const turns = {}, chord = MADE[kind].map((up, i) => {
      const at = step + 2 * i, by = mod(root + up - scale[at % 7] + 6, 12) - 6;
      if (by) turns[(at % 7) + 1] = by;
      return at + 1;
    });
    const all = Object.values(turns), cost = all.length;
    if (all.every((by) => Math.abs(by) === 1) && (!best || cost < best.cost)) best = { chord, ...(cost && { turns }), cost };
  }
  return best;
}

/**
 * What a style likes, each a cost: under nothing it is looked for, over 3 hardly ever heard, none
 * and it is unknown. `leads`: the dominants, of home and of the others; `borrowed`: what the
 * same key has in its other mode; `thirds`: chords a third away that share a note and no key;
 * `low`: the one a semitone over home; `shrunk`: four notes as far apart from each other.
 * `moves`: what each way of going is worth, by how many semitones the root goes up.
 */
export const TASTES = {
  // Who has learnt it: fifths that fall, and every chord may have its own dominant.
  court: { leads: 0.2, others: 0.5, borrowed: 1.1, low: 1.2, shrunk: 1, moves: { 5: -0.5, 8: -0.2, 9: -0.2, 2: -0.1, 10: 0.3, 7: 0.3 } },
  // In villages the seventh step is low, and a chord is the neighbour of another.
  village: { borrowed: 0.3, leads: 1.6, moves: { 10: -0.4, 2: -0.4, 5: -0.2, 3: -0.1 } },
  // Far lands: great steps by thirds, minor beside minor, and nobody asks the way.
  legend: { thirds: 0.35, borrowed: 0.4, leads: 1, low: 0.8, moves: { 8: -0.4, 4: -0.4, 3: -0.3, 9: -0.3, 5: -0.1 } },
  // Under stone: what leans on home from a semitone over it.
  crypt: { low: 0, thirds: 0.8, borrowed: 1, moves: { 11: -0.5, 1: -0.5, 8: -0.2 } },
};

const known = new Map();
/** The chords that there are in a mode for a taste: `{ chord, turns, root, kind, to, cost }`, `to` the root it wants to go to. */
function chordsOf(mode, taste) {
  const key = `${mode} ${JSON.stringify(taste)}`;
  if (known.has(key)) return known.get(key);
  const scale = SCALES[mode], all = new Map(), minor = scale[2] === 3;
  const add = (root, kind, cost, more = {}) => {
    const says = cost !== undefined && spelt(mod(root, 12), kind, scale), name = `${mod(root, 12)} ${kind}`;
    if (says && !(all.get(name)?.cost <= cost)) all.set(name, { ...says, own: !says.turns, root: mod(root, 12), kind, cost, notes: MADE[kind].map((up) => mod(root + up, 12)), ...more });
  };
  const kindOf = (step) => { const [a, b, c] = [0, 2, 4].map((k) => scale[(step + k) % 7]); return mod(c - a, 12) !== 7 ? null : mod(b - a, 12) === 4 ? "major" : "minor"; };
  scale.forEach((root, step) => { const kind = kindOf(step); if (kind) add(root, kind, step ? 0.15 : 0); });
  // Those that lead: to home, and to each of the others.
  add(7, "major", taste.leads, { to: 0 }); add(7, "seventh", taste.leads, { to: 0 }); add(11, "shrunk", taste.shrunk, { to: 0 });
  scale.forEach((root, step) => { if (step && kindOf(step)) { add(root + 7, "seventh", taste.others, { to: root }); add(root + 11, "shrunk", taste.shrunk && taste.shrunk + 0.4, { to: root }); } });
  // From the other mode of the same key.
  for (const [root, kind] of minor ? [[5, "major"], [2, "minor"], [10, "major"], [8, "major"], [3, "major"]] : [[5, "minor"], [8, "major"], [10, "major"], [3, "major"]]) add(root, kind, taste.borrowed);
  add(1, "major", taste.low);
  for (const root of [3, 4, 8, 9]) for (const kind of ["major", "minor"]) add(root, kind, taste.thirds);
  add(0, "major", minor ? 9 : undefined);
  // How far the fingers go from one to another, and what is thought of the step.
  const list = [...all.values()], apart = (a, b) => { const x = mod(a - b, 12); return Math.min(x, 12 - x); };
  for (const a of list) a.goes = list.map((b) => {
    if (a === b) return 0.5;
    const up = mod(b.root - a.root, 12), far = b.notes.reduce((s, n) => s + Math.min(...a.notes.map((m) => apart(m, n))), 0);
    // (What leads goes where it leads; or, for once, a step past it, where nobody looked.)
    const led = a.to === undefined ? 0 : b.root === a.to ? -0.9 : b.to !== undefined && b.root === mod(a.root + 5, 12) ? -0.3 : [1, 2].includes(up) && b.to === undefined ? 1 : 3.5;
    return 0.14 * far + led + (up ? taste.moves?.[up] ?? 0.2 : 0.3);
  });
  known.set(key, list);
  return list;
}

/** How the last chords go: what each has to be, from the last backwards, by its root and maybe its kind. */
export const ENDS = {
  home: [(c) => c.root === 0 && c.own, (c) => c.to === 0 || [1, 5, 10].includes(c.root)],
  // Led to its door, and it is somebody else's.
  evaded: [(c) => (c.root === 8 || c.root === 9) && c.to === undefined, (c) => c.to === 0 || [1, 7, 10].includes(c.root)],
  // It hangs open: on the fifth, or on a neighbour of home.
  open: [(c) => [1, 7, 10].includes(c.root) && c.kind !== "shrunk", (c) => c.root !== 7 && c.root !== 0],
  // At the very end the third is great, whatever it was till now.
  light: [(c) => c.root === 0 && c.kind === "major", (c) => c.to === 0 || [1, 5, 10].includes(c.root)],
};

/**
 * Chords for a tune in a `mode`, one for `each` so many beats (or a list of how long each is). `ends` says how it
 * closes and `half` how its first half does (a word of `ENDS`, or null). `luck` is how much is left to chance.
 */
export function travelled(rand, tune, { mode, meter = 4, each = meter, taste = TASTES.court, ends = "home", half = null, luck = 0.5 }) {
  const scale = SCALES[mode], all = chordsOf(mode, taste), len = Number(tune.len);
  const slots = [];
  for (let at = 0; at < len;) { const long = Math.min(len - at, Array.isArray(each) ? each[slots.length % each.length] : each); slots.push({ at, to: at + long }); at += long; }
  const sung = tune.events.filter((e) => e.degree !== undefined).map((e) => ({ at: Number(e.at), to: Number(e.at.plus(e.dur)), step: mod(e.degree - 1, 7) }));
  /** How badly a tune sits on a chord there. */
  const rubs = (c, { at, to }) => sung.reduce((bad, n) => {
    const from = Math.max(at, n.at), long = Math.min(to, n.to) - from;
    if (long <= 0) return bad;
    const turn = c.turns?.[n.step + 1] ?? 0, note = mod(scale[n.step] + turn, 12), leans = from % meter === 0 ? 1.4 : from % 1 === 0 ? 1 : 0.5;
    // (It may be turned, and that is what one hears; but not while it sounds.)
    const changed = turn ? (n.at < at ? 3 : 0.15 * long) : 0;
    if (c.notes.includes(note)) return bad + changed;
    const beside = c.notes.some((m) => mod(note - m, 12) === 1 || mod(m - note, 12) === 1);
    return bad + changed + long * leans * (beside ? 1.9 : 1.1);
  }, 0);
  /** Steps of the key that sound over the end of a slot: what follows may not turn them. */
  const over = slots.map(({ to }) => sung.filter((n) => n.at < to && n.to > to).map((n) => n.step + 1));
  const asked = (i) => [[ends, slots.length - 1 - i], [half, (slots.length >> 1) - 1 - i]].map(([how, back]) => ENDS[how]?.[back]).filter(Boolean);
  let ways = null;
  slots.forEach((slot, i) => {
    const wants = asked(i), own = all.map((c) => rubs(c, slot) * (4 / Math.max(2, slot.to - slot.at)) + c.cost + luck * rand() + wants.reduce((s, f) => s + (f(c) ? 0 : 14), 0) + (i === 0 && c.root ? 2 : 0));
    ways = all.map((c, k) => {
      let kept = null;
      if (!ways) return { cost: own[k], way: [c] };
      ways.forEach((w, was) => {
        const before = all[was], held = over[i - 1].some((s) => (before.turns?.[s] ?? 0) !== (c.turns?.[s] ?? 0)) ? 30 : 0;
        const cost = w.cost + before.goes[k] + held;
        if (!kept || cost < kept.cost) kept = { cost, was };
      });
      return { cost: kept.cost + own[k], way: [...ways[kept.was].way, c] };
    });
  });
  const { way } = ways.reduce((a, b) => (b.cost < a.cost ? b : a));
  return phrase(slots.map(({ at, to }, i) => ({ at: q(at), dur: q(to - at), chord: way[i].chord, ...(way[i].turns && { turns: way[i].turns }), vel: 0.7 })), tune.len);
}

/** A chord of a mode by its root, in semitones over home, and what it is made of: with what it turns. */
export const chordOn = (root, kind, mode) => { const { chord, turns } = spelt(root, kind, SCALES[mode]); return { chord, ...(turns && { turns }) }; };

/**
 * Four bars before a homecoming, over the chord that wants it: what the tune is known by, a bar of it, then from higher
 * up, then only its half, twice, then its first notes, and higher; and before the last beat nobody
 * breathes. `{ way, tune, root }`, the root as a low player holds it; `on` is another chord (its root and kind), for those who have no such one.
 */
export function standing(tune, { mode, meter = 4, hush = 1, on: [root, kind] = [7, "seventh"] }) {
  const lead = chordOn(root, kind, mode), len = 4 * meter, sits = (line) => line.map((e) => ({ ...e, degree: e.at % 1 === 0 || e.dur >= 1 ? onto(e.degree, lead.chord) : e.degree }));
  const face = tune.take(meter), [first] = face.events, half = q(meter).over(2), beat = face.slice(first.at, first.at.plus(1)), top = Math.max(...tune.events.map((e) => e.degree));
  /** A piece of it so that it begins at a degree. */
  const from = (piece, degree) => piece.up(degree - first.degree);
  // (It has to have somewhere to go up to.)
  const begins = Math.min(first.degree, top - 4), low = lead.chord.slice(0, 3).flatMap((d) => [d - 7, d]).reduce((a, d) => (Math.abs(d - begins) < Math.abs(a - begins) ? d : a)), up = (n) => Math.min(top + 1, low + 2 * n);
  const said = join(from(face, low), from(face, up(1)), from(face.take(half), up(1)), from(face.take(half), up(2)), ...Array.from({ length: meter - hush }, () => from(beat, up(2))), rest(hush));
  const line = sits(said).take(len - hush).lasting(len), n = line.events.length;
  const held = new Phrase([{ at: q(0), dur: q(len - hush), vel: 0.7, ...lead }], len);
  return { way: held, tune: line.map((e, i) => ({ ...e, vel: Math.min(1, 0.55 + (0.45 * i) / n) })), root: inBars(len).notes(`${lead.chord[0]}:${len - hush} -:${hush}`) };
}
