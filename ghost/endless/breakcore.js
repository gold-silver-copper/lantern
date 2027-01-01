// A producer of breakcore. He holds a song in his head: a motif and who plays it, a break and the knives for it, a bass, a story; does one thing after
// another to it, and writes the whole text down after each. What he has written is JavaScript like any other program's, and his commits are what is
// other in it than before. The same number is the same song for ever; he runs nothing, and what he judges he judges by what he has in his head.

import { MOUTH, hers } from "./his.js";
import { pitch, readKey } from "../../music/song.js";
import { KITS, KNIVES, parts, phrase, played, recorded, roll, rowed, straight } from "./cuts.js";
import { WIDE, dec, num, some, weighed, wrapped } from "./deal.js";
import { endless } from "./endless.js";
import { Held, grounded, raised, seated, unfit } from "./held.js";
import { bars as barsOf, lived } from "./pair.js";
import { FAMILIES, PACTS, pact } from "./breakcore-pacts.js";
import { THREADS } from "./breakcore-threads.js";
import { motif } from "./tune.js";

// ---- Who there is ----

/** Who can have the tune: how he is asked for, his octave, from where to where he is good (midi), and how he is meant. */
const LEADS = [
  ["piano", "", 4, 48, 96], ["erhu", "", 4, 62, 93, "sings"], ["koto", "", 4, 50, 88], ["harp", "", 4, 45, 96], ["harpsichord", "", 4, 48, 86], ["theremin", "", 4, 52, 88, "aches"], ["violin", "", 4, 57, 96, "sings"], ["cello", "", 3, 40, 74, "sings"],
  ["flute", "", 5, 60, 96], ["shakuhachi", "", 4, 55, 84, "aches"], ["trumpet", "", 4, 55, 84, "shines"], ["clarinet", "", 4, 52, 88, "sings"], ["bell", '"dark"', 4, 50, 91], ["bell", '"glass"', 5, 62, 100], ["musicbox", "", 5, 67, 103], ["vibraphone", "", 4, 53, 89], ["epiano", "", 4, 45, 90],
  ["organ", '"reed"', 4, 48, 86], ["accordion", "", 4, 50, 90, "sings"], ["nylon", "", 4, 45, 84], ["kora", "", 4, 48, 88], ["steelpan", "", 5, 60, 91], ["ney", "", 4, 57, 88, "aches"], ["sitar", "", 3, 48, 79], ["lead", "", 4, 48, 91], ["supersaw", "", 4, 48, 88], ["stab", '"rave"', 4, 48, 82], ["marimba", "", 4, 45, 91],
];
/** Who sings or answers; those with a mouth stay under 86. */
const SECONDS = [
  ["singer", '"soprano"', 4, 60, 83, "aches"], ["singer", '"alto"', 4, 53, 76, "sings"], ["singer", '"tenor"', 3, 48, 71, "sings"], ["voice", '"ah"', 4, 50, 82, "aches"], ["voice", '"oh"', 4, 48, 80, "sings"], ["voice", '"oo"', 4, 50, 82, "aches"], ["witch", "", 4, 48, 80], ["strings", '"viola"', 4, 50, 84, "sings"],
  ["strings", '"cello"', 3, 40, 70, "aches"], ["oboe", "", 4, 58, 86, "aches"], ["horn", "", 3, 45, 74, "sings"], ["pluck", "", 4, 45, 90], ["glockenspiel", "", 5, 72, 103], ["gaida", "", 4, 57, 84],
];
const PADS = [["haze", '"strings"'], ["haze", '"air"'], ["haze", '"dark"'], ["haze", '"warm"'], ["strings", '"viola", { octave: 3 }'], ["choir", "{ octave: 3, singers: 3 }"], ["organ", '"principal", { octave: 3 }'], ["monks", "{ singers: 2, undertone: false }"], ["voice", '"oh", { choir: true, octave: 3 }']];
const SCREAMS = [["shriek", 4, 84], ["growl", 2, 55], ["fry", 3, 66], ["howl", 3, 74]];
const WUBS = [["growl", "tear"], ["yoi", "tear"], ["deep", "growl"], ["bark", "yoi"], ["talk", "grind"]];
/** Chords to go over: what a minor tune likes, what a major one does, and one that leans on its second step. */
const WAYS = {
  minor: [[1, 6, 3, 7], [1, 6, 4, 5], [1, 7, 6, 5], [6, 7, 1, 1], [1, 3, 7, 6], [4, 1, 5, 1], [1, 1, 6, 7], [6, 4, 1, 5], [1, 4, 6, 5], [4, 6, 1, 7]],
  major: [[1, 5, 6, 4], [4, 5, 3, 6], [6, 4, 1, 5], [1, 3, 4, 5], [2, 5, 1, 6], [4, 1, 2, 6]],
  second: [[1, 2, 7, 1], [1, 1, 2, 1], [1, 7, 2, 1], [1, 2, 3, 2], [4, 2, 1, 1]],
};
const MODES = [["minor", "minor"], ["harmonic", "minor"], ["phrygian", "second"], ["dorian", "minor"], ["major", "major"], ["minor", "minor"], ["hijaz", "second"], ["lydian", "major"], ["harmonic", "minor"], ["mixolydian", "major"], ["minor", "minor"], ["pelog", "second"], ["phrygian", "second"], ["hicaz", "second"]];
// ---- A song with a break in it ----

