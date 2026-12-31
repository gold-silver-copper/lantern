// Witch house. Each time round the tune is a copy of the last time, and what is
// lost somebody else has. A hymn, a tape, a spell whose letters are rewritten,
// a tape whose holes are blows, and a rave. One sign a song, that stands alone.
import { song, through, phrase, room, echo, hits, tape, join, stack, rest, notes, q, soundsAt, readKey } from "../music/index.js";
import { rows } from "../music/counterpoint.js";
import { pitch, seated } from "../music/song.js";
import { turns } from "../music/random.js";
import { air, every, ground, journey, long, omen } from "../music/old.js";
import { apartFrom, backwards, blows, born, chanted, copied, drummed, follows, inGaps, lost, remembered, roomFor, spell, splicer, words } from "../music/witch-house.js";
import { saysLast } from "../music/words.js";
import { visitor } from "../music/invented.js";
import { asked } from "../players/dsp.js";
import { bell, cello, choir, churchbell, clean, deck, drums, epiano, flute, guitar, haze, horn, lead, musicbox, organ, piano, pluck, reese, saw, scream, singer, stab, strings, sub808, supersaw, sweeps, tamtam, theremin, tubular, viola, voice, witch } from "../players/index.js";
const SPELLS = [["black", "white", "salt", "ash", "bone", "silver", "drowned", "opal", "grey", "crushed", "holy", "smoke", "winter", "mirror", "burnt", "third"], ["velvet", "chapel", "ritual", "teeth", "lace", "hours", "sister", "altar", "milk", "veil", "coven", "candle", "ghost", "swan", "prayer", "wrist", "garden", "lullaby", "antler", "moth"]];
const DRESSED = (rand, text) => (rand.chance(0.5) ? `† ${text} †` : text.replaceAll("a", "▲").replaceAll("o", "0"));
/** A bare fifth where a chord would be bright. */
const gloom = (way) => way.map((e) => (e.chord[0] === 3 ? { ...e, chord: [3, 7, 10] } : e));
/** The one thing a song is remembered by: who does it, and what he does the `n`th time. `tune` is the song's own. */
const SIGNS = (rand, tune) => rand.pick(
  // A bell on the wrong note, a stroke more each time.
  () => ({ is: "the wrong bell", who: churchbell({ level: -3, octave: 3 }), says: (n) => notes(["2:8", "2:4 2:4", "2:8/3 2:8/3 2:8/3"][Math.min(n, 2)]) }),
  // Somebody close to the ear.
  () => ({ is: "a word", who: witch({ level: 1, octave: 4, room: -12, words: [rand.pick("come", "sleep", "no", "down", "one")] }), says: (n) => notes(n ? "5:3/2@whisper 2:3/2@whisper 1:4@whisper -:1" : "-:1 1:4@whisper -:3") }),
  // Far off, and it falls.
  () => ({ is: "from the woods", who: scream(rand.pick("howl", "shriek"), { level: -7, octave: 4, room: 1, echo: -4 }), says: (n) => notes(n ? "5:3>-5 -:1 6:4>-12" : "5:5>-7 -:3") }),
  // The tune's first bar on a box that is running down.
  () => ({ is: "a box runs down", who: musicbox({ level: -1, octave: 5, room: -8 }), says: () => tune.take(4).fast(1 / 2), pace: [1, 0.5] }),
  // An organ's full hand, a fourth too wide, cut dead.
  () => ({ is: "the whole organ", who: organ("full", { level: -4, octave: 3 }), says: (n) => stack(notes("1:2 -:6"), notes("4#:2 -:6"), notes(n ? "8:2 -:6" : "7:2 -:6"), notes(n ? "11#:2 -:6" : "2:2 -:6")) }),
  // A hand in the air that comes down two octaves.
  () => ({ is: "it comes down", who: rand.pick(theremin, saw)({ level: -3, octave: 4, room: -5 }), says: (n) => notes(n ? "8:2~ 9:2~ 5:1~ 2:3" : "8:3~ 1:5") }),
  // A child sings the first of it, and nobody is with her.
  () => ({ is: "a child", who: singer("treble", { level: -1, octave: 4, room: -5, vowel: rand.pick("a", "u") }), says: () => join(tune.take(4), rest(4)) }),
  // A great gong, and a voice under it.
  () => ({ is: "something shuts", who: tamtam({ level: 0 }), says: () => notes("1:8!") }),
  // The lowest key of a piano, and the one beside it.
  () => ({ is: "two keys", who: piano({ level: 0, octave: 2, room: -4, worn: 0.6 }), says: (n) => notes(n ? "1:1! 2:3! 1:4!" : "1:2! 2:6!").how({ rings: [1] }) }),
)();

