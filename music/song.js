// A song: who plays, and a generator that yields its sections. `perform` makes
// it a score, which is what an engine plays: every event at its frame.

import { asked } from "../players/dsp.js";
import { desked, moved, remembers } from "./desk.js";
import { q } from "./time.js";
import { Phrase, join, part, rest } from "./phrase.js";
import { mark, random } from "./random.js";
import { inherited, lineage, namedAfter, parentsOf } from "./children.js";
import { notebook } from "./rules.js";
import { BEATS, grooved } from "./groove.js";
import { MEANS, performed, temper } from "./play.js";

const TONICS = { c: 0, "c#": 1, db: 1, d: 2, "d#": 3, eb: 3, e: 4, f: 5, "f#": 6, gb: 6, g: 7, "g#": 8, ab: 8, a: 9, "a#": 10, bb: 10, b: 11 };
export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11], hijaz: [0, 1, 4, 5, 7, 8, 10],
};
/** Bounds on what one song may ask for. */
const MOST = { bars: 512, sections: 128, events: 100000, players: 16 };
/** Seconds the last sounds ring on for. */
const TAIL = 5;

const OWN = new Set(["name", "bars", "heat", "over", "sweep", "gap", "key", "pace", "move"]);

export function readKey(text) {
  const [tonic, mode = "minor"] = String(text).toLowerCase().split(/\s+/);
  if (!(tonic in TONICS) || !(mode in SCALES)) {
    throw new RangeError(`no key "${text}": a tonic (${Object.keys(TONICS).join(" ")}) and one of ${Object.keys(SCALES).join(", ")}`);
  }
  return { tonic: TONICS[tonic], scale: SCALES[mode] };
}

export function song(about, form) {
  const { title = "untitled", kind = "", bpm = 120, key = "a minor", swing = 0.5, meter = 4, seed = 0, players = {}, master = {}, desk = null } = about;
  if (!(bpm >= 40 && bpm <= 320)) throw new RangeError(`${bpm} bpm: a song goes at 40 to 320`);
  if (!(swing >= 0.5 && swing <= 0.75)) throw new RangeError(`swing goes from 0.5 (none) to 0.75, not ${swing}`);
  if (!Number.isInteger(meter) || meter < 2 || meter > 12) throw new RangeError(`a bar has 2 to 12 beats, not ${meter}`);
  readKey(key);
  if (Object.keys(players).length > MOST.players) throw new RangeError(`at most ${MOST.players} players`);
  for (const [name, p] of Object.entries(players)) {
    if (OWN.has(name)) throw new TypeError(`"${name}" is a section's own word: call that player something else`);
    if (typeof p?.make !== "function") throw new TypeError(`"${name}" is no player`);
  }
  if (typeof form !== "function") throw new TypeError("a song needs a form: function* () { yield { bars, ... } }");
  return Object.freeze({ title, kind, bpm, key, swing, meter, seed, players, master, desk: desked(desk, players, master), form });
}

/** A degree of a key as a MIDI number; `turns` are steps that a chord has made higher or lower, `{ 7: 1 }`. */
export function pitch({ tonic, scale }, degree, octave, turns) {
  const d = degree - 1;
  const step = ((d % 7) + 7) % 7;
  return 12 * (octave + 1 + Math.floor(d / 7)) + tonic + scale[step] + (turns?.[step + 1] ?? 0);
}

/** A line where somebody can play it, `[low, high]` in MIDI: by octaves, all of it if that will do. */
export function seated(line, key, { octave }, [low, high]) {
  const own = readKey(key), at = (e, by) => pitch(own, e.degree, octave + (e.oct ?? 0) + by), out = (by) => line.events.filter((e) => at(e, by) < low || at(e, by) > high).length;
  const by = [0, -1, 1].reduce((a, b) => (out(b) < out(a) ? b : a));
  return line.map((e) => { const p = at(e, by); return { ...e, oct: (e.oct ?? 0) + by + (p > high ? -Math.ceil((p - high) / 12) : p < low ? Math.ceil((low - p) / 12) : 0) }; });
}

/** The nearest voicing to the one before, about a middle. */
function voiced(pitches, before, middle) {
  let best = null;
  let least = Infinity;
  for (let turn = -pitches.length; turn <= pitches.length; turn++) {
    const v = pitches.map((p, i) => p + 12 * Math.floor((i + turn) / pitches.length) ).sort((a, b) => a - b);
    const mean = v.reduce((a, b) => a + b, 0) / v.length;
    const moved = before ? v.reduce((s, p, i) => s + Math.abs(p - (before[i] ?? p)), 0) : 0;
    const cost = moved + 1.5 * Math.abs(mean - middle);
    if (cost < least) [best, least] = [v, cost];
  }
  return best;
}

