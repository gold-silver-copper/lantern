// Trap. Three notes one hums an hour later, and what becomes of them. They, the
// 808, the hats, a knock and the chords are programs that rewrite each other from
// scene to scene (music/trap.js). In the middle the beat switches: the programs
// stay, and what they are about is another thing. Then all comes home: half of it is
// as it was and half as it came to be, and once the two sides are heard together.
// First one hears the three notes alone; at bar 5 the whole beat is there, and it is
// never gone for more than eight bars. Over all of it somebody holds one note for
// five bars or for thirteen, and does not care where a scene ends.
import { best, chords, echo, hits, join, kicked, made, notes, random, readKey, rest, room, song, stack, tape, through } from "../music/index.js";
import { ROLL, back, closing, into, leave, staged, swell, under808 } from "../music/club.js";
import { chordAt, onto } from "../music/phrase.js";
import { pitch } from "../music/song.js";
import { JUDGES, TRAP, band, beaten, deep, faced, handed, hummed, onTheOne, quoting, rubs, standing, struck, sustained, together } from "../music/trap.js";
import { saysFirst } from "../music/words.js";
import { growing, ownSeed } from "../music/rules.js";
import { caught, gone, merged } from "../music/space.js";
import { mod, q } from "../music/time.js";
import { KNOBS, asked } from "../players/dsp.js";
import { turning } from "../music/play.js";
import { bell, clean, drums, epiano, flute, guitar, harp, haze, lead, monks, musicbox, piano, pluck, shout, strings, sub808, supersaw, sweeps, talkbox, tonewheels, vibraphone, voice } from "../players/index.js";

/** How a song may go: a word that is written here is what it may be, any other is a scene; a number is its bars. */
const FORM = {
  song: ["opens says rises breaks switch returns gone"],
  opens: ["door hook", "cold hook", "cold verse hook", "door4 hook", "door verse hook"],
  says: ["verse hook", "hook4 verse", "verse all", "verse4 all verse4", "hook verse4"],
  rises: ["climb rush all", "rush climb all", "rush all", "climb false rush all"],
  breaks: ["alone", "float", "alone4", "float4", "alone4 climb"],
  switch: ["stop other other", "stop other4 other", "other other", "stop other other4"],
  returns: ["both all", "all both", "climb both all", "float4 both all"],
};
/** Scenes that are no eight bars. */
const BARS = { cold: 4, climb: 4, false: 4, stop: 1, gone: 4 };
/** How long a scene is in the end, by what it was thought of as: what is loud goes on for longer, what is quiet is over sooner, and few are twice as long as another. */
const LASTS = {
  hook8: [8, 9, 10, 12], hook4: [5, 6], all8: [7, 9, 10, 12], all4: [5, 6], other8: [7, 9, 10], other4: [5, 6], both8: [9, 10, 12],
  verse8: [6, 7, 8], verse4: [3, 4], float8: [6, 7, 8], float4: [3, 4], alone8: [6, 7, 8], alone4: [3, 4], climb4: [3, 4],
};
/** How far all goes in a scene. It is slow, it rushes, it holds its breath. */
const MUCH = { hook: 0.12, verse: 0.16, all: 0.2, climb: 0.1, rush: [0.2, 0.24, 0.28, 0.32], float: 0.16, alone: 0.16, other: 0.22, both: 0.2 };

/**
 * `hum`: what its three notes may be like. `much` and `air`: how many notes a beat has and how
 * much is silence; `ticks` and `counts`: strokes of the hats a beat, and how many of the eighths
 * are always there. `leans`: which rules are its own. `box`: how many of its songs have a talkbox, and
 * how it is torn. `other`: at what pace the other side goes. `borrows`: whether what leads up ends on a chord
 * from outside the key.
 */
