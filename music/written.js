// A song written out: the text of a song's file, made from what the song plays.
//
//   written(song)    who plays and with what, every line as notation, the sections
//
// What it says is true: each piece of notation is read again as it is written, and
// must give back the very events it stands for. Of the ways a line can be said the
// shortest is taken: as another line changed a little, as parts of others, or note
// for note. What is said twice is said once, and has a name.

import { asked } from "../players/dsp.js";
import { swell } from "./compose.js";
import { cut } from "./cut.js";
import { follows, strokes } from "./heavy.js";
import { Phrase, hits, inBars, join, rest, riff, soundsAt, stack, tape } from "./phrase.js";
import { mark, random } from "./random.js";
import { spelled } from "./grow.js";
import { remark } from "./rules.js";
import { q } from "./time.js";

const hundredths = (x) => Math.round(x * 100), whole = (x) => Number.isInteger(x) || Math.abs(x - Math.round(x)) < 1e-9;
const count = (all, f) => all.reduce((n, x) => n + (f(x) ? 1 : 0), 0);
/** What there is most of. */
const commonest = (all) => [...new Set(all)].map((x) => [x, count(all, (y) => y === x)]).reduce((a, b) => (b[1] > a[1] ? b : a), [undefined, 0])[0];
const same = (all) => all.every((x) => x === all[0]);
/** A song that says something no notation can. */
const cannot = (what) => { throw new RangeError(`${what} cannot be written down`); };

// ---- Numbers and plain things as one writes them ----

/** Beats in a program: `3 / 2`. */
const beats = (x) => String(q(x)).replace("/", " / ");
const NAME = /^[A-Za-z_$][\w$]*$/;
function literal(x) {
  if (typeof x === "number") {
    if (String(x).length > 6) for (let d = 3; d <= 16; d++) if (Math.round(x * d) / d === x) return `${Math.round(x * d)} / ${d}`;
    return String(x);
  }
  if (Array.isArray(x)) return `[${x.map(literal).join(", ")}]`;
  if (x && Object.getPrototypeOf(x) === Object.prototype) return object(Object.entries(x).filter(([, y]) => y !== undefined).map(([name, y]) => `${NAME.test(name) ? name : JSON.stringify(name)}: ${literal(y)}`));
  if (typeof x === "string" || typeof x === "boolean" || x === null) return JSON.stringify(x);
  return cannot(`a ${typeof x}`);
}
const object = (all) => (all.length ? `{ ${all.join(", ")} }` : "{}");
/** What stands in brackets, in a row, or if it is long each on a line of its own. */
const listed = (open, all, close) => {
  const row = all.join(", ");
  return row.length < 100 && !row.includes("\n") ? open + row + close : `${open}\n${all.map((x) => `  ${x.replaceAll("\n", "\n  ")},\n`).join("")}${close}`;
};

/** A player as he was asked for, and what was changed of him after that. */
function player(who, p) {
  const { name, given, made } = asked.get(p.make) ?? cannot(`${who}, a player of the song's own,`);
  const call = `${name}(${given.map((x) => literal(x ?? null)).join(", ")})`;
  const other = Object.keys(p).filter((k) => k !== "make" && k !== "can" && p[k] !== made[k]);
  return other.length ? object([`...${call}`, ...other.map((k) => `${k}: ${literal(p[k])}`)]) : call;
}

// ---- When two lines are the same ----

/** What is asked of a phrase again and again is worked out once. */
const once = (f) => { const known = new WeakMap(); return (x) => { if (!known.has(x)) known.set(x, f(x)); return known.get(x); }; };
const plain = once((p) => p.plain());
const said = (e, ...names) => names.map((k) => (e[k] ? `${k}${e[k] === true ? "" : e[k]}` : "")).join("");
const drawn = (how) => (how ? JSON.stringify(Object.entries(how).sort()) : "");
const pointsOf = (e, curved = null) => Object.fromEntries(Object.entries(e.how).filter(([, { smooth = false }]) => curved === null || smooth === curved).map(([name, { points }]) => [name, points]));
const cents = (e) => Math.round(1200 * Math.log2(e.rate ?? 1));
const reelOf = once((reel) => mark(`${keyOf(reel.beat)}/${reel.kit ?? `${player("a tape", reel.player)}/${reel.key}/${reel.over && keyOf(harmony(reel.over))}`}/${reel.bpm}/${reel.worn}/${reel.room}`));
/** What a chord turns of its key, as it is written: `(#7)`. */
const turned = ({ turns }) => (turns ? `(${Object.entries(turns).map(([step, by]) => `${by > 0 ? "#" : "b"}${step}`).join("")})` : "");
/** Whether some chord of the song that is written turns its key: then a note goes with it, and one on an open string (`semis` nought) does not. */
let turning = false;
const stays = (e) => turning && e.semis === 0;
/**
 * How many beats a line has of which `dur` are a `part`: that is known to a millionth (`plain` in phrase.js), which for a short note of a long line
 * leaves room for many. The one on the coarsest grid is meant: 32 beats, not 31.999.
 */
function spans(dur, part) {
  const [least, most] = [1e-6, -1e-6].map((by) => dur / (part + by)), grid = [1, 2, 3, 4, 6, 8, 12, 16, 24, 48, 96].find((n) => Math.ceil(least * n) <= most * n) ?? 960;
  return Math.round((grid * dur) / part) / grid;
}
/** All of an event that can be heard, but for its time, its place in the key and how hard it is. */
const manner = (e) => (e.tape ? `tape${reelOf(e.tape)}@${e.from}x${cents(e)}${said(e, "rev", "crush")}${e.slow && e.slow !== 1 ? `slow${e.slow}/${e.grain}` : ""}`
  : e.hit ? `${e.hit}x${cents(e)}${said(e, "rev", "tone")}`
  : `${e.chord ? `chord${e.chord.map((d) => d - e.chord[0])}${turned(e)}` : "note"}${stays(e) ? "stays" : ""}${said(e, "over", "semis", "hard", "slide", "bend", "mute")}`);
/** And how it is meant, which can be said of a whole line. */
const meant = (e) => (e.tape ? "" : `${e.hit ? "" : said(e, "tone", "wob")}${said(e, "means")}${drawn(e.how)}`);
/** Whether a gesture goes from its end to its beginning, as in a line that was turned round. */
const turnedRound = ({ from, to }) => to < from;
/** What may be said of all of a line at once: what it means, and the gestures drawn over it, and which of them go back. */
const wordOf = (e) => `${e.means ?? ""} ${e.how ? JSON.stringify([pointsOf(e, false), pointsOf(e, true), Object.keys(e.how).filter((name) => turnedRound(e.how[name]))]) : ""}`;
const place = (e) => e.degree ?? e.chord?.[0] ?? 0;
/** An event but for when it is, all of it that can be heard. */
const told = once((e) => `+${e.dur} ${e.chord || !e.hit && !e.tape ? `${place(e)}^${e.oct ?? 0}` : ""}${manner(e)}${meant(e)}%${hundredths(e.vel)}`);
const keyOf = once((p) => `${p.len}: ${plain(p).events.map((e) => `${e.at}${told(e)}`).join(" ")}`);
const alike = (a, b) => keyOf(a) === keyOf(b);
/** The same for two lines of which one is the other higher, louder or otherwise meant. */
const shapeOf = once((p) => { const { events } = plain(p), [first] = events; return `${p.len}: ${events.map((e) => `${e.at}+${e.dur} ${place(e) - place(first)}^${(e.oct ?? 0) - (first.oct ?? 0)}${manner(e)}`).join(" ")}`; });

/**
 * What changes one line into another of the same shape, as it is written after it:
 * `.octave(1).loud(0.5)`, and that line; or nothing if that cannot be.
 */