/** Nobody is asked for what he does not say he can do. */
function able(who, { can }, { how, tone, means }) {
  const none = (what, all) => { throw new RangeError(`${who} cannot be asked for ${what} (there ${all.length ? `is ${all.join(", ")}` : "are no gestures"})`); };
  for (const name of Object.keys(how ?? {})) if (!can?.[name] || name === "tone") none(`"${name}"`, Object.keys(can ?? {}).filter((x) => x !== "tone"));
  if (tone && can?.tone && !can.tone.includes(tone)) none(`"@${tone}"`, can.tone);
  if (means && !MEANS[means] && !BEATS[means]) throw new RangeError(`nobody knows what a line that ${means} means (there is ${Object.keys({ ...MEANS, ...BEATS }).join(", ")})`);
}

/** The longest tape of a line and all of them together, in seconds; and how hot whoever is recorded plays. */
const LONGEST = 60, TOGETHER = 240, PLAYED = 0.8;
/** Players of a song's own have no name to be known again by: so they are numbered. */
const strangers = new WeakMap();
let many = 0;
function known({ make, pan, cut, trim }) {
  if (!asked.has(make) && !strangers.has(make)) strangers.set(make, ++many);
  const it = asked.get(make);
  return [it ? [it.name, it.given] : strangers.get(make), pan, cut, trim];
}
/**
 * The tapes of a score: `on(reel, key)` is the reel with what is played on it, every event at its frame, and with a
 * `print` that is the same for two that sound the same.
 */
function recordings(song_, rate, how) {
  const done = new Map(), prints = new Map(), unplaced = ({ src, p, ...e }) => e;
  const played = ({ beat, player, over }, key, bpm) => {
    const bars = Math.ceil(beat.len / 4);
    return perform(song({ bpm, key, seed: "tape", players: { taped: player } }, function* () { yield { bars, heat: PLAYED, over, taped: beat.lasting(4 * bars) }; }), rate, how).events.map(unplaced);
  };
  /** A copy's cuts: nobody plays them, so each is as loud as it is said, and stands where it is written. */
  const copied = ({ beat }, key, bpm) => beat.events.map(({ at, dur, vel, tape, from, rate: speed, rev, crush, slow, grain }) => {
    const frame = (x) => Math.round((60 / bpm) * rate * x), f = frame(at);
    return { f, n: Math.max(1, frame(at.plus(dur)) - f), vel, tape: recorded(tape, key), from, rate: speed, rev, crush, slow, grain };
  });
  function recorded(reel, sectionKey) {
    const { beat, kit, player, worn, room, copy } = reel, bpm = reel.bpm ?? song_.bpm, key = player ? reel.key ?? sectionKey : null, seconds = (60 / bpm) * beat.len;
    if (!done.has(reel)) done.set(reel, new Map());
    const own = done.get(reel);
    if (!own.has(key)) {
      if (player && seconds > LONGEST) throw new RangeError(`a tape of ${Math.round(seconds)} s: ${LONGEST} are the most`);
      if (player && !copy !== (asked.get(player.make)?.name !== "deck")) throw new TypeError(copy ? "only a deck() copies a tape" : "a deck has nothing to play but tapes: tape(cut(print, \"ab cd\"), deck())");
      const events = copy ? copied(reel, key, bpm) : player ? played(reel, key, bpm) : beat.events.map(({ at, dur, ...e }) => ({ ...unplaced(e), at: `${at}`, dur: `${dur}` }));
      const print = mark(JSON.stringify([copy ? "a copy" : kit ?? known(player), bpm, worn, room, `${beat.len}`, events], (name, x) => (name === "tape" ? x?.print : x)));
      if (player) prints.set(print, seconds);
      if ([...prints.values()].reduce((a, b) => a + b, 0) > TOGETHER) throw new RangeError(`the tapes of a song last ${TOGETHER} s at most, all of them together`);
      own.set(key, Object.freeze({ ...reel, bpm, ...(player && { key, events }), print }));
    }
    return own.get(key);
  }
  return recorded;
}

