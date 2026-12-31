// What a thall band thinks with. Its riff is a program over sixteenths: a cell,
// how the cell goes round against the bar, and how the riff asks and lands.
// Nobody writes the riff itself: the moves change the program, the rules say
// which moves are thall's, and `nods` says which of them one can nod to.
//
//   const seed = seeded(rand, { long: 7, busy: 0.42 });
//   const life = grown(rand, "seed", { env: { seed }, moves: TURNS, rules: STROKES, apart: strange, good: (x) => nods(x.text) });
//   body(life[3].line.line)       guitars, bass and sub play what became of it
//
// A cell is text, as in `riff`, and says how far it bends: each `^` pulls a
// stroke a half step up by its end, each `_` lets it down a tone, `~` slides
// it into the next, `V` lets the open string fall by an octave.

import { best, RHYTHMS } from "./compose.js";
import { RULES, grown, joined, singable, unlike } from "./grow.js";
import { ownRules } from "./rules.js";
import { pitch, readKey } from "./song.js";
import { floor, feet, plaint } from "./heavy.js";
import { chordAt, hits, join, notes, phrase, rest, riff, stack } from "./phrase.js";
import { least, mod, q } from "./time.js";

// ---- Text ----

/** Frets as they are written; the last is a harmonic that squeals. */
const FRETS = "0123456789abcdefghijklmns";
/** Sixteenths a cell may be long. */
const [SHORTEST, LONGEST] = [4, 24];

const times = (text, c) => text.split(c).length - 1;
const spaced = (text) => text.replace(/(.{16})(?=.)/g, "$1 ");
/** A line's strokes, each with what it goes on for. A rest is a stroke of nobody's, a sixteenth long. */
const cut = (text) => text.match(/\.|[^.][-^_~]*/g) ?? [];
/** Semitones a stroke has gone by its end. */
const bent = (said) => (said[0] === "V" ? -12 : Math.max(-12, times(said, "^") - 2 * times(said, "_")));

/** What is heard of a line of text: who is struck when, for how many sixteenths, how high, and how it bends. */
export function heard(text) {
  let at = 0;
  return cut(text).flatMap((said) => {
    const e = { said, at, long: said.length, fret: Math.max(0, FRETS.indexOf(said[0])), mute: said[0] === "x", bend: bent(said) };
    at += said.length;
    return said === "." ? [] : [e];
  });
}

/** Text as a hand plays it. */
export function played(text) {
  const shown = spaced(text);
  return riff(shown.replace(/[\^_~]/g, "-").replaceAll("V", "v")).map((e) => {
    const [said] = cut(shown.slice(e.src.from).replaceAll(" ", "")), bend = bent(said) || e.bend;
    return { ...e, src: { ...e.src, by: "strokes", text: shown }, ...(bend && { bend }), ...(said.endsWith("~") && { slide: true }) };
  });
}

// ---- The riff as a program ----

/** What one hums of a cell: its last fret that is neither the open string nor up the neck. */
const hummed = (cell) => heard(cell).findLast(hums)?.said[0] ?? "1";

/** Three bars of a cell. It begins anew every `home` sixteenths, and each time round until then has lost `eats` more of its end. */
function round({ cell, home, eats }) {
  let text = "";
  for (let at = 0; at < 48; at += home) {
    const window = Math.min(home, 48 - at);
    let part = "";
    for (let long = cell.length; part.length < window; long = Math.max(3, long - eats)) part += cell.slice(0, long);
    text += part.slice(0, window);
  }
  return text;
}
/** The bar that asks: `many` strokes `apart`, the last of them what one hums, and then nobody. */
function asking({ cell, ask: [apart, many] }) {
  const bar = Array.from({ length: many }, (_, i) => (i === many - 1 ? hummed(cell) : "0").padEnd(apart, "-")).join("").slice(0, 16);
  return bar.padEnd(16, bar.length > 12 ? "-" : ".");
}
/** The bar that lands: a stroke of `first` sixteenths, a hole, what one hums for `lead`, and the string let fall for `last`. */
function landing({ cell, land: [first, last, lead] }) {
  const long = (c, n) => (n ? c.padEnd(n, "-") : ""), end = long(hummed(cell), lead) + long("V", last), start = long("0", first);
  return start + ".".repeat(16 - start.length - end.length) + end;
}

/** A riff of eight bars: its program, `text`, what that says, and `line`, a phrase to be played. */
export class Riff {
  constructor(program) {
    const { cell, home, eats, ask, land } = program, rounds = round(program);
    Object.assign(this, { cell, home, eats, ask, land });
    this.text = rounds + asking(this) + rounds + landing(this);
    this.len = q(32);
    Object.freeze(this);
  }
  but(more) { return new Riff({ ...this, ...more }); }
  get line() { return played(this.text); }
}

/** Text as `unlike` hears it: frets and bends stand for degrees. */
const listened = (text) => ({ len: text.length / 4, events: heard(text).map((e) => ({ at: e.at / 4, degree: e.mute ? -2 : 1 + e.fret + e.bend })) });
/**
 * How far apart two riffs are. An ear goes by two clocks: where a stroke is in its cell, and
 * where it is in the bar. (The shorter cell goes on from its beginning: said twice it is the same.) A cell that has got longer at its end is all over the bar and
 * still that cell.
 */
