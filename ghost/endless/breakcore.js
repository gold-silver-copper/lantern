// A producer of breakcore. He holds a song in his head: a motif and who plays it, a break and the knives for it, a bass, a story; does one thing after
// another to it, and writes the whole text down after each. What he has written is JavaScript like any other program's, and his commits are what is
// other in it than before. The same number is the same song for ever; he runs nothing, and what he judges he judges by what he has in his head.

import { random } from "../../music/random.js";
import { pitch, readKey } from "../../music/song.js";
import { KITS, KNIVES, bar, parts, phrase, played, recorded, roll, rowed, ruled, straight } from "./cuts.js";
import { WIDE, deal, dec, num, some, weighed, wrapped } from "./deal.js";
import { TELLINGS, teller } from "./stories.js";
import { THREADS } from "./threads.js";
import { motif } from "./tune.js";

/** The widest text, in rows. */
const ROWS = 45;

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
/** Words that are taken: what the kit calls its own, and what JavaScript does. */
const TAKEN = new Set(("bpm key meter heat hall delay way slow both turned rest chord up slice roll room echo hush hard slide mute sharp flat bend shake soft say pick Math piano harpsichord clavinet epiano violin viola cello contrabass erhu strings flute clarinet oboe bassoon recorder shakuhachi ney bansuri gaida " +
  "horn trumpet trombone tuba harp nylon steel lute oud koto kora kanun tambura sitar tanpura guitar bass clean organ tonewheels accordion bandoneon marimba vibraphone glockenspiel xylophone balafon musicbox steelpan tubular churchbell templebell bowl gong tamtam saron bonang kempul singer choir monks witch scream shout voice talkbox theremin saw " +
  "drums deck strange sub808 wobble reese acid supersaw haze stab siren drone lead pad bell pluck sweeps n b x i t bar at by end last home close over lift from start top high peak fold every count gap lost holes wide reach stretch turn side times root hop late mirror line new in of do if for let var case void with this").split(" "));

// ---- A song as he holds it ----

class Song {
  constructor(rand, cards) {
    Object.assign(this, { rand, cards, tells: teller(rand.fork("story"), cards.thread, cards.telling), heat: 0.45, voices: [], brk: null, hush: 0, commits: [], most: 0, time: 0, slip: false, names: new Set(TAKEN), used: new Map() });
    this.title = this.tells.title;
  }
  /** A name out of the story that nobody has yet. */
  name(whom) { for (let i = 0; i < 12; i++) { const x = this.tells.name(whom); if (!this.names.has(x) && x.length < 10) { this.names.add(x); return x; } } for (const x of { motif: ["tune", "theme", "ask"], lead: ["hook", "first"], voice: ["second", "other"], pad: ["bed", "air_"], low: ["low", "sub"], drums: ["breaks", "tape"], throat: ["noise", "mouth"], extra: ["feet", "tops", "stomp", "ticks"] }[whom]) if (!this.names.has(x)) { this.names.add(x); return x; } return `more${this.names.size}`; }
  /** Somebody in the song, by what he is to it. */
  get(id) { return this.voices.find((v) => v.id === id); }
  on(...ids) { for (const id of ids) { const v = this.get(id); if (v) v.is = "on"; } return this; }
  off(...ids) { for (const id of ids) { const v = this.get(id); if (v && v.is === "on") v.is = "off"; } return this; }
  playing(id) { return this.get(id)?.is === "on"; }
  put(v) { if (!this.playing(v.id)) this.came = v.id; const was = this.voices.findIndex((x) => x.id === v.id); if (was >= 0) this.voices[was] = { ...this.voices[was], ...v, is: "on" }; else this.voices.push({ tail: [], ...v, is: "on" }); return this; }

