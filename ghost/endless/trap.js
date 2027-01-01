// Trap without end. Two lines one can hum carry it: a hook, whole after two bars, and an 808 that is a tune as well. Of neither a note is drawn by itself: the rhythms are
// written by hand, the way through the steps follows a shape, and who strikes follows who is struck: the kick stands where the 808 does. In every blow somebody shines.

import { endless } from "./endless.js";
import { Held, grounded, raised, seated, unfit } from "./held.js";
import { dec, num, weighed, wrapped } from "./deal.js";
import { NAMED_HERE, PLAIN_HERE, THREADS } from "./trap-threads.js";
import { sung } from "./tune.js";

// ---- Lines as functions ----

/** What a note of a function is: a step (`plus`), one that hangs on an input (`k`, and perhaps on another, `and`), or a rest; for `b` beats, and with `more` said of it. */
const value = ({ k, and, plus = 0 }, env) => (k ? env[k] : 0) + (and ? env[and] : 0) + plus;
const text = ({ rest, k, and, plus = 0, b, more }) => `[${rest ? "rest" : k ? `${k}${and ? ` + ${and}` : ""}${plus ? ` ${plus < 0 ? "-" : "+"} ${Math.abs(plus)}` : ""}` : plus}, ${num(b)}${more ? `, ${more}` : ""}]`;
/** A line as a function with inputs, as `Held` wants a motif. `turned(rand)` is another one of the same name, with one note of it elsewhere. */
function line(inputs, notes, name = "") {
  return {
    name, inputs,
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

/** Hats as functions of the step and the bar: what stands in the text, and what they are asked one after another. Where they roll moves, or how fast. */
const HATS = [
  { code: "const tick = (every = 2, rolls = 3) =>\n  (n, bar) => bar % 2 && n > 13\n    ? roll(rolls, 1) : n % every === 0 && 1", asks: ["", "2, 6", "1, 4", "2, 8"] },
  { code: "const tick = (from = 14, rolls = 3) =>\n  (n, bar) => bar % 2 && n >= from\n    ? roll(rolls, 1) : n % 2 === 0 && 1", asks: ["", "12", "12, 6", "10, 4"] },
  { code: "const tick = (rolls = 3) => n =>\n  n > 13 ? roll(rolls, 1) : n % 8 % 3 === 0 && 1", asks: ["", "6", "4", "8"] },
  { code: "const tick = (rolls = 3) => (n, bar) =>\n  n === 4 * (bar % 4) + 2\n    ? roll(rolls, 1) : n % 2 === 0 && 1", asks: ["", "6", "8", "4"] },
  { code: "const tick = (rolls = 3) => n =>\n  n === 15 ? roll(rolls, 1) : n % 4 !== 1 && 1", asks: ["", "6", "2", "8"] },
  { code: "const tick = (every = 4, rolls = 3) =>\n  (n, bar) => bar % 2 && n === 12\n    ? roll(rolls, 1) : n % every === 0 && 1", asks: ["", "2", "2, 6", "1, 6"] },
];
const HANDS = [[5, "[8]"], [2, "[8, 28]"], [1, "[4, 12]"]];
/** The rows of a beat as it is now. */
function strokes(s, hats) {
  const { kick, hands, hat, filter, open } = s.b, rows = [];
  if (kick) rows.push(`  .kick(${Array.isArray(kick) ? `[${kick.join(", ")}]` : kick})`);
  if (hands) rows.push(`  .clap(${hands})`, `  .snare(${hands})`);
  if (hats && hat !== null) rows.push(`  .hat(tick(${hat}))`);
  if (hats && open) rows.push("  .open([14])");
  if (filter) rows.push(`  .filter(${filter})`);
  return rows.length ? rows.join("\n") : "  .kick([])";
}

// ---- Who there is ----

/** Each: how he is asked for, his octave, from where to where he is good (midi), how he is meant; and how loud he stands, what else he is told, and a row behind him. */
const LIGHT = [
  ["bell", '"glass"', 5, 60, 98, "", { level: -6 }], ["musicbox", "", 5, 67, 101, "", { level: -5 }], ["lead", "", 4, 55, 92, "", { level: -8, more: 'shape: "square", voices: 1' }], ["supersaw", "", 4, 52, 88, "", { level: -9 }], ["pluck", "", 5, 58, 98, "", { level: -6 }],
  ["harp", "", 4, 55, 98, "", { level: 0, row: "  .bright(0.6)" }], ["kanun", "", 5, 62, 94, "", { level: 0, row: "  .bright(0.8)" }], ["koto", "", 4, 55, 88, "", { level: -2, row: "  .bright(0.5)" }], ["vibraphone", "", 5, 65, 89, "", { level: -3 }], ["piano", "", 5, 60, 98, "", { level: -3 }],
].map((x) => Object.assign(x, { light: true }));
const SHADE = [
  ["bell", '"dark"', 4, 50, 91, "", { level: -2 }], ["epiano", "", 4, 48, 90, "", { level: -2 }], ["flute", "", 4, 60, 90, "", { level: -5 }], ["marimba", "", 4, 45, 88, "", { level: -2 }], ["oud", "", 3, 43, 76, "", { level: -1, row: "  .bright(0.5)" }], ["nylon", "", 4, 45, 84, "", { level: -2 }],
  ["trombone", "", 3, 43, 74, "", { level: -3 }], ["trumpet", "", 4, 56, 84, "shines", { level: -6 }], ["violin", "", 4, 57, 90, "sings", { level: -5 }], ["kora", "", 4, 48, 88, "", { level: -2 }], ["voice", '"oo"', 4, 52, 81, "sings", { level: -6 }], ["voice", '"ah"', 4, 52, 81, "sings", { level: -7 }], ["erhu", "", 4, 62, 90, "sings", { level: -6 }],
];
/** Who says the hook slowly when nobody strikes. */
const SLOW = [["voice", '"oo"', 4, 50, 81, "aches", { level: -6 }], ["voice", '"ah"', 4, 50, 81, "aches", { level: -7 }], ["voice", '"eh"', 4, 52, 81, "sings", { level: -7 }], ["violin", "", 4, 57, 90, "aches", { level: -6 }], ["strings", '"cello"', 3, 40, 72, "aches", { level: -7 }], ["ney", "", 4, 57, 88, "sings", { level: -6 }], ["flute", "", 4, 60, 90, "aches", { level: -6 }], ["trumpet", "", 4, 56, 84, "aches", { level: -7, more: 'mute: "harmon"' }], ["horn", "", 3, 45, 74, "sings", { level: -5 }]];
const PADS = [['haze("dark")', 1], ['haze("strings")', 1], ['haze("air")', 1], ['tonewheels({ octave: 3 })', 1], ['voice("oh", { choir: true, octave: 3 })', 1], ['strings("viola", { octave: 3 })', 1]];
/** A tune laid over somebody: as `seated` does it, and with what he is told besides. */
function sits(s, who, calls) {
  const x = seated(s, who, calls, s.keys), { level, more, row } = who[6];
  return { ...x, make: x.make.replace(/ \}\)$/, `, ${more ? `${more}, ` : ""}level: ${level} })`), tail: [...(who[5] ? [`  .means("${who[5]}")`] : []), ...(row ? [row] : [])] };
}