// Two bars: the hands remember what the tape went through; the feet don't.
const beat = (feet, top, step = 1 / 4, stride = step) => ({ feet: hits(feet, stride), top: hits(top, step) });
const gate = (when) => (way) => way.struck(when).short(0.8);
const CHARACTERS = [
  { name: "ice rink", kind: "rave", kit: "tight-heavy", drumLevel: -1, softly: { start: 0.62, hum: 0.5 }, bpm: [70, 74], route: "seed copy doors copy born turn both sign",
    ...beat({ kick: "X---x---X---x--- X---x---X---x---", clap: "--------X------- --------X-----o-" }, { hat: "x-oXoox--x-o x-oXoox--x33", open: "--------x---" }, 1 / 3, 1 / 4),
    bass: reese({ open: 620, drive: 2.8, level: -6, duck: 0.85 }), pulse: notes("^1:7/2~ ^5:1/2~ | ^1:5/2 -:1/2 ^1:1"),
    bed: pluck({ level: -8, octave: 3, echo: -13 }), play: (x) => x.arp(1 / 2, [2, 0, 1, 0, 3, 2, 1, 2]),
    hook: voice("eh", { level: -5, octave: 4 }), born: bell("glass", { level: -5, octave: 5 }), doors: lead({ voices: 3, open: 6200, level: -3 }), takes: [
      { wait: { drums: 4 }, route: "seed copy copy turn born doors both sign", play: (x) => x.arp(2 / 3, [3, 2, 0, 3, 1, 0]),
        ...beat({ kick: "X---x---x---x--- X---x---X---x-x-", clap: "--------X-------", rim: "---o-------o---- --------------o-" }, { hat: "x--3x-x-X---x--3 x---x--ox--3x---" }) },
      { wait: { low: 4 }, route: "seed copy doors born copy turn doors both sign", play: gate("X-----x--x---o-- ---X--x----X----"), pulse: notes("^1:3 -:1 | ^1:2~ ^5:1~ ^1:1"),
        ...beat({ kick: "X---x---X---x---", snare: "--------X------- -------oX-------", clap: "--------x-------" }, { hat: "xoox--x--xoo x--xoox-o3--", ride: "------o----- x-----------" }, 1 / 3, 1 / 4) },
    ] },
  { name: "vespers", kind: "chapel", kit: "wide", softly: { start: 0.68, hum: 0.68 }, bpm: [58, 62], route: "seed copy copy ground turn born both sign", wait: { drums: 4 },
    ...beat({ kick: "X--------------- X-----------x---", snare: "--------X------- --------X--oo---" }, { hat: "------oo-------- --------------3-", ride: "x-------x------- x-------x---o---" }),
    bass: organ("pedal", { octave: 1, level: -7, duck: 0.8, room: -18 }), pulse: notes("^1:4"),
    bed: choir({ singers: 1, level: -10, octave: 4 }), hook: horn({ level: -3, octave: 4 }), born: organ("principal", { level: -6 }), bell: churchbell({ level: -4, octave: 3 }), takes: [
      { wait: { low: 4 }, route: "seed copy ground copy kept turn born both sign", pulse: notes("^1:3 -:1 | ^1:4"), play: (x) => x.short(0.75),
        ...beat({ kick: "X---------x----- X---------------", snare: "--------X------- ------ooX-------" }, { hat: "x-----3--------- x---x-------o---", ride: "--------o-------" }) },
      { wait: {}, route: "seed copy copy turn ground born both sign", pulse: notes("^1:4 | ^1:2 -:1 ^1:1"), hook: viola({ level: -3, octave: 4, room: -6 }),
        ...beat({ kick: "X----------- X-x---------", snare: "------X----- ------X--oo-", tom: "---------x-- ------------" }, { ride: "x-----o-----", hat: "---ooo------ ---------ooo" }, 1 / 3) },
    ] },
  { name: "cigarette burns", kind: "drag", kit: "dusty", bpm: [66, 70], swing: 0.55, route: "seed copy stop copy rush born turn both sign", wait: { drums: 4, low: 4 },
    ...beat({ kick: "X-----x------x-- X----x------x---", snare: "--------X-------", ghost: "-----------o---- ------o-------oo" }, { hat: "x--o-x--x---o--x x----o--x--x-o-3" }),
    bass: reese({ open: 370, drive: 1.7, duck: 0.75 }), pulse: notes("^1:3 -:1 | -:1/2 ^1:7/2"),
    bed: clean({ octave: 3, level: -8, room: -5, echo: -7 }), hook: guitar("doom", { octave: 3, rig: { takes: 1 }, level: -7, room: -6 }), born: flute({ octave: 5, level: -5 }), takes: [
      { wait: { low: 4 }, route: "seed copy rush copy turn born both stop sign", play: (x) => x.arp(1, [0, 2, 1, 3]),
        ...beat({ kick: "X--x-------x---- X-----x-------x-", snare: "--------X-------", ghost: "------o------oo- ---o-------o----" }, { hat: "x--x--x-X--o-x-- x----3--x--x--o-" }) },
      { wait: { drums: 4 }, route: "seed copy copy stop turn rush born both sign", pulse: notes("^1:2~ ^5:1 -:1 | ^1:5/2 -:1 ^1:1/2"), bed: clean({ octave: 4, bright: 0.28, level: -9, echo: -9 }), play: gate("x---------o----- ---x--------o---"),
        ...beat({ kick: "X---------x----- X----x-----x-x--", snare: "--------X------- --------X------o", rim: "---o-------o----" }, { hat: "x---x--3x--x---- x-oo-x--x---x--o", open: "------------o--- ----------------" }) },
    ] },
  { name: "crushing plant", kind: "static", kit: "gabber", bpm: [67, 71], press: 0.8, route: "seed copy copy eaten turn born eaten both sign",
    ...beat({ kick: "X--x--------X--- X-----x---X-----", snare: "--------X------- --------X--o----", clap: "--------x-------" }, { hat: "xo3---x-x--x--o- x--x--3-x---xx3-", china: "X--------------- ----------------" }),
    bass: lead({ shape: "square", voices: 1, octave: 1, drive: 3.4, open: 850, level: -9, duck: 0.85, room: -60, echo: -60, cut: 34 }), bed: stab("rave", { level: -10 }), play: gate("---X-----x---x-- ---X----x---x--x"),
    hook: piano({ level: -3, octave: 4, worn: 1 }), born: theremin({ level: -6, octave: 4 }), takes: [
      { wait: { low: 4 }, route: "seed copy eaten copy turn born both sign", play: gate("X--x--------x--- X-----x-x-----o-"),
        ...beat({ kick: "X-----X-------x- X--x-------X----", snare: "--------X-------", clap: "--------X--o---- --------X-------" }, { hat: "X--Xoox--xo3 x-oX--xooX--", ride: "------o----- ------------" }, 1 / 3, 1 / 4) },
      { wait: { drums: 4 }, route: "seed copy copy turn eaten born both sign", play: gate("------X-----x--- --X------x-x----"), hook: epiano({ bark: 1.6, octave: 4, level: -4 }),
        ...beat({ kick: "X-----------X-x- X----x----------", snare: "--------X------3 --------X-------", rim: "----o-----------" }, { hat: "x-xx--3-X------- X-----x-x--3x-x-", china: "------------o--- ----------------" }) },
    ] },
  { name: "lip reading", kind: "hex", kit: "tight", bpm: [61, 66], route: "one word word heard turn born both sign",
    ...beat({ kick: "X-----------o--- X-----x---------", clap: "--------X-------", rim: "------o--------- ---------------o" }, { hat: "----o-------o--- x-------------2-" }),
    bass: sub808({ drive: 1.2, ring: 1.4, grit: 0.35, duck: 0.8 }), pulse: notes("^1:5/2 -:3/2 | -:3/2 ^1:2 -:1/2"),
    bed: epiano({ octave: 4, level: -10, room: -22 }), play: gate("--x------------- --------x-----o-"),
    hook: witch({ level: -2, octave: 4, room: -24, echo: -28 }), born: musicbox({ level: -6, octave: 5, room: -18 }), takes: [
      { wait: { drums: 4 }, route: "one word dark word turn heard born both sign", play: gate("------x--------- --o---------x---"), pulse: notes("^1:3 -:1 | ^1:3/2 -:5/2"),
        ...beat({ kick: "X--------------- X----------x----", clap: "--------X-------", rim: "-------------o-- ----------------" }, { hat: "x----------2---- ----o-------o---" }) },
      { wait: { low: 4 }, route: "one word word turn born heard both unsaid sign", play: gate("X--------------- ------o---------"), bed: clean({ octave: 4, level: -11, echo: -15, room: -10 }),
        ...beat({ kick: "X----o------ X-----------", clap: "------X-----", rim: "------------ ---o--------" }, { hat: "---ooo------ ---------o--" }, 1 / 3) },
    ] },
  { name: "red balloons", kind: "rave", kit: "heavy", softly: { start: 0.55, hum: 0.6 }, bpm: [60, 64], route: "seed copy copy turn doors born both sign", wait: { low: 4 }, air: true,
    ...beat({ kick: "X---X---X---X--- X---X---X--x--x-", snare: "--------X-------", clap: "--------X------- --------X-----o-" }, { hat: "XooxooXooxoo XooxooXoox33" }, 1 / 3, 1 / 4),
    bass: reese({ open: 720, drive: 3.2, duck: 0.9 }), pulse: notes("^1:4 | ^1:3~ ^5:1"),
    bed: supersaw({ level: -12, octave: 4, detune: 0.65, open: 2700, duck: 0.65 }),
    hook: voice("oh", { level: -6, octave: 4, room: -6 }), born: piano({ level: -4, octave: 5 }), doors: stab("hoover", { level: -7 }), takes: [
      { wait: { drums: 4 }, route: "seed copy doors copy turn born both sign", play: (x) => x.short(0.7), pulse: notes("^1:2~ ^5:1~ ^1:1 | ^1:4"),
        ...beat({ kick: "X---x---X---x--- X---x---X-----x-", snare: "--------X------- --------X--oo---", clap: "--------X-------" }, { hat: "xooxoox--xoo X--xooX--x33", open: "-------x---- -------x----" }, 1 / 3, 1 / 4) },
      { wait: {}, route: "seed copy copy doors born turn both sign", play: (x) => x.arp(1, [0, 1, 2, 1]), born: bell("glass", { level: -5, octave: 5 }),
        ...beat({ kick: "X---X---X---X--- X--x----X---X---", snare: "--------X-------", clap: "-------oX------- --------X-------" }, { hat: "x--3X-o-x--3X-o- X-x-X--3X--x--3-", ride: "--------o-------" }) },
    ] },
  { name: "back of the bus", kind: "drag", kit: "break", bpm: [63, 68], route: "seed copy rush copy stop turn born both seed stop sign",
    ...beat({ kick: "X-----x---x----- X--x------X---x-", snare: "--------X------- --------X----x--", ghost: "----o--o---o---- -----oo--------o" }, { hat: "X-x-x-xoX-x---3- X-x-x-3-X-x-x-oo", open: "------------x--- ----------------" }),
    bass: sub808({ drive: 3.4, ring: 2.1, glide: 0.13, duck: 0.8 }), pulse: notes("^1:3/2! ^5:1/2~ ^1:2 | ^1:3/4! -:3/4 ^1:2~ ^5:1/2"),
    bed: organ("flute", { octave: 4, level: -10 }), play: gate("------x-------X- --x------x----X-"),
    hook: epiano({ bark: 1.4, level: -4, octave: 4 }), born: singer("soprano", { level: -4 }), takes: [
      { wait: { low: 4 }, route: "seed copy copy rush turn born both stop sign", play: gate("---X-----x--o--- ------x-------X-"),
        ...beat({ kick: "X--x--------x--- X-----x---x-x---", snare: "--------X-------", ghost: "-----oo----o---- ---o--oo-----o-o" }, { hat: "X--x--3-x---x-x- x-x-x--ox-x---3-", open: "----------x----- --------------o-" }) },
      { wait: { drums: 4 }, route: "seed copy stop copy turn rush born both sign", pulse: notes("^1:2! -:1/2 ^5:1/2~ ^1:1 | ^1:3! ^5:1~"), play: (x) => x.short(0.55),
        ...beat({ kick: "X----x---x-- X--x----x-x-", snare: "------X----- ------X----o", ghost: "--o--o----o- ----oo---o--" }, { hat: "Xoox--Xoox-o x-ox-oxooXoo" }, 1 / 3) },
    ] },
  { name: "black pennants", kind: "chapel", kit: "steel", bpm: [71, 76], route: "seed copy kept ground copy turn born both sign", air: true,
    ...beat({ kick: "X-----------x--- X-----x---------", snare: "--------X-----oo -------oX------3", tom: "----x-----o----- ----x-------x---" }, { hat: "x---x--3x---x--- x---x---x-x-x-3-" }),
    bass: sub808({ drive: 3.5, ring: 2.6, duck: 0.8 }), pulse: notes("^1:2! ^1:2~ | ^1:3/2 ^5:1/2 ^1:2"),
    bed: organ("full", { level: -10, octave: 4 }), play: (x) => x.short(0.65),
    hook: cello({ level: -2, octave: 3 }), born: viola({ octave: 4, level: -4 }), bell: tubular({ level: -8, octave: 4 }), takes: [
      { wait: { drums: 4 }, route: "seed copy copy ground turn born both sign", play: gate("X-------x------- X---o-------x---"),
        ...beat({ kick: "X-----x-----x--- X---------------", snare: "--------X------- --------X---o-3-", tom: "----x----------- ----x-----xx----" }, { hat: "X-oX-oX-oX-o xooX--xooX--" }, 1 / 3, 1 / 4) },
      { wait: { low: 4 }, route: "seed copy ground copy kept born turn both sign", play: (x) => x.arp(1, [2, 1, 0, 1]), pulse: notes("^1:3~ ^5:1 | ^1:2 -:1 ^1:1!"),
        ...beat({ kick: "X--x------------ X---------x-x---", snare: "------ooX------- -------3X-------", tom: "------------x--- ----x-----------" }, { hat: "x---x---x--3x--- x--3x---x-------", ride: "---------------- ------------x---" }) },
    ] },
  { name: "negative", kind: "static", kit: "machine", bpm: [72, 76], route: "seed copy eaten copy born turn both sign", wait: { low: 4, drums: 4 },
    ...beat({ kick: "X---------X----- X----x-------X--", clap: "--------X------- --------X---o---", cow: "---o------------ ---o-----o------" }, { hat: "X-xo--x-X--x--3- x--x--x-xo--x-x-" }),
    bass: sub808({ drive: 5, ring: 1.5, grit: 1.6, duck: 0.85 }), bed: haze("glass", { level: -10, octave: 4 }),
    hook: lead({ shape: "square", voices: 3, open: 2400, room: -8 }), born: clean({ level: -5 }), takes: [
      { wait: { drums: 4 }, route: "seed copy copy turn born eaten both sign", play: (x) => x.short(0.6), bed: haze("dark", { level: -9, octave: 4 }),
        ...beat({ kick: "X--x-------x---- X-----X------x--", clap: "--------X------- -------oX-------", cow: "----o----------- ----------o-----" }, { hat: "Xoox--xoox-o x-oXoox--x33" }, 1 / 3, 1 / 4) },
      { wait: { low: 4 }, route: "seed copy copy eaten turn born both sign", bed: pluck({ octave: 3, level: -8, echo: -9 }), play: (x) => x.arp(1 / 2, [0, 2, 0, 1]),
        ...beat({ kick: "X----X--------x- X-----------X---", snare: "--------X------- --------X--o----", cow: "--o---o--------- --------------o-" }, { hat: "x--3x---X--x--3- X--o--x-x--3x-o-" }) },
    ] },
  { name: "three knots", kind: "hex", kit: "dub", bpm: [78, 82], route: "one word dark word turn heard born both unsaid sign", wait: { drums: 4, low: 4 },
    ...beat({ kick: "X----x---x-- X----x--x---", snare: "---o--X----- ------X----x" }, { hat: "x-ox-ox-ox-o x-ox-oxxox-o" }, 1 / 3),
    bass: reese({ open: 460, duck: 0.8 }), pulse: notes("-:2/3 ^1:2 ^5:4/3 | ^1:5/3 -:1 ^1:4/3"),
    bed: strings("violin", { octave: 4, players: 3, level: -13 }), play: (x) => x.with({ tone: "trem" }),
    hook: tubular({ level: -4, octave: 4, echo: -8 }), born: choir({ level: -6, octave: 4 }), takes: [
      { wait: { low: 4 }, route: "one word word heard turn born both unsaid sign", pulse: notes("^1:8/3~ ^5:4/3 | ^1:3 -:1"), play: (x) => x.short(0.75).with({ tone: "trem" }),
        ...beat({ kick: "X--x----x--- X----x----x-", snare: "------X---o- ------X-----", rim: "--o------o--" }, { hat: "Xoox--X-ox-o x-oXooxooX--" }, 1 / 3) },
      { wait: { drums: 4 }, route: "one word heard word dark born turn both sign", play: (x) => x.arp(2 / 3, [2, 0, 2, 1, 0, 1]), born: flute({ octave: 5, level: -5 }),
        ...beat({ kick: "X--------X-- X---x--x----", snare: "-----oX----- ------X--o--" }, { hat: "x--xooX--xoo x-oX--x--xo3", ride: "---o-----o--" }, 1 / 3) },
    ] },
  { name: "floodlit", kind: "rave", kit: "machine", bpm: [76, 80], route: "seed copy copy doors born turn doors both sign", wait: { drums: 4 }, air: true,
    ...beat({ kick: "X--x-------x---- X-----x-------x-", clap: "--------X------- -------oX-------", perc: "-------o-------o" }, { hat: "X--xoox--xoo Xoox--Xoox-o" }, 1 / 3, 1 / 4),
    bass: sub808({ drive: 3.6, glide: 0.09, duck: 0.85 }), pulse: notes("^1:3/4! ^5:3/4~ ^1:3/2! -:1 | ^1:2~ ^5:1/2 ^1:3/2"),
    bed: stab("brass", { level: -11, octave: 4 }), play: gate("X--x--x--x--x-x- x--x--x-X--x--x-"),
    hook: stab("hoover", { level: -7, octave: 4 }), born: saw({ level: -5, octave: 4 }), doors: voice("ah", { level: -5 }), takes: [
      { wait: { low: 4 }, route: "seed copy doors copy turn born both sign", play: gate("X-----x----X---- ---x--X-----x--x"), pulse: notes("^1:3! ^5:1~ | ^1:2! ^1:3/2~ ^5:1/2"),
        ...beat({ kick: "X-----x---x----- X--x--------x---", clap: "--------X--o---- --------X-------", perc: "-----o-------o--" }, { hat: "X--x--3-X--x--3- x--3x-x-x---x-x-" }) },
      { wait: {}, route: "seed copy turn copy doors born doors both sign", play: gate("--X---o-X---X--- X--x----X-----o-"), doors: witch({ octave: 4, room: -6, level: -4 }),
        ...beat({ kick: "X----x---x-- X------x--x-", snare: "------X-----", clap: "------X----- -----oX-----", perc: "---o-------o" }, { hat: "x-oxooX--xoo Xoox--X-oX-o" }, 1 / 3) },
    ] },
  { name: "last ferry", kind: "drag", kit: "studio", bpm: [70, 74], route: "seed copy copy turn rush born both stop sign", wait: { low: 4 },
    ...beat({ kick: "X-------x--- X------x--x-", snare: "------x----- -----oX-----", rim: "---o-----o--" }, { ride: "x--x--x--x-- x--x-ox--x-o" }, 1 / 3),
    bass: organ("pedal", { octave: 1, level: -8, duck: 0.75, room: -15 }), pulse: notes("^1:8/3 -:4/3 | ^1:4"),
    bed: piano({ octave: 3, worn: 0.8, level: -8 }), play: (x) => x.arp(2 / 3, [0, 2, 1, 0, 1, 2]),
    hook: bell("dark", { level: -4, octave: 4 }), born: singer("soprano", { level: -4 }), takes: [
      { wait: { drums: 4 }, route: "seed copy rush copy stop turn born both sign", play: (x) => x.arp(1, [2, 1, 0, 2]), pulse: notes("^1:4 | -:2/3 ^1:10/3"),
        ...beat({ kick: "X----x------ X--------x--", snare: "------X----- ------X---oo", rim: "--o------o--" }, { ride: "x--x--x--x-o x----ox--x--", hat: "----oo------ -----------o" }, 1 / 3) },
      { wait: {}, route: "seed copy copy stop born rush turn both sign", guestLevel: 7, play: (x) => x.short(0.8), hook: musicbox({ octave: 4, level: -4, echo: -10 }),
        ...beat({ kick: "X---------x- X--o----x---", snare: "------x--o-- ------X-----", rim: "---o-------- -----o-----o" }, { ride: "x-ox--x--x-o x--x-ox--x--", hat: "---------ooo ------------" }, 1 / 3) },
    ] },
];
export const character = (rand) => {
  const number = /(?:^|\/)(\d+)$/.exec(rand.seed)?.[1];
  if (!number) return rand.fork("character").pick(CHARACTERS);
  const n = Math.max(1, Number(number)), band = CHARACTERS[(n - 1) % CHARACTERS.length], takes = [band, ...band.takes];
  const { beat, way, voice } = turns(n), { feet, top } = takes[beat], { route, wait } = takes[way];
  return { ...band, ...takes[voice], feet, top, route, wait };
};
/** What has just been done, for a scene to be called by: of two things in one breath the second. */
const deed = (by) => by?.split(", and ").at(-1);
const telling = (seed, way, stays) => {
  const rounds = (life, k, many = 2) => {
    const all = life.slice(k, k + many), lines = all.map((x) => x.line);
    return { name: all.map((x) => deed(x.by)).find(Boolean) ?? "once more", bars: 4 * all.length, lines, line: join(lines), over: way };
  };
  return {
    rounds,
    /** The one place without a beat: the ruin breaks off, and many hold its notes with their mouths shut, that open; in some songs what they say then is "stay". */
    turned: (last, clean) => ({ name: "the last copy", bars: 4, heat: 0.38, sings: "hum", hook: last.take(8).lasting(16), hum: (stays ? saysLast(clean[0].line, "stay") : clean[0].line).how({ open: [-1, -1, -0.6, 0.1, 0.5], force: [-0.8, -0.5, -0.1, 0.3, 0.5], air: [0.4, 0, -0.3], apart: [0, 1, 1, -0.5] }), over: way }),
    together: (clean) => { const { line, over } = rounds(clean, clean.length - 2); return { name: "both of them", bars: 8, heat: 1, sings: "born", born: line, hook: join(rest(16), seed), over }; },
  };
};
const MODES = { chapel: ["minor", "phrygian", "harmonic"], drag: ["phrygian", "minor", "hijaz"], hex: ["phrygian", "hijaz", "harmonic"], static: ["minor", "phrygian"], rave: ["minor", "phrygian", "minor"] };

