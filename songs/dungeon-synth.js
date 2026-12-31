// Dungeon synth. One tune a song, old enough that nobody knows who made it, and
// what becomes of it: each place it comes to has it from the one before, and
// tells it a little otherwise. At the end the oldest telling and the newest are
// sung together, and fit. Always there is somebody alone at an old keyboard, an
// organ or a voice, in a cold room of stone, and nobody is in a hurry; who comes in to
// him, how many steps his bar has and what lies under it is a matter of character.
// There are twelve, and twelve songs in a row are twelve rooms of one house.
import { song, room, echo, hits, inBars, join, rest, beneath, through, phrase } from "../music/index.js";
import { pitch, readKey } from "../music/song.js";
import { rows } from "../music/counterpoint.js";
import { air, bones, counter, every, leading, long, ways } from "../music/old.js";
import { chronicle, housed, leaning, met, newest, placed, planned, roots, story, struck } from "../music/dungeon-synth.js";
import { saysLast } from "../music/words.js";
import { visitor } from "../music/invented.js";
import { sent } from "../music/desk.js";
import { turning } from "../music/play.js";
import { turns } from "../music/random.js";
import { KNOBS } from "../players/dsp.js";
import { bell, cello, choir, churchbell, contrabass, drums, flute, harp, harpsichord, haze, horn, kanun, lead, lute, monks, musicbox, ney, nylon, oboe, organ, oud, pad, recorder, singer, strings, theremin, trombone, trumpet, tuba, tubular, viola, violin } from "../players/index.js";

const NAMES = [["the", "a", "beneath the", "beyond the", "within the", "last night at the", "songs of the"], ["sunken", "ninth", "silent", "candlelit", "forgotten", "winter", "raven's", "last", "mossy", "kingless", "drowned", "bramble", "iron", "hollow"], ["keep", "stair", "abbey", "well", "crown", "gate", "library", "road", "vault", "watchtower", "orchard", "ferry", "bell", "lantern"]];
const TONICS = ["c", "d", "e", "f", "g", "a"];

/** Two lines of a tune by one, and two by the other. */
const shared = (tune, meter) => [0, 1].map((k) => join(tune.slices(4).map((line, i) => (i % 2 === k ? line : rest(2 * meter)))));
/** What a hand or a foot does on the notes of a chord, from its lowest. */
const figure = (meter, text) => inBars(meter).notes(text).means("speaks");
/** A bell on the root, every so many beats. */
const toll = (way, beats) => way.roots().filter((e) => e.at % beats === 0);
/** An organ with the shutters of its box nearly closed. */
const softly = (line) => line.how({ force: [-0.8] });
/** And anybody else who plays softer. */
const faint = (line) => line.loud(0.65);
/** Mouths that are shut, and those that open as a song goes home. */
const shut = (line) => line.how({ open: [-0.9] }), opening = (line, meter) => line.loop(16 * meter).how({ open: [-0.9, -0.6, 0, 0.3] });

// The size of the stone chamber sets the first reflection. The well below it answers in beats.
const stone = (seconds, size, dark, beats, again) => ({
  room: room({ seconds, size, dark }), echo: echo({ beats, again, dark: 0.7, into: "room" }),
});
const byFire = { room: -25, echo: -60, fire: -13 };
const overHill = { room: -3, echo: -12 };

/**
 * What the scales a tune is written in are where it is sung: Bayati for minor, Husayni for dorian, and hijaz as singers have it. It is written among the
 * keys, where whoever judges it can hear it, and no step moves by more than half a semitone. (Kurd is phrygian, as it is.)
 */
const BAYATI = { minor: "bayati", dorian: "husayni", hijaz: "hicaz" };
/** Chords without what would lie under or over the second step as a fifth, or is that step: only their root then. */
const hollow = (way) => way.map((e) => ({ ...e, chord: e.chord.filter((d, i) => !i || ((d - 1) % 7 !== 1 && (e.chord[0] - 1) % 7 !== 1)) }));
/** Held chords without what is no whole fifth, or fourth, from a note under it in the key they are sung in: over the sixth step of Husayni there is none, nor over the third of hijaz. */
const whole = (way, key) => {
  const own = readKey(key), apart = (a, b) => (((pitch(own, b, 4) - pitch(own, a, 4)) % 12) + 12) % 12, sour = (a, b) => apart(a, b) > 5 && apart(a, b) < 7;
  return way.map((e) => (e.chord ? { ...e, chord: e.chord.reduce((kept, d) => (kept.some((a) => sour(a, d)) ? kept : [...kept, d]), []) } : e));
};

/**
 * Whole characters. `beat`, `low` and `hand` are its ostinato, what the song goes on rewriting; `turn` is what ends every fourth bar of
 * the beat, `roll` what leads into more. `felt` is how many beats one counts as one, if not each. `bed` is how its chords are said, `wide` how they are at the end, `wind` what is held behind a hand that plucks them.
 * Who has the tune `second` stands an octave over the first, and that one goes along lower; where he is `under` him instead, the first is "silent" then, or goes "along" with him higher up. Of the tune: the
 * `rhythms` it may have (the bar it is known by, the one that answers, the one that climbs), where it begins (`from`) and how it goes.
 * `ages` are what is held under it, from the oldest to the newest, `to` the modes it may turn to, `deep` and `high` how far, `rules` what is done to it.
 * `forms` are the scenes in their order, `says` what the usual ones are called, `scenes` those that are its alone: how it begins, how it is nearly lost and how it ends.
 * `hush` is how those who hold the chords keep them down, `hum` who has a tune, and `last` how he ends it; a hand that `yields` stays under the tune, and `quiet` is
 * who plays softer, and how, where nearly nobody is there. `maqam` says for a mode by what other name it is sung.
 * `takes` are his other nights, each only what is otherwise: of the `beat` what is struck and what goes round, of the `way` how it begins and
 * its forms, of the `voice` who plays (`with`, in `seats` of their own) and how the chords are said. Any beat goes with any way and any voice: all takes have the same roles.
 */
