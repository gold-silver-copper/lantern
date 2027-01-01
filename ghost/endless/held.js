// A song as he holds it who writes one: who plays and what, how hot, how fast; and after each thing he does to it the whole text, written down as a commit. Nothing is run
// here: what he knows of it he knows from what he has in his head. What is only one genre's is in that genre's file, which takes this further (`class extends Held`).

import { pitch, readKey } from "../../music/song.js";
import { hers } from "./his.js";
import { HIGHEST, LOWEST, SINGS } from "../song.js";
import { WIDE, dec, num, wrapped } from "./deal.js";
import { teller } from "./stories.js";

/** The longest text, in rows. */
export const ROWS = 45;
/** Words that are taken: what the kit calls its own, what the helpers and inputs are called, and what is JavaScript's. (`static` may be a name where a text is run, and is one in songs that are there.) */
const TAKEN = new Set(("bpm key meter heat hall delay way slow both turned rest chord up slice roll room echo hush hard slide mute sharp flat bend shake soft say pick Math piano harpsichord clavinet epiano violin viola cello contrabass erhu strings flute clarinet oboe bassoon recorder shakuhachi ney bansuri gaida " +
  "horn trumpet trombone tuba harp nylon steel lute oud koto kora kanun tambura sitar tanpura guitar bass clean organ tonewheels accordion bandoneon marimba vibraphone glockenspiel xylophone balafon musicbox steelpan tubular churchbell templebell bowl gong tamtam saron bonang kempul singer choir monks witch scream shout voice talkbox theremin saw " +
  "drums deck strange sub808 wobble reese acid supersaw haze stab siren drone lead pad bell pluck sweeps n b x i t bar at by end last home close over lift from start top high peak fold every count gap lost holes wide reach stretch turn side times root hop late mirror line new in of do if for let var case void with this " +
  "break catch class const continue debugger default delete else enum export extends false finally function import instanceof null return super switch throw true try typeof while yield await eval arguments undefined NaN Infinity").split(" "));

/** And what is taken where a song plays along that somebody has brought. */
const REEL = ["tape", "words", "run", "brake", "spin", "each", "measure", "song", "band", "she"];

/** What may be done to a line by name: as it is written (nothing, if the kit has it), and what it gives. */
const HELPERS = {
  up: { of: (line, by) => line.map(([n, b]) => [n === null ? null : n + by, b]) },
  slow: { code: "const slow = (line, times = 2) =>\n  line.map(([n, b]) => [n, b * times])", of: (line, times = 2) => line.map(([n, b]) => [n, b * times]) },
  // (The octave under it counts for nobody's reach.)
  both: { code: "const both = line =>\n  line.map(([n, b]) => [[n - 7, n], b])", of: (line) => line },
  turned: { code: "const turned = line => [...line].reverse()", of: (line) => [...line].reverse() },
};

/**
 * (`head.says`, if there is any, is how its bpm is written: `140 * 3/2`.)
 * `head` is `{ bpm, key, meter, room: [seconds, dark], echo: [beats, again] }`, `motif` what `motif()` of tune.js gives, `way` the roots of its chords. A voice is
 * `{ id, name, make, calls | rows(s), … }`: `make` what makes him (`piano({ octave: 4 })`), and what he plays is either `calls` of a motif or the rows that `rows` gives. He may have `fn(s)`, a
 * function that stands before him; `tail`, rows behind him; `place: "after"`, if he stands at the end; `way` if he reads that list; `needs`, helpers he asks for by name; `loud` and `dim`,
 * how much of the loudness he is; `octave`, and with it `range` and `mouth` or `lows(s)`, degrees, for how high he sings or how low he goes.
 * With `sings: [turn, sing]`, two names, his calls are sung by who lives: `turn()` is what he sings, `sing` the generator, and `bends`, if he listens himself, what becomes of a `note` of it as it comes (`bends(s)`, or nothing); `fresh` has him born anew in the next commit, and only there.
 * A call is `{ args }` of the motif (or of another: `m`), `{ rest: beats }`, or `{ wrap: "slow", of: call, args }`.
 * `numbers` are those of the song that have a name, `{ floor: 3 }`: they stand on top as `const floor = 3`, and any arg may be `{ is: "floor", plus: 2 }`.
 */
