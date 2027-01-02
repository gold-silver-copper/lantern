// Trap without end. Two lines one can hum carry it: a hook, whole after two bars, and an 808 that is a tune as well. Of neither a note is drawn by itself: the rhythms are
// written by hand, the way through the steps follows a shape, and who strikes follows who is struck: the kick stands where the 808 does. In every blow somebody shines.

import { endless } from "./endless.js";
import { seated, unfit } from "./held.js";
import { dec, num, weighed, wrapped } from "./deal.js";
import { NAMED_HERE, PLAIN_HERE, THREADS } from "./trap-threads.js";
import { MOUTH, hers } from "./his.js";
import { clocks, finds, house } from "./trap-kinds.js";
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
function sings(rand, way, few, single = false) {
  let best = null;
  for (let i = 0; i < 40; i++) {
    const h = hook(rand, way, few);
    // (Who cannot use a second half, or a rest before the first note, need not have it judged.)
    if (single && h.fall || h.motif.kept[0].rest || h.fall?.kept[0].rest) continue;
    const all = h.calls.flatMap((c) => (c.m ?? h.motif).notes(...c.args)), own = all.filter(([d]) => d !== null).map(([d]) => d), many = new Set(own).size;
    if (own.length < 4 || Math.min(...own) < 1 || Math.max(...own) > 13) continue;
    const y = Math.min(1, sung(all, way, 4) + (many >= 3 && many <= 6 ? 0.12 : -0.1) + 0.05 * rand());
    if (!best || y > best.y) best = { ...h, y };
  }
  return best;
}

// ---- The beat ----

/** Hats as rules of the step and the bar, four of each kind, one after another: where they roll, how fast, and who is left out is another thing in each song. */
const HATS = [
  { name: "turns", of: (r) => { const at = r.pick(12, 13, 14); return [`n => n > ${at} ? roll(3) : n % 2 < 1`, `n => n > ${at} ? roll(6) : n % 2 < 1`, `n => n > ${at - 2} ? roll(3) : n % 4 < 1`, `n => n > ${at} ? roll(8) : n % 2 < 1`]; } },
  { name: "threes", of: (r) => { const by = r.pick("8 % 3", "16 % 3", "8 % 5", "12 % 5"); return [`n => n % ${by} < 1`, `n => n > 13 ? roll(4) : n % ${by} < 1`, `n => n > 11 ? roll(2) : n % ${by} < 1`, `n => n > 13 ? roll(6) : n % ${by} < 1`]; } },
  { name: "wanders", of: (r) => { const k = r.pick(1, 2, 3); return [3, 6, 8, 4].map((x, i) => `(n, b) => n === 4*b%16+${k} ? roll(${x}) : n%${i === 2 ? 4 : 2} < 1`); } },
  { name: "gap", of: (r) => { const k = r.pick(1, 2, 3), at = r.pick(15, 11, 7); return [`n => n % 4 !== ${k}`, `n => n === ${at} ? roll(6) : n % 4 !== ${k}`, `n => n === ${at} ? roll(3) : n % 4 !== ${k}`, `n => n === ${at} ? roll(8) : n % 2 < 1`]; } },
  { name: "few", of: (r) => { const at = r.pick(6, 7, 10, 12); return [`n => n % 4 < 1`, `n => n === ${at} ? roll(6) : n % 4 < 1`, `n => n === ${at} ? roll(3) : n % 2 < 1`, `n => n === ${at} ? roll(8) : n % 4 < 1`]; } },
  // (Sixteen is one more than three times five: so it goes on over the bar.)
  { name: "against", of: (r) => { const k = r.pick(3, 5); return [`(n, b) => (b + n) % ${k} < 1`, `(n, b) => n > 13 ? roll(3) : (b + n) % ${k} < 1`, `(n, b) => (2 * b + n) % 7 < 1`, `(n, b) => n > 12 ? roll(2) : (b + n) % ${k} < 1`]; } },
  { name: "soft", of: (r) => { const at = r.pick(6, 10, 14, 15); return [`n => n % 2 ? 0.35 : 1`, `n => n === ${at} ? roll(4) : n % 2 ? 0.35 : 1`, `n => n === ${at} ? roll(6) : n % 2 ? 0.5 : 1`, `n => n > 13 ? roll(3) : n % 2 ? 0.2 : 1`]; } },
];
const HANDS = [[5, "[8]"], [2, "[8, 28]"], [1, "[4, 12]"], [1, "[8, 24, 30]"], [1, "[8, 24, 27]"]];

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
// (Each of them is alone where it is quiet: there he stands at -14 to -20 LUFS, well under a blow. A harp rings on, through holes too, and needs less than it seems to.)
const LIGHT = [
  ["bell", '"glass"', 5, 60, 98, "", { level: -2 }], ["musicbox", "", 5, 67, 101, "", { level: -3 }], ["lead", "", 5, 60, 92, "", { level: -1.5, more: 'shape: "square", voices: 1' }], ["supersaw", "", 4, 55, 88, "", { level: -2.5 }], ["pluck", "", 5, 60, 98, "", { level: 1.5 }],
  ["harp", "", 5, 60, 98, "", { level: 1, row: "  .bright(1)" }], ["kanun", "", 5, 64, 94, "", { level: 7, row: "  .bright(0.9)" }], ["koto", "", 5, 60, 90, "", { level: 5, row: "  .bright(0.9)" }], ["harpsichord", "", 5, 57, 86, "", { level: -1 }], ["glockenspiel", "", 5, 72, 101, "", { level: -1.5 }], ["clavinet", "", 5, 55, 86, "", { level: -0.5 }],
].map((x) => Object.assign(x, { light: true }));
const SHADE = [
  ["bell", '"dark"', 4, 50, 91, "", { level: -2 }], ["epiano", "", 4, 48, 90, "", { level: -2 }], ["flute", "", 4, 60, 90, "", { level: -5 }], ["marimba", "", 4, 45, 88, "", { level: -2 }], ["oud", "", 3, 43, 76, "", { level: -1, row: "  .bright(0.5)" }], ["nylon", "", 4, 45, 84, "", { level: -2 }],
  ["trombone", "", 3, 43, 74, "", { level: -3 }], ["trumpet", "", 4, 56, 84, "shines", { level: -6 }], ["violin", "", 4, 57, 90, "sings", { level: -5 }], ["kora", "", 4, 48, 88, "", { level: -2 }], ["voice", '"oo"', 4, 52, 81, "sings", { level: -6 }], ["voice", '"ah"', 4, 52, 81, "sings", { level: -7 }], ["erhu", "", 4, 62, 90, "sings", { level: -6 }],
  ["piano", "", 4, 50, 92, "", { level: -3 }], ["vibraphone", "", 4, 53, 89, "", { level: -3 }], ["clarinet", "", 4, 52, 88, "sings", { level: -5 }], ["accordion", "", 4, 52, 88, "sings", { level: -8 }], ["shakuhachi", "", 4, 55, 84, "sings", { level: -5 }], ["sitar", "", 3, 48, 79, "", { level: -3 }], ["steelpan", "", 4, 60, 88, "", { level: -5 }],
];
const PADS = [['haze("dark")', 1], ['haze("strings")', 1], ['haze("air")', 1], ['tonewheels({ octave: 3 })', 1], ['voice("oh", { choir: true, octave: 3 })', 1], ['strings("viola", { octave: 3 })', 1], ['haze("warm")', 1], ['organ("principal", { octave: 3, level: -13 })', 1]];
/** A tune laid over somebody: as `seated` does it, and with what he is told besides. */
function sits(s, who, calls) {
  const x = seated(s, who, calls, s.keys), { level, more, row } = who[6];
  return { ...x, make: x.make.replace(/ \}\)$/, `, ${more ? `${more}, ` : ""}level: ${level} })`), tail: [...(who[5] ? [`  .means("${who[5]}")`] : []), ...(row ? [row] : [])] };
}