/** In the middle of it, `brk`: the break, `{ name, b, p, knives, names, cut, filter, bars, is }`. */
class Broken extends Held {
  brk = null;
  middle() {
    const { brk } = this;
    if (!brk || brk.is === "gone") return [];
    if (brk.cut.lives) return [`${recorded(brk.b, brk.name)}\n${brk.cut.lives()}\n${brk.name}.play(${brk.cut.code()})${brk.filter ? `.filter(${brk.filter})` : ""}`];
    return [recorded(brk.b, brk.name), [...brk.cut.uses.map((k) => KNIVES[k].code(brk.names[k])), `${brk.name}.play(\n${brk.cut.code(brk.names)}\n)${brk.filter ? `.filter(${brk.filter})` : ""}`].join("\n")];
  }
  stops() { const more = this.brk?.is === "off" && this.brk.cut.lives ? (this.pact?.others ?? []).map((n) => `${n}.stop()`) : []; return [...super.stops(), ...(this.brk?.is === "off" ? [`${this.brk.name}.stop()`, ...more] : [])]; }
  /** Whether the bass has ears, and is there. */
  get hearing() { const low = this.get("low"); return !!low?.style?.lives && low.is !== "gone"; }
  needs(v) { return v.id === "lead" && ((!!this.brk?.cut.lives && this.brk.is !== "gone") || this.hearing); }
  spare() {
    const { brk } = this, one = (id) => () => this.loses(id);
    return [
      () => brk?.is === "off" && !this.hearing && !!(brk.is = "gone"), one("pre2"), one("pre"), one("tops"), one("pad"), one("guest"),
      // (Of four bars of cuts the first and the last will do.)
      () => { if (brk?.is !== "on" || !(brk.bars?.length > 2)) return false; brk.bars = [brk.bars[0], brk.bars.at(-1)]; brk.cut = rowed(brk.bars); return true; }, one("stomp"), one("second"),
    ];
  }
  power() { const { brk } = this, e = super.power(), odd = brk?.is === "on" && brk.cut.lives && this.pact?.kind === "odd" ? 0.25 : 0; return brk?.is === "on" ? e + odd + 0.8 * (Number(brk.filter) ? Math.min(1, Number(brk.filter) / 0.5) : 1) : e; }
}

// ---- What he can do to it ----

/** The basses: each a function of the root, as it is written and as it goes. */
function basses(rand, meter, hears = true) {
  const M = meter, hop = rand.pick(4, 4, 7, 2, 5), twelve = Array.from({ length: 2 * M }, (_, i) => (i % 4 === 0 ? 0 : rand.pick(0, 0, 0, 2, 4, 1, 7))), name = rand.pick("dig", "step", "pull", "walk", "lean", "haul"), run = rand.pick("run", "tread", "chase", "legs");
  const first = weighed(rand, [
    [3, { name, code: `const ${name} = (root, hop = ${hop}) =>\n  [[hard(root), ${M - 1}], [slide(root + hop), 1]]`, lows: (r) => [r, r + hop] }],
    [1.5, { name, code: `const ${name} = (root, hop = ${hop}) =>\n  [[hard(root), 3/2], [root, ${num(M - 5 / 2)}], [root + hop, 1]]`, lows: (r) => [r, r + hop] }],
    [1.2, { name, code: `const ${name} = (root, late = 1/2) =>\n  [[rest, late], [hard(root), ${M} - late]]`, lows: (r) => [r] }],
    [1, { name, code: `const ${name} = root =>\n  Array.from({ length: ${M} }, () =>\n    [[rest, 1/2], [root, 1/2]]).flat()`, lows: (r) => [r] }],
  ]);
  const second = weighed(rand, [
    [3, { name: run, code: `const ${run} = root =>\n${wrapped("  [", twelve.map(String), "]", 3)}\n    .map(n => [root + n, 1/2])`, lows: (r) => twelve.map((x) => r + x) }],
    [1.3, { name: run, code: `const ${run} = (root, hop = 7) =>\n  Array.from({ length: ${2 * M} }, (_, i) =>\n    [i % 3 === 2 ? root + hop : root, 1/2])`, lows: (r) => [r, r + 7] }],
    [1, { name: run, code: `const ${run} = root =>\n  Array.from({ length: ${M} }, () =>\n    [[root, 1/2], [root, 1/4], [root, 1/4]]).flat()`, lows: (r) => [r] }],
  ]);
  // (Or he has ears: hard where she begins, and a hole where the tape has its snare.)
  const ears = { name: run, lives(s) { return `function* ${this.name}() { for (let i = 0;; i++) {
  const root = [${s.roots.join(", ")}][(i / ${2 * M} | 0) % ${s.roots.length}]
  yield ${s.brk.is === "gone" ? "" : `i % ${2 * M} && ${s.brk.name}.at() === ${s.brk.p.snares[0]} ? [rest, 1/2]\n    : `}[${s.leads}.speaks() ? hard(root) : root, 1/2]
} }`; }, lows: (r) => [r] };
  if (!hears) return [first, second];
  return rand.chance(0.4) ? [ears, second] : [first, rand.chance(0.6) ? ears : second];
}
function setBass(s, style) {
  const { rand, way } = s, was = s.get("low");
  if (!was) {
    s.roots = grounded(way, s.keys);
    const makes = [`reese({ open: ${rand.int(30, 48)}0, sub: 1, level: -5 })`, `sub808({ drive: ${rand.pick(1.7, 2, 2.4)}, ring: ${rand.pick(1.6, 2.4, 3)} })`, `reese({ open: ${rand.int(50, 70)}0, drive: 3, sub: 1, level: -6 })`], make = rand.pick(makes);
    s.put({ id: "low", name: s.name("low"), octave: 1, make, place: "after", loud: 0.8, way: true });
  }
  const own = s.get("low"), comes = own.is !== "on" || own.style !== style;
  // (Who has ears begins with her, or he would be at another chord.)
  if (style.lives && comes && s.commits.length) { own.fresh = true; const her = s.get("lead"); if (her?.is === "on") her.fresh = true; }
  Object.assign(own, { style, is: "on", tail: [], dim: 1, way: !style.lives && String(s.roots) === String(way), fn: () => style.lives?.(s) ?? style.code, rows: () => style.lives ? `  .play(${style.name}())${own.fresh ? ".anew()" : ""}` : `  .play(${own.way ? "way" : `[${s.roots.join(", ")}]`}.flatMap(root => ${style.name}(root)))`, lows: () => s.roots.flatMap((r) => style.lows(r)) });
}
function setCut(s, cut, filter = null) { s.brk.cut = cut; s.brk.filter = filter; s.brk.is = "on"; }
/** He who cuts the tape lives: he goes on with what he remembers, and the number he goes by is another (`turned`). */
function cutLive(s, turned = true) { if (turned) s.pact.turn(); s.brk.bars = null; setCut(s, s.pact.cut); }

