// Lines that go together, by the rules those who wrote them went by. A line is
// a list of `{ at, long, midi }` in beats; each is looked for note by note
// against all that is there already, keeping the few best ways so far.

import { best } from "./compose.js";
import { inBars } from "./phrase.js";

const mod = (x, n) => ((x % n) + n) % n;
/** Semitones that sound together at rest: thirds, fifths, sixths, octaves. */
const RESTS = new Set([0, 3, 4, 7, 8, 9]);
const PERFECT = new Set([0, 7]);

/** What sounds of a line at a beat. */
export const sounding = (line, at) => line.find((n) => n.at <= at + 1e-6 && at < n.at + n.long - 1e-6);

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
 * A line in a rhythm against others. `rhythm` is `[{ at, long, free? }]`, `scale` the
 * pitches it may take (sorted), `chord(at)` the pitch classes that are at rest
 * there, `from` where it comes from, and `before` what the others stood on then;
 * `higher` and `lower` are those it should not cross. `strong(at)` says where it has to be at rest.
 */
export function against(rand, others, rhythm, { scale, chord = null, from, low, high, strong = (at) => at % 1 === 0, width = 18, bass = false, before = null, higher = [], lower = [] }) {
  const pool = scale.filter((p) => p >= low && p <= high);
  // What stood in each line as this begins: parallels are heard over a seam too.
  if (before) others = others.map((o, i) => (before[i] ? [{ at: -1, long: 1, midi: before[i] }, ...o] : o));
  let ways = [{ cost: 0, notes: before ? [{ at: -1, long: 1, midi: from }] : [], last: from, moved: 0 }];
  let end = before ? 0 : null;
  for (const { at, long } of rhythm) {
    // (What the others do here is the same for every way there is.)
    const here = others.map((o) => sounding(o, at)).filter(Boolean), strict = strong(at), is = chord?.(at);
    const [roofs, floors] = [higher, lower].map((all) => all.map((o) => sounding(o, at)).filter(Boolean));
    const moves = end === null ? [] : others.map((o) => [sounding(o, end - 0.01), sounding(o, at)]).filter(([a, b]) => a && b);
    const costs = pool.map((p) => {
      let cost = is && !is.includes(mod(p, 12)) ? (strict ? 4.5 : 0) : 0;
      for (const x of roofs) if (p > x.midi) cost += 5;
      for (const x of floors) if (p < x.midi) cost += 5;
      for (const o of here) {
        const gap = mod(p - o.midi, 12);
        if (!RESTS.has(gap)) cost += strict ? 5 : 0;
        // (A fourth over the lowest is no rest, over an inner voice it is.)
        if (gap === 0) cost += p === o.midi ? 2.5 : 0.9;
        if ((p >= o.midi) === bass) cost += 3;
        if (Math.abs(p - o.midi) < 3 && p !== o.midi) cost += 1.5;
      }
      // What is passed through lightly by step, and not leapt to.
      const free = strict ? 0 : (is && !is.includes(mod(p, 12)) ? 1 : 0), rubs = strict ? 0 : here.filter((o) => !RESTS.has(mod(p - o.midi, 12))).length;
      return { cost, by: free * 0.5 + rubs * 0.7, leapt: free * 3 + rubs * 4 };
    });
    const grown = [];
    for (const w of ways) pool.forEach((p, i) => {
      const step = p - w.last, size = Math.abs(step);
      if (size > 12) return;
      let cost = costs[i].cost + (size <= 2 ? costs[i].by : costs[i].leapt) + (size === 0 ? 1.6 : size <= 2 ? 0 : size <= 4 ? 0.7 : size <= 7 ? 1.6 : 3 + (size - 7) * 0.5);
      // A leap is answered by a step the other way, and two leaps one way are a fall.
      if (Math.abs(w.moved) > 4 && !(Math.sign(step) === -Math.sign(w.moved) && size <= 4)) cost += 2.2;
      // No fifths or octaves in parallel; and rather apart than together.
      if (step && w.notes.length) for (const [a, b] of moves) {
        const with_ = b.midi - a.midi, now = mod(p - b.midi, 12);
        if (!with_) continue;
        if (Math.sign(with_) === Math.sign(step)) cost += PERFECT.has(now) ? (mod(w.last - a.midi, 12) === now ? 60 : 3.5) : 0.25; else cost -= 0.4;
      }
      grown.push({ cost: w.cost + cost + rand() * 0.9, notes: w, at, long, last: p, moved: step });
    });
    grown.sort((a, b) => a.cost - b.cost);
    // (The best few, but not all ending on one note.)
    const kept = [], ends = new Map();
    for (const g of grown) { const n = ends.get(g.last) ?? 0; if (n >= 3) continue; ends.set(g.last, n + 1); kept.push(g); if (kept.length >= width) break; }
    if (kept.length) ways = kept.map((g) => ({ ...g, notes: [...g.notes.notes, { at, long, midi: g.last }] }));
    end = at + long;
  }
  return ways[0].notes.filter((n) => n.at >= 0);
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
      if (m && !RESTS.has(mod(n.midi - m.midi, 12))) x += (at % 1 === 0 ? 1 : 0.4) * Math.min(1, n.long + 0.25);
    }
  }
  return x;
}

