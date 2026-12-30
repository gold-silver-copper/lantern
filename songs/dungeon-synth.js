// Dungeon synth. One tune a song, old enough that nobody knows who made it, and
// what becomes of it: each place it comes to has it from the one before, and
// tells it a little otherwise. At the end the oldest telling and the newest are
// sung together, and fit. Always there is somebody alone at an old keyboard, an
// organ or a voice, in a cold room of stone, and nobody is in a hurry; who comes in to
// him, how many steps his bar has and what lies under it is a matter of character.
// There are twelve, and twelve songs in a row are twelve rooms of one house.
import { song, hits, inBars, join, rest, beneath } from "../music/index.js";
import { rows } from "../music/counterpoint.js";
import { air, bones, counter, every, leading, long, ways } from "../music/old.js";
import { chronicle, housed, leaning, met, newest, placed, planned, roots, story, struck } from "../music/dungeon-synth.js";
import { saysLast } from "../music/words.js";
import { visitor } from "../music/invented.js";
import { bell, cello, choir, churchbell, contrabass, drums, flute, harp, harpsichord, haze, horn, lead, lute, monks, musicbox, nylon, oboe, organ, pad, recorder, singer, strings, theremin, trumpet, tuba, tubular } from "../players/index.js";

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
/** Mouths that are shut, and those that open as a song goes home. */
const shut = (line) => line.how({ open: [-0.9] }), opening = (line, meter) => line.loop(16 * meter).how({ open: [-0.9, -0.6, 0, 0.3] });

/**
 * Whole characters. `beat`, `low` and `hand` are its ostinato, what the song goes on rewriting; `turn` is what ends every fourth bar of
 * the beat, `roll` what leads into more. `felt` is how many beats one counts as one, if not each. `bed` is how its chords are said, `wide` how they are at the end, `wind` what is held behind a hand that plucks them.
 * Who has the tune `second` stands an octave over the first, and that one goes along lower; where he is `under` him instead, the first is "silent" then, or goes "along" with him higher up. Of the tune: the
 * `rhythms` it may have (the bar it is known by, the one that answers, the one that climbs), where it begins (`from`) and how it goes.
 * `ages` are what is held under it, from the oldest to the newest, `to` the modes it may turn to, `deep` and `high` how far, `rules` what is done to it.
 * `forms` are the scenes in their order, `says` what the usual ones are called, `scenes` those that are its alone: how it begins, how it is nearly lost and how it ends.
 */