export function strange(x, y) {
  const long = Math.max(x.cell.length, y.cell.length), cells = [x, y].map((r) => listened(r.cell.padEnd(long, r.cell)));
  return (unlike(...cells) + unlike(barred(x), barred(y))) / 2;
}
/** Its bars, listened to once: a riff is held against many others. */
function barred(x) {
  if (!BARS.has(x)) BARS.set(x, listened(x.text.slice(0, 64) + x.text.slice(112)));
  return BARS.get(x);
}
const BARS = new WeakMap();

// ---- Moves ----

/** Another cell in the same riff, if it is one: no shorter or longer than can be held in the head, struck at once, and more than once. */
const celled = (x, cell) => (cell.length >= SHORTEST && cell.length <= LONGEST && cell[0] !== "." && heard(cell).length > 1 ? x.but({ cell }) : x);
/** Where in the list of a cell's strokes its `i`th is that is struck: 0 is the first, and the others are counted round without it. */
function place(all, i) {
  const struck = all.flatMap((said, k) => (said === "." ? [] : [k]));
  return i === 0 || struck.length < 2 ? struck[0] : struck[1 + ((i - 1) % (struck.length - 1))];
}
/** A move that makes something else of a cell's `i`th stroke; it hears what comes after it. */
const stroke = (f) => ({ terms: 1, make: (_, x, i, ...more) => { const all = cut(x.cell), k = place(all, i); return celled(x, all.with(k, f(all[k], ...more, all[k + 1])).join("")); } });

const longer = (said) => said[0] + (said[0] === "x" ? "." : "-") + said.slice(1);
/** The `i`th stroke a sixteenth sooner over: it gives up some of itself, or of the silence after it. */
function sooner(x, i) {
  const all = cut(x.cell), k = place(all, i);
  if (all[k].length > 1) return celled(x, all.with(k, all[k][0] + all[k].slice(2)).join(""));
  return all[k + 1] === "." ? celled(x, all.toSpliced(k + 1, 1).join("")) : x;
}
/** One stroke a sixteenth longer and another shorter: what is between them has moved, and the cell is as long as it was. */
const moved = (x, gains, gives) => { const y = sooner(TURNS.waits.make(null, x, gains), gives); return y.cell.length === x.cell.length ? y : x; };

const bends = (said, way) => {
  const [mark, other] = way > 0 ? "^_" : "_^", last = said.lastIndexOf("-");
  if (said.includes(other)) return said.replace(other, "-");
  if (last > 0) return said.slice(0, last) + mark + said.slice(last + 1);
  return way < 0 && said.length > 1 ? "V".padEnd(said.length, "-") : said;
};
const higher = (said, by) => FRETS[Math.max(0, Math.min(FRETS.length - 1, Math.max(0, FRETS.indexOf(said[0])) + by))] + said.slice(1);

/** Whether a stroke is one that can be hummed: neither the open string nor up the neck. */
const hums = (e) => e.fret > 0 && e.fret < 12;
/** What a stroke weighs in its cell: the first is what one counts from; then what one hums, is left to ring or is bent. A cry up the neck weighs nothing. */
const heft = (e) => (e.at === 0 ? 9 : 0) + 0.3 * Math.min(6, e.long) + (e.bend ? 1.2 : 0) + (hums(e) ? 2 : 0) - (e.fret > 11 ? 2 : 0) - (e.mute ? 2 : 0) + (e.at % 4 === 0 ? 0.4 : 0);
/** A stroke made to ring for so long, with its bend. */
function rung(said, long) {
  const marks = (said.match(/[\^_]/g) ?? []).slice(0, long - 1).join("");
  return (said[0] === "x" ? "0" : said[0]).padEnd(long - marks.length, "-") + marks;
}
/** A cell with only its `keep` heaviest strokes, and hardly more than half of them, each where it was, ringing over what is gone; a short one waits as long again. */
function bared(cell, keep) {
  const all = heard(cell), stay = all.toSorted((a, b) => heft(b) - heft(a)).slice(0, Math.max(all.length > 3 ? 3 : 2, Math.min(keep, Math.ceil(all.length / 2)))).sort((a, b) => a.at - b.at), long = cell.length > LONGEST / 2 ? cell.length : 2 * cell.length;
  return stay.map((e, i) => { const room = (stay[i + 1]?.at ?? long) - e.at; return rung(e.said, Math.min(6, room)).padEnd(room, "."); }).join("");
}

/** What can be done to a riff: moves for `grown`. An `i` is which stroke of the cell. */
export const TURNS = {
  waits: stroke(longer),
  hurries: { terms: 1, make: (_, x, i) => sooner(x, i) },
  pushes: { terms: 1, make: (_, x, i) => moved(x, i, i + 1) },
  pulls: { terms: 1, make: (_, x, i) => moved(x, i + 1, i) },
  bends: stroke(bends),
  frets: stroke(higher),
  slides: stroke((said, next) => (next && next !== "." && said.length > 1 ? `${said.slice(0, -1)}~` : said)),
  rests: stroke((said) => ".".repeat(said.length)),
  stutters: stroke((said) => (said.length > 2 ? `${said[0]}-`.padEnd(said.length, "x") : said)),
  rubs: stroke((said) => (said.length > 1 ? said.slice(0, said.length >> 1) + higher(said[0], 1).padEnd(said.length - (said.length >> 1), "-") : said)),
  // It is left to ring over the stroke after it.
  rings: { terms: 1, make: (_, x, i) => {
    const all = cut(x.cell), k = place(all, i), next = all.findIndex((said, j) => j > k && said !== ".");
    return next < 0 ? x : celled(x, all.toSpliced(k, next + 1 - k, rung(all[k], all.slice(k, next + 1).join("").length)).join(""));
  } },
  loses: { terms: 1, make: (_, x, n) => celled(x, x.cell.slice(0, -n)) },
  // It begins with a later one of its strokes, and what was before that comes last.
  begins: { terms: 1, make: (_, x, i) => { const all = cut(x.cell), k = place(all, i); return celled(x, [...all.slice(k), ...all.slice(0, k)].join("")); } },
  meets: { terms: 2, make: (_, x, y) => celled(x, x.cell + y.cell) },
  bares: { terms: 1, make: (_, x, keep) => celled(x, bared(x.cell, keep)) },
  // How it goes round, and how it ends.
  eats: { terms: 1, make: (_, x, n) => x.but({ eats: n }) },
  homes: { terms: 1, make: (_, x, n) => x.but({ home: n }) },
  asks: { terms: 1, make: (_, x, apart, many) => x.but({ ask: [apart, many] }) },
  lands: { terms: 1, make: (_, x, ...land) => x.but({ land }) },
};