const KINDS = {
  // Cold: a bell, a flat second, much air.
  atlanta: {
    borrows: true, bpm: [134, 146], keys: ["phrygian", "harmonic", "minor"], swing: [0.5, 0.53, 0.56], drive: 2.2, ring: [0.9, 1.7], words: ["yeah", "ay", "what"],
    middle: 5, much: 0.8, air: 0.35, ticks: 2.6, counts: 0.7, knock: "rim", shape: [0, 2, 4],
    hum: { longs: [1 / 2, 3 / 4, 1, 3 / 2], strokes: [3, 4, 4], off: 1 }, ways: ["1 1 6 5", "1 2 1 7", "1 4 6 5", "6 6 1 1"], low: { busy: 0.4, slide: 0.12, leaves: 0.7 },
    leans: { rolls: 1.8, "holds its breath before the clap": 1.8, "leaves a word out": 1.5 },
  },
  // Bright and torn: a chant over a wall, everything in the red.
  rage: {
    bpm: [150, 160], keys: ["minor", "major", "lydian"], swing: [0.5], drive: 4.6, ring: [0.8, 1.2], grit: 1.7, words: ["what", "go", "yeah"], other: 0.75, box: { chance: 0.4, grit: [-0.3, 0, 0.4, 1] },
    middle: 5, much: 1.25, air: 0.12, ticks: 4, counts: 0.8, knock: "perc", shape: [0, 2, 4],
    hum: { longs: [1 / 2, 1 / 2, 3 / 4, 1], strokes: [4, 5, 5], off: 2 }, ways: ["6 7 1 1", "1 6 3 7", "4 5 6 1", "1 1 6 7", "6 1 7 1"], low: { busy: 0.75, slide: 0.05, leaves: 0.2 },
    form: { says: ["verse4 all", "all verse4", "verse4 hook"], rises: ["climb rush all", "climb rush climb all", "climb false rush all"], breaks: ["float4 climb", "alone4 climb", "alone4"] },
    leans: { "says it from elsewhere": 2, leaps: 2, runs: 1.8 },
  },
  // The 808 is the singer: it slides, the hats go in threes, the second clap is late.
  drill: {
    borrows: true, bpm: [140, 145], keys: ["minor", "harmonic", "phrygian"], swing: [0.5], drive: 2.6, ring: [1.3, 2], words: ["ay", "uh", "bow"], limp: true,
    middle: 5, much: 0.7, air: 0.35, ticks: 2, counts: 0.3, knock: "perc", shape: [0, 2, 4],
    hum: { longs: [1 / 2, 1, 1, 3 / 2], strokes: [3, 3, 4], off: 1 }, ways: ["1 1 6 5", "1 6 4 5", "1 5 6 4", "6 5 1 1", "1 2 1 5"], low: { busy: 0.6, slide: 0.45, leaves: 0.2 },
    form: { says: ["verse hook", "verse verse4 all", "alone4 verse hook"], rises: ["rush all", "climb rush all", "rush verse4 all"], breaks: ["alone", "float4", "alone4"] },
    leans: { slides: 2.5, "sings the tune": 2.2, "goes in threes": 2.2, falls: 1.5 },
  },
  // A cowbell off a worn cassette, and the cassette.
  phonk: {
    bpm: [126, 136], keys: ["minor", "phrygian"], swing: [0.56, 0.6], drive: 6, ring: [0.8, 1.2], grit: 1.7, words: ["hey", "yo"], tape: true, other: 1.12,
    middle: 4, much: 1.35, air: 0.08, ticks: 2.6, counts: 0.7, knock: "rim", shape: [0, 2, 4],
    hum: { longs: [1 / 2, 1 / 2, 3 / 4, 1], strokes: [4, 5, 5], off: 2 }, ways: ["1 1 6 7", "1 1 4 5", "1 2 1 1", "1 1 1 1"], low: { busy: 0.6, slide: 0.1, leaves: 0.3 },
    form: { says: ["verse hook", "verse all", "hook verse4"], rises: ["rush all", "all rush", "rush all4"], breaks: ["float", "float4", "alone4"], returns: ["both all", "all both", "float4 both all"] },
    leans: { "changes its end": 2.4, "changes places": 1.6, leaps: 1.5 },
  },
  // A lullaby in a big room; the 808 is held, and takes its time to fall.
  plugg: {
    borrows: true, bpm: [128, 140], keys: ["minor", "dorian", "major"], swing: [0.54, 0.57], drive: 1.7, ring: [1.8, 2.6], other: 0.84, box: { chance: 1 / 3, grit: [-0.6, -0.3] },
    middle: 5, much: 0.65, air: 0.4, ticks: 2, counts: 0.7, knock: "snap", shape: [0, 2, 4, 6],
    hum: { longs: [1 / 2, 3 / 4, 1, 1], strokes: [3, 3, 4], off: 1 }, ways: ["6 5 1 1", "4 5 1 6", "1 4 6 5", "6 7 1 3", "4 3 6 1"], low: { busy: 0.15, slide: 0.25, leaves: 0.4 },
    form: { says: ["verse hook", "float4 verse hook", "hook verse"], rises: ["rush all", "rush float4 all"], breaks: ["float", "float4", "alone"], returns: ["both all", "all both", "float4 both all"] },
    leans: { "is dressed": 1.8, "runs up to it": 1.5, "holds its breath": 1.6, falls: 1.8 },
  },
};
// ---- Who a song is ----
/** The chords of a song, played: struck in a rhythm, for so many beats each; a riff of roots and fifths; broken; or one line that goes with them. */
const stabs = (rhythm, long) => (way) => way.struck(rhythm).map((e) => ({ ...e, dur: q(long) }));
const parallel = (rhythm, long) => (way, scale) => {
  // (In the last beat of its fourth bar it turns, a third down. It stays low: what is over the fourth step is an octave down.)
  const line = stabs(rhythm, long)(way).roots().map((e) => (e.at % 16 >= 15 ? { ...e, degree: mod(e.degree - 3, 7) + 1 } : e)), low = standing(line, scale).map((e) => (e.degree > 4 ? { ...e, degree: e.degree - 7 } : e));
  return stack(low, low.up(4));
};
const broken = (step, order) => (way) => way.arp(step, order);
const line = (up) => (way) => way.roots().up(up);
/** The same notes in the same order, but from the first that is of the chord on `root`; as they are if none is. */
const from = (bar, root) => { const d = bar.events.map((e) => e.degree), i = d.findIndex((x) => [0, 2, 4].includes(mod(x - root, 7))); return i > 0 ? bar.map((e, k) => ({ ...e, degree: d[(k + i) % d.length] })) : bar; };
/** Its beginning again, out of place. */
const again = (bar) => join(rest(3 / 2), bar.take(2).filter((e) => e.dur >= 1 / 2), rest(1 / 2));
/** How a hook is made of its bar: that one alone; over two bars, twice as slow; it asks, and says its beginning again out of place; or four, the last of them one long word. */
const SAYS = {
  one: (bar) => bar.loop(16),
  long: (bar) => bar.fast(1 / 2).loop(16),
  asks: (bar, roots) => join([1, 3].map((b) => [bar, again(from(bar, roots.events[b].degree))])),
  four: (bar) => join(bar, again(bar), bar, rest(4).and([{ ...bar.events.at(-1), at: q(0), dur: q(3) }])),
};
/**
 * Whole characters, each one thing that works: `low` the 808, its kick wherever it is hard; `back` the backbeat and
 * what stands beside it; `hats`; the `kit`; how the chords are `played` (held, if it does not say); how the hook `says`
 * its three notes, and how many beats after the one it `starts`; and who has the hook and the bed. `space`: the `room` they are in (seconds, size, how
 * dark, how loud the bed is in it), a `dub` echo (beats, how much again, how dark), and whose word goes into that before all of them come.
 */
