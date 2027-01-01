// Trap without end. Two lines one can hum carry it: a hook, whole after two bars, and an 808 that is a tune as well. Of neither a note is drawn by itself: the rhythms are
// written by hand, the way through the steps follows a shape, and who strikes follows who is struck: the kick stands where the 808 does. In every blow somebody shines.

import { pitch, readKey } from "../../music/song.js";
import { endless } from "./endless.js";
import { Held, grounded, raised, seated, unfit } from "./held.js";
import { dec, num, weighed, wrapped } from "./deal.js";
import { NAMED_HERE, PLAIN_HERE, THREADS } from "./trap-threads.js";
import { ANSWERS, pair } from "./trap-pairs.js";
import { sung } from "./tune.js";

// ---- Lines as functions ----

/** What a note of a function is: a step (`plus`), one that hangs on an input (`k`, and perhaps on another, `and`), or a rest; for `b` beats, and with `more` said of it. */
const value = ({ k, and, plus = 0 }, env) => (k ? env[k] : 0) + (and ? env[and] : 0) + plus;
const text = ({ rest, k, and, plus = 0, b, more }) => `[${rest ? "rest" : k ? `${k}${and ? ` + ${and}` : ""}${plus ? ` ${plus < 0 ? "-" : "+"} ${Math.abs(plus)}` : ""}` : plus}, ${num(b)}${more ? `, ${more}` : ""}]`;
/** A line as a function with inputs, as `Held` wants a motif. `turned(rand)` is another one of the same name, with one note of it elsewhere. */
function line(inputs, notes, name = "") {
  return {
    name, inputs, kept: notes,
    notes: (...args) => { const env = Object.fromEntries(inputs.map(([n, usual], i) => [n, args[i] ?? usual])); return notes.map((x) => [x.rest ? null : value(x, env), x.b]); },
    rows: (called) => `const ${called} = (${inputs.map(([n, usual]) => (usual === undefined ? n : `${n} = ${usual}`)).join(", ")}) =>\n${wrapped("  [", notes.map(text), "]")}`,
    turned(rand) {
      const heard = notes.flatMap((x, i) => (x.rest ? [] : [i])), inner = heard.slice(1, -1).filter((i) => !notes[i].and);
      if (!inner.length) return null;
      const at = rand.pick(inner), by = rand.pick(2, 2, -2, 3), to = (notes[at].plus ?? 0) + by;
      return line(inputs, notes.map((x, i) => (i === at ? { ...x, plus: x.k ? to : to < 1 || to > 12 ? to - 2 * by : to } : x)), this.name);
    },
  };
}

// ---- The hook ----

/** Bars by hand, in beats, a minus a rest. Each has a hole or a long note, and something a foot knows. */
const RHYTHMS = [
  [3/2, 1/2, 1, 1], [3/4, 3/4, 1/2, 1, 1], [1/2, 1/2, 1, 2], [1/2, 1/2, 1, 1/2, 1/2, 1], [3/2, 1/2, 2], [1/2, 1, 1/2, 1, 1],
  [-1/2, 1/2, 1/2, 1/2, 2], [1, 1, -2], [3/4, 3/4, 5/2], [2, 1, 1], [1/4, 1/4, 1/2, 1, 2], [3, 1], [2/3, 2/3, 2/3, 2], [-3/2, 1/2, 1, 1],
  [1/2, 1/2, -1/2, 1/2, 1/2, 1/2, 1], [1, 1/2, 1/2, 2], [3/2, 3/2, 1], [1/2, 1/2, 1/2, 5/2], [1, -1/2, 1/2, 1, -1], [3/4, 1/4, 1, 2],
  [1/2, 3/2, 1/2, 3/2], [1/4, 3/4, 1/4, 3/4, 2], [2, 1/2, 1/2, 1], [-1, 1/2, 1/2, 1, 1], [5/2, 1/2, 1], [1, 3/4, 3/4, 3/2],
  [1/2, 1/2, 1/2, 1/2, -1, 1], [3/4, 3/4, 3/4, 3/4, 1], [7/2, 1/2], [-1/2, 1, 1/2, 1, 1],
];
/** For those who wait more than they say; and for the way home. */
const RINGS = [[1, 1, -2], [2, 2], [3/2, 5/2], [1/2, 3/2, -2], [1, 3], [1/2, 1/2, -3], [3/2, 1/2, -2], [-1, 1, 2]], FALLS = [[3/2, 1/2, 2], [1, 1, 2], [1/2, 1/2, 3], [2, 1, 1], [3/4, 3/4, 5/2], [1/2, 1, 5/2]];
/** The ways through a bar, in steps from its first note; the last note is asked for. */
const SHAPES = [[0, 1, 0], [0, -1, -2], [0, 3, 1], [0, -2, 0], [0, 0, -1], [0, 1, 3], [0, -2], [0, 1, 1], [0, 2, 0, 2], [0, -3, -2], [0, 0, 0, 2], [0, -1, 1]];
const beforeTwo = (bar) => { let at = 0; for (let i = 0; i < bar.length; i++) { at += Math.abs(bar[i]); if (at === 2) return i + 1; if (at > 2) return 0; } return 0; }, HALVES = RHYTHMS.filter((bar) => beforeTwo(bar));
/** A rhythm: one of those, or the first half of one and the second of another. */
const rhythm = (rand) => { if (!rand.chance(0.35)) return rand.pick(RHYTHMS); const a = rand.pick(HALVES), b = rand.pick(HALVES), all = [...a.slice(0, beforeTwo(a)), ...b.slice(beforeTwo(b))]; return all.filter((x) => x > 0).length > 1 ? all : a; };
/** Notes for a bar's lengths: `step(i, last)` says what the i-th that sounds is. */
const notesOf = (bar, step) => { const many = bar.filter((x) => x > 0).length; let i = 0; return bar.map((b) => (b < 0 ? { rest: true, b: -b } : { ...step(i, i++ === many - 1), b })); };
/** A step of the chord on `root` near `near`. */
const near = (rand, root, from) => rand.pick([root - 5, root - 3, root, root + 2, root + 4, root + 7, root + 9].filter((x) => x >= 1 && x <= 11).sort((a, b) => Math.abs(a - from) - Math.abs(b - from)).slice(0, 3));
const HOME = [1, 3, 5, 8, 8, 10];