const KITS = ["tight", "machine", "tight-heavy", "tight", "dusty", "machine", "wide"];
const MODES = [["minor", [[1, 6, 1, 5], [1, 1, 6, 5], [1, 4, 6, 5], [6, 7, 1, 1], [1, 6, 4, 5], [1, 1, 4, 6]]], ["phrygian", [[1, 1, 2, 1], [1, 2, 1, 7], [1, 6, 2, 1]]], ["minor", [[1, 6, 1, 5], [1, 7, 6, 5], [4, 6, 1, 1], [1, 3, 6, 5]]], ["harmonic", [[1, 4, 5, 1], [1, 6, 4, 5], [1, 1, 6, 5]]], ["dorian", [[4, 5, 1, 1], [1, 4, 1, 5], [1, 7, 4, 1]]], ["minor", [[1, 1, 6, 7], [6, 5, 1, 1], [1, 4, 1, 5]]], ["hijaz", [[1, 2, 1, 7], [1, 1, 2, 1], [1, 4, 1, 2]]]];
const PACES = [142, 136, 150, 139, 146, 132, 144, 154], SLOWER = [104, 112, 98, 108], TONES = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"];

// ---- Forms ----

/** Each is a script of its own, scene after scene; what has a `?` is left out where time is short, and `*` is pressed on until it is nearly over. */
const FORMS = {
  mail: "open blow press press? verse slowly only hole blow press press learn? alone slowly? rise hole blow body press press* undo last",
  stop: "open join? rise wrong blow press lean verse? alone hole blow press body slowly rise hole blow learn? press press* undo last",
  count: "open blow press count count low_ hole blow back press body alone count count count hole blow back press press* undo last",
  few: "open duo press duo? alone hole duo lean slowly hole blow press press* only last",
  once: "blow press lean press? undo alone slowly hole blow body press verse? rise hole blow learn? press press* last",
  breath: "open blow press press? alone hole under under under under only hole blow body press press* undo last",
  revert: "open blow press join2 press? gone gone gone gone oops revert press learn? alone slowly? rise hole blow body press* undo last",
  slow: "open blow press lean alone join? hole blow press body slowly hole blow press press* undo last",
};
const ENDS = ["home", "typed", "answer", "bass", "cut", "home", "next"];

