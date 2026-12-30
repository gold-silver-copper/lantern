// Lines that go together, by the rules those who wrote them went by. A line is
// a list of `{ at, long, midi }` in beats; each is looked for note by note
// against all that is there already, keeping the few best ways so far.

import { best, steps } from "./compose.js";
import { Phrase, chordAt, inBars } from "./phrase.js";
import { readKey } from "./song.js";
import { mod, q } from "./time.js";

/** Semitones that sound together at rest: thirds, fifths, sixths, octaves. */
const RESTS = new Set([0, 3, 4, 7, 8, 9]);
const PERFECT = new Set([0, 7]);
/** (A third of a beat three times is not quite one.) */
const onBeat = (at) => Math.abs(at - Math.round(at)) < 1e-6;

/** Rows of numbers as one would write them down: `rows("3/2 1/2 2 | 4")`. */
export const rows = (text) => text.split(" | ").map((row) => row.split(" ").map((x) => Number(q(x))));

/** What sounds of a line at a beat. */
export const sounding = (line, at) => line.find((n) => n.at <= at + 1e-6 && at < n.at + n.long - 1e-6);

/** When a note is listened to: as it begins, and on every beat it is held through. */
function heardOn({ at, long }) {
  const out = [at];
  for (let t = Math.floor(at + 1e-6) + 1; t < at + long - 1e-6; t++) out.push(t);
  return out;
}

/** Every place where two lines go in parallel fifths or octaves (there should be none). */
export function parallels(a, b) {
  const times = [...new Set([...a, ...b].map((n) => n.at))].sort((x, y) => x - y);
  const out = [];
  let past = null;
  for (const t of times) {
    const [x, y] = [sounding(a, t), sounding(b, t)];
    if (!x || !y) { past = null; continue; }
    if (past && x.midi !== past[0] && y.midi !== past[1]) {
      const [was, is] = [mod(past[0] - past[1], 12), mod(x.midi - y.midi, 12)];
      if (was === is && PERFECT.has(is) && Math.sign(x.midi - past[0]) === Math.sign(y.midi - past[1])) out.push(t);
    }
    past = [x.midi, y.midi];
  }
  return out;
}

/**
 * A line in a rhythm against others. `rhythm` is `[{ at, long }]`, `scale` the
 * pitches it may take (sorted), `chord(at)` the pitch classes that are at rest
 * there, `from` where it comes from; `higher` and `lower` are those of the others
 * it should not cross. `strong(at)` says where it has to be at rest; with `holds`
 * also what it is held through is listened to, beat by beat.
 */
export function against(rand, others, rhythm, { scale, chord, from, low, high, strong = onBeat, width = 18, higher = [], lower = [], holds = false }) {
  const pool = scale.filter((p) => p >= low && p <= high);
  let ways = [{ cost: 0, notes: [], last: from, moved: 0 }];
  let end = rhythm[0].at;
  for (const { at, long } of rhythm) {
    // (What the others do here is the same for every way there is.)
    const heard = (lines) => lines.map((o) => sounding(o, at)).filter(Boolean);
    const [here, roofs, floors] = [others, higher, lower].map(heard), strict = strong(at), is = chord(at);
    const moves = others.map((o) => [sounding(o, end - 0.01), sounding(o, at)]).filter(([a, b]) => a && b && a.midi !== b.midi);
    const on = holds ? heardOn({ at, long }).slice(1).map((t) => ({ is: chord(t), here: others.map((o) => sounding(o, t)).filter(Boolean) })) : [];
    const strangeIn = (is, p) => (is.includes(mod(p, 12)) ? 0 : 1), rubbing = (here, p) => here.filter((o) => !RESTS.has(mod(p - o.midi, 12))).length;
    const costs = pool.map((p) => {
      const strange = strangeIn(is, p), rubs = rubbing(here, p);
      let cost = on.reduce((x, t) => x + 2 * strangeIn(t.is, p) + 3.5 * rubbing(t.here, p), 0) + 8 * (roofs.filter((o) => p > o.midi).length + floors.filter((o) => p < o.midi).length);
      for (const o of here) {
        if (mod(p - o.midi, 12) === 0) cost += p === o.midi ? 2.5 : 0.9;
        else if (Math.abs(p - o.midi) < 3) cost += 1.5;
      }
      // What is passed through lightly by step, and not leapt to.
      return strict ? [cost + 4.5 * strange + 5 * rubs, 0] : [cost + 0.5 * strange + 0.7 * rubs, 2.5 * strange + 3.3 * rubs];
    });
    const grown = [];
    for (const w of ways) pool.forEach((p, i) => {
      const step = p - w.last, size = Math.abs(step);
      if (size > 12) return;
      const [there, leapt] = costs[i];
      let cost = w.cost + there + (size === 0 ? 1.6 : size <= 2 ? 0 : size <= 4 ? 0.7 : size <= 7 ? 1.6 : 3 + (size - 7) * 0.5) + (size > 2 ? leapt : 0);
      // A leap is answered by a step the other way, and two leaps one way are a fall.
      if (Math.abs(w.moved) > 4 && !(Math.sign(step) === -Math.sign(w.moved) && size <= 4)) cost += 2.2;
      // No fifths or octaves in parallel; and rather apart than together.
      if (step) for (const [a, b] of moves) {
        const now = mod(p - b.midi, 12);
        if (Math.sign(b.midi - a.midi) !== Math.sign(step)) cost -= 0.4;
        else if (PERFECT.has(now)) cost += mod(w.last - a.midi, 12) === now ? 60 : 3.5;
        else cost += 0.25;
      }
      grown.push({ cost: cost + rand() * 0.9, way: w, last: p, moved: step });
    });
    grown.sort((a, b) => a.cost - b.cost);
    // (The best few, but not all ending on one note.)
    const ends = new Map(), kept = [];
    for (const g of grown) {
      const many = ends.get(g.last) ?? 0;
      if (many === 3) continue;
      ends.set(g.last, many + 1);
      kept.push({ ...g, notes: [...g.way.notes, { at, long, midi: g.last }] });
      if (kept.length === width) break;
    }
    if (kept.length) ways = kept;
    end = at + long;
  }
  return ways[0].notes;
}