function change(from, to) {
  const [a, b] = [from, to].map((p) => plain(p).events), [x, y] = [a[0], b[0]];
  let line = from, text = "";
  const then = (name, ...given) => { line = line[name](...given); text += `.${name}(${given.map(literal).join(", ")})`; };
  const oct = (y.oct ?? 0) - (x.oct ?? 0), up = x.chord ? 0 : place(y) - place(x);
  if (oct) then("octave", oct);
  if (up) then("up", up);
  const own = ["tone", "wob"].filter((k) => y[k] && same(b.map((e) => e[k])) && a.some((e) => e[k] !== y[k]));
  if (own.length && !y.hit && !y.tape) then("with", Object.fromEntries(own.map((k) => [k, y[k]])));
  if (y.means && y.means !== x.means) then("means", y.means);
  const at = b.findIndex((e) => e.vel < 1), i = at < 0 ? 0 : at, k = hundredths(b[i].vel / a[i].vel);
  for (const near of [100, k, k - 1, k + 1]) { const said = near === 100 ? line : line.loud(near / 100); if (alike(said, to)) return { line: said, text: near === 100 ? text : `${text}.loud(${near / 100})` }; }
  return null;
}

// ---- Notation ----

/** How an event is played, as marks after a note; `k` is how much louder all of it is than it says. */
function marks(e, usual, k = 1) {
  if (e.tone && !/^[a-z]+$/.test(e.tone)) cannot(`"@${e.tone}"`);
  const vel = hundredths(e.vel), would = hundredths(Math.min(1, (e.hard ? 1 : usual) * k));
  return `${e.hard ? "!" : ""}${e.mute ? "_" : ""}${e.slide ? "~" : ""}${e.bend ? `>${e.bend}` : ""}${e.wob ? `*${q(e.wob)}` : ""}${e.tone ? `@${e.tone}` : ""}${vel !== would ? `%${vel}` : ""}`;
}
const octaves = ({ oct = 0 }) => (oct > 0 ? "'" : ",").repeat(Math.abs(oct));
const KINDS = Object.entries({ "": [0, 2, 4], 7: [0, 2, 4, 6], 9: [0, 2, 6, 8], sus2: [0, 1, 4], sus4: [0, 3, 4], 5: [0, 4, 7] });
const NUMERALS = ["i", "ii", "iii", "iv", "v", "vi", "vii"];
/** A chord by its numeral, large or small as its writer had it; or by its degrees. */
function numeral({ chord, src }) {
  const kind = KINDS.find(([, over]) => over.join() === chord.map((d) => d - chord[0]).join())?.[0], root = NUMERALS[chord[0] - 1];
  if (kind === undefined || !root) return chord.join("+");
  const own = /^[ivIV]+/.exec(src?.text.slice(src.from, src.to) ?? "")?.[0];
  return `${own?.toLowerCase() === root ? own : root}${kind}`;
}
const head = (e) => (e.chord ? numeral(e) + turned(e) : `${e.over ? "^" : ""}${e.degree}${stays(e) ? "#0" : ""}${e.semis ? `${e.semis > 0 ? "#" : "b"}${Math.abs(e.semis) === 1 ? "" : String(Math.abs(e.semis)).replace(/^0/, "")}` : ""}`);

/** Bars in rows: four to one, or two, or one, so that no row is longer than a page is wide. */
function rowed(bars) {
  const rows = (n) => Array.from({ length: Math.ceil(bars.length / n) }, (_, i) => bars.slice(n * i, n * i + n).join(" | "));
  return ([bars.length, 4, 2].map(rows).find((all) => all.every((row) => row.length < 76)) ?? rows(1)).join("\n  | ");
}
/** Words one after another with what is silent between them, and a bar line wherever one can stand. */
function barred(all, len, meter, silent) {
  const bars = [[]];
  let at = q(0);
  const add = (word, dur) => {
    bars.at(-1).push(word); at = at.plus(dur);
    if (whole(at / meter) && at < len) bars.push([]);
  };
  const wait = (to) => { while (at < to) { const left = q(meter).minus(at.minus(Math.floor(at / meter) * meter)), more = to.minus(at); const dur = more < left ? more : left; add(silent(dur), dur); } };
  for (const { at: from, dur, word } of all) { wait(from); add(word, dur); }
  wait(len);
  return rowed(bars.map((bar) => bar.join(" ")));
}

const LETTERS = "abcdefghijklmnpqrstuvwyzABCDEFGHIJKLMNOPQRSTUVWYZ", STROKES = { x: 72, X: 100, o: 34 };
/** Who has the first rows of a beat, the last first. */
const FIRST = ["hat", "clap", "snare", "kick"];

/** What is no longer than this is said again rather than given a name; if it is only a part of a line, than that. */
const SHORT = 14, PART = 40;

/** Writes lines of so many beats a bar down, and knows what it has written. Where a section has bars of its own a hand of its own writes them, beside the `first`. */
class Hand {
  constructor(meter, first = null) {
    this.meter = meter; this.read = inBars(meter); this.first = first;
    /** What its `notes` and `chords` are called: `notes7_2`, where they are not the song's. */
    this.own = first ? beats(meter).replace(" / ", "_") : "";
    /** Everything written, by what it sounds like. */
    this.known = first?.known ?? new Map(); this.bars = new Map(); this.barred = new WeakMap(); this.touches = first?.touches ?? new Map();
    /** What others are said by: whole lines, their bars, and by shape what is made of them. */
    this.lines = []; this.shapes = new Map(); this.ways = [];
    /** Who is on tapes only, by the names they are asked for. */
    this.guests = first?.guests ?? new Set();
  }

  /** `code` gives the text from the texts of `kids`; `cost` is how long it is to read. */
  node(value, kids, code, bare = code(...kids.map(() => ""))) {
    return { value, kids, code, bare: bare.length, cost: bare.length + kids.reduce((n, k) => n + (k.named && k.bare > SHORT ? 6 : k.cost), 0) };
  }
  /** One that says what it is meant to, or nothing. */
  told(p, value, kids, code) {
    if (!value) return null;
    if (!value.len.is(p.len)) { const len = beats(p.len), own = code; [value, code] = [value.lasting(p.len), (...texts) => `${own(...texts)}.lasting(${len})`]; }
    return alike(value, p) ? this.node(value, kids, code) : null;
  }

  /** The shortest way there is to say a phrase. */
  say(p) {
    const key = keyOf(p);
    if (!this.known.has(key)) this.known.set(key, this.best(plain(p)));
    return this.known.get(key);
  }
  best(p) {
    if (!p.events.length) return this.node(p, [], () => `rest(${beats(p.len)})`);
    const least = (ways) => ways.filter(Boolean).reduce((a, b) => (a && a.cost <= b.cost ? a : b), null), near = least([...this.kin(p), ...this.places(p)]);
    // (What is said as shortly as that is not looked for any further.)
    if (near?.cost < 24) return near;
    return least([near, this.round(p), this.parts(p), this.meant(p), this.straight(p)]) ?? this.halved(p);
  }

  /** Has a line known as one that others may be said by. */
  keep(node) {
    if (node.named) return node;
    node.named = true;
    const { value } = node, notes = value.events.every((e) => !e.hit && !e.tape);
    this.lines.push({ node, bars: this.barsOf(value) });
    if (!value.events.length) return node;
    const as = (value, code) => { const shape = shapeOf(value); if (!this.shapes.has(shape)) this.shapes.set(shape, { value, node, code }); };
    as(value, (x) => x);
    if (value.events.every((e) => e.chord)) { this.ways.push(node); as(value.roots(), (x) => `${x}.roots()`); }
    if (notes) { as(value.fast(1 / 2), (x) => `${x}.fast(1 / 2)`); as(value.fast(2), (x) => `${x}.fast(2)`); }
    // (What it is put together from may be said again too.)
    for (const kid of node.kids) if (kid.value && !kid.value.len.is(value.len) && !kid.kids.length && kid.value.events.length && kid.value.len >= 2 * this.meter) this.keep(kid);
    return node;
  }