const CHARACTERS = {
  atlanta: [
    // Two are slow. Of the second every line of the beat is drawn for the song, and so are its sounds.
    { name: "after hours", slow: true, kit: "wide", says: "long", played: broken(1 / 2, [0, 2, 1, 2]),
      space: { room: [3.4, 1.5, 0.6, -9], dub: [3 / 2, 0.5, 0.6], up: "hook" },
      low: "^1:5/2! ^1:3/2! | ^1:3/2! ^8:1/2 ^5:2",
      back: hits({ snare: "--------X-------", rim: "---------------- ------x---x-----" }), hats: hits({ hat: "x---x---x---x-x- x---x---x---x-3-" }),
      hook: piano({ level: -3, octave: 5 }), bed: clean({ level: -8, octave: 3 }) },
    { name: "half asleep", slow: true, kit: "machine", says: "one",
      space: { room: [6, 2, 0.65, -9], dub: [1, 0.55, 0.65], up: "hook" },
      hook: [bell("dark", { level: -2, echo: -12 }), epiano({ level: -2 }), clean({ level: -3 }), flute({ level: -4, octave: 4, echo: -12 }), harp({ level: -3, octave: 4, echo: -14 }), piano({ level: -3 })],
      bed: [voice("oh", { choir: true, octave: 3, level: -13 }), haze("dark", { level: -12 }), haze("air", { level: -12 })] },
    { name: "cold bells", kit: "machine", says: "one", played: stabs("----x-----------", 3),
      space: { room: [4.6, 1.9, 0.2, -10], dub: [3 / 4, 0.5, 0.3], up: "hook" },
      low: "^1:7/4! ^1:3/4! ^1:3/2 | ^1:5/2! ^5:1/2! ^8:1",
      back: hits({ clap: "--------X-------", rim: "---x--x----x--x- ---x--x---x--x--" }), hats: hits({ hat: "x---x-x-x---x-x- x---x-3-x---x-6-" }),
      hook: bell("dark", { level: -2, octave: 4, echo: -12 }), bed: epiano({ level: -8, octave: 3, room: -10 }) },
    { name: "back stairs", kit: "tight", says: "four", played: broken(1 / 2, [0, 2, 1, 2]),
      space: { room: [1.3, 0.9, 0.3, -9], dub: [1 / 2, 0.5, 0.4], up: "other" },
      low: "^1:3/4! ^1:7/4! ^3:1/2 ^5:1 | ^1:3/2! ^1:1! ^8:1/2 ^5:1",
      back: hits({ clap: "--------X-------", snare: "--------X------- --------X-----o-" }), hats: hits({ hat: "x-xxx-x-x-xxx-x- x-xxx-x-x-x-x-33" }),
      hook: flute({ level: -4, octave: 5, echo: -14 }), bed: piano({ level: -8, octave: 3 }) },
    { name: "the vault", kit: "wide", says: "asks", starts: 1 / 2, played: parallel("x-----x---x-----", 1),
      space: { room: [5.4, 2.3, 0.45, -11], dub: [2 / 3, 0.55, 0.5], up: "word" },
      low: "^1:3! ^1:1! | ^1:1/2! ^1:5/2! ^8:1",
      back: hits({ clap: "--------X-------", perc: "x-----x--------- ------------x-x-" }), hats: hits({ hat: "x-xx-xx-xx-x x-xx-xxxxxxx" }, 1 / 3),
      hook: clean({ level: -2, octave: 4 }), bed: strings("cello", { level: -11, octave: 3 }) },
  ],
  rage: [
    { name: "the wall", kit: "machine", says: "one",
      space: { room: [0.8, 0.5, 0.15, -9], dub: [1 / 2, 0.55, 0.2], up: "word" },
      low: "^1:1! ^1:1/2! ^1:3/2! ^8:1 | ^1:1! ^1:1/2! ^1:3/2! ^5:1/2 ^8:1/2",
      back: hits({ clap: "--------X-------", snare: "--------X-------" }), hats: hits({ hat: "xoxoxoxoxoxoxoxo xoxoxoxoxoxo3-3-" }),
      hook: supersaw({ level: -6, open: 8000, detune: 0.42 }), bed: haze("strings", { level: -12, attack: 0.05 }) },
    { name: "double time", kit: "tight", says: "long", played: broken(1 / 4, [0, 1, 2, 1]),
      space: { room: [0.4, 0.25, 0.2, -4], dub: [1 / 4, 0.65, 0.3], up: "bed" },
      low: "^1:3/2! ^1:5/2! | ^1:3/2! ^1:1! ^8:3/2",
      back: hits({ clap: "----X-------X---" }), hats: hits({ hat: "xx-xxx-xxx-xxx-x", open: "--x---x---x---x-" }),
      hook: lead({ level: -5, octave: 4, shape: "square", drive: 1.6, open: 5200, echo: -18 }), bed: pluck({ level: -9, octave: 3 }) },
    { name: "strobe", kit: "wide", says: "one", starts: -1, played: stabs("x--x--x---x--x--", 1 / 2),
      space: { room: [2.2, 1.2, 0.05, -11], dub: [3 / 8, 0.6, 0.15], up: "hook" },
      low: "^1:3/4! ^1:3/4! ^1:5/2! | ^1:3/4! ^1:3/4! ^1:3/2! ^8:1",
      back: hits({ snare: "--------X-------", perc: "---x------x-----" }), hats: hits({ hat: "x-x-x-x-x-x-x-44 x-x-x-xxx-x-x-x-" }),
      hook: bell("glass", { level: -3, octave: 5, echo: -14 }), bed: supersaw({ level: -12, octave: 3, open: 4500, detune: 0.5 }) },
  ],
  drill: [
    { name: "corner", kit: "machine", says: "one",
      space: { room: [1.1, 0.7, 0.5, -9], dub: [3 / 4, 0.5, 0.5], up: "word" },
      low: "^1:3/2! ^1:3/2!~ ^3:1 | ^1:5/2! ^8:1/2~ ^5:1",
      back: hits({ clap: "--------X------- ------------X---", rim: "---x--x--------- ---x--x---x-----" }), hats: hits({ hat: "x--x--x-x--x--x- x--x--x-x--x-33-" }),
      hook: pluck({ level: -4, octave: 4, bright: 0.5 }), bed: haze("dark", { level: -12 }) },
    { name: "church hall", kit: "tight", says: "long", starts: -1, played: stabs("x-----x-----x---", 1),
      space: { room: [7, 2.4, 0.35, -9], dub: [1, 0.45, 0.5], up: "hook" },
      low: "^1:3/4! ^1:7/4!~ ^5:3/2 | ^1:5/2! ^1:1/2!~ ^8:1",
      back: hits({ snare: "--------X------- -----------X----", perc: "----------x---x- x-----x---------" }), hats: hits({ hat: "x-xx--x-xx--x-x- x-xx--x-xx--3-x-" }),
      hook: voice("oo", { level: -5, echo: -12 }), bed: piano({ level: -9, octave: 3 }) },
    { name: "night bus", kit: "wide", says: "four", played: broken(1 / 2, [0, 1, 2, 3, 2, 1]),
      space: { room: [1.7, 0.8, 0.7, -9], dub: [2 / 3, 0.55, 0.7], up: "other" },
      low: "^1:7/4!~ ^5:9/4 | ^1:3/2! ^1:3/2!~ ^3:1 | ^1:7/4!~ ^8:9/4 | ^1:3/2! ^5:3/2 ^1:1!",
      back: hits({ clap: "--------X------- ----------X-----" }), hats: hits({ hat: "xxx---xxx--- xxx---xxxxxx" }, 1 / 3),
      hook: strings("violin", { level: -5, octave: 4 }), bed: harp({ level: -7, octave: 3 }) },
  ],
  phonk: [
    { name: "cassette", kit: "dusty", says: "one",
      space: { room: [1.9, 0.7, 0.8, -9], dub: [3 / 4, 0.55, 0.8], up: "word" },
      low: "^1:3/2! ^1:1! ^3:1/2 ^1:1! | ^1:3/2! ^1:3/2! ^5:1",
      back: hits({ clap: "--------X-------" }), hats: hits({ hat: "x-o-x-o-x-o-x-o-" }),
      hook: bell("cow", { level: -4, octave: 4, echo: -22, wide: 0.15 }), bed: voice("ah", { choir: true, octave: 3, level: -14 }) },
    { name: "back seat", kit: "tight", says: "asks", played: parallel("x--x--x---x----- x--x--x---x----- x--x--x---x----- x--x--x---x-x-x-", 1 / 2),
      space: { room: [0.55, 0.3, 0.55, -5], dub: [1 / 2, 0.6, 0.6], up: "hook" },
      low: "^1:3/2! ^1:3/2! ^5:1/2 ^1:1/2! | ^1:3/2! ^1:2! ^5:1/2",
      back: hits({ snare: "----X-------X---", rim: "---------------- -------x-x------" }), hats: hits({ hat: "xoxxxoxoxoxxxoxo" }),
      hook: bell("cow", { level: -4, octave: 4, echo: -22, wide: 0.15 }), bed: tonewheels({ level: -13, octave: 3 }) },
    { name: "sideways", kit: "wide", says: "long", played: line(0),
      space: { room: [3, 1.7, 0.55, -10], dub: [1, 0.55, 0.6], up: "hook" },
      low: "^1:1! ^1:1! ^1:1! ^3:1! | ^1:1! ^1:1! ^5:1! ^1:1/2! ^1:1/2",
      back: hits({ clap: "----X-------X---" }), hats: hits({ hat: "x---x---x---x---", open: "--x---x---x---x-" }),
      hook: bell("cow", { level: -6, octave: 5, echo: -18, wide: 0.3 }), bed: monks({ octave: 2, level: -11 }) },
  ],
  plugg: [
    { name: "music box", kit: "machine", says: "one",
      space: { room: [5, 1.6, 0.25, -8], dub: [3 / 2, 0.5, 0.3], up: "other" },
      low: "^1:5/2! ^1:3/2! | ^1:4!",
      back: hits({ snap: "--------X-------" }), hats: hits({ hat: "x-x-x-x-x-x-x-3-" }),
      hook: bell("glass", { level: -4, octave: 5, echo: -12 }), bed: epiano({ level: -10, octave: 3, room: -8 }) },
    { name: "late lunch", kit: "tight", says: "asks", starts: 1 / 2, played: stabs("x--x--x---------", 3 / 4),
      space: { room: [0.9, 0.55, 0.4, -5], dub: [3 / 4, 0.5, 0.45], up: "hook" },
      low: "^1:3/4! ^1:7/4! ^5:3/2 | ^1:5/2! ^8:3/2",
      back: hits({ clap: "--------X-------", perc: "------x----x---- ---x------x-----" }), hats: hits({ hat: "x-x-xx--x-x-xx-3" }),
      hook: vibraphone({ level: -2, echo: -14 }), bed: epiano({ level: -8, octave: 3, room: -10 }) },
    { name: "rain", kit: "dusty", says: "long", played: broken(1 / 2, [0, 1, 2, 3, 2, 1]),
      space: { room: [4, 1.3, 0.5, -9], dub: [1, 0.6, 0.5], up: "bed" },
      low: "^1:7/2! ^1:1/2! | ^1:3! ^5:1",
      back: hits({ rim: "--------X-------", snare: "---------------- --------------o-" }), hats: hits({ hat: "x---x-x-x---x-x-" }),
      hook: clean({ level: -2, octave: 4 }), bed: harp({ level: -8, octave: 3 }) },
  ],
};
/** How loud each is in the echo that catches him (dB). */
const CAUGHT = { hook: -5, other: -2, word: -2, bed: -3 };
/** Who answers. */
const OTHERS = [voice("oo", { level: -9, echo: -10 }), musicbox({ level: -8, octave: 5, echo: -10 }), pluck({ level: -8, octave: 4, echo: -12 }), clean({ level: -9, echo: -10 }), vibraphone({ level: -8, echo: -12 })];
/** Who holds a note over all of it: of his kind the first who is not there already. */
const HOLDS = {
  atlanta: [strings("cello", { players: 4, level: -13, octave: 3 }), voice("oo", { choir: true, octave: 4, level: -15 })],
  rage: [haze("air", { level: -14, octave: 4 }), voice("ah", { choir: true, octave: 4, level: -15 })],
  drill: [voice("oh", { choir: true, octave: 3, level: -14 }), strings("cello", { players: 4, level: -13, octave: 3 })],
  phonk: [monks({ level: -13, octave: 2 }), haze("dark", { level: -14, octave: 3 })],
  plugg: [haze("glass", { level: -15, octave: 4 }), strings("cello", { players: 4, level: -14, octave: 3 })],
};
/** Of so many bars somebody who answers has the first few, whatever scene it is. */
const TURNS = [[5, 3], [7, 4], [6, 3], [5, 2], [7, 3]];
/** What an 808 goes through while it is there: how far it is open, and how hard it is driven. */
const GOES = [{ open: [-0.35, 0.3], grit: [-0.5, 0.6] }, { open: [0.2, -0.35, 0.3], grit: [0.4, -0.5, 0.6] }, { open: [-0.2, 0.2, -0.3, 0.35], grit: [-0.3, 0.3, -0.4, 0.7] }];
/** Somewhere else for the other half of a song. */
const AWAY = { "c#": "e", d: "c", e: "c#", f: "d", "f#": "d#", g: "e" };