/** All pitches of a key from one to another. */
export const pitches = ({ tonic, scale }, low = 24, high = 96) => Array.from({ length: high - low + 1 }, (_, i) => low + i).filter((p) => scale.includes(mod(p - tonic, 12)));
/** A pitch moved by steps of a list of pitches. */
export const moved = (scale, midi, steps) => {
  let i = scale.findIndex((p) => p >= midi);
  if (i < 0) i = scale.length - 1;
  return scale[Math.max(0, Math.min(scale.length - 1, i + steps))];
};

/** How badly a line goes with others: what rubs on a beat, half as much off it, and any parallels. */
export function friction(line, others) {
  let x = 0;
  for (const o of others) {
    x += 6 * parallels(line, o).length;
    for (const n of line) for (const at of [n.at, ...(n.long > 1 ? [Math.ceil(n.at + 0.01)] : [])]) {
      const m = sounding(o, at);
      if (m && !RESTS.has(mod(n.midi - m.midi, 12))) x += (onBeat(at) ? 1 : 0.4) * Math.min(1, n.long + 0.25);
    }
  }
  return x;
}

/**
 * A few notes said again on chord after chord: `cell` is `{ at, long, step }`, steps
 * of the scale from its first note; it is said every `each` beats, `times` over,
 * beginning `late`, and every fourth time `other` is said in its place. It likes to stand
 * in each chord (its root is `chord(at)[0]`) where it stood in the one before: that is
 * what makes it a sequence.
 */
export function sequence(rand, cell, others, { times, each, scale, chord, from, low, high, late = 0, higher = [], lower = [], other = cell }) {
  const near = scale.reduce((a, p, i) => (Math.abs(p - from) < Math.abs(scale[a] - from) ? i : a), 0);
  let ways = [{ cost: 0, line: [], base: near, last: from }];
  for (let k = 0; k < times; k++) {
    const begins = late + k * each, root = scale.findIndex((p) => mod(p, 12) === chord(begins)[0]), grown = [], own = k % 4 === 2 ? other : cell;
    const window_ = (lines) => lines.map((o) => o.filter((n) => n.at < begins + each && n.at + n.long > begins - each));
    const [here, roofs, floors] = [others, higher, lower].map(window_);
    // What it costs to begin on a pitch, wherever it comes from.
    const placed = scale.map((_, base) => {
      const said = own.map((n) => ({ at: begins + n.at, long: n.long, midi: scale[base + n.step] }));
      if (said.some(({ midi }) => midi === undefined || midi < low - 7 || midi > high + 7)) return null;
      let cost = here.reduce((x, o) => x + 20 * parallels(said, o).length, 0);
      for (const n of said) {
        cost += 10 * Math.max(0, low - n.midi, n.midi - high);
        for (const at of heardOn(n)) {
          const strict = onBeat(at), rubs = here.filter((o) => { const x = sounding(o, at); return x && !RESTS.has(mod(n.midi - x.midi, 12)); }).length;
          if (!chord(at).includes(mod(n.midi, 12))) cost += (strict ? 3.5 : 0.4) * Math.min(1.5, n.long + 0.3);
          cost += (strict ? 4 : 0.6) * rubs;
        }
        for (const o of roofs) if (sounding(o, n.at)?.midi <= n.midi) cost += 3;
        for (const o of floors) if (sounding(o, n.at)?.midi >= n.midi) cost += 3;
      }
      return { said, cost };
    });
    // (It begins wherever it fits, and goes on from there by a sixth at most.)
    for (const w of ways) placed.forEach((there, base) => {
      const far = Math.abs(base - w.base);
      if (!there || (k && far > 5)) return;
      const { said, cost } = there, place = mod(base - root, 7), seam = w.line.length ? here.reduce((x, o) => x + 20 * parallels([w.line.at(-1), said[0]], o).length, 0) : 0;
      const goes = 0.35 * far + (k && place !== w.place ? 2.5 : 0) + (k && !far ? 1.5 : 0) + 0.35 * Math.max(0, Math.abs(said[0].midi - w.last) - 4);
      grown.push({ cost: w.cost + cost + seam + goes + rand() * 0.4, line: [...w.line, ...said], base, place, last: said.at(-1).midi });
    });
    if (grown.length) ways = grown.sort((a, b) => a.cost - b.cost).slice(0, 9);
  }
  return ways[0].line;
}