export const CHARACTERS = [
  // One old keyboard, and it plays by itself: a square wave that goes through the chord in eighths, strings out of a box, and nobody drums.
  {
    name: "the keyboard in the attic", kind: "vigil", meter: 4, bpm: [76, 84], modes: ["minor", "minor", "dorian"], to: ["phrygian", "dorian", "minor"],
    low: figure(4, "1:3 1:1"), hand: figure(4, "1:1/2 3:1/2 4:1/2 3:1/2 5:1/2 3:1/2 4:1/2 3:1/2"), bed: (way) => way,
    sung: { rhythms: [rows("2 1 1 | 3 1 | 3/2 1/2 2"), rows("3 1/2 1/2 | 2 2 | 1 1 2"), rows("3/2 1/2 2 | 3 1 | 2 1 1")], from: [1, 5, 3], top: 9 }, means: "sings",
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
    master: { room: 5, dark: 0.55 },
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
      first: haze("air", { level: -4, octave: 4, attack: 0.05, release: 0.35, open: 1.2, room: -5 }), second: organ("flute", { level: -7, octave: 5 }), bed: lute({ level: -5, octave: 3, pan: -0.2 }),
      wind: haze("strings", { level: -13 }), low: cello({ level: -7, octave: 2 }), drum: drums("hand", { level: -8, room: -7 }),
    },
    reach: { wind: [52, 71], low: [36, 50] }, master: { room: 5, dark: 0.45, size: 1.8 },
  },
  // Nobody has brought anything. Low men hold one note, others hum over it with their mouths shut, and somebody sings.
  {
    name: "those who only sing", kind: "crypt", meter: 4, bpm: [54, 60], tonics: ["d", "e", "f"], modes: ["dorian", "phrygian", "minor"], to: ["mixolydian", "phrygian", "minor", "dorian"], alone: true, under: "silent",
    bed: (way) => shut(leaning(way)), wide: (way) => opening(leaning(way), 4),
    sung: { rhythms: [rows("3 1 | 4 | 2 1 1"), rows("2 1 1 | 2 2 | 1 1 2"), rows("1 1 2 | 3 1 | 2 2")], from: [1, 1, 3], top: 7, low: 0, leap: 0.3 }, means: "sings", deep: 0, high: 8,
    ages: ["fifths", "plain", "sixths"], rules: { first: "graced settled breath five late", then: "landini graced settled water sequence" },
    forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "answer lost.4 | lost.4 years+3 | second lost.4 | lost.4 second" },
    says: { full: ["she sings it", "she sings it again"], second: "he has it from her", answer: "asked and answered", years: "abbot after abbot", both: "the old chant and the new, in one breath" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "one note", heat: 0.36, low: t.roots.how({ open: [-1, -0.6] }) }),
      lost: (t) => ({ name: "with their mouths shut", heat: 0.4, sings: "second", second: t.tune.how({ open: [-1] }), bed: shut(t.way), low: t.roots }),
      ends: () => ({ name: "one by one they stop", heat: 0.38, first: close.tune, bed: shut(close.way), low: roots(close.way), pace: [0.92, 0.7] }),
    }),
    players: {
      first: singer("alto", { level: -4, octave: 4, vowel: "a" }), second: singer("tenor", { level: -5, pan: -0.25, vowel: "o" }),
      bed: choir({ parts: ["alto", "tenor"], level: -9, vowel: "u" }), low: monks({ level: -4 }),
    },
    reach: { first: [53, 77], second: [48, 72], low: [36, 50], bed: [50, 69] }, master: { room: 6, dark: 0.4, size: 1.9 },
  },
  // A siege that somebody remembers: drums at half the pace, a bell that meant fire, brass out of a keyboard, and one trumpet, far off.
  {
    name: "they were at the wall", kind: "quest", meter: 4, bpm: [72, 78], tonics: ["f", "g", "a"], modes: ["minor", "phrygian"], to: ["dorian", "minor"],
    beat: hits({ bass: "X--x----X-----x-", snare: "----------oo----" }), roll: long("roll", 4), low: figure(4, "1:3/2 1:1/2 1:2"), bed: (way) => way,
    sung: { rhythms: [rows("3/2 1/2 2 | 3 1 | 1 1 2"), rows("2 3/2 1/2 | 2 2 | 1 1 1 1"), rows("3 1 | 2 2 | 3/2 1/2 2")], from: [1, 5, 1], leap: 1, top: 9 }, means: "sings", high: 9,
    ages: ["fifths", "plain", "plain"], rules: { first: "lifted sequence worn close", then: "trades bare mended graced settled" },
    forms: { song: "=opens.2 full mid lost more both.16 =ends.4", mid: "second | answer second? | second answer", more: "full | years+3 | second" },
    says: { full: ["what they blew over the gate", "nobody gave way"], second: "from the hill", answer: "from the wall, and from the hill", years: "a siege of many years", both: "the gate falls, and the call as it was" },
    scenes: ({ base, close }) => ({
      opens: (t) => ({ name: "the bell that meant fire", heat: 0.4, drum: t.beat, bell: toll(t.way, 4), bed: shut(t.way) }),
      second: (t) => ({ ...base.second(t), second: t.tune.means("rages") }),
      lost: (t) => ({ name: "smoke", heat: 0.44, sings: "first", first: t.tune.means("aches"), bed: shut(t.way), low: t.roots, drum: t.beat.only("bass") }),
      ends: () => ({ name: "who was left", heat: 0.36, first: close.tune.means("aches"), bed: shut(close.way), low: roots(close.way), pace: [0.92, 0.7] }),
    }),
    players: {
      first: pad({ level: -4, octave: 3, open: 2300, detune: 0.012, attack: 0.07, release: 0.3, room: -5 }), second: trumpet({ level: -8, room: -2 }),
      bed: choir({ parts: ["alto", "tenor"], level: -10, vowel: "o" }), low: strings("contrabass", { level: -5 }), bell: churchbell({ level: -11, octave: 3 }), drum: drums("march", { level: -5, room: -5 }),
    },
    reach: { first: [48, 77], second: [57, 88], bell: [53, 72] }, master: { room: 5.5, size: 1.9 },
  },
  // A comb of steel teeth in a box, a harp that breaks each chord, a child who hums and is nearly asleep. It is dark, and once it is light.
  {
    name: "a box for the cradle", kind: "hearth", meter: 3, bpm: [66, 74], modes: ["minor", "dorian", "minor"], to: ["major"], under: "along",
    low: figure(3, "1:3"), hand: figure(3, "1:1 3:1/2 4:1/2 5:1"), bed: (way) => way,
    sung: { rhythms: [rows("1 1 1 | 2 1 | 1 1/2 1/2 1"), rows("2 1 | 2 1 | 1 1 1"), rows("1 2 | 1 1 1 | 2 1")], from: [3, 5, 1], top: 9, low: -1 }, means: "sings", deep: -1, high: 9,
    ages: ["plain", "sixths", "plain"], rules: { first: "graced settled worn eased", then: "late mended close five twice" },
    forms: { song: "=opens.4 full mid lost more both.16 =ends.4", mid: "second | answer second | second answer", more: "full | years+3 | full years+3" },
    says: { full: ["the box is open", "the box, and somebody with it"], second: "a child knows the words", answer: "the box says it, the child says it after", years: "whose cradle it was before", both: "as it was sung to her, and as she sings it" },
    scenes: ({ base, close }) => ({
      opens: (t) => ({ name: "somebody winds it", heat: 0.36, first: t.tune.take(12), pace: [0.86, 1] }),
      lost: (t) => ({ name: "nearly asleep", heat: 0.4, sings: "second", second: t.tune.how({ open: [-1] }), bed: t.way, hand: t.hand, low: t.roots, pace: 0.94 }),
      both: (t) => { const all = base.both(t); return { ...all, second: saysLast(all.second, "sleep") }; },
      ends: () => ({ name: "it runs down", heat: 0.36, first: close.tune, bed: close.way, low: roots(close.way), pace: [0.85, 0.46] }),
    }),
    players: { first: musicbox({ level: -4, octave: 5, room: -8 }), second: singer("treble", { level: -6, octave: 4, vowel: "u" }), bed: haze("warm", { level: -11 }), hand: harp({ level: -8, octave: 3, pan: -0.25 }), low: lead({ level: -10, octave: 2, voices: 1, open: 300, cut: 35, room: -20, echo: -60 }) },
    reach: { first: [67, 101], second: [56, 84] }, master: { room: 4.4, dark: 0.45, size: 1.6 },
  },
  // A drum with a cloth on it, a bell, and reeds that change their chord twice a bar. Nobody walks fast.
  {
    name: "the king is carried out", kind: "procession", meter: 4, bpm: [58, 64], tonics: ["f", "g", "a"], modes: ["minor", "harmonic"], to: ["phrygian", "dorian", "major"],
    beat: hits({ bass: "X-------------x-", snare: "------oo--x---33" }), roll: long("roll", 4), low: figure(4, "1:2 1:2"), bed: (way) => way,
    sung: { rhythms: [rows("2 3/2 1/2 | 3 1 | 2 1 1"), rows("3 1 | 2 2 | 1 1 2"), rows("2 1 1 | 4 | 3/2 1/2 2")], from: [5, 1, 3], top: 9 }, means: "aches", high: 9,
    ages: ["full", "plain", "full"], rules: { first: "worn eased breath graced close", then: "landini graced settled sequence late" },
    forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "second lost.4 | lost.4 years+3 | lost.4 second | answer lost.4" },
    says: { full: ["a horn before him", "all the horns"], second: "one reed, behind him", answer: "those before, and those behind", years: "king after king", both: "what was played for his father, and this" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "the bell, and a drum with a cloth on it", heat: 0.38, drum: t.beat, bell: toll(t.way, 8), bed: softly(t.way) }),
      lost: (t) => ({ name: "for those who are not here", heat: 0.42, sings: "second", second: t.tune, bed: t.way, low: t.roots, pace: 0.94 }),
      ends: () => ({ name: "the stone", heat: 0.36, first: close.tune, bed: close.way, bell: toll(close.way, 8), low: roots(close.way), pace: [0.92, 0.66] }),
    }),
    players: {
      first: horn({ level: -3, octave: 3, ensemble: true }), second: oboe({ level: -5, pan: -0.25 }), bed: organ("reed", { level: -11, octave: 3 }),
      low: contrabass({ level: -4 }), bell: churchbell({ level: -8, octave: 3 }), drum: drums("march", { level: -4, room: -6 }),
    },
    reach: { first: [48, 77], second: [58, 88], bed: [48, 68], bell: [53, 72] }, master: { room: 5.5, dark: 0.5, size: 1.9 },
  },
  // Seven to the bar, slowly, and nobody at the keys. One hand goes round, the other says the tune, and behind them it is cold.
  {
    name: "a harpsichord with nobody at it", kind: "vigil", meter: 7, bpm: [90, 96], modes: ["minor", "phrygian"], to: ["dorian", "phrygian", "minor"],
    low: figure(7, "1:4 1:3"), hand: figure(7, "1:1 3:1 4:1 5:1 3:1 4:1/2 5:1/2 4:1"), wind: (way) => way,
    sung: { rhythms: [rows("2 1 1 3 | 4 3 | 1 1 2 3"), rows("1 1 2 3 | 4 2 1 | 2 2 3"), rows("3 1 2 1 | 4 3 | 2 1 1 3")], from: [1, 5, 3], top: 9 }, means: "shines",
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
    reach: { wind: [52, 71], hand: [48, 79] }, master: { room: 5, dark: 0.4, size: 1.7 },
  },
  // Iron on iron in a hall of stone, and all of them sing it, low, on bare fifths.
  {
    name: "under the mountain", kind: "crypt", meter: 4, bpm: [80, 88], tonics: ["e", "f", "g"], modes: ["dorian", "minor", "dorian"], to: ["minor", "mixolydian", "phrygian"],
    beat: hits({ floor: "X-------X-x-----", bell: "----X--x----X---" }), turn: hits({ floor: "X-x-", bell: "X-xx" }), low: figure(4, "1:2 1:1 3:1"), bed: (way) => way,
    sung: { rhythms: [rows("1 1 1 1 | 2 2 | 1 1 3/2 1/2"), rows("3/2 1/2 2 | 3/2 1/2 2 | 1 1 1 1"), rows("2 2 | 1 1 2 | 2 1 1")], from: [1, 1, 5], top: 8, low: -1, leap: 0.6 }, means: "sings", deep: -1, high: 9,
    ages: ["fifths", "fifths", "plain"], rules: { first: "landini eased breath mended close", then: "settled graced upbeat lifted twice" },
    forms: { song: "=opens.2 full mid lost more both.16 =ends.4", mid: "second | answer | second", more: "years+3 | full | second" },
    says: { full: ["all of them sing it", "all of them, and louder"], second: "a horn out of the next shaft", answer: "from shaft to shaft", years: "father and son", both: "what the first of them sang, and what they sing" },
    scenes: ({ base, close }) => ({
      // (Who swings a hammer does not sing it prettily.)
      full: (t, n) => ({ ...base.full(t, n), first: t.tune.means("tells") }),
      opens: (t) => ({ name: "hammers", heat: 0.4, drum: t.beat }),
      lost: (t) => ({ name: "a lamp goes out", heat: 0.42, sings: "first", first: t.tune.how({ open: [-1] }), bed: t.way, low: t.roots, pace: 0.95 }),
      ends: () => ({ name: "far up, the day", heat: 0.36, second: close.tune, bed: close.way, low: roots(close.way), pace: [0.95, 0.7] }),
    }),
    players: {
      first: choir({ parts: ["tenor", "bass"], singers: 4, level: -3, vowel: "o" }), second: horn({ level: -5, octave: 4, ensemble: true, pan: 0.2 }),
      bed: haze("warm", { level: -13 }), low: tuba({ level: -6, octave: 2 }), drum: drums("hall", { level: -5, room: -9, press: 0.2 }),
    },
    reach: { first: [48, 70], second: [58, 84], bed: [50, 69] }, master: { room: 5.5, dark: 0.5, size: 1.9 },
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
    reach: { first: [53, 88], second: [64, 100] }, master: { room: 6.5, dark: 0.35, size: 2 },
  },
  // Five to the bar: three steps and two, on foot, and in no hurry. A drum on a strap, a harp, a recorder, and a keyboard's breath behind them.
  {
    name: "three steps and two", kind: "procession", meter: 5, bpm: [84, 92], modes: ["dorian", "minor", "dorian"], to: ["minor", "phrygian", "dorian"],
    beat: hits({ frame: "X-----------x-----o-" }), low: figure(5, "1:3 1:2"), hand: figure(5, "1:1 3:1 4:1 2:1 4:1"), bed: (way) => way,
    sung: { rhythms: [rows("2 1 2 | 3 2 | 1 1 1 2"), rows("2 1 1 1 | 3 2 | 3/2 1/2 1 2"), rows("1 2 2 | 3 2 | 2 1 1 1")], from: [1, 3, 5] }, means: "sings",
    ages: ["plain", "fifths", "plain"], rules: { first: "twice lifted close mended worn eased", then: "upbeat sequence graced settled water" },
    forms: { song: "=opens.2 full mid lost.4 more both.16 =ends.4", mid: "second | answer | second", more: "years+3 | full | second" },
    says: { full: ["out of the town", "two of them, in step"], second: "another takes it up", answer: "one asks, one answers", years: "from village to village", both: "two roads come together" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "a drum on a strap", heat: 0.38, drum: t.beat, bed: t.way }),
      lost: (t) => ({ name: "rain", heat: 0.42, sings: "second", second: t.tune, hand: t.hand, bed: t.way, low: t.roots, pace: 0.94 }),
      ends: (t) => ({ name: "over the hill", heat: 0.36, first: close.tune, bed: close.way, low: roots(close.way), drum: t.beat, sweep: { drum: [0.8, 0.35] }, pace: [0.98, 0.8] }),
    }),
    players: {
      first: recorder({ level: -4, octave: 4 }), second: organ("flute", { level: -7, octave: 5 }), bed: haze("warm", { level: -10 }), hand: harp({ level: -6, octave: 3, pan: 0.25 }),
      low: lead({ level: -8, octave: 2, voices: 2, detune: 0.004, open: 360, cut: 35, room: -20, echo: -60 }), drum: drums("hand", { level: -8, room: -7 }),
    },
    master: { room: 4.5, dark: 0.45, size: 1.7 },
  },
  // Six bells toll one after another, from the highest to the lowest, slowly, and an organ holds its breath under them.
  {
    name: "six ropes", kind: "crypt", meter: 6, bpm: [82, 90], tonics: ["f", "g", "a"], modes: ["minor", "dorian", "phrygian"], to: ["dorian", "minor"],
    low: figure(6, "1:3 3:3"), hand: figure(6, "6:1 5:1 4:1 3:1 2:1 1:1"), bed: (way) => way,
    sung: { rhythms: [rows("2 1 3 | 3 3 | 1 1 1 3"), rows("3 2 1 | 4 2 | 2 2 2"), rows("2 2 2 | 3 3 | 2 1 3")], from: [5, 3, 1], top: 9 }, means: "sings", high: 9,
    ages: ["plain", "fifths", "plain"], rules: { first: "settled graced upbeat twice lifted", then: "sequence mended close landini trades" },
    forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "second lost.4 | lost.4 years+3 | answer lost.4 | lost.4 second" },
    says: { full: ["the organ under the tower", "with both hands"], second: "she sings it from the loft", answer: "the organ asks, she answers", years: "who has held these ropes", both: "every bell there is" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "rounds", heat: 0.38, hand: t.hand, bed: softly(t.way) }),
      lost: (t) => ({ name: "in the crypt under them", heat: 0.4, sings: "second", second: t.tune, bed: softly(t.way), low: t.roots, hand: t.hand.filter((e) => e.at % 6 === 0), pace: 0.95 }),
      ends: (t) => ({ name: "they let go of the ropes", heat: 0.36, first: softly(close.tune), bed: softly(close.way), hand: placed(t.figures.hand, close.way), pace: [0.95, 0.7] }),
    }),
    players: {
      first: organ("reed", { level: -7, octave: 3 }), second: singer("soprano", { level: -5, octave: 4, vowel: "a" }), bed: organ("flute", { level: -11, octave: 3 }),
      low: organ("pedal", { level: -10 }), hand: tubular({ level: -10, octave: 4, ring: 0.5, room: -6 }),
    },
    reach: { first: [48, 77], second: [58, 84], hand: [60, 91], low: [36, 52] }, master: { room: 6, dark: 0.45, size: 2 },
  },
  // Six again, but twice three, and slow: a boat that rocks. Water that swells and goes back, a guitar, an organ small enough to carry aboard.
  {
    name: "the last boat", kind: "quest", meter: 6, felt: 3, bpm: [150, 162], modes: ["dorian", "minor", "minor"], to: ["phrygian", "dorian", "minor"],
    beat: hits({ bass: "X-----o-----" }, 1 / 2), low: figure(6, "1:6"), bed: (way) => struck(way, "X-----------x-----------", 0.95), wind: (way) => way,
    sung: { rhythms: [rows("3 2 1 | 3 3 | 2 1 3"), rows("2 1 3 | 3 3 | 2 1 2 1"), rows("3 3 | 2 1 3 | 2 1 2 1")], from: [1, 5, 3], top: 9 }, means: "sings",
    ages: ["plain", "plain", "plain"], rules: { first: "graced sequence worn close lifted", then: "late mended upbeat settled" },
    forms: { song: "=opens.4 full mid lost more both.16 =ends.4", mid: "second | answer second | second answer", more: "years+3 | full years+3 | second years+3" },
    says: { full: ["out of the harbour", "no land any more"], second: "gulls", answer: "from boat to boat", years: "years at sea", both: "land, and the song they left with" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "water", heat: 0.38, drum: long("swell", 12), wind: t.way, bed: join(rest(12), struck(t.way, "X-----------x-----------", 0.95).slice(12, 24)) }),
      lost: (t) => ({ name: "no wind", heat: 0.42, sings: "second", second: t.tune, bed: struck(t.way, "X-----------------------"), low: t.roots, wind: t.way, pace: 0.94 }),
      ends: () => ({ name: "a lamp in a window", heat: 0.36, first: softly(close.tune), wind: close.way, bed: struck(close.way, "X-----------------------"), low: roots(close.way), pace: [0.92, 0.66] }),
    }),
    players: {
      first: organ("reed", { level: -7, octave: 4, pan: 0.1 }), second: flute({ level: -6, octave: 5, pan: -0.25 }), bed: nylon({ level: -5, octave: 3, pan: -0.2 }),
      low: organ("pedal", { level: -11 }), wind: haze("warm", { level: -13 }), drum: drums("march", { level: -8, room: -6 }),
    },
    reach: { wind: [52, 71], low: [36, 52] }, master: { room: 5, dark: 0.45, size: 1.8 },
  },
];

