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
  rhythm.forEach(({ at, long }) => {
    const here = others.map((o) => sounding(o, at)).filter(Boolean);
    const strict = strong(at);
    const grown = [];
    for (const w of ways) {
      for (const p of pool) {
        const step = p - w.last, size = Math.abs(step);
        if (size > 12) continue;
        let cost = size === 0 ? 1.6 : size <= 2 ? 0 : size <= 4 ? 0.7 : size <= 7 ? 1.6 : 3 + (size - 7) * 0.5;
        // A leap is answered by a step the other way, and two leaps one way are a fall.
        if (Math.abs(w.moved) > 4 && !(Math.sign(step) === -Math.sign(w.moved) && size <= 4)) cost += 2.2;
        if (chord) { const is = chord(at).includes(mod(p, 12)); cost += is ? 0 : strict ? 4.5 : size <= 2 ? 0.5 : 3; }
        for (const o of higher) { const x = sounding(o, at); if (x && p > x.midi) cost += 5; }
        for (const o of lower) { const x = sounding(o, at); if (x && p < x.midi) cost += 5; }
        for (const o of here) {
          const gap = mod(p - o.midi, 12);
          const above = p >= o.midi;
          if (!RESTS.has(gap)) cost += strict ? 5 : size <= 2 ? 0.7 : 4;
          // (A fourth over the lowest is no rest, over an inner voice it is.)
          if (gap === 0) cost += p === o.midi ? 2.5 : 0.9;
          if (above === bass) cost += 3;
          if (Math.abs(p - o.midi) < 3 && p !== o.midi) cost += 1.5;
        }
        // No fifths or octaves in parallel; and rather apart than together.
        const past = w.notes.at(-1);
        if (past) for (const o of others) {
          const [a, b] = [sounding(o, past.at + past.long - 0.01), sounding(o, at)];
          if (!a || !b) continue;
          const [was, is] = [mod(w.last - a.midi, 12), mod(p - b.midi, 12)];
          const with_ = b.midi - a.midi;
          if (with_ && step && Math.sign(with_) === Math.sign(step)) { cost += PERFECT.has(is) ? (was === is ? 60 : 3.5) : 0.25; } else if (with_ && step) cost -= 0.4;
        }
        grown.push({ cost: w.cost + cost + rand() * 0.9, notes: [...w.notes, { at, long, midi: p }], last: p, moved: step });
      }
    }
    grown.sort((a, b) => a.cost - b.cost);
    // (The best few, but not all ending on one note.)
    const kept = [], ends = new Map();
    for (const g of grown) { const n = ends.get(g.last) ?? 0; if (n >= 3) continue; ends.set(g.last, n + 1); kept.push(g); if (kept.length >= width) break; }
    ways = kept.length ? kept : ways;
  });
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

/** Rhythms of half a bar for a subject's head and its tail, in quarter beats of a bar of four. */
const HEADS = [[1, 1], [3 / 2, 1 / 2], [1, 1 / 2, 1 / 2], [2], [1 / 2, 1 / 2, 1], [-1 / 2, 1 / 2, 1 / 2, 1 / 2]];
const TAILS = [[1 / 2, 1 / 2, 1 / 2, 1 / 2], [1 / 4, 1 / 4, 1 / 4, 1 / 4, 1 / 2, 1 / 2], [1 / 2, 1 / 4, 1 / 4, 1 / 2, 1 / 2], [3 / 4, 1 / 4, 1 / 2, 1 / 2], [1 / 4, 1 / 4, 1 / 4, 1 / 4, 1 / 4, 1 / 4, 1 / 4, 1 / 4]];

/**
 * A subject of two bars, as `{ at, long, degree }`: it sets out from home or the
 * fifth, says one thing one would know again (a leap, a held note, a rest), runs
 * on in quicker notes and comes to rest on the third or the first.
 */
export function subject(rand) {
  return best(160, () => {
    const beats = [...rand.pick(HEADS), ...rand.pick(rand.chance(0.6) ? HEADS : TAILS), ...rand.pick(TAILS), ...rand.pick([[1, 1], [1 / 2, 1 / 2, 1], [3 / 2, 1 / 2]])];
    const out = [];
    let [at, degree, leaps] = [0, rand.pick(1, 1, 5), 0];
    beats.forEach((long, i) => {
      if (long < 0) { at -= long; return; }
      if (out.length) {
        const leap = i < 5 && leaps < 2 && rand.chance(0.45);
        degree += leap ? rand.pick(-5, -4, -3, 2, 3, 4, 5) : rand.pick(-1, -1, -1, 1, 1);
        if (leap) leaps++;
      }
      out.push({ at, long, degree });
      at += long;
    });
    return out;
  }, (s) => {
    const d = s.map((n) => n.degree), [low, high] = [Math.min(...d), Math.max(...d)];
    const steps = d.slice(1).map((x, i) => x - d[i]);
    let x = -Math.abs(high - low - 6) * 1.2;
    x -= 6 * steps.filter((v) => v === 0).length;
    x += [3, 1].includes(mod(d.at(-1) - 1, 7) + 1) ? 3 : -6;
    x += Math.abs(steps.at(-1)) === 1 ? 1.5 : -2;
    // One thing to know it by: a leap of a fourth or more near its head, made good.
    const i = steps.slice(0, 4).findIndex((v) => Math.abs(v) >= 3);
    x += i >= 0 && Math.sign(steps[i + 1]) === -Math.sign(steps[i]) ? 3 : -3;
    x += new Set(s.map((n) => n.long)).size;
    // It turns: not a scale all one way.
    x -= Math.max(0, steps.reduce((run, v, k) => (k && Math.sign(v) === Math.sign(steps[k - 1]) ? run + 1 : run), 0) - 6);
    x -= 3 * (d.filter((v) => v === high).length - 1);
    return x;
  });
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