// ---- The song ----

const OPENS = ["lead", "break", "blow", "pad", "voice", "slow", "low", "stack", "hit", "tape"], RISES = ["classic", "long", "none", "speed", "double", "false", "strip", "swell", "stutter", "gears"], FALLS = ["alone", "half", "undone", "slow", "stop", "voices", "wub", "duet", "tape", "away", "clip"], ENDS = ["home", "slow", "undone", "cut", "typed", "hit", "drums", "low"], SPANS = ["even", "quick", "long", "mixed"];

/** One candidate: a whole song, as long as it means to be. */
function written(rand, cards) {
  const his = hers(); if (his?.mouth) cards.lead = MOUTH();
  const s = new Broken(rand, cards), { mode: [own, turn] } = cards, meter = his ? (cards.metre = his.meter) : cards.metre, M = meter, mode = his?.mode ?? own;
  const pace = his?.bpm ?? cards.pace + rand.int(-4, 4), tonic = his?.tone ?? rand.pick("e", "f", "f#", "g", "g#", "a", "bb", "b", "d", "c#", "c"), TONES = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"], at = TONES.indexOf(tonic), lifts = [2, 3, -2, 1, 5].filter((x) => at + x >= 0 && at + x < 12), lift = rand.pick(lifts);
  const home = `${tonic} ${mode}`, away = `${TONES[at + lift]} ${mode}`;
  s.head = { bpm: pace, key: home, meter, room: [dec(rand.int(9, 48) / 10), dec(rand.int(3, 6) / 10)], echo: [rand.pick(3 / 4, 3 / 4, 1 / 2, 3 / 8, 1, 2 / 3), dec(rand.int(35, 50) / 100)] };
  s.keys = [home, away]; s.way = his?.way ?? rand.pick(WAYS[turn]);
  // ---- What it is about ----
  s.motif = motif(rand.fork("tune"), { name: "", way: s.way, meter, kinds: [cards.kind, "open"] });
  s.motif.name = s.name("motif");
  const m = s.motif, ask = m.calls.map((args) => ({ args })), lead = seated(s, cards.lead, ask, s.keys), part = rand.pick("under", "under", "answers", "over");
  const spaced = (calls, late) => calls.flatMap((c) => (late ? [{ rest: m.bars * M }, c] : [c, { rest: m.bars * M }]));
  const few = ask.slice(0, Math.max(1, ask.length / 2)), long = m.even ? few.map((c) => ({ wrap: "slow", of: c })) : ask, theirs = part === "answers" ? spaced(few, true) : part === "over" ? long.map((c) => raised(c, 2)) : long.map((c) => raised(c, -2)), second = seated(s, cards.second, theirs, s.keys);
  // (Who can take two notes at once may have his tune in octaves.)
  const two = cards.pact !== "steal" && !lead.means && !m.gaps && !["flute", "sitar", "theremin"].includes(cards.lead[0]), octaves = (calls) => calls.map((c) => (c.rest ? c : { wrap: "both", of: c })), half = (calls) => calls.slice(0, Math.max(1, calls.length / 2));
  const one = (all) => { const x = rand.pick(all.filter((x) => !s.names.has(x))) ?? `more${s.names.size}`; s.names.add(x); return x; }, sings = [one(["verse", "words", "phrase", "story", "saying"]), one(["sings", "tells", "goes", "keeps", "speaks"])];
  // (She lives: what she sings is asked for anew each time round. Who comes in again begins it at its beginning.)
  const setLead = (calls = lead.calls, more = []) => s.put({ id: "lead", name: s.leads, ...lead, calls, sings, fresh: s.get("lead")?.fresh || (s.commits.length > 0 && !s.playing("lead")), loud: 0.3, tail: [...(lead.means ? [`  .means("${lead.means}")`] : []), ...more] });
  const setSecond = (calls = second.calls) => s.put({ id: "second", name: s.get("second")?.name ?? s.name("voice"), ...second, calls, loud: 0.22, tail: second.means ? [`  .means("${second.means}")`] : [] });
  const [padWho, padArgs] = cards.pad, setPad = () => s.put({ id: "pad", name: s.get("pad")?.name ?? s.name("pad"), make: `${padWho}(${padArgs})`, way: true, rows: () => `  .play(way.map(root => chord(root${M === 4 ? "" : `, ${M}`})))`, loud: 0.15, tail: [] });
  // ---- The break ----
  const b = played(rand.fork("break"), meter, cards.kit), has = ["chop", ...some(rand, ["flip", "climb", "tuned", "three", "duck"], rand.int(1, 3))], names = {};
  for (const k of [...has, "half"]) { const free = KNIVES[k].names.filter((x) => !s.names.has(x)); names[k] = rand.pick(free.length ? free : [`${k}s`]); s.names.add(names[k]); }
  s.brk = { name: s.name("drums"), b, p: parts(b), knives: has, names, cut: straight(parts(b)), filter: null, is: "gone", bars: null };
  // (Where two breaks are at each other there is no room for a third who listens.)
  const list = FAMILIES[cards.family], kind = list[cards.sub % list.length], crowded = kind === "steal" || cards.family !== "bonds";
  s.styles = basses(rand, meter, !crowded);
  const her = s.name("lead"); s.leads = her;
  s.pact = pact(rand.fork("pact"), kind, { her, many: s.brk.p.many, snares: s.brk.p.snares, name: one, pace });
  const mod = kind === "mod" ? s.pact.more : null;
  if (mod) { s.head.bpm = cards.open === "blow" ? mod.hi : mod.lo; }
  for (const x of s.styles) { if (s.names.has(x.name)) { const other = `${x.name}s`; x.code = x.code?.replaceAll(x.name, other); x.name = other; } s.names.add(x.name); }
  const { p } = s.brk, plain = (filter) => { s.brk.bars = null; setCut(s, straight(p), filter); }, dull = () => dec(rand.int(30, 38) / 100);
  const slowed = (from) => Array.from({ length: p.many / 2 }, (_, i) => ({ knife: "half", args: [from + i] }));

  // ---- How long ----
  // (It means to last so many seconds; a song breathes in its own lengths, and where bars are short four of them are soon over.)
  const lasts = rand.between(122, 172), short = pace * (4 / M) > 182;
  const span = { even: () => 4, quick: () => rand.pick(2, 2, 4), long: () => rand.pick(4, 8, 8), mixed: () => rand.pick(2, 4, 4, 8) }[cards.span], wide = () => Math.max(4, short && rand.chance(0.5) ? 8 : span());

  // ---- How it opens ----
  const quietAll = (...but) => { for (const v of s.voices) if (!but.includes(v.id)) s.off(v.id); if (!but.includes("brk") && s.brk.is === "on") s.brk.is = "off"; };
  const { open } = cards;
  s.heat = 0.42;
  if (open === "blow") { s.heat = 1; setLead(); cutLive(s, false); setBass(s, s.styles[0]); s.say("blow", wide(), { drop: true }); }
  else if (open === "break") { plain(dull()); s.say("open", wide()); setLead(); s.say("join", span()); }
  else if (open === "pad") { setPad(); setSecond(); s.say("open", wide()); setLead(); s.say("join", span()); plain(dull()); s.say("beat", span()); }
  else if (open === "voice") { setSecond(); s.say("open", wide()); setLead(); s.say("join", 4); plain(dull()); s.say("beat", span()); }
  else if (open === "slow") { s.head.bpm = Math.round((mod ? mod.lo : pace) * 0.68); setLead(); s.say("open", 4); setCut(s, rowed([slowed(0)]), "0.6"); s.say("beat", 4); s.head.bpm = pace; plain(dull()); s.say("fast", span()); }
  else if (open === "low") { setBass(s, s.styles[0]); Object.assign(s.get("low"), { tail: ["  .filter(0.3)"], dim: 0.35 }); setLead(half(lead.calls)); s.say("open", wide()); plain(dull()); setLead(); s.say("beat", span()); }
  else if (open === "stack") { s.heat = 0.36; setLead(half(lead.calls)); s.say("open", 4); setPad(); s.say("join", 2); setLead(); setSecond(); s.say("join", wide()); }
  else if (open === "hit") { s.heat = 1; setLead(); cutLive(s, false); setBass(s, s.styles[0]); s.hush = M - 1; s.say("open", 1); quietAll("lead"); s.heat = 0.38; s.say("breathe", wide()); plain(dull()); s.say("beat", span()); }
  else if (open === "tape") { setCut(s, rowed([slowed(0), slowed(p.many / 2)]), "0.5"); s.say("open", 4); setPad(); s.say("join", span()); setLead(); plain(dull()); s.say("beat", 4); }
  else { setLead(rand.chance(0.4) && m.bars === 1 ? spaced(lead.calls.slice(0, 2), false) : lead.calls); s.say("open", wide()); setLead(); plain(dull()); s.say("beat", 4); }

  // ---- What leads up to a blow ----
  const hole = (stays) => { s.heat = 0.4; quietAll(...(stays ? [stays] : [])); s.hush = Math.min(M - 1, rand.pick(2, 3, 3)); s.say("hole", 1); };
  const rising = (kind) => {
    s.off("low", "stomp", "tops", "guest", "wub");
    if (kind === "none" && !mod && s.pact.kind !== "canon") { hole(rand.chance(0.5) ? "lead" : null); return; }
    s.heat = 0.44; s.brk.bars = null;
    const { many } = p, loop = rowed([Array.from({ length: many }, (_, i) => (i < many - 2 ? i % 2 : { knife: "chop", args: [p.snares[0]] }))]), up = `t => ${rand.pick(0.25, 0.3, 0.35)} + ${rand.pick(0.45, 0.5, 0.55)} * t`, on = `t => 0.5 + ${rand.pick(0.35, 0.4, 0.45)} * t`, rolls = (filter) => { setCut(s, roll(rand, p, has), filter); s.say("roll", 1); };
    if (kind === "none") { /* handled below for mod/canon */ }
    else if (kind === "swell") {
      // (Nobody strikes: those who sing go up to it alone.)
      if (s.brk.is === "on") s.brk.is = "off"; setSecond(); s.heat = 0.5; s.say("rise", 2); setPad(); setLead(lead.calls.map((c) => raised(c, 2))); s.heat = 0.62; s.say("rise", 2);
      if (rand.chance(0.5)) rolls(on);
    } else if (kind === "strip") {
      // (One after another goes, until the break is alone.)
      setCut(s, straight(p), "0.6"); for (const id of ["pad", "second", "lead"].filter((id) => s.playing(id)).slice(-2)) { s.off(id); s.heat += 0.04; s.say("undo", 2); }
      if (rand.chance(0.6)) rolls(on);
    } else if (kind === "stutter") { s.off("pad"); setCut(s, loop, "0.6"); s.say("rise", 1); const was = s.brk.cut; quietAll("lead"); s.say("hole", 1); setCut(s, was, "0.8"); s.say("again", 1); }
    else if (kind === "gears") { s.off("pad"); for (const x of [0.78, 0.88]) { s.head.bpm = Math.round(pace * x); setCut(s, loop, x < 0.8 ? "0.45" : up); s.say("fast", 2); } s.head.bpm = pace; rolls(on); }
    else if (kind === "long") { s.off("pad"); setCut(s, rand.chance(0.5) ? rowed(phrase(rand, p, has, 0.3, 2)) : straight(p), up); s.say("rise", rand.pick(4, 4, 6)); }
    else {
      s.off("pad"); setCut(s, loop, up);
      if (kind === "speed") s.head.bpm = Math.round(pace * 0.86);
      s.say(kind === "speed" ? "fast" : "rise", 2); s.head.bpm = pace; s.off("second"); rolls(on);
      if (kind === "double") rolls(null);
    }
    if (mod) {
      s.head.says = null; s.head.bpm = mod.lo; s.heat = 0.42;
      if (s.brk.is === "on") s.brk.is = "off";
      s.put({ id: "pre", name: mod.tick, make: 'drums("tight")', place: "after", loud: 0.08, rows: () => `  .hat(${mod.prePulse}).level(-6)` });
      s.say("fast", 2); s.off("pre"); hole(rand.chance(0.3) ? "lead" : null);
      return;
    }
    if (s.pact.kind === "canon") {
      const { peal, c1, c2, who } = s.pact.more, L = 4 * M, line = M === 3 ? "[[5, 1], [6, 1/2], [8, 1/2], [7, 1]]" : M === 5 ? "[[5, 3/2], [6, 1/2], [8, 2], [7, 1]]" : "[[5, 3/2], [6, 1/2], [8, 1], [7, 1]]";
      s.off("pad", "second"); if (s.brk.is === "on") s.brk.is = "off";
      s.put({ id: "pre", name: c1, fn: () => `const ${peal} = ${line}`, make: `${who}.level(-10)`, place: "after", loud: 0.08, rows: () => `  .play(timed([...${peal}, ...${peal}],\n    x => ${L} - (${L} - x)))` });
      s.put({ id: "pre2", name: c2, fn: () => (s.get("pre")?.is === "gone" ? `const ${peal} = ${line}` : ""), make: `${who}.level(-10)`, place: "after", loud: 0.08, rows: () => `  .play(timed([...${peal}, ...${peal}],\n    x => ${L} - (${L} - x) / ${s.pact.value}))` });
      s.heat = 0.42; s.say("rise", 3); if (s.commits.length) s.commits.at(-1).anew = true;
      s.off("pre", "pre2"); hole(rand.chance(0.3) ? "lead" : null);
      return;
    }
    s.head.says = null; s.head.bpm = pace; hole(rand.chance(0.3) ? "lead" : null);
  };
  // ---- A blow ----
  let lifted = false, blows = 0;
  const stomp = () => {
    const name = s.get("stomp")?.name ?? s.name("extra"), kick = `.kick(${s.stomps ??= M === 4 ? rand.pick("n => n % 4 === 0", "n => n === 0 || n === 6 || n === 10", "n => n % 4 === 0 || n === 14", "n => n % 6 === 0") : rand.pick("n => n % 4 === 0", "n => n % 6 === 0")})`, one = `const ${name} = drums("gabber")${kick}`.length <= WIDE;
    return s.put({ id: "stomp", name, make: `drums("gabber")${one ? kick : ""}`, place: "after", loud: 0.25, rows: () => (one ? "" : `  ${kick}`) });
  };
  const strikes = () => {
    blows++; s.heat = 1;
    for (const id of ["pre", "pre2"]) if (s.get(id)) s.get(id).is = "gone";
    if (mod) { s.head.bpm = mod.hi; s.head.says = mod.says; } else { s.head.says = null; s.head.bpm = pace; }
    cutLive(s, blows > 1); for (const id of ["lead", "low"]) { const v = s.get(id); if (v && (id === "lead" || v.style.lives)) v.fresh = true; }
    setBass(s, blows > 2 && rand.chance(0.5) ? s.styles[1] : s.get("low")?.style ?? s.styles[0]);
    setLead(blows > 1 && two && rand.chance(0.5) ? octaves(lead.calls) : lead.calls);
    if ((blows > 1 || rand.chance(0.4)) && s.room(5)) setSecond();
    // (Where the pieces of the break lie about somebody has to hold still.)
    if (s.pact.kind !== "odd" && (s.pact.kind === "order" || ((rand.chance(0.3 + 0.2 * blows) || s.get("stomp")) && s.room(3)))) stomp();
    if (blows > 1) for (const id of ["tops", "guest"]) if (rand.chance(0.5)) s.on(id);
    s.say("blow", wide(), { drop: true });
  };
  const moves = {
    cut: () => { cutLive(s); s.say("press", span()); },
    run: () => { if (s.get("low").style === s.styles[1]) return false; setBass(s, s.styles[1]); if (rand.chance(0.5)) cutLive(s); s.say("run", 4); },
    guest: () => {
      if (s.get("guest") || !s.room(5)) return false;
      const [kind, octave, top] = rand.pick(SCREAMS), line = part === "answers" || rand.chance(0.5) ? spaced(few, rand.chance(0.6)) : [{ rest: 2 * M }, ...few.slice(0, 1), ...(m.bars === 1 ? [{ rest: M }] : [])], sits = seated(s, ["scream", `"${kind}"`, octave, octave * 12 + 6, top], line, s.keys);
      s.put({ id: "guest", name: s.name("throat"), ...sits, loud: 0.2 }); s.say("guest", 4);
    },
    tops: () => { if (s.get("tops") || !s.room(4)) return false; const every = rand.pick(2, 2, 1, 3), r = rand.pick(3, 3, 6, 4); s.put({ id: "tops", name: s.name("extra"), make: 'drums("tight")', place: "after", loud: 0.06, rows: () => `  .hat((n, bar) =>\n    bar % 2 && n > ${4 * M - 5} ? roll(${r}) : n % ${every} === 0)` }); cutLive(s); s.say("press", span()); },
    stomp: () => { if (s.pact.kind === "odd" || (!s.playing("stomp") && !s.room(3))) return false; if (s.playing("stomp")) s.stomps = M === 4 ? rand.pick("n => n % 2 === 0", "n => n % 3 === 0", "n => n % 4 === 0 || n > 13") : "n => n % 2 === 0"; stomp(); s.say("press", span()); },
    high: () => { if (lifted) return false; lifted = true; const up = seated(s, cards.lead, ask.map((c) => raised(c, 2)), s.keys); setLead(up.octave === lead.octave ? up.calls : two ? octaves(lead.calls) : lead.calls.map((c) => raised(c, 2))); s.say("high", wide()); },
    body: () => { if (!m.turned || s.turned) return false; s.turned = true; m.turned(); if (rand.chance(0.6)) cutLive(s); s.say("press", 4); },
    asks: () => { if ((m.widens ?? m.folds ?? m.turns) === undefined) return false; const to = m.widens ? 2 : m.folds ? rand.pick([3, 4, 5, 7].filter((x) => x !== m.inputs[1][1])) : -1, change = (c) => (c.rest ? c : c.wrap ? { ...c, of: change(c.of) } : { args: [c.args[0], to] }); s.put({ id: "lead", calls: s.get("lead").calls.map(change) }); s.say("press", 4); },
    // (The circle closes: until now only he has heard her. Where he strikes his snare as she begins she goes out of its way.)
    hears: () => { if (blows < 2 || s.get("lead").bends) return false;
      // (This is what it is all about: who only stands beside makes room for it.)
      for (const id of ["tops", "pad", "guest", "second", ...(s.pact.kind === "order" ? [] : ["stomp"])]) if (!s.room(3) && s.get(id)) s.get(id).is = "gone";
      if (!s.room(3)) return false;
      const by = rand.pick(2, 2, -2); s.put({ id: "lead", bends: () => s.brk.is !== "gone" && `${s.brk.name}.at() === ${p.snares[0]} ? up(note, ${by}) : note`, fresh: true }); s.say("press", wide()); },
    key: () => { if (s.head.key !== home || blows < 2) return false; s.head.key = away; if (rand.chance(0.5)) cutLive(s); s.say("key", wide()); },
    // (Without its kick and its bass a break is soon louder than the blow: it is held down.)
    nokick: () => {
      const { snares, many } = p, all = Array.from({ length: many }, (_, i) => snares[i % snares.length]), x = rand.pick(2, 3, 4), { cut: was, bars } = s.brk;
      s.off("low", "stomp"); s.brk.bars = null; setCut(s, { code: (nm) => wrapped("  [", all.map(String), `].map(at => ${nm.chop}(at, ${x})),`, 3), uses: ["chop"] }, "0.5"); s.heat = 0.55; s.say("nokick", rand.pick(2, 4));
      s.heat = 1; setBass(s, s.get("low").style); s.brk.bars = bars; setCut(s, was); if (bars === null && was.lives) cutLive(s); s.say("again", 4);
    },
    wub: () => {
      if (s.get("wub")) return false;
      const [kind, into] = rand.pick(WUBS), bars = rand.pick(4, 8, 8), [fast, slow_] = rand.pick([4, 1 / 4], [1 / 2, 6], [3, 1 / 2]), octave = s.keys.every((k) => pitch(readKey(k), 1, 1) >= 28) ? 1 : 2;
      s.off("low"); s.put({ id: "wub", name: s.name("throat"), make: `wobble("${kind}", { into: "${into}", sub: 1, octave: ${octave} })`, place: "after", loud: 0.8, octave, lows: () => [1], rows: () => `  .play([[1, ${bars * M}]])\n  .rate(t => ${dec(fast)} + ${dec(slow_ - fast)} * t)\n  .into(t => t)`.replace("+ -", "- ") });
      s.say("guest", bars); s.off("wub"); setBass(s, s.get("low").style);
    },
  };
  /** One thing after another until the time is there, `least` of them at any rate. */
  const press = (least, until) => { let done = 0; for (const x of rand.shuffle(["cut", "cut", "run", "guest", "tops", "stomp", "high", "body", "asks", "hears", "hears", "key", "nokick", "wub"])) { if (done >= Math.max(6, least) || (done >= least && s.time >= until)) break; if (moves[x]() !== false) done++; } };
  // ---- And what comes after ----
  const falls = (kind) => {
    s.head.key = home; s.head.says = null; if (mod) s.head.bpm = mod.lo; lifted = false;
    if (kind === "alone") { quietAll("lead"); s.heat = 0.4; setLead(m.gaps || rand.chance(0.5) ? lead.calls : half(lead.calls).map((c) => (c.rest ? c : { wrap: "slow", of: c }))); s.say("breathe", wide()); if (rand.chance(0.5)) { setPad(); s.say("join", span()); } }
    else if (kind === "voices") { quietAll(); s.heat = 0.42; setSecond(); setPad(); s.say("breathe", wide()); setLead(); s.say("join", span()); }
    else if (kind === "slow") { quietAll("lead", "pad"); s.heat = 0.42; s.head.bpm = Math.round(pace * rand.pick(0.62, 0.7, 0.75)); setLead(); setPad(); s.say("slow", 4); setSecond(); s.say("join", 4); s.head.bpm = pace; }
    else if (kind === "stop") { quietAll(); s.heat = 0.4; s.say("hole", 1); setLead(); s.say("breathe", wide()); }
    else if (kind === "half") { quietAll("lead"); s.heat = 0.5; setLead(); setPad(); s.brk.bars = null; setCut(s, rowed([slowed(0), slowed(p.many / 2)])); s.say("half", 8); }
    else if (kind === "wub") { quietAll(); s.heat = 0.6; setLead(); if (moves.wub() === false) s.say("breathe", 4); quietAll("lead"); s.heat = 0.42; s.say("breathe", 4); }
    else if (kind === "duet") { quietAll(); s.heat = 0.42; setLead(); setBass(s, s.styles[0]); Object.assign(s.get("low"), { tail: ["  .filter(0.35)"], dim: 0.35 }); s.say("breathe", wide()); s.off("low"); setSecond(); s.say("join", 4); }
    else if (kind === "tape") { quietAll(); s.heat = 0.45; s.brk.bars = null; setCut(s, rowed([slowed(0), slowed(p.many / 2)]), "t => 0.7 - 0.35 * t"); s.say("half", 4); s.brk.is = "off"; setLead(); setPad(); s.say("breathe", span()); }
    else if (kind === "away") { quietAll("lead"); s.heat = 0.4; s.head.key = away; setLead(); s.say("key", wide()); setSecond(); s.head.key = home; s.say("join", 4); }
    else if (kind === "clip") { quietAll("lead"); s.heat = 0.4; setLead(); s.say("breathe", 2); }
    else { s.heat = 0.8; const gone = ["stomp", "tops", "guest", "low", "second", "pad"].filter((id) => s.playing(id)); for (const [i, id] of rand.shuffle(gone).slice(0, 3).entries()) { s.off(id); s.heat = [0.74, 0.62, 0.5][i]; s.say("undo", 2); } quietAll("lead"); s.heat = 0.4; s.say("breathe", 4); }
  };

  // ---- From blow to blow ----
  const first = open === "blow" ? 1 : 0, kinds = [cards.rise, ...rand.shuffle(RISES.filter((x) => x !== cards.rise))], down = [cards.fall, ...rand.shuffle(FALLS.filter((x) => x !== cards.fall))];
  if (first) { blows = 1; press(1, lasts / 7); falls(down.shift()); }
  else for (const x of rand.shuffle(["cut", "second", "pad"]).slice(0, rand.int(1, 2))) {
    if (x === "cut") { s.heat = 0.46; s.brk.bars = phrase(rand, p, has, 0.15, 2); setCut(s, rowed(s.brk.bars), "t => 0.35 + 0.25 * t"); s.say("cut", 4); }
    else if (!s.playing(x)) { if (x === "second") setSecond(); else setPad(); s.say("join", span()); }
  }
  for (let k = first, over = false; !over; k++) {
    // (What time is left is shared among the blows that are to come; where it is not enough for another this is the last.)
    over = k >= cards.blows - 1 || s.commits.length > 19 || s.time > lasts - 50;
    const share = (lasts - 12 - s.time) / (over ? 1 : cards.blows - k), until = s.time + share - (over ? 0 : 12);
    let kind = kinds[(k - first) % kinds.length];
    if (k > first) { plain(dull()); s.heat = 0.42; s.say("again", rand.pick(2, 4)); }
    if (kind === "false") { rising("classic"); s.heat = 0.4; setLead(); s.say("false", 4); kind = "none"; }
    rising(kind); strikes(); press(over ? Math.max(2, 14 - s.commits.length) : 2, until);
    if (!over) falls(down.shift() ?? "alone");
  }
  // ---- How it is over ----
  const { ends } = cards;
  s.head.key = home; s.head.says = null; if (mod) s.head.bpm = mod.lo;
  if (ends === "home") { s.off("low", "stomp", "tops", "guest", "wub"); plain(null); s.heat = 0.56; s.say("tidy", 4); quietAll("lead"); s.heat = 0.38; setLead(lead.calls, ["  .filter(t => 0.9 - 0.55 * t)"]); s.say("last", 4); }
  else if (ends === "slow") { s.off("stomp", "tops", "guest"); plain(null); s.heat = 0.6; s.head.bpm = Math.round(pace * 0.8); s.say("slow", 2); s.head.bpm = Math.round(pace * 0.6); s.heat = 0.5; s.off("low"); s.say("tidy", 2); quietAll("lead"); s.heat = 0.36; s.head.bpm = Math.round(pace * 0.45); setLead(half(lead.calls)); s.say("last", 2); }
  else if (ends === "undone") { for (const [i, id] of ["stomp", "tops", "guest", "low", "second"].filter((id) => s.playing(id)).slice(-3).entries()) { s.get(id).is = "gone"; s.heat = [0.8, 0.62, 0.5][i]; s.say("undo", 2); } quietAll("lead"); s.brk.is = "gone"; for (const v of s.voices) if (v.is === "off") v.is = "gone"; s.heat = 0.36; s.say("last", 4); }
  else if (ends === "cut") { s.heat = 1; s.hush = M - 1; s.say("tidy", 1); for (const v of s.voices) v.is = v.id === "lead" ? "on" : "gone"; s.brk.is = "gone"; s.heat = 0.36; setLead(lead.calls.slice(0, 1).concat({ rest: 4 * M - m.bars * M })); s.say("last", 4); }
  else if (ends === "hit") { plain(null); s.heat = 0.7; s.off("stomp", "guest"); s.say("tidy", 2); cutLive(s, false); s.heat = 1; s.on("low"); s.hush = M - 1; s.say("last", 1); }
  else if (ends === "drums") { quietAll("brk"); plain(null); s.heat = 0.6; s.say("tidy", 2); setCut(s, rowed([slowed(0), slowed(p.many / 2)]), "t => 0.8 - 0.6 * t"); s.heat = 0.4; s.say("last", 4); }
  else if (ends === "low") { quietAll("lead", "low"); setBass(s, s.styles[0]); setLead(); s.heat = 0.6; s.say("tidy", 4); s.off("lead"); s.get("low").tail = ["  .filter(t => 0.8 - 0.6 * t)"]; s.heat = 0.42; s.say("last", 4); }
  else { s.off("low", "stomp", "tops", "guest", "wub"); plain(null); s.heat = 0.56; s.say("tidy", 4); quietAll("lead"); s.heat = 0.4; s.say("breathe", 4); setLead(); s.typing("lead", 2); }
  s.stays(["breathe", "blow", "high", "key", "open", "run", "join", "half", "again", "press"], 114);
  return Object.assign(s, { seats: [lead, second] });
}