/**
 * A few notes said again on chord after chord, each time by steps to where they
 * fit: `cell` is `{ at, long, step }`, steps of the scale from its first note;
 * it is said every `each` beats, `times` over, beginning `late`. It likes to go
 * on as it went, a step at a time: that is what makes it a sequence.
 */
export function sequence(rand, cell, others, { times, each, scale, chord, from, low, high, late = 0, bass = false }) {
  const near = scale.reduce((a, p, i) => (Math.abs(p - from) < Math.abs(scale[a] - from) ? i : a), 0);
  let ways = [{ cost: 0, line: [], at: near, went: null, last: from }];
  for (let k = 0; k < times; k++) {
    const grown = [];
    for (const w of ways) for (let to = -5; to <= 5; to++) {
      const base = w.at + to, said = cell.map((n) => ({ at: late + k * each + n.at, long: n.long, midi: scale[base + n.step] }));
      if (said.some((n) => n.midi === undefined || n.midi < low || n.midi > high)) continue;
      let cost = 0.5 * Math.abs(to) + (w.went !== null && to !== w.went ? 1.4 : 0) + (to === 0 && k ? 1.5 : 0) + Math.max(0, Math.abs(said[0].midi - w.last) - 4) * 0.35;
      for (const n of said) {
        const strict = n.at % 1 === 0;
        if (!chord(n.at).includes(mod(n.midi, 12))) cost += (strict ? 2.2 : 0.4) * Math.min(1.5, n.long + 0.3);
        for (const o of others) { const x = sounding(o, n.at); if (x) cost += (RESTS.has(mod(n.midi - x.midi, 12)) ? 0 : strict ? 2.5 : 0.5) + ((n.midi >= x.midi) === bass ? 2 : 0); }
      }
      const tail = [...w.line.slice(-2), ...said];
      for (const o of others) cost += 9 * parallels(tail, o).length;
      grown.push({ cost: w.cost + cost + rand() * 0.4, line: [...w.line, ...said], at: base, went: k ? to : null, last: said.at(-1).midi });
    }
    if (grown.length) ways = grown.sort((a, b) => a.cost - b.cost).slice(0, 14);
  }
  return ways[0].line;
}

/**
 * What a line holds over from a beat into the next and then lets down by step: a
 * seventh to a sixth, a fourth to a third, a ninth to an octave. Only where it
 * truly rubs against somebody lower, and comes to rest.
 */
export function suspended(rand, line, others, much = 0.5) {
  const out = line.map((n) => ({ ...n }));
  for (let i = 0; i + 1 < out.length; i++) {
    const [a, b] = [out[i], out[i + 1]], falls = a.midi - b.midi;
    if (falls < 1 || falls > 2 || b.at % 1 !== 0 || b.long < 1 || a.long < 1 / 2 || Math.abs(a.at + a.long - b.at) > 1e-6 || !rand.chance(much)) continue;
    const under = others.map((o) => sounding(o, b.at)).filter((x) => x && x.midi < a.midi), late = b.long >= 2 ? 1 : 1 / 2;
    const rubs = under.some((x) => [1, 2, 5, 10, 11].includes(mod(a.midi - x.midi, 12))), rests = others.every((o) => { const x = sounding(o, b.at + late); return !x || (RESTS.has(mod(b.midi - x.midi, 12)) && x.midi !== b.midi); });
    if (!rubs || !rests) continue;
    a.long += late; b.at += late; b.long -= late;
  }
  return out;
}

/**
 * A line as a player of the time has it: a shake on the note before the last,
 * from the one over it; a mordent on what is held; a lean on the step above
 * before a note comes to rest. `quick` is how long one note of a shake is, in beats.
 */
