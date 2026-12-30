// Dungeon synth. One tune a song, old enough that nobody knows who made it, and
// what becomes of it: each place it comes to has it from the one before, and
// tells it a little otherwise. At the end the oldest telling and the newest are
// sung together, and fit. Who tells it is a matter of character: a cheap
// keyboard in an attic, a table that is danced on, men under a mountain, a
// harpsichord that nobody sits at. There are twelve, each with its own bar, its own
// floor and its own way to say a chord, and twelve songs in a row are twelve places.
import { song, hits, inBars, join, rest, stack, beneath } from "../music/index.js";
import { rows } from "../music/counterpoint.js";
import { air, bones, counter, every, leading, long, transposed, ways } from "../music/old.js";
import { chronicle, dancing, housed, leaning, met, placed, planned, roots, story, struck } from "../music/dungeon-synth.js";
import { saysLast } from "../music/words.js";
import { visitor } from "../music/invented.js";
import { accordion, bassoon, bell, cello, choir, churchbell, contrabass, drums, flute, gaida, harp, harpsichord, haze, horn, lead, lute, monks, musicbox, nylon, oboe, organ, pad, recorder, singer, strings, theremin, trombone, trumpet, tuba, tubular, violin } from "../players/index.js";

const NAMES = [["the", "a", "beneath the", "beyond the", "within the", "last night at the", "songs of the"], ["sunken", "ninth", "silent", "candlelit", "forgotten", "winter", "raven's", "last", "mossy", "kingless", "drowned", "bramble", "iron", "hollow"], ["keep", "stair", "abbey", "well", "crown", "gate", "library", "road", "vault", "watchtower", "orchard", "ferry", "bell", "lantern"]];
const TONICS = ["c", "d", "e", "f", "g", "a"];

/** Two lines of a tune by one, and two by the other. */
const shared = (tune, meter) => [0, 1].map((k) => join(tune.slices(4).map((line, i) => (i % 2 === k ? line : rest(2 * meter)))));
/** What a hand or a foot does on the notes of a chord, from its lowest. */
const figure = (meter, text) => inBars(meter).notes(text).means("speaks");
const pizz = (line) => line.with({ tone: "pizz" });
/** Mouths that are shut, and those that open as a song goes home. */
const shut = (line) => line.how({ open: [-0.9] }), opening = (line, meter) => line.loop(16 * meter).how({ open: [-0.9, -0.6, 0, 0.3] });

/**
 * Whole characters. `beat`, `low` and `hand` are its ostinato, what the song goes on rewriting; `turn` is what ends every fourth bar of
 * the beat, `roll` what leads into more. `bed` is how its chords are said, `wide` how they are at the end. Of the tune: the
 * `rhythms` it may have (the bar it is known by, the one that answers, the one that climbs), where it begins (`from`) and how it goes.
 * `ages` are what is held under it, from the oldest to the newest, `to` the modes it may turn to, `rules` what is done to it.
 * `forms` are the scenes in their order, `says` what the usual ones are called, `scenes` those that are its alone: how it begins, how it is nearly lost and how it ends.
 */