  // ---- As a text ----
  /** A call as it is written, and what it gives. */
  spelt(c) {
    if (c.rest) return `[rest, ${num(c.rest)}]`;
    if (c.wrap) return `${c.wrap}(${[this.spelt(c.of), ...(c.args ?? []).map(num)].join(", ")})`;
    const m = this.motif, args = [...c.args];
    while (args.length && args.length <= m.inputs.length && args.at(-1) === m.inputs[args.length - 1][1]) args.pop();
    return `${m.name}(${args.map(num).join(", ")})`;
  }
  given(c) {
    if (c.rest) return [[null, c.rest]];
    if (c.wrap) { const line = this.given(c.of), [x = 2] = c.args ?? []; return c.wrap === "up" ? line.map(([n, b]) => [n === null ? null : n + x, b]) : c.wrap === "slow" ? line.map(([n, b]) => [n, b * x]) : c.wrap === "turned" ? [...line].reverse() : line.flatMap(([n, b]) => [[n, b]]); }
    return this.motif.notes(...c.args);
  }
  wraps(c, out = new Set()) { if (c.wrap) { out.add(c.wrap); this.wraps(c.of, out); } return out; }
  render() {
    const { head } = this, live = this.voices.filter((v) => v.is !== "gone"), tunes = live.filter((v) => v.calls), group = [];
    const wraps = new Set(tunes.flatMap((v) => v.calls.flatMap((c) => [...this.wraps(c)])));
    group.push([`// ${this.title}`, `const bpm = ${head.bpm}`, `const key = "${head.key}"`, ...(head.meter !== 4 ? [`const meter = ${head.meter}`] : []), `const heat = ${dec(this.heat)}`, `const hall = room({ seconds: ${head.room[0]}, dark: ${head.room[1]} })`, `const delay = echo({ beats: ${num(head.echo[0])}, again: ${head.echo[1]} })`].join("\n"));
    const made = [];
    if (live.some((v) => v.way)) made.push(`const way = [${this.way.join(", ")}]`);
    if (tunes.some((v) => v.calls.some((c) => !c.rest)) || live.some((v) => v.asks)) made.push(this.motif.rows(this.motif.name, this.motif));
    if (wraps.has("slow")) made.push("const slow = (line, times = 2) =>\n  line.map(([n, b]) => [n, b * times])");
    if (wraps.has("both")) made.push("const both = line =>\n  line.map(([n, b]) => [[n - 7, n], b])");
    if (wraps.has("turned")) made.push("const turned = line => [...line].reverse()");
    if (made.length) group.push(made.join("\n"));
    const maker = (v) => { const row = `const ${v.name} = ${v.make}`; if (row.length <= WIDE) return row; const at = row.includes(", {") ? row.indexOf(", {") : row.lastIndexOf(", ", WIDE - 1); return `${row.slice(0, at + 1)}\n  ${row.slice(at + 2)}`; };
    const body = (v) => [...(v.fn ? [v.fn(this)] : []), maker(v), v.calls ? wrapped("  .play(", v.calls.map((c) => this.spelt(c)), ")") : v.rows(this), ...v.tail].filter(Boolean).join("\n");
    for (const v of live) if (v.place !== "after") group.push(body(v));
    const { brk } = this;
    if (brk && brk.is !== "gone") {
      const knives = brk.cut.uses.map((k) => KNIVES[k].code(brk.names[k]));
      group.push(recorded(brk.b, brk.name));
      group.push([...knives, `${brk.name}.play(\n${brk.cut.code(brk.names)}\n)${brk.filter ? `.filter(${brk.filter})` : ""}`].join("\n"));
    }
    for (const v of live) if (v.place === "after") group.push(body(v));
    const quiet = [...live.filter((v) => v.is === "off").map((v) => `${v.name}.stop()`), ...(brk?.is === "off" ? [`${brk.name}.stop()`] : []), ...(this.hush ? [`hush(${num(this.hush)})`] : [])];
    if (quiet.length) group.push(quiet.join("\n"));
    return group.join("\n\n");
  }
  /** What is there now goes down as a commit, for so many bars: what happened is a word of the story's. */
  say(what, bars, { drop = false, unfinished = false } = {}) {
    let text = this.render();
    // (A text that grows too long loses those who are silent.)
    for (const v of this.voices) { if (text.split("\n").length <= ROWS) break; if (v.is === "off") { v.is = "gone"; text = this.render(); } }
    if (this.brk?.is === "off" && text.split("\n").length > ROWS) { this.brk.is = "gone"; text = this.render(); }
    // (And then whoever is the least of those who play, but not him who has just come.)
    for (const id of ["tops", "pad", "guest", "bars", "stomp", "second"]) {
      if (text.split("\n").length <= ROWS) break;
      // (Of four bars of cuts the first and the last will do.)
      if (id === "bars" && this.brk.is === "on" && this.brk.bars?.length > 2) { this.brk.bars = [this.brk.bars[0], this.brk.bars.at(-1)]; this.brk.cut = rowed(this.brk.bars); text = this.render(); }
      if (this.playing(id) && this.came !== id) { this.get(id).is = "gone"; text = this.render(); }
    }
    const rows = text.split("\n");
    this.most = Math.max(this.most, rows.length); if (rows.some((r) => r.length > WIDE)) this.slip = `a row of ${Math.max(...rows.map((r) => r.length))}`;
    this.time += (bars * this.head.meter * 60) / this.head.bpm;
    if (text === this.commits.at(-1)?.text) { this.commits.at(-1).bars += bars; return; }
    this.commits.push({ bars, what, text, drop, unfinished, heat: this.heat, bpm: this.head.bpm, key: this.head.key, loud: this.loud(), high: this.reach() });
    this.hush = 0; this.came = null;
  }
  /** About how loud it is, dB: who plays, how much of it there is, and how hot. (By what came out of the first eight that were rendered.) */
  loud() {
    let e = 1e-4;
    for (const v of this.voices) if (v.is === "on") e += (v.loud ?? 0.12) * (v.dim ?? 1);
    if (this.brk?.is === "on") e += 0.8 * (Number(this.brk.filter) ? Math.min(1, Number(this.brk.filter) / 0.5) : 1);
    return 10 * Math.log10(e) + 20 * Math.log10(0.46 + 0.54 * this.heat);
  }
  /** The highest that anybody with a mouth sings now, the lowest a bass goes, and whether the others are where they are good. */
  reach() {
    const key = readKey(this.head.key), out = { high: 0, low: 99, off: 0 };
    for (const v of this.voices) if (v.is === "on" && v.calls && v.range) for (const [d] of v.calls.flatMap((c) => this.given(c))) { if (d === null) continue; const m = pitch(key, d, v.octave); if (v.mouth) out.high = Math.max(out.high, m); if (m < v.range[0] - 2 || m > v.range[1] + 2) out.off++; }
    for (const v of this.voices) if (v.is === "on" && v.lows) for (const d of v.lows(this)) out.low = Math.min(out.low, pitch(key, d, v.octave));
    return out;
  }
}