/** One hook: `{ motif, calls }`, four bars over these roots. `few`: who says as little as he can. */
function hook(rand, way, few) {
  const kind = few ? "ask" : weighed(rand, [[3, "ask"], [3, "fall"], [2, "shoot"], [2, "look"]]), bar = few ? rand.pick(RINGS) : rhythm(rand), base = rand.pick(5, 5, 8, 3, 8, 6), side = rand.pick(1, 1, -1), shape = rand.pick(SHAPES).map((x) => x * side), step = (i) => shape[i % shape.length], root = (i) => way[i % way.length];
  const plan = rand.pick([0, 1, 0, 2], [0, 1, 0, 2], [0, 0, 1, 2], [0, 0, 0, 2]), home = rand.pick(HOME);
  /** For each letter of the plan what it is asked, by the chord it first lands on; for the last, home. */
  const asked = (give) => { const by = {}; return plan.map((p, i) => (by[p] ??= give(i, p === 2))); };
  if (kind === "shoot") {
    const end = rand.pick(-2, -3, 2, 1, -1), m = line([["at", 8], ["hit", end]], notesOf(bar, (i, last) => (last && i ? { k: "at", and: "hit" } : { k: "at", plus: step(i) })));
    return { motif: m, calls: asked((i, last) => { const at = near(rand, root(i), 7); return { args: last ? [at, home - at] : [at] }; }) };
  }
  if (kind === "look") {
    const many = bar.filter((x) => x > 0).length;
    if (many > 3) { const open = Math.floor(many / 2), m = line([["far", near(rand, root(0), base)], ["end", near(rand, root(0), base)]], notesOf(bar, (i, last) => (last ? { k: "end" } : i === open ? { k: "far" } : { plus: Math.max(1, base + step(i)) }))); return { motif: m, calls: asked((i, last) => ({ args: [near(rand, root(i), base + 2), last ? home : near(rand, root(i), base)] })) }; }
  }
  const first = near(rand, root(0), base), m = line([["end", first]], notesOf(bar, (i, last) => (last && i ? { k: "end" } : { plus: Math.max(1, base + step(i)) })));
  if (kind === "fall") {
    const down = rand.pick([0, -1, -2], [0, -2, -3], [0, 1, -1]), fall = line([["from", 3]], notesOf(rand.pick(FALLS), (i) => ({ k: "from", plus: down[i] }))), to = (x) => { let y = x - down[2]; while (y > 11) y -= 7; while (y < 2) y += 7; return y; };
    return { motif: m, fall, calls: [{ args: [first] }, { m: fall, args: [to(near(rand, root(1), base))] }, { args: [near(rand, root(2), base + 2)] }, { m: fall, args: [to(home)] }] };
  }
  return { motif: m, calls: asked((i, last) => ({ args: [last ? home : i ? near(rand, root(i), base) : first] })) };
}
/** The one of many that is sung best over its chords: what it has in common with itself counts as well as where it lands. */
function sings(rand, way, few) {
  let best = null;
  for (let i = 0; i < 40; i++) {
    const h = hook(rand, way, few), all = h.calls.flatMap((c) => (c.m ?? h.motif).notes(...c.args)), own = all.filter(([d]) => d !== null).map(([d]) => d), many = new Set(own).size;
    if (own.length < 4 || Math.min(...own) < 1 || Math.max(...own) > 13) continue;
    const y = Math.min(1, sung(all, way, 4) + (many >= 3 && many <= 6 ? 0.12 : -0.1) + 0.05 * rand());
    if (!best || y > best.y) best = { ...h, y };
  }
  return best;
}

// ---- The 808 ----

/** Its ways through a bar: what it does from a root, where it is struck (sixteenths), and how far it may go. Who leaves slides; who is arrived at is not struck. */
const WAYS_OF_808 = [
  [3, "step", [{ b: 5/2, more: "hard" }, { b: 1, more: "hard, slide" }, { b: 1/2, far: true }], [0, 10]],
  [3, "three", [{ b: 3/2, more: "hard" }, { b: 3/2, more: "hard" }, { b: 1, far: true }], [0, 6]],
  [2, "lean", [{ b: 7/4, more: "hard, slide" }, { b: 9/4, far: true }], [0]],
  [2, "walk", [{ b: 1, more: "hard" }, { b: 1/2, more: "hard" }, { b: 3/2, more: "hard, slide" }, { b: 1, far: true }], [0, 4, 6]],
  [2, "limp", [{ b: 3/4, more: "hard" }, { b: 3/4, more: "hard" }, { b: 3/2, more: "hard, slide" }, { b: 1, far: true }], [0, 3, 6]],
  [1, "drag", [{ b: 1/2, rest: true }, { b: 5/2, more: "hard, slide" }, { b: 1, far: true }], [0, 2]],
  [1, "dive", [{ b: 3/2, more: "hard" }, { b: 5/2, up: 7, more: "hard, bend(-12)" }], [0, 6]],
];
const STILL = [1, "stay", [{ b: 4, more: "hard" }], [0]], LEAPS = [4, 7, 7, 2, 4];
function bass(rand, [, name, notes, hits]) {
  const far = notes.some((x) => x.far), made = line(far ? [["at", undefined], ["leap", rand.pick(LEAPS)]] : [["at", undefined]], notes.map(({ far: goes, up = 0, ...x }) => (x.rest ? x : { ...x, k: "at", ...(goes && { and: "leap" }), plus: up })), name);
  return Object.assign(made, { hits, far });
}

// ---- The beat ----

/** Hats as functions of the step and the bar: what stands in the text, and what they are asked one after another. Where they roll, how fast, and who is left out is another thing in each song. */
const HATS = [
  { name: "turns", of: (r) => ({ code: `const tick = (every = 2, rolls = ${r.pick(3, 4)}) =>\n  (n, bar) => bar % 2 && n > ${r.pick(13, 12, 14)}\n    ? roll(rolls, 1) : n % every === 0 && 1`, asks: ["", "2, 6", "1, 4", r.pick("2, 8", "3, 6")] }) },
  { name: "sooner", of: (r) => ({ code: `const tick = (from = ${r.pick(13, 14)}, rolls = 3) =>\n  (n, bar) => bar % 2 && n >= from\n    ? roll(rolls, 1) : n % 2 === 0 && 1`, asks: ["", String(r.pick(12, 11, 10)), "12, 6", `${r.pick(8, 10)}, 4`] }) },
  { name: "threes", of: (r) => ({ code: `const tick = (rolls = 3) => n =>\n  n > ${r.pick(13, 14)} ? roll(rolls, 1) : n % ${r.pick("8 % 3", "16 % 3", "8 % 5", "12 % 5")} === 0 && 1`, asks: ["", "6", "4", "8"] }) },
  { name: "wanders", of: (r) => ({ code: `const tick = (rolls = 3) => (n, bar) =>\n  n === 4 * (bar % 4) + ${r.pick(1, 2, 3)}\n    ? roll(rolls, 1) : n % ${r.pick(2, 2, 4)} === 0 && 1`, asks: ["", "6", "8", "4"] }) },
  { name: "gap", of: (r) => ({ code: `const tick = (rolls = ${r.pick(3, 4)}) => n =>\n  n === ${r.pick(15, 11, 7)} ? roll(rolls, 1) : n % 4 !== ${r.pick(1, 3, 2)} && 1`, asks: ["", "6", "2", "8"] }) },
  { name: "few", of: (r) => ({ code: `const tick = (every = 4, rolls = ${r.pick(3, 6)}) =>\n  (n, bar) => bar % 2 && n === ${r.pick(12, 10, 6, 7)}\n    ? roll(rolls, 1) : n % every === 0 && 1`, asks: ["", "2", "2, 4", "1, 6"] }) },
  { name: "against", of: (r) => ({ code: `const tick = (fold = ${r.pick(3, 5)}, rolls = ${r.pick(2, 3)}) =>\n  (n, bar) => (16 * bar + n) % fold === 0\n    && (n > ${r.pick(11, 12, 13)} ? roll(rolls, 1) : 1)`, asks: ["", "2", "3, 6", r.pick("2, 4", "7, 8")] }) },
  { name: "soft", of: (r) => ({ code: `const tick = (rolls = 3, soft = 0.3) => n =>\n  n === ${r.pick(14, 10, 6, 15)} ? roll(rolls, 1) : n % 2 ? soft : 1`, asks: ["", "6", "4, 0.6", "8, 0.1"] }) },
];
const HANDS = [[5, "[8]"], [2, "[8, 28]"], [1, "[4, 12]"], [1, "[8, 24, 30]"], [1, "[8, 24, 27]"]], KICKS = [[], [], [7], [11], [23], [29], [30], [7, 27], [22, 30], [3, 19]];
/** The rows of a beat as it is now. */
function strokes(s, hats) {
  const { hands, hat, filter, open, perc } = s.b, rows = [], low = s.get("low");
  // (Who listens needs somebody to listen to: where the 808 has left the text he knows the places by heart.)
  const kick = typeof s.b.kick === "string" && s.b.kick.includes(".speaks()") && (!low || low.is === "gone") ? [0, 10] : s.b.kick;
  if (kick) rows.push(`  .kick(${Array.isArray(kick) ? `[${kick.join(", ")}]` : kick})`);
  if (hands) rows.push(`  .${s.palms}(${hands})`, `  .snare(${hands})`);
  if (perc) rows.push(`  .${s.cards.kit === "tight-heavy" ? "rim" : "perc"}([${perc.join(", ")}])`);
  if (hats && hat !== null) rows.push(`  .hat(tick(${hat}))`);
  if (hats && open) rows.push("  .open([14])");
  if (filter) rows.push(`  .filter(${filter})`);
  return rows.length ? rows.join("\n") : "  .kick([])";
}

