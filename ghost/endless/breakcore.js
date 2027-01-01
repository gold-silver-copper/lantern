// A producer of breakcore. He holds a song in his head: a motif and who plays it, a break and the knives for it, a bass, a story; does one thing after
// another to it, and writes the whole text down after each. What he has written is JavaScript like any other program's, and his commits are what is
// other in it than before. The same number is the same song for ever; he runs nothing, and what he judges he judges by what he has in his head.

import { random } from "../../music/random.js";
import { pitch, readKey } from "../../music/song.js";
import { KITS, KNIVES, bar, parts, phrase, played, recorded, roll, rowed, ruled, straight } from "./cuts.js";
import { WIDE, deal, dec, num, some, weighed, wrapped } from "./deal.js";
import { THREADS, teller } from "./stories.js";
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
  "drums deck strange sub808 wobble reese acid supersaw haze stab siren drone lead pad bell pluck sweeps n b x i t bar at by end last home close over lift from start top high peak fold every count gap lost holes wide reach stretch turn side times root hop line new in of do if for let var case void with this").split(" "));

// ---- A song as he holds it ----

class Song {
  constructor(rand, cards) {
    Object.assign(this, { rand, cards, tells: teller(rand.fork("story"), cards.thread), heat: 0.45, voices: [], brk: null, hush: 0, commits: [], most: 0, slip: false, names: new Set(TAKEN), used: new Map() });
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
    for (const id of ["tops", "pad", "guest", "stomp", "second"]) { if (text.split("\n").length <= ROWS) break; if (this.playing(id) && this.came !== id) { this.get(id).is = "gone"; text = this.render(); } }
    const rows = text.split("\n");
    this.most = Math.max(this.most, rows.length); if (rows.some((r) => r.length > WIDE)) this.slip = `a row of ${Math.max(...rows.map((r) => r.length))}`;
    if (text === this.commits.at(-1)?.text) { this.commits.at(-1).bars += bars; return; }
    this.commits.push({ bars, what, why: this.tells.line(what), text, drop, unfinished, heat: this.heat, bpm: this.head.bpm, key: this.head.key, loud: this.loud(), high: this.reach() });
    this.hush = 0; this.came = null;
  }
  /** About how loud it is, dB: who plays, how much of it there is, and how hot. Nobody has heard it. */
  loud() {
    let e = 1e-4;
    for (const v of this.voices) if (v.is === "on") e += v.loud ?? 0.12;
    if (this.brk?.is === "on") e += this.brk.filter ? 0.25 : 0.9;
    return 10 * Math.log10(e) + 14 * Math.log10(0.46 + 0.54 * this.heat);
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
  const moved = best.by ? calls.map((c) => (c.rest ? c : { wrap: "up", of: c, args: [best.by] })) : calls;
  return { make: `${who}(${[kind, `{ octave: ${best.o} }`].filter(Boolean).join(", ")})`, octave: best.o, range: [low, high], means, calls: moved, fits: best.out < 0.12, mouth: ["singer", "voice", "witch", "scream"].includes(who) };
}
const raised = (c, by) => { if (c.rest) return c; if (c.wrap === "up") { const to = c.args[0] + by; return to ? { ...c, args: [to] } : c.of; } return { wrap: "up", of: c, args: [by] }; };

/** The basses: each a function of the root, as it is written and as it goes. */
function basses(rand, meter) {
  const M = meter, hop = rand.pick(4, 4, 7, 2, 5), twelve = Array.from({ length: 2 * M }, (_, i) => (i % 4 === 0 ? 0 : rand.pick(0, 0, 0, 2, 4, 1, 7, -1))), name = rand.pick("dig", "step", "pull", "walk", "lean", "haul"), run = rand.pick("run", "tread", "chase", "legs");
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
    const makes = [["reese", `reese({ open: ${rand.int(30, 48)}0, sub: 1, level: -5 })`], ["sub808", `sub808({ drive: ${rand.pick(1.7, 2, 2.4)}, ring: ${rand.pick(1.6, 2.4, 3)} })`], ["reese", `reese({ open: ${rand.int(50, 70)}0, drive: 3, sub: 1, level: -6 })`]], [who, make] = rand.pick(makes);
    // (The octave in which its lowest note is over 41 Hz, in every key the song will have.)
    const lowest = (o, root) => Math.min(...s.keys.flatMap((k) => way.flatMap((r) => s.styles.flatMap((x) => x.lows(root(r)))).map((d) => pitch(readKey(k), d, o)))), octave = lowest(1, (r) => r) >= 28 ? 1 : 2, under = (r) => (r > 4 ? r - 7 : r);
    // (Where that is the second, its upper roots go under the others.)
    if (octave === 2 && way.some((r) => r > 4) && lowest(2, under) >= 28) { s.deep = true; s.root = under; }
    s.put({ id: "low", name: s.name("low"), who, octave, make: make.replace(" })", `, octave: ${octave} })`), place: "after", loud: 0.8, way: true });
  }
  const own = s.get("low");
  Object.assign(own, { style, is: "on", fn: () => style.code, rows: () => (s.deep ? `  .play(way.map(n => n > 4 ? n - 7 : n)\n    .flatMap(root => ${style.name}(root)))` : `  .play(way.flatMap(root => ${style.name}(root)))`), lows: () => way.flatMap((r) => style.lows(s.root(r))) });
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

const OPENS = ["lead", "break", "blow", "pad", "voice", "slow", "low", "lead"], RISES = ["classic", "long", "none", "speed", "double", "classic", "false"], FALLS = ["alone", "half", "undone", "slow", "stop", "voices", "wub"], ENDS = ["home", "slow", "undone", "cut", "typed", "home", "hit"];

/** One candidate: a whole song. */
function written(rand, cards) {
  const s = new Song(rand, cards), { mode: [mode, turn], meter } = cards, M = meter;
  const pace = cards.pace + rand.int(-4, 4), tonic = rand.pick("e", "f", "f#", "g", "g#", "a", "bb", "b", "d", "c#", "c"), TONES = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"], at = TONES.indexOf(tonic), lifts = [2, 3, -2, 1, 5].filter((x) => at + x >= 0 && at + x < 12), lift = rand.pick(lifts);
  const home = `${tonic} ${mode}`, away = `${TONES[at + lift]} ${mode}`;
  s.head = { bpm: pace, key: home, meter, room: [dec(rand.int(9, 48) / 10), dec(rand.int(3, 6) / 10)], echo: [rand.pick(3 / 4, 3 / 4, 1 / 2, 3 / 8, 1, 2 / 3), dec(rand.int(35, 50) / 100)] };
  s.keys = [home, away]; s.way = rand.pick(WAYS[turn]); s.root = (r) => r;
  // ---- What it is about ----
  s.motif = motif(rand.fork("tune"), { name: "", way: s.way, meter, kinds: [cards.kind, "open"] });
  s.motif.name = s.name("motif");
  const m = s.motif, ask = m.calls.map((args) => ({ args })), lead = seated(s, cards.lead, ask, s.keys), part = rand.pick("under", "under", "answers", "over");
  const spaced = (calls, late) => calls.flatMap((c) => (late ? [{ rest: m.bars * M }, c] : [c, { rest: m.bars * M }]));
  const few = ask.slice(0, Math.max(1, ask.length / 2)), long = m.even ? few.map((c) => ({ wrap: "slow", of: c })) : ask, theirs = part === "answers" ? spaced(few, true) : part === "over" ? long.map((c) => raised(c, 2)) : long.map((c) => raised(c, -2)), second = seated(s, cards.second, theirs, s.keys);
  // (Who can take two notes at once may have his tune in octaves.)
  const two = !lead.means && !m.gaps && !["flute", "sitar", "theremin"].includes(cards.lead[0]), octaves = (calls) => calls.map((c) => (c.rest ? c : { wrap: "both", of: c }));
  const setLead = (calls = lead.calls, more = []) => s.put({ id: "lead", name: s.get("lead")?.name ?? s.name("lead"), ...lead, calls, loud: 0.3, tail: [...(lead.means ? [`  .means("${lead.means}")`] : []), ...more] });
  const setSecond = (calls = second.calls) => s.put({ id: "second", name: s.get("second")?.name ?? s.name("voice"), ...second, calls, loud: 0.22, tail: second.means ? [`  .means("${second.means}")`] : [] });
  const [padWho, padArgs] = cards.pad, setPad = () => s.put({ id: "pad", name: s.get("pad")?.name ?? s.name("pad"), make: `${padWho}(${padArgs})`, way: true, rows: () => `  .play(way.map(root => chord(root${M === 4 ? "" : `, ${M}`})))`, loud: 0.15, tail: [] });
  // ---- The break ----
  const b = played(rand.fork("break"), meter, cards.kit), has = ["chop", ...some(rand, ["flip", "climb", "tuned", "three", "duck"], rand.int(1, 3))], names = {};
  for (const k of [...has, "half", "chop"]) names[k] ??= (() => { const free = KNIVES[k].names.filter((x) => !s.names.has(x)), x = rand.pick(free.length ? free : [`${k}s`]); s.names.add(x); return x; })();
  s.brk = { name: s.name("drums"), b, p: parts(b), knives: has, names, cut: straight(parts(b)), filter: null, is: "gone", bars: null };
  s.styles = basses(rand, meter);
  for (const x of s.styles) { if (s.names.has(x.name)) { const other = `${x.name}s`; x.code = x.code.replaceAll(x.name, other); x.name = other; } s.names.add(x.name); }
  // (Where bars are short four of them are soon over.)
  const wide = (x) => (pace * (4 / M) > 178 && rand.chance(0.6) ? 2 * x : x);
  const plain = (filter) => setCut(s, straight(s.brk.p), filter);

  // ---- How it opens ----
  const { open } = cards;
  if (open === "blow") { s.heat = 1; setLead(); plain(null); cutMore(s, 0.35); setBass(s, s.styles[0]); s.say("blow", wide(4), { drop: true }); }
  else if (open === "break") { s.heat = 0.5; plain(dec(rand.int(38, 50) / 100)); s.say("open", 4); setLead(); s.say("join", 4); }
  else if (open === "pad") { s.heat = 0.42; setPad(); setSecond(); s.say("open", wide(4)); setLead(); s.say("join", 4); s.heat = 0.5; plain(dec(rand.int(38, 50) / 100)); s.say("beat", 4); }
  else if (open === "voice") { s.heat = 0.42; setSecond(); s.say("open", 4); setLead(); s.say("join", 4); plain(0.4); s.say("beat", 4); }
  else if (open === "slow") { s.heat = 0.45; s.head.bpm = Math.round(pace * 0.68); setLead(); s.say("open", 4); setCut(s, rowed([Array.from({ length: s.brk.p.many / 2 }, (_, i) => ({ knife: "half", args: [i] }))])); s.say("beat", 4); s.head.bpm = pace; plain(0.5); s.say("fast", 4); }
  else if (open === "low") { s.heat = 0.5; setBass(s, s.styles[0]); setLead(lead.calls.slice(0, few.length)); s.say("open", 4); plain(0.45); setLead(); s.say("beat", 4); }
  else { s.heat = 0.45; setLead(rand.chance(0.4) && m.bars === 1 ? spaced(lead.calls.slice(0, 2), false) : lead.calls); s.say("open", 4); setLead(); plain(dec(rand.int(36, 48) / 100)); s.say("beat", 4); }

  // ---- What leads up to a blow ----
  const quietAll = (...but) => { for (const v of s.voices) if (!but.includes(v.id)) s.off(v.id); if (!but.includes("brk") && s.brk.is === "on") s.brk.is = "off"; };
  const hole = (stays) => { s.heat = 0.42; quietAll(...(stays ? [stays] : [])); s.hush = Math.min(M - 1, rand.pick(2, 3, 3)); s.say("hole", 1); };
  const rising = (kind, k) => {
    s.off("low", "stomp", "tops", "guest", "wub");
    if (kind === "none") { hole(rand.chance(0.5) ? "lead" : null); return; }
    s.heat = 0.46;
    const two = s.brk.p.many, loop = rowed([Array.from({ length: two }, (_, i) => (i < two - 2 ? i % 2 : { knife: "chop", args: [s.brk.p.snares[0]] }))]), up = `t => ${rand.pick(0.3, 0.35, 0.25)} + ${rand.pick(0.45, 0.5, 0.55)} * t`, on = `t => 0.5 + ${rand.pick(0.35, 0.4, 0.45)} * t`;
    if (kind === "long") { s.off("pad"); setCut(s, k > 1 ? rowed(phrase(rand, s.brk.p, has, 0.3, 2)) : straight(s.brk.p), up); s.say("rise", 4); }
    else if (kind === "speed") { s.head.bpm = Math.round(pace * 0.86); s.off("pad"); setCut(s, loop, up); s.say("fast", 2); s.head.bpm = pace; }
    else { s.off("pad"); setCut(s, loop, up); s.say("rise", 2); }
    if (kind !== "long") { s.heat = 0.44; s.off("second"); setCut(s, roll(rand, s.brk.p, has), on); s.say("roll", 1); if (kind === "double") { setCut(s, roll(rand, s.brk.p, has), null); s.say("roll", 1); } }
    hole(rand.chance(0.3) ? "lead" : null);
  };
  // ---- A blow ----
  const high = (calls) => calls.map((c) => raised(c, 2));
  let lifted = false, blows = 0;
  const strikes = () => {
    blows++; s.heat = 1;
    s.brk.bars = phrase(rand, s.brk.p, has, wilder(s, blows - 1)); setCut(s, rowed(s.brk.bars));
    setBass(s, blows > 2 && rand.chance(0.5) ? s.styles[1] : s.get("low")?.style ?? s.styles[0]);
    setLead(blows > 1 && two && rand.chance(0.5) ? octaves(lead.calls) : lead.calls);
    if (blows > 1 || rand.chance(0.4)) setSecond();
    if (rand.chance(0.3 + 0.2 * blows) || s.get("stomp")) stomp();
    if (blows > 1) for (const id of ["tops", "guest"]) if (rand.chance(0.5)) s.on(id);
    s.say("blow", wide(4), { drop: true });
  };
  const stomp = () => s.put({ id: "stomp", name: s.get("stomp")?.name ?? s.name("extra"), make: 'drums("gabber")', place: "after", loud: 0.25, rows: () => `  .kick(${s.stomps ??= M === 4 ? rand.pick("n => n % 4 === 0", "n => n === 0 || n === 6 || n === 10", "n => n % 4 === 0 || n === 14", "n => n % 6 === 0") : rand.pick("n => n % 4 === 0", "n => n % 6 === 0")})` });
  const moves = {
    cut: () => { cutMore(s, wilder(s, blows)); s.say("press", 4); },
    run: () => { if (s.get("low").style === s.styles[1]) return false; setBass(s, s.styles[1]); if (rand.chance(0.5)) cutMore(s, wilder(s, blows)); s.say("run", 4); },
    guest: () => {
      if (s.get("guest")) return false;
      const [kind, octave, top] = rand.pick(SCREAMS), line = part === "answers" || rand.chance(0.5) ? spaced(few, rand.chance(0.6)) : [{ rest: 2 * M }, ...few.slice(0, 1), ...(m.bars === 1 ? [{ rest: M }] : [])], sits = seated(s, ["scream", `"${kind}"`, octave, octave * 12 + 6, top], line, s.keys);
      s.put({ id: "guest", name: s.name("throat"), ...sits, calls: sits.calls, loud: 0.2 }); s.say("guest", 4);
    },
    tops: () => { if (s.get("tops")) return false; const every = rand.pick(2, 2, 1, 3), r = rand.pick(3, 3, 6, 4); s.put({ id: "tops", name: s.name("extra"), make: 'drums("tight")', place: "after", loud: 0.06, rows: () => `  .hat((n, bar) =>\n    bar % 2 && n > ${4 * M - 5} ? roll(${r}) : n % ${every} === 0)` }); cutMore(s, wilder(s, blows)); s.say("press", 4); },
    stomp: () => { if (s.playing("stomp")) { s.stomps = M === 4 ? rand.pick("n => n % 2 === 0", "n => n % 3 === 0", "n => n % 4 === 0 || n > 13") : "n => n % 2 === 0"; stomp(); } else stomp(); s.say("press", 4); },
    high: () => { if (lifted) return false; lifted = true; const up = seated(s, cards.lead, high(ask), s.keys); setLead(up.octave === lead.octave ? up.calls : two ? octaves(lead.calls) : high(lead.calls)); s.say("high", 4); },
    body: () => { if (!m.turned || s.turned) return false; s.turned = true; m.turned(); if (rand.chance(0.6)) cutMore(s, wilder(s, blows)); s.say("press", 4); },
    asks: () => { const k = m.widens ?? m.folds ?? m.turns; if (k === undefined) return false; const to = m.widens ? 2 : m.folds ? rand.pick([3, 4, 5, 7].filter((x) => x !== m.inputs[1][1])) : -1, change = (c) => (c.rest ? c : c.wrap ? { ...c, of: change(c.of) } : { args: [c.args[0], to] }); s.put({ id: "lead", calls: s.get("lead").calls.map(change) }); s.say("press", 4); },
    key: () => { if (s.head.key !== home || blows < 2) return false; s.head.key = away; if (rand.chance(0.5)) cutMore(s, wilder(s, blows)); s.say("key", 4); },
    rule: () => { const r = ruled(rand, s.brk.p); if (!r) return false; setCut(s, r); s.brk.bars = null; s.say("press", 4); },
    nokick: () => { const { snares, many } = s.brk.p, all = Array.from({ length: many }, (_, i) => snares[i % snares.length]), x = rand.pick(3, 4, 6); s.off("low", "stomp"); const was = s.brk.cut; setCut(s, { code: (nm) => wrapped("  [", all.map(String), `].map(at => ${nm.chop}(at, ${x})),`, 3), uses: ["chop"] }); s.heat = 0.8; s.say("nokick", rand.pick(2, 4)); s.heat = 1; s.on("low"); setCut(s, was); if (s.brk.bars) cutMore(s, wilder(s, blows + 1)); s.say("again", 4); },
    wub: () => { if (s.get("wub")) return false; const [kind, into] = rand.pick(WUBS), long = rand.pick(4, 8, 8) * M, [fast, slow_] = rand.pick([4, 1 / 4], [1 / 2, 6], [3, 1 / 2]), octave = s.keys.every((k) => pitch(readKey(k), 1, 1) >= 28) ? 1 : 2; s.off("low"); s.put({ id: "wub", name: s.name("throat"), make: `wobble("${kind}", { into: "${into}", sub: 1, octave: ${octave} })`, place: "after", loud: 0.8, octave, lows: () => [1], rows: () => `  .play([[1, ${long}]])\n  .rate(t => ${dec(fast)} + ${dec(slow_ - fast)} * t)\n  .into(t => t)`.replace("+ -", "- ") }); s.say("guest", long / M > 4 ? 8 : 4); s.off("wub"); s.on("low"); },
  };
  const press = (many) => { const all = rand.shuffle(["cut", "cut", "run", "guest", "tops", "stomp", "high", "body", "asks", "key", "rule", "nokick", "wub"]); let done = 0; for (const x of all) { if (done >= many) break; if (moves[x]() !== false) done++; } };
  // ---- And what comes after ----
  const falls = (kind) => {
    s.head.key = home; lifted = false;
    if (kind === "alone") { quietAll("lead"); s.heat = 0.42; setLead(m.gaps || rand.chance(0.5) ? lead.calls : lead.calls.slice(0, Math.max(1, lead.calls.length / 2)).map((c) => (c.rest ? c : { wrap: "slow", of: c }))); s.say("breathe", wide(4)); if (rand.chance(0.5)) { setPad(); s.say("join", 4); } }
    else if (kind === "voices") { quietAll(); s.heat = 0.42; setSecond(); setPad(); s.say("breathe", wide(4)); setLead(); s.say("join", 4); }
    else if (kind === "slow") { quietAll("lead", "pad"); s.heat = 0.42; s.head.bpm = Math.round(pace * rand.pick(0.62, 0.7, 0.75)); setLead(lead.calls); setPad(); s.say("slow", 4); setSecond(); s.say("join", 4); s.head.bpm = pace; }
    else if (kind === "stop") { quietAll(); s.heat = 0.4; s.hush = 0; s.say("hole", 1); setLead(); s.say("breathe", wide(4)); }
    else if (kind === "half") { quietAll("lead"); s.heat = 0.56; setLead(); setPad(); const many = s.brk.p.many; setCut(s, rowed([0, 1].map((k) => Array.from({ length: many / 2 }, (_, i) => ({ knife: "half", args: [i + (k * many) / 2] }))))); s.brk.bars = null; s.say("half", 8); }
    else if (kind === "wub") { quietAll(); s.heat = 0.6; s.on("lead"); setLead(); if (moves.wub() === false) s.say("breathe", 4); quietAll("lead"); s.heat = 0.44; s.say("breathe", 4); }
    else { s.heat = 0.8; const gone = ["stomp", "tops", "guest", "low", "second", "pad"].filter((id) => s.playing(id)); for (const [i, id] of rand.shuffle(gone).slice(0, 3).entries()) { s.off(id); s.heat = [0.74, 0.62, 0.52][i]; s.say("undo", 2); } quietAll("lead"); s.heat = 0.4; s.say("breathe", 4); }
  };

  // ---- From blow to blow ----
  const many = cards.blows, kinds = rand.shuffle(RISES), down = [cards.fall, ...rand.shuffle(FALLS.filter((x) => x !== cards.fall))];
  if (open === "blow") { blows = 1; press(rand.int(1, 2)); falls(down.shift()); }
  else { const all = rand.shuffle(["cut", "second", "pad"]).slice(0, rand.int(1, 2)); for (const x of all) { s.heat = 0.54; if (x === "cut") { s.brk.bars = phrase(rand, s.brk.p, has, 0.15, 2); setCut(s, rowed(s.brk.bars), s.brk.filter && "t => 0.45 + 0.3 * t"); s.say("cut", 4); } else if (x === "second") { if (s.playing("second")) continue; setSecond(); s.say("join", 4); } else { if (s.playing("pad")) continue; setPad(); s.say("join", 4); } } }
  for (let k = blows; k < many; k++) {
    let kind = k === (open === "blow" ? 1 : 0) ? cards.rise : kinds[k % kinds.length];
    if (k > (open === "blow" ? 1 : 0)) { plain(0.5); s.heat = 0.5; s.say("again", rand.pick(2, 4)); }
    if (kind === "false") { rising("classic", k + 1); s.heat = 0.42; s.on("lead"); setLead(); s.say("false", 4); kind = "none"; }
    rising(kind, k + 1); strikes(); press(rand.int(2, k === many - 1 ? 4 : 3));
    if (k < many - 1) falls(down.shift() ?? "alone");
  }
  // ---- How it is over ----
  const { ends } = cards;
  s.head.key = home;
  if (ends === "home") { s.off("low", "stomp", "tops", "guest", "wub"); plain(null); s.heat = 0.56; s.say("tidy", 4); quietAll("lead"); s.heat = 0.38; setLead(lead.calls, ["  .filter(t => 0.9 - 0.55 * t)"]); s.say("last", 4); }
  else if (ends === "slow") { s.off("stomp", "tops", "guest"); plain(null); s.heat = 0.6; s.head.bpm = Math.round(pace * 0.8); s.say("slow", 2); s.head.bpm = Math.round(pace * 0.6); s.heat = 0.5; s.off("low"); s.say("tidy", 2); quietAll("lead"); s.heat = 0.36; s.head.bpm = Math.round(pace * 0.45); setLead(lead.calls.slice(0, Math.max(1, lead.calls.length / 2))); s.say("last", 2); }
  else if (ends === "undone") { for (const [i, id] of ["stomp", "tops", "guest", "low", "second"].filter((id) => s.playing(id)).slice(-3).entries()) { const v = s.get(id); v.is = "gone"; s.heat = [0.8, 0.62, 0.5][i]; s.say("undo", 2); } s.brk.is = "gone"; s.get("lead") && quietAll("lead"); for (const v of s.voices) if (v.is === "off") v.is = "gone"; s.heat = 0.36; s.say("last", 4); }
  else if (ends === "cut") { s.heat = 1; s.hush = M - 1; s.say("tidy", 1); for (const v of s.voices) v.is = v.id === "lead" ? "on" : "gone"; s.brk.is = "gone"; s.heat = 0.36; setLead(lead.calls.slice(0, 1).concat({ rest: 4 * M - m.bars * M })); s.say("last", 4); }
  else if (ends === "hit") { s.hush = 0; plain(null); s.heat = 0.7; s.off("stomp", "guest"); s.say("tidy", 2); cutMore(s, 0.9); s.heat = 1; s.on("low"); s.hush = M - 1; s.say("last", 1); }
  else { s.off("low", "stomp", "tops", "guest", "wub"); plain(null); s.heat = 0.56; s.say("tidy", 4); quietAll("lead"); s.heat = 0.4; s.say("breathe", 4); setLead(); const v = s.get("lead"), text = s.render(), rows = text.split("\n"), from = rows.findIndex((r) => r.startsWith(`const ${v.name} =`)), row = rows.findIndex((r, i) => i > from && r.startsWith("  .play(")); rows[row] = `  .play(${m.name}(`; rows.length = row + 1; s.commits.push({ bars: 2, what: "last", why: s.tells.line("last").slice(0, -4), text: rows.join("\n"), unfinished: true, drop: false, heat: s.heat, bpm: s.head.bpm, key: home, loud: s.loud(), high: s.reach() }); }
  return { ...s, lead, second };
}

/** How good it is, as far as that can be told by who has not heard it; nothing, and why, if it is none. */
function judged(s, cards) {
  const { commits, meter = cards.meter } = s, seconds = commits.reduce((t, c) => t + (c.bars * meter * 60) / c.bpm, 0), blows = commits.map((c, i) => [c, i]).filter(([c]) => c.drop);
  if (s.slip) return [null, s.slip]; if (s.most > ROWS + 3) return [null, `${s.most} rows`]; if (commits.length < 16 || commits.length > 38) return [null, `${commits.length} commits`]; if (seconds < 105 || seconds > 225) return [null, `${seconds.toFixed(0)} s`];
  if (!s.lead.fits || !s.second.fits) return [null, "nobody can play that"];
  if (commits.some((c) => c.high.high > 86)) return [null, "too high"]; if (commits.some((c) => c.high.low < 28)) return [null, "too low"];
  for (const [c, i] of blows) if (i && c.loud - commits.slice(0, i).findLast((x) => x.what !== "hole").loud < 5) return [null, "a blow that is none"];
  const first = blows.find(([, i]) => i) ?? blows[0], rows = first[0].text.split("\n").filter((r) => /^  \[.*\],?$/.test(r)), other = new Set(rows).size;
  return [0.62 * s.motif.y + 0.16 * Math.min(1, other / 3) + 0.12 * (1 - Math.abs(seconds - 155) / 120) + 0.1 * Math.min(1, new Set(commits.map((c) => c.what)).size / 14), ""];
}

/** Packs a song is dealt from: so neighbours have other cards. */
const PACES = [172, 188, 166, 200, 178, 194, 160, 184, 206, 174], METRES = [4, 4, 4, 3, 4, 4, 4, 4, 5, 4, 4], LOVES = ["open", "gaps", "figure", "open", "over", "folds", "open"];
/** What song `n` is dealt. */
const dealt = (n) => ({ thread: deal(THREADS, n, "thread"), lead: deal(LEADS, n, "lead"), second: deal(SECONDS, n, "second"), pad: deal(PADS, n, "pad"), kit: deal(KITS, n, "kit"), mode: deal(MODES, n, "mode"), pace: deal(PACES, n, "pace"), meter: deal(METRES, n, "metre"), kind: deal(LOVES, n, "kind"), open: deal(OPENS, n, "open"), rise: deal(RISES, n, "rise"), fall: deal(FALLS, n, "fall"), ends: deal(ENDS, n, "ends"), blows: deal([2, 3, 2, 3, 4, 2, 3, 2], n, "blows") });
/** How much it counts that two have a card in common. */
const COUNTS = { thread: 6, lead: 4, open: 2, mode: 1, kit: 1.5, second: 1.5, kind: 1, meter: 0.5, fall: 0.5, rise: 0.5, ends: 0.5, pace: 0.5 };
/** A song that has as little as can be of those that were heard, the last of them first: out of some numbers that `chance()` (0 to 1) draws. */
export function fresh(heard, chance) {
  const before = heard.slice(0, 11).map(dealt);
  let best = null;
  for (let i = 0; i < 60; i++) {
    const n = Math.floor(chance() * 999000), own = dealt(n), y = before.reduce((t, was, k) => t + Object.entries(COUNTS).reduce((a, [card, much]) => a + (was[card] === own[card] ? much : 0), 0) * (1 - k / 16), 0);
    if (!heard.includes(n) && (!best || y < best.y)) best = { n, y };
  }
  return best.n;
}
/** Song `n` of those without end, from 0 on: `{ title, code, commits }`, as one that somebody has written. */
export function endless(n) {
  const cards = dealt(n);
  let best = null, good = 0;
  const no = [];
  // (Some are written and the best of them is kept; of a hard hand more are tried.)
  for (let i = 0; i < 60 && good < 8; i++) { const s = written(random(`endless/breakcore/${n}/${i}`), cards), [y, why] = judged(s, cards); if (y === null) { no.push(why); continue; } good++; if (!best || y > best.y) best = { s, y }; }
  if (!best) throw new Error(`no song for ${n}: ${[...new Set(no)].join(", ")}`);
  const { title, commits } = best.s;
  return { title, code: commits[0].text, commits: commits.map(({ bars, why, text, drop, unfinished }, i) => ({ bars, why, ...(i && { text }), ...(drop && { drop }), ...(unfinished && { unfinished }) })), about: { y: best.y, no: no.length, what: commits.map((c) => c.what), loud: commits.map((c) => c.loud), thread: THREADS.indexOf(cards.thread), cards } };
}