// ---- What he can do to it ----

/** How a tune is laid over who plays it: his octave, and steps up or down, that suit him best in every key the song has. */
function seated(s, [who, kind, octave, low, high, means], calls, keys) {
  let best = null;
  for (const o of [octave, octave - 1, octave + 1]) for (const by of [0, -2, 2, -3, 3]) {
    const all = calls.flatMap((c) => s.given(c)).filter(([d]) => d !== null).flatMap(([d]) => keys.map((k) => pitch(readKey(k), d + by, o))), out = all.filter((m) => m < low || m > high).length / all.length, y = out * 10 + Math.abs(by) * 0.12 + (o === octave ? 0 : 0.25);
    if (!best || y < best.y) best = { y, o, by, out };
  }
  const moved = best.by ? calls.map((c) => raised(c, best.by)) : calls;
  return { make: `${who}(${[kind, `{ octave: ${best.o} }`].filter(Boolean).join(", ")})`, octave: best.o, range: [low, high], means, calls: moved, fits: best.out < 0.12, mouth: ["singer", "voice", "witch", "scream"].includes(who) };
}
const raised = (c, by) => { if (c.rest) return c; if (c.wrap === "up") { const to = c.args[0] + by; return to ? { ...c, args: [to] } : c.of; } return { wrap: "up", of: c, args: [by] }; };

/** The basses: each a function of the root, as it is written and as it goes. */
function basses(rand, meter) {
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
  return [first, second];
}
function setBass(s, style) {
  const { rand, way } = s, was = s.get("low");
  if (!was) {
    // (Each root where it is between 41 Hz and the octave over it, in every key the song will have: there is the bottom of the blow.)
    const under = (r) => Math.min(...s.keys.map((k) => pitch(readKey(k), r, 1)));
    s.roots = way.map((r) => { while (under(r) >= 40) r -= 7; while (under(r) < 28) r += 7; return r; });
    const makes = [`reese({ open: ${rand.int(30, 48)}0, sub: 1, level: -5 })`, `sub808({ drive: ${rand.pick(1.7, 2, 2.4)}, ring: ${rand.pick(1.6, 2.4, 3)} })`, `reese({ open: ${rand.int(50, 70)}0, drive: 3, sub: 1, level: -6 })`], make = rand.pick(makes);
    s.put({ id: "low", name: s.name("low"), octave: 1, make: make.replace(" })", ", octave: 1 })"), place: "after", loud: 0.8, way: true });
  }
  const own = s.get("low");
  Object.assign(own, { style, is: "on", tail: [], dim: 1, way: String(s.roots) === String(way), fn: () => style.code, rows: () => `  .play(${own.way ? "way" : `[${s.roots.join(", ")}]`}.flatMap(root => ${style.name}(root)))`, lows: () => s.roots.flatMap((r) => style.lows(r)) });
}
function setCut(s, cut, filter = null) { s.brk.cut = cut; s.brk.filter = filter; s.brk.is = "on"; }
const wilder = (s, k) => Math.min(0.95, 0.3 + 0.2 * k + 0.12 * s.rand());
/** Another bar for one of those there are, or all of them anew. */
function cutMore(s, wild) {
  const { rand, brk } = s;
  if (!brk.bars || rand.chance(0.45)) { brk.bars = phrase(rand, brk.p, brk.knives, wild); setCut(s, rowed(brk.bars)); return; }
  const k = rand.int(0, brk.bars.length - 1), was = brk.bars[k];
  brk.bars = brk.bars.map((b) => (b === was ? null : b)); const now = bar(rand, brk.p, brk.knives, { wild: Math.min(1, wild + 0.2), fill: k === brk.bars.length - 1 });
  brk.bars = brk.bars.map((b) => b ?? now); setCut(s, rowed(brk.bars));
}

