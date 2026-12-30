// Living. A tune, and somebody thinking about it. All of them have it by the fifth bar, as it
// is; then every eight bars it is something else, and the beat learns from it what it did.
// Once he asks: the bars as they were, the bars as they might be; and those who have to
// play it answer one by one, with the new one who is for it, with the old one who is not.
// The rules by which it goes are turned round, and what was added goes. The tune becomes two,
// and they fit. Then it comes home as it was, and what became of it is sung over it.
// Who plays, how fast, in what metre and how it begins is a matter of character: there are twelve, and twelve songs in a row are twelve bands. Each has three nights.
import { answers, chords, hits, join, kicked, notes, readKey, rest, riff, song, stack, stomped, tape } from "../music/index.js";
import { SAYS, cut, fits, heard, hook, keyUp } from "../music/cut.js";
import { sour } from "../music/heavy.js";
import { JUDGES, MOVES, STROKES, beside, differ, grates, mind, onGrid, retimed, seated, spoken, yielding } from "../music/living.js";
import { visitor } from "../music/invented.js";
import { best } from "../music/compose.js";
import { chordAt } from "../music/phrase.js";
import { turns } from "../music/random.js";
import { mod } from "../music/time.js";
import { accordion, acid, balafon, bandoneon, bass, bassoon, bell, cello, choir, clarinet, clavinet, clean, contrabass, drums, epiano, erhu, flute, glockenspiel, guitar, harp, haze, horn, kanun, kora, lead, lute, marimba, musicbox, ney, nylon, oboe, organ, oud, piano, pluck, recorder, reese, stab, steelpan, strings, sub808, sweeps, tambura, tonewheels, trombone, trumpet, tuba, vibraphone, viola, violin, voice, xylophone } from "../players/index.js";

// ---- How it may go ----
const STORY = {
  gains: ["ask kept", "kept ask kept", "ask kept kept", "kept ask kept kept"],
  two: ["parted met"],
  turns: ["turned", "turned born", "turned kept born", "turned born kept"],
};

// ---- What a hand does ----
const also = (name, ...to) => ({ name, from: "?x", to });
/** Strokes that only some know: who cuts a tape, who stands with a riff, who has a machine, who has skins, who counts. */
const KNOWS = {
  knife: [also("turns a beat round", "other", "?x", "flips", ["one of", 1, 2, 3]), also("falls an octave", "other", "?x", "sinks", ["one of", 1, 3], ["one of", -12, -5, 5]), also("tears the last beat", "sticks", "?x", ["one of", 1 / 2, 1]), also("tears every bar", "each", "?x", "stutters", 3, ["one of", 2, 4])],
  iron: [also("opens a hole", "each", "?x", "shuts", ["one of", 1, 2, 3]), also("falls to half its pace", "half", "?x"), also("begins elsewhere", "late", "?x", ["one of", 3 / 4, 5 / 4, 7 / 4])],
  machine: [also("rolls in threes", "other", "?x", "stutters", ["one of", 1, 3], ["one of", 3, 6]), also("falls to half its pace", "half", "?x")],
  skin: [also("leans over the bar", "late", "?x", ["one of", 1 / 2, 3 / 2]), also("claps for two", "other", "?x", "stutters", 2, 3)],
  clock: [also("is a stroke later", "late", "?x", ["one of", 1 / 4, 1 / 2]), also("drops a stroke", "each", "?x", "shuts", ["one of", 1, 3])],
};
/** A low line on the chords there are. */
const grounded = (low, way) => low.loop(32).map(({ over, ...e }) => ({ ...e, degree: chordAt(way, e.at)[0] + e.degree - 1 }));
/** Chords struck in a rhythm, each left to ring until the next. */
const rung = (way, when) => way.struck(when).map((e, i, all) => ({ ...e, dur: (all[i + 1]?.at ?? way.len).minus(e.at) }));
/** The notes of a chord in an order, that order begun so many strokes ahead. */
const round = (way, step, order, ahead = 0) => way.arp(step, order.map((_, i) => order[(i + ahead) % order.length])).means("speaks");

// ---- Metres ----
/** The tune is thought of in fours, and told in what a song walks in: the eight halves of its bar, how long each is. */
const EVEN = Array(8).fill(1 / 2);
/** Two long steps and two short ones; and a cradle: long, short, long, short. */
const LIMPS = [1, 1 / 2, 1, 1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2], ROCKS = [1 / 2, 1 / 2, 1 / 4, 1 / 4, 1 / 2, 1 / 2, 1 / 4, 1 / 4];

const PHASES = [0, 2, 4, 1, 3, 2, 5, 1];
/**
 * Whole characters. `beat` is two bars that are its own and `low` four, on their chords; what `fills` its lines, two beats; the `strokes` it knows.
 * `home` are chords it may come from, with a true fifth on each in all its `modes`; `says` the rhythms of its tune, `tales` what happens to it between the first time and the last. `seats` are those who
 * play a line, each with his lowest and highest note (the `low` one plays an octave more when he is asked). How the `bed` has its chords, and what else somebody `plays`; or somebody else than a
 * drummer has the `beats`. `opens` says `who` of them begins, `ends` who is left, and `cools` who of those is heard as through a door. Whether the beat goes on (`keeps`) while they are asked, whether three
 * hum there (`hums`), and whether there is `air`: what rises and falls. A `meter` other than four has its `halves`.
 * And its `takes`, the same band on other nights: each says only what is not as it was, but for how the `bed` has its chords and who `cools`, which it says or has not. `tells` is what who has the tune is called, a `*` in how it begins.
 */