/** Four bars that go round, `tune`, and the `whole` of eight they are from: its first and last; or a spell and its fourth word. */
const seeded = (rand, kind) => {
  if (kind === "hex") { const { rules, letters } = spell(rand); return { rules, letters, tune: chanted(words(rules, 4)[3], letters).means("speaks") }; }
  if (kind !== "chapel") { const whole = omen(rand, { quick: kind === "static" || kind === "rave" }).means("aches"); return { whole, tune: join(whole.take(12), whole.skip(28)) }; }
  const whole = air(rand, { rhythm: rand.pick(rows("2 2 | 3 1 | 1 1 2"), rows("3 1 | 2 2 | 2 1 1"), rows("3/2 1/2 2 | 3 1 | 1 1 2"), rows("1 1 2 | 4 | 2 2")), leap: 0.4, top: 8, low: -1 }).means("aches");
  return { whole, tune: join(whole.take(8), whole.skip(24)) };
};

const LIKED = {
  chapel: ["a hole in the tape", "a hole widens", "a hole swallows its bar", "a note sinks"],
  drag: ["the reel drags", "a bar sticks", "it sticks closer", "it stays stuck", "it prints through"],
  static: ["a hole in the tape", "a hole widens", "the head jumps", "a bar is spliced backwards"],
  rave: ["a bar sticks", "it sticks closer", "it stays stuck", "the head jumps"],
};