/**
 * What a line holds over from a beat into the next and then lets down by step: a
 * seventh to a sixth, a fourth to a third, a ninth to an octave. Only where it
 * truly rubs against somebody lower, comes to rest, and makes no parallels.
 */
export function suspended(rand, line, others, much = 0.5) {
  const out = line.map((n) => ({ ...n }));
  for (let i = 0; i + 1 < out.length; i++) {
    const [a, b, next] = out.slice(i, i + 3), falls = a.midi - b.midi;
    if (falls < 1 || falls > 2 || !onBeat(b.at) || b.long < 1 || a.long < 1 / 2 || Math.abs(a.at + a.long - b.at) > 1e-6 || !rand.chance(much)) continue;
    const late = b.long >= 2 ? 1 : 1 / 2, held = { ...a, long: a.long + late }, falling = { ...b, at: b.at + late, long: b.long - late };
    const rubs = others.some((o) => { const x = sounding(o, b.at); return x && x.midi < a.midi && [1, 2, 5, 10, 11].includes(mod(a.midi - x.midi, 12)); });
    const rests = others.every((o) => { const x = sounding(o, falling.at); return !x || (RESTS.has(mod(b.midi - x.midi, 12)) && x.midi !== b.midi); });
    const told = [held, falling, ...(next ? [next] : [])];
    if (rubs && rests && !others.some((o) => parallels(told, o).length)) out.splice(i, 2, held, falling);
  }
  return out;
}

const CLASHES = new Set([1, 2, 6, 10, 11]);
/** What rubs may stay if it was there before and gives in by step: that is what a suspension is. */
const yields = (n, next, at) => n.at < at - 1e-6 && !!next && [1, 2].includes(n.midi - next.midi);

/**
 * A line whose faults against the others are put right, from a beat on: each note that
 * clashes, or goes in parallel, tries the pitches about it and takes the one that
 * hurts least. `rests(at)` are the pitch classes at rest there. What hurts nobody stays.
 */
export function mended(line, others, { scale, rests, low, high, from = 0 }) {
  const out = [...line];
  line.forEach((n, i) => {
    if (n.at < from - 1e-6) return;
    const near = others.map((o) => o.filter((m) => m.at < n.at + n.long + 2 && m.at + m.long > n.at - 2)), on = heardOn(n), [before, next] = [out[i - 1], out[i + 1]];
    const faults = (midi) => {
      const now = { ...n, midi }, told = [before, now, next].filter(Boolean);
      return near.reduce((sum, o) => sum + 5 * parallels(told, o).length + on.reduce((x, at) => {
        const k = o.findIndex((m) => sounding([m], at)), m = o[k], gap = m && mod(midi - m.midi, 12);
        if (!m || !CLASHES.has(gap) || yields(now, next, at) || yields(m, o[k + 1], at)) return x;
        return x + (onBeat(at) ? 1 : 0.3) * (gap === 6 ? 1.2 : 3);
      }, 0), 0);
    };
    const is = faults(n.midi);
    if (is < 1) return;
    /** What it costs to go there: a leap, a note said twice, one that is strange to the chord, and to change places with somebody. */
    const taste = (midi) => [before, next].reduce((x, m) => x + (!m ? 0 : m.midi === midi ? 0.4 : 0.15 * Math.max(0, Math.abs(m.midi - midi) - 4)), rests(n.at).includes(mod(midi, 12)) ? 0 : 1)
      + near.reduce((x, o) => { const m = sounding(o, n.at); return x + (m && Math.sign(midi - m.midi) !== Math.sign(n.midi - m.midi) ? 2.5 : 0); }, 0);
    const ways = scale.filter((p) => p >= low && p <= high && p !== n.midi && Math.abs(p - n.midi) <= 7).map((midi) => ({ midi, cost: faults(midi) + taste(midi) }));
    const kept = ways.reduce((a, b) => (b.cost < a.cost ? b : a), { midi: n.midi, cost: is + taste(n.midi) - 0.3 });
    out[i] = { ...n, midi: kept.midi };
  });
  return out;
}

/**
 * All of a piece, heard once more from end to end: where two voices go in parallel one note gives way. `lines` are its voices by
 * name, each `{ at, long, midi, may }`: a note that `may` nothing stays what it is (a tune, a subject, a ground); of the others
 * `may` is `{ rank, chord, lead }`: the lowest rank is asked first, `chord` are the pitch classes it may go to, the root and the third
 * first, and `lead` one that nobody doubles. It goes to another of them, or holds what was before it; and only if that makes no
 * new parallel, no new clash as it begins or on a beat, no crossing, and no leap over an octave. If nothing does, it stays. A note that is
 * held till it is bitter, and the one it falls to, are left alone.
 */