// ---- Rules ----

const ANY = ["one of", 1, 2, 3, 4, 5, 6];
/** What thall does to a riff. A `weight` over 1 is what it is known for: to go on with what was begun. */
export const STROKES = [
  { name: "waits one longer", from: "?x", to: ["waits", "?x", ANY], weight: 1.1 },
  { name: "waits longer still", from: ["waits", "?x", "?i"], to: ["waits", ["waits", "?x", "?i"], "?i"], weight: 1.4 },
  { name: "gives one back", from: "?x", to: ["hurries", "?x", ANY] },
  { name: "pushes an accent", from: "?x", to: ["pushes", "?x", ANY] },
  { name: "pulls an accent", from: "?x", to: ["pulls", "?x", ANY] },
  { name: "eats its own end", from: "?x", to: ["eats", "?x", ["one of", 1, 1, 2, 3]] },
  { name: "loses its tail", from: "?x", to: ["loses", "?x", ["one of", 1, 1, 2]] },
  { name: "begins elsewhere", from: "?x", to: ["begins", "?x", ["one of", 1, 2, 3]] },
  { name: "bends", from: "?x", to: ["bends", "?x", ["one of", 0, 1, 2, 3, 4, 5], ["one of", 1, -1, -1]], weight: 1.3 },
  { name: "bends further", from: ["bends", "?x", "?i", "?way"], to: ["bends", ["bends", "?x", "?i", "?way"], "?i", "?way"], weight: 1.6 },
  { name: "learns a note", from: "?x", to: ["frets", "?x", ANY, ["one of", 1, 1, 3, 6]] },
  { name: "climbs further", from: ["frets", "?x", "?i", "?by"], to: ["frets", ["frets", "?x", "?i", "?by"], "?i", "?by"] },
  { name: "cries from up the neck", from: "?x", to: ["frets", "?x", ANY, ["one of", 12, 13, 18]] },
  { name: "slides home", from: "?x", to: ["slides", "?x", ANY] },
  { name: "leaves one out", from: "?x", to: ["rests", "?x", ANY] },
  { name: "stutters", from: "?x", to: ["stutters", "?x", ANY] },
  { name: "lets one ring", from: "?x", to: ["rings", "?x", ANY] },
  { name: "rubs", from: "?x", to: ["rubs", "?x", ANY] },
  { name: "goes over the bar line", from: "?x", to: ["homes", "?x", 48], weight: 1.4 },
  { name: "comes home", from: "?x", to: ["homes", "?x", ["one of", 16, 32]] },
  { name: "answers itself", from: "?x", to: ["meets", "?x", ["bends", "?x", ["one of", 1, 2, 3], -1]] },
  { name: "asks otherwise", from: "?x", to: ["asks", "?x", ["one of", 2, 3, 4, 6, 8], ["one of", 2, 3, 4, 5]] },
  { name: "lands later", from: "?x", to: ["lands", "?x", ["one of", 0, 2, 4, 6], ["one of", 3, 4, 6], ["one of", 0, 0, 2]] },
];
const named = (...names) => STROKES.filter((r) => names.includes(r.name));
/** What only takes away, or makes heavier: the rules of a breakdown, and one that no riff has before it. */
const FALLS = [
  ...named("waits one longer", "waits longer still", "eats its own end", "bends", "bends further", "lets one ring", "leaves one out", "slides home", "goes over the bar line", "rubs", "lands later", "pushes an accent", "answers itself"),
  { name: "sinks", from: "?x", to: ["bends", ["bends", "?x", ["one of", 0, 1, 2], -1], ["one of", 0, 1, 2], -1], weight: 1.8 },
];
/** What makes a riff easier to follow. After the breakdown nobody needs it any more. */
const KIND = ["gives one back", "comes home"];