// ---- Curves ----

/** A thing that goes round and round between `lo` and `hi`, in tenths: as a wave, as a saw, as a gate. */
function wave(r, lo, hi) {
  const k = r.int(3, 9), many = r.int(5, 24), mid = dec((lo + hi) / 2), half = dec((hi - lo) / 2), far = dec(hi - lo);
  return r.pick(`t => ${mid === "0" ? "" : `${mid} + `}${half} * Math.sin(${many} * t)`, `t => ${dec(lo)} + ${far} * Math.abs(Math.sin(${k} * t))`, `t => ${dec(lo)} + ${far} * (${k} * t % 1)`, `t => ${r.pick(4, 6, 8, 12)} * t % 2 < 1 ? ${dec(hi)} : ${dec(lo)}`);
}
/** A way from one to the other: straight, late, in one step, or by stairs. */
function goesTo(r, from, to) {
  const by = to - from, sign = by < 0 ? "-" : "+", much = dec(Math.abs(by)), stair = dec(Math.abs(by) / 3);
  return r.pick(`t => ${dec(from)} ${sign} ${much} * t`, `t => ${dec(from)} ${sign} ${much} * t * t`, `t => t < ${r.pick("1/4", "1/2", "3/4")} ? ${dec(from)} : ${dec(to)}`, `t => ${dec(from)} ${sign} ${stair} * Math.floor(4 * t)`);
}

// ---- Who there is ----

/** Each: how he is asked for, his octave, from where to where he is good (midi), how he is meant; and how loud he stands, what else he is told, and a row behind him. */
const LIGHT = [
  ["bell", '"glass"', 5, 60, 98, "", { level: -2 }], ["musicbox", "", 5, 67, 101, "", { level: -1 }], ["lead", "", 5, 60, 92, "", { level: -1.5, more: 'shape: "square", voices: 1' }], ["supersaw", "", 4, 55, 88, "", { level: -2.5 }], ["pluck", "", 5, 60, 98, "", { level: 1.5 }],
  ["harp", "", 5, 60, 98, "", { level: 7, row: "  .bright(1)" }], ["kanun", "", 5, 64, 94, "", { level: 7, row: "  .bright(0.9)" }], ["koto", "", 5, 60, 90, "", { level: 5, row: "  .bright(0.9)" }], ["harpsichord", "", 5, 57, 86, "", { level: -1 }], ["glockenspiel", "", 5, 72, 101, "", { level: -1.5 }], ["clavinet", "", 5, 55, 86, "", { level: -0.5 }],
].map((x) => Object.assign(x, { light: true }));
const SHADE = [
  ["bell", '"dark"', 4, 50, 91, "", { level: -2 }], ["epiano", "", 4, 48, 90, "", { level: -2 }], ["flute", "", 4, 60, 90, "", { level: -5 }], ["marimba", "", 4, 45, 88, "", { level: -2 }], ["oud", "", 3, 43, 76, "", { level: -1, row: "  .bright(0.5)" }], ["nylon", "", 4, 45, 84, "", { level: -2 }],
  ["trombone", "", 3, 43, 74, "", { level: -3 }], ["trumpet", "", 4, 56, 84, "shines", { level: -6 }], ["violin", "", 4, 57, 90, "sings", { level: -5 }], ["kora", "", 4, 48, 88, "", { level: -2 }], ["voice", '"oo"', 4, 52, 81, "sings", { level: -6 }], ["voice", '"ah"', 4, 52, 81, "sings", { level: -7 }], ["erhu", "", 4, 62, 90, "sings", { level: -6 }],
  ["piano", "", 4, 50, 92, "", { level: -3 }], ["vibraphone", "", 4, 53, 89, "", { level: -3 }], ["clarinet", "", 4, 52, 88, "sings", { level: -5 }], ["accordion", "", 4, 52, 88, "sings", { level: -8 }], ["shakuhachi", "", 4, 55, 84, "sings", { level: -5 }], ["sitar", "", 3, 48, 79, "", { level: -3 }], ["steelpan", "", 4, 60, 88, "", { level: -5 }],
];
/** Who says the hook slowly when nobody strikes. */
const SLOW = [["voice", '"oo"', 4, 50, 81, "aches", { level: -6 }], ["voice", '"ah"', 4, 50, 81, "aches", { level: -7 }], ["voice", '"eh"', 4, 52, 81, "sings", { level: -7 }], ["violin", "", 4, 57, 90, "aches", { level: -6 }], ["strings", '"cello"', 3, 40, 72, "aches", { level: -7 }], ["ney", "", 4, 57, 88, "sings", { level: -6 }], ["flute", "", 4, 60, 90, "aches", { level: -6 }], ["trumpet", "", 4, 56, 84, "aches", { level: -7, more: 'mute: "harmon"' }], ["horn", "", 3, 45, 74, "sings", { level: -5 }], ["clarinet", "", 4, 52, 86, "aches", { level: -5 }], ["shakuhachi", "", 4, 55, 84, "aches", { level: -5 }], ["erhu", "", 4, 62, 90, "aches", { level: -6 }]];
const PADS = [['haze("dark")', 1], ['haze("strings")', 1], ['haze("air")', 1], ['tonewheels({ octave: 3 })', 1], ['voice("oh", { choir: true, octave: 3 })', 1], ['strings("viola", { octave: 3 })', 1], ['haze("warm")', 1], ['organ("principal", { octave: 3, level: -13 })', 1]];
/** A tune laid over somebody: as `seated` does it, and with what he is told besides. */
function sits(s, who, calls) {
  const x = seated(s, who, calls, s.keys), { level, more, row } = who[6];
  return { ...x, make: x.make.replace(/ \}\)$/, `, ${more ? `${more}, ` : ""}level: ${level} })`), tail: [...(who[5] ? [`  .means("${who[5]}")`] : []), ...(row ? [row] : [])] };
}