export function unlocked(lines) {
  const names = Object.keys(lines), out = Object.fromEntries(names.map((name) => [name, [...lines[name]]]));
  const reach = Object.fromEntries(names.map((name) => { const all = lines[name].map((n) => n.midi); return [name, [Math.min(...all), Math.max(...all)]]; }));
  const about = (line, n) => line.filter((m) => m.at < n.at + n.long + 4 && m.at + m.long > n.at - 4), meets = (a, b) => a && b && Math.abs(a.at + a.long - b.at) < 1e-6;
  /** Whom it rubs against, and when. */
  const bites = (name, n) => heardOn(n).flatMap((at) => names.filter((o) => { const m = o !== name && sounding(out[o], at); return m && CLASHES.has(mod(n.midi - m.midi, 12)); }).map((o) => `${o} ${at}`));
  const falls = (name, a, b) => meets(a, b) && [1, 2].includes(a.midi - b.midi) && bites(name, a).some((x) => Number(x.split(" ")[1]) > a.at + 1e-6);
  /** The best that a voice can do about a note of its own, for a parallel at `t` with `other`. */
  const way = (name, i, other, t) => {
    const line = out[name], n = line[i], [before, after] = [line[i - 1], line[i + 1]], { chord, lead } = n.may, [low, high] = reach[name];
    if (falls(name, before, n) || falls(name, n, after)) return null;
    const others = names.filter((o) => o !== name), own = about(line, n), near = Object.fromEntries(others.map((o) => [o, about(out[o], n)]));
    const locks = (m) => others.flatMap((o) => parallels(own.map((x) => (x === n ? { ...n, midi: m } : x)), near[o]).map((at) => `${o} ${at}`));
    const [were, bit] = [new Set(locks(n.midi)), new Set(bites(name, n))], with_ = others.map((o) => near[o].filter((m) => m.at < n.at + n.long - 1e-6 && m.at + m.long > n.at + 1e-6));
    const beside = others.map((o) => sounding(out[o], n.at)).filter(Boolean).map((m) => mod(m.midi, 12)), third = mod(n.midi, 12) === chord[1] && !beside.includes(chord[1]);
    const ways = Array.from({ length: high - low + 1 }, (_, k) => low + k).filter((m) => m !== n.midi && (chord.includes(mod(m, 12)) || (meets(before, n) && m === before.midi)))
      .filter((m) => [before, after].every((x) => !x || Math.abs(x.midi - m) <= 12) && !(mod(m, 12) === lead && beside.includes(lead)))
      .filter((m) => with_.every((all) => all.every((x) => Math.sign(m - x.midi) === Math.sign(n.midi - x.midi))) && bites(name, { ...n, midi: m }).every((x) => bit.has(x)))
      .filter((m) => { const now = locks(m); return !now.includes(`${other} ${t}`) && now.every((x) => were.has(x)); });
    const cost = (m) => [before, after].reduce((x, o) => x + (!o ? 0 : o.midi === m ? 0.4 : 0.15 * Math.max(0, Math.abs(o.midi - m) - 4)), 0) + 0.05 * Math.abs(m - n.midi) + (chord.includes(mod(m, 12)) ? 0 : 0.5) + (third ? 1 : 0);
    return ways.map((midi) => ({ name, i, midi, cost: cost(midi) + 10 * n.may.rank })).reduce((a, b) => (a && a.cost <= b.cost ? a : b), null);
  };
  // (Twice: one that could not give way may be able to when another has.)
  for (let round = 0; round < 2; round++) names.forEach((a, k) => names.slice(k + 1).forEach((b) => {
    for (const t of parallels(out[a], out[b])) {
      if (![a, b].every((name) => sounding(out[name], t)) || !parallels(...[a, b].map((name) => about(out[name], sounding(out[name], t)))).includes(t)) continue;
      const tried = [[a, b], [b, a]].flatMap(([name, other]) => { const i = out[name].indexOf(sounding(out[name], t)); return [i, i - 1].filter((j) => out[name][j]?.may).map((j) => way(name, j, other, t)); }).filter(Boolean);
      if (!tried.length) continue;
      const { name, i, midi } = tried.reduce((x, y) => (y.cost < x.cost ? y : x));
      out[name][i] = { ...out[name][i], midi };
    }
  }));
  return out;
}

/**
 * A line as a player of the time has it: a shake on the note before the last,
 * from the one over it; a mordent on what is held; a lean on the step above
 * before a note comes to rest.
 */
export function ornate(rand, line, scale, { much = 0.4 } = {}) {
  return line.flatMap((n, i) => {
    const next = line[i + 1], [up, down] = [moved(scale, n.midi, 1), moved(scale, n.midi, -1)];
    /** Quick notes, and then the note itself for what is left of it. */
    const after = (quick, long = 1 / 8) => [...quick.map((midi, k) => ({ ...n, at: n.at + k * long, long, midi })), { ...n, at: n.at + quick.length * long, long: n.long - quick.length * long }];
    const falls = next && Math.abs(next.midi - n.midi) <= 2 && next.midi !== n.midi;
    if (falls && i === line.length - 2 && n.long >= 1 && n.long <= 2) return after(Array.from({ length: n.long < 3 / 2 ? 7 : 11 }, (_, k) => (k % 2 ? n.midi : up)));
    if (!next || n.long < 1 || !rand.chance(much)) return [n];
    return n.long >= 3 / 2 || !falls ? after([n.midi, down]) : after([up], 1 / 4);
  });
}