export const CHARACTERS = [
  // One old keyboard, and it plays by itself: a square wave that goes through the chord in eighths, strings out of a box, and nobody drums.
  {
    name: "the keyboard in the attic", kind: "vigil", meter: 4, bpm: [76, 84], modes: ["minor", "minor", "dorian"], to: ["phrygian", "dorian", "minor"],
    low: figure(4, "1:3 1:1"), hand: figure(4, "1:1/2 3:1/2 4:1/2 3:1/2 5:1/2 3:1/2 4:1/2 3:1/2"), bed: (way) => way,
    sung: { rhythms: [rows("2 1 1 | 3 1 | 3/2 1/2 2"), rows("3 1/2 1/2 | 2 2 | 1 1 2"), rows("3/2 1/2 2 | 3 1 | 2 1 1")], from: [1, 5, 3], top: 9 }, means: "sings", yields: true,
    ages: ["plain", "plain", "full"], rules: { first: "worn mended five bare", then: "known lifted sequence water landini graced" },
    forms: { song: "=opens.2 full mid lost after both.16 =ends.4", mid: "second | answer second? | second answer", after: "years+3 | full | second years+3?" },
    says: { full: ["a tune on it", "the tune, with two fingers"], second: "the little bells it has", answer: "left hand, right hand", years: "winter after winter", both: "all its ages at once" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "it plays by itself", heat: 0.38, hand: t.hand, wind: t.roots }),
      lost: (t) => ({ name: "where the tape is thin", heat: 0.44, sings: "second", second: t.tune, first: bones(t.tune, 4).loud(0.6).means("speaks"), bed: t.way, hand: t.hand.filter((e) => e.at % 1 === 0), low: t.roots, pace: [1, 0.94] }),
      ends: () => ({ name: "switched off", heat: 0.36, first: close.tune, bed: close.way, low: roots(close.way), pace: [0.95, 0.7] }),
    }),
    players: {
      first: lead({ shape: "square", level: -7, voices: 2, detune: 0.009, open: 2400, room: -6 }), second: bell("glass", { level: -5, octave: 5, room: -6 }),
      bed: haze("strings", { level: -9 }), hand: lead({ shape: "square", level: -13, octave: 3, voices: 1, open: 1300, fall: 0.3, room: -8, echo: -15, pan: -0.25 }), low: lead({ level: -7, octave: 2, voices: 1, open: 430, cut: 35, room: -30, echo: -60 }),
      wind: haze("air", { level: -13, octave: 4 }),
    },
    desk: stone(3, 0.85, 0.55, 3 / 4, 0.34),
    takes: [
      { beat: { low: figure(4, "1:2 3:1 1:1"), hand: figure(4, "1:1 3:1/2 4:1/2 5:1 4:1/2 3:1/2") },
        way: { forms: { song: "=opens.2 full after mid lost both.16 =ends.4", mid: "answer | second", after: "years+3 | second" }, begins: () => ({ opens: (t) => ({ name: "one finger", heat: 0.36, first: t.tune.take(8), wind: t.roots }) }) },
        voice: { quiet: { first: faint, bed: softly, low: faint, hand: faint }, bed: (way) => struck(way, "X-------x-------"), with: { first: haze("glass", { level: -4, octave: 4, attack: 0.05, release: 0.7, room: -5 }), second: lead({ level: -9, octave: 5, voices: 3, detune: 0.011, open: 2600, room: -4 }), bed: organ("flute", { level: -9, octave: 3 }) } } },
      { beat: { low: figure(4, "1:1 1:2 3:1"), hand: figure(4, "5:1/2 4:1/2 3:1/2 1:1/2 4:1/2 3:1/2 1:1") },
        way: { forms: { song: "=opens.2 full lost after mid both.16 =ends.4", mid: "second answer? | answer", after: "full | years+3" }, begins: () => ({ opens: (t) => ({ name: "a hum in the wires", heat: 0.38, bed: t.way, low: t.roots }) }) },
        voice: { bed: leaning, with: { first: pad({ level: -5, octave: 4, open: 2200, detune: 0.011, attack: 0.05, release: 0.3, room: -5 }), second: haze("air", { level: -5, octave: 5, attack: 0.06, release: 0.4, room: -5 }), bed: choir({ parts: ["alto", "tenor"], level: -10, vowel: "u" }) } } },
    ],
  },
  // A hall that has been empty for a long time, and a round dance in it: one long step and two short, a drum with one skin, a lute, and a flute that is a keyboard's.
  {
    name: "a dance for nobody", kind: "hearth", meter: 4, bpm: [80, 88], modes: ["minor", "dorian"], to: ["phrygian", "dorian", "minor"],
    beat: hits({ frame: "X-------x---x---" }), low: figure(4, "1:2 3:2"), bed: (way) => struck(way, "X-------x---x---", 0.95), wind: (way) => way,
    sung: { rhythms: [rows("2 1 1 | 2 2 | 1 1 1 1"), rows("2 3/2 1/2 | 2 2 | 2 1 1"), rows("1 1 2 | 2 2 | 1 1 1 1")], from: [1, 3, 5], leap: 0.6 }, means: "sings",
    ages: ["plain", "fifths", "plain"], rules: { first: "eased graced close worn settled", then: "settled graced late trades twice" },
    forms: { song: "=opens.2 full mid lost more both.16 =ends.4", mid: "second | answer | second", more: "years+3 | full | second" },
    says: { full: ["somebody dances", "there are more of them"], second: "those one sees in the window", answer: "one bows, one answers", years: "one winter after another, in one hall", both: "as it was danced, and as they dance it now" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "an empty hall", heat: 0.38, drum: t.beat, wind: t.way }),
      lost: (t) => ({ name: "they stand still", heat: 0.42, sings: "first", first: t.tune, wind: t.way, bed: struck(t.way, "X---------------", 0.95), low: t.roots, pace: 0.92 }),
      ends: () => ({ name: "dust", heat: 0.36, first: close.tune, wind: close.way, bed: struck(close.way, "X---------------", 0.95), low: roots(close.way), pace: [0.92, 0.7] }),
    }),
    players: {
      first: haze("air", { level: -4, octave: 4, attack: 0.05, release: 0.35, open: 1.2, room: -5 }), second: organ("flute", { level: -7, octave: 5 }), bed: lute({ ...byFire, level: -5, octave: 3, pan: -0.2 }),
      wind: haze("strings", { level: -13 }), low: cello({ level: -7, octave: 2 }), drum: drums("hand", { level: -8, room: -7 }),
    },
    reach: { wind: [52, 71], low: [36, 50] }, desk: stone(4.6, 1.8, 0.45, 1, 0.3),
    takes: [
      { beat: { beat: hits({ frame: "X-----x-X-------" }), low: figure(4, "1:3 3:1") },
        way: { forms: { song: "=opens.2 full lost mid more both.16 =ends.4", mid: "second | answer", more: "years+3 | full" }, begins: ({ c }) => ({ opens: (t) => ({ name: "a lute in the next room", heat: 0.38, bed: c.bed(t.way), wind: t.way }) }) },
        voice: { bed: (way) => struck(way, "X-------X-------", 0.95), with: { first: organ("flute", { level: -5, octave: 4 }), second: recorder({ level: -6, octave: 5 }), bed: harp({ level: -4, octave: 3, pan: -0.2 }), wind: haze("warm", { level: -13 }) } } },
      { beat: { beat: hits({ frame: "X-----------x-x-" }), low: figure(4, "1:2 4:1 3:1") },
        way: { forms: { song: "=opens.2 full more lost mid both.16 =ends.4", mid: "second | answer", more: "years+3 | second" }, begins: () => ({ opens: (t) => ({ name: "steps", heat: 0.38, drum: t.beat, low: t.low }) }) },
        voice: { bed: (way) => struck(way, "X-----------x---", 0.95), with: { first: lead({ shape: "square", level: -8, octave: 4, voices: 2, detune: 0.008, open: 1900, room: -5 }), second: haze("air", { level: -5, octave: 5, attack: 0.05, release: 0.35, room: -5 }), bed: harpsichord({ level: -4, octave: 3, stop: "lute", pan: -0.2 }) } } },
    ],
  },
  // Nobody has brought anything. Low men hold one note, others hum over it with their mouths shut, and somebody sings.
  {
    name: "those who only sing", kind: "crypt", meter: 4, bpm: [54, 60], tonics: ["d", "e", "f"], modes: ["dorian", "phrygian", "minor"], to: ["mixolydian", "phrygian", "minor", "dorian"], alone: true, under: "silent",
    bed: (way) => shut(leaning(way)), wide: (way) => opening(leaning(way), 4),
    sung: { rhythms: [rows("3 1 | 4 | 2 1 1"), rows("2 1 1 | 2 2 | 1 1 2"), rows("1 1 2 | 3 1 | 2 2")], from: [1, 1, 3], top: 7, low: 0, leap: 0.3 }, means: "sings", deep: 0, high: 8,
    ages: ["fifths", "plain", "sixths"], rules: { first: "graced settled breath five late", then: "landini graced settled water sequence" },
    forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "answer lost.4 | lost.4 years+3 | second lost.4 | lost.4 second" },
    says: { full: ["she sings it", "she sings it again"], second: "he has it from her", answer: "asked and answered", years: "abbot after abbot", both: "the old chant and the new, in one breath" },
    hush: shut, hum: (line) => line.how({ open: [-1] }),
    scenes: ({ close, c }) => ({
      opens: (t) => ({ name: "one note", heat: 0.36, low: t.roots.how({ open: [-1, -0.6] }) }),
      lost: (t) => ({ name: "with their mouths shut", heat: 0.4, sings: "second", second: c.hum(t.tune), bed: c.hush(t.way), low: t.roots }),
      ends: () => ({ name: "one by one they stop", heat: 0.38, first: close.tune, bed: c.hush(close.way), low: roots(close.way), pace: [0.92, 0.7] }),
    }),
    players: {
      first: singer("alto", { level: -4, octave: 4, vowel: "a" }), second: singer("tenor", { level: -5, pan: -0.25, vowel: "o" }),
      bed: choir({ parts: ["alto", "tenor"], level: -9, vowel: "u" }), low: monks({ level: -4 }),
    },
    reach: { first: [53, 77], second: [48, 72], low: [36, 50], bed: [50, 69] }, desk: stone(8, 2.5, 0.48, 2, 0.38),
    takes: [
      { beat: { low: figure(4, "1:2 3:2") },
        way: { forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "years+3 lost.4 | lost.4 answer" }, begins: () => ({ opens: (t) => ({ name: "one begins alone", heat: 0.36, first: t.tune.take(8) }) }) },
        voice: { under: false, bed: shut, wide: (way) => opening(way, 4), with: { first: singer("tenor", { level: -4, octave: 3, vowel: "o" }), second: singer("alto", { level: -5, octave: 4, vowel: "a", pan: -0.25 }) }, seats: { first: [48, 72], second: [57, 79] } } },
      { beat: { low: figure(4, "1:3 1:1") },
        way: { forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "lost | second" }, begins: ({ c }) => ({ opens: (t) => ({ name: "behind a door", heat: 0.36, bed: c.hush(t.way) }) }) },
        voice: { bed: (way) => shut(struck(way, "X-------x-------")), wide: (way) => opening(struck(way, "X-------x-------"), 4), with: { first: singer("treble", { level: -4, octave: 4, vowel: "u" }), bed: choir({ parts: ["soprano", "alto"], level: -9, vowel: "o" }) }, seats: { first: [57, 84], bed: [55, 74] } } },
    ],
  },
  // A siege that somebody remembers: drums at half the pace, a bell that meant fire, brass out of a keyboard, and one trumpet, far off.
  {
    name: "they were at the wall", kind: "quest", meter: 4, bpm: [72, 78], tonics: ["f", "g", "a"], modes: ["minor", "phrygian"], to: ["dorian", "minor"],
    beat: hits({ bass: "X--x----X-----x-", snare: "----------oo----" }), roll: long("roll", 4), low: figure(4, "1:3/2 1:1/2 1:2"), bed: (way) => way,
    sung: { rhythms: [rows("3/2 1/2 2 | 3 1 | 1 1 2"), rows("2 3/2 1/2 | 2 2 | 1 1 1 1"), rows("3 1 | 2 2 | 3/2 1/2 2")], from: [1, 5, 1], leap: 1, top: 9 }, means: "sings", high: 9,
    ages: ["fifths", "plain", "plain"], rules: { first: "lifted sequence worn close", then: "trades bare mended graced settled" },
    forms: { song: "=opens.2 full mid lost more both.16 =ends.4", mid: "second | answer second? | second answer", more: "full | years+3 | second" },
    says: { full: ["what they blew over the gate", "nobody gave way"], second: "from the hill", answer: "from the wall, and from the hill", years: "a siege of many years", both: "the gate falls, and the call as it was" },
    hush: shut,
    scenes: ({ base, close, c }) => ({
      opens: (t) => ({ name: "the bell that meant fire", heat: 0.4, drum: t.beat, bell: toll(t.way, 4), bed: c.hush(t.way) }),
      second: (t) => ({ ...base.second(t), second: t.tune.means("rages") }),
      lost: (t) => ({ name: "smoke", heat: 0.44, sings: "first", first: t.tune.means("aches"), bed: c.hush(t.way), low: t.roots, drum: t.beat.only("bass") }),
      ends: () => ({ name: "who was left", heat: 0.36, first: close.tune.means("aches"), bed: c.hush(close.way), low: roots(close.way), pace: [0.92, 0.7] }),
    }),
    players: {
      first: pad({ level: -4, octave: 3, open: 2300, detune: 0.012, attack: 0.07, release: 0.3, room: -5 }), second: trumpet({ ...overHill, level: -8, room: -2 }),
      bed: choir({ parts: ["alto", "tenor"], level: -10, vowel: "o" }), low: strings("contrabass", { level: -5 }), bell: churchbell({ level: -11, octave: 3 }), drum: drums("march", { level: -5, room: -5 }),
    },
    reach: { first: [48, 77], second: [57, 88], bell: [53, 72] }, desk: stone(5.5, 2.3, 0.4, 3 / 2, 0.48),
    takes: [
      { beat: { beat: hits({ bass: "X-------X--x----", snare: "------------oo-o" }), low: figure(4, "1:2 1:1 1:1") },
        way: { forms: { song: "=opens.2 full lost mid more both.16 =ends.4", mid: "answer | second", more: "years+3 | full" }, begins: ({ c }) => ({ opens: (t) => ({ name: "a call, and no answer", heat: 0.4, second: t.tune.take(8).means("rages"), bed: c.hush(t.way) }) }) },
        voice: { hush: (way) => way, bed: (way) => struck(way, "X-------x-------"), with: { first: organ("reed", { level: -6, octave: 3 }), second: horn({ ...overHill, level: -6, octave: 4, ensemble: true }), bed: haze("strings", { level: -9 }) }, seats: { second: [57, 86] } } },
      { beat: { beat: hits({ bass: "X-----X-X-------", snare: "--------------33" }), low: figure(4, "1:1 3:1 1:2") },
        way: { forms: { song: "=opens.2 full more lost mid both.16 =ends.4", mid: "second | answer", more: "years+3 | second" }, begins: () => ({ opens: (t) => ({ name: "somebody counts them", heat: 0.4, drum: t.beat, low: t.low }) }) },
        voice: { hush: (way) => way, bed: leaning, with: { first: lead({ level: -5, octave: 3, voices: 4, detune: 0.012, open: 2100, room: -5 }), second: trombone({ level: -6, octave: 4, room: -3 }), bed: pad({ level: -8, open: 1100, attack: 0.3 }) }, seats: { second: [55, 86] } } },
    ],
  },
  // A comb of steel teeth in a box, a harp that breaks each chord, a child who hums and is nearly asleep. It is dark, and once it is light.
  {
    name: "a box for the cradle", kind: "hearth", meter: 3, bpm: [66, 74], modes: ["minor", "dorian", "minor"], to: ["major"], under: "along",
    low: figure(3, "1:3"), hand: figure(3, "1:1 3:1/2 4:1/2 5:1"), bed: (way) => way,
    sung: { rhythms: [rows("1 1 1 | 2 1 | 1 1/2 1/2 1"), rows("2 1 | 2 1 | 1 1 1"), rows("1 2 | 1 1 1 | 2 1")], from: [3, 5, 1], top: 9, low: -1 }, means: "sings", deep: -1, high: 9,
    ages: ["plain", "sixths", "plain"], rules: { first: "graced settled worn eased", then: "late mended close five twice" },
    forms: { song: "=opens.4 full mid lost more both.16 =ends.4", mid: "second | answer second | second answer", more: "full | years+3 | full years+3" },
    says: { full: ["the box is open", "the box, and somebody with it"], second: "a child knows the words", answer: "the box says it, the child says it after", years: "whose cradle it was before", both: "as it was sung to her, and as she sings it" },
    hum: (line) => line.how({ open: [-1] }), last: (line) => saysLast(line, "sleep"),
    scenes: ({ base, close, c }) => ({
      opens: (t) => ({ name: "somebody winds it", heat: 0.36, first: t.tune.take(12), pace: [0.86, 1] }),
      lost: (t) => ({ name: "nearly asleep", heat: 0.4, sings: "second", second: c.hum(t.tune), bed: t.way, hand: t.hand, low: t.roots, pace: 0.94 }),
      both: (t) => { const all = base.both(t); return { ...all, second: c.last(all.second) }; },
      ends: () => ({ name: "it runs down", heat: 0.36, first: close.tune, bed: close.way, low: roots(close.way), pace: [0.85, 0.46] }),
    }),
    players: { first: musicbox({ level: -4, octave: 5, room: -8 }), second: singer("treble", { level: -6, octave: 4, vowel: "u" }), bed: haze("warm", { level: -11 }), hand: harp({ level: -8, octave: 3, pan: -0.25 }), low: lead({ level: -10, octave: 2, voices: 1, open: 300, cut: 35, room: -20, echo: -60 }) },
    reach: { first: [67, 101], second: [56, 84] }, desk: stone(2.7, 0.7, 0.55, 1 / 2, 0.24),
    takes: [
      { beat: { low: figure(3, "1:2 3:1"), hand: figure(3, "1:1/2 3:1/2 4:1/2 5:1/2 4:1/2 3:1/2") },
        way: { forms: { song: "=opens.4 full lost mid more both.16 =ends.4", mid: "answer | second", more: "years+3 | full" }, begins: () => ({ opens: (t) => ({ name: "the room, and the snow outside", heat: 0.36, hand: t.hand, bed: t.way }) }) },
        voice: { quiet: { first: faint, second: faint, bed: softly, low: faint, hand: faint }, yields: true, bed: (way) => struck(way, "X-------x---"), with: { first: bell("glass", { level: -4, octave: 5, room: -6 }), second: singer("alto", { level: -6, octave: 4, vowel: "u" }), bed: organ("flute", { level: -11, octave: 3 }), hand: lute({ ...byFire, level: -7, octave: 3, pan: -0.25 }) }, seats: { second: [53, 79] } } },
      { beat: { low: figure(3, "1:1 3:2"), hand: figure(3, "1:1 4:1 3:1") },
        way: { forms: { song: "=opens.4 full more lost mid both.16 =ends.4", mid: "second | answer", more: "years+3 | second" }, begins: ({ c }) => ({ opens: (t) => ({ name: "somebody hums at the window", heat: 0.36, second: c.hum(t.tune.take(12)), bed: t.way }) }) },
        voice: { yields: true, bed: leaning, hum: (line) => line, last: (line) => line, with: { first: harpsichord({ level: -3, octave: 5, stop: "lute" }), second: recorder({ level: -6, octave: 4 }), bed: haze("glass", { level: -12, octave: 3 }) }, seats: { second: [56, 86] } } },
    ],
  },
  // A drum with a cloth on it, a bell, and reeds that change their chord twice a bar. Nobody walks fast.
  {
    name: "the king is carried out", kind: "procession", meter: 4, bpm: [58, 64], tonics: ["f", "g", "a"], modes: ["minor", "harmonic"], to: ["phrygian", "dorian", "major"],
    beat: hits({ bass: "X-------------x-", snare: "------oo--x---33" }), roll: long("roll", 4), low: figure(4, "1:2 1:2"), bed: (way) => way,
    sung: { rhythms: [rows("2 3/2 1/2 | 3 1 | 2 1 1"), rows("3 1 | 2 2 | 1 1 2"), rows("2 1 1 | 4 | 3/2 1/2 2")], from: [5, 1, 3], top: 9 }, means: "aches", high: 9,
    ages: ["full", "plain", "full"], rules: { first: "worn eased breath graced close", then: "landini graced settled sequence late" },
    forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "second lost.4 | lost.4 years+3 | lost.4 second | answer lost.4" },
    says: { full: ["a horn before him", "all the horns"], second: "one reed, behind him", answer: "those before, and those behind", years: "king after king", both: "what was played for his father, and this" },
    hush: softly,
    scenes: ({ close, c }) => ({
      opens: (t) => ({ name: "the bell, and a drum with a cloth on it", heat: 0.38, drum: t.beat, bell: toll(t.way, 8), bed: c.hush(t.way) }),
      lost: (t) => ({ name: "for those who are not here", heat: 0.42, sings: "second", second: t.tune, bed: t.way, low: t.roots, pace: 0.94 }),
      ends: () => ({ name: "the stone", heat: 0.36, first: close.tune, bed: close.way, bell: toll(close.way, 8), low: roots(close.way), pace: [0.92, 0.66] }),
    }),
    players: {
      first: horn({ ...overHill, level: -3, octave: 3, ensemble: true }), second: oboe({ level: -5, pan: -0.25 }), bed: organ("reed", { level: -11, octave: 3 }),
      low: contrabass({ level: -4 }), bell: churchbell({ level: -8, octave: 3 }), drum: drums("march", { level: -4, room: -6 }),
    },
    reach: { first: [48, 77], second: [58, 88], bed: [48, 68], bell: [53, 72] }, desk: stone(6, 2, 0.52, 1, 0.39),
    takes: [
      { beat: { beat: hits({ bass: "X-------X-------", snare: "------------x-oo" }), low: figure(4, "1:4") },
        way: { forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "years+3 lost.4 | lost.4 answer" }, begins: ({ c }) => ({ opens: (t) => ({ name: "the doors are opened", heat: 0.38, bed: c.hush(t.way), low: t.roots }) }) },
        voice: { bed: (way) => struck(way, "X-------x---x---"), with: { first: choir({ parts: ["tenor", "bass"], singers: 4, level: -3, vowel: "o" }), second: trumpet({ ...overHill, level: -8, room: -4 }), bed: organ("principal", { level: -11, octave: 3 }) }, seats: { first: [48, 72], second: [57, 86] } } },
      { beat: { beat: hits({ bass: "X---------X-----", snare: "--33----oo------" }), low: figure(4, "1:3 1:1") },
        way: { forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "lost | second" }, begins: () => ({ opens: (t) => ({ name: "his own tune, by one", heat: 0.38, second: t.tune.take(8), bell: toll(t.way, 8) }) }) },
        voice: { hush: (way) => way, bed: leaning, with: { first: organ("reed", { level: -6, octave: 3 }), second: viola({ level: -5, octave: 4, pan: -0.25 }), bed: haze("strings", { level: -10 }) } } },
    ],
  },
  // Seven to the bar, slowly, and nobody at the keys. One hand goes round, the other says the tune, and behind them it is cold.
  {
    name: "a harpsichord with nobody at it", kind: "vigil", meter: 7, bpm: [90, 96], modes: ["minor", "phrygian"], to: ["dorian", "phrygian", "minor"],
    low: figure(7, "1:4 1:3"), hand: figure(7, "1:1 3:1 4:1 5:1 3:1 4:1/2 5:1/2 4:1"), wind: (way) => way,
    sung: { rhythms: [rows("2 1 1 3 | 4 3 | 1 1 2 3"), rows("1 1 2 3 | 4 2 1 | 2 2 3"), rows("3 1 2 1 | 4 3 | 2 1 1 3")], from: [1, 5, 3], top: 9 }, means: "shines", yields: true,
    ages: ["plain", "plain", "plain"], rules: { first: "sequence graced twice lifted worn", then: "trades settled mended water upbeat" },
    forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "second lost.4 | lost.4 years+3 | answer lost.4 | lost.4 second" },
    says: { full: ["its right hand", "it has four hands"], second: "something in the air has the tune", answer: "it asks, and the air answers", years: "whoever has sat here", both: "it plays against itself, as it was" },
    scenes: ({ base, close }) => ({
      opens: (t) => ({ name: "it begins by itself", heat: 0.38, hand: t.hand, wind: t.way, pace: [0.86, 1] }),
      // (No key of it can be struck harder: there can only be more of them.)
      both: (t) => { const all = base.both(t); return { ...all, bed: struck(all.over, "X---------------X-----------", 0.9) }; },
      lost: (t) => ({ name: "it listens", heat: 0.42, sings: "second", second: t.tune.means("aches"), hand: t.hand.filter((e) => e.at % 7 < 4), wind: t.way, low: t.roots, pace: 0.94 }),
      ends: () => ({ name: "a string breaks", heat: 0.36, first: close.tune, wind: close.way, low: roots(close.way).loud(0.6), sweep: { first: [0.8, 0.4] }, pace: [0.95, 0.66] }),
    }),
    players: {
      first: harpsichord({ level: -5, stop: "full", octave: 4, pan: 0.2 }), second: theremin({ level: -9, octave: 5, room: -4 }), hand: harpsichord({ level: -9, octave: 3, pan: -0.25 }), bed: harpsichord({ level: -6, octave: 3, stop: "lute" }),
      wind: haze("strings", { level: -10 }), low: contrabass({ level: -5 }),
    },
    reach: { wind: [52, 71], hand: [48, 79] }, desk: stone(4.8, 1.45, 0.37, 7 / 4, 0.48),
    takes: [
      { beat: { low: figure(7, "1:2 3:2 1:3"), hand: figure(7, "1:1 3:1 4:1 3:1 5:1 4:1 3:1") },
        way: { forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "years+3 lost.4 | lost.4 answer" }, begins: () => ({ opens: (t) => ({ name: "one hand only", heat: 0.38, first: t.tune.take(14), wind: t.way }) }) },
        voice: { wind: (way) => struck(way, "X---------------x-----------"), with: { first: organ("flute", { level: -4, octave: 4, pan: 0.2 }), second: harpsichord({ level: -5, stop: "front", octave: 5 }), wind: haze("warm", { level: -11 }) } } },
      { beat: { low: figure(7, "1:5 3:2"), hand: figure(7, "1:1 4:1 3:1 4:1 1:1 5:1 4:1") },
        way: { forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "lost | second" }, begins: () => ({ opens: (t) => ({ name: "the room without it", heat: 0.38, wind: t.way, low: t.roots }) }) },
        voice: { wind: leaning, with: { first: harpsichord({ level: -5, stop: "both", octave: 4, pan: 0.2 }), second: musicbox({ level: -5, octave: 5, room: -8 }), wind: haze("glass", { level: -10, octave: 3 }) } } },
    ],
  },
  // Iron on iron in a hall of stone, and all of them sing it, low, on bare fifths.
  {
    name: "under the mountain", kind: "crypt", meter: 4, bpm: [80, 88], tonics: ["e", "f", "g"], modes: ["dorian", "minor", "dorian"], to: ["minor", "mixolydian", "phrygian"],
    beat: hits({ floor: "X-------X-x-----", bell: "----X--x----X---" }), turn: hits({ floor: "X-x-", bell: "X-xx" }), low: figure(4, "1:2 1:1 3:1"), bed: (way) => way,
    sung: { rhythms: [rows("1 1 1 1 | 2 2 | 1 1 3/2 1/2"), rows("3/2 1/2 2 | 3/2 1/2 2 | 1 1 1 1"), rows("2 2 | 1 1 2 | 2 1 1")], from: [1, 1, 5], top: 8, low: -1, leap: 0.6 }, means: "sings", deep: -1, high: 9,
    ages: ["fifths", "fifths", "plain"], rules: { first: "landini eased breath mended close", then: "settled graced upbeat lifted twice" },
    forms: { song: "=opens.2 full mid lost more both.16 =ends.4", mid: "second | answer | second", more: "years+3 | full | second" },
    says: { full: ["all of them sing it", "all of them, and louder"], second: "a horn out of the next shaft", answer: "from shaft to shaft", years: "father and son", both: "what the first of them sang, and what they sing" },
    hum: (line) => line.how({ open: [-1] }),
    scenes: ({ base, close, c }) => ({
      // (Who swings a hammer does not sing it prettily.)
      full: (t, n) => ({ ...base.full(t, n), first: t.tune.means("tells") }),
      opens: (t) => ({ name: "hammers", heat: 0.4, drum: t.beat }),
      lost: (t) => ({ name: "a lamp goes out", heat: 0.42, sings: "first", first: c.hum(t.tune), bed: t.way, low: t.roots, pace: 0.95 }),
      ends: () => ({ name: "far up, the day", heat: 0.36, second: close.tune, bed: close.way, low: roots(close.way), pace: [0.95, 0.7] }),
    }),
    players: {
      first: choir({ parts: ["tenor", "bass"], singers: 4, level: -3, vowel: "o" }), second: horn({ ...overHill, level: -5, octave: 4, ensemble: true, pan: 0.2 }),
      bed: haze("warm", { level: -13 }), low: tuba({ level: -6, octave: 2 }), drum: drums("hall", { level: -5, room: -9, press: 0.2 }),
    },
    reach: { first: [48, 70], second: [58, 84], bed: [50, 69] }, desk: stone(7.5, 2.9, 0.65, 4 / 3, 0.64),
    takes: [
      { beat: { beat: hits({ floor: "X-------x-------", bell: "X-----x---x-----" }), turn: hits({ floor: "x-x-", bell: "x-xX" }), low: figure(4, "1:2 3:2") },
        way: { forms: { song: "=opens.2 full lost mid more both.16 =ends.4", mid: "answer | second", more: "years+3 | full" }, begins: ({ c }) => ({ opens: (t) => ({ name: "before the lamps are lit", heat: 0.4, first: c.hum(t.tune.take(8)) }) }) },
        voice: { bed: (way) => struck(way, "X-----------x---"), with: { first: singer("bass", { level: -2, octave: 3, vowel: "o" }), second: choir({ parts: ["soprano", "alto"], level: -5, octave: 4, vowel: "a" }), bed: organ("principal", { level: -12, octave: 3 }) } } },
      { beat: { beat: hits({ floor: "X-----X---------", bell: "--------X-----x-" }), turn: hits({ floor: "X---", bell: "x-xx" }), low: figure(4, "1:3 3:1") },
        way: { forms: { song: "=opens.2 full more lost mid both.16 =ends.4", mid: "second | answer", more: "years+3 | second" }, begins: () => ({ opens: (t) => ({ name: "the great wheel", heat: 0.4, drum: t.beat, low: t.low, bed: t.way }) }) },
        voice: { quiet: { first: faint, second: softly, bed: faint, low: faint, drum: faint }, bed: leaning, with: { second: organ("reed", { level: -7, octave: 4 }), bed: haze("dark", { level: -10 }) } } },
    ],
  },
  // Snow, and a sledge: small bells that never stop, saws as wide as the plain, in the middle of them a voice that moves, and a lead that wavers.
  {
    name: "the long ride", kind: "vigil", meter: 4, bpm: [64, 70], modes: ["minor", "dorian"], to: ["dorian", "minor", "major"],
    beat: hits({ tambourine: "x-o-x-o-x-o-x-o-", bass: "X---------x-----" }), low: figure(4, "1:4"), bed: leaning,
    sung: { rhythms: [rows("3 1 | 2 2 | 2 1 1"), rows("2 2 | 3 1 | 1 1 2"), rows("5/2 1/2 1 | 4 | 2 2")], from: [5, 1, 3], top: 9 }, means: "aches",
    ages: ["plain", "sixths", "plain"], rules: { first: "twice sequence breath eased", then: "graced settled late landini lifted" },
    forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "second lost | lost years+3 | lost second | answer lost.4" },
    says: { full: ["over the plain", "still the plain"], second: "ice, a long way down", answer: "somebody calls, and it comes back", years: "winter on winter", both: "the way there, and the way home" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "bells on a harness", heat: 0.38, drum: t.beat.only("tambourine"), wind: t.roots }),
      lost: (t) => ({ name: "nothing but white", heat: 0.42, sings: "second", second: t.tune, bed: leaning(t.way), low: t.roots, wind: t.roots, pace: 0.95 }),
      ends: () => ({ name: "a door, and a light", heat: 0.36, first: close.tune, bed: close.way, low: roots(close.way), wind: roots(close.way), pace: [0.92, 0.66] }),
    }),
    players: {
      first: lead({ level: -6, voices: 5, detune: 0.013, open: 2800, room: -4, echo: -10 }), second: haze("glass", { level: -6, octave: 5, attack: 0.05, release: 0.8, room: -5 }),
      bed: pad({ level: -7, open: 1500, detune: 0.012, attack: 0.4, room: -6 }), low: lead({ level: -6, octave: 2, voices: 2, detune: 0.004, open: 380, cut: 35, room: -24, echo: -60 }),
      wind: haze("air", { level: -12, octave: 4 }), bell: tubular({ level: -12, octave: 4 }), drum: drums("march", { level: -7, room: -6 }),
    },
    reach: { first: [53, 88], second: [64, 100] }, desk: stone(6.5, 2.4, 0.35, 3 / 4, 0.43),
    takes: [
      { beat: { beat: hits({ tambourine: "x---x-o-x---x-o-", bass: "X-------------x-" }), low: figure(4, "1:2 1:2") },
        way: { forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "years+3 lost | answer second" }, begins: () => ({ opens: (t) => ({ name: "before it is light", heat: 0.38, bed: t.way, wind: t.roots }) }) },
        voice: { bed: (way) => struck(way, "X-------x-------"), with: { first: lead({ shape: "square", level: -7, octave: 4, voices: 2, detune: 0.01, open: 2300, room: -4, echo: -10 }), second: bell("glass", { level: -5, octave: 5, room: -5 }), bed: haze("strings", { level: -7 }) } } },
      { beat: { beat: hits({ tambourine: "x---o-x-x---o-x-", bass: "X-------x-------" }), low: figure(4, "1:3 3:1") },
        way: { forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "lost answer | second years+3" }, begins: () => ({ opens: (t) => ({ name: "somebody sings to the horse", heat: 0.38, second: t.tune.take(8), wind: t.roots }) }) },
        voice: { tonics: ["f", "g", "a"], high: 9, bed: (way) => way, with: { first: pad({ level: -4, octave: 3, open: 2500, detune: 0.013, attack: 0.07, release: 0.4, room: -4 }), second: singer("soprano", { level: -6, octave: 4, vowel: "u", room: -5 }), bed: choir({ parts: ["alto", "tenor"], level: -9, vowel: "u" }) }, seats: { first: [48, 77], second: [58, 86] } } },
    ],
  },
  // Five to the bar: three steps and two, on foot, and in no hurry. They have come from further south than anybody here: a ney, an oud, a kanun and a
  // drum on a strap, in maqam Bayati, whose second step lies between two keys, and only the keyboard's breath behind them is of this house, and that
  // never holds the step.
  {
    name: "three steps and two", kind: "procession", meter: 5, bpm: [84, 92], tonics: ["d", "g", "a"], modes: ["minor"], to: ["dorian", "hijaz"], maqam: BAYATI,
    beat: hits({ frame: "X-----------x-----o-" }), low: figure(5, "1:3 1:2"), hand: figure(5, "1:1 3:1 4:1 2:1 4:1"), bed: hollow, yields: true,
    sung: { rhythms: [rows("2 1 2 | 3 2 | 1 1 1 2"), rows("2 1 1 1 | 3 2 | 3/2 1/2 1 2"), rows("1 2 2 | 3 2 | 2 1 1 1")], from: [1, 3, 5] }, means: "sings",
    ages: ["drone", "fifths", "drone"], rules: { first: "twice lifted close mended worn eased", then: "upbeat sequence graced settled water" },
    forms: { song: "=opens.2 full mid lost.4 more both.16 =ends.4", mid: "second | answer | second", more: "years+3 | full | second" },
    says: { full: ["out of the town", "two of them, in step"], second: "the strings take it up", answer: "breath asks, strings answer", years: "from well to well", both: "two roads come together" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "a drum on a strap", heat: 0.38, drum: t.beat, bed: hollow(t.way) }),
      lost: (t) => ({ name: "no wind, and the sand is still", heat: 0.42, sings: "second", second: t.tune, hand: t.hand, bed: hollow(t.way), low: t.roots, pace: 0.94 }),
      ends: (t) => ({ name: "over the hill", heat: 0.36, first: close.tune, bed: hollow(close.way), low: roots(close.way), drum: t.beat, sweep: { drum: [0.8, 0.35] }, pace: [0.98, 0.8] }),
    }),
    players: {
      first: ney({ level: -4, octave: 4 }), second: oud({ level: -3, octave: 3, pan: -0.2 }), bed: haze("warm", { level: -10 }), hand: kanun({ level: -7, octave: 4, pan: 0.25 }),
      low: lead({ level: -8, octave: 2, voices: 2, detune: 0.004, open: 360, cut: 35, room: -20, echo: -60 }), drum: drums("hand", { level: -8, room: -7 }),
    },
    reach: { first: [57, 84], second: [48, 74], hand: [50, 84] }, desk: stone(4.2, 1.5, 0.5, 5 / 4, 0.35),
    takes: [
      { beat: { beat: hits({ frame: "X-------x---x-------" }), low: figure(5, "1:2 3:3"), hand: figure(5, "1:1 4:1 3:1 5:1 3:1") },
        way: { forms: { song: "=opens.2 full lost.4 mid more both.16 =ends.4", mid: "answer | second", more: "years+3 | full" }, begins: () => ({ opens: (t) => ({ name: "strings, before the gate", heat: 0.38, hand: t.hand, bed: hollow(t.way) }) }) },
        voice: { bed: (way) => struck(hollow(way), "X-----------x-------"), with: { first: oud({ level: -3, octave: 3 }), second: ney({ level: -5, octave: 5, pan: -0.2 }), bed: haze("strings", { level: -11 }), hand: kanun({ ...byFire, level: -8, octave: 3, pan: 0.25 }) }, seats: { first: [48, 74], second: [60, 86] } } },
      { beat: { beat: hits({ frame: "X---------o-x---x---" }), low: figure(5, "1:4 3:1"), hand: figure(5, "1:2 3:1 4:1 3:1") },
        way: { forms: { song: "=opens.2 full more lost.4 mid both.16 =ends.4", mid: "second | answer", more: "years+3 | second" }, begins: () => ({ opens: (t) => ({ name: "one walks ahead", heat: 0.38, first: t.tune.take(10), drum: t.beat }) }) },
        voice: { with: { first: kanun({ level: -4, octave: 4 }), second: ney({ level: -5, octave: 4, pan: -0.2 }), bed: choir({ parts: ["alto", "tenor"], level: -10, vowel: "u" }), hand: oud({ level: -6, octave: 3, pan: 0.25 }) }, seats: { first: [53, 77], second: [62, 86] } } },
    ],
  },
  // Six bells toll one after another, from the highest to the lowest, slowly, and an organ holds its breath under them.
  {
    name: "six ropes", kind: "crypt", meter: 6, bpm: [82, 90], tonics: ["f", "g", "a"], modes: ["minor", "dorian", "phrygian"], to: ["dorian", "minor"],
    low: figure(6, "1:3 3:3"), hand: figure(6, "6:1 5:1 4:1 3:1 2:1 1:1"), bed: (way) => way,
    sung: { rhythms: [rows("2 1 3 | 3 3 | 1 1 1 3"), rows("3 2 1 | 4 2 | 2 2 2"), rows("2 2 2 | 3 3 | 2 1 3")], from: [5, 3, 1], top: 9 }, means: "sings", high: 9,
    ages: ["plain", "fifths", "plain"], rules: { first: "settled graced upbeat twice lifted", then: "sequence mended close landini trades" },
    forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "second lost.4 | lost.4 years+3 | answer lost.4 | lost.4 second" },
    says: { full: ["the organ under the tower", "with both hands"], second: "she sings it from the loft", answer: "the organ asks, she answers", years: "who has held these ropes", both: "every bell there is" },
    hush: softly, hum: softly,
    scenes: ({ close, c }) => ({
      opens: (t) => ({ name: "rounds", heat: 0.38, hand: t.hand, bed: c.hush(t.way) }),
      lost: (t) => ({ name: "in the crypt under them", heat: 0.4, sings: "second", second: t.tune, bed: c.hush(t.way), low: t.roots, hand: t.hand.filter((e) => e.at % 6 === 0), pace: 0.95 }),
      ends: (t) => ({ name: "they let go of the ropes", heat: 0.36, first: c.hum(close.tune), bed: c.hush(close.way), hand: placed(t.figures.hand, close.way), pace: [0.95, 0.7] }),
    }),
    players: {
      first: organ("reed", { level: -7, octave: 3 }), second: singer("soprano", { level: -5, octave: 4, vowel: "a" }), bed: organ("flute", { level: -11, octave: 3 }),
      low: organ("pedal", { level: -10 }), hand: tubular({ level: -10, octave: 4, ring: 0.5, room: -6 }),
    },
    reach: { first: [48, 77], second: [58, 84], hand: [60, 91], low: [36, 52] }, desk: stone(7, 2.15, 0.38, 3 / 2, 0.58),
    takes: [
      { beat: { low: figure(6, "1:6"), hand: figure(6, "6:1 4:1 5:1 3:1 4:1 1:1") },
        way: { forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "years+3 lost.4 | lost.4 answer" }, begins: ({ c }) => ({ opens: (t) => ({ name: "before anybody rings", heat: 0.38, bed: c.hush(t.way), low: t.roots }) }) },
        voice: { hush: shut, bed: (way) => struck(way, "X-----------x-----------"), with: { first: organ("principal", { level: -6, octave: 3 }), second: singer("treble", { level: -5, octave: 4, vowel: "u" }), bed: choir({ parts: ["alto", "tenor"], level: -10, vowel: "o" }) } } },
      { beat: { low: figure(6, "1:4 3:2"), hand: figure(6, "6:1 3:1 5:1 2:1 4:1 1:1") },
        way: { forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "lost | second" }, begins: ({ c }) => ({ opens: (t) => ({ name: "one rope", heat: 0.38, hand: t.hand.filter((e) => e.at % 6 === 0), bed: c.hush(t.way) }) }) },
        voice: { hush: (way) => way, hum: (line) => line.how({ open: [-0.6] }), bed: leaning, with: { first: singer("tenor", { level: -4, octave: 3, vowel: "a" }), second: organ("flute", { level: -5, octave: 4 }), bed: haze("warm", { level: -10 }) }, seats: { first: [48, 74] } } },
    ],
  },
  // Six again, but twice three, and slow: a boat that rocks. Water that swells and goes back, a guitar, an organ small enough to carry aboard.
  {
    name: "the last boat", kind: "quest", meter: 6, felt: 3, bpm: [150, 162], modes: ["dorian", "minor", "minor"], to: ["phrygian", "dorian", "minor"],
    beat: hits({ bass: "X-----o-----" }, 1 / 2), low: figure(6, "1:6"), bed: (way) => struck(way, "X-----------x-----------", 0.95), wind: (way) => way,
    sung: { rhythms: [rows("3 2 1 | 3 3 | 2 1 3"), rows("2 1 3 | 3 3 | 2 1 2 1"), rows("3 3 | 2 1 3 | 2 1 2 1")], from: [1, 5, 3], top: 9 }, means: "sings",
    ages: ["plain", "plain", "plain"], rules: { first: "graced sequence worn close lifted", then: "late mended upbeat settled" },
    forms: { song: "=opens.4 full mid lost more both.16 =ends.4", mid: "second | answer second | second answer", more: "years+3 | full years+3 | second years+3" },
    says: { full: ["out of the harbour", "no land any more"], second: "gulls", answer: "from boat to boat", years: "years at sea", both: "land, and the song they left with" },
    hum: softly,
    scenes: ({ close, c }) => ({
      opens: (t) => ({ name: "water", heat: 0.38, drum: long("swell", 12), wind: t.way, bed: join(rest(12), struck(t.way, "X-----------x-----------", 0.95).slice(12, 24)) }),
      lost: (t) => ({ name: "no wind", heat: 0.42, sings: "second", second: t.tune, bed: struck(t.way, "X-----------------------"), low: t.roots, wind: t.way, pace: 0.94 }),
      ends: () => ({ name: "a lamp in a window", heat: 0.36, first: c.hum(close.tune), wind: close.way, bed: struck(close.way, "X-----------------------"), low: roots(close.way), pace: [0.92, 0.66] }),
    }),
    players: {
      first: organ("reed", { level: -7, octave: 4, pan: 0.1 }), second: flute({ level: -6, octave: 5, pan: -0.25 }), bed: nylon({ ...byFire, level: -5, octave: 3, pan: -0.2 }),
      low: organ("pedal", { level: -11 }), wind: haze("warm", { level: -13 }), drum: drums("march", { level: -8, room: -6 }),
    },
    reach: { wind: [52, 71], low: [36, 52] }, desk: stone(5, 1.9, 0.56, 3, 0.44),
    takes: [
      { beat: { beat: hits({ bass: "X---------o-" }, 1 / 2), low: figure(6, "1:3 3:3") },
        way: { forms: { song: "=opens.4 full lost mid more both.16 =ends.4", mid: "answer | second", more: "years+3 | full years+3" }, begins: () => ({ opens: (t) => ({ name: "somebody plays on deck", heat: 0.38, first: t.tune.take(24), wind: t.way }) }) },
        voice: { bed: (way) => struck(way, "X-------x---X-----------", 0.95), with: { first: organ("flute", { level: -4, octave: 4, pan: 0.1 }), second: violin({ level: -8, octave: 5, pan: -0.25 }), bed: harp({ level: -5, octave: 3, pan: -0.2 }), wind: haze("strings", { level: -13 }) }, seats: { second: [65, 98] } } },
      { beat: { beat: hits({ bass: "X-----------", tambourine: "------x-----" }, 1 / 2), low: figure(6, "1:5 3:1") },
        way: { forms: { song: "=opens.4 full more lost mid both.16 =ends.4", mid: "second | answer second", more: "years+3 | second" }, begins: ({ c }) => ({ opens: (t) => ({ name: "a rope against the mast", heat: 0.38, bed: c.bed(t.way), wind: t.way, low: t.roots }) }) },
        voice: { hum: (line) => line, bed: (way) => struck(way, "X-----------x-------x---", 0.95), with: { first: lead({ shape: "square", level: -8, octave: 4, voices: 2, detune: 0.01, open: 2000, room: -5 }), second: recorder({ level: -6, octave: 5, pan: -0.25 }), bed: lute({ ...byFire, level: -4, octave: 3, pan: -0.2 }), wind: haze("glass", { level: -13, octave: 3 }) }, seats: { second: [65, 96] } } },
    ],
  },
];