const KITS = ["tight", "machine", "tight-heavy", "tight", "dusty", "machine", "wide"];
const MODES = [["minor", [[1, 6, 1, 5], [1, 1, 6, 5], [1, 4, 6, 5], [6, 7, 1, 1], [1, 6, 4, 5], [1, 1, 4, 6]]], ["phrygian", [[1, 1, 2, 1], [1, 2, 1, 7], [1, 6, 2, 1]]], ["minor", [[1, 6, 1, 5], [1, 7, 6, 5], [4, 6, 1, 1], [1, 3, 6, 5]]], ["harmonic", [[1, 4, 5, 1], [1, 6, 4, 5], [1, 1, 6, 5]]], ["dorian", [[4, 5, 1, 1], [1, 4, 1, 5], [1, 7, 4, 1]]], ["minor", [[1, 1, 6, 7], [6, 5, 1, 1], [1, 4, 1, 5]]], ["hijaz", [[1, 2, 1, 7], [1, 1, 2, 1], [1, 4, 1, 2]]]];
const PACES = [142, 136, 150, 139, 146, 132, 144, 154], SLOWER = [104, 112, 98, 108], TONES = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"];

// ---- Forms ----

/** What may be there or not; some scenes of a verse; a quiet that ends with one who is nearly alone; and the way from there to the next blow. */
const maybe = (r, p, ...x) => (r.chance(p) ? x : []), times = (many, x) => Array.from({ length: many }, () => x);
const verse = (r, few, many) => Array.from({ length: r.int(few, many) }, () => r.pick("press", "press", "press", "press", "body", "lean"));
const quiet = (r) => r.pick(["alone"], ["slowly"], ["alone", "slowly"], ["verse", "alone"], ["slowly", "alone"], ["floor", "alone"], ["verse", "slowly", "only"], ["floor", "slowly"], ["only"], ["verse", "only"]);
const away = (r) => [...quiet(r), ...r.pick([], [], ["rise"], ["roll"], ["creep"], ["rise", "roll"]), "hole"];
const over = (r) => [...r.pick([], ["undo"], ["undo", "undo"], ["undo"], ["verse"], ["undo", "floor"]), "last"];
/** Each is a grammar of its own: what it is about happens in every song of it, and what stands between is another thing each time. */
const FORMS = {
  mail: (r) => ["open", ...maybe(r, 0.3, "join"), "blow", ...verse(r, 1, 3), ...away(r), "blow", ...verse(r, 1, 4), ...maybe(r, 0.5, "learn"), ...away(r), "blow", ...verse(r, 1, 5), ...over(r)],
  stop: (r) => ["open", ...maybe(r, 0.5, "join"), ...maybe(r, 0.6, "rise"), "wrong", "blow", ...verse(r, 1, 4), ...away(r), "blow", ...maybe(r, 0.5, "learn"), ...verse(r, 1, 3), ...maybe(r, 0.5, ...away(r), "blow", ...verse(r, 1, 2)), ...over(r)],
  count: (r) => ["open", "blow", ...verse(r, 0, 2), ...times(r.int(1, 3), "count"), ...maybe(r, 0.6, r.pick("floor", "alone")), "hole", "blow", ...maybe(r, 0.6, "back"), ...verse(r, 1, 3), "alone", ...times(r.int(1, 3), "count"), "hole", "blow", ...maybe(r, 0.4, "back"), ...verse(r, 1, 3), ...over(r)],
  few: (r) => ["open", "duo", ...maybe(r, 0.6, "press"), ...maybe(r, 0.7, "duo"), ...maybe(r, 0.5, "press"), r.pick("alone", "only"), "hole", "duo", ...maybe(r, 0.5, "press"), ...away(r), "blow", ...verse(r, 1, 4), ...over(r)],
  once: (r) => ["blow", ...verse(r, 1, 3), ...maybe(r, 0.4, "undo"), ...away(r), "blow", ...verse(r, 1, 4), ...away(r), "blow", ...maybe(r, 0.5, "learn"), ...verse(r, 1, 3), ...over(r)],
  breath: (r) => ["open", ...maybe(r, 0.3, "join"), "blow", ...verse(r, 1, 3), ...quiet(r), "hole", ...times(r.int(2, 4), "under"), "only", ...maybe(r, 0.4, "slowly"), "hole", "blow", ...verse(r, 2, 5), ...over(r)],
  revert: (r) => ["open", "blow", ...verse(r, 1, 2), ...maybe(r, 0.7, "join"), ...times(r.int(2, 4), "gone"), "oops", "revert", ...verse(r, 1, 4), ...maybe(r, 0.7, ...away(r), "blow", ...verse(r, 1, 4)), ...over(r)],
  slow: (r) => ["open", "blow", ...verse(r, 1, 2), ...away(r), "blow", ...verse(r, 1, 2), ...away(r), "blow", ...verse(r, 1, 3), ...over(r)],
  // A little faster after each hole, and none stays long.
  wheel: (r) => ["open", "blow", ...verse(r, 0, 2), r.pick("alone", "only", "roll"), "hole", "blow", ...verse(r, 1, 3), ...away(r), "blow", ...verse(r, 0, 2), r.pick("alone", "only"), "hole", "blow", ...verse(r, 1, 3), "last"],
  // The same hook in two rooms, and each has its own key.
  rooms: (r) => ["open", "blow", ...verse(r, 1, 2), ...away(r), "there", ...verse(r, 1, 3), ...away(r), r.pick("blow", "there"), ...verse(r, 1, 2), ...away(r), r.pick("there", "blow"), ...verse(r, 1, 2), ...over(r)],
  // One blow, and one waits for it.
  late: (r) => ["open", ...r.shuffle(["join", "thick", "slowly", r.pick("verse", "alone")]), ...maybe(r, 0.5, "thick"), r.pick("alone", "only"), ...r.pick(["rise", "roll"], ["creep", "roll"], ["rise"]), "hole", "blow", ...verse(r, 4, 7), ...maybe(r, 0.5, "learn"), ...verse(r, 1, 3), "undo", ...over(r)],
};
const ENDS = ["home", "typed", "answer", "bass", "cut", "home", "next"];
/** How long one stays, in bars: the habit of a song. And in what order its verses are full and thin. */
const HABITS = [[4, 4, 4, 8], [2, 2, 4, 4], [8, 4, 8, 6], [2, 4, 6, 4, 8], [4, 2, 2, 4, 8], [4, 4, 2], [6, 2, 4]], FLOWS = [["up", "up", "thin"], ["up", "thin"], ["thin", "up", "up", "up"], ["up", "thin", "up"], ["up", "up", "up", "thin", "up"]];
/** Where a verse may grow. */
const HOT = new Set(["blow", "there", "press", "body", "lean", "learn", "revert"]);