/** What a subject is known by: its first bar, as degrees and beats. The last few go in threes, as a gigue does. */
const FACES = {
  leaps: "5:1 8:3/2 7:1/2 6:1/2 5:1/2", crosses: "1:1 5:1 3:3/2 2:1/2", knocks: "5:1/2 5:1/2 5:1/2 5:1/2 6:1/2 5:1/2 4:1/2 5:1/2", waits: "-:1/2 1:1/2 2:1/2 3:1/2 4:1/2 2:1/2 5:1", falls: "5:1 3:1/2 6:1 0#:1 1:1/2",
  sighs: "3:3/4 2:1/4 2:1 5:3/4 4:1/4 4:1", sinks: "8:1 7#:1 7:1 6#:1", calls: "1:1/2 3:1/2 5:1/2 8:1 7:1/2 8:1/2 5:1/2", turns: "-:1/2 1:1/4 0#:1/4 1:1/2 -2:1/2 -1:1/2 1:1/4 0#:1/4 1:1", dots: "5:3/4 4:1/4 5:3/4 1:1/4 8:3/2 7:1/2",
  climbs: "-:1/4 1:1/4 2:1/4 3:1/4 1:1/4 3:1/4 5:1/2 4:1/2 6:1/2 5:1", asks: "1:3/2 2:1/2 3:1 -1:1", drums: "1:1/2 1:1/4 1:1/4 5:1/2 5:1/4 5:1/4 8:1/2 7:1/2 5:1", stands: "1:2 5:3/2 6:1/2",
};
const GIGUES = ["5:2/3 3:1/3 1:2/3 5:1/3 8:1 7:2/3 6:1/3", "1:1/3 2:1/3 3:1/3 4:2/3 2:1/3 5:1 5:2/3 1:1/3", "5:1/3 6:1/3 5:1/3 5:1/3 3:1/3 1:1/3 8:2/3 7:1/3 8:2/3 5:1/3", "1:2/3 1:1/3 5:2/3 5:1/3 6:2/3 4:1/3 5:1", "-:2/3 5:1/3 8:2/3 5:1/3 6:1/3 5:1/3 4:1/3 3:1"];
const CELLS = rows("1/2 1/4 1/4 1/2 1/2 | 1/4 1/4 1/4 1/4 1/2 1/2 | 3/4 1/4 1/2 1/2 | 1/2 1/2 1/4 1/4 1/4 1/4 | 1 1/2 1/2 | 1/2 1/2 1/2 1/2");
const JIGS = rows("1/3 1/3 1/3 2/3 1/3 | 1/3 1/3 1/3 1/3 1/3 1/3 | 2/3 1/3 1/3 1/3 1/3");