export class Held {
  constructor(rand, cards, { plain, named, helpers = {} } = {}) {
    Object.assign(this, { rand, cards, tells: teller(rand.fork("story"), cards.thread, cards.telling, { plain, named }), helpers: { ...HELPERS, ...helpers }, numbers: {}, heat: 0.45, voices: [], hush: 0, commits: [], most: 0, time: 0, slip: false, names: new Set(hers() ? [...TAKEN, ...REEL] : TAKEN) });
    this.title = this.tells.title;
  }
  /** A name out of the story that nobody has yet. */
  name(whom) { for (let i = 0; i < 12; i++) { const x = this.tells.name(whom); if (!this.names.has(x) && x.length < 10) { this.names.add(x); return x; } } for (const x of { motif: ["tune", "theme", "ask"], lead: ["hook", "first"], voice: ["second", "other"], pad: ["bed", "air_"], low: ["low", "sub"], drums: ["breaks", "tape"], throat: ["noise", "mouth"], extra: ["feet", "tops", "stomp", "ticks"] }[whom] ?? []) if (!this.names.has(x)) { this.names.add(x); return x; } return `more${this.names.size}`; }
  /** Somebody in the song, by what he is to it. */
  get(id) { return this.voices.find((v) => v.id === id); }
  on(...ids) { for (const id of ids) { const v = this.get(id); if (v) v.is = "on"; } return this; }
  off(...ids) { for (const id of ids) { const v = this.get(id); if (v && v.is === "on") v.is = "off"; } return this; }
  playing(id) { return this.get(id)?.is === "on"; }
  put(v) { if (!this.playing(v.id)) this.came = v.id; const was = this.voices.findIndex((x) => x.id === v.id); if (was >= 0) this.voices[was] = { ...this.voices[was], ...v, is: "on" }; else this.voices.push({ tail: [], ...v, is: "on" }); return this; }

  // ---- What a genre may say otherwise ----
  /** Groups of rows that stand between those who come first and those who come `after`. */
  middle() { return []; }
  /** The rows that silence somebody. */
  stops() { return this.voices.filter((v) => v.is === "off").map((v) => `${v.name}.stop()`); }
  /** Whether somebody has to stand in the text though he is silent: another one listens to him. */
  needs() { return false; }
  /** What is done, one after another, for as long as a text is too long and when all who are silent have gone: functions that say whether anything is other now. */
  spare() { return ["tops", "pad", "guest", "second"].map((id) => () => this.loses(id)); }
  /** How much there is of it, all who play together. */
  power() { let e = 1e-4; for (const v of this.voices) if (v.is === "on") e += (v.loud ?? 0.12) * (v.dim ?? 1); return e; }
  /** About how loud it is, dB: what there is of it, and how hot. (By what came out of breakcore that was rendered: a genre that is pressed otherwise has its own.) */
  loud() { return 10 * Math.log10(this.power()) + 20 * Math.log10(0.46 + 0.54 * this.heat); }