/** A rule's own name, without what has become of it: the last of what it does. */
const plainly = (name) => name.split(", and ").at(-1).split(", ")[0];
/** A program with another in the place of its `?x`. */
const filled = (to, x) => (to === "?x" ? x : Array.isArray(to) ? to.map((part) => filled(part, x)) : to);
/** Moves that say how a thing is to be: the second time they do nothing. The others do something to a stroke or to the end. */
const SETS = ["eats", "homes", "asks", "lands"];
const acts = (to) => Array.isArray(to) && (!SETS.includes(to[0]) || to.slice(1).some(acts));
/** The same done to a later stroke. */
const elsewhere = (to, on) => (!Array.isArray(to) ? to : to.map((part, k) => (k === 2 && ![...SETS, "loses", "meets", "bares"].includes(to[0]) ? part + on : elsewhere(part, on))));
/** What was done to one program to make the next of it, as a piece of program: what was there before is `?x`. Nothing, if it was only taken back. */
function done(was, is) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), hole = (x) => (same(x, was) ? "?x" : Array.isArray(x) ? x.map(hole) : x), to = hole(is);
  if (JSON.stringify(to).includes("?x")) return to === "?x" ? null : to;
  if (!Array.isArray(was) || !Array.isArray(is) || was[0] !== is[0]) return null;
  const k = was.findIndex((x, i) => !same(x, is[i]));
  return k > 0 && k <= TURNS[was[0]].terms ? done(was[k], is[k]) : null;
}
/**
 * The rules a song has made for itself: every step of its `lives` is a piece of program, and
 * can be done again, to another stroke, twice over, or in one breath with the step after it.
 */
export function reworked(...lives) {
  const steps = lives.map((life) => life.slice(1).flatMap(({ by, term }, k) => { const to = by && !KIND.includes(plainly(by)) && done(life[k].term, term); return to ? [{ name: plainly(by), to }] : []; }));
  const own = (name, to) => ({ name, from: "?x", to, weight: 2.2, voice: "riff" });
  const alone = steps.flat().filter(({ to }) => acts(to)).flatMap(({ name, to }) => {
    const places = [1, 2].map((on) => elsewhere(to, on)).filter((there) => JSON.stringify(there) !== JSON.stringify(to));
    return [own(`${name}, again`, to), own(`${name}, twice over`, filled(to, to)), ...places.map((there) => own(`${name}, elsewhere`, there))];
  });
  const breaths = steps.flatMap((life) => life.slice(1).map((b, k) => own(`${life[k].name}, and ${b.name}, in one breath`, filled(b.to, life[k].to))));
  return [...alone, ...breaths];
}
/** Whether a rule only takes away or makes heavier, as those of a breakdown do. */
const heavy = ({ to }) => !JSON.stringify(to).match(/"(stutters|frets|hurries|pulls|loses|begins|asks)"/);
/**
 * The same ideas in other hands, under the same names, so that what the riff has the habit
 * of the others take up: how a hand on a plate does it, and how a clean guitar.
 */
export const PLATES = [
  { name: "waits one longer", from: "?x", to: ["late", "?x", 1 / 2] },
  { name: "goes over the bar line", from: "?x", to: ["again", "?x", ["one of", 3 / 2, 5 / 2, 7 / 2]] },
  { name: "comes home", from: ["again", "?x", "?n"], to: "?x" },
  { name: "eats its own end", from: "?x", to: ["sticks", "?x", ["one of", 3 / 2, 3 / 4]] },
  { name: "leaves one out", from: "?x", to: ["breathes", "?x"] },
  { name: "answers itself", from: "?x", to: ["then", "?x", ["late", "?x", 1 / 2]] },
  { name: "stutters", from: "?x", to: ["then", "?x", ["twice", "?x"]] },
  { name: "lets one ring", from: "?x", to: ["half", "?x"] },
  { name: "learns a note", from: "?x", to: ["both", "?x", ["again", "?x", ["one of", 3 / 4, 3 / 2, 5 / 2]]] },
  { name: "pushes an accent", from: "?x", to: ["then", "?x", ["again", "?x", ["one of", 3 / 2, 5 / 4]]] },
  { name: "waits longer still", from: ["again", "?x", "?n"], to: ["again", ["late", "?x", 1 / 2], "?n"] },
];
export const ECHOES = [
  { name: "waits one longer", from: "?x", to: ["late", "?x", ["one of", 1 / 2, 1]] },
  { name: "goes over the bar line", from: "?x", to: ["again", "?x", ["one of", 5 / 2, 7 / 2, 9 / 2, 11 / 2]] },
  { name: "comes home", from: ["again", "?x", "?n"], to: "?x" },
  { name: "begins elsewhere", from: "?x", to: ["swap", "?x"] },
  { name: "bends", from: "?x", to: ["then", "?x", ["up", "?x", -1]] },
  { name: "bends further", from: ["up", "?x", "?n"], to: ["up", ["up", "?x", "?n"], -1] },
  { name: "learns a note", from: "?x", to: ["dress", "?x"] },
  { name: "cries from up the neck", from: "?x", to: ["then", "?x", ["up", "?x", ["one of", 3, 4]]] },
  { name: "leaves one out", from: "?x", to: ["breathes", "?x"] },
  { name: "lets one ring", from: "?x", to: ["half", "?x"] },
  { name: "answers itself", from: "?x", to: ["then", "?x", ["turn", "?x"]] },
];
/** Who sings may do what any tune does, but not stick at its end; and one thing more: he takes the riff's own gaps. */
const SUNG = [...RULES.filter((r) => r.name !== "changes its end"), { name: "sings the riff's gaps", from: "?x", to: ["sung", "?x", "far"], weight: 2 }];

// ---- Who judges ----

const over = (x, most) => Math.max(0, x - most), outside = (x, low, high) => Math.max(0, low - x, x - high);

/**
 * How well one nods to a riff, from its text. What comes again is a groove: two gaps and
 * the three strokes about them that were heard before. Random strokes hardly ever come
 * again. It leans off the beat but not away from it, has long gaps and short ones, holes,
 * one or two places one can hum, and `busy` is how many of its sixteenths are struck. And
 * what is said again has to be worth it: three strokes round and round are a machine, so
 * `tells` is how many different things there have to be in it.
 */