  // ---- As something else, changed ----
  *kin(p) {
    const { events } = p, notes = events.every((e) => e.degree !== undefined && !e.chord);
    const known = (line, more = (x) => x, back = "") => {
      const found = this.shapes.get(shapeOf(line));
      if (!found) return null;
      const is = change(more(found.value), p);
      return is && this.node(is.line, [found.node], (x) => `${found.code(x)}${back}${is.text}`, `    ${found.code("")}${back}${is.text}`);
    };
    yield known(p);
    if (notes && p.len >= 2 * this.meter) {
      // (Upside down, about whatever degree puts it there.)
      const mirror = p.mirror(0), found = this.shapes.get(shapeOf(mirror));
      if (found) { const about = (place(events[0]) + place(found.value.events[0])) / 2; yield known(mirror, (x) => x.mirror(about), `.mirror(${about})`); }
      yield known(p.reverse(), (x) => x.reverse(), ".reverse()");
    }
    for (const way of this.ways) yield* this.overs(p, way, notes);
  }
  /** What a hand makes of chords: a rhythm, or one note after another. */
  *overs(p, way, notes) {
    const { events } = p, { value } = way, [{ dur }] = events;
    if (!value.len.is(p.len) || !events.every((e) => e.dur.is(dur))) return;
    const chords = value.loop(p.len), under = events.map((e) => soundsAt(chords, e.at)?.chord);
    if (under.includes(undefined)) return;
    const made = (line, text) => { const is = shapeOf(line) === shapeOf(p) ? change(line, p) : null; return is && this.node(is.line, [way], (x) => `${x}${text}${is.text}`); };
    if (events.every((e) => whole(e.at * 4)) && dur <= 1 / 4 && events.every((e, i) => (notes ? e.degree === under[i][0] : `${e.chord}` === `${under[i]}`))) {
      const most = Math.max(...events.map((e) => e.vel)), cells = Array(4 * this.meter * Math.ceil(p.len / this.meter)).fill("-");
      for (const e of events) cells[Math.round(e.at * 4)] = e.vel === most && events.some((o) => o.vel < most) ? "X" : e.vel < most * 0.5 ? "o" : "x";
      const text = periodic(cells, 4 * this.meter), short = dur * 4 === 1 ? "" : `.short(${literal(Math.round(dur * 4000) / 1000)})`;
      let line = value.struck(text);
      if (short) line = line.short(Math.round(dur * 4000) / 1000);
      yield made(notes ? line.roots() : line, `.struck("${text}")${short}${notes ? ".roots()" : ""}`);
    }
    if (notes && whole(p.len / dur) && events.length === p.len / dur) {
      const steps = events.map((e, i) => { for (let k = 0; k < 14; k++) if (under[i][k % under[i].length] + 7 * Math.floor(k / under[i].length) === e.degree) return k; return null; });
      if (steps.includes(null)) return;
      const starts = events.map((e) => Math.round((e.at - soundsAt(chords, e.at).at) / dur));
      for (let n = 2; n <= 8; n++) {
        const order = Array(n).fill(null);
        if (!steps.every((k, i) => { const j = starts[i] % n; order[j] ??= k; return order[j] === k; }) || order.includes(null)) continue;
        yield made(value.arp(dur, order), `.arp(${beats(dur)}, ${literal(order)})`);
        return;
      }
    }
  }

  // ---- As parts ----
  /** What each bar is, as a number: 0 is silence. */
  barsOf(p) {
    if (!this.barred.has(p)) this.barred.set(p, this.barsIn(plain(p)).map((key) => { if (!key) return 0; if (!this.bars.has(key)) this.bars.set(key, this.bars.size + 1); return this.bars.get(key); }));
    return this.barred.get(p);
  }
  barsIn(p) {
    const { meter } = this, n = Math.ceil(p.len / meter), crosses = !whole(p.len / meter) || p.events.some((e) => !e.hit && e.at.plus(e.dur) > meter * (Math.floor(e.at / meter) + 1));
    if (crosses) return p.bars(meter).map((bar) => (bar.events.length ? keyOf(bar) : ""));
    // (Where nothing goes over a bar line a bar is its events: that is most of them, and it is asked for all the time.)
    const bars = Array.from({ length: n }, () => []);
    for (const e of p.events) { const b = Math.floor(e.at / meter); bars[b]?.push(`${e.at.minus(b * meter)}${told(e)}`); }
    return bars.map((all) => (all.length ? `${meter}: ${all.join(" ")}` : ""));
  }
  /** As some bars of a line that is known, or as that going round. */
  *places(p) {
    const { meter } = this, bars = this.barsOf(p), n = bars.length;
    if (!whole(p.len / meter)) return;
    for (const { node, bars: theirs } of this.lines) for (let c = 0; c < theirs.length; c++) {
      if (theirs[c] !== bars[0] || (c && c + n > theirs.length) || !bars.every((bar, i) => bar === theirs[(c + i) % theirs.length])) continue;
      const [from, to] = [c * meter, (c + n) * meter], round = n > theirs.length;
      const value = round ? node.value.loop(p.len) : node.value.slice(from, to);
      if (alike(value, p)) yield this.node(value, [node], (x) => (round ? `${x}.loop(${to})` : c === 0 ? (n === theirs.length ? x : `${x}.take(${to})`) : c + n === theirs.length ? `${x}.skip(${from})` : `${x}.slice(${from}, ${to})`));
    }
  }

  /** What comes round again after some bars. */
  round(p) {
    const { meter } = this, bars = this.barsOf(p);
    for (let n = 1; 2 * n * meter <= p.len; n++) {
      if (bars.some((bar, i) => i >= n && bar !== bars[i - n] && (i + 1) * meter <= p.len)) continue;
      const lap = p.take(n * meter);
      if (!alike(lap.loop(p.len), p)) continue;
      const node = this.say(lap);
      // (Another voice may be this one, higher.)
      if (n > 1 && lap.events.every((e) => !e.hit && !e.tape)) this.keep(node);
      return this.told(p, node.value.loop(p.len), [node], (x) => `${x}.loop(${beats(p.len)})`);
    }
    return null;
  }

  /** Bars of lines that are known, what goes round, silence, and what is left of its own. */
  parts(p) {
    const { meter } = this;
    if (p.len <= meter || !whole(p.len / meter)) return null;
    const bars = this.barsOf(p), n = bars.length, held = p.events.filter((e) => !e.hit).map((e) => [e.at, e.at.plus(e.dur)]);
    const open = Array.from({ length: n + 1 }, (_, b) => !held.some(([from, to]) => from < b * meter && to > b * meter));
    const strokes = p.events.every((e) => e.hit), piece = (a, b) => p.slice(a * meter, b * meter), out = [];
    /** How many bars from `b` on are as `is` says, up to where nothing is held. */
    const run = (b, is) => { let r = 0; while (b + r < n && is(b + r)) r++; while (r && !open[b + r]) r--; return r; };
    let own = 0, b = 0;
    const flush = () => { for (; own < b;) { let to = strokes ? Math.min(b, own + 4) : b; out.push(this.say(piece(own, to))); own = to; } };
    while (b < n) {
      let r = 0;
      const better = (more) => { if (more < n) r = Math.max(r, more); };
      if (open[b]) {
        const still = run(b, (i) => !bars[i]);
        if (still > 1 || strokes || b + still === n) better(still);
        for (const { bars: theirs } of this.lines) for (let c = 0; c < theirs.length; c++) if (bars[b] && theirs[c] === bars[b]) better(run(b, (i) => (c === 0 || c + i - b < theirs.length) && theirs[(c + i - b) % theirs.length] === bars[i]));
        for (let t = 1; t <= 8 && b + 2 * t <= n; t++) { const r = run(b, (i) => i < b + t || bars[i] === bars[i - t]); if (r >= 2 * t) better(r); }
      }
      if (!r) { b++; continue; }
      flush(); out.push(this.say(piece(b, b + r))); b = own = b + r;
    }
    if (own === 0) return null;
    flush();
    return out.length < 2 ? null : this.joined(p, out);
  }
  /** One after another, or at once: `join` or `stack`. What is itself so put together, and has no name, is laid open. */
  joined(p, all, how = join) {
    const out = all.flatMap((x) => (x.how === how && !x.named ? x.kids : [x])), node = this.told(p, how(out.map((x) => x.value)), out, (...texts) => listed(`${how.name}(`, texts, ")"));
    if (node) node.how = how;
    return node;
  }
  /** What no other way can say: its two halves, or where one note ends and the next begins; or if there is no such place, nothing. */
  halved(p) {
    const at = [this.meter * Math.floor(p.len / this.meter / 2), 1, 1 / 2, 1 / 4, ...p.events.map((e) => Number(e.at))].find((x) => x > 0 && x < p.len && p.events.every((e) => e.hit || e.at >= x || e.at.plus(e.dur) <= x));
    if (!at) cannot(`what is at once in ${keyOf(p).slice(0, 200)}`);
    return this.joined(p, [p.take(at), p.skip(at)].map((x) => this.say(x))) ?? cannot("a line");
  }