export const CHARACTERS = {
  // Two mallets on one figure of eight. With each thought the second is a stroke later; at the end they are one again. Under them a reed that taps, and no backbeat at all.
  "the loom": {
    bpm: [126, 134], tonics: ["d", "e", "f", "g"], modes: ["dorian", "mixolydian"], home: [chords`i | IV | i | VII`, chords`i | v | VII | IV`], says: "broad", tales: ["kept gains two turns", "kept gains turns two"], keeps: true,
    beat: hits({ rim: "x--x--x---x-x--- x--x--x-x--x----", foot: "--x---x---x---x-", kick: "x--------------- ------x---------" }), fills: [hits({ rim: "x-xx-x--" }), hits({ rim: "x--x-xx-", tom: "----x---" })], strokes: KNOWS.clock,
    low: notes`^1:1/2 ^1:1/2 -:1/2 ^5:1/2 -:1/2 ^1:1/2 ^1:1/2 -:1/2 | ^1:1/2 -:1/2 ^1:1/2 ^5:1/2 -:1/2 ^1:1/2 -:1/2 ^8:1/2`.with({ tone: "stac" }), means: "speaks",
    seats: { low: [bassoon({ level: -4 }), 34, 55], tune: [clarinet({ level: -3 }), 50, 91], other: [harp({ level: -5 }), 43, 98], second: [oboe({ level: -7 }), 58, 88], mallets: [marimba({ level: -4, octave: 3, pan: -0.4 }), 45, 84], twin: [vibraphone({ level: -7, octave: 3, motor: 0, pan: 0.4 }), 53, 89] },
    players: { beat: drums("studio", { level: -10 }), bed: strings("viola", { level: -14, octave: 3, players: 4 }) },
    plays: ({ way, n }) => ({ mallets: round(way, 1 / 4, PHASES), twin: round(way, 1 / 4, PHASES, n) }),
    opens: { name: "a figure of eight", bars: 4, heat: 0.38, who: ["mallets"] }, ends: ["tune", "mallets", "twin"],
    takes: [
      { beat: hits({ rim: "x---x-x-x---x-x- x-x---x-x-x---x-", foot: "x---x---x---x---", tom: "--------------x- ------x---------", kick: "x-----------x--- ----------x-----" }),
        low: notes`^1:1/2 -:1/2 ^1:1/2 -:1/2 ^8:1/2 ^1:1/2 -:1/2 ^5:1/2 | -:1/2 ^1:1/2 -:1/2 ^1:1/2 ^5:1/2 -:1/2 ^1:1/2 ^8:1/2`.with({ tone: "stac" }),
        opens: { name: "two who begin together", bars: 2, heat: 0.4, who: ["mallets", "twin"] }, tales: ["two kept gains turns", "two kept kept ask kept turned"], ends: ["tune", "twin"],
        seats: { tune: [flute({ level: -3 }), 60, 93], other: [kora({ level: -5 }), 45, 88], second: [clarinet({ level: -7 }), 50, 86], mallets: [piano({ level: -7, octave: 3, pan: -0.4 }), 45, 84], twin: [piano({ level: -8, octave: 3, pan: 0.4 }), 45, 84] },
        bed: (way) => rung(way, "x---------x-----"), plays: ({ way, n }) => ({ mallets: round(way, 1 / 4, [0, 3, 1, 4, 2, 4, 1, 3]), twin: round(way, 1 / 4, [0, 3, 1, 4, 2, 4, 1, 3], n) }) },
      { beat: hits({ rim: "--x--x--x-x--x-- --x--x-x--x--x--", foot: "----x-------x---", kick: "x-----x--------- --------x-------" }),
        low: notes`^1:1/2 ^1:1/2 ^1:1/2 -:1/2 ^5:1/2 ^5:1/2 -:1 | ^1:1/2 ^1:1/2 -:1/2 ^8:1/2 -:1 ^5:1/2 ^1:1/2`.with({ tone: "stac" }),
        opens: { name: "somebody taps", bars: 2, heat: 0.5, who: ["beat", "low"] }, tales: ["ask kept kept turns two", "ask kept kept two kept turns"], ends: ["tune", "low", "mallets"],
        seats: { tune: [violin({ level: -3 }), 55, 96], other: [vibraphone({ level: -6 }), 53, 89], second: [flute({ level: -7 }), 60, 88], mallets: [balafon({ level: -5, octave: 3, pan: -0.4 }), 48, 84], twin: [marimba({ level: -5, octave: 3, pan: 0.4 }), 48, 84] },
        players: { bed: organ("flute", { level: -15, octave: 3 }) }, cools: { bed: [0.7, 0.4] }, bed: (way) => rung(way, "x-----x-----x---"), plays: ({ way, n }) => ({ mallets: round(way, 1 / 4, [0, 1, 2, 4, 3, 1, 2, 3]), twin: round(way, 1 / 4, [0, 1, 2, 4, 3, 1, 2, 3], n) }) },
    ],
  },
  // Guitars and feet are one, dry and shut, and the riff goes where the chords go; far over it one string that weeps.
  "the anvil": {
    bpm: [96, 104], tonics: ["e", "f", "f#", "g"], modes: ["phrygian", "minor"], home: [chords`i | i | VI | VII`, chords`i | VI | iv | i`], says: "broad", tales: ["gains turns two", "turned gains two"], air: true, hums: true, tells: "one string",
    beat: hits({ snare: "--------X------- --------X-----o-", china: "X---x---x---x---" }), fills: [hits({ snare: "x-xx----", tom: "----xx--", floor: "------Xx" }), hits({ snare: "-X---X--" }), hits({ snare: "xxxxX---", china: "----X---" })], strokes: KNOWS.iron,
    low: [riff("0--x0.x.0--x5-7- 0--x0.x.xx0-7-5- 0--x0.x.0--x5-7- 0---x.x.c---7---"), riff("0-xx7-x0-xx5-x0- xx7-x0-xx5-x0-.. 0-xx7-x0-xx5-x0- 0-----..5---7---")],
    beats: ({ beat, low }) => stack(stomped(low), beat).means("locks"),
    seats: { low: [bass({ level: -5 }), 28, 47], iron: [guitar("thall", { level: 1, cut: 105 }), 28, 47], wall: [guitar("wall", { level: -1, octave: 2, cut: 125 }), 40, 59], tune: [erhu({ level: -4, octave: 4 }), 62, 93], other: [cello({ level: -5, octave: 3 }), 43, 76], second: [horn({ level: -6, octave: 4 }), 45, 74] },
    players: { beat: drums("press", { level: -4 }), bed: haze("strings", { level: -13 }) },
    plays: ({ low, n }) => ({ iron: low, ...(n % 2 === 0 && { wall: low }) }),
    opens: { name: "* over nothing", bars: 4, heat: 0.38, who: ["tune", "bed"] }, ends: ["tune", "bed"],
    takes: [
      { beat: hits({ snare: "--------X---o--- --------X-------", ride: "x-x-x---x-x-x---" }), low: riff("0--0x--7--0x--5- 0--0x--7--c---7- 0--0x--7--0x--5- 0-----7---5---x-"),
        opens: { name: "feet before hands", bars: 2, heat: 0.6, who: ["beat", "low"] }, tales: ["kept two ask kept turned", "kept turned ask kept two"], ends: ["tune"],
        seats: { tune: [horn({ level: -2, octave: 4 }), 45, 77], other: [viola({ level: -5 }), 50, 86], second: [strings("violin", { level: -8, players: 3 }), 55, 93] }, tells: "a horn",
        players: { bed: strings("cello", { level: -13, players: 4 }) }, bed: (way) => rung(way, "x-------x-------"), plays: ({ low }) => ({ iron: low, wall: low }) },
      { beat: hits({ snare: "--------X------- --------X--X----", hat: "x---x-x-x---x-x-", china: "---------------- X---------------" }), low: riff("0-.0-.0-.7-.0-5- 0-.0-.0-.5-.xx0- 0-.0-.0-.7-.0-5- 0---7---5---7---"),
        opens: { name: "the pick before the blow", bars: 2, heat: 0.5, who: ["iron"] }, tales: ["ask kept turned two", "ask kept kept two turned"], ends: ["tune", "bed"],
        seats: { tune: [viola({ level: -2 }), 48, 88], other: [clarinet({ level: -5 }), 50, 88] }, tells: "one string",
        players: { bed: organ("principal", { level: -15, octave: 3 }) }, cools: { bed: [0.7, 0.4] }, bed: (way) => rung(way, "x-----------x---") },
    ],
  },
  // A room with five people in it who can hear each other breathe. Nobody drums: a viola is plucked, and it rocks like a boat.
  "the parlour": {
    bpm: [86, 94], meter: 3, halves: ROCKS, tonics: ["c", "d", "g", "a"], modes: ["minor"], home: [chords`i | iv | VI | v`, chords`i | VI | III | VII`], says: "sung", tales: ["two gains turns", "two kept gains turned"], keeps: true, tells: "an oboe",
    beat: notes`^1:1 ^5:1/2 ^3:1/2 ^8:1 ^5:1 | ^1:1 ^5:1 ^3:1 ^5:1/2 ^3:1/2`.with({ tone: "pizz" }), beats: ({ beat, way }) => grounded(beat, way).means("speaks"), strokes: KNOWS.clock,
    low: notes`^1:2 ^5:2 | ^1:3 ^3:1 | ^1:2 ^8:2 | ^3:2 ^5:2`, means: "speaks",
    seats: { beat: [viola({ level: -5 }), 48, 76], low: [cello({ level: -5, octave: 2 }), 36, 57], tune: [oboe({ level: -3 }), 58, 89], other: [violin({ level: -5 }), 55, 93], second: [flute({ level: -7 }), 60, 88] },
    players: { bed: piano({ level: -9, octave: 4, room: -12 }) }, bed: (way) => rung(way, "x---x---x-----x-"), master: { room: 1.8 },
    opens: { name: "* tunes the room", bars: 4, heat: 0.38, who: ["tune"] }, ends: ["tune", "beat"],
    takes: [
      { beat: notes`^1:1/2 ^5:1/2 ^8:1 ^5:1/2 ^8:1/2 ^3:1 | ^1:1/2 ^5:1/2 ^8:1 ^3:1 ^5:1`.with({ tone: "pizz" }), low: notes`^1:3 ^5:1 | ^1:2 ^3:2 | ^1:3 ^5:1 | ^5:2 ^3:1 ^1:1`,
        opens: { name: "fingers on a string", bars: 2, heat: 0.5, who: ["beat"] }, tales: ["kept ask kept turns two", "kept gains two turned"], ends: ["tune", "bed"],
        seats: { tune: [violin({ level: -3 }), 55, 95], other: [oboe({ level: -5 }), 58, 88], second: [clarinet({ level: -7 }), 50, 86] }, tells: "a violin",
        players: { bed: harp({ level: -8 }) }, bed: (way) => rung(way, "x-------x---x---") },
      { beat: notes`^1:1 -:1 ^5:1 ^8:1 | ^3:1 ^5:1 ^8:1/2 ^5:1/2 ^3:1`.with({ tone: "pizz" }), low: notes`^1:4 | ^1:2 ^5:1 ^3:1 | ^1:4 | ^1:2 ^5:2`,
        opens: { name: "they sit down", bars: 4, heat: 0.4, who: ["bed", "low"] }, tales: ["ask kept two kept turns", "ask kept kept turned two"], ends: ["tune", "low"],
        seats: { tune: [flute({ level: -3 }), 60, 93], other: [clarinet({ level: -5 }), 50, 88], second: [violin({ level: -7 }), 55, 90] }, tells: "a flute",
        players: { bed: nylon({ level: -6, octave: 3 }) }, bed: (way) => rung(way, "x---x-x-----x-x-") },
    ],
  },
  // A floor that lights up. Four feet to the bar, organs off the beat, and a bass that answers each foot.
  "the glass floor": {
    bpm: [122, 126], tonics: ["f", "g", "a", "c"], modes: ["minor", "dorian"], home: [chords`i7 | i7 | iv7 | v7`, chords`i7 | VII | v7 | iv7`], says: "holes", tales: ["kept kept gains turned two", "kept gains turned born two"], keeps: true, air: true,
    beat: hits({ kick: "X---X---X---X---", clap: "----X-------X---", open: "--x---x---x---x-", hat: "xx-xxx-xxx-xxx-x", perc: "---x--x----x--x- -x---x--x--x----" }), fills: [hits({ kick: "X---X---", clap: "----X-xx" }), hits({ kick: "X---X---", snare: "--x-x-x4", clap: "----X---" }), hits({ kick: "X---X---", tom: "x--x--x-", clap: "----X---" })], strokes: KNOWS.clock,
    low: notes`-:1/2 ^1:1/2 -:1/2 ^1:1/4 ^8:1/4 -:1/2 ^1:1/2 -:1/4 ^7:1/4 ^8:1/2 | -:1/2 ^1:1/2 -:1/2 ^1:1/4 ^8:1/4 -:1/2 ^5:1/2 -:1/2 ^7:1/2`,
    seats: { low: [acid({ level: -6, res: 0.45, open: 420, echo: -60 }), 33, 54], tune: [voice("oh", { level: -4, octave: 4 }), 55, 81], other: [epiano({ level: -5 }), 48, 88], second: [strings("violin", { level: -9, players: 3 }), 55, 93] },
    players: { beat: drums("tight", { level: -3 }), bed: stab("organ", { level: -8 }) }, bed: (way) => way.struck("---x--x----x--x-"),
    opens: { name: "the lights go on", bars: 4, heat: 0.55, who: ["beat", "bed"] }, ends: ["tune"],
    takes: [
      { beat: hits({ kick: "X---X---X---X---", clap: "----X-------X--- ----X-------X--x", open: "------x-------x-", hat: "x-x-x-x-x-x-x-xx", rim: "--x--x--x--x--x- ---x--x--x--x---" }),
        low: notes`^1:1/4 -:1/4 ^1:1/2 -:1/2 ^8:1/2 -:1/2 ^1:1/4 ^1:1/4 -:1/2 ^7:1/2 | ^1:1/4 -:1/4 ^1:1/2 -:1/2 ^8:1/2 -:1/2 ^5:1/2 -:1/2 ^7:1/2`,
        opens: { name: "four feet in the dark", bars: 4, heat: 0.5, who: ["beat", "low"] }, tales: ["kept two kept gains turns", "gains kept two turns"], ends: ["tune", "bed"],
        seats: { tune: [epiano({ level: -3 }), 48, 88], other: [pluck({ level: -6, octave: 4 }), 48, 88] }, players: { bed: piano({ level: -7 }) }, bed: (way) => way.struck("x--x--x---x--x--") },
      { beat: hits({ kick: "X---X---X---X--- X---X---X---X-x-", clap: "----X-------X---", hat: "--x---x---x---x-", perc: "x--x--x-x--x--x- --x--x--x--x-x--", snap: "------x--------- ------x--x------" }),
        low: notes`^1:3/4 -:3/4 ^1:1/2 ^8:1/4 -:1/4 ^5:1/2 -:1/2 ^7:1/2 | ^1:3/4 ^1:1/4 -:1/2 ^8:1/2 -:1/2 ^5:3/4 ^7:1/4 -:1/2`,
        opens: { name: "somebody at the keys", bars: 2, heat: 0.5, who: ["bed", "low"] }, tales: ["ask kept kept two kept turned", "kept ask kept turned born two"], ends: ["tune"],
        seats: { tune: [trumpet({ level: -4 }), 55, 84], other: [marimba({ level: -6 }), 50, 88], second: [clarinet({ level: -7 }), 50, 86] }, players: { bed: tonewheels({ level: -9 }) }, cools: { bed: [0.7, 0.4] }, bed: (way) => way.struck("--x---x---x---x-") },
    ],
  },
  // A break on tape, and a knife that never cuts it twice the same; a violin that has all the time there is over it.
  "the knife": {
    bpm: [166, 174], tonics: ["e", "f", "g", "a"], modes: ["minor", "dorian"], home: [chords`i | v | VII | iv`, chords`i | III | VII | iv`], says: "sung", tales: ["kept kept kept gains two turns", "kept kept two gains turns kept"], air: true,
    beat: cut(tape(hits({ kick: "X--x--x----x--x- X-----x--xx-----", snare: "----X--o-o--X--- ----X--o--o-X-oo", hat: "x-x-x-x-x-xxx-x-" }), "break", { bpm: 138, worn: 0.5 }), "ab cd ef gh ij kl mn op"), strokes: KNOWS.knife,
    beats: ({ beat }) => join(beat.take(28), MOVES.stutters.make(null, beat.skip(28), 3, 4)),
    low: notes`^1:3/2 -:1/2 ^1:1 ^5:1 | ^1:5/2 -:1/2 ^3:1 | ^1:3/2 -:1/2 ^1:1 ^5:1 | ^1:2 -:1/2 ^7:1/2 ^5:1`,
    seats: { low: [reese({ level: -8 }), 28, 47], tune: [violin({ level: -3 }), 55, 98], other: [clean({ level: -6 }), 45, 88], second: [cello({ level: -7, octave: 3 }), 45, 76] },
    players: { beat: drums("break", { level: -3 }), bed: epiano({ level: -8, bark: 1.2 }) }, bed: (way) => rung(way, "x-----x---x-----"),
    opens: { name: "a tape by itself", bars: 2, heat: 0.6, who: ["beat"] }, ends: ["tune", "bed"],
    takes: [
      { beat: cut(tape(hits({ kick: "X-----x---x--x-- X--x------x-x---", snare: "----X--o-X--X--- ----X-o--o--X--x", ride: "x-x-x-x-x-x-x-x-" }), "break", { bpm: 136, worn: 0.5 }), "ab cd ef gh ij kl mn op"), low: notes`^1:1 -:1/2 ^1:3/2 ^5:1 | ^1:3 ^7:1/2 ^5:1/2 | ^1:1 -:1/2 ^1:3/2 ^3:1 | ^1:5/2 -:1/2 ^5:1`,
        opens: { name: "nothing but a floor", bars: 4, heat: 0.45, who: ["low", "bed"] }, tales: ["kept kept ask kept kept turns two", "kept two kept gains kept turned"], ends: ["tune"],
        seats: { tune: [piano({ level: -3 }), 48, 96], other: [harp({ level: -5 }), 45, 93], second: [viola({ level: -7 }), 50, 86] }, players: { bed: strings("violin", { level: -11, players: 4 }) } },
      { beat: cut(tape(hits({ kick: "X-x---x----x---- X-x---x---xx--x-", snare: "----X--x-o--X--o ----X--o-xo-X---", hat: "xxx-x-xxx-x-xxx-" }), "break", { bpm: 140, worn: 0.5 }), "ab cd ef gh ij kl mn op"), low: notes`^1:4 | ^1:3/2 ^1:1 ^5:3/2 | ^1:4 | ^3:3/2 ^5:5/2`,
        opens: { name: "the tune goes by alone", bars: 2, heat: 0.4, who: ["tune"] }, tales: ["gains kept turns two kept kept", "ask kept kept kept two kept turns"], ends: ["tune", "bed"],
        seats: { tune: [flute({ level: -3 }), 60, 94], other: [vibraphone({ level: -6 }), 53, 89], second: [strings("violin", { level: -9, players: 3 }), 55, 93] }, players: { bed: tonewheels({ level: -10 }) }, cools: { bed: [0.7, 0.4] }, bed: (way) => way.struck("---x--x---x-----") },
    ],
  },
  // It walks on four feet, two long steps and two short ones: a lute that goes round, a plucked bass on every step, a cane flute, and skins.
  "the lame horse": {
    bpm: [146, 158], meter: 5, halves: LIMPS, tonics: ["d", "e", "g", "a"], modes: ["hijaz", "phrygian"], home: [chords`i | i | II | i`, chords`i | iv | II | i`, chords`i | vii | II | i`], says: "sung", tales: ["ask kept turns two kept", "ask kept two kept turns"], keeps: true,
    beat: retimed(hits({ darbuka: "X---x-X---x-X-x-X--- X---x-X-x-x-X---X-x-", frame: "x-----x-----x---x---", shaker: "x-o-o-x-o-o-x-o-x-o-", davul: "X-----------X------- X-----X-----X-------", claps: "-------------------- ----------------x---" }), LIMPS, EVEN), fills: [hits({ darbuka: "X-xxX-xx" }), hits({ darbuka: "x-X-X---", frame: "xxx-X---" })], strokes: KNOWS.skin,
    low: notes`^1:1 ^5:1 ^1:1 ^3:1 | ^1:1 ^5:1 ^8:1 ^5:1 | ^1:1 ^5:1 ^1:1 ^3:1 | ^1:1 ^3:1 ^5:1/2 ^3:1/2 ^1:1`.with({ tone: "pizz" }), means: "speaks",
    seats: { low: [contrabass({ level: -3, octave: 1 }), 28, 50], tune: [ney({ level: -3 }), 57, 86], other: [kanun({ level: -6 }), 50, 88], second: [viola({ level: -6 }), 50, 86], lute: [oud({ level: -6 }), 48, 77] },
    players: { beat: drums("hand", { level: -6, room: -14 }), bed: bandoneon({ level: -14, octave: 3 }) }, plays: ({ way }) => ({ lute: round(way, 1 / 2, [0, 2, 1, 2, 3, 2, 1, 2]) }),
    opens: { name: "a lute, walking", bars: 2, heat: 0.4, who: ["lute"] }, ends: ["tune", "lute"],
    takes: [
      { beat: retimed(hits({ darbuka: "X-x---X-x---X---X-x- X-x-x-X---x-X-x-X---", frame: "x-----------x------- ------x-----------x-", shaker: "x-x-x-x-x-x-x-x-x-x-", davul: "X-----X-----X---X---" }), LIMPS, EVEN),
        low: notes`^1:1 ^1:1 ^5:1/2 ^3:1/2 ^1:1 | ^1:1 ^8:1 ^5:1 ^3:1 | ^1:1 ^1:1 ^5:1/2 ^3:1/2 ^1:1 | ^1:1 ^5:1 ^3:1 ^5:1`.with({ tone: "pizz" }),
        opens: { name: "skins, walking", bars: 2, heat: 0.5, who: ["beat"] }, tales: ["kept two ask kept turns kept", "gains kept two turns"], ends: ["tune", "bed"],
        seats: { tune: [clarinet({ level: -3 }), 50, 88], other: [nylon({ level: -4 }), 45, 83], second: [violin({ level: -7 }), 55, 90], lute: [tambura({ level: -7 }), 50, 80] },
        players: { bed: accordion({ level: -14, octave: 3 }) }, bed: (way) => rung(way, "x-------x-------"), plays: ({ way }) => ({ lute: round(way, 1 / 2, [0, 1, 2, 1, 3, 1, 2, 1]) }) },
      { beat: retimed(hits({ darbuka: "X---X-X---X-X---x-x- X---X-x-x-X-X-X-x---", frame: "x---x-x---x-x-x-x-x-", claps: "------x-----x------- ------x---------x---", shaker: "--x---x-x---x---x---", davul: "X-----------X-------" }), LIMPS, EVEN),
        low: notes`^1:1 ^3:1 ^5:1 ^1:1 | ^1:1 ^5:1 ^1:1/2 ^3:1/2 ^5:1 | ^1:1 ^3:1 ^5:1 ^8:1 | ^5:1 ^3:1 ^1:2`.with({ tone: "pizz" }),
        opens: { name: "the bass knows the way", bars: 2, heat: 0.5, who: ["low", "lute"] }, tales: ["ask kept kept two turns", "two kept ask kept turns"], ends: ["tune", "low"],
        seats: { tune: [violin({ level: -3 }), 55, 93], other: [ney({ level: -5 }), 57, 84], second: [clarinet({ level: -7 }), 50, 86], lute: [lute({ level: -5 }), 48, 79] },
        players: { bed: kanun({ level: -9 }) }, bed: (way) => rung(way, "x---x---x-x-x---"), plays: ({ way }) => ({ lute: round(way, 1 / 2, [0, 2, 3, 2, 1, 2, 3, 1]) }) },
    ],
  },
  // Three in the morning. A box goes round in threes over a beat in fours, an 808 leaves most of the bar empty, and bars of metal have the tune.
  "the streetlight": {
    bpm: [132, 142], tonics: ["e", "f", "g", "a"], modes: ["minor"], home: [chords`VI | VI | i | v`, chords`i | VI | iv | iv`], says: "sung", tales: ["kept gains two turns kept", "kept kept ask kept turns two"], air: true, hums: true,
    beat: hits({ clap: "--------X-------", rim: "---x------x----- ------x--x----x-", hat: "x-x-x-x-x-x-3-x- x-xxx-x-x-x-x-6-" }), fills: [hits({ snare: "----3-4-", clap: "x-------" }), hits({ hat: "x-x-3-6-", clap: "X-------" }), hits({ snare: "x--x--x2", hat: "x-x-x-x-" })], strokes: KNOWS.machine,
    beats: ({ beat, low }) => stack(kicked(low), beat),
    low: notes`^1:3/2! ^1:1! -:3/2 | -:3/4 ^1:7/4! ^5:3/2 | ^1:3/2! ^1:1! -:1/2 ^3:1 | ^1:5/2!~ ^8:3/2`,
    seats: { low: [sub808({ level: -5, drive: 2.6, ring: 1.6 }), 28, 47], tune: [vibraphone({ level: -2 }), 53, 89], other: [nylon({ level: -4 }), 45, 83], second: [strings("violin", { level: -9, players: 3 }), 55, 93], box: [musicbox({ level: -9, octave: 5 }), 72, 100] },
    players: { beat: drums("machine", { level: -4 }), bed: haze("glass", { level: -12 }) }, plays: ({ way }) => ({ box: round(way, 1 / 2, [4, 2, 3]) }),
    opens: { name: "a box goes round", bars: 2, heat: 0.4, who: ["box", "bed"] }, ends: ["tune", "box"],
    takes: [
      { beat: hits({ clap: "--------X------- --------X-----x-", perc: "-----x-----x---- --x-------x-----", hat: "xxx-x-x-x-xxx-x- x-x-x-3-x-x-x-xx" }), low: notes`^1:1! -:1 ^1:3/4! ^1:3/4! -:1/2 | ^1:5/2! ^5:3/2 | ^1:1! -:1 ^1:3/4! ^1:3/4! -:1/2 | -:1/2 ^1:3/2! ^8:1! ^7:1`,
        opens: { name: "far off, a bass", bars: 4, heat: 0.5, who: ["low", "bed"] }, tales: ["two kept kept gains turns", "gains kept kept two turned"], ends: ["tune", "bed"],
        seats: { tune: [trumpet({ mute: "harmon", level: -3 }), 55, 84], other: [harp({ level: -5 }), 45, 93], second: [cello({ level: -7, octave: 3 }), 48, 76] },
        players: { bed: epiano({ level: -9 }) }, bed: (way) => rung(way, "x-------x-----x-"), plays: ({ way }) => ({ box: round(way, 1 / 2, [3, 5, 4, 2]) }) },
      { beat: hits({ clap: "--------X-------", open: "--------------x- ----------------", rim: "------x-------x- x--x------------", hat: "x--x--x-x--x--x- x--x--x-x-x-3-3-" }), low: notes`^1:9/4! ^1:3/4! -:1 | ^1:1/2! -:1 ^5:5/2! | ^1:9/4! ^1:3/4! -:1 | ^1:1! -:1/2 ^7:1/2 ^8:2!`,
        opens: { name: "hats in an empty street", bars: 2, heat: 0.5, who: ["beat", "box"] }, tales: ["ask kept kept kept turns two", "kept ask kept two kept turned born"], ends: ["tune"],
        seats: { tune: [flute({ level: -3 }), 60, 93], other: [epiano({ level: -5 }), 48, 86], second: [clarinet({ level: -7 }), 50, 86] },
        players: { bed: strings("viola", { level: -13, octave: 3, players: 4 }) }, bed: (way) => rung(way, "x-----------x---"), plays: ({ way }) => ({ box: round(way, 1 / 2, [2, 4, 3, 5, 4]) }) },
    ],
  },
  // Tin soldiers in the sun: a tuba and an accordion share the oom and the pah, a field drum runs, and a recorder is very sure of itself.
  "the toy army": {
    bpm: [150, 160], tonics: ["c", "d", "f", "g"], modes: ["major", "lydian", "mixolydian"], home: [chords`I | vi | ii | V`, chords`I | I | V | I`], says: "quick", tales: ["ask kept kept two turns kept", "gains kept turns two kept"], keeps: true,
    beat: hits({ bass: "X-------x-------", snare: "--ooX-o---ooX-3- --ooX-o-x-x-3-3-", tambourine: "----x-------x---", triangle: "x--------------- ----------------" }), fills: [hits({ snare: "x-xxX-3-", bass: "X-------" }), hits({ snare: "3-3-X---", cymbal: "----x---", bass: "x---X---" })], strokes: KNOWS.skin,
    low: notes`^1:1 -:1 ^5:1 -:1 | ^1:1 -:1 ^5:1 -:1 | ^1:1 -:1 ^5:1 -:1 | ^1:1 ^3:1 ^5:1 -:1`.with({ tone: "stac" }), means: "speaks",
    seats: { low: [tuba({ level: -4 }), 29, 52], tune: [recorder({ level: -3 }), 65, 93], other: [glockenspiel({ level: -11 }), 76, 100], second: [trumpet({ level: -8 }), 55, 84], wood: [xylophone({ level: -9, octave: 4 }), 65, 93] },
    players: { beat: drums("march", { level: -7 }), bed: accordion({ level: -9 }) }, bed: (way) => way.struck("----x-------x---").short(0.9), plays: ({ way }) => ({ wood: round(way, 1 / 2, [0, 2, 1, 3]) }),
    master: { room: 1.4, echo: 0.5 },
    opens: { name: "round the corner", bars: 2, heat: 0.5, who: ["beat", "low", "bed"] }, ends: ["tune", "wood"],
    takes: [
      { beat: hits({ bass: "X-------x---x---", snare: "x-x-X-xxx-x-X-oo x-x-X-xxX-X-X-3-", tambourine: "x-x-x-x-x-x-x-x-", triangle: "----x-------x---", cymbal: "---------------- ------------x---" }), low: notes`^1:1 -:1 ^5:1 -:1 | ^1:1 -:1 ^5:1 ^3:1 | ^1:1 -:1 ^5:1 -:1 | ^1:1 ^8:1 ^5:1 ^3:1`.with({ tone: "stac" }),
        opens: { name: "one goes ahead", bars: 2, heat: 0.4, who: ["tune"] }, tales: ["kept two gains kept turns", "two kept ask kept kept turns"], ends: ["tune", "bed"],
        seats: { tune: [trumpet({ level: -4 }), 55, 86], second: [flute({ level: -7 }), 60, 90], wood: [marimba({ level: -7 }), 57, 88] },
        players: { bed: organ("flute", { level: -9 }) }, cools: { bed: [0.7, 0.4] }, bed: (way) => way.struck("--x---x---x---x-").short(0.9), plays: ({ way }) => ({ wood: round(way, 1 / 2, [2, 0, 3, 0]) }) },
      { beat: hits({ bass: "X---x---X---x---", snare: "X-ooX-ooX-oo3-3- X-ooX-ooX-x-X---", tambourine: "--x---x---x---x-", cymbal: "x--------------- ----------------" }), low: notes`^1:1 ^5:1 ^1:1 ^5:1 | ^1:1 ^3:1 ^5:1 -:1 | ^1:1 ^5:1 ^1:1 ^5:1 | ^5:1 ^3:1 ^1:1 -:1`.with({ tone: "stac" }),
        opens: { name: "only the drum", bars: 2, heat: 0.5, who: ["beat"] }, tales: ["kept ask kept two kept turned born", "kept kept gains turned two"], ends: ["tune", "low"],
        seats: { tune: [clarinet({ level: -3 }), 50, 91], other: [recorder({ level: -6 }), 65, 93], second: [trombone({ level: -8 }), 45, 72], wood: [steelpan({ level: -9 }), 57, 88] },
        bed: (way) => way.struck("----x-x-----x-x-").short(0.8), plays: ({ way }) => ({ wood: round(way, 1 / 2, [0, 1, 2, 1]) }) },
    ],
  },
  // Very slow and very wide. A blow, and one hears the whole valley; an organ's feet for a floor, a piano that rolls its chords, and a horn.
  "the glacier": {
    bpm: [70, 76], tonics: ["e", "f", "g", "a"], modes: ["lydian", "mixolydian"], home: [chords`I | V | vi | II`, chords`I | II | I | vi`], says: "broad", tales: ["ask kept two turned", "ask kept turned two"], air: true, hums: true,
    beat: hits({ kick: "X--------------- X---------x-----", snare: "--------X-------", crash: "x--------------- ----------------", ride: "----x---x---x---" }), fills: [hits({ floor: "x---x-x-" }), hits({ tom: "x--x----", floor: "------x-" })], strokes: KNOWS.iron,
    low: notes`^1:4 | ^1:3 ^5:1 | ^1:4 | ^1:2 ^5:2`, means: "breathes",
    seats: { low: [organ("pedal", { level: -8, octave: 1 }), 29, 47], tune: [horn({ level: -2, octave: 4 }), 43, 77], other: [bell("glass", { level: -7 }), 53, 96], second: [strings("violin", { level: -8, players: 5 }), 55, 93], hands: [piano({ level: -8, octave: 3, room: -8 }), 45, 86] },
    players: { beat: drums("hall", { level: -5, room: -12 }), bed: haze("warm", { level: -11 }) }, plays: ({ way }) => ({ hands: round(way, 1 / 2, [0, 2, 4, 5, 4, 2, 3, 1]) }),
    master: { room: 5, size: 1.7 },
    opens: { name: "ice", bars: 2, heat: 0.36, who: ["bed", "hands"] }, ends: ["tune", "bed"],
    takes: [
      { beat: hits({ kick: "X------------x-- X---------------", snare: "--------X------- --------X-----o-", ride: "x-------x-------", floor: "---------------- ------------x---" }), low: notes`^1:3 ^5:1 | ^1:4 | ^1:3 ^3:1 | ^1:4`,
        opens: { name: "a far call", bars: 2, heat: 0.38, who: ["tune"] }, tales: ["two ask kept turned", "two turned ask kept"], ends: ["tune", "hands"],
        seats: { tune: [cello({ level: -2, octave: 3 }), 45, 79], other: [flute({ level: -5 }), 60, 93], second: [horn({ level: -6, octave: 4 }), 45, 74], hands: [harp({ level: -6, octave: 3 }), 45, 86] },
        players: { bed: organ("flute", { level: -12, octave: 3 }) }, cools: { bed: [0.7, 0.4] }, bed: (way) => rung(way, "x-------x-------"), plays: ({ way }) => ({ hands: round(way, 1 / 2, [0, 1, 2, 3, 4, 3, 2, 1]) }) },
      { beat: hits({ kick: "X-----------x--- X---------------", snare: "--------X-------", tom: "---------------- ------x-----x-x-", crash: "x---------------" }), low: notes`^1:4 | ^1:4 | ^1:2 ^5:2 | ^1:3 ^5:1`,
        opens: { name: "it moves", bars: 2, heat: 0.5, who: ["low", "hands"] }, tales: ["turned ask kept two", "turned two ask kept"], ends: ["tune"],
        seats: { tune: [oboe({ level: -3 }), 58, 89], other: [piano({ level: -6 }), 48, 93], hands: [vibraphone({ level: -8, octave: 3 }), 53, 86] },
        players: { bed: strings("viola", { level: -10, octave: 3, players: 6 }) }, bed: (way) => rung(way, "x-----------x---"), plays: ({ way }) => ({ hands: round(way, 1 / 2, [0, 2, 3, 1]) }) },
    ],
  },
  // It never falls where one steps: a kit of wood that stumbles on purpose, a bass that slaps and jumps, keys like teeth, and a flute that finds it easy.
  "the loose step": {
    bpm: [122, 130], tonics: ["e", "f", "g", "a"], modes: ["dorian"], home: [chords`i7 | i7 | IV7 | IV7`, chords`i7 | ii7 | v7 | IV7`], says: "quick", tales: ["kept two ask kept turns", "kept two turned ask kept kept"],
    beat: hits({ kick: "X--x------X--x-- X-----x--xX-----", snare: "----X--o-o----X- ----X-----o-X--o", ride: "x-x-xxx-x-xx-x-x", foot: "----x-------x---" }), fills: [hits({ snare: "o-oox-x-", kick: "x-----x-" }), hits({ tom: "--x-x---", floor: "------x-", ride: "x-x-x-x-" }), hits({ snare: "x--x--x-", kick: "-xx-xx-x" })], strokes: KNOWS.skin,
    low: notes`^1:3/4 ^8:1/4 -:1/2 ^7:1/2 ^1:3/4 ^5:1/4 -:1 | ^1:1/2 -:1/4 ^5:3/4 -:1/2 ^7:1/2 ^8:1/2 -:1/2 ^5:1/2`,
    seats: { low: [bass({ level: -4, grit: 0.15 }), 28, 52], tune: [flute({ level: -3 }), 60, 93], other: [steelpan({ level: -7 }), 57, 88], second: [trombone({ level: -7 }), 45, 72] },
    players: { beat: drums("wood", { level: -5 }), bed: clavinet({ level: -8 }) }, bed: (way) => way.struck("--x--x-x-x--x--- --x--x----x-x--x").short(0.8), master: { room: 1.6 },
    opens: { name: "a bass, and somebody nods", bars: 2, heat: 0.5, who: ["low"] }, ends: ["tune"],
    takes: [
      { beat: hits({ kick: "X-----x--x------ --x---x----X-x--", snare: "----X----o-X---- ----X--o-o--X-o-", hat: "x-xx-xx-x-xx-xx-" }), low: notes`^1:1/2 ^1:1/4 -:1/4 ^8:1/2 -:1/2 ^5:1/2 ^7:1/2 -:1/2 ^8:1/2 | -:1/2 ^1:3/4 ^1:1/4 -:1/2 ^5:1/2 ^8:1/4 -:1/4 ^7:1`,
        opens: { name: "the drummer first", bars: 2, heat: 0.55, who: ["beat"] }, tales: ["ask kept two kept kept turns", "ask kept kept turned two kept"], ends: ["tune", "low"],
        seats: { tune: [trumpet({ level: -4 }), 55, 86], other: [flute({ level: -5 }), 60, 93], second: [clarinet({ level: -7 }), 50, 86] }, players: { bed: epiano({ level: -8, bark: 1.3 }) }, bed: (way) => way.struck("x--x------x--x-- --x---x--x----x-") },
      { beat: hits({ kick: "X--x--x---x----- X------x--x--x--", snare: "----X-o----oX--- ---X---o----X-o-", ride: "x--x--x-x--x--x-", foot: "--x---x---x---x-" }), low: notes`^1:1/4 ^1:1/4 -:1/2 ^5:1/2 ^7:1/2 ^8:3/4 ^7:1/4 ^5:1/2 -:1/2 | ^1:1 -:1/2 ^8:1/2 -:1/4 ^8:1/4 ^7:1/2 ^5:1/2 -:1/2`,
        opens: { name: "keys with nothing to do", bars: 4, heat: 0.45, who: ["bed", "low"] }, tales: ["gains two kept turns", "kept kept turned ask kept two"], ends: ["tune", "bed"],
        seats: { tune: [vibraphone({ level: -3 }), 53, 89], other: [clean({ level: -6 }), 45, 88], second: [flute({ level: -7 }), 60, 90] }, players: { bed: tonewheels({ level: -10 }) }, cools: { bed: [0.7, 0.4] }, bed: (way) => way.struck("x-----x--x------ ---x--x-----x--x").short(0.8) },
    ],
  },
  // An engine, and a road without a bend. Eight strokes a bar on one string, a drummer who hardly ever looks up, a square wave going up and down stairs, and a guitar that sings.
  "the engine": {
    bpm: [146, 154], tonics: ["e", "g", "a", "d"], modes: ["mixolydian"], home: [chords`I | I | VII | IV`, chords`I | v | IV | I`], says: "broad", tales: ["kept kept kept kept ask kept turned born two", "kept kept kept ask kept two kept turned born"], keeps: true,
    beat: hits({ kick: "X-x---x-X-x---x- X-x---x-X-x-x-x-", snare: "----X-------X---", hat: "x-x-x-x-x-x-x-x-" }), fills: [hits({ kick: "X-x---x-", snare: "----X-xx", hat: "x-x-x---" }), hits({ kick: "X-x---x-", snare: "----X---", open: "------x-", hat: "x-x-x---" })], strokes: KNOWS.clock,
    low: notes`^1:1/2 ^1:1/2 ^1:1/2 ^1:1/2 ^1:1/2 ^1:1/2 ^1:1/2 ^5:1/2 | ^1:1/2 ^1:1/2 ^1:1/2 ^1:1/2 ^1:1/2 ^1:1/2 ^7:1/2 ^8:1/2`,
    seats: { low: [bass({ level: -5, grit: 0.45 }), 28, 50], tune: [guitar("lead", { level: -4 }), 50, 86], other: [pluck({ level: -6, octave: 4 }), 48, 88], second: [clean({ level: -7 }), 48, 84], stairs: [lead({ level: -13, shape: "square", voices: 1, open: 2200 }), 55, 91] },
    players: { beat: drums("room", { level: -5 }), bed: tonewheels({ level: -13 }) }, plays: ({ way }) => ({ stairs: round(way, 1 / 4, [0, 1, 2, 3, 4, 3, 2, 1]) }), master: { room: 1.4 },
    opens: { name: "it starts at once", bars: 4, heat: 0.6, who: ["low", "beat"] }, ends: ["tune", "bed"], cools: { tune: [0.7, 0.4] },
    takes: [
      { beat: hits({ kick: "X---x-x-X---x-x- X---x-x-X-x-x---", snare: "----X-------X--- ----X-------X--o", hat: "xxx-xxx-xxx-xxx-" }), low: notes`^1:1/2 ^1:1/4 ^1:1/4 ^1:1/2 ^1:1/4 ^1:1/4 ^1:1/2 ^1:1/4 ^1:1/4 ^1:1/2 ^5:1/2 | ^1:1/2 ^1:1/4 ^1:1/4 ^1:1/2 ^1:1/4 ^1:1/4 ^1:1/2 ^1:1/4 ^1:1/4 ^7:1/2 ^8:1/2`,
        opens: { name: "stairs first", bars: 4, heat: 0.45, who: ["stairs", "bed"] }, tales: ["kept kept ask kept kept two kept turned", "kept kept kept two kept ask kept turns"], ends: ["tune", "bed"],
        seats: { tune: [lead({ level: -6, voices: 3 }), 50, 86], other: [clean({ level: -6 }), 48, 88], second: [strings("violin", { level: -9, players: 3 }), 55, 93], stairs: [pluck({ level: -8, octave: 4 }), 55, 91] }, cools: { tune: [0.7, 0.4] },
        players: { bed: haze("strings", { level: -12 }) }, bed: (way) => rung(way, "x-------x-------"), plays: ({ way }) => ({ stairs: round(way, 1 / 4, [0, 2, 1, 3]) }) },
      { beat: hits({ kick: "X-x-----X-x---x- X-x-----X-x-x---", snare: "----X-------X---", hat: "--x---x---x---x-" }), low: notes`^1:1 ^1:1/2 ^1:1/2 ^1:1 ^1:1/2 ^5:1/2 | ^1:1 ^1:1/2 ^1:1/2 ^1:1 ^7:1/2 ^8:1/2`,
        opens: { name: "the road by itself", bars: 2, heat: 0.5, who: ["beat", "bed"] }, tales: ["ask kept kept kept kept two turns", "kept two kept kept kept ask kept turned"], ends: ["tune"],
        seats: { tune: [violin({ level: -3 }), 55, 96], second: [flute({ level: -7 }), 60, 90], stairs: [clean({ level: -9 }), 52, 88] },
        players: { bed: organ("reed", { level: -14 }) }, cools: { bed: [0.7, 0.4] }, bed: (way) => way.struck("x-x-x-x-x-x-x-x-"), plays: ({ way }) => ({ stairs: round(way, 1 / 2, [0, 1, 2, 1, 3, 1, 2, 1]) }) },
    ],
  },
  // Things other people have parted with: a tired machine that drags, a gut string strummed, a round bass with its thumbs in its pockets, and a trumpet with a hat in its bell.
  "the pawnshop": {
    bpm: [82, 88], swing: 0.6, tonics: ["c", "d", "f", "g"], modes: ["minor"], home: [chords`iv7 | i7 | iv7 | v7`, chords`i7 | VI | iv7 | v7`], says: "holes", tales: ["kept ask kept turned two", "two ask kept turned"],
    beat: hits({ kick: "X--x---x--X----- X------x--X--x--", snare: "----X--o----X--- ----X-------X-o-", hat: "x-x-x-xxx-x-x-x-" }), fills: [hits({ snare: "x-----o-", kick: "--xx--x-" }), hits({ clap: "X-------", hat: "x-x-3-x-", kick: "---x--x-" })], strokes: KNOWS.machine,
    low: notes`^1:3/4 -:1/4 ^1:1/2 -:1 ^5:1/2 ^7:1/2 ^8:1/2 | ^1:5/4 -:3/4 ^5:1 ^3:1/2 -:1/2`, means: "speaks",
    seats: { low: [bass({ level: -3, grit: 0 }), 28, 50], tune: [trumpet({ mute: "harmon", level: -3 }), 55, 84], other: [piano({ level: -7, worn: 0.6 }), 48, 90], second: [clarinet({ level: -7 }), 50, 86] },
    players: { beat: drums("dusty", { level: -4 }), bed: nylon({ level: -5, octave: 3 }) }, bed: (way) => rung(way, "x-----x---x--x--"), master: { room: 1.4, dark: 0.55 },
    opens: { name: "a gut string", bars: 2, heat: 0.4, who: ["bed"] }, ends: ["tune", "bed"],
    takes: [
      { beat: hits({ kick: "X------x--X----- X--x------X--x--", snare: "----X-------X--o ----X--o-o--X---", hat: "x-xxx-x-x-x-x-xx" }), low: notes`^1:1 -:1/2 ^8:1/2 ^7:1/2 -:1/2 ^5:1 | ^1:3/2 ^1:1/2 -:1 ^3:1/2 ^5:1/2`,
        opens: { name: "a bass looks in", bars: 2, heat: 0.45, who: ["low"] }, tales: ["ask kept kept two turned", "two kept ask kept turned"], ends: ["tune"],
        seats: { tune: [clarinet({ level: -3 }), 50, 88], other: [epiano({ level: -6 }), 48, 88], second: [flute({ level: -7 }), 60, 88] }, players: { bed: lute({ level: -5, octave: 3 }) }, bed: (way) => rung(way, "x---------x-x---") },
      { beat: hits({ kick: "X-x-------X--x-- X---------Xx----", snare: "----X----o--X--- ----X--o----X--x", hat: "x-x-x-x-x-x-xx-x" }), low: notes`^1:1/2 -:1/2 ^1:3/4 -:1/4 ^5:1 ^7:1/2 -:1/2 | ^8:1/2 ^7:1/2 ^5:1 -:1/2 ^1:3/2`,
        opens: { name: "the machine wakes", bars: 2, heat: 0.5, who: ["beat", "bed"] }, tales: ["kept two ask kept turned", "ask kept turned born two"], ends: ["tune", "bed"],
        seats: { tune: [vibraphone({ level: -3 }), 53, 86], other: [trumpet({ mute: "harmon", level: -6 }), 55, 84], second: [cello({ level: -7, octave: 3 }), 48, 76] }, players: { bed: harp({ level: -7, octave: 3 }) }, bed: (way) => rung(way, "x--x------x-----") },
    ],
  },
};