export function nods(text, { busy = 0.42, tells = Math.round(12 * busy) } = {}) {
  const all = heard(text.slice(0, 48)), n = all.length;
  if (n < 3) return -4;
  const share = (f) => all.filter(f).length / n, sound = (e) => (e.mute ? "x" : e.bend || e.fret ? `${e.fret}/${e.bend}` : "0");
  const gaps = all.slice(1).map((e, i) => e.at - all[i].at), kinds = new Set(gaps).size, notes = new Set(all.filter(hums).map((e) => e.fret)).size;
  const seen = new Set();
  let [again, run, longest] = [0, 0, 0];
  for (let i = 2; i < n; i++) {
    const told = [gaps[i - 2], gaps[i - 1], ...all.slice(i - 2, i + 1).map(sound)].join(" ");
    if (seen.has(told)) again++; else seen.add(told);
  }
  for (const gap of gaps) { run = gap === 1 ? run + 1 : 0; longest = Math.max(longest, run); }
  const silent = 1 - all.reduce((s, e) => s + e.long, 0) / 48, off = share((e) => e.at % 4 !== 0);
  return 2.5 * Math.min(0.7, again / (n - 2)) - (all[0].at ? 1.5 : 0) + (all.some((e) => e.long > 2) ? 0.3 : 0)
    - 0.3 * over(tells, seen.size) - (notes ? 0 : 0.8) - 5 * Math.abs(n / 48 - busy) - 2 * outside(silent, 0.1, 0.75) - 2 * outside(off, 0.3, 0.8)
    - (kinds === 1 ? 1.2 : 0) - 0.3 * over(kinds, 5) - 0.4 * over(longest, 4)
    - 4 * outside(share(hums), 0.06, 0.34) - 0.3 * over(notes, 3) - 3 * over(share((e) => e.fret > 11), 0.15) - 2 * over(share((e) => e.bend), 0.4);
}
/** How much of a riff's cell stands where another's does: 1 is all of it. */
export const kin = (x, y) => { const there = new Set(heard(y.cell).map((e) => e.at)), all = heard(x.cell); return all.filter((e) => there.has(e.at)).length / all.length; };

/** A hand one can lean on: mostly the same gap, and neither too many strokes nor hardly any. */
export function steady(line) {
  const at = [...new Set(line.events.map((e) => Number(e.at)))].sort((a, b) => a - b), count = new Map();
  if (at.length < 4) return -4;
  for (let i = 1; i < at.length; i++) count.set(at[i] - at[i - 1], (count.get(at[i] - at[i - 1]) ?? 0) + 1);
  return 2 * Math.min(0.7, Math.max(...count.values()) / at.length) - 2 * outside(at.length / line.len, 0.4, 2.2) - 0.3 * over(count.size, 3);
}

/** The degrees a clean guitar and who sings have to themselves, in keys as high as a seven-string's: over them a horn cracks and a fretboard ends. */
export const REACH = { far: [-2, 10], lead: [-7, 11] };
/** A degree so many octaves nearer that it is within reach. */
const reached = (degree, [low, high]) => (degree > high ? degree - 7 * Math.ceil((degree - high) / 7) : degree < low ? degree + 7 * Math.ceil((low - degree) / 7) : degree);
/** How much of a line is not of its chords. */
const rubbing = (line, way) => line.events.filter((e) => !chordAt(way, Number(e.at)).some((d) => mod(d - e.degree, 7) === 0)).length / line.events.length;
/** A clean guitar in a very large room: few notes, some of them wrong and most of them not, and none out of reach. */
export function haunts(line, { way }) {
  const d = line.events.map((e) => e.degree), many = d.length / line.len;
  if (d.length < 6) return -4;
  const [low, high] = [Math.min(...d), Math.max(...d)];
  return -4 * outside(many, 0.25, 1.3) - 4 * outside(rubbing(line, way), 0.12, 0.45) - 3 * over(REACH.far[0], low) - 3 * over(high, REACH.far[1]) - 0.4 * over(high - low, 10) + 0.12 * Math.min(6, new Set(d).size);
}

/** How often a line says the note it has just said. */
const repeated = (line) => line.events.filter((e, i, all) => i && e.degree === all[i - 1].degree).length / line.events.length;

// ---- Seeds ----

/**
 * Puts what one knows this music by into a cell, a list of its strokes: each of the `marks` on a stroke of its own, the
 * longest that can bear it. `^` and `_` bend it, so often as they are written, and `~` slides it into the next; `V` is
 * the string let fall, into the hole after it, and `s` a squeal: neither takes the first stroke's place, or that of the
 * one that is hummed. If none can be borne the first gives way by a tone.
 */