export const CHARACTERS = [
  // One old keyboard in a cold room, and it plays by itself: a square wave that runs through the chord, strings out of a box, toms that are circuits.
  {
    name: "the keyboard in the attic", kind: "vigil", meter: 4, bpm: [86, 94], modes: ["minor", "minor", "dorian"], to: ["phrygian", "dorian", "minor"],
    beat: hits({ floor: "X-----X---------", tom: "----------x-x---" }), low: figure(4, "1:3/2 1:1/2 4:1 3:1"),
    hand: figure(4, "1:1/4 3:1/4 4:1/4 3:1/4 5:1/4 3:1/4 4:1/4 3:1/4 1:1/4 3:1/4 4:1/4 3:1/4 6:1/4 5:1/4 4:1/4 3:1/4"), bed: (way) => way,
    sung: { rhythms: [rows("1 1/2 1/2 2 | 3/2 1/2 2 | 1 1 1 1"), rows("3/2 1/2 1 1 | 2 2 | 1/2 1/2 1 1 1"), rows("2 1/2 1/2 1 | 3 1 | 1 1 3/2 1/2")], from: [1, 5, 3], top: 9 }, means: "sings", up: true,
    ages: ["plain", "plain", "full"], rules: { first: "worn mended five bare", then: "known lifted sequence water landini graced" },
    forms: { song: "=opens.2 full mid lost after both.16 =ends.4", mid: "second | answer second? | second answer", after: "years+3 | full | second years+3?" },
    says: { full: ["a tune on it", "the tune, with two fingers"], second: "the other sound it has", answer: "left hand, right hand", years: "winter after winter", both: "all its ages at once" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "it plays by itself", heat: 0.38, hand: t.hand, wind: t.roots }),
      lost: (t) => ({ name: "where the tape is thin", heat: 0.44, sings: "second", second: t.tune, first: bones(t.tune, 4).loud(0.6), bed: t.way, hand: t.hand.filter((e) => e.at % 1 === 0), low: t.roots, pace: [1, 0.94] }),
      ends: () => ({ name: "switched off", heat: 0.36, first: close.tune, bed: close.way, low: roots(close.way), pace: [0.95, 0.62] }),
    }),
    players: {
      first: lead({ shape: "square", level: -7, voices: 2, detune: 0.009, open: 2400, room: -6 }), second: pad({ level: -6, octave: 4, open: 2600, detune: 0.011, attack: 0.04, release: 0.25, room: -7 }),
      bed: haze("strings", { level: -9 }), hand: lead({ shape: "square", level: -12, octave: 3, voices: 1, open: 1700, fall: 0.14, room: -11, echo: -13, pan: -0.25 }), low: lead({ level: -7, octave: 2, voices: 1, open: 430, cut: 35, room: -30, echo: -60 }),
      bell: bell("glass", { level: -11, octave: 5 }), wind: haze("air", { level: -13, octave: 4 }), drum: drums("machine", { level: -8, room: -8 }),
    },
    reach: { second: [55, 84], bell: [67, 91] }, master: { room: 4, dark: 0.55 },
  },
  // A table, and people on it: claps and the flat of a hand, a bass that is plucked, a lute on the off-beats, a fiddle. Four to the bar.
  {
    name: "the table is danced on", kind: "hearth", meter: 4, bpm: [126, 136], modes: ["dorian", "mixolydian"], to: ["major", "mixolydian", "dorian"], lifts: true,
    beat: hits({ claps: "----X-------X-x-", conga: "x--x--x---x-x--x" }), turn: hits({ claps: "X-XX", conga: "x-xx" }), low: pizz(figure(4, "1:1 3:1 4:1 3:1")), bed: (way) => struck(way, "--x---x---x---x-", 0.5),
    sung: { rhythms: [rows("1/2 1/2 1/2 1/2 1 1 | 1/2 1/2 1 1 1 | 1/2 1/2 1/2 1/2 1/2 1/2 1"), rows("3/4 1/4 1/2 1/2 1 1 | 1 1/2 1/2 2 | 1/2 1/2 1 1/2 1/2 1"), rows("1 1/2 1/2 1/2 1/2 1 | 1 1 2 | 1/2 1/2 1/2 1/2 1 1")], from: [1, 3, 5], leap: 0.6 }, means: "shines",
    ages: ["plain", "full", "full"], rules: { first: "dance hymn graced close worn", then: "settled graced upbeat trades twice dance hymn" },
    forms: { song: "=opens.4 full go lost more both.16 =quicker =ends.4", go: "dance answer | second dance | answer second", more: "full dance | years+3 dance | dance years+3 | second full" },
    says: { full: ["a fiddle on the table", "two of them on the table"], second: "somebody has brought his pipes", answer: "the fiddle asks, the pipes answer", years: "one winter after another, at one table", both: "the tale, and the dance that was made of it" },
    scenes: ({ rand, band, whole, key, close }) => {
      const cell = rand.pick("reel", "strut");
      return {
        opens: (t) => ({ name: "feet and hands", heat: 0.46, drum: t.beat, low: join(rest(8), t.low.loop(16).skip(8)), bed: join(rest(8), struck(t.way, "--x---x---x---x-", 0.5).slice(8, 16)) }),
        dance: (t, n) => { const feet = dancing(t.tune, 4, cell).means("shines"); return { name: n ? "they dance again" : "they dance", heat: 0.92, sings: "second", second: feet, first: beneath(feet, t.way), ...band(t), pace: 1.05 }; },
        lost: (t) => ({ name: "too late to dance", heat: 0.44, sings: "first", first: t.tune, bed: struck(t.way, "X-------x-------", 0.9), low: pizz(t.roots), pace: [0.8, 0.88] }),
        quicker: (t) => ({ name: "once more, faster", heat: 0.96, over: whole.way, key, sings: "first", first: whole.young, second: whole.old, third: beneath(whole.young, whole.way), ...band(t, whole.way), pace: [1.06, 1.18] }),
        ends: () => ({ name: "the last cup", heat: 0.38, bed: struck(close.way, "X-------x-------", 0.9), first: close.tune, low: pizz(roots(close.way)), pace: [0.9, 0.66] }),
      };
    },
    players: { first: violin({ level: -4, pan: 0.2 }), second: gaida({ level: -7, pan: -0.3 }), third: recorder({ level: -8, octave: 5 }), bed: lute({ level: -3, octave: 3, pan: -0.2 }), low: contrabass({ level: -2 }), drum: drums("hand", { level: -6, room: -15 }) },
    reach: { second: [60, 86], third: [67, 93] }, master: { room: 1.6, dark: 0.4, size: 0.9 },
  },
  // Nobody has brought anything. Low men hold one note, others hum over it with their mouths shut, and somebody sings.
  {
    name: "those who only sing", kind: "crypt", meter: 4, bpm: [54, 60], tonics: ["c", "d", "e"], modes: ["dorian", "phrygian", "minor"], to: ["mixolydian", "phrygian", "minor", "dorian"], alone: true,
    bed: (way) => shut(leaning(way)), wide: (way) => opening(leaning(way), 4),
    sung: { rhythms: [rows("3 1 | 4 | 2 1 1"), rows("2 1 1 | 2 2 | 1 1 2"), rows("1 1 2 | 3 1 | 2 2")], from: [1, 1, 3], top: 7, low: -1, leap: 0.3 }, means: "sings", deep: -1, high: 8,
    ages: ["fifths", "plain", "sixths"], rules: { first: "graced settled breath five late", then: "landini graced settled water sequence" },
    forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "answer lost.4 | lost.4 years+3 | second lost.4 | lost.4 second" },
    says: { full: ["she sings it", "she sings it again"], second: "he has it from her", answer: "asked and answered", years: "abbot after abbot", both: "the old chant and the new, in one breath" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "one note", heat: 0.36, low: t.roots.how({ open: [-1, -0.6] }) }),
      lost: (t) => ({ name: "with their mouths shut", heat: 0.4, sings: "second", second: t.tune.how({ open: [-1] }), bed: shut(t.way), low: t.roots }),
      ends: () => ({ name: "one by one they stop", heat: 0.38, first: close.tune, bed: shut(close.way), low: roots(close.way), pace: [0.92, 0.7] }),
    }),
    players: {
      first: singer("alto", { level: -4, octave: 4, vowel: "a" }), second: singer("tenor", { level: -5, pan: -0.25, vowel: "o" }), third: singer("soprano", { level: -8, octave: 4, pan: 0.3, vowel: "a" }),
      bed: choir({ parts: ["alto", "tenor"], level: -9, vowel: "u" }), low: monks({ level: -4 }),
    },
    reach: { first: [53, 77], second: [48, 72], third: [60, 84], low: [36, 50], bed: [50, 69] }, master: { room: 6, dark: 0.4, size: 1.9 },
  },
  // They are at the wall: bows and drums ride one gallop, a bell that means fire, trumpets.
  {
    name: "they are at the wall", kind: "quest", meter: 4, bpm: [132, 142], modes: ["harmonic", "minor", "phrygian"], to: ["minor", "dorian", "major"], lifts: true,
    beat: hits({ bass: "X--xX---X--xX-x-", snare: "x-xxX-xxx-xxX-xx" }), turn: hits({ bass: "X-X-", snare: "33X4" }), roll: long("roll", 4),
    low: figure(4, "1:1/2 1:1/4 1:1/4 1:1/2 1:1/4 1:1/4 1:1/2 1:1/4 1:1/4 3:1/2 4:1/2").with({ tone: "spic" }), bed: (way) => struck(way, "X-xxX-xxX-xxX-x-", 0.6).with({ tone: "spic" }),
    sung: { rhythms: [rows("3/2 1/2 1/2 1/2 1 | 2 2 | 1 1 1 1"), rows("1 1/2 1/2 1 1 | 1 1 2 | 1/2 1/2 1 1/2 1/2 1"), rows("2 1/2 1/2 1 | 3 1 | 1 1 1/2 1/2 1")], from: [1, 5, 1], leap: 1, top: 10 }, means: "shines",
    ages: ["fifths", "plain", "full"], rules: { first: "lifted upbeat sequence worn close", then: "trades dance bare mended graced settled" },
    forms: { song: "=opens.4 full go lost more both.16 =ends.4", go: "second answer | answer second | second", more: "full years+3 | years+3 second | second full" },
    says: { full: ["trumpets over the gate", "nobody gives way"], second: "horns from the hill", answer: "from the wall, and from the hill", years: "a siege of many years", both: "the gate falls, and the call as it was" },
    scenes: ({ base, close }) => ({
      opens: (t) => ({ name: "the bell that means fire", heat: 0.5, drum: t.beat, bell: struck(t.way, "X-------X-------").roots(), second: join(rest(8), t.tune.take(8).means("rages")) }),
      second: (t) => ({ ...base.second(t), second: t.tune.means("rages") }),
      lost: (t) => ({ name: "smoke", heat: 0.5, sings: "second", second: t.tune.means("aches"), bed: t.way.with({ tone: "trem" }), low: t.roots.with({ tone: "trem" }), drum: t.beat.only("bass") }),
      ends: () => ({ name: "who is left", heat: 0.36, second: close.tune.means("aches"), bed: close.way, low: roots(close.way), pace: [0.8, 0.56] }),
    }),
    players: {
      first: trumpet({ level: -5, ensemble: true, pan: 0.15 }), second: horn({ level: -4, ensemble: true, pan: -0.25 }), third: trombone({ level: -7, octave: 3 }),
      bed: strings("viola", { level: -6, octave: 3 }), low: strings("contrabass", { level: -4 }), bell: churchbell({ level: -10, octave: 3 }), drum: drums("march", { level: -3, room: -10 }),
    },
    reach: { first: [57, 86], second: [48, 77], third: [48, 72], bed: [50, 71] }, master: { room: 3.4, size: 1.5 },
  },
  // A comb of steel teeth in a box, a harp that breaks each chord, a child who hums and is nearly asleep.
  {
    name: "a box for the cradle", kind: "hearth", meter: 3, bpm: [76, 84], modes: ["major", "mixolydian", "major"], to: ["dorian", "mixolydian", "minor"],
    low: figure(3, "1:3"), hand: figure(3, "1:1 3:1/2 4:1/2 5:1"), bed: (way) => way,
    sung: { rhythms: [rows("1 1 1 | 2 1 | 1 1/2 1/2 1"), rows("1 1/2 1/2 1 | 2 1 | 1 1 1"), rows("1 2 | 1 1 1 | 1/2 1/2 1 1")], from: [3, 5, 1], top: 9 }, means: "sings",
    ages: ["plain", "sixths", "plain"], rules: { first: "graced settled worn eased", then: "late mended close five twice" },
    forms: { song: "=opens.4 full mid lost more both.16 =ends.4", mid: "second | answer second | second answer", more: "full | years+3 | full years+3" },
    says: { full: ["the box is open", "the box, and somebody with it"], second: "a child knows the words", answer: "the box says it, the child says it after", years: "whose cradle it was before", both: "as it was sung to her, and as she sings it" },
    scenes: ({ base, close }) => ({
      opens: (t) => ({ name: "somebody winds it", heat: 0.36, first: t.tune.take(12), pace: [0.86, 1] }),
      lost: (t) => ({ name: "nearly asleep", heat: 0.4, sings: "second", second: t.tune.how({ open: [-1] }), bed: t.way, hand: t.hand, low: t.roots, pace: 0.94 }),
      both: (t) => { const all = base.both(t); return { ...all, second: saysLast(all.second, "sleep") }; },
      ends: () => ({ name: "it runs down", heat: 0.36, first: close.tune, bed: close.way, low: roots(close.way), pace: [0.85, 0.42] }),
    }),
    players: { first: musicbox({ level: -4, octave: 5 }), second: singer("treble", { level: -6, octave: 4, vowel: "u" }), bed: haze("warm", { level: -14 }), hand: harp({ level: -7, octave: 3, pan: -0.25 }), low: cello({ level: -9, octave: 2 }) },
    reach: { first: [72, 101], second: [57, 84], bed: [52, 71] }, master: { room: 2.6, dark: 0.35, size: 1.2 },
  },
  // A drum with a cloth on it, a bell, and reeds that change their chord twice a bar. Nobody walks fast.
  {
    name: "the king is carried out", kind: "procession", meter: 4, bpm: [58, 64], modes: ["minor", "harmonic"], to: ["phrygian", "dorian", "major"],
    beat: hits({ bass: "X-------------x-", snare: "------oo--x---33" }), roll: long("roll", 4), low: figure(4, "1:2 1:2"), bed: (way) => way,
    sung: { rhythms: [rows("2 3/2 1/2 | 3 1 | 2 1 1"), rows("3 1 | 2 2 | 1 1 2"), rows("2 1 1 | 4 | 3/2 1/2 2")], from: [5, 1, 3], top: 9 }, means: "aches",
    ages: ["full", "plain", "full"], rules: { first: "worn eased breath graced close", then: "landini graced settled sequence late" },
    forms: { song: "=opens.2 full mid both.16 =ends.4", mid: "second lost.4 | lost.4 years+3 | lost.4 second | answer lost.4" },
    says: { full: ["a horn before him", "all the horns"], second: "one reed, behind him", answer: "those before, and those behind", years: "king after king", both: "what was played for his father, and this" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "the bell, and a drum with a cloth on it", heat: 0.38, drum: t.beat, bell: every(t.way, 2) }),
      lost: (t) => ({ name: "for those who are not here", heat: 0.42, sings: "second", second: t.tune, bed: t.way, low: t.roots, pace: 0.94 }),
      ends: () => ({ name: "the stone", heat: 0.36, first: close.tune, bed: close.way, bell: every(close.way, 2), low: roots(close.way), pace: [0.92, 0.66] }),
    }),
    players: {
      first: horn({ level: -3, octave: 3, ensemble: true }), second: oboe({ level: -5, pan: -0.25 }), third: trumpet({ level: -9, pan: 0.3 }), bed: organ("reed", { level: -11, octave: 3 }),
      low: contrabass({ level: -4 }), bell: churchbell({ level: -8, octave: 3 }), drum: drums("march", { level: -4, room: -6 }),
    },
    reach: { first: [48, 77], second: [58, 86], third: [57, 86], bed: [48, 68], bell: [53, 72] }, master: { room: 5.5, dark: 0.5, size: 1.9 },
  },
  // Seven to the bar and nobody at the keys. Its left hand goes round, its right hand runs, and something in the air sings with it.
  {
    name: "a harpsichord with nobody at it", kind: "vigil", meter: 7, bpm: [196, 212], modes: ["harmonic", "hijaz"], to: ["minor", "phrygian"],
    low: figure(7, "1:2 3:2 4:2 3:1"), hand: figure(7, "1:1 4:1 3:1 5:1 4:1 6:1 5:1"),
    sung: { rhythms: [rows("1 1 1 1 1 1 1 | 2 2 2 1 | 1 1 1 1 2 1"), rows("2 1 1 1 1 1 | 2 2 3 | 1 1 1 1 1 1 1"), rows("1 1 2 1 1 1 | 4 3 | 2 1 1 1 1 1")], from: [1, 5, 8], top: 11 }, means: "shines",
    ages: ["plain", "plain", "plain"], rules: { first: "sequence graced twice lifted water", then: "trades settled mended water upbeat" },
    forms: { song: "=opens.4 full go lost more both.16 =ends.4", go: "runs second | answer runs | second runs", more: "runs second | years+3 runs | full years+3" },
    says: { full: ["its right hand", "it has four hands"], second: "something in the air has the tune", answer: "it asks, and the air answers", years: "whoever has sat here", both: "it plays against itself, as it was" },
    scenes: ({ base, close }) => {
      // (No key of it can be struck harder: when it gets out of hand there are more of them, the octave of the tune and whole chords on the one and the five. No guest is let in then.)
      const more = (scene, way) => ({ ...scene, first: stack(scene.first, scene.first.octave(1)), bed: struck(way, "X---------------X-----------", 0.9), low: scene.low.loud(1.25) });
      return {
        opens: (t) => ({ name: "it begins by itself", heat: 0.4, hand: t.hand, pace: [0.55, 1] }),
        both: (t) => { const all = base.both(t); return more(all, all.over); },
        runs: (t, n) => ({ ...more(base.full(t, 1), t.way), name: n ? "and faster" : "faster than anybody asked", heat: 0.92, bare: true, pace: n ? [1.04, 1.2] : [1, 1.14] }),
        lost: (t) => ({ name: "it listens", heat: 0.42, sings: "second", second: t.tune.means("aches"), hand: t.hand.filter((e) => e.at % 7 < 4), low: t.roots, pace: [0.8, 0.9] }),
        ends: () => ({ name: "a string breaks", heat: 0.38, first: close.tune, bed: close.way.loud(0.45), low: roots(close.way).loud(0.45), sweep: { first: [0.7, 0.3] }, pace: [1.1, 0.5] }),
      };
    },
    players: { first: harpsichord({ level: -5, stop: "full", octave: 4, pan: 0.2 }), second: theremin({ level: -8, octave: 4 }), hand: harpsichord({ level: -8, octave: 3, pan: -0.25 }), bed: harpsichord({ level: -7, octave: 3, stop: "lute" }), low: bassoon({ level: -5 }) },
    reach: { first: [53, 101], hand: [48, 79], low: [34, 50] }, master: { room: 3, dark: 0.3, size: 1.4 },
  },
  // Iron on iron in a hall of stone, and all of them sing it, low, on bare fifths.
  {
    name: "under the mountain", kind: "crypt", meter: 4, bpm: [80, 88], tonics: ["a", "c", "d"], modes: ["dorian", "minor", "dorian"], to: ["minor", "mixolydian", "phrygian"],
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
      ends: () => ({ name: "far up, the day", heat: 0.36, third: close.tune, bed: close.way, low: roots(close.way), pace: [0.95, 0.7] }),
    }),
    players: {
      first: choir({ parts: ["tenor", "bass"], singers: 4, level: -3, vowel: "o" }), second: trombone({ level: -5, octave: 3, ensemble: true, pan: 0.2 }), third: horn({ level: -7, octave: 4, pan: -0.3 }),
      bed: haze("warm", { level: -13 }), low: tuba({ level: -6, octave: 2 }), drum: drums("hall", { level: -5, room: -9, press: 0.2 }),
    },
    reach: { first: [48, 70], second: [48, 74], third: [55, 82], bed: [50, 69] }, master: { room: 5.5, dark: 0.5, size: 1.9 },
  },
  // Snow, and a sledge: small bells that never stop, saws as wide as the plain, in the middle of them a voice that moves, and a lead that wavers.
  {
    name: "the long ride", kind: "vigil", meter: 4, bpm: [64, 70], modes: ["minor", "dorian"], to: ["dorian", "minor", "major"],
    beat: hits({ tambourine: "x-o-x-o-x-o-x-o-", bass: "X---------x-----" }), low: figure(4, "1:4"), bed: leaning,
    sung: { rhythms: [rows("3 1 | 2 2 | 2 1 1"), rows("2 2 | 3 1 | 1 1 2"), rows("5/2 1/2 1 | 4 | 2 2")], from: [5, 1, 3], top: 9 }, means: "aches", up: true,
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
    reach: { second: [64, 93] }, master: { room: 6.5, dark: 0.35, size: 2 },
  },
  // Five to the bar: three steps and two. A drum with one skin, a harp, a recorder; on foot, and in no hurry.
  {
    name: "three steps and two", kind: "procession", meter: 5, bpm: [104, 114], modes: ["dorian", "mixolydian", "dorian"], to: ["major", "minor", "mixolydian"],
    beat: hits({ frame: "X-----x-x---X---x-o-" }), turn: hits({ frame: "x-xX" }), low: figure(5, "1:3 3:2"), hand: figure(5, "1:1 3:1 4:1 2:1 4:1"),
    sung: { rhythms: [rows("3/2 1/2 1 2 | 3 2 | 1 1 1 1 1"), rows("2 1 1 1 | 3 2 | 3/2 1/2 1 1 1"), rows("1 1 1 3/2 1/2 | 3 1 1 | 1 2 1 1")], from: [1, 3, 5] }, means: "sings",
    ages: ["plain", "fifths", "plain"], rules: { first: "twice lifted close mended worn eased", then: "upbeat sequence graced settled water" },
    forms: { song: "=opens.2 full mid lost more both.16 =ends.4", mid: "second | answer second | answer", more: "years+3 | full | second" },
    says: { full: ["out of the town", "two of them, in step"], second: "another takes it up", answer: "one asks, one answers", years: "from village to village", both: "two roads come together" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "a drum on a strap", heat: 0.4, drum: t.beat, hand: t.hand }),
      lost: (t) => ({ name: "rain", heat: 0.42, sings: "second", second: t.tune, hand: t.hand, low: t.roots, pace: 0.9 }),
      ends: (t) => ({ name: "over the hill", heat: 0.36, first: close.tune, hand: placed(t.figures.hand, close.way), low: roots(close.way), drum: t.beat, sweep: { drum: [0.8, 0.35] }, pace: [0.98, 0.8] }),
    }),
    players: { first: recorder({ level: -3, octave: 4 }), second: oboe({ level: -5, pan: -0.3 }), third: horn({ level: -9, octave: 3 }), hand: harp({ level: -4, octave: 3, pan: 0.25 }), low: cello({ level: -6, octave: 2 }), drum: drums("hand", { level: -6, room: -12 }) },
    reach: { first: [60, 91], second: [58, 86], third: [50, 74], low: [36, 50] }, master: { room: 2.2, dark: 0.35, size: 1.3 },
  },
  // Six bells go round, from the highest to the lowest, and under them a whole organ holds its breath.
  {
    name: "six ropes", kind: "crypt", meter: 6, bpm: [138, 150], modes: ["mixolydian", "dorian", "major"], to: ["minor", "dorian", "mixolydian"], lifts: true,
    low: figure(6, "1:3 3:3"), hand: figure(6, "6:1 5:1 4:1 3:1 2:1 1:1"), bed: (way) => way,
    sung: { rhythms: [rows("2 1 1 1 1 | 3 3 | 1 1 1 1 1 1"), rows("3 2 1 | 4 2 | 2 2 2"), rows("2 2 2 | 3 3 | 2 1 1 2")], from: [5, 3, 1] }, means: "sings",
    ages: ["plain", "fifths", "full"], rules: { first: "settled graced upbeat twice lifted", then: "sequence mended close landini trades" },
    forms: { song: "=opens.2 full mid lost more both.16 =ends.4", mid: "second | answer second | second answer", more: "full years+3 | years+3 | second years+3" },
    says: { full: ["the organ under the tower", "with both hands"], second: "she sings it from the loft", answer: "the organ asks, she answers", years: "who has held these ropes", both: "every bell there is" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "rounds", heat: 0.4, hand: t.hand }),
      lost: (t) => ({ name: "in the crypt under them", heat: 0.42, sings: "second", second: t.tune, bed: t.way, low: t.roots, hand: t.hand.filter((e) => e.at % 6 === 0), pace: 0.92 }),
      ends: (t) => ({ name: "they let go of the ropes", heat: 0.38, first: close.tune, bed: close.way, hand: placed(t.figures.hand, close.way), pace: [0.95, 0.6] }),
    }),
    players: {
      first: organ("reed", { level: -7, octave: 4 }), second: singer("soprano", { level: -5, octave: 4, vowel: "a" }), third: trumpet({ level: -9, pan: 0.25 }), bed: organ("flute", { level: -11, octave: 3 }),
      low: organ("pedal", { level: -10 }), hand: tubular({ level: -9, octave: 4, ring: 0.3, room: -7 }),
    },
    reach: { first: [55, 84], second: [60, 84], third: [57, 86], hand: [60, 91], bed: [50, 69], low: [36, 52] }, master: { room: 5, dark: 0.3, size: 1.9 },
  },
  // Six again, but twice three: a boat. Water that swells and goes back, a guitar with a lilt, a box of reeds that breathes.
  {
    name: "the last boat", kind: "quest", meter: 6, bpm: [158, 172], modes: ["dorian", "minor", "mixolydian"], to: ["major", "mixolydian", "dorian"], lifts: true,
    beat: hits({ bass: "X-----x-----", tambourine: "----x-----x-" }, 1 / 2), low: figure(6, "1:3 3:2 4:1"), bed: (way) => struck(way, "X-------x---X-------x---", 0.9),
    sung: { rhythms: [rows("2 1 2 1 | 3 3 | 1 1 1 2 1"), rows("3 2 1 | 2 1 3 | 2 1 2 1"), rows("1 1 1 3 | 2 1 3 | 1 1 1 1 1 1")], from: [1, 5, 3], top: 10 }, means: "sings",
    ages: ["plain", "plain", "full"], rules: { first: "graced sequence worn close lifted", then: "dance hymn late mended upbeat" },
    forms: { song: "=opens.4 full go lost more both.16 =ends.4", go: "second | answer second | second answer", more: "years+3 | full years+3 | second years+3" },
    says: { full: ["out of the harbour", "all sail"], second: "gulls", answer: "from boat to boat", years: "years at sea", both: "land, and the song they left with" },
    scenes: ({ close }) => ({
      opens: (t) => ({ name: "water", heat: 0.38, drum: long("swell", 12), wind: t.roots, bed: join(rest(12), struck(t.way, "X-------x---X-------x---", 0.9).slice(12, 24)) }),
      lost: (t) => ({ name: "no wind", heat: 0.42, sings: "second", second: t.tune, bed: struck(t.way, "X-----------------------"), low: t.roots, wind: t.roots, pace: 0.86 }),
      ends: () => ({ name: "a lamp in a window", heat: 0.36, first: close.tune, bed: struck(close.way, "X-----------X-----------"), low: roots(close.way), pace: [0.9, 0.6] }),
    }),
    players: {
      first: accordion({ level: -5, octave: 4, pan: 0.15 }), second: flute({ level: -5, octave: 5, pan: -0.25 }), third: violin({ level: -8, octave: 4 }), bed: nylon({ level: -3, octave: 3, pan: -0.2 }),
      low: contrabass({ level: -4 }), wind: haze("air", { level: -11, octave: 4 }), drum: drums("march", { level: -6, room: -10 }),
    },
    reach: { first: [55, 84], second: [62, 93] }, master: { room: 3, dark: 0.4, size: 1.5 },
  },
];