/** What goes the other way: of each chord a note near to the last that neither says what is sung over it nor grates with it. */
const counter = (way, lines, scale) => {
  let last = 5;
  const held = lines.flatMap((line) => line.events);
  return way.loop(32).map(({ chord, ...e }) => {
    const end = e.at.plus(e.dur), sung = held.filter((o) => o.at < end && o.at.plus(o.dur) > e.at), long = (o) => Math.min(end, o.at.plus(o.dur)) - Math.max(e.at, o.at);
    const cost = (d) => Math.abs(d - last) + (d === last ? 1.5 : 0) + sung.reduce((s, o) => s + long(o) * (grates(scale, d, o.degree) ? 4 : mod(d - o.degree, 7) === 0 ? 1 : 0), 0);
    last = chord.flatMap((d) => [d - 7, d, d + 7]).reduce((a, d) => (cost(d) < cost(a) ? d : a));
    return { ...e, degree: last, vel: 0.65, means: "sings" };
  });
};
/** What is quick is for the fingers, and what is not for the breath. */
const played = (t) => t.means(t.events.length > 1.4 * t.len ? "shines" : "sings");
/** Three hum over the chords while they are asked, their mouths a little wider for each who is for it; at the end they open them, and maybe say so `aloud`. If they are not of one mind they drift apart till then. */
const hummed = (way, votes, aloud) => {
  const all = Object.values(votes), mouth = all.map((_, i) => 0.35 * all.slice(0, i + 1).filter(Boolean).length - 1);
  return way.map((e) => (aloud && e.at >= 12 ? { ...e, tone: "yes" } : e)).how({ open: [-1, ...mouth, 1], force: [-0.6, -0.4, 0, 1, 0.6], ...(all.includes(false) && { apart: [0, 0.7, 1, -0.5, -0.5] }) });
};

