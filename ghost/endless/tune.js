// A motif: a rhythm and a contour one can sing, written as a function whose inputs one hears. It knows both how it is written and what it
// gives, so that a tune can be judged before anybody runs it.
import { num, weighed, wrapped } from "./deal.js";
import { hers, motifOf } from "./his.js";

/** Lengths of so many beats together, `many` notes of them: the last is never the shortest, and no two bars are one even row. */
export function rhythm(rand, beats, lively) {
  const sizes = lively ? [[3, 1 / 2], [2, 1], [1.4, 3 / 2], [0.5, 2], [0.5, 1 / 4]] : [[1.4, 1 / 2], [2, 1], [1.6, 3 / 2], [1.4, 2], [0.5, 3]];
  for (let tries = 0; tries < 60; tries++) {
    const out = [];
    let left = beats;
    while (left > 1e-9) {
      const x = weighed(rand, sizes);
      if (x > left) { out.push(left); left = 0; break; }
      if (x === 1 / 4) { if (left < 1 / 2) continue; out.push(1 / 4, 1 / 4); left -= 1 / 2; continue; }
      out.push(x); left -= x;
      // (A long and a short belong together.)
      if (x === 3 / 2 && left >= 1 / 2 && rand.chance(0.8)) { out.push(1 / 2); left -= 1 / 2; }
    }
    const kinds = new Set(out).size, many = out.length;
    if (kinds > 1 && many >= Math.max(3, beats * 0.55) && many <= beats * (lively ? 1.9 : 1.3) && out.at(-1) >= 1 && out.at(-1) >= out[0] / 2) return out;
  }
  return beats >= 4 ? [3 / 2, 1 / 2, beats - 2] : [1, beats - 1];
}
/** A way through the steps of a key: by steps, with a leap or two that is gone back from, and a top it has once. */
export function contour(rand, many) {
  const from = rand.pick(5, 5, 3, 8, 1, 6), out = [from];
  let leap = 0;
  for (let i = 1; i < many; i++) {
    const at = out.at(-1), before = out.length > 1 ? at - out.at(-2) : 0;
    let by = leap ? -Math.sign(leap) * rand.pick(1, 1, 2) : weighed(rand, [[3, 1], [3, -1], [1.2, 2], [1.2, -2], [0.8, 3], [0.5, -3], [0.5, 4], [0.7, 0]]);
    if (!leap && before && rand.chance(0.35)) by = Math.sign(before) * Math.abs(by || 1);
    if (at + by > 11) by = -Math.abs(by); if (at + by < 1) by = Math.abs(by) || 1;
    leap = Math.abs(by) >= 3 ? by : 0;
    out.push(at + by);
  }
  return out;
}

/**
 * How well a line is sung, about 0 to 1, over chords on these roots, a bar each: steps and some leaps, a range one has, one top, a long note that is of the
 * chord, an end that is home.
 */
export function sung(notes, way, meter) {
  const all = notes.filter(([d]) => d !== null), d = all.map(([x]) => x), steps = d.slice(1).map((x, i) => x - d[i]);
  if (d.length < 4) return 0;
  const range = Math.max(...d) - Math.min(...d), top = Math.max(...d), tops = d.filter((x) => x === top).length, small = steps.filter((x) => Math.abs(x) <= 2 && x).length / steps.length, still = steps.filter((x) => !x).length / steps.length, far = steps.filter((x) => Math.abs(x) > 5).length;
  let at = 0, fits = 0, weight = 0;
  for (const [x, beats] of notes) { if (x !== null && (beats >= 1 || at % 1 === 0)) { const root = way[Math.floor(at / meter) % way.length], w = beats * (at % meter === 0 ? 2 : 1), off = (((x - root) % 7) + 7) % 7; weight += w; if ([0, 2, 4].includes(off)) fits += w; else if (off === 6 || off === 1) fits += 0.45 * w; } at += beats; }
  const last = ((d.at(-1) - 1) % 7 + 7) % 7;
  let y = 0.34 * (fits / (weight || 1)) + 0.2 * Math.max(0, 1 - Math.abs(small - 0.68) / 0.5) + 0.16 * (range >= 5 && range <= 10 ? 1 : Math.max(0, 1 - Math.abs(range - 7.5) / 7)) + 0.1 * (tops <= 2 ? 1 : 1 / tops) + 0.1 * (last === 0 ? 1 : last === 2 || last === 4 ? 0.7 : 0.2) + 0.1 * (1 - still);
  return y - 0.12 * far;
}