export function ornate(rand, line, scale, { much = 0.4, quick = 1 / 8 } = {}) {
  return line.flatMap((n, i) => {
    const next = line[i + 1], up = moved(scale, n.midi, 1), down = moved(scale, n.midi, -1), put = (parts) => { let at = n.at; return parts.map(([midi, long]) => { const one = { ...n, at, long, midi }; at += long; return one; }); };
    const last = i >= line.length - 2, falls = next && Math.abs(next.midi - n.midi) <= 2 && next.midi !== n.midi;
    if (next && last && falls && n.long >= 1 && n.long <= 2) { const many = Math.round(Math.min(n.long, 1.5) / quick / 2) * 2, left = n.long - many * quick; return put([...Array.from({ length: many }, (_, k) => [k % 2 ? n.midi : up, quick]), ...(left > 1e-6 ? [[n.midi, left]] : [])]); }
    if (!next || n.long < 1 || !rand.chance(much)) return [n];
    if (n.long >= 3 / 2 || !falls) return put([[n.midi, quick], [down, quick], [n.midi, n.long - 2 * quick]]);
    return put([[up, quick * 2], [n.midi, n.long - quick * 2]]);
  });
}

/** What a subject is known by: its first bar, as degrees and beats. The last few go in threes, as a gigue does. */
const FACES = {
  leaps: "5:1 8:3/2 7:1/2 6:1/2 5:1/2", crosses: "1:1 5:1 3:3/2 2:1/2", knocks: "5:1/2 5:1/2 5:1/2 5:1/2 6:1/2 5:1/2 4:1/2 5:1/2", waits: "-:1/2 1:1/2 2:1/2 3:1/2 4:1/2 2:1/2 5:1", falls: "5:1 3:1/2 6:1 0#:1 1:1/2",
  sighs: "3:3/4 2:1/4 2:1 5:3/4 4:1/4 4:1", sinks: "8:1 7#:1 7:1 6#:1", calls: "1:1/2 3:1/2 5:1/2 8:1 7:1/2 8:1/2 5:1/2", turns: "-:1/2 1:1/4 0#:1/4 1:1/2 -2:1/2 -1:1/2 1:1/4 0#:1/4 1:1", dots: "5:3/4 4:1/4 5:3/4 1:1/4 8:3/2 7:1/2",
  climbs: "-:1/4 1:1/4 2:1/4 3:1/4 1:1/4 3:1/4 5:1/2 4:1/2 6:1/2 5:1", asks: "1:3/2 2:1/2 3:1 -1:1", drums: "1:1/2 1:1/4 1:1/4 5:1/2 5:1/4 5:1/4 8:1/2 7:1/2 5:1", stands: "1:2 5:3/2 6:1/2",
};
const GIGUES = ["5:2/3 3:1/3 1:2/3 5:1/3 8:1 7:2/3 6:1/3", "1:1/3 2:1/3 3:1/3 4:2/3 2:1/3 5:1 5:2/3 1:1/3", "5:1/3 6:1/3 5:1/3 5:1/3 3:1/3 1:1/3 8:2/3 7:1/3 8:2/3 5:1/3", "1:2/3 1:1/3 5:2/3 5:1/3 6:2/3 4:1/3 5:1", "-:2/3 5:1/3 8:2/3 5:1/3 6:1/3 5:1/3 4:1/3 3:1"];
const CELLS = [[1 / 2, 1 / 4, 1 / 4, 1 / 2, 1 / 2], [1 / 4, 1 / 4, 1 / 4, 1 / 4, 1 / 2, 1 / 2], [3 / 4, 1 / 4, 1 / 2, 1 / 2], [1 / 2, 1 / 2, 1 / 4, 1 / 4, 1 / 4, 1 / 4], [1, 1 / 2, 1 / 2], [1 / 2, 1 / 2, 1 / 2, 1 / 2]];
const JIGS = [[1 / 3, 1 / 3, 1 / 3, 2 / 3, 1 / 3], [1 / 3, 1 / 3, 1 / 3, 1 / 3, 1 / 3, 1 / 3], [2 / 3, 1 / 3, 1 / 3, 1 / 3, 1 / 3]];