/** Whose song it is goes by its number: neighbours never share a character. */
export const character = (rand) => {
  const number = /\/(\d+)$/.exec(rand.seed)?.[1];
  return number ? CHARACTERS[(Number(number) + CHARACTERS.length - 1) % CHARACTERS.length] : rand.fork("character").pick(CHARACTERS);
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
  const { ends, ...own } = c.scenes({ rand, base, band, whole, close, key });
  // (It ends with the second half of the tune, as it was learnt.)
  return { ...base, ...own, ends: (t) => ({ over: close.way, key, ...ends(t) }) };
}

/** All of a song before it is a song: its character, and its scenes with everybody seated, each with who `tells` the tune in it. */
export function composed(rand) {
  const c = character(rand), { meter, kind, deep, high, ages, rules, low, hand, beat, sung: { rhythms, ...goes } } = c, bpm = rand.int(...c.bpm), key = `${rand.pick(c.tonics ?? TONICS)} ${rand.pick(c.modes)}`;
  const plan = planned(rand, c.forms, { meter, bpm }), tune = air(rand, { meter, rhythm: rand.pick(rhythms), ...goes }).means(c.means);
  const life = story(rand, { plan, lost: ["lost"], tune, meter, key, to: rand.pick(c.to), ages, rules, low, hand, beat, deep, high });
  const own = ways(meter), guest = visitor(rand), comes = (all) => (c.alone ? all : guest.comes(all, { key, beats: meter }));
  const sections = chronicle(rand, { plan, life, meter, comes, scenes: told(rand, c, { tune, life, key }), ways: [own.calls, own.breath, ...(c.roll ? [(from, to) => from.drum && to.heat > from.heat && leading(from, meter, { drum: c.roll })] : [])] });
  const players = c.alone ? c.players : { ...c.players, ...guest.players }, [, from, to] = guest.seats.guest ?? [], reach = { ...c.reach, ...(to && { guest: [Math.max(48, from), to] }) };
  const scenes = sections.map((scene) => ({ tells: scene.guest ? "guest" : scene.tells ?? "first", scene: housed(Object.fromEntries(Object.entries(scene).filter(([, x]) => x)), { key, meter, players, reach }) }));
  return { c, scenes, about: { title: NAMES.map((all) => rand.pick(all)).join(" "), kind, key, bpm, meter, players, master: { loud: 0, room: 4.2, dark: 0.45, size: 1.7, top: -2, ...c.master } } };
}

export default function dungeonSynth(rand) {
  const { about, scenes } = composed(rand);
  return song(about, function* () { for (const { scene } of scenes) yield scene; });
}