/** A script with its lengths, `[{ name, bars }]`, as long as it is meant to be: what is wanting is played in one verse or another, and what is too much is left out of them. */
function laid(r, script, habit, want) {
  const all = script.map((name, i) => {
    const long = r.pick(habit), calm = r.pick(2, 4, 4), bars = { open: r.pick(2, 4, 4, 8), hole: 1, blow: Math.max(4, long), there: Math.max(4, long), duo: Math.max(4, long), revert: Math.max(4, long), slowly: r.pick(4, 4, 8, 6), alone: calm, verse: r.pick(4, 4, 2, 8), floor: calm, only: 2, rise: r.pick(2, 2, 4), roll: r.pick(1, 1, 2), creep: 2, gone: r.pick(1, 2, 2), undo: r.pick(2, 4, 4), last: r.pick(2, 4, 4), count: r.pick(2, 4, 4), under: r.pick(4, 4, 8), wrong: 2 }[name] ?? long;
    // (Who stops a bar before the hole makes one phrase with it.)
    return { name, bars: bars >= 4 && script[i + 1] === "hole" && r.chance(0.4) ? bars - 1 : bars };
  });
  const sum = () => all.reduce((n, x) => n + x.bars, 0);
  for (let i = 0; i < 40 && sum() < want - 3; i++) {
    const hot = all.flatMap((x, k) => (HOT.has(x.name) ? [k] : [])), at = r.pick(hot), { name, bars } = all[at];
    if (all.length < 27 && r.chance(0.75)) all.splice(at + 1, 0, { name: "press", bars: r.pick(habit) }); else if (bars <= 4 && name !== "learn") all[at].bars = 2 * bars;
  }
  for (let i = 0; i < 40 && (sum() > want + 5 || all.length > 30); i++) {
    const less = all.flatMap((x, k) => (["press", "body", "lean"].includes(x.name) ? [k] : [])), long = all.filter((x) => x.bars >= 6);
    if (long.length && r.chance(0.5)) r.pick(long).bars = 4; else if (less.length > 2) all.splice(r.pick(less), 1); else if (long.length) long[0].bars = 4; else break;
  }
  return all;
}

/** A song of this genre: besides what any has, how its beat stands just now, and how it stands in a blow. */
class Trap extends Held {
  keeps() { return { ...super.keeps(), b: { ...this.b }, blowing: { ...this.blowing }, turn: this.turn }; }
  revert(k) { super.revert(k); this.b = { ...this.b }; this.blowing = { ...this.blowing }; return this; }
  spare() { return ["yell", "pad", "slow"].map((id) => () => this.loses(id)); }
  /** How low a step lies for the 808, in the lowest of the song's keys. */
  deep(d) { return Math.min(...this.keys.map((key) => pitch(readKey(key), d, 1))); }
}