/** Whose song it is goes by its number: neighbours never share a character, and twelve songs on he is there on another night. Which of his takes that is goes for beat, way and voice by itself (`turns`). */
export const character = (rand) => {
  const number = Number(/\/(\d+)$/.exec(rand.seed)?.[1] ?? 0) || null, c = number ? CHARACTERS[(number - 1) % CHARACTERS.length] : rand.fork("character").pick(CHARACTERS);
  const takes = [{}, ...c.takes], { beat, way, voice } = turns(number ?? 1), { with: others, seats, ...says } = takes[voice].voice ?? {}, as = (x) => x;
  return { hush: as, hum: as, last: as, ...c, ...takes[beat].beat, ...takes[way].way, ...says, players: { ...c.players, ...others }, reach: { ...c.reach, ...seats } };
};

/** The scenes of a character: those that all have, each by its own band, and those that are its alone. */
function told(rand, c, { tune, life, key }) {
  const { meter, says, players, under } = c, four = 4 * meter, mode = key.split(" ")[1], whole = met(tune, newest(life).tune, mode, meter);
  const close = { way: whole.way.skip(four), tune: tune.skip(four) };
  /** All who are under a tune, on the chords of a telling or on others. */
  const band = (t, way) => ({
    low: c.low ? (way ? placed(t.figures.low, way, { low: true }) : t.low) : roots(way ?? t.way), hand: c.hand && (way ? placed(t.figures.hand, way) : t.hand),
    bed: way && c.wide ? c.wide(way) : c.bed?.(way ?? t.way), wind: c.wind?.(way ?? t.way), drum: c.turn ? join(t.beat.loop(four).take(four - c.turn.len), c.turn) : t.beat,
  });
  const base = {
    full: (t, n) => ({ name: says.full[n ? 1 : 0], heat: n ? 0.84 : 0.74, sings: "first", first: t.tune, second: !n ? null : under ? beneath(t.tune, t.way).means("speaks") : t.tune.loud(0.7), ...band(t) }),
    second: (t) => ({ name: says.second, heat: 0.8, sings: "second", second: t.tune, first: under === "silent" ? null : under ? t.tune.loud(0.6) : counter(rand, t.tune, t.way, t.key.split(" ")[1], { meter }).means("speaks").loud(0.8), ...band(t) }),
    // (Who has half of a tune cannot give it to a guest.)
    answer: (t) => { const [asks, answers] = shared(t.tune, meter); return { name: says.answer, heat: 0.78, bare: true, first: asks, second: answers, ...band(t) }; },
    years: (t) => { const [here, there] = shared(t.tune, meter); return { name: says.years, heat: 0.82, bare: true, second: here, first: there, ...band(t), pace: [1, 1.05] }; },
    // Each has one telling, and then the other's.
    both: (t) => {
      const { old, young, way } = whole;
      return { name: says.both, heat: 1, over: way, key, sings: "first", first: join(old, young), second: join(young, old), ...band(t, way), bell: players.bell && toll(way, 2 * meter) };
    },
  };
  const all = { base, close, c }, { ends, ...own } = { ...c.scenes(all), ...c.begins?.(all) };
  // (It ends with the second half of the tune, as it was learnt.)
  return { ...base, ...own, ends: (t) => ({ over: close.way, key, ...ends(t) }) };
}