  // ---- As a text ----
  /** Somebody is let go, unless he has only just come. */
  loses(id) { if (!this.playing(id) || this.came === id) return false; this.get(id).is = "gone"; return true; }
  /** A call as it is written, and what it gives. */
  spelt(c) {
    if (c.rest) return `[rest, ${num(c.rest)}]`;
    if (c.wrap) return `${c.wrap}(${[this.spelt(c.of), ...(c.args ?? []).map((x) => this.written(x))].join(", ")})`;
    const m = c.m ?? this.motif, args = [...c.args];
    while (args.length && args.length <= m.inputs.length && args.at(-1) === m.inputs[args.length - 1][1]) args.pop();
    return `${m.name}(${args.map((x) => this.written(x)).join(", ")})`;
  }
  /** A number, or one that has a name: `{ is: "floor", plus: 2 }`. */
  value(x) { return typeof x === "object" ? this.numbers[x.is] + (x.plus ?? 0) : x; }
  written(x) { return typeof x === "object" ? `${x.is}${x.plus ? ` ${x.plus < 0 ? "-" : "+"} ${num(Math.abs(x.plus))}` : ""}` : num(x); }
  given(c) {
    if (c.rest) return [[null, c.rest]];
    if (c.wrap) return this.helpers[c.wrap].of(this.given(c.of), ...(c.args ?? []).map((x) => this.value(x)));
    return (c.m ?? this.motif).notes(...c.args.map((x) => this.value(x)));
  }
  render() {
    const { head } = this, live = this.voices.filter((v) => v.is !== "gone"), group = [], motifs = new Set(), helpers = new Set(live.flatMap((v) => v.needs ?? []));
    const look = (c) => { if (c.wrap) { helpers.add(c.wrap); look(c.of); } else if (!c.rest) motifs.add(c.m ?? this.motif); };
    for (const v of live) v.calls?.forEach(look);
    group.push([`// ${this.title}`, `const bpm = ${head.says ?? head.bpm}`, `const key = "${head.key}"`, ...(head.meter !== 4 ? [`const meter = ${head.meter}`] : []), `const heat = ${dec(this.heat)}`, ...(head.room ? [`const hall = room({ seconds: ${head.room[0]}, dark: ${head.room[1]} })`] : []), ...(head.echo ? [`const delay = echo({ beats: ${num(head.echo[0])}, again: ${head.echo[1]} })`] : [])].join("\n"));
    const made = [...Object.entries(this.numbers).map(([name, x]) => `const ${name} = ${num(x)}`), ...(live.some((v) => v.way) ? [`const way = [${this.way.join(", ")}]`] : []), ...[...motifs].map((m) => m.rows(m.name, m)), ...Object.entries(this.helpers).filter(([name, { code }]) => code && helpers.has(name)).map(([, { code }]) => code)];
    if (made.length) group.push(made.join("\n"));
    const maker = (v) => { const row = `const ${v.name} = ${v.make}`; if (row.length <= WIDE) return row; const at = row.includes(", {") ? row.indexOf(", {") : row.lastIndexOf(", ", WIDE - 1); return `${row.slice(0, at + 1)}\n  ${row.slice(at + 2)}`; };
    const sung = ({ sings: [turn, sing], bends, calls }) => [wrapped(`const ${turn} = () => [`, calls.map((c) => (c.rest ? "" : "...") + this.spelt(c)), "]", 2), bends?.(this) ? `function* ${sing}() {\n  for (;;) for (const note of ${turn}())\n    yield ${bends(this)}\n}` : `function* ${sing}() { for (;;) yield* ${turn}() }`];
    const body = (v) => [...(v.fn ? [v.fn(this)] : []), ...(v.sings ? sung(v) : []), maker(v), v.sings ? `  .play(${v.sings[1]}())${v.fresh ? ".anew()" : ""}` : v.calls ? wrapped("  .play(", v.calls.map((c) => this.spelt(c)), ")") : v.rows(this), ...v.tail].filter(Boolean).join("\n");
    for (const v of live) if (v.place !== "after") group.push(body(v));
    group.push(...this.middle());
    for (const v of live) if (v.place === "after") group.push(body(v));
    const quiet = [...this.stops(), ...(this.hush ? [`hush(${num(this.hush)})`] : [])];
    if (quiet.length) group.push(quiet.join("\n"));
    return group.join("\n\n");
  }
  /** Whether so many rows more would still fit, once those who are silent have gone. */
  room(rows) { const was = this.voices.map((v) => v.is); for (const v of this.voices) if (v.is === "off" && !this.needs(v)) v.is = "gone"; const { length } = this.render().split("\n"); this.voices.forEach((v, i) => { v.is = was[i]; }); return length + rows <= ROWS; }
  /** What is there now goes down as a commit, for so many bars. `what` is what happened, a key of the lines in stories.js: what is said of it is found when the song is done. */
  say(what, bars, { drop = false } = {}) {
    let text = this.render();
    const over = () => text.split("\n").length > ROWS;
    // (A text that grows too long loses those who are silent; and then whoever is the least of those who play.)
    for (const v of this.voices) { if (!over()) break; if (v.is === "off" && !this.needs(v)) { v.is = "gone"; text = this.render(); } }
    for (const lose of this.spare()) { if (!over()) break; if (lose()) text = this.render(); }
    const rows = text.split("\n");
    this.most = Math.max(this.most, rows.length); if (rows.some((r) => r.length > WIDE)) this.slip = `a row of ${Math.max(...rows.map((r) => r.length))}: ${rows.find((r) => r.length > WIDE)}`;
    this.time += (bars * this.head.meter * 60) / this.head.bpm;
    if (text === this.commits.at(-1)?.text) { this.commits.at(-1).bars += bars; return; }
    // (Where somebody begins his tune anew all rounds do: they are meant to be together.)
    this.commits.push(this.now({ bars, what, text, drop, anew: !drop && this.voices.some((v) => v.fresh && v.is === "on"), unfinished: false }));
    this.hush = 0; this.came = null; for (const v of this.voices) v.fresh = false;
  }
  now(more) { const { bpm, key, meter } = this.head; return { ...more, heat: this.heat, bpm, key, meter, loud: this.loud(), high: this.reach(), state: this.keeps() }; }
  /** All that a text is made of, as it is now. A genre that holds more than this keeps that too. (A motif whose body changes has to be another: what is changed in its place is not to be had back.) */
  keeps() { return { heat: this.heat, head: { ...this.head }, numbers: { ...this.numbers }, way: this.way, motif: this.motif, voices: this.voices.map((v) => ({ ...v })) }; }
  /** All is as it was at commit `k` (from 0; under 0 from the last one back): what is said next is that text again. */
  revert(k) { const { voices, head, numbers, ...state } = this.commits.at(k).state; Object.assign(this, { ...state, head: { ...head }, numbers: { ...numbers }, voices: voices.map((v) => ({ ...v })), hush: 0, came: null }); return this; }
  /** The end of a song that breaks off while somebody is typing: his text, to the middle of what `id` plays. */
  typing(id, bars) {
    const v = this.get(id), rows = this.render().split("\n"), from = rows.findIndex((r) => r.startsWith(`const ${v.name} =`)), row = rows.findIndex((r, i) => i > from && r.startsWith("  .play("));
    rows[row] = `  .play(${this.motif.name}(`; rows.length = row + 1;
    this.commits.push(this.now({ bars, what: "last", text: rows.join("\n"), unfinished: true, drop: false })); this.time += (bars * this.head.meter * 60) / this.head.bpm;
  }
  /** A song that is over too soon stays longer where one likes to be: commits of these kinds, the first kinds first, are twice as long until it lasts so many seconds. None that is longer than `most` bars, or shorter than two. */
  stays(kinds, seconds, most = 4) {
    const all = this.commits.map((c, i) => [c, kinds.indexOf(c.what), i]).filter(([c, k]) => k >= 0 && c.bars >= 2 && c.bars <= most).sort((a, b) => a[1] - b[1] || b[2] - a[2]);
    for (const [c] of all) { if (this.time >= seconds) break; this.time += (c.bars * c.meter * 60) / c.bpm; c.bars *= 2; }
  }
  /** The highest that anybody with a mouth sings now, the lowest a bass goes, and whether the others are where they are good. */
  reach() {
    const key = readKey(this.head.key), out = { high: 0, low: 99, off: 0 };
    for (const v of this.voices) if (v.is === "on" && v.calls && v.range) for (const [d] of v.calls.flatMap((c) => this.given(c))) { if (d === null) continue; const m = pitch(key, d, v.octave); if (v.mouth) out.high = Math.max(out.high, m); if (m < v.range[0] - 2 || m > v.range[1] + 2) out.off++; }
    for (const v of this.voices) if (v.is === "on" && v.lows) for (const d of v.lows(this)) out.low = Math.min(out.low, pitch(key, d, v.octave));
    return out;
  }
}