/** Four bars at a time. Only on a tape with holes do the blows write the bass. */
function rhythm(c, seed, worn) {
  const feet = c.feet.loop(16), hands = c.top.loop(16);
  const kicks = feet.filter((e) => e.hit === "kick"), back = feet.filter((e) => e.hit !== "kick");
  const round = (k) => {
    const top = follows(worn, k - 2, hands);
    if (c.pulse) return { low: c.pulse.loop(16), drums: stack(feet, top) };
    const { struck, low } = blows(seed, worn.slice(0, k + 1).map((x) => x.line), kicks);
    return { low, drums: stack(struck, back, top) };
  };
  return (k, bars = 8) => {
    const a = round(k);
    if (bars === 4) return a;
    const b = round(k + 1);
    return { low: join(a.low, b.low), drums: join(a.drums, b.drums) };
  };
}

function tapeScenes(rand, c, { tune: seed, whole }, under) {
  const learnt = [], way = under(seed), worn = copied(rand, seed, way, { liked: LIKED[c.kind], learnt }), end = worn.at(-1);
  const fresh = born(rand, end, { tune: seed }, { seed, way: under(end.line), learnt });
  const pair = (k) => (cut) => join(cut(worn[k].term), cut(worn[k + 1].term));
  // The rave has no ground or rush. Its last two copies each get a bar at the turn.
  const turn = (play) => c.kind === "rave" ? join(play(worn[5]).take(4), play(end).slice(4, 8)) : play(end).take(8);
  const { rounds, turned, together } = telling(seed, way, c.kind !== "drag" && rand.fork("word").chance(0.5));
  const beat = rhythm(c, seed, worn), chapel = c.kind === "chapel", drag = c.kind === "drag", noise = c.kind === "static";
  const rot = rand.int(4, 8), ride = noise && tape(hits({ ride: "x---x---x---x---" }), "break", { bpm: 80, worn: 1, room: 0.9 });
  // Let the opening kick through before the first cut asks for the ride and its room.
  const hiss = (n) => noise && { hiss: (n ? ride : join(rest(1), ride.loop(16).skip(1))).crush(rot + 4 * n) };
  const risen = c.air && { air: long("rise", 4).late(28) }, fall = c.air && { air: long("fall", 32) };
  const toll = (over, n) => chapel && { bell: every(over, n) };
  return {
    seed: () => ({ name: c.name, bars: 4, heat: 0.4, sings: "hook", hook: seed, over: way, ...beat(0, 4), ...toll(way, 4), ...hiss(0) }),
    copy: (n) => {
      const k = 1 + 2 * n, { name, line, lines } = rounds(worn, k);
      const gone = join(lines.map((x) => inGaps(x, lost(seed, x))));
      return { name, splice: pair(k), heat: 0.8 + 0.07 * n, sings: "hook", hook: line, over: way, ...beat(k), ...hiss(n + 1), ...(!noise && gone.events.length && { other: gone }), ...(n && risen) };
    },
    // The whole hymn is under the ground; the bell has twice as much to say.
    ground: () => ({ splice: pair(5), name: "all of it under the ground", heat: 1, sings: "hook", hook: rounds(worn, 5).line, other: seed.loop(32), over: way, ...beat(5), ...toll(way, 2) }),
    kept: () => ({ name: "silence kept", bars: 2, heat: 0.36, over: way, ...toll(way, 4) }),
    rush: () => ({ splice: (cut) => join(cut(worn[5].term).take(8), cut(end.term).skip(8)), name: "two copies at once", bars: 4, heat: 0.93, sings: "hook", hook: join(worn[5].line.take(8), end.line.skip(8)), over: way, ...beat(5, 4) }),
    stop: () => ({ splice: (cut) => cut(end.term).take(4).loop(8), name: "it stops", bars: 2, heat: 0.4, hook: end.line.take(4).loop(8), over: way, tape: tape(stack(c.feet, c.top), c.kit, { bpm: 96, worn: 1, room: 0.7 }), pace: [1, 0.3], gap: 2 }),
    eaten: () => ({ splice: pair(5), name: "eaten by its blows", heat: 1, sings: "hook", hook: rounds(worn, 5).line, over: way, ...beat(5), ...hiss(3) }),
    doors: (n) => ({ name: "the doors", bars: n ? 7 : 8, heat: 0.96, sings: "doors", doors: n ? end.line : seed, other: join(rest(16), lost(seed, end.line)), over: way, ...beat(5), ...fall }),
    turn: () => ({ splice: (cut) => turn((x) => cut(x.term)).lasting(16), ...turned(turn((x) => x.line), fresh), ...toll(way, 4), ...hiss(3) }),
    born: () => { const { name, line } = rounds(fresh, 1); return { name, heat: 0.9, sings: "born", born: line, over: way, ...beat(noise ? 6 : 0) }; },
    both: () => {
      const base = { ...beat(noise ? 6 : 3), ...fall, heat: 1 };
      if (chapel) {
        const over = join(way.take(8), under(whole).slice(8, 24), way.skip(8));
        return { ...base, name: "all of it, by all of them", all: stack(whole, whole.octave(-1)).means("sings"), hook: whole, over, ...toll(over, 2) };
      }
      if (drag) return { ...base, name: "she who was on it", she: saysLast(whole, "stay").means("sings"), hook: join(rest(16), seed), over: join(under(whole).take(16), way) };
      return { ...base, ...together(fresh) };
    },
  };
}