/** Degrees and beats (`usual` where it says none) as `{ at, long, degree, sharp? }`: `5:3/2 -:1/2 7#`. */
export function spelt(text, usual = 1) {
  let end = 0;
  return text.split(" ").flatMap((word) => {
    const [, degree, sharp, n = usual, by = 1] = /^(-?\d+|-)(#?)(?::(\d+)(?:\/(\d+))?)?$/.exec(word), at = end, long = n / by;
    end += long;
    return degree === "-" ? [] : [{ at, long, degree: Number(degree), ...(sharp && { sharp: 1 }) }];
  });
}

/**
 * A subject of two bars: a face one would know anywhere, then a cell of its own
 * said twice, a step apart, or once and a close; it comes to rest on the third or the first.
 */
export function subject(rand, { threes = false, minor = true } = {}) {
  // (What sinks by half tones is for a minor key, and there alone is a seventh to be raised.)
  const face = spelt(threes ? rand.pick(GIGUES) : FACES[rand.pick(Object.keys(FACES).filter((name) => minor || name !== "sinks"))]).map(({ sharp, ...n }) => (sharp && minor ? { ...n, sharp } : n)), all = threes ? JIGS : CELLS;
  return best(120, () => {
    const cell = rand.pick(all), goes = cell.map(() => rand.pick(-1, -1, 1, 1, -2, 2)), again = rand.chance(0.6), other = again ? cell : rand.pick(all), out = [...face];
    let [at, degree] = [4, face.at(-1).degree + rand.pick(-1, 1, -2, 2)];
    const say = (rhythm, from, way) => { let d = from; rhythm.forEach((long, i) => { if (i) d += way[i]; out.push({ at, long, degree: d }); at += long; }); return d; };
    say(cell, degree, goes);
    say(other, degree + rand.pick(-1, -1, 1), again ? goes : other.map(() => rand.pick(-1, -1, 1)));
    return out;
  }, (s) => {
    const d = s.map((n) => n.degree), tail = d.slice(face.length - 1), goes = steps(tail), high = Math.max(...d);
    let x = -1.5 * Math.max(0, high - Math.min(...d) - 8) - 5 * goes.filter((v) => v === 0).length;
    x += [3, 1].includes(mod(d.at(-1) - 1, 7) + 1) ? 4 : -6;
    x += Math.abs(goes.at(-1)) === 1 ? 1.5 : -2;
    x -= 2 * (d.filter((v, i) => v === high && i >= face.length).length) + 1.5 * goes.filter((v, i) => Math.abs(v) === 2 && v === goes[i - 1]).length;
    x += Math.min(4, new Set(tail).size) + (Math.min(...tail) < Math.min(...d.slice(0, face.length)) ? -0.5 : 0.5);
    return x;
  });
}

/**
 * Where one of some `forms` goes best with the lines that are there: which it is, how
 * many beats `late` (of `lates`), how many `steps` off, and the `line` that `put` makes
 * of it, all before beat `beats`. `cost` is how much of a beat rubs.
 */
export function meeting(there, forms, { beats, lates, put, steps = [0, 7, -7, 4, -3, 3, -4, 2, -2, 5, -5] }) {
  const over = Math.max(...there.map(ends));
  const ways = forms.flatMap((form, which) => steps.map((by) => [by, put(form.map((n) => ({ ...n, degree: n.degree + by })))]).flatMap(([by, own]) => lates.map((late) => {
    const line = until(later(own, late), beats);
    return { which, late, steps: by, line, cost: friction(line, there) / Math.max(1, Math.min(over, ends(line)) - late) + late * 0.03 + (by % 7 ? 0.08 : 0) + 0.05 * which };
  })));
  return ways.reduce((a, b) => (b.cost < a.cost ? b : a));
}
/** Where a line goes best with itself in a key, begun again before it is over. */
export function heels(k, line, beats) {
  const put = (l) => l.map((n) => ({ ...n, midi: k.midi(n.degree, 4) }));
  return meeting([put(line)], [line], { beats: beats + 6, lates: [1, 2, 3, 4, 6].filter((late) => late < beats), put });
}

/** What a chord on a degree goes to gladly (0 the most), from a degree (row) to a degree. */
const GOES = [
  // i  ii iii iv  v  vi vii
  [2.0, 0.6, 1.0, 0.2, 0.2, 0.5, 0.9], // i
  [1.6, 2.0, 2.0, 1.2, 0.0, 1.4, 0.5], // ii
  [1.6, 1.2, 2.0, 0.5, 1.2, 0.0, 1.4], // iii
  [0.6, 0.5, 1.6, 2.0, 0.1, 1.4, 0.4], // iv
  [0.0, 2.0, 1.6, 1.8, 2.0, 0.5, 2.0], // v
  [1.0, 0.1, 1.0, 0.3, 0.6, 2.0, 1.0], // vi
  [0.1, 2.0, 0.2, 2.0, 1.0, 1.4, 2.0], // vii
];

/**
 * Chords under a line, one to so many beats: those that have its notes, and go
 * on from one another as chords do. Gives the root of each, as a degree.
 */
export function harmonise(line, { beats, each = 2, first = 1, last = [1], used = {} }) {
  const n = Math.ceil(beats / each);
  let ways = Array.from({ length: 7 }, (_, d) => ({ cost: d + 1 === first ? 0 : 4, roots: [] }));
  for (let i = 0; i < n; i++) {
    const [from, to] = [i * each, (i + 1) * each];
    const own = line.filter((x) => x.at < to - 1e-6 && x.at + x.long > from + 1e-6);
    const fits = Array.from({ length: 7 }, (_, d) => own.reduce((s, x) => {
      const long = Math.min(to, x.at + x.long) - Math.max(from, x.at);
      const is = mod(x.degree - 1 - d, 7);
      return s + long * (onBeat(x.at) ? 1 : 0.6) * (is === 0 || is === 2 || is === 4 ? 0 : is === 6 ? 1.6 : 2.4);
    }, 0) + (used[d + 1] ?? 0) + (d === 6 ? 0.5 : 0) + (d === 2 ? 0.3 : 0) + (i === n - 1 && !last.includes(d + 1) ? 6 : 0));
    ways = Array.from({ length: 7 }, (_, d) => {
      let kept = null;
      ways.forEach((w, was) => {
        const go = i ? GOES[was][d] * (was === d && each < 2 ? 0.15 : 1) : was === d ? 0 : 50;
        const cost = w.cost + go + fits[d];
        if (!kept || cost < kept.cost) kept = { cost, roots: [...w.roots, d + 1] };
      });
      return kept;
    });
  }
  return ways.reduce((a, b) => (a.cost <= b.cost ? a : b)).roots;
}

/** A line of degrees as a phrase, which can be cut and turned; and a phrase as such a line. */
export const phrased = (line, beats) => new Phrase(line.map(({ at, long, degree, sharp }) => ({ at: q(spell(at)), dur: q(spell(long)), degree, vel: 0.75, ...(sharp && { semis: 1 }) })), beats);
export const lined = (phrase) => phrase.events.map((e) => ({ at: Number(e.at), long: Number(e.dur), degree: e.degree, ...(e.semis && { sharp: e.semis }) }));

const LETTERS = { [-1]: "b", 0: "", 1: "#" };
const spell = (x) => { for (const d of [1, 2, 3, 4, 6, 8, 12, 16]) if (Math.abs(x * d - Math.round(x * d)) < 1e-6) return d === 1 ? `${Math.round(x)}` : `${Math.round(x * d)}/${d}`; return String(x); };

/** A pitch as a degree over `home`, the pitch of the key's first. (Not in the key: the step under it raised, as a leading note is.) */
export function stepped(midi, scale, home) {
  const up = midi - home, oct = Math.floor(up / 12), is = up - 12 * oct;
  let [k, sharp] = [scale.indexOf(is), 0];
  if (k < 0) { k = scale.indexOf(is - 1); sharp = 1; }
  if (k < 0) { k = scale.indexOf(is + 1); sharp = -1; }
  return { degree: 7 * oct + k + 1, sharp };
}
/** A line as notation, from the pitch of the key's first degree up: `5:1 6:1/2 ...`, bars where they fall. */
export function written(line, { tonic, scale }, octave, { meter = 4, beats = 0 } = {}) {
  const home = 12 * (octave + 1) + tonic;
  const out = [];
  let at = 0;
  const rest = (to) => { while (to - at > 1e-6) { const n = Math.min(to - at, meter - (at % meter)); bar(); out.push(`-:${spell(n)}`); at += n; } };
  const bar = () => { if (at > 1e-6 && at % meter < 1e-6 && out.at(-1) !== "|") out.push("|"); };
  for (const n of line) {
    rest(n.at);
    bar();
    const { degree, sharp = 0 } = n.midi === undefined ? n : stepped(n.midi, scale, home);
    out.push(`${degree}${LETTERS[sharp]}:${spell(n.long)}`);
    at = n.at + n.long;
  }
  if (beats) rest(beats);
  return out.join(" ");
}

const NUMERALS = ["i", "ii", "III", "iv", "v", "VI", "VII"];
/** Roots, one to `each` beats, as chords in bars of `meter`. */
export function numbered(roots, { each = 4, meter = 4 } = {}) {
  const many = Math.max(1, meter / each), bars = (roots.length * each) / meter;
  return inBars(meter).chords(Array.from({ length: bars }, (_, b) => Array.from({ length: many }, (_, i) => NUMERALS[roots[Math.floor((b * meter) / each) + i] - 1]).join(" ")).join(" | "));
}
/** Chords under a phrase, found from its notes: one to `each` beats, in bars of `meter`. `taste` is how each root is liked (less is more). */
export function under(line, { each = 4, meter = 4, last = [1, 6, 4], taste = {} } = {}) {
  const sung = line.events.filter((e) => e.degree !== undefined).map((e) => ({ at: Number(e.at), long: Number(e.dur), degree: e.degree }));
  return numbered(harmonise(sung, { beats: Number(line.len), each, last, used: taste }), { each, meter });
}
/** A line's companion under it: a third, fourth or sixth off, whichever is of the chord. */
export const beneath = (line, way, off = [-2, -3, -4, -5]) => line.map((e) => {
  const chord = chordAt(way, e.at);
  return { ...e, degree: e.degree + (off.find((d) => chord.some((c) => (c - e.degree - d) % 7 === 0)) ?? off[0]) };
});

// ---- Voices together ----

/** Everything about a key that writing in it needs. (The fifth's chord is as the key has it: `led` raises its third.) */
export function around(key) {
  const own = readKey(key);
  const midi = (degree, octave) => 12 * (octave + 1) + own.tonic + own.scale[mod(degree - 1, 7)] + 12 * Math.floor((degree - 1) / 7);
  return { ...own, key, minor: own.scale[2] === 3, all: pitches(own), midi, chord: (root) => [0, 2, 4].map((n) => midi(root + n, 0) % 12) };
}

/**
 * Whatever leads home in a minor key is raised: a seventh in the chord of the fifth, unless it passes
 * down through it, and one that steps up to the first, unless the chord needs it as it is; and the
 * sixth before it, or the step would be too wide to sing.
 */
function led(line, k, root) {
  if (!k.minor) return line;
  const is = (n) => mod(n.midi - k.tonic, 12), goes = (i) => line[i + 1]?.midi - line[i].midi;
  const up = line.map((n, i) => is(n) === 10 && (root(n.at) === 5 ? onBeat(n.at) || goes(i) !== -2 : goes(i) === 2 && ![3, 7].includes(root(n.at))));
  return line.map((n, i) => (up[i] || (is(n) === 8 && up[i + 1] && goes(i) === 2) ? { ...n, midi: n.midi + 1 } : n));
}

/** What is at rest over a root: its chord, and that of the fifth with the note that leads home. */
export const atRest = (k, root) => (k.minor && root === 5 ? k.chord(5).map((p) => (p === (k.tonic + 10) % 12 ? (k.tonic + 11) % 12 : p)) : k.chord(root));

/** What of a line lies before a beat. */
export const until = (line, beats) => line.filter((n) => n.at < beats - 1e-6).map((n) => ({ ...n, long: Math.min(n.long, beats - n.at) }));
/** Where a line ends. */
export const ends = (line) => line.at(-1).at + line.at(-1).long;
/** A line so many beats later. */
export const later = (line, beats) => line.map((n) => ({ ...n, at: n.at + beats }));

const BY_TWO = rows("1/2 1/2 | 1/2 1/2 | 1/2 1/4 1/4 | 1/4 1/4 1/2"), BY_THREE = rows("2/3 1/3 | 2/3 1/3 | 1/3 1/3 1/3");
/** A rhythm for whoever is free: he moves where the others hold. */
export function free(rand, beats, others, { busy = 0.5, from = 0, threes = false } = {}) {
  const out = [];
  for (let at = from; at < beats - 1e-6;) {
    const moving = others.some((o) => o.filter((n) => n.at >= at - 1e-6 && n.at < at + 1 - 1e-6).length > 1);
    let said = [1];
    if (rand.chance(moving ? busy * 0.45 : busy + 0.25)) said = rand.pick(threes ? BY_THREE : BY_TWO);
    else if (beats - at >= 2 && rand.chance(0.35)) said = threes ? [2] : rand.pick([2], [3 / 2, 1 / 2]);
    for (const long of said) { out.push({ at, long }); at += long; }
  }
  return until(out, beats);
}

/**
 * Voices that are written together: `seats` are `{ name: { range: [low, high], octave } }`
 * from the top down, the last of them the floor. It remembers where each was
 * left (`last`), so that what comes next goes on from there.
 */
export function loom(rand, seats, meter = 4) {
  const names = Object.keys(seats), floor = names.at(-1), last = Object.fromEntries(names.map((n) => [n, Math.round((seats[n].range[0] + seats[n].range[1]) / 2)]));
  /** What a voice is written by: where it is, and which of the `lines` there are is over it or under it. */
  const place = (name, k, chord, lines) => {
    const [low, high] = seats[name].range, at = names.indexOf(name), those = (side) => names.filter((n, i) => lines[n] && side(i)).map((n) => lines[n]);
    return { scale: k.all, chord, from: last[name], low, high, higher: those((i) => i < at), lower: those((i) => i > at) };
  };
  /** Which root a beat has, of roots that last `each` beats, and what is in its chord. */
  const over = (k, roots, each) => { const root = (at) => roots[Math.min(roots.length - 1, Math.floor(at / each + 1e-6))]; return { root, chord: (at) => k.chord(root(at)) }; };
  return {
    last,
    /** Degrees as pitches where a voice has them: most of them in its range, the first near to where it was. */
    put: (name, k, line) => {
      const [low, high] = seats[name].range;
      return best(6, (i) => line.map((n) => ({ ...n, midi: k.midi(n.degree, i) + (n.sharp ?? 0) })),
        (l) => -l.reduce((s, n) => s + 10 * Math.max(0, low - n.midi, n.midi - high), 0) - Math.abs(l[0].midi - last[name]) / 4 - Math.abs(l[0].midi - (low + high) / 2) / 20);
    },
    /**
     * What is `given`, and a `cell` on chord after chord (a root lasts `span` beats) in
     * one voice, and in each after it half as late again behind the one before; every
     * fourth time the `other` cell, if there is one.
     */
    spun(k, cell, roots, { each, span = 2, voices, given = {}, other }) {
      const { chord } = over(k, roots, span), beats = span * roots.length, lines = { ...given };
      voices.forEach((name, i) => {
        const line = sequence(rand, cell, Object.values(lines), { ...place(name, k, chord, lines), times: beats / each, each, late: (i * each) / 2, other });
        lines[name] = until(line, beats).map((n) => ({ ...n, degree: k.scale.indexOf(mod(n.midi - k.tonic, 12)) + 1 }));
      });
      return lines;
    },
    /**
     * The lines that are `given`, and one for each who is `free` (or the rest of his,
     * if what is given ends before) in the rhythm that `rhythm(name, others, from)`
     * gives him: the floor first, then from the top down. Of what may be held over
     * into the next beat so much is as `held` says. At the end whatever is not given, and
     * all of those who are `loose`, is put right where it rubs.
     */
    weave(k, { roots, each = 1, given = {}, free = [], loose = [], rhythm, held = 0.4, width = 12 }) {
      const { root, chord } = over(k, roots, each), lines = { ...given }, was = { ...last };
      const seamed = (name) => [{ at: -1, long: 1, midi: was[name] }, ...lines[name]];
      for (const name of [floor, ...names].filter((n, i, all) => free.includes(n) && all.indexOf(n) === i)) {
        const own = lines[name] ?? [], others = names.filter((n) => lines[n] && n !== name).map((n) => lines[n]);
        // What stood in each as this begins: parallels are heard over a seam too.
        const heard = Object.fromEntries(names.filter((n) => lines[n]).map((n) => [n, seamed(n)]));
        const { from, ...where } = place(name, k, chord, heard);
        const line = against(rand, [...where.higher, ...where.lower], rhythm(name, others, Math.round(own.length && ends(own))), { ...where, from: own.at(-1)?.midi ?? from, width, holds: true });
        lines[name] = [...own, ...(name === floor ? line : suspended(rand, line, others, held))];
      }
      for (const name of names) if (lines[name]) lines[name] = led(lines[name], k, root);
      const scale = k.minor ? pitches({ tonic: k.tonic, scale: [...k.scale, 11] }) : k.all, rests = (at) => atRest(k, root(at));
      // (Twice: who comes later may have put right what the one before had to bear.)
      const own = [...names].reverse().filter((n) => free.includes(n) || loose.includes(n));
      for (const name of [...own, ...own]) {
        const [low, high] = seats[name].range, from = !loose.includes(name) && given[name]?.length ? ends(given[name]) : 0;
        lines[name] = mended(seamed(name), names.filter((n) => lines[n] && n !== name).map(seamed), { scale, rests, low, high, from }).slice(1);
      }
      for (const name of names) if (lines[name]) last[name] = lines[name].at(-1).midi;
      return lines;
    },
    /** Lines as notation, for the players of the same names. */
    said: (k, lines, beats) => Object.fromEntries(names.filter((n) => lines[n]).map((n) => [n, inBars(meter).notes(written(lines[n], k, seats[n].octave, { meter, beats })).means("speaks")])),
  };
}