  // ---- Note for note ----
  straight(p) {
    const { events } = plain(p), each = events.map(layered(events)), kindOf = new Map(events.map((e, i) => [e, each[i][0]])), rowOf = (e) => `${kindOf.get(e)}/${e.hit ?? ""}`;
    const rows = ranked(events, rowOf, (row, last = "") => (row.slice(0, row.lastIndexOf("/")) === last.slice(0, last.lastIndexOf("/")) ? 1 : 0));
    if (!rows) return null;
    // Rows of one kind that may stand together are one text.
    const layers = [];
    for (const row of rows) { const kind = row.slice(0, row.lastIndexOf("/")); if (layers.at(-1)?.kind === kind) layers.at(-1).rows.push(row); else layers.push({ kind, rows: [row] }); }
    if (layers.length > 1) {
      const all = layers.map((layer) => this.say(new Phrase(events.filter((e) => layer.rows.includes(rowOf(e))), p.len)));
      return this.joined(p, all, stack);
    }
    const [e] = events;
    if (e.tape) return this.taped(p);
    if (e.means || e.how) return this.meant(p);
    if (e.hit) return this.beaten(p);
    return [this.fretted(p), this.noted(p)].filter(Boolean).reduce((a, b) => (a && a.cost <= b.cost ? a : b), null);
  }

  /** A line without what is said of all of it, and that said after it. */
  meant(p) {
    const [e] = p.events;
    if (e.tape || !same(p.events.map(wordOf))) return null;
    const plainly = (without) => p.map((x) => { const y = { ...x }; for (const k of without) delete y[k]; return y; });
    const after = (line, text, f) => { const node = this.say(line); return this.told(p, f(node.value), [node], (x) => `${x}${text}`); };
    if (e.means) return after(plainly(["means"]), `.means("${e.means}")`, (x) => x.means(e.means));
    if (e.how) return this.gestured(p);
    const all = p.events.length > 1 && !e.hit ? Object.fromEntries(["tone", "wob"].filter((k) => e[k] && same(p.events.map((x) => x[k])) && !e.how).map((k) => [k, e[k]])) : {};
    return Object.keys(all).length ? after(plainly(Object.keys(all)), `.with(${literal(all)})`, (x) => x.with(all)) : null;
  }
  /** Gestures are drawn over a line, perhaps a longer one of which this was a part; and lines within longer lines, each with its own: the longest is told last. */
  gestured(p) {
    const { events } = p, [e] = events;
    // (One that goes back is that of the line turned round. Where others go on, the longest of all is told first.)
    if (turnedRound(Object.values(e.how).reduce((a, b) => (Math.abs(b.to - b.from) < Math.abs(a.to - a.from) - 1e-6 ? b : a)))) { const node = this.say(p.reverse()); return this.told(p, node.value.reverse(), [node], (x) => `${x}.reverse()`); }
    const lies = (x, { from, to }) => { const long = q(spans(x.dur, to - from)); return { long, late: q(Math.round(960 * (from * long - x.at)) / 960) }; };
    let all;
    try { all = Object.entries(e.how).filter(([, g]) => !turnedRound(g)).map(([name, g]) => ({ name, ...lies(e, g) })); } catch { return null; }
    const { long, late } = all.reduce((a, b) => (b.long > a.long ? b : a)), names = all.filter((x) => x.long.is(long) && x.late.is(late)).map((x) => x.name);
    // Where one line ends and the next begins it is drawn from its beginning again.
    const [one] = names, cuts = events.filter((x, i) => i && x.how[one].from < events[i - 1].how[one].from - 1e-6).map((x) => { try { return q(0).minus(lies(x, x.how[one]).late); } catch { return x.at; } });
    if (cuts.length) {
      if (cuts.some((at, i) => at <= (cuts[i - 1] ?? 0) || at >= p.len || events.some((x) => x.at < at && x.at.plus(x.dur) > at))) return null;
      return this.joined(p, [0, ...cuts].map((at, i) => this.say(p.slice(at, cuts[i] ?? p.len))));
    }
    const own = Object.fromEntries(names.map((name) => [name, e.how[name]])), both = [["how", pointsOf({ how: own }, false)], ["curve", pointsOf({ how: own }, true)]].filter(([, all]) => Object.keys(all).length), draw = (x) => both.reduce((y, [as, all]) => y[as](all), x);
    const line = p.map(({ how, ...x }) => { const left = Object.entries(how).filter(([name]) => !names.includes(name)); return left.length ? { ...x, how: Object.fromEntries(left) } : x; });
    // (Drawn over what comes after a silence: the silence first.)
    if (late < 0) { const wait = q(0).minus(late), node = p.events.every((e) => e.at >= wait) && this.say(p.skip(wait)); return node ? this.told(p, join(rest(wait), node.value), [node], (x) => `join(rest(${beats(wait)}), ${x})`) : null; }
    const node = this.say(line), text = both.map(([as, all]) => `.${as}(${literal(all)})`).join("");
    if (late.is(0) && long.is(p.len)) return this.told(p, draw(node.value), [node], (x) => x + text);
    const drawn = draw(join(rest(late), node.value).lasting(long)).slice(late, late.plus(p.len));
    return this.told(p, drawn, [node], (x) => `join(rest(${beats(late)}), ${x}).lasting(${beats(long)})${text}.slice(${beats(late)}, ${beats(late.plus(p.len))})`);
  }

  /** `notes` or `chords`, whichever it is. */
  noted(p) {
    const { events } = p, { meter } = this, chord = !!events[0].chord, usual = chord ? 0.7 : 0.75, tag = chord ? "chords" : "notes";
    const all = commonest(events.filter((e) => !e.hard).map((e) => hundredths(e.vel))) ?? 100, tried = [1];
    if (all !== hundredths(usual)) for (const near of [0, 1, -1]) { const k = Math.round(all / usual + near) / 100; if (events.every((e) => !marks(e, usual, k).includes("%"))) tried.push(k); }
    const k = tried[tried.length > 1 ? 1 : 0];
    // (Chords that share a bar need not say how long they are.)
    const barOf = (at) => Math.floor(at / meter), filled = (bar) => { if (!chord) return false; const own = events.filter((e) => barOf(e.at) === bar); return own.every((e, i) => { const share = q(meter).over(own.length); return e.dur.is(share) && e.at.is(share.times(i).plus(bar * meter)); }); };
    const word = (e) => `${head(e)}${octaves(e)}${filled(barOf(e.at)) ? "" : `:${e.dur}`}${marks(e, usual, k)}`;
    const text = barred(events.map((e) => ({ ...e, word: word(e) })), p.len, meter, (dur) => (chord && dur.is(meter) ? "-" : `-:${dur}`)), loud = k === 1 ? "" : `.loud(${k})`;
    let value;
    try { value = this.read[tag](text); } catch { return null; }
    return this.told(p, loud ? value.loud(k) : value, [], () => `${tag}${this.own}\`${text}\`${loud}`);
  }