/** A word of a grammar said out: scenes with their bars. */
const said = (rand, grammar, word) => (grammar[word] ? rand.pick(grammar[word]).split(" ").flatMap((x) => said(rand, grammar, x)) : [/\d$/.test(word) ? word : `${word}${BARS[word] ?? 8}`]);
const sceneOf = (x) => /^\D+/.exec(x)[0];
const seconds = (order, bpm, other = 1) => order.reduce((s, x) => s + (Number(/\d+$/.exec(x)[0]) * 240) / bpm / (sceneOf(x) === "other" ? other : 1), 0);

/** What is drawn of a song before all else: its kind, mode and pace, and the characters it `may` be. (What is slow has a beat of its own.) */
function begun(rand) {
  // (Nothing is made of these two: but every song there is was written after them, and would be another without.)
  rand(); rand();
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind], mode = rand.pick(k.keys);
  const bpm = Math.round(rand.int(...k.bpm) * (kind !== "rage" && kind !== "plugg" && rand.chance(0.3) ? 0.88 : 1));
  const all = CHARACTERS[kind], slow = all.filter((x) => x.slow && bpm < 130);
  return { kind, k, mode, bpm, may: slow.length ? slow : all.filter((x) => !x.slow) };
}
/** Who a song is: by its number, after the last of its kind the next in the table (they are counted anew every sixty); by chance, if it has none. */
function whose(rand, may) {
  const [, genre, n] = /^(.*\/)(\d+)\/life$/.exec(rand.seed) ?? [];
  if (!n) return rand.fork("character").pick(may);
  const since = (n - 1) % 60, before = Array.from({ length: since }, (_, i) => begun(random(`${genre}${n - since + i}/life`))).filter((x) => x.may[0] === may[0]);
  return may[before.length % may.length];
}