/** A tom says the word of two rounds ago. At the turn the letters are read from the right. */
function spellScenes(rand, c, { rules, letters, tune: seed }, under) {
  const all = words(rules, 7), says = (k) => chanted(all[k], letters).means("speaks"), home = under(seed);
  const back = chanted(backwards(all[4]), letters), end = back.events.at(-1), last = back.take(4 * Math.ceil((end.at + end.dur) / 4)).loop(16);
  const { rounds, turned, together } = telling(seed, home, rand.fork("word").chance(0.5));
  const fresh = born(rand, { term: "tune", line: last }, { tune: last }, { seed, way: under(last) });
  const beat = rhythm(c, seed, []), chant = (k) => stack(beat(0, 4).drums, drummed(says(k - 2)));
  const behind = (k) => inGaps(says(k), join(rest(8), says(k - 1).take(8)));
  const opening = (a, b) => join(chanted(all[a], letters, 8), chanted(all[b], letters, 8)).means("speaks");
  return {
    one: () => { const line = opening(0, 1); return { name: "one letter", bars: 4, heat: 0.36, sings: "hook", hook: line, over: under(line), ...beat(0, 4) }; },
    word: (n) => {
      const k = 2 + 2 * n, pair = [k, k + 1], line = join(pair.map(says)), over = join(pair.map((i) => under(says(i))));
      return { chant: line, name: `${all[k + 1].length} letters`, heat: 0.62 + 0.2 * n, sings: "hook", hook: line, over, low: c.pulse, drums: join(pair.map(chant)), other: join(pair.map(behind)) };
    },
    dark: () => { const line = says(2).mirror(letters.a.says[0]); return { name: "in the dark", bars: 4, heat: 0.4, sings: "other", other: line, over: under(line), ...beat(0, 4) }; },
    heard: () => {
      const line = join(says(6), chanted(backwards(all[6]), letters)).means("speaks");
      return { chant: line, name: `all ${all[6].length}, and back`, heat: 1, sings: "hook", hook: line, over: under(line), low: c.pulse, drums: join(chant(5), chant(6)) };
    },
    turn: () => ({ chant: last.take(8).lasting(16), ...turned(last, fresh), name: "read from the right" }),
    born: () => { const { name, line } = rounds(fresh, 1); return { name, heat: 0.88, sings: "born", born: line, over: home, low: c.pulse, drums: join(chant(3), chant(4)) }; },
    both: () => ({ ...together(fresh), low: c.pulse, drums: join(chant(5), chant(6)) }),
    unsaid: () => { const line = opening(2, 0); return { name: "unsaid", bars: 4, heat: 0.38, hook: line, over: under(line), pace: [1, 0.7] }; },
  };
}