/** Whose song it is goes by its number: neighbours never share a character. */
export const character = (rand) => {
  const number = /\/(\d+)$/.exec(rand.seed)?.[1];
  return number ? CHARACTERS[(Number(number) + CHARACTERS.length - 1) % CHARACTERS.length] : rand.fork("character").pick(CHARACTERS);
};

/** The scenes of a character: those that all have, each by its own band, and those that are its alone. */
function told(rand, c, { tune, life, key }) {
  const { meter, says, players } = c, four = 4 * meter, mode = key.split(" ")[1], whole = met(tune, life.at(-1).tune, mode, meter);
  const last = c.lifts ? rand.pick(key, key, transposed(key, 2)) : key, close = { way: whole.way.skip(four), tune: tune.skip(four) };
  /** All who are under a tune, on the chords of a telling or on others. */
  const band = (t, way) => ({
    low: c.low ? (way ? placed(t.figures.low, way, { low: true }) : t.low) : roots(way ?? t.way), hand: c.hand && (way ? placed(t.figures.hand, way) : t.hand),
    bed: way && c.wide ? c.wide(way) : c.bed?.(way ?? t.way), drum: c.turn ? join(t.beat.loop(four).take(four - c.turn.len), c.turn) : t.beat,
  });
  const base = {
    full: (t, n) => ({ name: says.full[n ? 1 : 0], heat: n ? 0.84 : 0.74, sings: "first", first: t.tune, second: n ? beneath(t.tune, t.way) : null, ...band(t) }),
    second: (t) => ({ name: says.second, heat: 0.8, sings: "second", second: t.tune, first: counter(rand, t.tune, t.way, t.key.split(" ")[1], { meter, up: c.up }).means("speaks").loud(0.8), ...band(t) }),
    // (Who has half of a tune cannot give it to a guest.)
    answer: (t) => { const [asks, answers] = shared(t.tune, meter); return { name: says.answer, heat: 0.78, bare: true, first: asks, second: answers, ...band(t) }; },
    years: (t) => { const [here, there] = shared(t.tune, meter); return { name: says.years, heat: 0.82, bare: true, second: here, first: there, ...band(t), pace: [1, 1.05] }; },
    // Each has one telling, and then the other's.
    both: (t) => {
      const { old, young, way } = whole;
      return { name: says.both, heat: 1, over: way, key: last, sings: "first", first: join(old, young), second: join(young, old), third: players.third && join(rest(2 * four), beneath(old, way)), ...band(t, way), bell: players.bell && every(way, 2) };
    },
  };
  const { ends, ...own } = c.scenes({ rand, base, band, whole, close, key });
  // (It ends with the second half of the tune, as it was learnt.)
  return { ...base, ...own, ends: (t) => ({ over: close.way, key, ...ends(t) }) };
}