/** A song of this genre: besides what any has, how its beat stands just now, and how it stands in a blow. */
class Trap extends Held {
  keeps() { return { ...super.keeps(), b: { ...this.b }, blowing: { ...this.blowing }, turn: this.turn }; }
  revert(k) { super.revert(k); this.b = { ...this.b }; this.blowing = { ...this.blowing }; return this; }
  spare() { return ["yell", "pad", "slow"].map((id) => () => this.loses(id)); }
}

/** One candidate: a whole song, as long as it means to be. */
function write(rand, cards, words) {
  const s = new Trap(rand, cards, words), { form } = cards, [mode, ways] = cards.mode, few = form === "few";
  s.head = { bpm: (form === "slow" ? rand.pick(SLOWER) : cards.pace) + rand.int(-3, 3), key: `${rand.pick(TONES)} ${mode}`, meter: 4, room: [dec(rand.int(12, 46) / 10), dec(rand.int(2, 7) / 10)], echo: [rand.pick(3 / 4, 3 / 4, 1 / 2, 2 / 3, 1), dec(rand.int(32, 48) / 100)] };
  s.keys = [s.head.key]; s.way = rand.pick(ways); if (few) s.peak = [-13.5, -8.5];
  for (const x of ["tick", ...WAYS_OF_808.map(([, name]) => name), "stay", "sink", "yell", "it"]) s.names.add(x);
  // ---- What it is about ----
  const h = sings(rand.fork("tune"), s.way, few);
  if (!h) return Object.assign(s, { slip: "no hook", seats: [], y: 0 });
  s.motif = h.motif; s.motif.name = s.name("motif"); if (h.fall) h.fall.name = s.name("second");
  // (A song that hangs on one number: what is sung, the roots and the second kick all go by it. It goes down three steps at most, and up two.)
  const counts = form === "count", base = rand.int(7, 9), named = counts ? s.name("number") : null, W = (c) => (counts && !c.rest ? { wrap: "sink", of: c } : c);
  if (counts) { s.numbers = { [named]: base }; s.helpers = { ...s.helpers, sink: { code: `const sink = (line) => up(line, ${named} - ${base})`, of: (x) => x.map(([n, b]) => [n === null ? null : n + s.numbers[named] - base, b]) } }; }
  const ask = h.calls, lead = sits(s, cards.lead, ask), dark = !cards.lead.light, light = dark ? sits(s, cards.light, ask) : null, slow = sits(s, cards.slow, ask.slice(0, 2).map((c) => ({ wrap: "slow", of: c })));
  const names = { lead: s.name("lead"), light: dark ? s.name("lead") : null, slow: s.name("voice"), pad: s.name("voice"), low: s.name("low"), beat: s.name("drums"), tin: s.name("drums") };
  const sing = (calls = lead.calls, more = []) => s.put({ id: "lead", name: names.lead, ...lead, calls: calls.map(W), tail: [...lead.tail, ...more], loud: 0.15 });
  const shine = (calls = light.calls) => s.put({ id: "light", name: names.light, ...light, calls: calls.map(W), loud: 0.08 });
  const slowly = (calls = slow.calls) => s.put({ id: "slow", name: names.slow, ...slow, calls: calls.map(W), loud: 0.1 });
  const pad = () => s.put({ id: "pad", name: names.pad, make: cards.pad[0], way: true, needs: counts ? ["sink"] : [], rows: () => (counts ? "  .play(sink(way.map(at => chord(at))))" : "  .play(way.map(at => chord(at)))"), loud: 0.1 });
  // ---- The 808 ----
  const roots = counts ? grounded(s.way.map((r) => r - 3), s.keys).map((r) => r + 3) : grounded(s.way, s.keys), one = weighed(rand, WAYS_OF_808.map((x) => [x[0], x])), two = rand.pick(WAYS_OF_808.filter((x) => x !== one)), styles = [bass(rand, few ? STILL : one), bass(rand, two)];
  const make = `sub808({ drive: ${dec(rand.int(18, 34) / 10)}, ring: ${dec(rand.int(13, 24) / 10)} })`, lows = (x) => x.get("low").calls.flatMap((c) => x.given(c)).map(([d]) => d).filter((d) => d !== null);
  const goes = (style, leap) => roots.map((r) => ({ m: style, args: leap === undefined || !style.far ? [r] : [r, leap] })), low = (calls) => { s.put({ id: "low", name: names.low, octave: 1, make, place: "after", calls: calls.map(W), lows, loud: few ? 0.9 : 0.8, tail: [] }); s.turn = calls; };
  /** The kick stands where the 808 is struck; in a song of a number the second one goes by that. */
  const feet = (more = []) => { const own = s.turn[0].m?.hits ?? [0, 10]; if (counts) { const k = (own.find((x) => x > 4) ?? 10) - base; return `n => n === 0 || n === ${named}${k ? ` ${k < 0 ? "-" : "+"} ${Math.abs(k)}` : ""}`; } const all = [...own, ...(more.length ? [...own.map((x) => x + 16), ...more.map((x) => x + 16)] : [])]; return [...new Set(all)].sort((a, b) => a - b); };
  // ---- The beat ----
  let blows = 0;
  const hats = cards.hats, alone = ["dusty", "wide"].includes(cards.kit), hands = weighed(rand, HANDS);
  s.b = { kick: null, hands: null, hat: null, filter: null, open: false }; s.turn = goes(styles[0]); s.blowing = { kick: feet(), hands, hat: hats.asks[0], filter: null, open: false };
  const dry = () => few && !blows, beat = (b) => {
    s.b = { ...b, ...(dry() && { hat: null }) }; b = s.b; s.put({ id: "beat", name: names.beat, make: `drums("${cards.kit}")`, place: "after", fn: (x) => (!alone && x.b.hat !== null ? hats.code : ""), rows: (x) => strokes(x, !alone), loud: b.kick && !b.filter ? 0.8 : 0.25, tail: [] });
    if (alone) { if (b.hat === null) s.off("tin"); else s.put({ id: "tin", name: names.tin, make: 'drums("tight")', place: "after", fn: () => hats.code, rows: (x) => `  .hat(tick(${x.b.hat}))${x.b.open ? "\n  .open([14])" : ""}`, loud: 0.05, tail: [] }); }
  };
  const quiet = (...but) => { for (const v of s.voices) if (!but.includes(v.id)) s.off(v.id); };

  // ---- What he can do in a blow ----
  let hat = 0, learned = false, raisedBy = 0;
  const used = new Set(), struck = () => { s.blowing.kick = feet(s.more ?? []); beat(s.blowing); };
  const moves = {
    hats: () => { if (dry()) return null; hat = (hat + 1) % hats.asks.length; s.blowing.hat = hats.asks[hat]; beat(s.blowing); return "press"; },
    faster: () => { if (dry() || used.has("faster")) return null; used.add("faster"); hat = (hat + 1) % hats.asks.length; Object.assign(s.blowing, { hat: hats.asks[hat], open: true }); beat(s.blowing); return "press"; },
    feet: () => { if (counts || s.more) return null; s.more = [rand.pick(14, 13, 12, 14)]; struck(); return "press"; },
    lean: () => { const style = s.turn[0].m; if (!style?.far || used.has("lean")) return null; used.add("lean"); low(goes(style, rand.pick(LEAPS.filter((x) => x !== style.inputs[1][1])))); return "lean"; },
    other: () => { if (few || used.has("other") || blows < 2) return null; used.add("other"); low(goes(styles[1])); struck(); return "lean"; },
    talk: () => { if (used.has("talk")) return null; used.add("talk"); const word = rand.pick("yeah", "what", "no", "ay", "go", "hey"); s.put({ id: "yell", name: "yell", make: `shout(["${word}"])`, rows: () => `  .play([[rest, ${few ? 15 : 7}], [1, 1]])`, loud: 0.05, tail: [] }); return "press"; },
    high: () => { if (raisedBy || blows < 2) return null; raisedBy = 2; sing(lead.calls.map((c) => raised(c, 2))); return "high"; },
    light: () => { if (!dark || used.has("light") || !s.playing("light")) return null; used.add("light"); shine(light.calls.map((c) => raised(c, 2))); return "light"; },
    learn: () => {
      // (His hook where it lies for an 808: by octaves, all of it over 41 Hz and not far up.)
      if (learned || blows < 2) return null;
      const style = styles[0], fit = [-7, -14, 0].find((by) => [ask[0], ask[2]].flatMap((c) => s.given(raised(c, by))).every(([d]) => d === null || (s.deep(d) >= 28 + (counts ? 5 : 0) && s.deep(d) <= 58)));
      if (fit === undefined) return null;
      learned = true; const down = (c) => (fit ? raised(c, fit) : c); low([down(ask[0]), { m: style, args: [roots[1]] }, down(ask[2]), { m: style, args: [roots[3]] }]); return "learn";
    },
    body: () => { const now = s.motif.turned(rand); if (!now || used.has("body")) return null; used.add("body"); s.motif = now; return "body"; },
    // (For who has hardly anything: the hook said to its half, and the rest left out.)
    less: () => { if (!dry() || used.has("less")) return null; used.add("less"); sing(lead.calls.slice(0, 2)); return "press"; },
  };
  s.deep = (d) => { const was = s.voices, v = { octave: 1, id: "deep", is: "on", lows: () => [d] }; s.voices = [v]; const { low: m } = s.reach(); s.voices = was; return m; };
  const press = (wanted) => { const order = wanted ? [wanted, "hats"] : dry() ? rand.shuffle(["talk", "body", "feet", "less"]) : rand.shuffle(["hats", "hats", "faster", "feet", "lean", "other", "talk", "high", "light"]); for (const x of order) { const what = moves[x](); if (what) { s.say(what, 4); return; } } };

  // ---- Scenes ----
  const lasts = rand.between(122, 166), nearly = () => s.time > lasts - 22, hole = () => { s.heat = 0.4; quiet(); s.hush = rand.pick(5 / 2, 3, 7 / 2); s.say("hole", 1); };
  const blow = (what, bars) => {
    blows++; if (counts) s.numbers[named] = base; s.heat = blows === 1 && !few ? 0.95 : 1; raisedBy = 0; sing(); if (dark) shine(used.has("light") ? light.calls.map((c) => raised(c, 2)) : light.calls);
    if (!s.get("low") || s.turn[0].m === undefined) low(goes(blows > 2 && used.has("other") ? styles[1] : styles[0])); else s.on("low");
    s.blowing.kick = feet(s.more ?? []); beat(s.blowing); if (blows > 2) { if (rand.chance(0.6)) slowly(); if (rand.chance(0.5)) pad(); s.on("yell"); } s.say(what, bars, { drop: true });
  };
  let good = 0, gone = 0, held = 0;
  const scene = {
    open: () => { s.heat = 0.45; sing(lead.calls, ["  .filter(t => 0.5 + t / 2)"]); s.say("open", 4); },
    join: () => { s.heat = 0.45; pad(); s.say("join", 4); },
    join2: () => { pad(); s.say("join", 4); good = s.commits.length - 1; },
    blow: () => { blow("blow", 4); good = s.commits.length - 1; },
    wrong: () => { blow("wrong", 1); hole(); },
    press: () => press(), lean: () => press("lean"), learn: () => press("learn"), body: () => press("body"),
    verse: () => { quiet("low"); s.heat = 0.5; beat({ ...s.blowing, kick: null, open: false }); pad(); s.say("verse", 4); },
    slowly: () => { quiet(); s.heat = 0.42; slowly(); pad(); s.say("slowly", 4); },
    alone: () => { quiet("lead"); s.heat = 0.42; sing(); s.say("alone", 4); },
    only: () => { quiet("lead"); s.heat = 0.42; sing(lead.calls.slice(0, 2)); s.say("alone", 2); },
    low_: () => { quiet("low"); s.heat = 0.55; s.on("lead"); s.say("alone", 2); },
    rise: () => { quiet("lead"); s.heat = 0.42; beat({ kick: "n => n % 4 === 0", hands: null, hat: null, filter: "t => 0.2 + t / 2", open: false }); s.say("rise", 2); s.off("lead"); beat({ kick: "n => n < 8 ? n % 2 === 0 : 0.6", hands: null, hat: null, filter: "t => 0.5 + t / 3", open: false }); s.say("roll", 1); },
    hole,
    count: () => { const to = s.numbers[named] - 1; if (to < base - 3) return; s.numbers[named] = to; s.heat = Math.max(0.42, s.heat - 0.18); if (s.heat < 0.6) { s.off("light", "yell"); if (s.playing("beat")) beat({ ...s.blowing, kick: null, open: false }); } s.say("count", 4); },
    back: () => { if (rand.chance(0.5)) { s.numbers[named] = base + rand.pick(1, 2); s.say("count", 4); s.numbers[named] = base; s.say("again", 4); } },
    duo: () => { const fresh = s.commits.at(-1).what === "hole"; s.heat = 0.9; sing(); low(goes(styles[0])); if (used.has("duo")) { beat(s.blowing); if (dark) shine(); } used.add("duo"); s.say("join", 4, { drop: fresh || s.commits.length === 1 }); },
    under: () => {
      if (!held) { const at = s.deep(1) >= 28 ? 1 : 2; quiet(); s.heat = 0.95; beat({ ...s.blowing }); const [kind, into] = rand.pick(["water", "growl"], ["deep", "tear"], ["hollow", "growl"], ["yoi", "grind"]), much = rand.pick(4, 5, 6), waves = rand.pick(7, 9, 11); s.put({ id: "it", name: "it", make: `wobble("${kind}", { into: "${into}", sub: 1, octave: ${at} })`, place: "after", octave: at, lows: () => [1], rows: () => `  .play([[1, 64]])\n  .rate(t => 1/4 + ${much} * t * Math.abs(Math.sin(${waves} * t)))\n  .open(t => 1.4 * t - 0.8)\n  .into(t => t * t)`, loud: 0.9, tail: [] }); s.say("under", 4, { drop: true }); }
      else if (held === 1) { moves.hats(); s.say("under", 4); }
      else if (held === 2) { sing(lead.calls.slice(0, 2)); s.say("under", 4); }
      else { s.heat = 1; sing(); if (dark) shine(); moves.hats(); s.say("under", 4); }
      held++; if (held === 4) s.off("it");
    },
    gone: () => {
      // (Somebody cleans up, and it gets poorer each time.)
      const steps = [() => { sing(ask.map(() => ask[0]).map((c) => (lead.calls[0].wrap ? raised(c, lead.calls[0].args[0]) : c))); s.off("light"); }, () => { low(goes(styles[0]).map((c) => ({ ...c, args: [roots[0]] }))); s.off("pad"); }, () => beat({ kick: [0], hands: s.blowing.hands, hat: null, filter: null, open: false }), () => { s.off("low"); sing(lead.calls.slice(0, 1).concat({ rest: 4 })); }];
      s.heat = [0.85, 0.75, 0.6, 0.5][gone]; steps[gone++](); s.say("undo", 2);
    },
    oops: () => { quiet(); s.heat = 0.4; s.hush = 3; s.say("oops", 1); },
    revert: () => { s.revert(good); s.heat = 1; s.say("revert", 4, { drop: true }); },
    undo: () => { for (const [i, id] of ["yell", "slow", "pad", "light", "low"].filter((x) => s.playing(x)).slice(-2).entries()) { s.off(id); s.heat = [0.6, 0.5][i]; if (id === "low") beat({ ...s.blowing, kick: null, open: false }); s.say("undo", 4); } },
    last: () => {
      const { ends } = cards;
      quiet("lead"); s.heat = 0.4;
      if (ends === "typed") { sing(); s.say("alone", 2); s.typing("lead", 2); }
      else if (ends === "answer") { sing(lead.calls.slice(0, 2)); s.say("alone", 2); s.off("lead"); slowly(slow.calls.slice(0, 1)); s.say("last", 2); }
      else if (ends === "bass") { s.off("lead"); low(goes(styles[0])); s.get("low").tail = ["  .filter(t => 0.7 - 0.5 * t)"]; s.say("last", 4); }
      else if (ends === "cut") { s.heat = 1; s.on("low"); beat(s.blowing); sing(); s.hush = 3; s.say("again", 1); quiet("lead"); s.heat = 0.4; sing(lead.calls.slice(0, 1).concat({ rest: 4 })); s.say("last", 2); }
      else if (ends === "next") { sing(lead.calls.slice(0, 1).concat({ rest: 4 })); s.say("last", 4); }
      else { sing(lead.calls, ["  .filter(t => 0.9 - 0.55 * t)"]); s.say("last", 4); }
    },
  };
  const script = FORMS[form].split(" "), must = script.filter((x) => !/[?*]$/.test(x)).length;
  for (const [i, said] of script.entries()) {
    const name = said.replace(/[?*]$/, ""), before = script.slice(0, i).includes(name);
    if (said.endsWith("*")) { for (let k = 0; k < 7 && !nearly() && s.commits.length < 30; k++) press(k === 1 && !learned ? "learn" : undefined); continue; }
    // (What may be left out is, where the time that is gone is more than its share.)
    if (said.endsWith("?") && (s.time / lasts > (i / script.length) * 1.05 || must + s.commits.length - i > 31)) continue;
    if (name in scene) scene[name](before);
  }
  s.stays(["open", "alone", "verse", "slowly", "last"], 112);
  return Object.assign(s, { seats: [lead, slow, ...(light ? [light] : [])], y: h.y });
}

/** How good it is, as far as that can be told by who has not heard it. */
const judge = (s) => (s.seats.length ? unfit(s, { seats: s.seats, commits: [15, 34], seconds: [105, 205], over: s.cards.form === "few" ? 3 : 4.5, aside: ["hole", "wrong", "oops"] }) : { y: null, why: s.slip, soft: false }) ?? { y: 0.75 * s.y + 0.15 * (1 - Math.abs(s.time - 145) / 120) + 0.1 * Math.min(1, new Set(s.commits.map((c) => c.what)).size / 12), why: "", soft: false };

export default endless({
  genre: "trap", plain: PLAIN_HERE, named: NAMED_HERE, write, judge,
  packs: { thread: THREADS, form: Object.keys(FORMS), lead: [...LIGHT, ...SHADE], light: LIGHT, slow: SLOW, pad: PADS, kit: KITS, hats: HATS, mode: MODES, pace: PACES, ends: ENDS },
  counts: { lead: 4, form: 3, hats: 1.5, slow: 1.5, light: 1, kit: 1, mode: 1, pace: 0.5, ends: 0.5, pad: 0.5 },
  redraw: [[20, ["lead", "slow", "light"]], [40, ["mode", "pace", "ends"]], [70, ["form"]]],
});