/** What a song is before anybody plays it: its kind and form, its three notes, and for each scene how all had become by then (a rush is four such ages). */
export function life(rand) {
  const { kind, k, mode, bpm, may } = begun(rand), c = whose(rand, may), { scale } = readKey(`c ${mode}`);
  const orders = Array.from({ length: 30 }, () => said(rand, { ...FORM, ...k.form }, "song"));
  const order = orders.find((x) => seconds(x, bpm, k.other) < 205) ?? orders.reduce((a, b) => (seconds(b, bpm, k.other) < seconds(a, bpm, k.other) ? b : a));

  const drawn = notes(rand.pick(k.ways).split(" ").map((r) => `${r}:4`).join(" | ")), roots = c.low ? standing(drawn, scale) : drawn;
  const bar = hummed(rand, drawn, scale, { ...k.hum, middle: k.middle }), hum = bar.loop(16);
  const under = () => under808(rand, bar, { ...k.low, slide: 0, answers: k.low.leaves > 0.25, leaps: ["^8", "^5", "^3", "^0"], ends: [""] });
  const begins = (who, draw) => ownSeed(rand, [who], draw);
  const tune = SAYS[c.says](bar, roots), bass = begins("low", () => notes(c.low ?? `${under()} | ${under()}`).loop(16)), tick = begins("hats", () => (c.hats ?? hits({ hat: rand.pick("x-x-x-x-", "x-x-x-xo") })).loop(16));
  const env = { hum: tune, roots, bass, tick, knock: begins("talk", () => beaten(tune, k.knock)) }, written = begins("back", () => c.back ?? null), kit = begins("kit", () => c.kit);
  // (It is judged as what it is.)
  const as = written ? { ...k, much: Math.min(k.much, tune.events.length / 16), ticks: tick.events.length / 16, counts: Math.min(k.counts, tick.events.filter((e) => e.at % (1 / 2) === 0).length / 32) } : k;
  // How it asks and how it comes home: whatever suits it where it sounds. A written character closes on the nearest note of the chord that its last word is mostly over;
  // that may begin in the third bar, if the words are long, and then the question ends in the first.
  const word = tune.events.at(-1), ends = Math.floor(word.at / 4) + 1, last = roots.events[Math.min(3, Math.floor((word.at + word.dur / 2 + (c.starts ?? 0)) / 4))].degree;
  const homes = c.low ? [mod(onto(word.degree, [last, last + 2, last + 4]) - 1, 7) + 1] : [1, 5], starts = (x) => (c.starts ? ["starts", x, c.starts] : x);
  const asks = [2, 4, 5, 7].flatMap((x) => homes.map((home) => starts(["ends", ["ends", "hum", ends === 4 ? 24 : 13, x], ends, home]))), sour = rubs(roots, scale);
  const term = best(asks.length, (i) => asks[i], (x) => JUDGES.tune(made(x, { env, moves: TRAP }), { hum, sour, kind: as }) + rand());
  const five = band(growing(rand), {
    env, about: { hum, scale, kind: as }, leans: k.leans,
    voices: {
      way: { leaf: "roots", term: "roots", turns: [["swap", "roots"], ["goes", "roots", 1, -2], ["goes", "roots", 3, 2]] },
      tune: { leaf: "hum", term, turns: [["turn", "hum"], ["back", "hum"], ["sung", "hum", "low"], ["sung", ["turn", "hum"], "low"]] },
      low: { leaf: "bass", term: "bass", turns: [["sung", "bass", "tune"], ["swap", "bass"], ["quotes", "bass", "tune", 24]] },
      hats: { leaf: "tick", term: "tick", turns: [["sung", "tick", "tune"], ["hush", "tick", 1, 1], ["threes", "tick", 13]] },
      talk: { leaf: "knock", term: ["late", "knock", 2], turns: [["sung", "knock", "low"], ["late", "knock", 1]] },
    },
  });
  let away = false, back = false;
  const ages = order.map(sceneOf).map((name, i) => {
    // (It is said twice before anything is done to it.)
    if (i < 2) return [five.now()];
    if (name === "other" && !away) { five.turn(); away = true; return [five.now()]; }
    if (name !== "other" && away && !back) { five.home(); back = true; return [five.now()]; }
    if (!MUCH[name]) return [five.now()];
    return [MUCH[name]].flat().map((much) => {
      // (Once home it does not run away again.)
      five.grow(back ? much / 2 : much, [...(/all|float|other|both/.test(name) && rand.chance(0.6) ? ["way"] : []), "tune", "low", "hats", ...(name !== "rush" && rand.chance(0.7) ? ["talk"] : [])]);
      return five.now();
    });
  });
  return { kind, k, c, kit, back: written, mode, scale, bpm, order, hum, ages, habits: five.habits };
}

/** A life as it is told, `{ name, bars, ages }`: the three notes, at once the whole beat, and only then a verse; what stands between two whole ones is eight bars at most. */
function told({ order, ages }, rand) {
  const all = order.map((x) => ({ name: sceneOf(x), bars: Number(/\d+$/.exec(x)[0]) }));
  all[0] = { name: "first", bars: 4 };
  if (all[1].name === "verse") [all[1], all[2]] = [all[2], all[1]];
  return all.map((x, i) => ({ ...x, ages: ages[i] }))
    .filter(({ name }, i) => name !== "false" && !(name === "stop" && all[i - 1].name === "climb"))
    .map((x, i, left) => (left[i + 1]?.name === "stop" || (x.name === "verse" && [left[i - 1], left[i + 1]].some((y) => /climb|float|alone/.test(y?.name))) ? { ...x, bars: 4 } : x))
    .map((x) => ({ ...x, bars: rand.pick(LASTS[x.name + x.bars] ?? [x.bars]) }));
}