/** All of a song before it is a song: its character, and its scenes with everybody seated, each with who `tells` the tune in it. */
export function composed(rand) {
  const c = character(rand), { meter, kind, deep, high, ages, rules, low, hand, beat, sung: { rhythms, ...goes } } = c, bpm = rand.int(...c.bpm), key = `${rand.pick(c.tonics ?? TONICS)} ${rand.pick(c.modes)}`;
  const plan = planned(rand, c.forms, { meter, bpm }), tune = air(rand, { meter, rhythm: rand.pick(rhythms), ...goes }).means(c.means);
  const life = story(rand, { plan, lost: ["lost"], tune, meter, key, to: rand.pick(c.to), ages, rules, low, hand, beat, deep, high });
  // At the farthest point the telling breaks off a bar short. The two at home are whole.
  for (const part of plan) if (part.name === "lost" && part.bars === 8) part.bars = 7;
  const own = ways(meter), guest = visitor(rand), comes = (all) => (c.alone ? all : guest.comes(all, { key, beats: meter }));
  const sections = chronicle(rand, { plan, life, meter, comes, scenes: told(rand, c, { tune, life, key }), ways: [own.calls, own.breath, ...(c.roll ? [(from, to) => from.drum && to.heat > from.heat && leading(from, meter, { drum: c.roll })] : [])] });
  const players = c.alone ? c.players : { ...c.players, ...guest.players }, [, from, to] = guest.seats.guest ?? [], reach = { ...c.reach, ...(to && { guest: [Math.max(48, from), to] }) };
  const sung = (name) => { const [tonic, mode] = name.split(" "); return `${tonic} ${c.maqam?.[mode] ?? mode}`; };
  if (c.maqam) for (const scene of sections) if (scene.bed) scene.bed = whole(scene.bed, sung(scene.key ?? key));
  const scenes = sections.map((scene) => ({ tells: scene.guest ? "guest" : scene.tells ?? "first", scene: housed(Object.fromEntries(Object.entries(scene).filter(([, x]) => x).map(([who, x]) => [who, scene.heat <= 0.4 && c.quiet?.[who] ? c.quiet[who](x) : x])), { key, meter, players, reach, yields: c.yields }) }));
  for (const x of scenes) if (x.scene.key) x.scene.key = sung(x.scene.key);
  // One who holds chords on a machine opens as it begins, and shuts at the end.
  const holds = ["bed", "wind"].find((x) => players[x]?.can === KNOBS.held), has = scenes.map(({ scene }) => Boolean(holds && scene[holds])), [first, last] = [has.indexOf(true), has.lastIndexOf(true)];
  const turn = (i, points) => { scenes[i].scene = turning(scenes[i].scene, holds, "bright", points, meter * scenes[i].scene.bars); };
  if (first >= 0 && first < last) { turn(first, [-0.8, 0]); turn(last, [0, -0.9]); }
  const desk = { ...c.desk };
  if (Object.values(players).some((p) => sent(p, "fire") !== undefined)) desk.fire = room({ seconds: 0.65, size: 0.3, dark: 0.55 });
  for (const [i, { tells, scene }] of scenes.entries()) {
    // When the tune is nearly lost the well says it back. At home it comes close, unless it goes over the hill.
    if (plan[i].name === "lost") scene.move = { [tells]: { echo: [-22, -8, -17] } };
    if (plan[i].name === "ends") {
      const who = scene.first ? "first" : "second", away = kind === "procession" || who === "second";
      scene.move = { [who]: { room: away ? [-14, -2] : [-5, -20], echo: away ? [-22, -11] : [-16, -34] } };
    }
  }
  const road = scenes.slice(1, -1).map(({ scene }) => scene);
  pedal(road.slice(0, -2), c, false);
  pedal(road.slice(-2), c, true);
  return { c, scenes, about: { title: NAMES.map((all) => rand.pick(all)).join(" "), kind, key: sung(key), bpm, meter, players, desk, master: { loud: 0, top: -2 } } };
}