/** A song as a score. `flat`: the same notes, and nobody means anything by them; `still`: nobody does anything with time. `on` is called now and then while it is at it. */
export function perform(made, rate = 48000, { flat = false, still = false, on = () => {} } = {}) {
  const perBeat = (60 / made.bpm) * rate;
  const rand = random(`${made.seed}/hands`);
  const names = Object.keys(made.players);
  const events = [];
  const sections = [];
  const before = {}, tempers = Object.fromEntries(names.map((who) => [who, temper(random(`${made.seed}/${who}`))]));
  const { meter } = made, recorded = recordings(made, rate, { flat, still, on });
  let bar = 0;
  // Where each section begins in beats and frames, and how its pace goes: 1 is
  // the song's own, and it may change evenly from one to another.
  const map = [];
  let begins = 0;
  const straight = (beat) => {
    const m = map.findLast((x) => x.beat <= beat + 1e-9) ?? map[0];
    const x = beat - m.beat;
    return m.f + perBeat * (x / m.from + ((1 / m.to - 1 / m.from) * x * x) / (2 * m.beats));
  };

  // A swung sixteenth: the second of each pair comes late.
  const frame = (at) => {
    const pair = Math.floor(at * 2 + 1e-9) / 2;
    const in_ = (at - pair) * 2;
    const s = made.swing;
    const bent = in_ < 0.5 ? in_ * 2 * s : s + (in_ - 0.5) * 2 * (1 - s);
    return Math.round(straight(pair + bent / 2));
  };

  /** How loud a note is at a heat. */
  const force = (heat) => 0.46 + 0.54 * heat;
  /** An event of a line that begins at beat `start` and is over `end` beats later, as sound; `hot` is the heat it is struck at, if not its section's. */
  const sound = (e, { p, player, start, end, key, called, heat, hot = heat, under, root, rand, lines = {} }) => {
    const octave = player.octave ?? 4, at = start.plus(e.at);
    const loose = player.loose ? Math.round(rand.between(0, player.loose) * rate) : 0;
    const f = frame(Number(at)) + loose + Math.round((e.late ?? 0) * rate);
    const to = Math.min(Number(e.at.plus(e.dur)), Number(end));
    const n = Math.max(1, Math.round((frame(Number(start) + to) + loose + (e.ends ?? 0) * rate - f) * (e.clips ?? 1)));
    const { how } = part(e, 0, (to - e.at) / e.dur);
    const common = { f, n, p, ...(how && { how }), vel: Math.min(1, e.vel * force(hot)), heat, src: e.src, ...lines };
    for (const k of ["hard", "slide", "bend", "wob", "rate", "rev", "tone", "mute", "crush", "slow", "grain"]) if (e[k] !== undefined) common[k] = e[k];
    if (e.hit) events.push({ ...common, hit: e.hit });
    else if (e.tape) events.push({ ...common, tape: recorded(e.tape, called), from: e.from, rate: e.rate });
    else if (e.chord) {
      const who = names[p], oct = octave + (e.oct ?? 0);
      const turns = e.turns ?? under(e.at)?.turns, raw = e.chord.map((d) => pitch(key, d, oct, turns));
      const v = voiced(raw, before[who], 12 * (oct + 1) + 6);
      before[who] = v;
      for (const midi of v) events.push({ ...common, midi });
    } else {
      const degree = e.over ? e.degree + root(e.at) - 1 : e.degree;
      // (A bass over a chord stays in its own octave.)
      const low = e.over && root(e.at) > 5 ? -1 : 0;
      // (Who says himself how many semitones up he is, on a fret or by a sharp, is not turned.)
      let midi = pitch(key, degree, octave + (e.oct ?? 0) + low, e.semis === undefined ? under(e.at)?.turns : null) + (e.semis ?? 0);
      // (Under 30 Hz nobody hears a note, only the money it costs.)
      while (e.over && midi < 23) midi += 12;
      events.push({ ...common, midi });
    }
    if (events.length > MOST.events) throw new RangeError(`more than ${MOST.events} events`);
  };
  /** Who finds the chord under a beat, and its root. */
  const standing = (ground) => { const under = (at) => ground.events.find((c) => c.at <= at && at < c.at.plus(c.dur)); return { under, root: (at) => under(at)?.chord?.[0] ?? 1 }; };

  // Lines that run through sections (`through`): the beat each began at, and by player the sections one after another that name it.
  const origins = new Map(), runs = [], rides = [];
  const from = (line, start, len) => { if (!origins.has(line)) origins.set(line, start); const gone = start.minus(origins.get(line)); return line.loop(gone.plus(len)).skip(gone); };
  /** A run told: each note in the key, over the chord and at the heat it begins in, and what is held goes on whatever comes. */
  function told({ who, p, line, spans }) {
    const player = made.players[who], [first] = spans, last = spans.at(-1), { start } = first, len = last.start.plus(last.len).minus(start), end = player.rings ? len : len.minus(last.gap);
    const ground = join(spans.map((s) => s.ground)), over = first.over && ground, chord = standing(ground), rand = random(`${made.seed}/through/${first.i}/${who}`);
    const inside = spans.slice(1).map((s) => Number(s.start.minus(start))), span = (at) => spans[inside.findLastIndex((b) => b <= at + 1e-9) + 1];
    const lines = from(line, start, len).plain();
    for (const e of lines.events) able(`${first.where}: ${who}`, player, e);
    const asked = { can: player.can, over, beat: 60 / made.bpm / first.pace, who: tempers[who], rand, heat: (at) => span(at).heat, flat, still, kept: spans.some((s) => s.kept) };
    const all = grooved(performed(lines, asked), asked).events.filter((e) => { const s = span(e.at), of = Number(s.start.minus(start)); return e.at < end && (player.rings || e.at < of + s.len - s.gap); });
    const crosses = (b) => all.some((e) => e.at < b - 1e-9 && e.at.plus(e.dur) > b + 1e-9), beat = (at) => Math.round(straight(Number(start) + at));
    // Where somebody is held over a border the whole line is struck as in its hottest section, and its strip rides with the heat; a gap is a hole in it.
    const holes = !player.rings && spans.slice(0, -1).some((s) => s.gap > 0), rises = inside.some((b, i) => crosses(b) && spans[i].heat !== spans[i + 1].heat), hot = Math.max(...spans.map((s) => s.heat));
    const rests = Math.round(0.003 * rate), goes = (s) => (rises ? force(s.heat) / force(hot) : 1);
    if (rises || holes) {
      const points = [[beat(0), goes(first)]];
      inside.forEach((b, i) => {
        const [was, is] = [spans[i], spans[i + 1]], f = beat(b), hole = !player.rings && was.gap > 0;
        // (What is struck on a border is there at once; what is held into it takes a beat.)
        if (hole) { const shut = beat(b - was.gap); points.push([shut, goes(was)], [Math.min(f - 1, shut + rests), 0], [f, 0], [f + rests, goes(is)]); }
        else points.push([f, goes(was)], [crosses(b) && !all.some((e) => Math.abs(e.at - b) < 1e-9) ? beat(b + 1) : f + rests, goes(is)]);
      });
      rides.push({ p, points, ends: beat(Number(len)) });
    }
    /** The heats a note goes through, each at its frame. */
    const heats = (e) => { const out = []; inside.forEach((b, i) => { if (e.at < b && e.at.plus(e.dur) > b && spans[i].heat !== spans[i + 1].heat) out.push([beat(b), spans[i].heat], [beat(b + 1), spans[i + 1].heat]); }); return out.length ? { heats: out } : {}; };
    for (const e of all) {
      const { key, called, heat } = span(e.at), over = inside.some((b) => e.at < b && Math.min(e.at.plus(e.dur), end) > b);
      sound(e, { p, player, start, end, key, called, heat, hot: rises ? hot : heat, ...chord, rand, lines: { ...(over && { through: true }), ...(rises && heats(e)) } });
    }
  }

  for (const said of made.form({ rand: random(`${made.seed}/form`) })) {
    const { bars = 4, name = "", over = null, sweep = {}, gap = 0, pace = 1 } = said, heat = Math.round(100 * (said.heat ?? 0.7)) / 100;
    const key = readKey(said.key ?? made.key);
    const where = `section ${sections.length + 1}${name && ` (${name})`}`;
    if (!Number.isInteger(bars) || bars < 1) throw new RangeError(`${where}: ${bars} bars`);
    for (const who of Object.keys(said)) {
      if (!OWN.has(who) && !names.includes(who)) {
        throw new ReferenceError(`${where}: nobody is called "${who}" (there are ${names.join(", ")})`);
      }
    }
    const move = moved(where, said.move, made.players, made.desk);
    if (over && !(over instanceof Phrase)) throw new TypeError(`${where}: "over" wants chords`);
    const [paceFrom, paceTo] = [pace].flat().length === 2 ? pace : [pace, pace];
    if (!(paceFrom >= 0.25 && paceFrom <= 4 && paceTo >= 0.25 && paceTo <= 4)) throw new RangeError(`${where}: a pace goes from 0.25 to 4, not ${pace}`);
    const start = q(meter * bar);
    const len = q(meter * bars);
    map.push({ beat: meter * bar, beats: meter * bars, f: begins, from: paceFrom, to: paceTo });
    const ends = straight(meter * (bar + bars));
    const ground = over?.runs ? from(over, start, len) : (over ?? rest(4)).loop(len), { under, root } = standing(ground);

    // (Whoever plays over drums keeps to them.)
    const kept = names.some((who) => made.players[who].drums && said[who] instanceof Phrase && said[who].loop(len).plain().events.some((e) => e.hit || e.tape));
    names.forEach((who, p) => {
      on();
      const line = said[who];
      if (!line) return;
      if (!(line instanceof Phrase)) throw new TypeError(`${where}: ${who} is given ${typeof line}, not a phrase`);
      const player = made.players[who];
      if (line.runs) {
        if (!origins.has(line)) origins.set(line, start);
        const i = sections.length, span = { i, where, start, len, key, called: said.key ?? made.key, heat, over, ground, gap, pace: paceFrom, kept }, run = runs.findLast((x) => x.p === p);
        if (run?.line === line && run.spans.at(-1).i === i - 1) run.spans.push(span); else runs.push({ who, p, line, spans: [span] });
        return;
      }
      // (A gap is everyone silent before the section ends.)
      const end = player.rings ? len : len.minus(gap);
      const lines = line.loop(len).plain();
      for (const e of lines.events) able(`${where}: ${who}`, player, e);
      const asked = { can: player.can, over: over && ground, beat: 60 / made.bpm / paceFrom, who: tempers[who], rand: random(`${made.seed}/${sections.length}/${who}`), heat, flat, still, kept };
      for (const e of grooved(performed(lines, asked), asked).events) {
        if (e.at >= end) continue;
        sound(e, { p, player, start, end, key, called: said.key ?? made.key, heat, under, root, rand });
      }
    });
    sections.push({ name, bar, bars, heat, sweep, ...(move && { move }), f: Math.round(begins), n: Math.round(ends) - Math.round(begins) });
    begins = ends;
    bar += bars;
    if (bar > MOST.bars) throw new RangeError(`a song of more than ${MOST.bars} bars`);
    if (sections.length > MOST.sections) throw new RangeError(`more than ${MOST.sections} sections`);
  }
  if (!bar) throw new RangeError("the form yields no section");
  remembers(made.desk, made.bpm, Math.min(...map.flatMap((m) => [m.from, m.to])));
  for (const run of runs) told(run);
  events.sort((a, b) => a.f - b.f || a.p - b.p);
  const at = Array.from({ length: bar + 1 }, (_, b) => Math.round(b === bar ? begins : straight(meter * b)));
  const sounding = at[bar];
  return {
    title: made.title, kind: made.kind, bpm: made.bpm, key: made.key, rate, bars: bar, at, perBeat, meter,
    clock: map, desk: made.desk ?? null, sounding, frames: sounding + TAIL * rate, players: names, sections, events, ...(rides.length && { rides }),
  };
}