function signed(rand, all, marks) {
  let done = 0;
  for (const mark of marks) {
    const struck = all.flatMap((said, k) => (said === "." ? [] : [k])), other = mark === "V" || mark === "s";
    const can = rand.shuffle(struck.filter((k) => !/[\^_~Vs]/.test(all[k]) && (other ? k > 0 && k !== struck.at(-1) : all[k][0] !== "x" && all[k].length > mark.length && (mark !== "~" || (all[k + 1] ?? ".") !== "."))));
    if (!can.length) continue;
    const k = can.reduce((a, b) => (all[b].length > all[a].length ? b : a));
    let holes = 0;
    if (mark === "V") while (holes < 2 && all[k + 1 + holes] === ".") holes++;
    all.splice(k, 1 + holes, other ? mark.padEnd(all[k].length + holes, "-") : all[k].slice(0, -mark.length) + mark);
    done++;
  }
  if (marks.length && !done) all[0] = `${all[0].slice(0, -1)}_`;
}
/** A riff's first cell: a stroke that is held, and then bursts, strokes and holes; its last stroke is what one hums, one of the frets `hums`. `air` is how much of it is holes, `homes` after how many sixteenths it may begin anew, `signs` what of `signed` it may have in it, one of them: `"__ V"` is a deep bend and a fall. */
export function seeded(rand, { long, busy, air = 0.35, hums: frets = ["1", "3", "6"], homes = [48, 48, 32, 16], signs = [] }) {
  const slow = busy < 0.3, some = (c, from, to) => c.repeat(rand.int(from, to));
  const draw = () => {
    let cell = `0${some("-", 1, slow ? 4 : 2)}`;
    while (cell.length < long) cell += rand.chance(air) ? some(".", 1, 3) : rand.chance(slow ? 0.1 : 0.45) ? some("x", 1, 3) : `0${some("-", 0, slow ? 5 : 2)}`;
    const all = cut(cell.slice(0, long)), last = all.findLastIndex((said, k) => k && said !== ".");
    if (last > 0) all[last] = rand.pick(frets) + all[last].slice(1);
    if (signs.length) signed(rand, all, rand.pick(signs).split(" "));
    const apart = rand.pick(2, 3, 4, 4, 6);
    return new Riff({ cell: all.join(""), home: rand.pick(homes), eats: 0, ask: [apart, rand.int(2, Math.floor(16 / apart))], land: [rand.pick(0, 4, 8), rand.pick(3, 4, 6), 0] });
  };
  return best(40, draw, (x) => nods(x.text, { busy }));
}

/** A cell on a clean guitar, so many times slower: what is struck goes through the chord there in its `order`, and what one hums rubs against it, a step over its root. */
export function echo(cell, way, slow, order = [0, 2, 1]) {
  const each = q(slow).over(4), long = each.times(cell.length), struck = heard(cell), open = struck.filter((e) => !e.mute), all = open.length ? open : struck, events = [];
  for (let from = q(0), k = 0; from < 32; from = from.plus(long)) for (const e of all) {
    const at = from.plus(each.times(e.at));
    if (at >= 32) break;
    const chord = chordAt(way, Number(at)), rubs = e.fret || e.bend;
    events.push({ at, degree: reached(rubs ? chord[0] + 1 + (e.fret > 11 ? 7 : 0) : chord[order[k++ % order.length]], REACH.far) });
  }
  const [first] = events, waits = first.at > 0 ? `-:${first.at} ` : "";
  return notes(waits + events.map((e, i) => `${e.degree}:${(events[i + 1]?.at ?? q(32)).minus(e.at)}`).join(" "));
}

// ---- A song's lives ----

/**
 * Everything a song is made of, as it grows. The riff goes slowly (`slow`), rushes, breaks,
 * goes on by rules it has made itself (`late`), and what is left of it at the very end has a life too.
 * `before` and `after` are how many scenes it has on either side of the break: before it one
 * step in each, after it two. `ways` are the chords before it and after, `fond` the rules this
 * character leans to, `hand` what a drummer's hand does before anything has become of it; `longs`, `busy`,
 * `air`, `hums`, `homes` and `signs` are its first cell's. The longer it lives, the more a riff has to tell.
 */