/** What comes of the two of them, played out: nothing, if it is good. He who cuts must not stand still in a blow, nor do as he likes there for the whole of it. */
function proved(s) {
  if (s.pact.check && !s.pact.check()) return "a dead or noisy machine";
  const at = s.commits.findIndex((c) => c.drop && c.bars >= 4);
  if (at < 0) return "";
  const cut = s.commits.slice(0, at + 1), tape = lived(cut)[s.brk.name] ?? [], { metre: meter } = s.cards;
  const bar = cut.slice(0, -1).reduce((n, c) => n + c.bars, 0), c = cut[at];
  const all = barsOf(tape, { from: bar, to: bar + c.bars, meter }), unlike = new Set(all).size;
  return unlike < Math.min(3, c.bars / 2) ? "a tape that stands still" : "";
}

/** How good it is, as far as that can be told by who has not heard it: its tune above all, and how much there is to its first blow. */
function judged(s) {
  const { commits, time, seats } = s, none = unfit(s, { seats });
  if (none) return none;
  return { y: 0.72 * s.motif.y + 0.16 * (1 - Math.abs(time - 150) / 120) + 0.12 * Math.min(1, new Set(commits.map((c) => c.what)).size / 14) };
}

export default endless({
  genre: "breakcore", write: written, judge: judged, prove: proved,
  packs: {
    thread: THREADS, family: Object.keys(FAMILIES), sub: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], lead: LEADS, second: SECONDS, pad: PADS, kit: KITS, mode: MODES, pace: [172, 188, 166, 200, 178, 194, 160, 184, 206, 174], metre: [4, 4, 4, 3, 4, 4, 4, 4, 5, 4, 4],
    kind: ["open", "gaps", "figure", "open", "over", "folds", "open"], open: OPENS, rise: RISES, fall: FALLS, ends: ENDS, blows: [2, 3, 2, 3, 4, 2, 3, 2], span: SPANS,
  },
  counts: { lead: 4, family: 3, open: 2, mode: 1, kit: 1.5, second: 1.5, kind: 1, metre: 0.5, fall: 0.5, rise: 0.5, ends: 0.5, span: 1, pace: 0.5 },
  // (A form that comes to no length gives way first, and then who plays it.)
  redraw: [[10, ["open", "rise", "fall", "ends", "blows", "span"]], [30, ["lead", "second", "kind"]]],
});