/** How a tune is laid over who plays it: his octave, and steps up or down, that suit him best in every key the song has. */
export function seated(s, [who, kind, octave, low, high, means], calls, keys) {
  let best = null;
  for (const o of [octave, octave - 1, octave + 1]) for (const by of [0, -2, 2, -3, 3]) {
    const all = calls.flatMap((c) => s.given(c)).filter(([d]) => d !== null).flatMap(([d]) => keys.map((k) => pitch(readKey(k), d + by, o))), out = all.filter((m) => m < low || m > high).length / all.length, y = out * 10 + Math.abs(by) * 0.12 + (o === octave ? 0 : 0.25);
    if (!best || y < best.y) best = { y, o, by, out };
  }
  const moved = best.by ? calls.map((c) => raised(c, best.by)) : calls;
  return { make: `${who}(${[kind, `{ octave: ${best.o} }`].filter(Boolean).join(", ")})`, octave: best.o, range: [low, high], means, calls: moved, fits: best.out < 0.12, mouth: SINGS.has(who) };
}
/** What is asked for, so many steps higher: one `up` however often it is moved, and none where it comes back. */
export const raised = (c, by) => { if (c.rest) return c; if (c.wrap === "up" && typeof c.args[0] === "number") { const to = c.args[0] + by; return to ? { ...c, args: [to] } : c.of; } return { wrap: "up", of: c, args: [by] }; };