const KITS = ["tight", "machine", "tight-heavy", "tight", "dusty", "machine", "wide"];
const MODES = [["minor", [[1, 6, 1, 5], [1, 1, 6, 5], [1, 4, 6, 5], [6, 7, 1, 1], [1, 6, 4, 5], [1, 1, 4, 6]]], ["phrygian", [[1, 1, 2, 1], [1, 2, 1, 7], [1, 6, 2, 1]]], ["minor", [[1, 6, 1, 5], [1, 7, 6, 5], [4, 6, 1, 1], [1, 3, 6, 5]]], ["harmonic", [[1, 4, 5, 1], [1, 6, 4, 5], [1, 1, 6, 5]]], ["dorian", [[4, 5, 1, 1], [1, 4, 1, 5], [1, 7, 4, 1]]], ["minor", [[1, 1, 6, 7], [6, 5, 1, 1], [1, 4, 1, 5]]], ["hijaz", [[1, 2, 1, 7], [1, 1, 2, 1], [1, 4, 1, 2]]]];
const PACES = [142, 136, 150, 139, 146, 132, 144, 154], TONES = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"];

// ---- The song ----

/** Her tune in the place of a hook: one function that says all of it. (Each time a few of its lighter notes are others.) */
function hisHook(rand, his, calls) {
  const beats = calls === 2 ? 8 : 16, tale = his.tale(beats, { most: calls === 2 ? rand.int(7, 10) : rand.int(11, 16), grid: rand.pick(1 / 4, 1 / 4, 1 / 2) });
  if (tale.length < 4) return null;
  const m = line([], tale.map(([d, b]) => ({ plus: d, b })));
  return { motif: m, calls: [{ args: [] }], y: 0.9 };
}
/** The ways in which a song is made here: each is given the same things, and makes something else of them. */
const KINDS = { pair, finds, clocks, house };
/** Where in its bar an 808 lets go, always before the clap, and where it comes back. */
const RESTS = [[3 / 2, 5 / 2], [3 / 2, 5 / 2], [3 / 2, 3], [1, 5 / 2], [7 / 4, 5 / 2]];
/** So many good ones of a number are enough to choose from: each of them is a whole song, written out. */
const ENOUGH = 3;
let good = 0;
/** One candidate, or a word that there are enough. */
function write(rand, cards, words) {
  if (rand.seed.endsWith("/0")) good = 0;
  if (good >= ENOUGH) return { slip: "enough" };
  const s = made(rand, cards, words);
  if (judge(s).y !== null) good++;
  return s;
}
function made(rand, cards, words) {
  // (Of a song that somebody has brought these are its own.)
  const his = hers(), [mode, ways] = his ? [his.his.mode, [his.way]] : cards.mode, up = his ? [0, 0, 2].filter((x) => his.his.tonic + x < 12).at(-1) * (rand.chance(0.4) ? 1 : 0) : rand.pick(0, 0, 1, 2, 2, 3), tone = his ? his.his.tonic : rand.int(0, 11 - up), way = rand.pick(ways), key = (by) => `${TONES[tone + by]} ${mode}`;
  // (Who would have played the tune has a phrase of his own instead, in the gaps.)
  if (his?.mouth) his.bell = { who: ["lead", "supersaw"].includes(cards.lead[0]) ? LIGHT[0] : cards.lead, phrase: rand.fork("bell").pick([8, 12, 10, 8], [12, 10, 8, 10, 5], [10, 12, 15, 12], [8, 10, 12, 8, 5], [15, 12, 10, 12], [5, 8, 10, 12]) };
  if (his?.mouth) cards.lead = Object.assign(MOUTH(4, ["", { level: -3 }]), { light: true });
  // (Up, but not over the c, where the octaves are counted: all would fall by an octave there, and the bass that is right for one key lies too high in the other.)
  // (A tale has no rest in it: who listens would not know how long she is silent. It is held instead.)
  const held = (m) => line(m.inputs, m.kept.reduce((all, x) => { if (x.rest && all.length) all[all.length - 1] = { ...all.at(-1), b: all.at(-1).b + x.b }; else if (!x.rest) all.push({ ...x }); return all; }, []));
  const tools = {
    way, other: up ? key(up) : null, keys: [key(0), ...(up ? [key(up)] : [])], hats: cards.hats.of(rand.fork("hats")), hands: weighed(rand, HANDS), sits, wave, goesTo,
    // (Where the 808 lets go and comes back: in a song that somebody has brought where the fewest words are.)
    rests: his ? his.holes(RESTS, rand.fork("rests")) : rand.fork("rests").pick(RESTS),
    head: { bpm: his ? his.bpm : cards.pace + rand.int(-3, 3), key: key(0), meter: 4, room: [dec(rand.int(12, 46) / 10), dec(rand.int(2, 7) / 10)], echo: [rand.pick(3 / 4, 3 / 4, 1 / 2, 1), dec(rand.int(32, 48) / 100)] },
    hook: (rand, single, calls) => { const own = his && hisHook(rand, his, calls); if (own) return own; const h = sings(rand, way, false, single); if (!h) return null; const all = new Map(), other = (m) => { if (!all.has(m)) all.set(m, held(m)); return all.get(m); }; return { ...h, motif: other(h.motif), fall: h.fall && other(h.fall), calls: h.calls.map((c) => (c.m ? { ...c, m: other(c.m) } : c)) }; },
  };
  // (Who claps on two and on four has the hole round the first of them.)
  if (tools.hands === "[4, 12]") tools.rests = [1 / 2, 3 / 2];
  return KINDS[cards.kind](rand, cards, words, tools);
}

/** How good it is, as far as that can be told by who has not heard it. */
const judge = (s) => (s.slip ? { y: null, why: s.slip, soft: false } : unfit(s, { seats: s.seats, commits: [12, 40], seconds: [105, 215], over: s.kind ? null : 4, aside: ["hole"] }) ?? { y: 0.85 * s.y + 0.15 * Math.min(1, new Set(s.commits.map((c) => c.what)).size / 10), why: "", soft: false });

export default endless({
  genre: "trap", plain: PLAIN_HERE, named: NAMED_HERE, write, judge,
  packs: { kind: Object.keys(KINDS), pair: ANSWERS, thread: THREADS, lead: LIGHT, second: SHADE, pad: PADS, kit: KITS, hats: HATS, mode: MODES, pace: PACES },
  counts: { kind: 6, pair: 2, lead: 4, second: 1.5, hats: 1.5, kit: 1, mode: 1, pace: 0.5, pad: 0.5 },
  redraw: [[16, ["lead", "second", "pair"]], [30, ["mode", "pace"]], [90, ["kind"]]],
});