const NAMES = { end: ["end", "last", "home", "close"], by: ["by", "over", "lift"], from: ["from", "at", "start"], top: ["top", "high", "peak"] };

/** The kinds of motif there are. Each gives `{ inputs, notes(...inputs), rows(name) }` and which of its inputs says where it goes (`goes`) and which moves it (`moves`). */
const KINDS = {
  // A tune with its end left open.
  open(rand, bars, meter) {
    const lengths = Array.from({ length: bars }, (_, i) => rhythm(rand, meter, rand.chance(0.5))), flat = lengths.flat(), way = contour(rand, flat.length), end = rand.pick(NAMES.end), by = rand.pick(NAMES.by);
    return {
      inputs: [[end, way.at(-1)], [by, 0]], goes: 0, moves: 1,
      notes: (last, up = 0) => flat.map((b, i) => [(i === flat.length - 1 ? last : way[i]) + up, b]),
      rows: (name, self) => `const ${name} = ${self.head} =>\n${laidOut("  up([", lengths, way, end, `], ${by})`)}`,
      turned: () => { const i = rand.int(1, Math.max(1, flat.length - 3)), more = rand.pick(2, -2, 3, 1); way[i] = Math.min(12, Math.max(1, way[i] + more)); if (flat.length > 4 && rand.chance(0.5)) way[i - 1 || 1] = Math.min(12, Math.max(1, way[i - 1 || 1] + Math.sign(more))); },
    };
  },
  // The same turned over about its first note by one number.
  over(rand, bars, meter) {
    const lengths = Array.from({ length: bars }, () => rhythm(rand, meter, rand.chance(0.5))), flat = lengths.flat(), way = contour(rand, flat.length), axis = way[0], end = rand.pick(NAMES.end), turn = rand.pick("turn", "side", "mirror");
    return {
      inputs: [[end, way.at(-1)], [turn, 1]], goes: 0, moves: null, turns: 1,
      notes: (last, side = 1) => flat.map((b, i) => [axis + ((i === flat.length - 1 ? last : way[i]) - axis) * side, b]),
      rows: (name, self) => `const ${name} = ${self.head} =>\n${laidOut("  [", lengths, way, end, "]")}\n    .map(([n, b]) => [${axis} + (n - ${axis}) * ${turn}, b])`,
      turned: () => { const i = rand.int(1, Math.max(1, flat.length - 2)); way[i] = Math.min(12, Math.max(1, way[i] + rand.pick(2, -2, 3))); },
    };
  },
  // A tune that can lose its first notes.
  gaps(rand, bars, meter) {
    const lengths = Array.from({ length: bars }, () => rhythm(rand, meter, true)), flat = lengths.flat(), way = contour(rand, flat.length), end = rand.pick(NAMES.end), gap = rand.pick("gap", "lost", "holes");
    return {
      inputs: [[end, way.at(-1)], [gap, 0]], goes: 0, moves: null, gaps: 1,
      notes: (last, lost = 0) => flat.map((b, i) => [i < lost ? null : i === flat.length - 1 ? last : way[i], b]),
      rows: (name, self) => `const ${name} = ${self.head} =>\n${laidOut("  [", lengths, way, end, "]")}\n    .map((x, i) => i < ${gap} ? [rest, x[1]] : x)`,
      turned: () => { const i = rand.int(1, Math.max(1, flat.length - 2)); way[i] = Math.min(12, Math.max(1, way[i] + rand.pick(2, -2, 3))); },
    };
  },
  // A figure of even notes from any step, as wide as one likes.
  figure(rand, bars, meter) {
    const many = 2 * meter * bars, beat = 1 / 2, from = rand.pick(NAMES.from), wide = rand.pick("wide", "reach", "stretch"), cell = [0];
    while (cell.length < many) { const last = cell.at(-1); let x = last + rand.pick(1, -1, 2, -2, 2, 3, -3); if (Math.abs(x) > 4 || (cell.length % 4 === 0 && rand.chance(0.6))) x = rand.pick(0, cell[cell.length - 4] ?? 0); cell.push(x); }
    return {
      inputs: [[from, 5], [wide, 1]], goes: 0, moves: 0, widens: 1, even: true,
      notes: (at, much = 1) => cell.map((x) => [at + x * much, beat]),
      rows: (name, self) => `const ${name} = ${self.head} =>\n${wrapped("  [", cell.map(String), "]", 3)}\n    .map(n => [${from} + n * ${wide}, 1/2])`,
      turned: () => { const i = rand.int(1, cell.length - 1); cell[i] += rand.pick(2, -2, 1); },
    };
  },
  // Notes that are counted out: a fold of three in a bar of four goes round against it.
  folds(rand, bars, meter) {
    const many = 2 * meter * bars, top = rand.pick(NAMES.top), fold = rand.pick("fold", "every", "count"), step = rand.pick(1, 2, 2), down = rand.chance(0.6), usual = rand.pick(3, 5, 4, 3);
    return {
      inputs: [[top, 8], [fold, usual]], goes: 0, moves: 0, folds: 1, even: true,
      notes: (at, n = usual) => Array.from({ length: many }, (_, i) => [at + (down ? -1 : 1) * (i % n) * step, 1 / 2]),
      rows: (name, self) => `const ${name} = ${self.head} =>\n  Array.from({ length: ${many} }, (_, i) =>\n    [${top} ${down ? "-" : "+"} i % ${fold}${step > 1 ? ` * ${step}` : ""}, 1/2])`,
      turned: null,
    };
  },
};
/** Notes in rows, a bar a row, or two where they are short. */
export function laidOut(head, lengths, way, end, tail) {
  const all = [];
  let k = 0;
  const last = way.length - 1;
  for (const bar of lengths) all.push(bar.map((b) => { const t = `[${k === last ? end : way[k]}, ${num(b)}]`; k++; return t; }));
  return all.map((bar, i) => wrapped(i ? " ".repeat(head.length) : head, bar, i === all.length - 1 ? tail : ",")).join("\n");
}