export default function dungeonSynth(rand) {
  const c = character(rand), { meter, kind, deep, high, ages, rules, low, hand, beat, sung: { rhythms, ...goes } } = c, bpm = rand.int(...c.bpm), key = `${rand.pick(c.tonics ?? TONICS)} ${rand.pick(c.modes)}`;
  const plan = planned(rand, c.forms, { meter, bpm }), tune = air(rand, { meter, rhythm: rand.pick(rhythms), ...goes }).means(c.means);
  const life = story(rand, { plan, lost: ["lost"], tune, meter, key, to: rand.pick(c.to), ages, rules, low, hand, beat, deep, high });
  const own = ways(meter), guest = visitor(rand), comes = (all) => (c.alone ? all : guest.comes(all, { key, beats: meter }));
  const sections = chronicle(rand, { plan, life, meter, comes, scenes: told(rand, c, { tune, life, key }), ways: [own.calls, own.breath, ...(c.roll ? [(from, to) => from.drum && to.heat > from.heat && leading(from, meter, { drum: c.roll })] : [])] });
  const players = c.alone ? c.players : { ...c.players, ...guest.players }, [, from, to] = guest.seats.guest ?? [], reach = { ...c.reach, ...(to && { guest: [Math.max(48, from), to] }) };
  const seats = sections.map((scene) => housed(Object.fromEntries(Object.entries(scene).filter(([, x]) => x)), { key, meter, players, reach }));
  return song({ title: NAMES.map((all) => rand.pick(all)).join(" "), kind, key, bpm, meter, players, master: { loud: 0, room: 4.2, dark: 0.45, size: 1.7, top: -2, ...c.master } }, function* () { yield* seats; });
}