export default function trap(rand) {
  const own = life(rand.fork("life")), luck = rand.fork("long"), { kind, k, c, mode, scale, bpm } = own, tale = told(own, luck), tonic = rand.pick(Object.keys(AWAY)), seed = tale[0].ages[0].tune.line;
  const chorded = (roots) => roots.map(({ degree, ...e }) => ({ ...e, vel: 0.7, chord: k.shape.map((d) => degree + d) }));
  // (A hand leans on the beat; a roll goes its own way.)
  const leant = (line) => line.map((e) => (e.dur < 1 / 4 ? e : { ...e, vel: Math.min(1, e.vel * (e.at % 1 === 0 ? 1.08 : 0.9)) }));
  // (The tune may do as the 808 had learnt, but it is not one: it does not fall.)
  const plain = (line) => line.map(({ slide, bend, hard, ...e }) => e);
  // (A groove that somebody wrote keeps its face, its one and its backbeat, whatever becomes of it.)
  const born = tale[0].ages[0], [feet, hands] = own.back ? [(x) => faced(x, born.low.line, onTheOne), (x) => faced(x, born.hats.line)] : [(x) => x, (x) => x];
  const played = ({ way, tune, low, hats, talk }) => { const chords = chorded(c.low ? standing(way.line, scale) : way.line); return { way: chords, bed: c.played ? c.played(chords, scale) : chords, tune: plain(tune.line), low: struck(deep(feet(low.line))), hats: leant(hands(hats.line)), talk: own.back ? talk.line.filter((e) => e.at % 4 && !own.back.loop(16).events.some((o) => o.at.is(e.at))) : talk.line }; };
  // (Hats that go in threes go straight.)
  const thirds = born.hats.line.events.filter((e) => e.at.d === 3).length > 8;
  const home = played(born), wild = plain(tale.findLast((x) => x.name === "other").ages.at(-1).tune.line);

  const clap = own.back ?? hits({ clap: "--------X-------" });
  // (Where the backbeat itself comes late in that bar, it says so alone.)
  const sign = clap.loop(16).events.some((e) => /clap|snare|snap/.test(e.hit) && e.at > 14) ? rest(16) : join(rest(15), hits({ snare: "o-x-" }));
  /** Who knocks: in a groove that somebody wrote nobody, but where all of them are, and then not on the one nor on its own strokes. */
  const knocks = ({ talk }) => (own.back ? [] : [talk]);
  /** The scene that is told just now: its beats, and the bar it begins at. */
  let L = 32, from = 0;
  /** Who has some bars and is silent for some, through the whole song. */
  const taking = ([every, has], first) => (line) => line.loop(L).filter((e) => (from + Math.floor(e.at / 4) + first) % every < has);
  const [others, words] = [0, 1].map(() => taking(luck.pick(TURNS), luck.int(0, 6)));
  /** A scene of a beat, the feet where the 808 strikes. A few soft strokes say that four are over; at the end the snare says the last that the tune has said, twice as fast. */
  const beat = ({ tune }, feet, ...tops) => join(stack(...[kicked(feet), clap, ...tops, sign].map((x) => x.loop(L))).take(L - 4), stack(hits({ kick: "X---------------" }), beaten(tune.bars().findLast((bar) => bar.events.length).fast(2).loop(4), "snare")));
  const sings = ({ low, tune }) => struck(deep(TRAP.quotes.make(null, low, tune, 1234)));
  const cry = k.words ? notes(`1:1@${rand.pick(k.words)}`) : notes`8:1>-5`;

  // Two remember while the tune breathes: one what it was at first and just before, one shouts it. Each has every other breath.
  const turn = rand.pick(0, 1), up = rand.pick(7, 7, 0);
  const within = (line) => line.map((e) => (e.degree > 12 ? { ...e, degree: e.degree - 7 } : e));
  const recalls = (tune, past) => others(within(quoting(tune, [seed, past], { up, from: turn }))).means("speaks");
  const shouts = (tune, past) => words(quoting(tune, [past, seed], { words: k.words, from: 1 - turn })).map((e) => ({ ...e, degree: mod(e.degree - 1, 7) + 1 }));

  /** The chord a semitone over home, two beats of it, to lean on what comes. */
  const leaning = () => {
    const turns = [[2, 1], [4, 5], [6, 8]].filter(([step, semis]) => scale[step - 1] !== semis).map(([step, semis]) => `${semis > scale[step - 1] ? "#" : "b"}${step}`).join("");
    return chords(`II${k.shape.length > 3 ? 7 : ""}${turns && `(${turns})`}:2`);
  };

  const loud = ({ tune, low, bed }) => ({ hook: tune.means("sings"), low, bed, air: hits({ boom: "x" }, L) });
  /** Each scene of an age: `now`, the tune as it was before (`past`), how often it has been, and all the ages of a rush. */
  const SCENES = {
    // The three notes, and nobody else.
    first: () => ({ name: "three notes", heat: 0.4, hook: seed.means("aches") }),
    hook: (now, past, times) => ({ ...loud(now), heat: 0.92, drums: beat(now, now.low, now.hats, ...knocks(now)), other: times("hook", "all") ? recalls(now.tune, past) : undefined }),
    // With all of them; and each time somebody else goes with the tune.
    all: (now, past, times) => ({ ...loud(now), name: "all of it", heat: 1, drums: beat(now, now.low, now.hats, now.talk), other: recalls(now.tune, past), word: shouts(now.tune, past), far: times("all") ? now.tune.octave(1).loud(0.7).means("sings") : now.way.roots().octave(1), air: hits({ boom: "x", fall: "x" }, L) }),
    // The tune says only its first half, and who talks has the room, and two bars before it is over the chords are back; the second time one asks and another answers, bar by bar.
    verse: (now, past, times) => {
      const n = times("verse"), few = k.limp ? now.low : now.low.filter((e) => e.hard && e.at % 4 < 2), begins = now.tune.filter((e) => e.at < 8), [a, b, c, d] = now.tune.bars(), it = { heat: 0.74 + 0.06 * Math.min(2, n), word: shouts(begins, past) };
      return n % 2
        ? { ...loud(now), name: "one asks, one answers", heat: 0.86, hook: join(a, rest(4), c, rest(4)).means("speaks"), other: within(join(rest(4), b, rest(4), d)).loud(1.3).means("speaks"), drums: beat(now, now.low, now.hats, ...knocks(now)) }
        : { ...it, low: few, bed: join(rest(L - 8), now.bed.loop(L).skip(L - 8)), hook: begins.means("speaks"), other: join(rest(8), begins.take(4).up(-2), rest(4)).means("speaks"), drums: beat(now, few, now.hats) };
    },
    // It cannot stop: every two bars are rewritten.
    rush: (now, past, times, ages) => {
      const all = Object.fromEntries(Object.keys(now).map((who) => [who, join(ages.map((x, i) => x[who].slice(8 * (i % 2), 8 * (i % 2) + 8)))]));
      return { ...loud(all), over: all.way, heat: 0.94, drums: beat({ tune: now.tune }, all.low, all.hats, ...knocks(all)), word: shouts(all.tune, seed) };
    },
    // Nobody hits anything.
    float: (now, past) => ({ heat: 0.4, hook: now.tune.means("aches"), bed: now.bed, other: recalls(now.tune, past), far: join(rest(16), now.way.roots().octave(1)), drums: join(rest(L - 4), back), sweep: { bed: [0.6, 1] } }),
    climb: ({ tune, way }) => {
      // (It is four bars, of which one hears the last three or all.)
      const ends = (line) => line.skip(16 - L), over = ends(k.borrows ? join(way.take(14), leaning()) : way);
      return { heat: 0.56, over, hook: ends((rand.chance(0.5) ? closing(tune) : tune).take(14).lasting(16)).means("sings"), bed: over, drums: ends(stack(swell(ROLL, 0.57, 40, rand.pick(0.8, 1)), join(rest(12), back))), air: hits({ rise: "x" }, L), sweep: { drums: [0.45, 1], hook: [0.9, 0.5] } };
    },
    // The 808 has the tune, and slides from each note of it to the next.
    alone: (now, past) => ({ heat: 0.62, low: sings(now), drums: join(hits({ snap: "--------x-------", hat: "x---------------" }).loop(16), stack(...[clap, ...knocks(now)].map((x) => x.loop(Math.max(0, L - 20)))), rest(4)), bed: join(rest(16), now.bed), other: join(rest(16), recalls(now.tune, past)) }),
    // One bar, and a word.
    stop: () => ({ name: "nothing", heat: 0.6, word: join(rest(3), cry) }),
    // The same programs about another thing, somewhere else, at another pace.
    other: (now, past, times) => ({ ...loud(now), name: "other side", heat: 0.94, pace: k.other ?? 1, drums: beat(now, now.low, now.hats, ...knocks(now)), ...(times("other") && { other: recalls(now.tune, past), word: shouts(now.tune, past) }) }),
    // The tune as it was, over the chords it had; then as it came home, and with it what it was on the other side.
    both: (now) => ({ ...loud(now), name: "both", ...Object.fromEntries([["over", home.way, now.way], ["bed", home.bed, now.bed], ["hook", seed, now.tune], ["other", rest(16), within(together(now.tune, wild, scale)).loud(1.2)]].map(([who, was, is]) => { const both = join(was, is.loop(L - 16)); return [who, /hook|other/.test(who) ? both.means("sings") : both]; })), heat: 1, drums: beat(now, now.low, now.hats, ...knocks(now)).and(hits({ crash: "x" })) }),
    // From hand to hand, and the 808 has its last note.
    gone: () => {
      const [hook, other, end] = handed(seed);
      return { name: "from hand to hand", heat: 0.4, pace: [1, 0.7], over: home.way, hook: hook.means("aches"), other: within(other).loud(1.33).means("aches"), low: rest(16).and([{ at: end.at, dur: q(16).minus(end.at), src: end.src, degree: 1, vel: 1, hard: true }]) };
    },
  };
  let at = 0;
  const aged = (scene) => (times) => {
    const all = tale[at].ages.map(played), now = all.at(-1), past = tale.slice(0, at).flatMap((x) => x.ages).map((x) => x.tune.line).findLast((x) => x !== now.tune) ?? seed;
    [from, L] = [tale.slice(0, at).reduce((n, x) => n + x.bars, 0), 4 * tale[at].bars];
    at++;
    return { over: now.way, ...scene(now, past, times, all) };
  };

  // How one scene lets go of the next. Before the tune comes home there is always less, then more.
  // (Whoever falls silent, the chords an 808 counts from go on.)
  const LETS = {
    hush: (s) => leave(s, 2, "hook", "word"),
    tune: (s) => leave(s, 4, "hook", "other"),
    low: (s) => into(leave(s, 2, "low"), 1, { low: notes`^1':1>-12` }),
    hats: (s) => into(leave(s, 2, "bed"), 2, { drums: hits({ hat: "x-x-3366" }) }),
    shout: (s) => into(leave(s, 1), 1, { word: cry }),
    clap: (s) => into(leave(s, 4, "bed", "hook"), 4, { drums: hits({ clap: "x---x---x-x-xxxx" }) }),
    none: (s) => s,
  };
  const scenes = staged(tale.map(({ name, bars }) => name + bars).join(" "), Object.fromEntries(Object.entries(SCENES).map(([name, scene]) => [name, aged(scene)])), Object.fromEntries(Object.entries(LETS).map(([name, lets]) => [name, (s) => ({ ...lets(s), over: s.over })])), (name, next, scene, past) => {
    // (The first time it goes on to its end.)
    if (name === "stop" || next === "stop" || (!past && /first|hook/.test(name))) return null;
    const ways = /hook|all|other|rush|both/.test(next) ? ["hush", "tune", "low", "hats", "shout", "clap"] : ["none", "hush", "hats", "low"];
    return rand.pick(ways.filter((x) => x !== past && (x !== "low" || scene.low)));
  });
  // A root that is held under 35 Hz is lost on a small speaker: a written 808 has that note an octave higher for the length of the scene.
  const audible = ({ low, over, ...s }) => {
    if (!low || !own.back) return { ...s, over, low };
    const at = readKey(s.key ?? `${tonic} ${mode}`), line = low.loop(4 * s.bars);
    const midi = (e) => { const root = e.over ? chordAt(over, e.at)[0] : 1, x = pitch(at, e.degree + root - 1, 1 + (e.oct ?? 0) - (root > 5 ? 1 : 0)); return e.over && x < 23 ? x + 12 : x; };
    const held = new Set(line.events.filter((e) => e.dur >= 2 && midi(e) < 26).map(midi));
    return { ...s, over, low: line.map((e) => (held.has(midi(e)) ? { ...e, oct: (e.oct ?? 0) + 1 } : e)) };
  };
  const switched = scenes.findIndex((s) => s.name === "other side"), placed = scenes.map((s) => audible(s.name === "other side" ? { ...s, key: `${AWAY[tonic]} ${mode}` } : s));
  // (In some, a synth with a mouth has the tune when the beat switches, and gives it back.)
  const box = k.box && rand.fork("talkbox").chance(k.box.chance);
  if (box) {
    // (Who begins after the one is torn as little as he is by himself: a gesture is drawn from a line's first beat.)
    const { hook, ...left } = placed[switched], asks = saysFirst(hook, "who");
    placed[switched] = { ...left, box: asks.events[0].at.is(0) ? asks.how({ grit: k.box.grit }) : asks };
  }
  // An 808 that is left alone with the tune is let out of its box as it goes; where it never is, the chords are, once nobody hits anything.
  const alone = placed.findIndex((s) => s.name === "alone" && s.low), floats = placed.findIndex((s) => s.name === "float" && s.bed);
  if (alone >= 0) placed[alone] = turning(placed[alone], "low", "open", [-0.9, 0.4], 4 * placed[alone].bars);
  if (alone < 0 && floats >= 0 && [c.bed].flat().every((x) => x.can === KNOBS.held)) placed[floats] = turning(placed[floats], "bed", "bright", [-0.8, 0.2], 4 * placed[floats].bars);
  // (It asks who; and when the tune is home somebody answers.)
  const answer = box ? placed.findIndex((s) => s.name === "both") : -1;
  if (answer >= 0) placed[answer] = { ...placed[answer], word: join(notes`1:2@me`, (placed[answer].word ?? rest(32)).skip(2)) };

  // What goes on whatever scene it is. An 808 opens and is driven harder over all the scenes that have one, one after another; but for the one in which it is alone.
  const whole = (all, who) => join(all.map((s) => s[who].loop(4 * s.bars)));
  for (let i = 0; i < placed.length;) {
    const rolls = (s) => s?.low && !/alone|hand to hand/.test(s.name) && s.key === placed[i].key, end = placed.findIndex((s, j) => j >= i && !rolls(s)), till = end < 0 ? placed.length : end, all = placed.slice(i, till);
    if (all.length > 1) { const low = through(whole(all, "low").curve(luck.pick(GOES))); all.forEach((s, j) => { placed[i + j] = { ...s, low }; }); }
    i = Math.max(till, i + 1);
  }
  // And one holds a note over what comes and goes, from some bar of the first beat to the end.
  const names = [c.hook, c.bed].flat().map((x) => asked.get(x.make).name), holds = HOLDS[kind].find((x) => !names.includes(asked.get(x.make).name)) ?? HOLDS[kind][0];
  const held = through(sustained(luck, placed.slice(1), { key: `${tonic} ${mode}`, octave: holds.octave, hum: seed }).curve({ bright: luck.pick([-0.7, 0.4], [-0.6, 0.2, -0.5, 0.6], [0.3, -0.7, 0.5]) }));
  placed.forEach((s, i) => { if (i) placed[i] = { ...s, long: held }; });

  // (Nobody answers himself.)
  const answers = (who) => (c.low && asked.get(who.make).name === asked.get(c.hook.make).name ? OTHERS[(OTHERS.indexOf(who) + 1) % OTHERS.length] : who);
  const worn = tape(hits({ kick: "X-x-------x-----", snare: "----X--o-o--X--o", hat: "x-x-x-x-x-x-x-x-" }), "break", { bpm: 104, worn: 0.9 });
  const runs = join(worn, worn, worn, worn.take(3), worn.slice(1, 3 / 2).again(2), worn.take(1 / 2));
  const taped = (s) => (/alone|nothing/.test(s.name) ? s : { ...s, tape: s.heat < 0.5 ? runs.loud(0.6) : runs });
  // The desk is touched twice: a word goes round louder and louder into the first scene in which all of them are, and is cut as that begins; and where the beat
  // switches one more is thrown over to the other side, and left to itself.
  const { room: [long, size, dark, bed], dub: [beats, much, worse], up: whom } = c.space, great = placed.findIndex((s, i) => i > 1 && s.name === "all of it"), over = placed.findIndex((s) => s.name === "other side") - 1;
  const word = (s, before) => [whom, "hook", "other", "word", "bed"].reduce((got, who) => got ?? caught(s, [who], before, CAUGHT[who]), null);
  const move = (s, i) => (i === great - 1 ? merged({ dub: { again: [much, much, 0.9, 1.15] } }, word(s, 4 * s.bars - 3)) : i === great ? { room: { level: gone(s, 1) }, echo: { level: gone(s, 2) }, dub: { level: gone(s, 16) } } : i === over ? word(s, 4 * s.bars) : null);
  const moved = placed.map((s, i) => { const what = move(s, i); return what ? { ...s, move: what } : s; });
  return song({
    title: rand.pick("cold", "glass", "seven", "no", "black", "pale", "late", "velvet", "chrome", "empty", "quiet", "nine", "wrong", "foreign", "marble", "double", "stolen", "neon") + " " + rand.pick("phones", "exits", "winters", "halos", "receipts", "lobby", "saints", "teeth", "pagers", "balcony", "motel", "alibi", "diamonds", "elevator", "curtains", "witness", "passports", "swimming pool", "sirens"),
    kind, bpm, swing: Math.min(rand.pick(k.swing), thirds ? 0.5 : 1), key: `${tonic} ${mode}`,
    players: {
      drums: drums(own.kit, { level: -3.5, press: 0.45 }),
      ...(k.tape && { tape: drums("break", { level: -13, cut: 240, press: 0.2 }) }),
      low: sub808({ level: -4.5, drive: k.drive, ring: Math.round(100 * rand.between(...k.ring)) / 100, grit: k.grit ?? 1.15 }),
      hook: rand.pick([c.hook].flat()),
      ...(box && { box: talkbox({ level: -1, octave: 4, echo: -16 }) }),
      other: answers(rand.pick(OTHERS)),
      bed: { ...rand.pick([c.bed].flat()), room: bed },
      far: guitar("lead", { level: -14, room: -8, echo: -10 }),
      word: k.words ? shout(k.words, { level: -9, echo: -9 }) : voice(rand.pick("ah", "oh"), { level: -9, echo: -9 }),
      air: sweeps({ level: -7 }), long: holds,
    },
    desk: { room: room({ seconds: long, size, dark }), echo: echo({ beats: 3 / 4, again: 0.36, into: "room" }), dub: echo({ beats, again: much, dark: worse, into: "room" }) },
    master: { loud: 0.5, top: 1.5 },
  }, function* () { yield* k.tape ? moved.map(taped) : moved; });
}