/** Degrees and beats as `{ at, long, degree, sharp? }`. */
export function spelt(text) {
  let at = 0;
  return text.split(" ").flatMap((word) => {
    const [, d, sharp, n, by = 1] = /^(-?\d+|-)(#?):(\d+)(?:\/(\d+))?$/.exec(word), long = n / by, one = { at, long, degree: Number(d), ...(sharp && { sharp: 1 }) };
    at += long;
    return d === "-" ? [] : [one];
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
    const d = s.map((n) => n.degree), tail = d.slice(face.length - 1), steps = tail.slice(1).map((x, i) => x - tail[i]), high = Math.max(...d);
    let x = -1.5 * Math.max(0, high - Math.min(...d) - 8) - 5 * steps.filter((v) => v === 0).length;
    x += [3, 1].includes(mod(d.at(-1) - 1, 7) + 1) ? 4 : -6;
    x += Math.abs(steps.at(-1)) === 1 ? 1.5 : -2;
    x -= 2 * (d.filter((v, i) => v === high && i >= face.length).length) + 1.5 * steps.filter((v, i) => i && Math.abs(v) === 2 && Math.abs(steps[i - 1]) === 2 && v === steps[i - 1]).length;
    x += Math.min(4, new Set(tail).size) + (Math.min(...tail) < Math.min(...d.slice(0, face.length)) ? -0.5 : 0.5);
    return x;
  });
}

/** Where a line goes best with itself: how many beats after, how many steps off. `midi(line, steps)` puts it there. */
export function heels(line, beats, midi) {
  const all = [];
  for (const late of [1, 2, 3, 4, 6]) if (late < beats) for (const steps of [0, 7, -7, 4, -3, 3, -4, 2, -2, 5, -5]) {
    const second = midi(line, steps).map((n) => ({ ...n, at: n.at + late }));
    all.push({ late, steps, x: friction(second, [midi(line, 0)]) / (beats - late) + late * 0.03 + (steps % 7 ? 0.08 : 0) });
  }
  return all.reduce((a, b) => (b.x < a.x ? b : a));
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
      return s + long * (x.at % 1 ? 0.6 : 1) * (is === 0 || is === 2 || is === 4 ? 0 : is === 6 ? 1.6 : 2.4);
    }, 0) + (used[d + 1] ?? 0) + (d === 6 ? 0.5 : 0) + (d === 2 ? 0.3 : 0) + (i === n - 1 && !last.includes(d + 1) ? 6 : 0));
    ways = Array.from({ length: 7 }, (_, d) => {
      let kept = null;
      ways.forEach((w, was) => {
        const go = i ? GOES[was][d] * (was === d && each < 2 ? 0.4 : 1) : was === d ? 0 : 50;
        const cost = w.cost + go + fits[d];
        if (!kept || cost < kept.cost) kept = { cost, roots: [...w.roots, d + 1] };
      });
      return kept;
    });
  }
  return ways.reduce((a, b) => (a.cost <= b.cost ? a : b)).roots;
}

const LETTERS = { [-1]: "b", 0: "", 1: "#" };
const spell = (x) => { for (const d of [1, 2, 3, 4, 6, 8, 12, 16]) if (Math.abs(x * d - Math.round(x * d)) < 1e-6) return d === 1 ? `${Math.round(x)}` : `${Math.round(x * d)}/${d}`; return String(x); };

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
    let degree = n.degree, sharp = n.sharp ?? 0;
    if (n.midi !== undefined) {
      const up = n.midi - home, oct = Math.floor(up / 12), is = up - 12 * oct;
      // (Not in the key: the step under it raised, as a leading note is.)
      let k = scale.indexOf(is);
      sharp = 0;
      if (k < 0) { k = scale.indexOf(is - 1); sharp = 1; }
      if (k < 0) { k = scale.indexOf(is + 1); sharp = -1; }
      degree = 7 * oct + k + 1;
    }
    out.push(`${degree}${LETTERS[sharp]}:${spell(n.long)}${n.marks ?? ""}`);
    at = n.at + n.long;
  }
  if (beats) rest(beats);
  return out.join(" ");
}

const NUMERALS = ["i", "ii", "III", "iv", "v", "VI", "VII"];
/** Chords under a phrase, found from its notes: one to `each` beats, in bars of `meter`. `taste` is how each root is liked (less is more). */
export function under(line, { each = 4, meter = 4, last = [1, 6, 4], taste = {} } = {}) {
  const beats = Number(line.len);
  const roots = harmonise(line.events.filter((e) => e.degree !== undefined).map((e) => ({ at: Number(e.at), long: Number(e.dur), degree: e.degree })), { beats, each, last, used: taste });
  const bars = [];
  for (let b = 0; b < beats / meter; b++) bars.push(each >= meter ? NUMERALS[roots[Math.floor((b * meter) / each)] - 1] : Array.from({ length: meter / each }, (_, i) => NUMERALS[roots[(b * meter) / each + i] - 1]).join(" "));
  return inBars(meter).chords(bars.join(" | "));
}
/** A line's companion under it: a third, fourth or sixth off, whichever is of the chord. */
export const beneath = (line, way, steps = [-2, -3, -4, -5]) => {
  const ground = way.loop(line.len);
  return line.map((e) => {
    const chord = ground.events.find((c) => c.at <= e.at && e.at < c.at.plus(c.dur))?.chord ?? [1, 3, 5];
    return { ...e, degree: e.degree + (steps.find((d) => chord.some((c) => (c - e.degree - d) % 7 === 0)) ?? steps[0]) };
  });
};