  /** `riff` or `strokes`, for what stays on the lowest string; and that on the roots of chords. */
  fretted(p) {
    const { events } = p, struck = events.some((e) => e.mute || Math.abs(e.semis ?? 0) > 1);
    if (events.some((e) => e.chord || e.over || !whole(e.at * 4) || !whole(e.dur * 4) || !whole(e.semis ?? 0) || e.wob)) return null;
    if (!same(events.map((e) => e.degree))) {
      if (!struck) return null;
      const line = p.map((e) => ({ ...e, degree: 1 })), way = this.ways.find(({ value }) => alike(follows(line, value), p));
      if (!way) return null;
      const riffed = this.say(line);
      return this.told(p, follows(riffed.value, way.value), [riffed, way], (a, b) => `follows(${a}, ${b})`);
    }
    const [{ degree, oct = 0 }] = events;
    if ((degree !== 1 || oct) && !struck) return null;
    if (degree !== 1 || oct) { const low = this.say(p.map((e) => ({ ...e, degree: 1, oct: 0 }))); return this.told(p, low.value.octave(oct).up(degree - 1), [low], (x) => `${x}${oct ? `.octave(${oct})` : ""}${degree !== 1 ? `.up(${degree - 1})` : ""}`); }
    for (const k of [1, ...new Set(events.map((e) => Math.round(hundredths(e.vel) / (e.mute ? 0.7 : 0.9)) / 100)), 1.12]) {
      const cells = Array(Math.round(p.len * 4)).fill(".");
      let fits = true, bent = false;
      for (const e of events) {
        const { semis = 0, bend = 0, tone, mute = false, hard = false, slide = false } = e, from = Math.round(e.at * 4), long = Math.round(e.dur * 4);
        const is = (vel, ...own) => hundredths(e.vel) === hundredths(Math.min(1, vel * k)) && [semis, tone, mute, hard].every((x, i) => x === own[i]);
        const char = is(0.7, 0, undefined, true, false) ? "x" : is(1, 0, undefined, true, true) ? "X" : is(0.9, 31, "squeal", false, false) && bend === -2 ? "s" : is(0.9, semis, undefined, false, false) && semis >= 0 && semis < 24 ? (bend === -7 && !semis ? "v" : bend === -12 && !semis ? "V" : semis.toString(24)) : null;
        const goes = ("svV".includes(char) ? "" : { 0: "", 1: "^", "-2": "_" }[bend]) ?? null;
        if (!char || goes === null || goes.length + slide >= long || from + long > cells.length) { fits = false; break; }
        const tail = `${goes}${slide ? "~" : ""}`;
        [...`${char}${"-".repeat(long - 1 - tail.length)}${tail}`].forEach((c, i) => { cells[from + i] = c; });
        bent ||= !!tail || char === "V";
      }
      if (!fits) continue;
      const text = grouped(cells, 4 * this.meter), read = bent ? strokes : riff, loud = k === 1 ? "" : `.loud(${k})`;
      const node = this.told(p, loud ? read(text).loud(k) : read(text), [], () => `${bent ? "strokes" : "riff"}("${text}")${loud}`);
      if (node) return node;
    }
    return null;
  }

  /** Strokes on one grid, a row for each who is struck. */
  beaten(p) {
    const { events } = p, [e] = events, step = gridOf(events)(e), late = e.at.minus(e.dur.times(Math.floor(e.at / e.dur + 1e-9))), after = (line, text, f) => { const node = this.say(line); return this.told(p, f(node.value), [node], text); };
    if (e.rev) return after(p.reverse(), (x) => `${x}.reverse()`, (x) => x.reverse());
    if (e.tone) return after(p.map(({ tone, ...x }) => x), (x) => `${x}.with({ tone: "${e.tone}" })`, (x) => x.with({ tone: e.tone }));
    if (!late.is(0)) return after(p.skip(late), (x) => `join(rest(${beats(late)}), ${x})`, (x) => join(rest(late), x));
    const cells = Math.ceil(p.len / step - 1e-9), bar = whole(this.meter / step) ? Math.round(this.meter / step) : 0;
    // What is struck in each cell: for each part of it how hard and how high, or silence.
    const rows = new Map();
    for (const x of events) {
      const n = Math.round(step / x.dur), at = Math.floor(x.at / step + 1e-9), k = Math.round((x.at - at * step) / x.dur);
      if (!rows.has(x.hit)) rows.set(x.hit, Array(cells).fill(null));
      const row = rows.get(x.hit);
      row[at] ??= Array(n).fill(null);
      if (row[at].length !== n) return null;
      row[at][k] = x;
    }
    const names = ranked(events, (x) => x.hit, (hit) => FIRST.indexOf(hit));
    if (!names) return null;
    /** With all of it so many times as loud: what each cell is written as, and what letters it needs of its own. */
    const spelt = (k) => {
      const own = new Map(), level = (vel) => hundredths(Math.min(1, (vel / 100) * k));
      const char = (cell) => {
        if (!cell) return "-";
        const n = cell.length, plain = cell.every((x) => x && !cents(x));
        if (n === 1 && plain) { const [c] = Object.entries(STROKES).find(([, vel]) => level(vel) === hundredths(cell[0].vel)) ?? []; if (c) return c; }
        if (n >= 2 && n <= 8 && plain && cell.every((x, i) => hundredths(Math.min(1, (0.45 + (0.3 * (i + 1)) / n) * k)) === hundredths(x.vel))) return String(n);
        const text = cell.map((x) => (x ? `${hundredths(x.vel)}${cents(x) ? `${cents(x) > 0 ? "'" : ","}${Math.abs(cents(x)) / 100}` : ""}` : "-")).join(" ");
        if (!own.has(text)) own.set(text, LETTERS[own.size]);
        return own.get(text);
      };
      return { k, own, rows: names.map((hit) => [hit, rows.get(hit).map(char)]) };
    };
    const levels = commonest(events.map((x) => hundredths(x.vel))), all = [1, ...Object.values(STROKES).map((v) => Math.round((100 * levels) / v) / 100)].map(spelt);
    const { k, own, rows: spelled } = all.reduce((a, b) => ((b.k === 1 || !b.own.size) && b.own.size < a.own.size ? b : a));
    const climb = own.size > 6 && this.climbing(p);
    if (climb) return climb;
    if (own.size > 24) return null;
    let texts = spelled.map(([hit, row]) => [hit, bar ? periodic(row, bar) : row.join("")]);
    // (The shorter rows go round: one has to be as long as all of it.)
    if (!spelled.some(([, row], i) => texts[i][1].replaceAll(" ", "").length === row.length)) texts = spelled.map(([hit, row], i) => (i ? texts[i] : [hit, bar ? grouped(row, bar) : row.join("")]));
    // (More than four bars are not taken in at a glance.)
    if (bar >= 12 && texts.some(([, text]) => text.replaceAll(" ", "").length > 4 * bar)) return null;
    const letters = Object.fromEntries([...own].map(([text, c]) => [c, /^\d+$/.test(text) ? Number(text) : text])), loud = k === 1 ? "" : `.loud(${k})`;
    const more = `${step === 1 / 4 && !own.size ? "" : `, ${beats(step)}`}`, wide = Math.max(...texts.map(([hit]) => hit.length)) + 2;
    const value = hits(Object.fromEntries(texts), step, letters);
    const inside = texts.map(([hit, text]) => `${hit}: "${text}"`).join(", ");
    // (Whose hand it is, is said once for all he plays.)
    const hand = own.size ? [this.touch(literal(letters))] : [], touch = (x) => (hand.length ? `, ${x}` : "");
    const code = (x = "") => texts.length === 1 || inside.length < 60 ? `hits({ ${inside} }${more}${touch(x)})${loud}` : `hits({\n${texts.map(([hit, text]) => `  ${`${hit}:`.padEnd(wide)}"${text}",\n`).join("")}}${more}${touch(x)})${loud}`;
    return this.told(p, loud ? value.loud(k) : value, hand, code);
  }