/** What a song's file exports, made a song: a function of chance, or a song. `rules`, by voice, stand in the place of those a genre would go by; what it went by is in its `book`. */
export function write(exported, seed, { rules = null } = {}) {
  const parents = typeof exported === "function" && parentsOf(seed);
  if (parents) return bred(exported, seed, parents.map((one) => write(exported, one)), rules);
  return told(exported, seed, notebook(rules));
}
/** The child of two songs of one genre: the first's body, with what both leave it. */
export function bred(exported, seed, [first, second], rules = null) {
  // (What a song has gone by is known once it has been told.)
  for (const song of [first, second]) for (const section of song.form()) void section;
  const all = inherited(first, second, random(`${seed}/heritage`));
  return told(exported, seed, notebook(rules, { parents: { ...all, told: lineage(all) }, grows: `${seed}/grows` }), { body: first.body, title: namedAfter(first, second) });
}
/** A genre's song from a seed, all that is thought of written in a book. `body` is the seed that its chance is of, if not its own. */
function told(exported, seed, book, { body = seed, ...other } = {}) {
  const made = typeof exported === "function" ? exported(random(body, book)) : exported;
  if (typeof made?.form !== "function") throw new TypeError("a song's file ends in `export default song({...}, function* () {...})`");
  if (typeof exported !== "function") return made;
  // (A form may draw from the chance its song was written with, and may take long to think of: it is told once, and remembered.)
  const sections = [];
  let telling = null;
  return Object.freeze({ ...made, ...other, seed, body, book, *form() {
    telling ??= made.form({ rand: random(`${body}/form`, book) })[Symbol.iterator]();
    for (let i = 0; ; i++) {
      if (i === sections.length) { const { done, value } = telling.next(); if (done) return; sections.push(value); }
      yield sections[i];
    }
  } });
}
