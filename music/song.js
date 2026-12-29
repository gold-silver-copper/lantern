// A song: who plays, and a generator that yields its sections. `perform` makes
// it a score, which is what an engine plays: every event at its frame.

import { ZERO, q } from "./time.js";
import { Phrase, rest } from "./phrase.js";
import { random } from "./random.js";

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

const OWN = new Set(["name", "bars", "heat", "over", "sweep", "gap", "key"]);

export function readKey(text) {
  const [tonic, mode = "minor"] = String(text).toLowerCase().split(/\s+/);
  if (!(tonic in TONICS) || !(mode in SCALES)) {
    throw new RangeError(`no key "${text}": a tonic (${Object.keys(TONICS).join(" ")}) and one of ${Object.keys(SCALES).join(", ")}`);
  }
  return { tonic: TONICS[tonic], scale: SCALES[mode] };
}

export function song(about, form) {
  const { title = "untitled", kind = "", bpm = 120, key = "a minor", swing = 0.5, seed = 0, players = {}, master = {} } = about;
  if (!(bpm >= 40 && bpm <= 320)) throw new RangeError(`${bpm} bpm: a song goes at 40 to 320`);
  if (!(swing >= 0.5 && swing <= 0.75)) throw new RangeError(`swing goes from 0.5 (none) to 0.75, not ${swing}`);
  readKey(key);
  if (Object.keys(players).length > MOST.players) throw new RangeError(`at most ${MOST.players} players`);
  for (const [name, p] of Object.entries(players)) {
    if (OWN.has(name)) throw new TypeError(`"${name}" is a section's own word: call that player something else`);
    if (typeof p?.make !== "function") throw new TypeError(`"${name}" is no player`);
  }
  if (typeof form !== "function") throw new TypeError("a song needs a form: function* () { yield { bars, ... } }");
  return Object.freeze({ title, kind, bpm, key, swing, seed, players, master, form });
}

/** A degree of a key as a MIDI number. */
export function pitch({ tonic, scale }, degree, octave) {
  const d = degree - 1;
  const step = ((d % 7) + 7) % 7;
  return 12 * (octave + 1 + Math.floor(d / 7)) + tonic + scale[step];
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

export function perform(made, rate = 48000) {
  const perBeat = (60 / made.bpm) * rate;
  const rand = random(`${made.seed}/hands`);
  const names = Object.keys(made.players);
  const events = [];
  const sections = [];
  const before = {};
  let bar = 0;

  // A swung sixteenth: the second of each pair comes late.
  const frame = (at) => {
    const pair = Math.floor(at * 2 + 1e-9) / 2;
    const in_ = (at - pair) * 2;
    const s = made.swing;
    const bent = in_ < 0.5 ? in_ * 2 * s : s + (in_ - 0.5) * 2 * (1 - s);
    return Math.round((pair + bent / 2) * perBeat);
  };

  for (const said of made.form({ rand: random(`${made.seed}/form`) })) {
    const { bars = 4, heat = 0.7, name = "", over = null, sweep = {}, gap = 0 } = said;
    const key = readKey(said.key ?? made.key);
    const where = `section ${sections.length + 1}${name && ` (${name})`}`;
    if (!Number.isInteger(bars) || bars < 1) throw new RangeError(`${where}: ${bars} bars`);
    for (const who of Object.keys(said)) {
      if (!OWN.has(who) && !names.includes(who)) {
        throw new ReferenceError(`${where}: nobody is called "${who}" (there are ${names.join(", ")})`);
      }
    }
    if (over && !(over instanceof Phrase)) throw new TypeError(`${where}: "over" wants chords`);
    const start = q(4 * bar);
    const len = q(4 * bars);
    const ground = (over ?? rest(4)).loop(len);
    const root = (at) => ground.events.find((c) => c.at <= at && at < c.at.plus(c.dur))?.chord?.[0] ?? 1;

    names.forEach((who, p) => {
      const line = said[who];
      if (!line) return;
      if (!(line instanceof Phrase)) throw new TypeError(`${where}: ${who} is given ${typeof line}, not a phrase`);
      const player = made.players[who];
      const octave = player.octave ?? 4;
      // (A gap is everyone silent before the section ends.)
      const end = player.rings ? len : len.minus(gap);
      for (const e of line.loop(len).events) {
        if (e.at >= end) continue;
        const at = start.plus(e.at);
        const loose = player.loose ? Math.round(rand.between(0, player.loose) * rate) : 0;
        const f = frame(Number(at)) + loose;
        const to = Math.min(Number(e.at.plus(e.dur)), Number(end));
        const n = Math.max(1, frame(Number(start) + to) + loose - f);
        const common = { f, n, p, vel: Math.min(1, e.vel * (0.46 + 0.54 * heat)), heat, src: e.src };
        for (const k of ["hard", "slide", "bend", "wob", "rate", "rev", "tone", "mute", "crush", "slow", "grain"]) if (e[k] !== undefined) common[k] = e[k];
        if (e.hit) events.push({ ...common, hit: e.hit });
        else if (e.tape) events.push({ ...common, tape: e.tape, from: e.from, rate: e.rate });
        else if (e.chord) {
          const oct = octave + (e.oct ?? 0);
          const raw = e.chord.map((d) => pitch(key, d, oct));
          const v = voiced(raw, before[who], 12 * (oct + 1) + 6);
          before[who] = v;
          for (const midi of v) events.push({ ...common, midi });
        } else {
          const degree = e.over ? e.degree + root(e.at) - 1 : e.degree;
          // (A bass over a chord stays in its own octave.)
          const low = e.over && root(e.at) > 5 ? -1 : 0;
          let midi = pitch(key, degree, octave + (e.oct ?? 0) + low) + (e.semis ?? 0);
          // (Under 30 Hz nobody hears a note, only the money it costs.)
          while (e.over && midi < 23) midi += 12;
          events.push({ ...common, midi });
        }
        if (events.length > MOST.events) throw new RangeError(`more than ${MOST.events} events`);
      }
    });
    sections.push({ name, bar, bars, heat, sweep, f: Math.round(4 * bar * perBeat), n: Math.round(4 * bars * perBeat) });
    bar += bars;
    if (bar > MOST.bars) throw new RangeError(`a song of more than ${MOST.bars} bars`);
    if (sections.length > MOST.sections) throw new RangeError(`more than ${MOST.sections} sections`);
  }
  if (!bar) throw new RangeError("the form yields no section");
  events.sort((a, b) => a.f - b.f || a.p - b.p);
  const sounding = Math.round(4 * bar * perBeat);
  return {
    title: made.title, kind: made.kind, bpm: made.bpm, key: made.key, rate, bars: bar, perBar: 4 * perBeat,
    sounding, frames: sounding + TAIL * rate, players: names, sections, events,
  };
}

/** What a song's file exports, made a song: a function of chance, or a song. */
export function write(exported, seed) {
  const made = typeof exported === "function" ? exported(random(seed)) : exported;
  if (typeof made?.form !== "function") throw new TypeError("a song's file ends in `export default song({...}, function* () {...})`");
  return typeof exported === "function" ? Object.freeze({ ...made, seed }) : made;
}