/** One candidate of two who live. */
function living(rand, cards, words) {
  const [mode, ways] = cards.mode, up = rand.pick(0, 0, 1, 2, 2, 3), tone = rand.int(0, 11 - up), way = rand.pick(ways), key = (by) => `${TONES[(tone + by) % 12]} ${mode}`;
  // (Up, but not over the c, where the octaves are counted: all would fall by an octave there, and the bass that is right for one key lies too high in the other.)
  // (A tale has no rest in it: he would not know how long she is silent. It is held instead.)
  const held = (m) => line(m.inputs, m.kept.reduce((all, x) => { if (x.rest && all.length) all[all.length - 1] = { ...all.at(-1), b: all.at(-1).b + x.b }; else if (!x.rest) all.push({ ...x }); return all; }, []));
  return pair(rand, cards, words, {
    way, other: up ? key(up) : null, hats: cards.hats.of(rand.fork("hats")), hands: weighed(rand, HANDS), sits, wave, goesTo,
    head: { bpm: cards.pace + rand.int(-3, 3), key: key(0), meter: 4, room: [dec(rand.int(12, 46) / 10), dec(rand.int(2, 7) / 10)], echo: [rand.pick(3 / 4, 3 / 4, 1 / 2, 1), dec(rand.int(32, 48) / 100)] },
    hook: (rand) => { const h = sings(rand, way, false); if (!h) return null; const all = new Map(), other = (m) => { if (!all.has(m)) all.set(m, held(m)); return all.get(m); }; if ([h.motif, h.fall].some((m) => m?.kept[0].rest)) return null; return { ...h, motif: other(h.motif), fall: h.fall && other(h.fall), calls: h.calls.map((c) => (c.m ? { ...c, m: other(c.m) } : c)) }; },
  });
}
/** One candidate: a whole song, as long as it means to be. */
function write(rand, cards, words) {
  if (cards.pair) return living(rand, cards, words);
  const s = new Trap(rand, cards, words), { form } = cards, [mode, ways] = cards.mode, few = form === "few", counts = form === "count", draws = rand.fork("curves");
  // (A bass that is held wants a key that lies low for it.)
  // (Up, but not over the c, where the octaves are counted: there all falls by an octave.)
  const other = few || counts ? 0 : form === "rooms" ? rand.pick(3, 5, 2, 1) : rand.chance(0.6) ? 0 : rand.pick(1, 2, 2, 3), tone = few ? rand.pick(4, 5, 6, 7, 8, 9, 10, 4, 5, 6) : rand.int(0, 11 - other);
  s.head = { bpm: (form === "slow" ? rand.pick(SLOWER) : cards.pace) + rand.int(-3, 3), key: `${TONES[tone]} ${mode}`, meter: 4, room: [dec(rand.int(12, 46) / 10), dec(rand.int(2, 7) / 10)], echo: [rand.pick(3 / 4, 3 / 4, 1 / 2, 2 / 3, 1), dec(rand.int(32, 48) / 100)] };
  s.keys = [s.head.key, ...(other ? [`${TONES[tone + other]} ${mode}`] : [])]; s.way = rand.pick(ways); if (few) s.peak = [-13.5, -8.5];
  for (const x of ["tick", ...WAYS_OF_808.map(([, name]) => name), "stay", "sink", "yell", "it"]) s.names.add(x);
  // ---- What it is about ----
  const h = sings(rand.fork("tune"), s.way, few);
  if (!h) return Object.assign(s, { slip: "no hook", seats: [], y: 0 });
  s.motif = h.motif; s.motif.name = s.name("motif"); if (h.fall) h.fall.name = s.name("second");
  // (A song that hangs on one number: what is sung, the roots and the second kick all go by it. It goes down three steps at most, and up two.)
  const base = rand.int(7, 9), named = counts ? s.name("number") : null, W = (c) => (counts && !c.rest ? { wrap: "sink", of: c } : c);
  if (counts) { s.numbers = { [named]: base }; s.helpers = { ...s.helpers, sink: { code: `const sink = (line) => up(line, ${named} - ${base})`, of: (x) => x.map(([n, b]) => [n === null ? null : n + s.numbers[named] - base, b]) } }; }
  const ask = h.calls, lead = sits(s, cards.lead, ask), dark = !cards.lead.light, light = dark ? sits(s, cards.light, ask) : null, slow = sits(s, cards.slow, ask.slice(0, 2).map((c) => ({ wrap: "slow", of: c })));
  const names = { lead: s.name("lead"), light: dark ? s.name("lead") : null, slow: s.name("voice"), pad: s.name("voice"), low: s.name("low"), beat: s.name("drums"), tin: s.name("drums") };
  const sing = (calls = lead.calls, more = []) => s.put({ id: "lead", name: names.lead, ...lead, calls: calls.map(W), tail: [...lead.tail, ...more], loud: 0.15 }), half = () => lead.calls.slice(0, 2), word = () => lead.calls.slice(0, 1).concat({ rest: 4 });
  const shine = (calls = light.calls) => s.put({ id: "light", name: names.light, ...light, calls: calls.map(W), loud: 0.12 });
  const slowly = (calls = slow.calls) => s.put({ id: "slow", name: names.slow, ...slow, calls: calls.map(W), loud: 0.1 });
  const breathes = draws.pick("", "", `\n  .filter(${wave(draws, 0.3, 0.9)})`, `\n  .filter(${goesTo(draws, 0.3, 0.8)})`, `\n  .pan(${wave(draws, -0.6, 0.6)})`);
  const pad = () => s.put({ id: "pad", name: names.pad, make: cards.pad[0], way: true, needs: counts ? ["sink"] : [], rows: () => (counts ? "  .play(sink(way.map(at => chord(at))))" : "  .play(way.map(at => chord(at)))") + breathes, loud: 0.1 });
  // (How he comes in and how he goes, before anybody else is there.)
  const comes = draws.pick([], [], [`  .filter(${goesTo(draws, 0.5, 1)})`], [`  .filter(${wave(draws, 0.4, 0.9)})`], [`  .pan(${wave(draws, -0.7, 0.7)})`]), leaves = draws.pick([], [`  .filter(${goesTo(draws, 0.9, 0.3)})`], [`  .filter(${goesTo(draws, 0.9, 0.3)})`], [`  .filter(${wave(draws, 0.3, 0.8)})`], [`  .pan(${wave(draws, -0.8, 0.8)})`]);
  // ---- The 808 ----
  const roots = counts ? grounded(s.way.map((r) => r - 3), s.keys).map((r) => r + 3) : grounded(s.way, s.keys), one = weighed(rand, WAYS_OF_808.map((x) => [x[0], x])), two = rand.pick(WAYS_OF_808.filter((x) => x !== one)), styles = [bass(rand, few ? STILL : one), bass(rand, two)];
  // (Who is struck often rings short. How loud he is goes by his line: one that is held has no hole in it, and over 52 Hz each step is heard as louder than the one under it.)
  const often = styles[0].hits.length > 1, knobs = `drive: ${dec(rand.int(18, often ? 28 : 34) / 10)}, ring: ${dec((often ? rand.int(13, 18) : rand.int(16, 22)) / 10)}`, level = (calls) => {
    const [all, beats] = calls.flatMap((c) => s.given(c)).reduce(([y, n], [d, b]) => (d === null ? [y, n] : [y + s.deep(d) * b, n + b]), [0, 0]), strikes = calls.find((c) => c.m?.hits)?.m.hits.length ?? 1;
    return -4.8 - Math.max(0, all / beats - 32) * (strikes > 1 ? 0.22 : few ? 0.75 : 0.35) - (strikes > 2 ? 0.4 : 0);
  }, lows = (x) => x.get("low").calls.flatMap((c) => x.given(c)).map(([d]) => d).filter((d) => d !== null);
  const goes = (style, leap) => roots.map((r) => ({ m: style, args: leap === undefined || !style.far ? [r] : [r, leap] })), low = (calls) => { s.put({ id: "low", name: names.low, octave: 1, make: `sub808({ level: ${Math.round(10 * level(calls)) / 10}, ${knobs} })`, place: "after", calls: calls.map(W), lows, loud: few ? 0.9 : 0.8, tail: [] }); s.turn = calls; };
  const extra = few ? [] : rand.pick(KICKS), hears = !counts && rand.chance(0.45);
  /** The kick stands where the 808 is struck, and once or twice beside it; in a song of a number the second one goes by that. */
  const feet = (more = []) => {
    // (In some songs the drummer has ears: wherever the 808 is struck, and so he has the tune when that has it.)
    if (hears) return `() => ${names.low}.speaks()`;
    const own = s.turn[0].m?.hits ?? [0, 10];
    if (counts) { const k = (own.find((x) => x > 4) ?? 10) - base; return `n => n === 0 || n === ${named}${k ? ` ${k < 0 ? "-" : "+"} ${Math.abs(k)}` : ""}`; }
    const all = [...own, ...(more.length || extra.length ? [...own.map((x) => x + 16), ...more.map((x) => x + 16), ...extra] : [])];
    return [...new Set(all)].sort((a, b) => a - b);
  };
  // ---- The beat ----
  let blows = 0;
  const hats = cards.hats.of(rand.fork("hats")), alone = ["dusty", "wide"].includes(cards.kit), hands = weighed(rand, HANDS), clicks = () => rand.shuffle([3, 5, 6, 7, 11, 13, 15, 19, 21, 22, 23, 27, 29, 31]).slice(0, rand.int(1, 4)).sort((a, b) => a - b);
  s.palms = cards.kit !== "tight-heavy" && rand.chance(0.25) ? "snap" : "clap";
  s.b = { kick: null, hands: null, hat: null, filter: null, open: false, perc: null }; s.turn = goes(styles[0]); s.blowing = { kick: feet(), hands, hat: hats.asks[0], filter: null, open: false, perc: !few && rand.chance(0.35) ? clicks() : null };
  const dry = () => few && !blows, beat = (b) => {
    s.b = { ...b, ...(dry() && { hat: null, perc: null }) }; b = s.b; s.put({ id: "beat", name: names.beat, make: `drums("${cards.kit}")`, place: "after", fn: (x) => (!alone && x.b.hat !== null ? hats.code : ""), rows: (x) => strokes(x, !alone), loud: b.kick && !b.filter ? 0.8 : 0.25, tail: [] });
    if (alone) { if (b.hat === null) s.off("tin"); else s.put({ id: "tin", name: names.tin, make: 'drums("tight")', place: "after", fn: () => hats.code, rows: (x) => `  .hat(tick(${x.b.hat ?? hats.asks[0]}))${x.b.open ? "\n  .open([14])" : ""}`, loud: 0.05, tail: [] }); }
  };
  const hushed = (...but) => { for (const v of s.voices) if (!but.includes(v.id)) s.off(v.id); };

  // ---- What he can do in a blow ----
  let hat = 0, learned = false, raisedBy = 0, turns = 0, thinned = false, step = rand.int(0, 3);
  const flow = rand.pick(FLOWS), used = new Set(), struck = () => { s.blowing.kick = feet(s.more ?? []); beat(s.blowing); }, once = (what) => !used.has(what) && used.add(what), early = () => blows < 2 && form !== "late";
  const moves = {
    hats: () => { if (dry() || turns > 2) return null; turns++; hat = (hat + 1) % hats.asks.length; s.blowing.hat = hats.asks[hat]; beat(s.blowing); return "press"; },
    faster: () => { if (dry() || !once("faster")) return null; hat = (hat + 1) % hats.asks.length; Object.assign(s.blowing, { hat: hats.asks[hat], open: true }); beat(s.blowing); return "press"; },
    clicks: () => { if (dry() || s.blowing.perc && !once("clicks")) return null; s.blowing.perc = clicks(); beat(s.blowing); return "press"; },
    feet: () => { if (counts || s.more) return null; s.more = rand.pick([14], [13], [12], [14, 15], [6], [13, 14]); struck(); return "press"; },
    lean: () => { const style = s.turn[0].m; if (!style?.far || !once("lean")) return null; low(goes(style, rand.pick(LEAPS.filter((x) => x !== style.inputs[1][1])))); return "lean"; },
    other: () => { if (few || early() || !once("other")) return null; low(goes(styles[1])); struck(); return "lean"; },
    talk: () => { if (!once("talk")) return null; const says = rand.pick("yeah", "what", "no", "ay", "go", "hey"), at = few ? 15 : rand.pick(7, 7, 3, 15, 6); s.put({ id: "yell", name: "yell", make: `shout(["${says}"])`, rows: () => `  .play([[rest, ${at}], [1, 1]])`, loud: 0.05, tail: [] }); return "press"; },
    high: () => { if (raisedBy || early()) return null; raisedBy = 2; sing(lead.calls.map((c) => raised(c, 2))); return "high"; },
    key: () => { if (!other || form === "rooms" || early() || s.head.key !== s.keys[0]) return null; s.head.key = s.keys[1]; return "high"; },
    light: () => { if (!dark || used.has("light") || !s.playing("light")) return null; used.add("light"); shine(light.calls.map((c) => raised(c, 2))); return "light"; },
    join: () => { if (few || early() && !used.has("join")) return null; used.add("join"); if (!s.playing("pad")) pad(); else if (!s.playing("slow")) slowly(); else return null; return "join"; },
    leave: () => { const who = ["slow", "pad", "yell"].find((id) => s.playing(id)); if (!who) return null; s.off(who); return "undo"; },
    learn: () => {
      // (His hook where it lies for an 808: by octaves, all of it over 41 Hz and not far up.)
      if (learned || early()) return null;
      const style = styles[0], fit = [-7, -14, 0].find((by) => [ask[0], ask[2]].flatMap((c) => s.given(raised(c, by))).every(([d]) => d === null || (s.deep(d) >= 28 + (counts ? 5 : 0) && s.deep(d) <= 58)));
      if (fit === undefined) return null;
      learned = true; const down = (c) => (fit ? raised(c, fit) : c); low([down(ask[0]), { m: style, args: [roots[1]] }, down(ask[2]), { m: style, args: [roots[3]] }]); return "learn";
    },
    body: () => { const now = s.motif.turned(rand); if (!now || !once("body")) return null; s.motif = now; return "body"; },
    // (For who has hardly anything: the hook said to its half, and the rest left out.)
    less: () => { if (!dry() || !once("less")) return null; sing(half()); return "press"; },
  };
  /** What is left of a blow for a moment: no feet, no mouths, no tin, or all feet. */
  const thins = rand.shuffle([
    () => { s.off("low", "yell"); beat({ ...s.blowing, kick: null, open: false }); s.heat = 0.6; return "verse"; },
    () => { s.off("lead", "light", "slow"); s.heat = 0.82; return "verse"; },
    () => { beat({ ...s.blowing, hat: null, open: false, perc: null }); s.off("light", "pad"); s.heat = 0.7; return "undo"; },
    () => { beat({ ...s.blowing, hands: null, hat: null, perc: null, open: false }); s.off("yell", "slow"); sing(half()); s.heat = 0.55; return "undo"; },
    () => { s.off("low", "slow", "pad"); beat({ ...s.blowing, kick: "n => n % 2 === 0", hat: null, open: false }); s.heat = 0.75; return "roll"; },
  ]);
  let thin = 0;
  const whole = () => { if (!thinned) return; thinned = false; s.heat = 1; sing(raisedBy ? lead.calls.map((c) => raised(c, 2)) : lead.calls); if (dark) s.on("light"); s.on("low"); beat(s.blowing); };
  const press = (bars, wanted) => {
    const way = wanted || dry() ? "up" : flow[step++ % flow.length];
    if (way === "thin" && !thinned) { const what = thins[thin++ % thins.length](); thinned = true; s.say(what, Math.min(4, bars)); return; }
    whole(); s.heat = few && !blows ? 0.9 : Math.min(1, s.heat + 0.05);
    const order = [...(wanted ? [wanted] : []), ...(dry() ? rand.shuffle(["talk", "body", "feet", "less"]) : rand.shuffle(["hats", "hats", "faster", "feet", "clicks", "lean", "other", "talk", "high", "key", "light", "join", "leave"]))];
    for (const x of order) { const what = moves[x](); if (what) { s.say(what, bars); return; } }
  };

  // ---- Scenes ----
  const climbs = form === "wheel" ? rand.int(2, 5) : 0, drags = form !== "wheel" && rand.chance(0.22), pace = s.head.bpm - climbs * 2, adds = rand.chance(0.55), follows = rand.chance(0.5);
  const hole = () => {
    // (Nothing at all; or first one word, and then nothing.)
    const kind = blows ? rand.pick("none", "none", "word", "shout") : "none"; s.heat = 0.4; hushed();
    if (kind === "word") { sing(word()); s.hush = 4; s.say("hole", 2); return; }
    if (kind === "shout") { s.put({ id: "yell", name: "yell", make: `shout(["${rand.pick("what", "no", "hey", "ay")}"])`, rows: () => "  .play([[1, 1], [rest, 7]])", loud: 0.05, tail: [] }); s.hush = 3; s.say("hole", 1); used.delete("talk"); return; }
    s.hush = rand.pick(5 / 2, 3, 7 / 2); s.say("hole", 1);
  };
  const blow = (what, bars, key = 0) => {
    blows++; turns = 0; thinned = false; raisedBy = 0; if (counts) s.numbers[named] = base; if (what !== "wrong") s.head.bpm = pace + climbs * blows; s.head.key = s.keys[key] ?? s.keys[0];
    s.heat = blows === 1 && !few ? rand.pick(0.9, 0.95) : 1; sing(); if (dark) shine(used.has("light") ? light.calls.map((c) => raised(c, 2)) : light.calls);
    if (key) low(goes(styles[1])); else if (!s.get("low") || s.turn[0].m === undefined || form === "rooms") low(goes(blows > 2 && used.has("other") ? styles[1] : styles[0])); else s.on("low");
    if (s.playing("yell") && s.commits.at(-1)?.what === "hole") s.off("yell");
    s.blowing.kick = feet(s.more ?? []); beat(s.blowing); if (blows > 2) { if (adds) slowly(); if (follows) pad(); } s.say(what, bars, { drop: true });
  };
  let good = 0, gone = 0, held = 0;
  const grows = draws.pick("floor", "hands", "floor"), opens = [goesTo(draws, 0.2, 0.6), goesTo(draws, 0.5, 0.8)], empty = { kick: null, hands: null, hat: null, open: false, perc: null };
  const scene = {
    open: (bars) => { s.heat = 0.45; sing(lead.calls, comes); s.say("open", bars); },
    join: (bars) => { if (!blows) s.heat = 0.45; else whole(); pad(); s.say("join", bars); },
    blow: (bars) => blow("blow", bars), there: (bars) => blow("blow", bars, 1),
    wrong: () => { blow("wrong", 1); hole(); },
    press: (bars) => press(bars), lean: (bars) => press(bars, "lean"), learn: (bars) => press(bars, "learn"), body: (bars) => press(bars, "body"),
    verse: (bars) => { hushed("low"); s.heat = 0.5; beat({ ...s.blowing, kick: null, open: false }); pad(); s.say("verse", bars); },
    // (Before anything has struck: the floor comes, and no foot yet.)
    thick: (bars) => { s.heat = Math.min(0.58, s.heat + 0.05); sing(); if (s.playing("low")) beat({ ...s.blowing, kick: null, open: false }); else low(goes(styles[0])); s.say("verse", bars); },
    slowly: (bars) => { hushed(); s.heat = 0.42; if (drags) s.head.bpm = Math.round(s.head.bpm * 0.84); slowly(); pad(); s.say("slowly", bars); },
    alone: (bars) => { hushed("lead"); s.heat = 0.42; sing(); s.say("alone", bars); },
    only: (bars) => { hushed("lead"); s.heat = 0.42; sing(half()); s.say("alone", bars); },
    floor: (bars) => { hushed("low"); s.heat = 0.5; s.on("lead"); s.say("verse", bars); },
    rise: (bars) => { hushed("lead"); s.heat = 0.42; beat({ ...empty, [grows === "floor" ? "kick" : "hands"]: "n => n % 4 === 0", filter: opens[0] }); s.say("rise", bars); },
    roll: (bars) => { hushed(); s.heat = 0.42; beat({ ...empty, [grows === "floor" ? "kick" : "hands"]: "n => n < 8 ? n % 2 === 0 : 0.6", filter: opens[1] }); s.say("roll", bars); },
    creep: (bars) => { hushed(); s.heat = 0.5; beat({ ...empty, hat: hats.asks[1], filter: alone ? null : opens[0] }); s.say("rise", bars); },
    hole,
    count: (bars) => { const to = s.numbers[named] - 1; if (to < base - 3) return; whole(); s.numbers[named] = to; s.heat = Math.max(0.42, s.heat - 0.18); if (s.heat < 0.6) { s.off("light", "yell"); if (s.playing("beat")) beat({ ...s.blowing, kick: null, open: false }); } s.say("count", bars); },
    back: () => { s.numbers[named] = base + rand.pick(1, 2); s.say("count", 4); s.numbers[named] = base; s.say("again", 4); },
    duo: (bars) => { const fresh = s.commits.at(-1).what === "hole"; s.heat = 0.9; sing(); low(goes(styles[0])); if (dark) shine(); if (used.has("duo")) beat(s.blowing); used.add("duo"); s.say(fresh ? "blow" : "join", bars, { drop: fresh || s.commits.length === 1 }); },
    under: (bars) => {
      if (!held) {
        const at = s.deep(1) >= 28 ? 1 : 2, [kind, into] = rand.pick(["water", "growl"], ["deep", "tear"], ["hollow", "growl"], ["yoi", "grind"]), k = rand.pick(5, 7, 9);
        const how = [draws.pick(`t => 1/4 + ${rand.int(4, 6)} * t * Math.abs(Math.sin(${k} * t))`, `t => 1/2 + ${rand.int(3, 6)} * (${k} * t % 1)`, "t => 2 ** Math.floor(4 * t) / 2"), draws.pick("t => 1.2 * t - 0.3", `t => 0.2 + 0.6 * Math.sin(${draws.int(4, 20)} * t)`, "t => t < 1/2 ? -0.1 : 0.8"), draws.pick("t => t * t", `t => Math.abs(Math.sin(${k} * t))`, "t => t < 1/2 ? 0.2 : 1")];
        hushed(); s.heat = 1; beat({ ...s.blowing }); s.put({ id: "it", name: "it", make: `wobble("${kind}", { into: "${into}", sub: 1, octave: ${at}, level: -3.5 })`, place: "after", octave: at, lows: () => [1], rows: () => `  .play([[1, 64]])\n  .rate(${how[0]})\n  .open(${how[1]})\n  .into(${how[2]})`, loud: 0.9, tail: [] });
      } else if (held === 1) sing(half()); else if (held === 2) { sing(); if (dark) shine(); } else moves.hats();
      s.say("under", bars, { drop: !held }); held++;
    },
    gone: (bars) => {
      // (Somebody cleans up, and it gets poorer each time.)
      const steps = [() => { sing(ask.map(() => (lead.calls[0].wrap ? raised(ask[0], lead.calls[0].args[0]) : ask[0]))); s.off("light"); }, () => { low(goes(styles[0]).map((c) => ({ ...c, args: [roots[0]] }))); s.off("pad"); }, () => beat({ ...empty, kick: [0], hands: s.blowing.hands, filter: null }), () => { s.off("low", "light", "pad"); beat({ ...empty, hands: s.blowing.hands, filter: null }); sing(word()); }];
      if (!gone) { whole(); good = s.commits.length - 1; }
      const many = plan.filter((x) => x.name === "gone").length, last = gone === many - 1; s.heat = last ? 0.5 : 0.85 - 0.1 * gone; steps[last ? 3 : gone](); gone++; s.say("undo", bars);
    },
    oops: () => { hushed(); s.heat = 0.4; s.hush = 3; s.say("oops", 1); },
    revert: (bars) => { s.revert(good); thinned = false; s.heat = 1; s.say("revert", bars, { drop: true }); },
    undo: (bars) => { const id = ["low", "light", "pad", "slow", "yell"].findLast((x) => s.playing(x)); if (!id) return; s.off(id); s.heat = Math.max(0.5, Math.min(0.8, s.heat) - 0.15); if (id === "low" || s.heat < 0.56) beat({ ...s.blowing, kick: null, open: false }); s.say("undo", bars); },
    last: (bars) => {
      const { ends } = cards;
      hushed("lead"); s.heat = 0.4; s.head.key = s.keys[0];
      if (ends === "typed") { sing(); s.say("alone", 2); s.typing("lead", 2); }
      else if (ends === "answer") { sing(half()); s.say("alone", 2); s.off("lead"); slowly(slow.calls.slice(0, 1)); s.say("last", 2); }
      else if (ends === "bass") { s.off("lead"); low(goes(styles[0])); s.get("low").tail = leaves.length && leaves[0].includes("filter") ? leaves : []; s.say("last", bars); }
      else if (ends === "cut") { s.heat = 1; s.on("low"); beat(s.blowing); sing(); s.hush = 3; s.say("again", 1); hushed("lead"); s.heat = 0.4; sing(word()); s.say("last", 2); }
      else if (ends === "next") { sing(word()); s.say("last", bars); }
      else { sing(lead.calls, leaves); s.say("last", 4); }
    },
  };
  const plan = laid(rand.fork("form"), FORMS[form](rand.fork("script")), form === "wheel" ? [2, 2, 4] : form === "slow" ? [4, 4, 8] : rand.pick(HABITS), (rand.between(118, 168) * s.head.bpm) / 240);
  s.head.bpm = pace;
  for (const { name, bars } of plan) { if (!["hole", "last"].includes(name)) s.head.bpm = pace + climbs * blows; scene[name](bars); }
  s.stays(["open", "alone", "verse", "slowly", "last"], 112);
  return Object.assign(s, { seats: [lead, slow, ...(light ? [light] : [])], y: h.y });
}