const THROAT = [50, 71];
const throat = (player) => {
  const { name, given } = asked.get(player.make);
  return name === "witch" || name === "voice" || (name === "strange" && given[0].on === "throat");
};
const REACH = { hook: [46, 84], other: [46, 78], born: [60, 84], hum: [48, 81], she: [60, 84], all: [45, 84], doors: [48, 84] };
/** Seat the tune first, then its companion; bells and bass take their notes from the chord left to the bed. */
function arranged(scene, c, key, players, home) {
  if (scene.sign && throat(players.sign)) return { ...scene, sign: seated(scene.sign, key, players.sign, THROAT) };
  if (scene.sign) return scene.name === "a child" ? { ...scene, sign: seated(scene.sign, key, players.sign, [57, 84]) } : scene;
  const out = { ...scene }, beats = 4 * scene.bars, over = scene.over.loop(beats), own = readKey(key);
  for (const [name, range] of Object.entries(REACH)) {
    if (out[name]) out[name] = seated(out[name], key, players[name], throat(players[name]) ? THROAT : range);
  }
  if (out.guest && throat(players.guest)) out.guest = seated(out.guest, key, players.guest, THROAT);
  const lead = ["hook", "doors", "guest"].find((name) => out[name]);
  const tune = lead && out[lead].loop(beats).events.map((e) => ({ ...e, midi: pitch(own, e.degree, players[lead].octave + (e.oct ?? 0)) }));
  if (lead) {
    for (const name of ["other", "born", "hum", "she"]) {
      if (out[name]) out[name] = apartFrom(out[name].loop(beats), tune, over, own, players[name].octave, REACH[name], name === "other");
    }
  }
  const lines = [...Object.keys(REACH), "guest"].map((name) => out[name]).filter(Boolean);
  const way = home ?? roomFor(over, lines, own.scale), chord = (e) => soundsAt(way, e.at).chord;
  out.over = way;
  if (tune && out.other) out.other = remembered(out.other, tune, way, own, players.other.octave, REACH.other[0]);
  const across = (line) => {
    const all = line.loop(beats);
    return way.events.length === scene.bars ? all : join(way.events.map((e) => all.slice(e.at, e.at.plus(e.dur))));
  };
  out.bed = c.play ? c.play(way) : way;
  if (scene.guest) {
    const alone = c.guestLevel != null && scene.born === null ? 12.125 : 16;
    out.bed = join(rest(alone), out.bed.skip(alone));
  }
  if (scene.bell) out.bell = across(scene.bell).map((e) => ({ ...e, degree: chord(e)[0] }));
  if (scene.low) {
    const bass = across(scene.low).map(({ over, ...e }) => {
      const notes = chord(e), degree = notes[0] + e.degree - 1;
      return { ...e, degree: notes.includes(degree) ? degree : notes[0] };
    });
    out.low = seated(bass, key, players.low, [29, 40]);
  }
  if (c.softly && (scene.name === c.name || scene.hum)) {
    const touch = scene.hum ? c.softly.hum : c.softly.start;
    for (const who of Object.keys(players)) if (out[who]) out[who] = out[who].loud(touch);
  }
  return out;
}