/** The roots of some chords where a bass has its bottom: each between 41 Hz and the octave over it, in every one of these keys (octave 1). */
export const grounded = (way, keys) => { const under = (r) => Math.min(...keys.map((k) => pitch(readKey(k), r, 1))), { length } = readKey(keys[0]).scale; return way.map((r) => { while (under(r) >= LOWEST + 12) r -= length; while (under(r) < LOWEST) r += length; return r; }); };

/** Why a song is none, `{ why, soft }`, or nothing: a `soft` one could still be played if there were no other. `seats` are what `seated` gave, `commits` and `seconds` from how many to how many, `over` by how many dB a blow is louder than what was before it (null: it need not be), and `aside` the happenings that do not count in that, neither as a blow nor as what was before one: holes, a false blow. */
export function unfit(s, { seats = [], commits: [few, many] = [16, 38], seconds: [short, long] = [105, 225], over = 4.5, aside = ["hole"] } = {}) {
  const { commits, time } = s, none = (why, soft = false) => ({ y: null, why, soft });
  if (s.slip) return none(s.slip);
  if (seats.some((x) => !x.fits)) return none("nobody can play that");
  if (commits.some((c) => c.high.high > HIGHEST)) return none("too high"); if (commits.some((c) => c.high.low < LOWEST)) return none("too low");
  if (s.most > ROWS + 2) return none(`${s.most} rows`, true); if (commits.length < few || commits.length > many) return none(`${commits.length} commits`, true); if (time < short || time > long) return none(`${time.toFixed(0)} s`, true);
  if (over !== null) for (const [i, c] of commits.entries()) if (i && c.drop && !aside.includes(c.what) && c.loud - (commits.slice(0, i).findLast((x) => !aside.includes(x.what))?.loud ?? -99) < over) return none("a blow that is none", true);
  return null;
}