  touch(text) {
    if (!this.touches.has(text)) this.touches.set(text, { ...this.node(null, [], () => text), touch: true });
    return this.touches.get(text);
  }

  /** Those strokes that grow evenly louder and higher, by how much; and the others beside them. */
  climbing(p) {
    const { events } = p, ends = Map.groupBy(events, (e) => e.hit);
    for (const [, own] of ends) {
      const [a, z] = [own[0], own.at(-1)], slow = Math.round((z.at - a.at) / (z.rate - a.rate)), from = Math.round(100 * (z.rate - z.at / slow)) / 100, about = Math.round((1600 * (z.vel - 0.2)) / z.at);
      if (!(own.length > 6 && Number.isFinite(slow) && about > 0)) continue;
      const rising = (loud) => [...ends.values()].filter((all) => { const x = p.filter((e) => all.includes(e)); return alike(swell(x, loud, slow, from), x); }).flat();
      const loud = [about, about - 1, about + 1].map((x) => x / 100).find((x) => rising(x).length), those = loud ? rising(loud) : [], grown = (line) => swell(line, loud, slow, from);
      if (!those.length) continue;
      const count = (e) => Math.round(1 / 4 / e.dur), plainly = this.say(p.filter((e) => those.includes(e)).map(({ rate, ...e }) => ({ ...e, vel: count(e) < 2 ? 0.72 : 0.45 + (0.3 * (1 + Math.round((e.at * 4 - Math.floor(e.at * 4 + 1e-9)) * count(e)))) / count(e) })));
      const node = this.told(p.filter((e) => those.includes(e)), grown(plainly.value), [plainly], (x) => `swell(${x}, ${loud}, ${slow}${from === 1 ? "" : `, ${from}`})`), others = p.filter((e) => !those.includes(e));
      if (!node || !others.events.length) { if (node) return node; continue; }
      const beside = this.say(others);
      return this.joined(p, [node, beside], stack) ?? this.joined(p, [beside, node], stack);
    }
    return null;
  }