// Semitones lost per pass, wear in the copying machine and dirt on the first print.
const STOCK = {
  "ice rink": { cellar: 1.8, beats: 1, fall: 0.04, wear: 0.35, worn: 0.55 },
  vespers: { cellar: 1.3, beats: 2, fall: 0, worn: 0.42, beside: 0.35 },
  "cigarette burns": { cellar: 0.85, beats: 3 / 4, fall: 0.25, wear: 0.65, worn: 0.8 },
  "crushing plant": { cellar: 0.65, beats: 1 / 2, fall: 0.06, wear: 0.95, worn: 1 },
  "lip reading": { cellar: 0.55, beats: 3 / 2, fall: 0, wear: 0.35, worn: 0.65 },
  "red balloons": { cellar: 1.5, beats: 3 / 4, fall: 0.15, wear: 0.65, worn: 0.75 },
  "back of the bus": { cellar: 0.7, beats: 1, fall: 0.2, wear: 0.65, worn: 0.95 },
  "black pennants": { cellar: 1.65, beats: 3 / 2, fall: 0.02, wear: 0.65, worn: 0.5, beside: 0.3 },
  negative: { cellar: 1.1, beats: 3 / 4, fall: 0, wear: 0.95, worn: 1 },
  "three knots": { cellar: 1.2, beats: 2 / 3, fall: 0.03, wear: 0.65, worn: 0.7 },
  floodlit: { cellar: 2, beats: 1 / 2, fall: 0.08, wear: 0.65, worn: 0.9 },
  "last ferry": { cellar: 1.45, beats: 4 / 3, fall: 0.22, wear: 0.35, worn: 0.68 },
};

/** Spells grow by letters rather than wounds. Each letter borrows a mouth from the opening. */
function lettersOn(print, key, chant, back) {
  const [start] = print.events, letters = start.tape.beat.events;
  const midi = (e) => pitch(key, e.degree, start.tape.player.octave + (e.oct ?? 0));
  return chant.map((e) => {
    const cost = (x) => Math.abs(midi(x) - midi(e)) + (x.letter === e.letter ? 0 : 7);
    const from = letters.reduce((a, b) => cost(a) <= cost(b) ? a : b);
    const rate = 2 ** ((midi(e) - midi(from)) / 12), dur = Math.min(Number(e.dur), Number(from.dur) / rate);
    return { ...start, at: e.at, from: Number(from.at), rate, rev: e.at >= back, dur: q(Math.max(1, Math.floor(dur * 16)) / 16) };
  });
}

/** Cut before lowering the head: even a slow reel catches the downbeat every two beats. */
function generation(line, stock, age, key, reel) {
  const down = stock.fall * age;
  const cuts = join(line.bars(2)).pitch(-down);
  if (!stock.wear) return cuts.crush(2 + age);
  return cuts.map((e) => {
    const { player, beat } = e.tape;
    if (!throat(player)) return { ...e, tape: reel };
    const note = beat.events.findLast((x) => x.at <= e.from);
    const midi = pitch(key, note.degree, player.octave + (note.oct ?? 0)) + 12 * Math.log2(e.rate);
    const [low, high] = THROAT, oct = midi < low ? Math.ceil((low - midi) / 12) : midi > high ? Math.floor((high - midi) / 12) : 0;
    return { ...e, tape: reel, rate: e.rate * 2 ** oct };
  });
}

/** The harmony follows the nearest semitone. Between steps leave only a brief outline. */
function sink(scene, key, players, fall) {
  if (fall < 0.15) return;
  const semis = Math.round(-fall);
  if (Math.abs(fall + semis) > 0.2) scene.bed = scene.bed.short(0.4);
  if (!semis) return;
  scene.bed = scene.bed.roots();
  for (const who of ["bed", "low", "other", "hum", "bell"]) {
    const line = scene[who];
    if (!line) continue;
    const floor = who === "low" ? 28 : REACH[who]?.[0] ?? 36;
    scene[who] = line.map((e) => {
      const oct = e.oct ?? 0, midi = pitch(key, e.degree, players[who].octave + oct);
      return { ...e, semis, oct: midi + semis < floor ? oct + 1 : oct };
    });
  }
}

// The voices above and the wet cellar below share only the beat.
function house(c) {
  const { cellar, beats } = STOCK[c.name];
  return {
    room: room({ seconds: 8, size: 2.5, dark: c.kind === "chapel" ? 0.48 : 0.62 }),
    cellar: room({ seconds: cellar, size: 0.42, dark: 0.43 }),
    echo: echo({ beats, again: c.kind === "hex" ? 0.58 : 0.43, dark: 0.68, into: "room" }),
  };
}

function copies(sections, c, key, players) {
  const first = sections.find((s) => !s.sign), stock = STOCK[c.name], own = readKey(key);
  const print = tape(first.hook, c.hook, { over: first.over, key, worn: stock.worn, room: 0.4 }), cut = splicer(print, own);
  let age = 0, roll = print;
  // Dub at high speed, before the knife: a rewritten splice can call back a bar it left out.
  // After six transfers even a reprise uses the last of the seven reels.
  const next = () => {
    if (stock.wear && age <= 6) roll = tape(roll, players.tune, { bpm: 144, worn: stock.wear, room: 0.12 });
    return roll.events[0].tape;
  };
  return sections.map(({ splice, chant, ...s }) => {
    // The visitor can have the birth too. Let the room back in only for the reunion.
    if (s.born !== undefined && s.heat < 1) {
      const who = s.born ? "born" : "guest";
      s.move = { [who]: { room: -29, echo: -36, level: players[who].level + 0.6 }, room: { level: [-9, -5, 0] } };
    }
    if (!splice && !chant) return s;
    const line = splice ? splice(cut) : lettersOn(print, own, s.hook ?? chant, s.hum ? 0 : s.heat === 1 ? 16 : Infinity);
    const open = 1 - 0.06 * age;
    const stockHere = s.guest ? { ...stock, fall: 0 } : stock;
    const passes = line.bars(16).map((part) => {
      age++;
      return generation(part, stockHere, age, own, next());
    });
    s.tune = join(passes);
    if (s.guest) s.tune = join(rest(16), s.tune.skip(16));
    if (s.heat < 0.5) s.tune = s.tune.loud(c.softly?.hum ?? 0.55);
    s.sweep = { tune: [open, 1 - 0.06 * age] };
    const distance = (k) => -17 + 1.5 * k;
    s.move = { tune: { room: [distance(age - passes.length), distance(age)] } };
    if (stock.beside && s.hook && !s.hum) s.hook = s.hook.loud(stock.beside);
    else delete s.hook;
    if (s.tape) delete s.bed;
    else if (!s.guest) sink(s, own, players, (age - (passes.length - 1) / 2) * stock.fall);
    return s;
  });
}