export function lives(rand, { longs, busy, air, hums, homes, signs, fond, before, after, ways, hand }) {
  const habits = new Map(), learnt = [], seed = seeded(rand, { long: rand.pick(longs), busy, air, hums, homes, signs });
  const rules = ownRules(rand, "riff", () => STROKES.map((r) => (fond.includes(r.name) ? { ...r, weight: (r.weight ?? 1) + 1 } : r)));
  const riffs = (name, start, more) => grown(rand.fork(name), start, { env: { seed }, moves: TURNS, rules, habits, learnt, apart: strange, falls: 0.7, most: 60, tries: 22, good: (x) => nods(x.text, { busy }), ...more });
  const tells = Math.round(12 * busy);
  // (While it goes slowly every step is a scene. To come home is not enough for one, so there it does so only with something else; and no step leads back to the seed.)
  const [home, ...onwards] = ["comes home", "waits one longer", "pushes an accent"].map((name) => rules.find((r) => r.name === name)), homewards = home ? onwards.filter(Boolean).map((r) => ({ ...joined(home, r), weight: 0.8 })) : [];
  const slow = riffs("slow", "seed", { many: before + 1, near: [0.1, 0.34], reach: 0.45, rules: [...rules.filter((r) => r !== home), ...homewards], good: (x) => nods(x.text, { busy }) - (x !== seed && strange(x, seed) < 0.05 ? 2 : 0) });
  const rush = riffs("rush", slow.at(-1).term, { many: 4, near: [0.12, 0.5], reach: 0.55, good: (x) => nods(x.text, { busy, tells: tells + 2 }) });
  /**
   * After the break: a step at a time, by `given` rules without the kind ones, and by what the song has
   * made itself of all it has done so far, which comes to mind twice as often. Nothing is done that was done in either of the last two steps.
   */
  const led = (name, start, { many, near, given, made, good }) => {
    const life = riffs(name, start, { many: 1 });
    while (life.length < many) {
      const last = life.at(-1), recent = life.slice(-2).map(({ by }) => by && plainly(by)), own = made(life);
      const been = (x) => life.some(({ line }) => line !== last.line && strange(line, x) < 0.05);
      const pool = [...given.filter((r) => !KIND.includes(r.name)), ...own, ...own].filter((r) => !recent.includes(plainly(r.name)));
      const [, next] = riffs(`${name} ${life.length}`, last.term, { many: 2, near, reach: 0.3, rules: pool, learnt: [], good: (x) => good(x) - (been(x) ? 1.5 : 0) });
      life.push({ ...next, far: strange(next.line, life[0].line) });
    }
    return life;
  };
  const late = led("late", rush.at(-1).term, { many: 2 * after + 1, near: [0.1, 0.46], given: rules, made: (life) => reworked(slow, rush, life), good: (x) => nods(x.text, { busy, tells: tells + 4 }) + 1.5 * strange(x, seed) });
  // (The breakdown is made by what the whole song has done to its riff.)
  const became = late.at(-1), left = led("left", ["bares", became.term, 3], { many: 4, near: [0.08, 0.5], given: ownRules(rand, "what is left of it", () => FALLS), made: (life) => reworked(slow, rush, late, life).filter(heavy), good: (x) => nods(x.text, { busy: 0.14 }) + 1.5 * kin(x, became.line) });

  // (Who listens hears what was done, and not whose idea it was.)
  for (const { by } of [...late, ...left]) if (by && plainly(by) !== by) habits.set(plainly(by), (habits.get(plainly(by)) ?? 0) + 1);

  const others = (name, start, env, more) => grown(rand.fork(name), start, { env, habits, falls: 0.5, many: 5, tries: 10, ...more });
  // (Nobody has all the ideas there are: which, is the song's own.)
  const knows = (rules) => rand.shuffle(rules).slice(0, 7);
  const plates = others("plates", "hand", { hand: hand.loop(32) }, { rules: ownRules(rand, "plates", () => knows(PLATES)), good: steady, reach: 0.6, near: [0.05, 0.55] });
  const drawn = rand.pick(2, 3, 4), order = rand.pick([0, 2, 1], [0, 1, 2], [2, 0, 1], [1, 2, 0], [0, 2, 0, 1]), ideas = ownRules(rand, "echo", () => knows(ECHOES)), clean = (name, x, way, many) => others(name, "far", { far: echo(x.cell, way, drawn, order) }, { way, rules: ideas, good: haunts, many }).map((step) => ({ ...step, line: step.line.map((e) => ({ ...e, degree: reached(e.degree, REACH.far) })) }));
  const echoes = [clean("echo", seed, ways[0], before + 1), clean("echoes", became.line, ways[1], after + 1)];
  const tune = plaint(rand.fork("tune"), ways[0], { rhythms: RHYTHMS.broad, middle: 3, leap: 0.4, still: true }).map((e) => ({ ...e, degree: reached(e.degree, REACH.lead) })).means("aches");
  const tunes = others("sung", "tune", { tune, far: echoes[0][0].line }, { way: ways[1], rules: ownRules(rand, "tune", () => SUNG), many: 4, near: [0.08, 0.55], good: (x) => singable(x) - 3 * over(repeated(x), 0.15) - 3 * x.events.filter((e) => reached(e.degree, REACH.lead) !== e.degree).length });
  return { habits, learnt: [...learnt, ...reworked(slow, rush, late, left)], seed, slow, rush, late, left, plates, echoes, tunes };
}

// ---- The band ----

/** What the second guitar does while the first plays a `line` over the chords of a `way`. */
const SECONDS = {
  doubles: (line) => doubled(line),
  // As one who has two strings a half step apart, so that a finger more makes it sour.
  rubs: (line) => rubbed(line),
  // Every other bar only: one asks, and two answer.
  answers: (line) => doubled(line).filter((e) => Math.floor(e.at / 4) % 2 === 1),
  drones: (_, way) => standing(way),
  silent: () => null,
};
/** What the bass does, and the sine under it: the riff, or the riff left to ring to its next stroke; or there is no sine. */
const LOWS = {
  one: (line) => ({ bass: floor(line), sub: floor(line) }),
  rings: (line) => { const long = ringing(floor(line)); return { bass: long, sub: long }; },
  dry: (line) => ({ bass: floor(line) }),
};
/** The body: guitars, bass and feet are one, and change in the same breath. (Its feet are in `drummed`.) */
export const body = (line, { second = "doubles", low = "one", way = null } = {}) => ({ riff: choked(line), wall: SECONDS[second](line, way), ...LOWS[low](line) });
/** The lowest string there is on a bass, 41 Hz. */
const LOWEST = 28;
/** What a bass, or the sine under it, has in a `key`: on every chord but home the root under home, where there is a string for it. Guitars may leap; a floor may not. */
export const settled = (line, key) => { const k = readKey(key); return line.map((e) => (e.degree > 1 && pitch(k, e.degree, e.oct ?? 0) >= LOWEST ? { ...e, oct: (e.oct ?? 0) - 1 } : e)); };
/** Roots and fifths that stand for as long as their chords do. */
export const standing = (way) => { const roots = way.roots().octave(1); return roots.and(roots.with({ semis: 7 })); };
/** Each stroke for as long as nobody strikes the next. (What is bent keeps its time, or it would bend slower than the guitars; what is choked is choked.) */
export const ringing = (line) => line.map((e, i, all) => (e.bend || e.mute ? e : { ...e, dur: (all[i + 1]?.at ?? line.len).minus(e.at) }));
/** A line of so many bars, each short of its last `beats`: what is struck in those is gone, and what is held over them is held for less. */
export function dropped(line, beats, bar = 4) {
  const to = (at) => { const b = Math.floor(at / bar); return q(b * (bar - beats)).plus(least(at.minus(b * bar), q(bar - beats))); };
  return phrase(line.events.filter((e) => e.at % bar < bar - beats).map((e) => { const at = to(e.at); return { ...e, at, dur: to(e.at.plus(e.dur)).minus(at) }; }), to(line.len));
}
/**
 * The riff as the lowest string can bear it. Under some 70 Hz a torn string is no note but
 * puffs one can count, so what falls further than a fourth under the open string is choked
 * after three sixteenths, for less than two of which it is down there. The bass goes on.
 */