// ---- The song ----

const OPENS = ["lead", "break", "blow", "pad", "voice", "slow", "low", "stack", "hit", "tape"], RISES = ["classic", "long", "none", "speed", "double", "false", "strip", "swell", "stutter", "gears"], FALLS = ["alone", "half", "undone", "slow", "stop", "voices", "wub", "duet", "tape", "away", "clip"], ENDS = ["home", "slow", "undone", "cut", "typed", "hit", "drums", "low"], SPANS = ["even", "quick", "long", "mixed"];

/** One candidate: a whole song, as long as it means to be. */
function written(rand, cards) {
  const s = new Song(rand, cards), { mode: [mode, turn], meter } = cards, M = meter;
  const pace = cards.pace + rand.int(-4, 4), tonic = rand.pick("e", "f", "f#", "g", "g#", "a", "bb", "b", "d", "c#", "c"), TONES = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"], at = TONES.indexOf(tonic), lifts = [2, 3, -2, 1, 5].filter((x) => at + x >= 0 && at + x < 12), lift = rand.pick(lifts);
  const home = `${tonic} ${mode}`, away = `${TONES[at + lift]} ${mode}`;
  s.head = { bpm: pace, key: home, meter, room: [dec(rand.int(9, 48) / 10), dec(rand.int(3, 6) / 10)], echo: [rand.pick(3 / 4, 3 / 4, 1 / 2, 3 / 8, 1, 2 / 3), dec(rand.int(35, 50) / 100)] };
  s.keys = [home, away]; s.way = rand.pick(WAYS[turn]);
  // ---- What it is about ----
  s.motif = motif(rand.fork("tune"), { name: "", way: s.way, meter, kinds: [cards.kind, "open"] });
  s.motif.name = s.name("motif");
  const m = s.motif, ask = m.calls.map((args) => ({ args })), lead = seated(s, cards.lead, ask, s.keys), part = rand.pick("under", "under", "answers", "over");
  const spaced = (calls, late) => calls.flatMap((c) => (late ? [{ rest: m.bars * M }, c] : [c, { rest: m.bars * M }]));
  const few = ask.slice(0, Math.max(1, ask.length / 2)), long = m.even ? few.map((c) => ({ wrap: "slow", of: c })) : ask, theirs = part === "answers" ? spaced(few, true) : part === "over" ? long.map((c) => raised(c, 2)) : long.map((c) => raised(c, -2)), second = seated(s, cards.second, theirs, s.keys);
  // (Who can take two notes at once may have his tune in octaves.)
  const two = !lead.means && !m.gaps && !["flute", "sitar", "theremin"].includes(cards.lead[0]), octaves = (calls) => calls.map((c) => (c.rest ? c : { wrap: "both", of: c })), half = (calls) => calls.slice(0, Math.max(1, calls.length / 2));
  const setLead = (calls = lead.calls, more = []) => s.put({ id: "lead", name: s.get("lead")?.name ?? s.name("lead"), ...lead, calls, loud: 0.3, tail: [...(lead.means ? [`  .means("${lead.means}")`] : []), ...more] });
  const setSecond = (calls = second.calls) => s.put({ id: "second", name: s.get("second")?.name ?? s.name("voice"), ...second, calls, loud: 0.22, tail: second.means ? [`  .means("${second.means}")`] : [] });
  const [padWho, padArgs] = cards.pad, setPad = () => s.put({ id: "pad", name: s.get("pad")?.name ?? s.name("pad"), make: `${padWho}(${padArgs})`, way: true, rows: () => `  .play(way.map(root => chord(root${M === 4 ? "" : `, ${M}`})))`, loud: 0.15, tail: [] });
  // ---- The break ----
  const b = played(rand.fork("break"), meter, cards.kit), has = ["chop", ...some(rand, ["flip", "climb", "tuned", "three", "duck"], rand.int(1, 3))], names = {};
  for (const k of [...has, "half"]) { const free = KNIVES[k].names.filter((x) => !s.names.has(x)); names[k] = rand.pick(free.length ? free : [`${k}s`]); s.names.add(names[k]); }
  s.brk = { name: s.name("drums"), b, p: parts(b), knives: has, names, cut: straight(parts(b)), filter: null, is: "gone", bars: null };
  s.styles = basses(rand, meter);
  for (const x of s.styles) { if (s.names.has(x.name)) { const other = `${x.name}s`; x.code = x.code.replaceAll(x.name, other); x.name = other; } s.names.add(x.name); }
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
  if (open === "blow") { s.heat = 1; setLead(); cutMore(s, 0.35); setBass(s, s.styles[0]); s.say("blow", wide(), { drop: true }); }
  else if (open === "break") { plain(dull()); s.say("open", wide()); setLead(); s.say("join", span()); }
  else if (open === "pad") { setPad(); setSecond(); s.say("open", wide()); setLead(); s.say("join", span()); plain(dull()); s.say("beat", span()); }
  else if (open === "voice") { setSecond(); s.say("open", wide()); setLead(); s.say("join", 4); plain(dull()); s.say("beat", span()); }
  else if (open === "slow") { s.head.bpm = Math.round(pace * 0.68); setLead(); s.say("open", 4); setCut(s, rowed([slowed(0)]), "0.6"); s.say("beat", 4); s.head.bpm = pace; plain(dull()); s.say("fast", span()); }
  else if (open === "low") { setBass(s, s.styles[0]); Object.assign(s.get("low"), { tail: ["  .filter(0.3)"], dim: 0.35 }); setLead(half(lead.calls)); s.say("open", wide()); plain(dull()); setLead(); s.say("beat", span()); }
  else if (open === "stack") { s.heat = 0.36; setLead(half(lead.calls)); s.say("open", 4); setPad(); s.say("join", 2); setLead(); setSecond(); s.say("join", wide()); }
  else if (open === "hit") { s.heat = 1; setLead(); cutMore(s, 0.5); setBass(s, s.styles[0]); s.hush = M - 1; s.say("open", 1); quietAll("lead"); s.heat = 0.38; s.say("breathe", wide()); plain(dull()); s.say("beat", span()); }
  else if (open === "tape") { setCut(s, rowed([slowed(0), slowed(p.many / 2)]), "0.5"); s.say("open", 4); setPad(); s.say("join", span()); setLead(); plain(dull()); s.say("beat", 4); }
  else { setLead(rand.chance(0.4) && m.bars === 1 ? spaced(lead.calls.slice(0, 2), false) : lead.calls); s.say("open", wide()); setLead(); plain(dull()); s.say("beat", 4); }

  // ---- What leads up to a blow ----
  const hole = (stays) => { s.heat = 0.4; quietAll(...(stays ? [stays] : [])); s.hush = Math.min(M - 1, rand.pick(2, 3, 3)); s.say("hole", 1); };
  const rising = (kind) => {
    s.off("low", "stomp", "tops", "guest", "wub");
    if (kind === "none") { hole(rand.chance(0.5) ? "lead" : null); return; }
    s.heat = 0.44; s.brk.bars = null;
    const { many } = p, loop = rowed([Array.from({ length: many }, (_, i) => (i < many - 2 ? i % 2 : { knife: "chop", args: [p.snares[0]] }))]), up = `t => ${rand.pick(0.25, 0.3, 0.35)} + ${rand.pick(0.45, 0.5, 0.55)} * t`, on = `t => 0.5 + ${rand.pick(0.35, 0.4, 0.45)} * t`, rolls = (filter) => { setCut(s, roll(rand, p, has), filter); s.say("roll", 1); };
    if (kind === "swell") {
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
    s.head.bpm = pace; hole(rand.chance(0.3) ? "lead" : null);
  };
  // ---- A blow ----
  let lifted = false, blows = 0;
  const stomp = () => s.put({ id: "stomp", name: s.get("stomp")?.name ?? s.name("extra"), make: 'drums("gabber")', place: "after", loud: 0.25, rows: () => `  .kick(${s.stomps ??= M === 4 ? rand.pick("n => n % 4 === 0", "n => n === 0 || n === 6 || n === 10", "n => n % 4 === 0 || n === 14", "n => n % 6 === 0") : rand.pick("n => n % 4 === 0", "n => n % 6 === 0")})` });
  const strikes = () => {
    blows++; s.heat = 1;
    s.brk.bars = phrase(rand, p, has, wilder(s, blows - 1)); setCut(s, rowed(s.brk.bars));
    setBass(s, blows > 2 && rand.chance(0.5) ? s.styles[1] : s.get("low")?.style ?? s.styles[0]);
    setLead(blows > 1 && two && rand.chance(0.5) ? octaves(lead.calls) : lead.calls);
    if (blows > 1 || rand.chance(0.4)) setSecond();
    if (rand.chance(0.3 + 0.2 * blows) || s.get("stomp")) stomp();
    if (blows > 1) for (const id of ["tops", "guest"]) if (rand.chance(0.5)) s.on(id);
    s.say("blow", wide(), { drop: true });
  };
  const moves = {
    cut: () => { cutMore(s, wilder(s, blows)); s.say("press", span()); },
    run: () => { if (s.get("low").style === s.styles[1]) return false; setBass(s, s.styles[1]); if (rand.chance(0.5)) cutMore(s, wilder(s, blows)); s.say("run", 4); },
    guest: () => {
      if (s.get("guest")) return false;
      const [kind, octave, top] = rand.pick(SCREAMS), line = part === "answers" || rand.chance(0.5) ? spaced(few, rand.chance(0.6)) : [{ rest: 2 * M }, ...few.slice(0, 1), ...(m.bars === 1 ? [{ rest: M }] : [])], sits = seated(s, ["scream", `"${kind}"`, octave, octave * 12 + 6, top], line, s.keys);
      s.put({ id: "guest", name: s.name("throat"), ...sits, loud: 0.2 }); s.say("guest", 4);
    },
    tops: () => { if (s.get("tops")) return false; const every = rand.pick(2, 2, 1, 3), r = rand.pick(3, 3, 6, 4); s.put({ id: "tops", name: s.name("extra"), make: 'drums("tight")', place: "after", loud: 0.06, rows: () => `  .hat((n, bar) =>\n    bar % 2 && n > ${4 * M - 5} ? roll(${r}) : n % ${every} === 0)` }); cutMore(s, wilder(s, blows)); s.say("press", span()); },
    stomp: () => { if (s.playing("stomp")) s.stomps = M === 4 ? rand.pick("n => n % 2 === 0", "n => n % 3 === 0", "n => n % 4 === 0 || n > 13") : "n => n % 2 === 0"; stomp(); s.say("press", span()); },
    high: () => { if (lifted) return false; lifted = true; const up = seated(s, cards.lead, ask.map((c) => raised(c, 2)), s.keys); setLead(up.octave === lead.octave ? up.calls : two ? octaves(lead.calls) : lead.calls.map((c) => raised(c, 2))); s.say("high", wide()); },
    body: () => { if (!m.turned || s.turned) return false; s.turned = true; m.turned(); if (rand.chance(0.6)) cutMore(s, wilder(s, blows)); s.say("press", 4); },
    asks: () => { if ((m.widens ?? m.folds ?? m.turns) === undefined) return false; const to = m.widens ? 2 : m.folds ? rand.pick([3, 4, 5, 7].filter((x) => x !== m.inputs[1][1])) : -1, change = (c) => (c.rest ? c : c.wrap ? { ...c, of: change(c.of) } : { args: [c.args[0], to] }); s.put({ id: "lead", calls: s.get("lead").calls.map(change) }); s.say("press", 4); },
    key: () => { if (s.head.key !== home || blows < 2) return false; s.head.key = away; if (rand.chance(0.5)) cutMore(s, wilder(s, blows)); s.say("key", wide()); },
    rule: () => { const r = ruled(rand, p); if (!r) return false; setCut(s, r); s.brk.bars = null; s.say("press", span()); },
    // (Without its kick and its bass a break is soon louder than the blow: it is held down.)
    nokick: () => {
      const { snares, many } = p, all = Array.from({ length: many }, (_, i) => snares[i % snares.length]), x = rand.pick(2, 3, 4), { cut: was, bars } = s.brk;
      s.off("low", "stomp"); s.brk.bars = null; setCut(s, { code: (nm) => wrapped("  [", all.map(String), `].map(at => ${nm.chop}(at, ${x})),`, 3), uses: ["chop"] }, "0.5"); s.heat = 0.55; s.say("nokick", rand.pick(2, 4));
      s.heat = 1; s.on("low"); s.brk.bars = bars; setCut(s, was); if (bars) cutMore(s, wilder(s, blows + 1)); s.say("again", 4);
    },
    wub: () => {
      if (s.get("wub")) return false;
      const [kind, into] = rand.pick(WUBS), bars = rand.pick(4, 8, 8), [fast, slow_] = rand.pick([4, 1 / 4], [1 / 2, 6], [3, 1 / 2]), octave = s.keys.every((k) => pitch(readKey(k), 1, 1) >= 28) ? 1 : 2;
      s.off("low"); s.put({ id: "wub", name: s.name("throat"), make: `wobble("${kind}", { into: "${into}", sub: 1, octave: ${octave} })`, place: "after", loud: 0.8, octave, lows: () => [1], rows: () => `  .play([[1, ${bars * M}]])\n  .rate(t => ${dec(fast)} + ${dec(slow_ - fast)} * t)\n  .into(t => t)`.replace("+ -", "- ") });
      s.say("guest", bars); s.off("wub"); s.on("low");
    },
  };
  /** One thing after another until the time is there, `least` of them at any rate. */
  const press = (least, until) => { let done = 0; for (const x of rand.shuffle(["cut", "cut", "run", "guest", "tops", "stomp", "high", "body", "asks", "key", "rule", "nokick", "wub"])) { if (done >= Math.max(6, least) || (done >= least && s.time >= until)) break; if (moves[x]() !== false) done++; } };
  // ---- And what comes after ----
  const falls = (kind) => {
    s.head.key = home; lifted = false;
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
  s.head.key = home;
  if (ends === "home") { s.off("low", "stomp", "tops", "guest", "wub"); plain(null); s.heat = 0.56; s.say("tidy", 4); quietAll("lead"); s.heat = 0.38; setLead(lead.calls, ["  .filter(t => 0.9 - 0.55 * t)"]); s.say("last", 4); }
  else if (ends === "slow") { s.off("stomp", "tops", "guest"); plain(null); s.heat = 0.6; s.head.bpm = Math.round(pace * 0.8); s.say("slow", 2); s.head.bpm = Math.round(pace * 0.6); s.heat = 0.5; s.off("low"); s.say("tidy", 2); quietAll("lead"); s.heat = 0.36; s.head.bpm = Math.round(pace * 0.45); setLead(half(lead.calls)); s.say("last", 2); }
  else if (ends === "undone") { for (const [i, id] of ["stomp", "tops", "guest", "low", "second"].filter((id) => s.playing(id)).slice(-3).entries()) { s.get(id).is = "gone"; s.heat = [0.8, 0.62, 0.5][i]; s.say("undo", 2); } quietAll("lead"); s.brk.is = "gone"; for (const v of s.voices) if (v.is === "off") v.is = "gone"; s.heat = 0.36; s.say("last", 4); }
  else if (ends === "cut") { s.heat = 1; s.hush = M - 1; s.say("tidy", 1); for (const v of s.voices) v.is = v.id === "lead" ? "on" : "gone"; s.brk.is = "gone"; s.heat = 0.36; setLead(lead.calls.slice(0, 1).concat({ rest: 4 * M - m.bars * M })); s.say("last", 4); }
  else if (ends === "hit") { plain(null); s.heat = 0.7; s.off("stomp", "guest"); s.say("tidy", 2); cutMore(s, 0.9); s.heat = 1; s.on("low"); s.hush = M - 1; s.say("last", 1); }
  else if (ends === "drums") { quietAll("brk"); plain(null); s.heat = 0.6; s.say("tidy", 2); setCut(s, rowed([slowed(0), slowed(p.many / 2)]), "t => 0.8 - 0.6 * t"); s.heat = 0.4; s.say("last", 4); }
  else if (ends === "low") { quietAll("lead", "low"); setBass(s, s.styles[0]); setLead(); s.heat = 0.6; s.say("tidy", 4); s.off("lead"); s.get("low").tail = ["  .filter(t => 0.8 - 0.6 * t)"]; s.heat = 0.42; s.say("last", 4); }
  else { s.off("low", "stomp", "tops", "guest", "wub"); plain(null); s.heat = 0.56; s.say("tidy", 4); quietAll("lead"); s.heat = 0.4; s.say("breathe", 4); setLead(); const v = s.get("lead"), rows = s.render().split("\n"), from = rows.findIndex((r) => r.startsWith(`const ${v.name} =`)), row = rows.findIndex((r, i) => i > from && r.startsWith("  .play(")); rows[row] = `  .play(${m.name}(`; rows.length = row + 1; s.commits.push({ bars: 2, what: "last", text: rows.join("\n"), unfinished: true, drop: false, heat: s.heat, bpm: s.head.bpm, key: home, loud: s.loud(), high: s.reach() }); s.time += (2 * M * 60) / pace; }
  // (A song that is over too soon stays longer where one likes to be.)
  const stays = ["breathe", "blow", "high", "key", "open", "run", "join", "half", "again", "press"];
  for (const c of s.commits.map((c, i) => [c, stays.indexOf(c.what), i]).filter(([c, k]) => k >= 0 && c.bars >= 2 && c.bars <= 4).sort((a, b) => a[1] - b[1] || b[2] - a[2]).map(([c]) => c)) { if (s.time >= 114) break; s.time += (c.bars * M * 60) / c.bpm; c.bars *= 2; }
  return { ...s, lead, second };
}

/** How good it is, as far as that can be told by who has not heard it; or why it is none, and whether it could still be played if there were no other. */
function judged(s) {
  const { commits, time } = s, blows = commits.map((c, i) => [c, i]).filter(([c]) => c.drop), none = (why, soft = false) => ({ y: null, why, soft });
  if (s.slip) return none(s.slip);
  if (!s.lead.fits || !s.second.fits) return none("nobody can play that");
  if (commits.some((c) => c.high.high > 86)) return none("too high"); if (commits.some((c) => c.high.low < 28)) return none("too low");
  if (s.most > ROWS + 2) return none(`${s.most} rows`, true); if (commits.length < 16 || commits.length > 38) return none(`${commits.length} commits`, true); if (time < 105 || time > 225) return none(`${time.toFixed(0)} s`, true);
  for (const [c, i] of blows) if (i && c.loud - commits.slice(0, i).findLast((x) => x.what !== "hole").loud < 4.5) return none("a blow that is none", true);
  const first = blows.find(([, i]) => i) ?? blows[0], rows = first[0].text.split("\n").filter((r) => /^  \[.*\],?$/.test(r)), other = new Set(rows).size;
  return { y: 0.62 * s.motif.y + 0.16 * Math.min(1, other / 3) + 0.12 * (1 - Math.abs(time - 150) / 120) + 0.1 * Math.min(1, new Set(commits.map((c) => c.what)).size / 14), why: "", soft: false };
}

/** Packs a song is dealt from: so neighbours have other cards. */
const PACES = [172, 188, 166, 200, 178, 194, 160, 184, 206, 174], METRES = [4, 4, 4, 3, 4, 4, 4, 4, 5, 4, 4], LOVES = ["open", "gaps", "figure", "open", "over", "folds", "open"], BLOWS = [2, 3, 2, 3, 4, 2, 3, 2];
/** What song `n` is dealt. */
const dealt = (n) => ({ thread: deal(THREADS, n, "thread"), telling: deal(Array.from({ length: TELLINGS }, (_, i) => i), n, "telling"), lead: deal(LEADS, n, "lead"), second: deal(SECONDS, n, "second"), pad: deal(PADS, n, "pad"), kit: deal(KITS, n, "kit"), mode: deal(MODES, n, "mode"), pace: deal(PACES, n, "pace"), meter: deal(METRES, n, "metre"), kind: deal(LOVES, n, "kind"), open: deal(OPENS, n, "open"), rise: deal(RISES, n, "rise"), fall: deal(FALLS, n, "fall"), ends: deal(ENDS, n, "ends"), blows: deal(BLOWS, n, "blows"), span: deal(SPANS, n, "span") });
/** How much it counts that two have a card in common. */
const COUNTS = { lead: 4, open: 2, mode: 1, kit: 1.5, second: 1.5, kind: 1, meter: 0.5, fall: 0.5, rise: 0.5, ends: 0.5, span: 1, pace: 0.5 };
/** So many songs at least lie between two of the same thread; and so far back it is known how it was told. */
const APART = 22, LONG = 72;
/** A song that has as little as can be of those that were heard, the last of them first: out of some numbers that `chance()` (0 to 1) draws. */
export function fresh(heard, chance) {
  const before = heard.slice(0, LONG).map(dealt);
  let best = null;
  for (let i = 0; i < 100; i++) {
    const n = Math.floor(chance() * 999000), own = dealt(n);
    let y = 0;
    before.forEach((was, k) => {
      if (was.thread === own.thread) y += k < APART ? 1000 : was.telling === own.telling ? 40 * (1 - k / LONG) : 0;
      if (k < 11) for (const card in COUNTS) if (was[card] === own[card]) y += COUNTS[card] * (1 - k / 16);
    });
    if (!heard.includes(n) && (!best || y < best.y)) best = { n, y };
  }
  return best.n;
}
/** Song `n` of those without end, from 0 on: `{ title, code, commits }`, as one that somebody has written. */
export function endless(n) {
  const given = dealt(n);
  let best = null, good = 0, spare = null;
  const no = [];
  // (Some are written and the best of them is kept. Where what was dealt does not come to a song, others are drawn: first its form, and then who plays it.)
  for (let i = 0; i < 160 && good < 8 && !(best && i >= 40); i++) {
    const rand = random(`endless/breakcore/${n}/${i}`), other = best && best.i < 10 ? 0 : i, draw = rand.fork("cards");
    const cards = { ...given, ...(other >= 10 && { open: draw.pick(OPENS), rise: draw.pick(RISES), fall: draw.pick(FALLS), ends: draw.pick(ENDS), blows: draw.pick(BLOWS), span: draw.pick(SPANS) }), ...(other >= 30 && { lead: draw.pick(LEADS), second: draw.pick(SECONDS), kind: draw.pick(LOVES) }) };
    const s = written(rand, cards), { y, why, soft } = judged(s);
    if (y === null) { no.push(why); if (soft) spare ??= { s, y: 0, cards, why }; continue; }
    good++; if (!best || y > best.y) best = { s, y, cards, i };
  }
  best ??= spare;
  if (!best) throw new Error(`no song for ${n}: ${[...new Set(no)].join(", ")}`);
  // (He says what he has done when it is done. What he is still typing he has not said to its end.)
  const { title, commits, tells } = best.s, says = tells.tell(commits.map((c) => c.what)).map((x, i) => (commits[i].unfinished ? { ...x, why: x.why.slice(0, -4) } : x));
  return { title, code: commits[0].text, commits: commits.map(({ bars, text, drop, unfinished }, i) => ({ bars, why: says[i].why, ...(i && { text }), ...(drop && { drop }), ...(unfinished && { unfinished }) })), about: { y: best.y, no, spare: best.why ?? "", what: commits.map((c) => c.what), said: says.map((x) => x.line), loud: commits.map((c) => c.loud), thread: THREADS.indexOf(given.thread), cards: best.cards } };
}