export default function witchHouse(rand) {
  const c = character(rand), { kind } = c, mode = rand.pick(MODES[kind]), seed = seeded(rand, kind);
  const key = `${rand.pick("d", "e", "f", "f#", "g", "c#")} ${mode}`, sign = SIGNS(rand, seed.tune), guest = visitor(rand);
  const more = { 2: -1.6, ...(["rave", "hex"].includes(kind) ? { 5: 0.5 } : { 3: 0.4 }) };
  const under = (line) => gloom(ground(line, mode, 4, { more, last: [1, 6, 4] }));
  const scenes = (kind === "hex" ? spellScenes : tapeScenes)(rand, c, seed, under);
  scenes.sign = (n) => ({ name: sign.is, bars: 2, heat: 0.38, bare: true, sign: sign.says(n), pace: sign.pace ?? 1 });
  const players = {
    drums: drums(c.kit, { level: c.drumLevel ?? -3, room: -60, cellar: kind === "hex" ? -11 : -7, press: c.press ?? 0 }), low: c.bass, bed: c.bed, hook: c.hook, born: c.born,
    tune: deck({ level: c.hook.level + 1.5, room: -17, echo: Math.min(-14, c.hook.echo), duck: c.hook.duck }),
    ...(kind !== "static" && { other: kind === "hex" ? cello({ level: -6, octave: 3 }) : strings("viola", { level: -8, octave: 4 }) }),
    ...(c.bell && { bell: c.bell, all: choir({ level: -5, octave: 4, room: -7 }) }),
    ...(kind === "drag" && { she: singer("soprano", { level: -1, octave: 4, room: -14 }), tape: drums(c.kit, { level: -8 }) }),
    ...(kind === "static" && { hiss: drums("break", { level: -12 }) }), ...(c.doors && { doors: c.doors }), ...(c.air && { air: sweeps({ level: -8 }) }),
    hum: choir({ singers: 1, level: -6, octave: 4, room: -5 }), sign: sign.who, ...guest.players,
  };
  // A visitor can have a later copy, never the first eight bars of the beat.
  const sections = journey(rand, c.route, scenes, [], { bars: 8 }, (all) => {
    const first = all.findIndex((x) => !x.sign), intro = all[first];
    for (const [who, beats] of Object.entries(c.wait ?? {})) intro[who] = join(rest(beats), intro[who].skip(beats));
    const came = guest.comes(all.map((x, i) => (i <= first + 1 || x.bars !== 8 ? { ...x, bare: true } : x)), { key });
    // On the ferry the box doubles the visitor when the band rejoins, just behind the fourth downbeat.
    const i = came.findIndex((x) => x.guest && x.born === null);
    if (i >= 0 && c.guestLevel != null) {
      players.guest = { ...players.guest, level: c.guestLevel };
      const back = (line) => join(rest(12.125), line.skip(12.125)).loud(1.3);
      const drums = all[i].drums.map((e) => e.at.is(12) ? { ...e, at: e.at.plus(1 / 8) } : e);
      came[i] = { ...came[i], guest: came[i].guest.loud(1.3), hook: back(came[i].guest), drums: back(drums), low: back(all[i].low) };
    }
    return came;
  });
  // The opening and the homecoming must stand on the same chords, even when a second tune joins in.
  const last = sections.findLast((x) => x.heat === 1), both = arranged(last, c, key, players);
  const home = both.all ? join(both.over.take(8), both.over.skip(24)) : both.over.skip(16);
  const told = sections.map((x) => (x === last ? both : arranged(x, c, key, players, x.name === c.name ? home : undefined)));
  const recorded = copies(told, c, key, players);
  mouths(recorded, c);
  return song({
    title: DRESSED(rand, SPELLS.map((all) => rand.pick(all)).join(" ")), kind, key, bpm: rand.int(...c.bpm), swing: c.swing, players,
    desk: house(c), master: { loud: 0.5, top: -3 },
  }, function* () { yield* recorded; });
}

// The mouths that sing the last copy have been there almost from the start. Under the reels
// they hum the roots at the speed of the tape, breathing in fives and sevens against its fours.
function mouths(sections, c) {
  const early = [];
  let beats = 0;
  for (const s of sections) {
    if (beats >= 96 || s.sign) break;
    early.push(s);
    beats += 4 * s.bars;
  }
  const solo = join(early.map((s) => s.hum?.loop(s.bars * 4) ?? rest(s.bars * 4)));
  const line = join(early.map((s) => {
    if (s.hum || !s.low || s.guest || s.born) return rest(s.bars * 4);
    const semis = s.low.events[0]?.semis ?? 0;
    const root = s.over.roots();
    return (semis ? root.with({ semis }) : root).loud(c.kind === "chapel" ? 0.6 : 0.48);
  }));
  const held = [];
  for (const e of line.events) {
    const last = held.at(-1);
    if (!e.how && !last?.how && last?.degree === e.degree && last.semis === e.semis && last.at.plus(last.dur).is(e.at)) last.dur = last.dur.plus(e.dur);
    else held.push({ ...e });
  }
  const drone = phrase(held, line.len), breaths = [];
  for (let at = 0; at < beats;) {
    const next = Math.min(beats, at + (breaths.length % 2 ? 28 : 20));
    const wait = at ? 1 : 3;
    const air = join(rest(wait), drone.slice(at + wait, next)).curve({ air: [0.85, -0.4, 0.2, 0.9] });
    breaths.push(air);
    at = next;
  }
  const hum = through(join(breaths).and(solo).curve({ bright: [-0.85, -0.5, 0.55, -0.15], rock: [-0.6, 0.15, 0.7, 0] }));
  for (const s of early) s.hum = hum;
  for (const s of sections) if (s.hum && s.heat <= 0.4) s.move = { ...s.move, hum: { level: s.tune ? -9 : -14 } };
}