export default function dungeonSynth(rand) {
  const { about, scenes } = composed(rand);
  return song(about, function* () { for (const { scene } of scenes) yield scene; });
}

// The pedal breathes more slowly than the tune. A march leans on the step before
// a new phrase; in the crypt it is the first note after the breath that swells.
function pedal(scenes, { meter, kind }, home) {
  const march = kind === "procession" || kind === "quest", bars = march ? 5 : kind === "hearth" ? 6 : 7;
  const floor = join(scenes.map((s) => s.low));
  const held = [];
  let i = 0, end = scenes[0].bars * meter;
  for (const e of floor.events) {
    const last = held.at(-1), before = scenes[i];
    while (e.at >= end) end += scenes[++i].bars * meter;
    const same = last && last.degree === e.degree && last.oct === e.oct && (before === scenes[i] || (!before.gap && before.key === scenes[i].key));
    if (!march && same && last.dur >= meter && e.dur >= meter && last.at.plus(last.dur).is(e.at) && e.at % (bars * meter)) last.dur = last.dur.plus(e.dur);
    else held.push({ ...e });
  }
  const line = phrase(held, floor.len).map((e) => {
    const edge = march ? e.at.plus(e.dur) : e.at;
    if (!Number(edge) || edge % (bars * meter) || e.dur < 2) return e;
    return march ? { ...e, dur: e.dur.minus(1) } : { ...e, at: e.at.plus(1), dur: e.dur.minus(1) };
  });
  const force = home ? [-0.25, 0.3, -0.35, 0.2, -0.55] : march ? [0, 0.35, -0.5, -0.25] : [-0.5, -0.1, 0.25, -0.25];
  const low = through(line.curve({ force }));
  for (const scene of scenes) scene.low = low;
}