const only = (take, ...names) => Object.fromEntries(names.filter((name) => take[name]).map((name) => [name, take[name]]));
/** Which character a song has, and which of its takes: both go by its number. Beat, way and voices are each a take's own, and turn at different speeds: neighbours never share a character, and for a hundred and eight songs none has all of another's. */
export const character = (rand) => {
  const names = Object.keys(CHARACTERS), n = Math.max(1, Number(/\/(\d+)$/.exec(rand.seed)?.[1] ?? rand.fork("character").int(1, 9 * names.length))), name = names[(n - 1) % names.length];
  const own = CHARACTERS[name], all = [own, ...own.takes], { beat, way, voice } = turns(n), { seats, players, bed, cools, ...they } = all[voice];
  return { ...own, name, ...only(all[beat], "beat", "low", "fills"), ...only(all[way], "opens", "tales", "ends"), ...only(they, "plays", "tells"), bed, cools, seats: { ...own.seats, ...seats }, players: { ...own.players, ...players } };
};

/** All that is drawn for a song, and `think`, which is what then happens in it. All of it is in fours: `timed` tells a line in the song's own metre. */
export function begun(rand) {
  const c = character(rand), { name, meter = 4 } = c, bpm = rand.int(...c.bpm), quick = (32 * meter * 15) / bpm < 14.2;
  const thing = rand.pick("animal", "river", "garden", "engine", "weather", "letter", "tooth", "tide", "window", "machine", "orchard", "mirror", "ladder", "season", "stranger", "question");
  const title = `${rand.pick("a", "the", "one", "every")} ${rand.pick("slow", "small", "second", "patient", "salt", "green", "moving", "borrowed", "restless", "seventh", "quiet", "glad", "unfinished")} ${thing}`;
  const key = `${rand.pick(c.tonics)} ${rand.pick(c.modes)}`, { tonic } = readKey(key), home = rand.pick(c.home), seeds = { beat: c.beat.loop(16), low: rand.pick([c.low].flat()).loop(16) };
  const theme = hook(rand.fork("tune"), home, { says: SAYS[c.says], middle: tonic > 5 ? 3 : 4, high: tonic > 5 ? 9 : 10 });
  // A story as long as it is to be. (All scenes have eight bars but the first and the last, and home twice as many where they are short.)
  const lasts = { opens: c.opens.bars, home: quick ? 16 : 8, ends: 4 }, long = (all) => all.reduce((n, word) => n + (lasts[word] ?? 8), 0);
  const tale = rand.fork("story"), bars = (tale.between(125, 205) * bpm) / (60 * meter), words = best(40, () => spoken(tale, { ...STORY, song: c.tales.map((told) => ["opens seed", told, "home ends"].join(" ")) }), (all) => -Math.abs(long(all) - bars));
  const think = () => mind(rand.fork("mind"), words, { theme, home, seeds, strokes: [...STROKES, ...c.strokes, ...c.strokes], sour: sour(key), does: `does as the ${thing} does` });
  const timed = (line) => (c.halves ? retimed(line, EVEN, c.halves) : line);
  return { name, c, meter, bpm, quick, title, key, home, theme, words, think, timed };
}