/**
 * A motif that is sung well enough over these chords, a bar each, and the calls that make `over` bars of it: `{ kind, name, inputs, notes, rows, calls }`. `kinds` are names of those above, or a genre's own: functions
 * `(rand, bars, meter)` that give `{ inputs: [[name, usual], ...], notes(...inputs), rows(name, self) }` (`self.head` is their inputs as they are written); the first input is where it goes. It is one of `lengths` bars long.
 */
export function motif(rand, { name, way, meter, kinds, lengths = [1, 2, 2], over = 4 }) {
  // (Of a song that somebody has brought it is its own tune, as long as there is one.)
  const his = hers() && motifOf(hers(), rand, { name, meter });
  if (his) return his;
  let best = null;
  for (let tries = 0; tries < 26; tries++) {
    const kind = rand.pick(kinds), bars = kind === "folds" ? 1 : rand.pick(lengths), own = (KINDS[kind] ?? kind)(rand, bars, meter), calls = [];
    own.head = `(${own.inputs.map(([n, usual]) => `${n} = ${usual}`).join(", ")})`;
    // What it is asked: each time for a step of the chord that is there, near where the tune is, the last time for home.
    let near = own.inputs[0][1];
    const many = over / bars, used = [];
    for (let i = 0; i < many; i++) {
      const root = way[((i + 1) * bars - 1) % way.length], home = i === many - 1, all = home ? [1, 8, 5, 3, 10] : [root, root + 2, root + 4, root + 7, root + 9, root - 3, root - 5];
      const fits = all.filter((x) => x >= (own.even ? 3 : 1) && x <= 11 && !(used.at(-1) === x && many > 1)).sort((a, b) => Math.abs(a - near) - Math.abs(b - near));
      near = rand.pick(fits.slice(0, home ? 2 : 3)) ?? 5;
      used.push(near); calls.push([near]);
    }
    const line = calls.flatMap((args) => own.notes(...args)), y = sung(line, way, meter) + 0.06 * rand();
    if (!best || y > best.y) best = { ...own, kind, name, bars, calls, y };
    if (best.y > 0.84 && tries > 5) break;
  }
  return best;
}