export const choked = (line) => line.map((e) => (e.semis + (e.bend ?? 0) < -5 ? { ...e, dur: least(e.dur, q(3 / 4)) } : e));
/** What the other guitarist plays with the riff: the same an octave over it, so that only one of them is down there. */
export const doubled = (line) => wider(line).octave(1);
/** What rings in it a fifth wider: the other guitarist's hand. */
const wider = (line) => line.and(line.events.filter((e) => e.dur >= 1 && !e.semis && !e.bend).map((e) => ({ ...e, semis: 7 })));

/**
 * The same, but of each two bars that have strokes enough one, the longest that is held, is bitten into: under its octave
 * there is a tritone, or over it a half step, by turns. (An octave up, where one hears how fast it beats; down there it would be mud.)
 */
export const rubbed = (line) => {
  const bites = new Map(), held = (e) => e.dur >= 1 / 2 && !e.semis && !e.bend && !e.mute;
  for (let k = 0; 8 * k < line.len; k++) {
    const all = line.events.filter((e) => Math.floor(e.at / 8) === k), long = all.filter(held);
    if (all.length > 3 && long.length) bites.set(long.reduce((a, b) => (b.dur > a.dur ? b : a)), k % 2 ? [6, 12] : [12, 13]);
  }
  return line.and(line.events.flatMap((e) => (bites.get(e) ?? (held(e) && e.dur >= 1 ? [7] : [])).map((semis) => ({ ...e, semis })))).octave(1);
};

/** Two guitars that finish each other's bars: each has every other half of one, and what he strikes there he lets ring. */
export const parted = (line) => [0, 1].map((k) => line.filter((e) => Math.floor(e.at / 2) % 2 === k));

/** The first sixteenths of a cell said on the skins: what is choked on the snare, what is held on the toms, and down. */
function spoken(cell, long) {
  const all = heard(cell.repeat(2).slice(0, long)), row = (test, c) => { const out = Array(long).fill("-"); for (const e of all) if (test(e)) out[e.at] = c; return out.join(""); };
  return hits({ snare: row((e) => e.mute, "x"), tom: row((e) => !e.mute && e.at < long / 2, "X"), floor: row((e) => !e.mute && e.at >= long / 2, "X") });
}
/** Of one drum struck twice at once the harder stroke, and those that are struck together always in the same order. */
function tidy(line) {
  const all = new Map();
  for (const e of line.events) { const key = `${e.at} ${e.hit}`; if (!(all.get(key)?.vel >= e.vel)) all.set(key, e); }
  return phrase([...all.values()].sort((a, b) => a.at - b.at || (a.hit < b.hit ? -1 : 1)), line.len);
}
/**
 * Who drums to a line. The feet are the riff's; where they `run` they go on softly under it, a stroke every so many sixteenths. The `snare` stays where one
 * nods, whatever is played; a hand keeps its `plate`, and the other strikes the `accent` on what bends,
 * or rings up the neck. Where the riff is still he touches the snare, and as it turns he
 * says the beginning of its `cell`.
 */
export function drummed(rand, line, { cell, plate, accent = "china", snare = "--------X-------", ghosts = 3, run = 0 }) {
  const steps = Math.round(4 * line.len), struck = new Set(line.events.map((e) => Math.round(4 * e.at))), quiet = rand.shuffle([2, 3, 5, 6, 7, 10, 11, 14, 15]).slice(0, ghosts);
  const row = (test) => spaced(Array.from({ length: steps }, (_, i) => test(i)).join(""));
  const marks = new Set(line.events.filter((e) => e.bend || e.semis > 5 || (e.semis && e.dur >= 1)).map((e) => Math.round(4 * e.at)));
  const back = hits({ snare }).loop(line.len), nod = new Set(back.events.map((e) => Math.round(4 * e.at)));
  const hands = stack(
    plate.loop(line.len),
    hits({ snare: row((i) => (quiet.includes(i % 16) && !struck.has(i) && !nod.has(i) ? "o" : "-")), [accent]: row((i) => (marks.has(i) ? "x" : "-")) }),
    hits({ crash: "X" }, 16).loop(line.len),
  );
  const [small, large] = [rand.chance(0.5) && steps > 64 ? 4 : 0, 7].map((n) => (n ? spoken(cell, n) : rest(0)));
  const turn = join(hands.take(q(16).minus(small.len)), small, hands.slice(16, line.len.minus(large.len)), large);
  return tidy(stack((steps > 64 ? turn : join(hands.take(line.len.minus(large.len)), large)).filter((e) => e.hit !== "snare" || !nod.has(Math.round(4 * e.at))), back, feet(line), run ? hits({ kick: "x".padEnd(run, "-") }).loop(line.len).with({ vel: 0.5 }) : rest(0)));
}