export default function living(rand) {
  const { name, c, meter, bpm, quick, title, key: begins, home, theme, think, timed } = begun(rand), { tonic, scale } = readKey(begins);
  const guest = visitor(rand), seats = { ...c.seats, ...guest.seats }, chorded = c.bed ?? ((way) => way), air = (line) => c.air && { air: line };

  /** A section in its key, `up` from home, and in its metre, with everybody where he can play it. (A key counted past the top begins again below: who sings goes up for it.) `lone` is what the lowest says by himself. */
  const placed = ({ up = 0, lone, ...section }) => {
    const key = keyUp(begins, up), higher = tonic + up > 11 ? 1 : 0;
    return { ...Object.fromEntries(Object.entries(lone ? { ...section, low: lone } : section).map(([who, line]) => {
      if (!line?.events) return [who, line];
      const [player, low, high] = seats[who] ?? [], sits = player && line.events.every((e) => e.degree !== undefined), own = timed(sits ? seated(line.octave(higher), key, player, [low, who === "low" && lone ? low + 24 : high]) : line);
      return [who, c.halves && who === "beat" && !sits ? onGrid(own) : own];
    })), key };
  };
  /** A generation as all of them play it. From the second on somebody answers the tune. `others` are lines held over it besides. */
  const together = (g, { way = g.way, tune = g.line, n = g.n, others = [] } = {}) => {
    const under = way.loop(32), soft = yielding(under, [tune, ...others], scale), { beat, low: floor } = g.voices, low = grounded(floor.line, under).means(c.means ?? "storms"), hands = rand.fork(`hands${g.n}`);
    const struck = c.fills ? heard(hands, beat.line, tune, c.fills) : beat.line.loop(32);
    return {
      over: way, bed: chorded(soft), up: g.up, tune: played(tune), low, beat: c.beats ? c.beats({ beat: struck, low, way: under }) : struck, ...c.plays?.({ way: soft, low, n }),
      ...(g.n > 1 && { other: answers(rand.fork(`a${g.n}`), tune, way, { step: g.n % 2 ? 1 / 2 : 1 / 4, up: g.n % 3 ? 7 : 0 }).means("speaks") }),
    };
  };
  const some = (all, who) => Object.fromEntries(who.filter((x) => all[x]).map((x) => [x, all[x]]));

  const players = { ...Object.fromEntries(Object.entries(c.seats).map(([who, [player]]) => [who, player])), ...c.players, ...(c.hums && { jury: choir({ level: -8, singers: 1 }) }), ...(c.air && { air: sweeps({ level: -8 }) }), ...guest.players };
  return song({ title, kind: name, bpm, key: begins, meter, swing: c.swing, master: { loud: 0, room: 2.8, dark: 0.38, echo: 0.75, top: -2, ...c.master }, players }, function* () {
    const told = think(), first = told[0].now, last = told.at(-1).now, boom = hits({ boom: "x" }, 32), rise = join(rest(24), hits({ rise: "x" }, 8));
    const heat = (g) => 0.62 + (0.2 * g.n) / last.n, goesOn = ({ now }) => ({ name: now.name, bars: 8, heat: heat(now), ...together(now) });
    const scenes = {
      opens: () => { const { who, ...about } = c.opens; return { ...about, name: about.name.replace("*", c.tells), over: home, ...some(together(first), who) }; },
      seed: () => ({ name: "a seed", bars: 8, heat: 0.7, ...together(first), ...air(boom) }),
      ends: () => { const tune = join(theme.take(8), theme.skip(24)).loop(32); return { name: "a seed", bars: 4, heat: 0.36, over: home, ...some(together(first, { tune }), c.ends), ...(c.cools && { sweep: c.cools }), pace: [0.96, 0.6] }; },
      kept: goesOn, born: goesOn,
      // The one quiet place. Tried aloud by one alone: two bars as they were, the same as they might be. Then three are asked: each has one of them, as he would have it; and they say it together. (Some have a beat that nothing stops.)
      ask: ({ now, may }) => {
        const at = differ(now.line, may.line, 4), from = at - (at % 8), of = (line, from, to) => line.loop(32).slice(from, to), votes = Object.entries(may.votes), says = (yes) => (yes ? may : now), [against] = votes.find(([, yes]) => !yes) ?? [];
        const way = join(votes.map(([, yes]) => of(says(yes).way, at, at + 4)), of(may.way, at, at + 4)), tried = (what) => join([now, may].map((x) => of(what(x), from, from + 8))), { beat } = together(now);
        const said = (who) => { const k = votes.findIndex(([name]) => name === who); return join(rest(16 + 4 * k), of(says(may.votes[who]).line, at, at + 4), rest(4 * (2 - k)), of(may.line, at, at + 4).loud(1.3)).means("speaks"); };
        return {
          name: `what if it ${may.by.name}? ${against ? `two for it, though ${JUDGES[against].no}` : "all three would have it"}`, bars: 8, heat: 0.42, over: join(tried((x) => x.way), way), up: now.up,
          other: tried((x) => x.line).means("speaks").lasting(32), bed: chorded(yielding(tried((x) => x.way), [tried((x) => x.line)], scale)).lasting(32), tune: said("tune"), second: said("second"), lone: said("low"),
          beat: c.keeps ? beat : join(rest(28), beat.skip(28)), ...(c.hums && { jury: join(rest(16), hummed(yielding(way, ["tune", "second"].map((who) => said(who).skip(16)), scale), may.votes, rand.fork("word").chance(1 / 3))) }), ...air(rise),
        };
      },
      turned: (step) => ({ ...goesOn(step), name: `the other way round: ${step.now.name}`, ...air(boom) }),
      // The one, the other, in turns, and in shorter and shorter ones, until they speak at once.
      parted: ({ was, two: [a, b] }) => {
        const turns = [[0, 8], [8, 12], [12, 14]], still = (line, from, to) => rest(to - from), of = (line, from, to) => line.slice(from, to), way = join(turns.map(([from, to]) => [a.way.slice(from, to), a.way.slice(from, to)]), a.way.skip(28));
        const trade = (one, other) => join(turns.map(([from, to]) => [one(a.line, from, to), other(b.line, from, to)]), (one === of ? a : b).line.skip(28)), theirs = trade(still, of);
        return { ...together(was, { way, tune: trade(of, still), others: [theirs] }), name: `it ${a.by.name}; it ${b.by.name}`, bars: 8, heat: 0.7, other: theirs.means("sings"), ...air(rise) };
      },
      met: ({ now, two: [a, b] }) => ({ ...together(now, { tune: a.line, others: [b.line] }), name: "and they fit", bars: 8, heat: 0.88, other: played(b.line), ...air(boom) }),
      // As it was, in the world it has made; and what it became over it, and somebody who was silent till now.
      home: () => {
        const became = beside(fits(last.line, home), theme, home), all = together(last, { way: home, tune: theme, n: 0, others: [became] }), then = (one, both) => (quick ? join(one, both) : both);
        return { ...all, up: 0, name: "home, and what it became", bars: quick ? 16 : 8, heat: 1, tune: then(played(theme), stack(theme, theme.octave(c.seats.tune[0].octave > 4 ? -1 : 1).loud(0.55)).means("sings")), other: then(all.other, became.means("sings")), second: then(rest(32), counter(home, [theme, became], scale)), ...air(hits({ boom: "x", fall: "x" }, 32)) };
      },
    };
    // (Who comes by comes while the tune goes on, but not before they have all been heard.)
    const all = told.map((step) => ({ ...scenes[step.word](step), ...(["kept", "born"].includes(step.word) && step.now.n > 1 && { sings: "tune" }) }));
    for (const { sings, ...section } of guest.comes(all)) yield placed(section);
  });
}