/** How good it is, as far as that can be told by who has not heard it. */
const judge = (s) => (s.duet ? unfit(s, { seats: s.seats, commits: [12, 36], seconds: [105, 210], over: 4 }) : s.seats.length ? unfit(s, { seats: s.seats, commits: [15, 34], seconds: [105, 205], over: s.cards.form === "few" ? 3 : 4.5, aside: ["hole", "wrong", "oops"] }) : { y: null, why: s.slip, soft: false }) ?? { y: 0.85 * s.y + 0.15 * Math.min(1, new Set(s.commits.map((c) => c.what)).size / 10), why: "", soft: false };

export default endless({
  genre: "trap", plain: PLAIN_HERE, named: NAMED_HERE, write, judge,
  // (Two of five songs are of two who live.)
  packs: { pair: [...ANSWERS, null, ...ANSWERS, ...Array(20).fill(null)], thread: THREADS, form: Object.keys(FORMS), lead: [...LIGHT, ...SHADE], light: LIGHT, slow: SLOW, pad: PADS, kit: KITS, hats: HATS, mode: MODES, pace: PACES, ends: ENDS },
  counts: { pair: 2, lead: 4, form: 3, hats: 1.5, slow: 1.5, light: 1, kit: 1, mode: 1, pace: 0.5, ends: 0.5, pad: 0.5 },
  redraw: [[12, ["pair"]], [20, ["lead", "slow", "light"]], [40, ["mode", "pace", "ends"]], [70, ["form"]]],
});