  /** A recording cut to pieces: the recording has a name, and the cuts are a text. */
  taped(p) {
    const { events } = p, [{ tape: reel, slow = 1, grain }] = events, tapes = [...new Map(events.map((e) => [reelOf(e.tape), e.tape])).values()];
    const own = slow === 1 || slow === 2, crush = events[0].crush;
    const after = (change, text, f) => { const node = this.say(p.map((e) => ({ ...e, ...change }))); return this.told(p, f(node.value), [node], (x) => `${x}${text}`); };
    const [vel, high] = [hundredths(events[0].vel), cents(events[0])];
    if (vel < 100 && events.length > 1 && same(events.map((e) => hundredths(e.vel)))) return after({ vel: 1 }, `.loud(${vel / 100})`, (x) => x.loud(vel / 100));
    if (high && events.length > 2 && same(events.map(cents))) return after({ rate: 1 }, `.pitch(${high / 100})`, (x) => x.pitch(high / 100));
    if (!own) return after({ slow: undefined, grain: undefined }, `.slow(${literal(slow)}, ${literal(grain)})`, (x) => x.slow(slow, grain));
    if (crush && crush !== 14 && same(events.map((e) => e.crush))) return after({ crush: undefined }, `.crush(${crush})`, (x) => x.crush(crush));
    const loops = tapes.map((x) => this.reel(x)), values = loops.map((x) => x.value);
    if (alike(values[0], p)) return loops[0];
    const words = [];
    for (let i = 0; i < events.length;) { const { n, text } = this.pieced(events, i, values); words.push({ at: events[i].at, dur: events[i + n - 1].at.plus(events[i + n - 1].dur).minus(events[i].at), word: text }); i += n; }
    // Two eighths stand together, as one counts them.
    const bars = [""];
    let at = q(0);
    const add = (word, dur) => {
      if (at > 0 && whole(at / this.meter)) bars.push(""); else if (at > 0 && whole(at)) bars[bars.length - 1] += " ";
      bars[bars.length - 1] += word; at = at.plus(dur);
    };
    const wait = (to) => { while (at < to) { const left = to.minus(at), half = whole(at * 2) && left >= 1 / 2; const dur = half ? q(1 / 2) : left < q(1).minus(at.minus(Math.floor(at))) ? left : q(1).minus(at.minus(Math.floor(at))); add(half ? "." : `.:${dur}`, dur); } };
    for (const { at: from, dur, word } of words) { wait(from); add(word, dur); }
    wait(p.len);
    // (A roll that goes down may be the last of all: a space after its `\\`, or that would take the quote with it.)
    const text = rowed(bars).replace(/\\$/, "\\ "), quote = text.includes("\\") ? "String.raw`" : text.includes("\n") ? "`" : "\"";
    return this.told(p, cut(values[0], text, values[1]), loops, (...names) => `cut(${names[0]}, ${quote}${text}${quote.at(-1)}${names[1] ? `, ${names[1]}` : ""})`);
  }
  reel(reel) {
    if (this.first) return this.first.reel(reel);
    const { beat, kit, player: who, over, key: own, bpm, worn, room } = reel, value = tape(beat, kit ?? who, { bpm, worn, room, ...(who && { over, key: own }) }), key = keyOf(value);
    if (!this.known.has(key)) {
      const said = who ? player("a tape", who) : `"${kit}"`, way = over && this.say(harmony(over));
      if (who) this.guests.add(/(\w+)\(/.exec(said)[1]);
      const how = { ...(bpm !== null && { bpm }), ...(worn !== 0.4 && { worn }), ...(room !== 0.3 && { room }), ...(own && { key: own }) }, plainly = Object.entries(how).map(([name, x]) => `${name}: ${literal(x)}`);
      const node = this.node(value, [this.say(beat), ...(way ? [way] : [])], (x, chords) => { const all = [...(way ? [`over: ${chords}`] : []), ...plainly]; return `tape(${x}, ${said}${all.length ? `, ${object(all)}` : ""})`; });
      node.reel = true;
      this.known.set(key, node); this.keep(node);
    }
    return this.known.get(key);
  }
  /** The longest that one letter says from the `i`th event on: `{ n, text }`. */
  pieced(events, i, reels) {
    const e = events[i], { slow = 1 } = e, loop = reels.findIndex((x) => reelOf(x.events[0].tape) === reelOf(e.tape)), like = (x) => reelOf(x.tape) === reelOf(e.tape) && x.dur.is(e.dur) && !!x.rev === !!e.rev && (x.crush ?? 0) === (e.crush ?? 0) && (x.slow ?? 1) === slow && x.grain === e.grain;
    let many = 1;
    while (many < 32 && events[i + many] && like(events[i + many]) && events[i + many].at.is(e.at.plus(e.dur.times(many))) && Math.abs(events[i + many].from - e.from) < 1e-9) many++;
    for (let n = many; n >= 1; n--) {
      const all = events.slice(i, i + n), dur = e.dur.times(n), base = hundredths(all.at(-1).vel);
      if (n > 1 && !whole(dur * 2)) continue;
      const climbs = cents(all.at(-1)) - cents(e), way = n < 2 || !climbs ? "" : climbs > 0 ? "/" : "\\", by = way && 1200 * (climbs > 0 ? 1 : -1);
      if (!all.every((x, k) => Math.abs(cents(x) - cents(e) - (by * k) / n) < 1.5 && Math.abs(hundredths(x.vel) - base * (n > 3 ? 0.6 + (0.4 * (k + 1)) / n : 1)) < 1.01)) continue;
      // (Turned round, a part of it begins further on.)
      const from = Math.round(960 * (e.from - (e.rev ? ((e.rate ?? 1) / (e.slow ?? 1)) * (dur - e.dur) : 0))) / 960;
      if (from < 0) continue;
      const high = cents(e), half = whole(dur * 2) && dur >= 1 / 2 && dur <= 2;
      const text = (near, more) => `${String.fromCharCode((loop ? 65 : 97) + near)}${n > 1 ? n : ""}${way}${e.rev ? "<" : ""}${high === 500 ? "^" : high === -500 ? "v" : high ? `${high > 0 ? "'" : ","}${Math.abs(high) / 100}` : ""}${slow === 2 ? `~${e.grain === 0.04 ? "" : String(e.grain).slice(1)}` : ""}${e.crush ? "#" : ""}${base < 100 ? `%${base}` : ""}${more ? `+${q(more)}` : ""}${half ? "_".repeat(Math.round(dur * 2) - 1) : `:${dur}`}`;
      // (A cut begins where it says and nowhere near: one out of a tape that ran slower before it was cut begins 1/960 before an eighth.)
      const low = Math.min(15, Math.floor(from * 2)), exactly = text(low, from - low / 2);
      if (n === 1) return { n, text: exactly };
      // (Only a roll that was turned round is reckoned back to where it begins, and may miss an eighth by a hair.)
      const is = new Phrase(all.map((x) => ({ ...x, at: x.at.minus(e.at) })), dur), near = Math.min(15, Math.round(from * 2));
      const said = [...(Math.abs(from - near / 2) < 0.003 ? [text(near, 0)] : []), exactly].find((x) => alike(cut(reels[0], x, reels[1]), is));
      if (said) return { n, text: said };
    }
    return cannot(`a cut from beat ${e.from} of a tape`);
  }
}

/** Letters by the bar, with a space between two. */
const grouped = (cells, bar) => (bar < 4 ? cells.join("") : cells.join("").replace(new RegExp(`(.{${bar}})(?=.)`, "g"), "$1 "));
/** And only those bars that come before it all goes round again. */
function periodic(cells, bar) {
  const n = cells.length;
  for (let t = bar; 2 * t <= n; t += bar) if (n % t === 0 && cells.every((c, i) => c === cells[i % t])) return grouped(cells.slice(0, t), bar);
  return grouped(cells, bar);
}
/**
 * The names of events so that whoever is first of two struck at once has the first name, and beyond
 * that those first that are liked best, or come first; nothing if they are first by turns.
 */
function ranked(events, nameOf, liked) {
  const before = new Map(events.map((e) => [nameOf(e), new Set()]));
  events.forEach((e, i) => { for (let k = i + 1; events[k]?.at.is(e.at); k++) if (nameOf(events[k]) !== nameOf(e)) before.get(nameOf(events[k])).add(nameOf(e)); });
  const out = [];
  while (before.size) {
    const free = [...before].filter(([, first]) => [...first].every((name) => out.includes(name))).map(([name]) => name);
    if (!free.length) return null;
    const next = free.reduce((a, b) => (liked(b, out.at(-1)) > liked(a, out.at(-1)) ? b : a));
    out.push(next); before.delete(next);
  }
  return out;
}
/** The grid each stroke is on: sixteenths, and what is shorter shares one; or its own length, if it is no part of one or all are thirty-seconds. */
const gridOf = (events) => { const all = events.filter((e) => e.hit), even = all.length > 0 && all.every((e) => e.dur.is(1 / 8)); return ({ dur }) => (dur < 1 / 4 && whole(1 / 4 / dur) && !even ? 1 / 4 : Number(dur)); };
/** Puts each event with those that one text can say. */
function layered(events) {
  const ends = new Map(), taken = new Map(), stepOf = gridOf(events);
  /** The first of a kind that is free at a time. */
  const voice = (kind, e) => { const all = ends.get(kind) ?? ends.set(kind, []).get(kind); let i = all.findIndex((end) => end <= e.at); if (i < 0) i = all.length; all[i] = e.at.plus(e.dur); return i; };
  const tapes = [];
  return (e) => {
    if (e.tape) {
      const reel = reelOf(e.tape);
      if (!tapes.includes(reel)) tapes.push(reel);
      const kind = `tape ${tapes.indexOf(reel) >> 1} ${(e.slow ?? 1) === 1 || e.slow === 2 ? 1 : `${e.slow}/${e.grain}`} ${e.crush && e.crush !== 14 ? e.crush : ""}`;
      return [`${kind} ${voice(kind, e)}`, e];
    }
    if (e.hit) {
      const step = stepOf(e), kind = `hit ${step} ${Math.round(960 * (e.at - step * Math.floor(e.at / step + 1e-9)) / Math.min(step, e.dur)) % 960} ${!!e.rev} ${e.tone ?? ""} ${wordOf(e)}`, key = `${kind} ${e.hit} ${Math.floor(e.at / step + 1e-9)}`, rows = taken.get(key) ?? taken.set(key, []).get(key);
      // (Two in one step stand in one row if they share it evenly, and not at once.)
      let n = rows.findIndex((row) => row.every((o) => o.dur.is(e.dur) && !o.at.is(e.at)));
      if (n < 0) n = rows.push([]) - 1;
      rows[n].push(e);
      return [`${kind} ${n}`, e];
    }
    const kind = `${e.chord ? "chords" : "notes"} ${wordOf(e)}`;
    return [`${kind} ${voice(kind, e)}`, e];
  };
}

// ---- The file ----

const FROM = { "../music/index.js": ["song", "inBars", "notes", "chords", "hits", "riff", "tape", "join", "stack", "rest", "through", "room", "echo"], "../music/cut.js": ["cut"], "../music/compose.js": ["swell"], "../music/heavy.js": ["strokes", "follows"] };
const TAKEN = new Set([...Object.values(FROM).flat(), ..."break case catch class const continue default delete do else enum export extends false finally for function if import in new null return static super switch this throw true try typeof var void while with yield let await".split(" ")]);

/** What chords are to those who play over them: how hard they were struck is nothing to that. */
const harmony = (way) => way.map(({ at, dur, chord, turns, src }) => chord && { at, dur, chord, ...(turns && { turns }), src, vel: 0.7 }).plain();

/** A song as the text of a file that plays it. */
export function written(song) {
  const sections = [...song.form({ rand: random(`${song.seed}/form`) })].map((s) => ({ bars: 4, ...s }));
  turning = sections.some((s) => s.over?.events.some((e) => e.turns));
  const { meter } = song, first = new Hand(meter), hands = new Map([[meter, first]]), names = Object.keys(song.players);
  for (const s of sections) { s.beats = s.meter ?? meter; if (!hands.has(s.beats)) hands.set(s.beats, new Hand(s.beats, first)); }
  // Who plays what: a line as long as it is ever heard.
  const jobs = sections.flatMap((s, i) => ["over", ...names].filter((who) => s[who]?.events.length).map((who) => ({ i, who, runs: s[who].runs ? s[who] : null, line: who === "over" && !s[who].runs ? harmony(s[who]) : s[who].plain(), beats: s.beats * s.bars, hand: hands.get(s.beats) }))).filter(({ runs, line, beats: long }) => runs || line.loop(long).events.length);
  const longest = new Map();
  for (const { line, beats: long } of jobs) { const key = keyOf(line); longest.set(key, Math.max(longest.get(key) ?? 0, long)); }
  const often = Map.groupBy(jobs, ({ line }) => keyOf(line));
  const heard = (line, long) => (line.len > long ? line.take(long) : line), looped = new Map();
  const loop = (line, long) => { const key = `${long} ${keyOf(line)}`; if (!looped.has(key)) looped.set(key, line.loop(long)); return looped.get(key); };
  for (const job of jobs) { job.often = often.get(keyOf(job.line)).length; job.all = job.line; if (!job.runs) job.line = heard(job.line, longest.get(keyOf(job.line))); }
  // (What runs through sections is one line wherever it is named, and all of it is written.)
  const through = new Map();
  // Chords first, then what is played most often, then the longest: the others are said by them.
  for (const job of [...jobs].sort((a, b) => (b.who === "over") - (a.who === "over") || b.often - a.often || b.line.len - a.line.len)) {
    const { hand } = job, { meter } = hand;
    if (job.runs) {
      if (!through.has(job.runs)) through.set(job.runs, Object.assign(hand.node(null, [hand.keep(hand.say(job.line))], (x) => `through(${x})`), { runs: true }));
      job.node = through.get(job.runs);
      continue;
    }
    const all = loop(job.line, job.beats), [begins] = hand.barsOf(all);
    job.node = hand.lines.find(({ node, bars }) => bars[0] === begins && alike(loop(node.value, job.beats), all))?.node;
    if (job.node) continue;
    let { line } = job;
    for (let n = meter; 2 * n <= line.len; n += meter) if (whole(line.len / n) && alike(line.take(n).loop(line.len), line)) { line = line.take(n); break; }
    // (What is longer than it is ever heard may be shorter to say.)
    job.node = hand.keep([line, ...(job.all.events.length === job.line.events.length ? [job.all] : [])].map((x) => hand.say(x)).reduce((a, b) => (b.cost < a.cost ? b : a)));
  }

  // What is used twice, or is long, stands before the song under a name.
  const uses = new Map(), order = [];
  /** How long it is to read where it stands. */
  const size = (node) => (node.size ??= node.code(...node.kids.map((k) => "x".repeat(stands(k) ? 6 : size(k)))).length);
  const stands = (node) => (node.stands ??= !!node.reel || (!!node.runs && uses.get(node) > 1) || (uses.get(node) > 1 && node.bare > (node.whole ? SHORT : PART)) || (!!node.whole && size(node) > 70));
  const visit = (node, who) => {
    uses.set(node, (uses.get(node) ?? 0) + 1);
    if (uses.get(node) > 1) return;
    node.who = node.reel ? "loop" : node.touch ? "touch" : who;
    for (const kid of node.kids) visit(kid, node.who === "loop" ? "taped" : who);
    order.push(node);
  };
  for (const { node, who, i } of jobs) { node.whole = true; visit(node, who === "over" ? "way" : song.players[who].drums ? (/^(drums|beat)$/.test(who) ? "beat" : `${who}Beat`) : who); }
  const playing = names.filter((who) => jobs.some((job) => job.who === who)), cast = playing.map((who) => [who, player(who, song.players[who])]);
  const called = [...new Set([...cast.map(([, text]) => /(\w+)\(/.exec(text)[1]), ...first.guests])], fixed = new Set([...TAKEN, ...called, ...[...hands.values()].flatMap(({ own }) => (own ? [`notes${own}`, `chords${own}`] : []))]), taken = new Set(fixed);
  // How a line came to be what it is, where the song knows it: the rule that did it, and the whole of what was done.
  const grown = new Map((song.book?.lives ?? []).map((x) => ({ ...x, line: x.line.events ? x.line : x.line.line })).filter(({ line }) => line?.events.length).map(({ rule, term, line }) => { const tree = spelled(term); return [shapeOf(line), `${rule.name}${rule.name.length + tree.length < 80 ? `: ${tree}` : ""}`]; }));
  const text = (node) => node.name ?? node.code(...node.kids.map(text)), named = [];
  for (const node of order) if (stands(node)) {
    const base = fixed.has(node.who) ? `${node.who}Line` : node.who;
    let name = base;
    for (let k = 2; taken.has(name); k++) name = `${base}${k}`;
    const code = text(node), how = node.value?.events.length && grown.get(shapeOf(node.value));
    taken.add(name); node.name = name; named.push(node); node.said = `${how ? `// ${how}\n` : ""}const ${name} = ${code};`;
  }

  const field = (name, value) => (name === value ? name : `${name}: ${value}`);
  const told = sections.map((s, i) => {
    const { name = "", bars, heat = 0.7, key, sweep, gap, pace, move } = s, own = jobs.filter((job) => job.i === i);
    const moves = Object.entries(sweep ?? {}).filter(([who]) => playing.includes(who)), rides = Object.entries(move ?? {}).filter(([who]) => playing.includes(who) || !names.includes(who));
    const all = [`name: ${JSON.stringify(name)}`, `bars: ${bars}`, s.meter !== undefined && `meter: ${beats(s.meter)}`, `heat: ${hundredths(heat) / 100}`, key && key !== song.key && `key: ${JSON.stringify(key)}`, pace !== undefined && `pace: ${literal(pace)}`, gap && `gap: ${beats(gap)}`, moves.length && `sweep: ${literal(Object.fromEntries(moves))}`, rides.length && `move: ${literal(Object.fromEntries(rides))}`, ...own.map(({ who, node }) => field(who, text(node)))].filter(Boolean);
    // As much in a row as one takes in at a glance.
    const rows = [[]];
    for (const x of all) { if (rows.at(-1).length && (x.includes("\n") || rows.at(-1).join(", ").length + x.length > 100 || rows.at(-1).at(-1).includes("\n"))) rows.push([]); rows.at(-1).push(x); }
    return rows.length === 1 ? `  yield { ${rows[0].join(", ")} };` : `  yield {\n${rows.map((row) => `    ${row.join(", ").replaceAll("\n", "\n    ")},\n`).join("")}  };`;
  });
  const { title, kind, bpm, key, swing, seed, master, desk, tuning } = song;
  const about = [`title: ${JSON.stringify(title)}`, kind && `kind: ${JSON.stringify(kind)}`, `bpm: ${literal(bpm)}`, `key: ${JSON.stringify(key)}`, tuning && `tuning: ${literal(tuning)}`, meter !== 4 && `meter: ${beats(meter)}`, swing !== 0.5 && `swing: ${literal(swing)}`, `seed: ${literal(seed)}`].filter(Boolean).join(", ");
  const body = [
    ...named.map((node) => node.said), "",
    "export default song({", `  ${about},`, "  players: {", ...cast.map(([who, call]) => `    ${field(who, call)},`), "  },", ...(Object.keys(master).length ? [`  master: ${literal(master)},`] : []), ...(desk ? ["  desk: {", ...Object.entries(desk).map(([name, { kind, said }]) => `    ${name}: ${kind}(${Object.keys(said).length ? literal(said) : ""}),`), "  },"] : []), "}, function* () {", ...told, "});", "",
  ].join("\n");
  const calls = (name) => new RegExp(`(?<![.\\w"])${name}[(\`]`).test(body), bars = meter === 4 ? [] : ["notes", "chords"].filter(calls);
  // What reads bars of another length than a program reads by itself.
  const readers = [[meter, bars], ...[...hands.values()].filter((x) => x.first).map((x) => [x.meter, ["notes", "chords"].filter((name) => calls(name + x.own)).map((name) => `${name}: ${name}${x.own}`)])].filter(([, all]) => all.length);
  const imports = [...Object.entries(FROM).map(([path, all]) => [path, all.filter((name) => (name === "inBars" ? readers.length : !bars.includes(name) && calls(name)))]), ["../players/index.js", called.sort()]];
  return `${[`${title}, written out.`, "Change a character: it is heard from the next bar.", song.book?.parents?.told].filter(Boolean).flatMap((x) => remark(x.replace(/\s+/g, " "))).join("\n")}\n${imports.filter(([, all]) => all.length).map(([path, all]) => `import { ${all.join(", ")} } from "${path}";\n`).join("")}\n${readers.map(([long, all]) => `const { ${all.join(", ")} } = inBars(${beats(long)});\n`).join("")}${body}`;
}
