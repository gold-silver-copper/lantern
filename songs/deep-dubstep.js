// Deep dubstep: music for a room with too many loudspeakers and hardly any light. Half time at a hundred and forty,
// a sub one stands in, few drums and much air between them, a hand somewhere far off, a chord thrown into an echo; and one mouth
// that takes seventeen bars to open. Nothing in it is in a hurry, and nobody comes in where one has counted to.
//
// What it is built on: "space is just as much of an instrument as a kick or a snare" (Loefah to Blackdown, 2005); "come
// meditate on bass weight" (what DMZ wrote on its bills); the hands do the moving, while all else stands (Shackleton, 2006); a line
// that keeps on circling round (Burial, 2006); and of dub, that the desk is played too: a word goes into the echo, is said again
// louder and louder, and is cut dead by the drop. How its lines are laid over one another is in music/deep-dubstep.js.
import { song, chords, echo, hits, notes, room, through } from "../music/index.js";
import { BAR, Ground, MOVES, lives, spoken } from "../music/deep-dubstep.js";
import { turns } from "../music/random.js";
import {
  accordion, bell, bowl, cello, choir, clean, drums, epiano, flute, haze, kora, lead, marimba, monks, ney, organ, oud, reese, siren, stab, strings, sub808, sweeps, tonewheels, trombone, vibraphone, violin, voice, wobble,
} from "../players/index.js";

/** Two bars, or three, of a sub in threes. */
const third = (rows) => hits(rows, 1 / 3);
/**
 * Whole characters, by hand. `way`: the chords, which mostly stand still. `strikes`: how the `stab` is struck, round in as many bars as are written.
 * `place`: the yard they stand in and its echo. `mouths`: what the wub is, and what it turns into. Each has three takes of each of three
 * parts, and these go round at paces of their own (`turns`): `beats`, a drummer, a second pair of hands and what the sub says; `ways`,
 * scenes with their bars; `voices`, who has the tune, and the sentence of the mouth.
 */
export const CHARACTERS = {
  // One stands with closed eyes. Hands on skins, a flute out of another country, a sub that steps.
  "the meditation": {
    bpm: [139, 141], swing: 0.55, tonics: ["f", "f#", "g"], mode: "phrygian", kit: "dub", way: chords`i:28 | II:4 | i:20`, mouths: ["deep", "yoi"],
    bed: haze("dark", { level: -14, attack: 1.2, release: 2 }), stab: tonewheels({ level: -11, octave: 3 }), strikes: "--x------------- ---------------- --x-------x----- ----------------",
    place: { yard: { seconds: 4.2, size: 1.8, dark: 0.5 }, dub: { beats: 3 / 4, again: 0.5, dark: 0.7 } },
    beats: [
      [hits({ kick: "X---------x----- X---------------", snare: "--------X-------", hat: "--x---x---x--xx-" }), hits({ conga: "x--x--x---x----- ------x--x------ x--x-----------x", shaker: "x-o-x-o-x-o-x-o-" }), notes`1:3/2 1:1/2 -:1 5:1 | 1:3 -:1 | 1:3/2 1:1/2 -:1 3:1 | 4:2 3:1 1:1 | 1:3 -:1`],
      [hits({ kick: "X------x-------- X-----------x---", snare: "--------X-------", rim: "---x------x----- ---x---------x--" }), hits({ darbuka: "X--x--X-x--x-x-- X--x--X-------x-", frame: "x-------x------- ----------------" }), notes`1:4 | -:1 1:1 5:1 4:1 | 1:4 | -:1 1:1 3:1 5:1 | 1:4 | 4:3 -:1 | 1:4`],
      [hits({ kick: "X---------------", snare: "--------X-------", foot: "x---x---x---x---" }), hits({ conga: "x-----x-x---x--- --x-----x-x-----", slap: "----------x----- ---------------x", shaker: "--x---x---x---x-" }), notes`1:1 1:1 1:1 1:1 | 1:1 1:1 4:1 3:1 | 1:1 1:1 1:1 1:1 | 5:1 5:1 4:1 3:1 | 1:2 -:2 | 1:3 -:1`],
    ],
    ways: ["hands:11 floor:30 hole:9 wide:37 smoke:7", "rain:9 floor:26 word:13 steps:34 hole:6 floor:13 drown:7", "pressure:14 wide:35 echo:10 turned:31 stop:3 smoke:6"],
    voices: [
      { tune: [flute({ level: -5, octave: 4 }), notes`-:4 | 5:3 6:1 | 5:2 3:2 | 2:1 1:3 | -:4 | 3:3/2 4:1/2 5:2 | 1:4`], says: "1:19opens*1/2 5:6shivers*1 1:11sinks*1" },
      { tune: [ney({ level: -5, octave: 4 }), notes`1:5 2:1 1:2 | -:4 | 5:3 4:1/2 3:1/2 | 2:4 | 1:4`], says: "1:7waits*1/2 1:21breathes*1/2 5:9circles*1/2" },
      { tune: [kora({ level: -4, octave: 4 }), notes`5:1 8:1 7:1/2 5:3/2 | -:4 | 4:1 5:1 3:2 | -:4 | 1:1/2 2:1/2 3:1 1:2`], says: "1:17opens*1 1:5tears*1 4:13sinks*3/2" },
    ],
  },
  // Almost nothing is there. A snare like a tree that is hit, and a hole one falls into.
  "the goat": {
    bpm: [139, 140], tonics: ["e", "f", "f#"], mode: "minor", kit: "heavy", way: chords`i:44`, mouths: ["hollow", "growl"],
    bed: haze("air", { level: -15, attack: 1.5, release: 2 }), stab: stab("brass", { level: -13, octave: 3 }), strikes: "---------------- ------------x--- ---------------- ---------------- --x------------- ---------------- ---------------- ------x---------",
    place: { yard: { seconds: 2.6, size: 1.2, dark: 0.35 }, dub: { beats: 1, again: 0.42, dark: 0.75 } },
    beats: [
      [hits({ kick: "X--------------- X--x------------", snare: "--------X-------" }), hits({ tek: "------x--------- --------------x- ----------------" }), notes`1:6 -:2 | 1:3 5:1 | 1:5 -:3 | 7:3/2 5:1/2 -:2`],
      [hits({ kick: "X---------x-----", snare: "--------X-------", hat: "x---x---x---x---" }), hits({ slap: "---x------------ ----------x----- ---------------- -----x----------", shaker: "----x-------x---" }), notes`1:7/2 -:1/2 | -:2 1:2 | 1:4 | -:3 5:1 | 4:3 -:1`],
      [hits({ kick: "X-----x--------- ---------------- X---------------", snare: "--------X-------", rim: "---------------- ----x-----------" }), hits({ frame: "x--------------- ------x---------", ka: "--------------xx ----------------" }), notes`1:8 | -:2 3:1 4:1 | 1:6 -:2 | 5:2 4:2 | 1:4`],
    ],
    ways: ["pressure:10 floor:33 under:7 floor:19 hole:9 turned:29 stop:2", "word:9 floor:27 hole:14 wide:41 drown:9", "echo:13 floor:38 hands:9 turned:30 smoke:10"],
    voices: [
      { tune: [trombone({ level: -7, octave: 3 }), notes`1:4 | 3:3 -:1 | -:4 | 2:3/2 1:5/2 | -:4 | -:4`], says: "1:23opens*1/2 -:2 1:13tears*1" },
      { tune: [monks({ level: -8, singers: 2, octave: 3 }), notes`1:8 | -:4 | 5:6 -:2 | -:4 | 4:3 3:1`], says: "1:6waits*1 1:18sinks*1 5:14leans*1/2" },
      { tune: [siren("air", { level: -13, octave: 4 }), notes`5:3 -:1 | -:4 | -:4 | 5:2 -:2 | -:4 | -:4 | -:4`], says: "1:14shivers*1/2 1:18opens*1 4:5circles*1" },
    ],
  },
  // A night bus in the rain: two steps with a stroke missing, a voice that was somebody's once.
  "the night bus": {
    bpm: [134, 138], swing: 0.6, tonics: ["f#", "g", "g#"], mode: "minor", kit: "dusty", way: chords`i7:20 | VI7:8 | iv7:16`, mouths: ["water", "wub"],
    bed: haze("warm", { level: -12, attack: 1.4, release: 2.4 }), stab: epiano({ level: -9, octave: 3, tremolo: 0.7 }), strikes: "------x--------- ---------------- --------------x- ----------------", rains: true,
    place: { yard: { seconds: 5.5, size: 2.2, dark: 0.6 }, dub: { beats: 3 / 4, again: 0.55, dark: 0.75 } },
    beats: [
      [hits({ kick: "X---------x----- X--x------x-----", snare: "----x-------X---", hat: "x-xx-xx-x-x--xx-", rim: "------x------x--" }), hits({ tek: "-------x---x---- ---x-----------x --------x-------", claps: "----o------- ----" }), notes`1:3/2 -:1/2 5:2 | 1:3 -:1 | 1:3/2 -:1/2 3:1 4:1 | 6:1 5:3 | 1:4`],
      [hits({ kick: "X-----x--------- ---x------x-----", snare: "--------X------- --------X-----x-", hat: "x--x--x-x--x--x-" }), hits({ ka: "---x--x----x---- ------x------x--", shaker: "x-xx-x-xx-xx-x-x" }), notes`1:2 -:1 1:1 | 5:3 -:1 | 4:2 -:1 4:1 | 1:3 -:1 | 1:2 7:2 | 5:4 | 1:4`],
      [hits({ kick: "X------x--x-----", snare: "----x-------x--- ----x-----x-x---", open: "--x-----------x-", hat: "x---xx--x---x-x-" }), hits({ tek: "x--x---x--x----- -----x--x----x--" }), notes`1:4 | -:2 5:1 7:1 | 1:4 | 4:3 3:1 | 1:3 -:1 | 5:2 3:2`],
    ],
    ways: ["rain:13 floor:28 word:9 wide:33 rain:5 floor:11 smoke:6", "word:10 wide:31 rain:12 floor:35 drown:9", "echo:7 floor:21 rain:10 turned:26 hole:6 wide:21 smoke:7"],
    voices: [
      { tune: [voice("oh", { level: -4, octave: 4 }), notes`-:1 5:1/2 4:1/2 3:2 | 1:1 -:3 | -:4 | -:2 7:1 5:1 | 5:3 -:1 | 4:1 3:3 | -:4`], says: "1:18breathes*1/2 1:7leans*1/2 5:11opens*1" },
      { tune: [voice("ah", { level: -4, octave: 4 }), notes`8:1/2 7:1/2 5:3 | -:4 | 5:1/2 4:1/2 3:1 1:2 | -:4 | -:4`], says: "1:5waits*1 1:22opens*3/4 1:9sinks*1" },
      { tune: [voice("oo", { level: -4, octave: 4 }), notes`3:3 2:1 | 1:2 -:2 | -:4 | 5:3/2 4:1/2 5:2 | -:4 | 3:2 1:2`], says: "1:13leans*1/4 5:6breathes*1/2 1:19shivers*1/2" },
    ],
  },
  // It wobbles, and in threes; the whole floor pulls a face.
  "the haunting": {
    bpm: [140, 142], tonics: ["f", "f#", "g"], mode: "harmonic", kit: "tight-heavy", way: chords`i:12 | iv:8 | i:16`, mouths: ["wub", "tear"],
    bed: choir({ level: -16, octave: 3, singers: 2, vowel: "u" }), stab: organ("reed", { level: -14, octave: 3 }), strikes: "--------------x- ---------------- ------x--------- x---------------",
    place: { yard: { seconds: 3.2, size: 1.4, dark: 0.3 }, dub: { beats: 2 / 3, again: 0.5, dark: 0.6 } },
    beats: [
      [third({ kick: "X-------x--- X-----------", snare: "------X-----", hat: "x-xx-xx-xx-x" }), third({ conga: "x--x-x--x--- ----x-x----x x--x--------", shaker: "x-xx-xx-xx-x" }), notes`1:3 -:1 | 1:4 | 5:3 4:1 | 3:4 | 1:3 -:1`],
      [third({ kick: "X----x------ X----x---x--", snare: "------X-----", foot: "x--x--x--x--" }), third({ frame: "x-----x----- ---x--------", tek: "--x-x--x-x-- ---------x-x" }), notes`1:4 | 1:2 4:1 3:1 | 1:4 | -:2 5:2 | 4:3 -:1 | 1:4 | 3:2 1:2`],
      [third({ kick: "X----------- ---x-----x-- X-----------", snare: "------X-----", ride: "x-xx-xx-xx-x" }), third({ slap: "---------x-- --x---------", darbuka: "X--x--X-xx-x X--x--------" }), notes`1:2 -:2 | 1:2 -:1 5:1 | 4:2 -:2 | 3:3 1:1 | 1:4 | -:4`],
    ],
    ways: ["echo:9 floor:29 hole:7 turned:22 hole:5 wide:27 stop:2 smoke:5", "pressure:11 floor:34 word:10 wide:39 smoke:9", "hands:7 wide:25 under:10 floor:31 hole:6 turned:18 drown:7"],
    voices: [
      { tune: [violin({ level: -7, octave: 4 }), notes`5:3 6:1 | 5:1 4:1 3:2 | -:4 | 7:2 8:2 | -:4`], says: "1:17shivers*1 5:7sinks*3 1:12circles*3/2" },
      { tune: [cello({ level: -5, octave: 3 }), notes`1:2 3:1 2:1 | 1:4 | -:4 | 4:2 3:1 2:1 | 1:3 -:1 | -:4 | -:4`], says: "1:9tears*3 1:21sinks*3 4:6breathes*3/4" },
      { tune: [lead({ level: -10, shape: "square", drive: 1, open: 2600, octave: 4 }), notes`1:1 3:1 5:2 | -:4 | 8:1 7:1 5:2 | -:4 | 4:1 3:1 1:2 | -:4`], says: "1:20opens*3 -:1 1:5tears*3 5:13sinks*3/2" },
    ],
  },
  // A sound system on a Sunday: the kick on all four, an organ off the beat, a melodica in a tin roof.
  "the yard": {
    bpm: [139, 141], swing: 0.56, tonics: ["g", "g#", "a"], mode: "minor", kit: "dub", way: chords`i:12 | iv:8 | i:16`, mouths: ["pluck", "horn"],
    bed: tonewheels({ level: -16, octave: 3 }), stab: clean({ level: -7, octave: 3 }), strikes: "----x-------x---",
    place: { yard: { seconds: 2.4, size: 0.9, dark: 0.2 }, dub: { beats: 3 / 4, again: 0.62, dark: 0.55 } },
    beats: [
      [hits({ kick: "X---X---X---X---", snare: "--------X-------", rim: "---x------x----- ---x---x------x-", hat: "--x---x---x---x-" }), hits({ conga: "------x--x------ ----------x-x---", claps: "---------------- ---------------- --------x-------" }), notes`1:1 -:1/2 1:1/2 3:1 4:1 | 5:2 -:2 | 1:1 -:1/2 1:1/2 3:1 4:1 | 5:1 4:1 3:2 | 1:3 -:1`],
      [hits({ kick: "--------X-------", snare: "--------X-------", hat: "x-x-x-x-x-x-x-xx" }), hits({ frame: "x-------x-------", conga: "------x--------- ----x-x--------- --x-----------x-" }), notes`1:3/2 1:1/2 5:1 1:1 | -:2 7:1 5:1 | 4:3/2 4:1/2 5:1 4:1 | 1:4 | 1:3/2 1:1/2 5:1 7:1 | 5:2 -:2 | 1:4`],
      [hits({ kick: "X---X---X---X---", snare: "----x-------x---", open: "--x---x---x---x-" }), hits({ slap: "-------x--x----- -------x------xx", shaker: "x-xxx-xxx-xxx-xx" }), notes`1:2 5:1 4:1 | 3:2 1:2 | -:4 | 1:2 5:1 7:1 | 5:4 | -:4`],
    ],
    ways: ["echo:11 steps:31 hole:9 wide:35 drown:9", "word:7 steps:22 echo:13 floor:29 hole:6 steps:25 smoke:5", "hands:9 floor:27 echo:14 wide:39 stop:3 drown:6"],
    voices: [
      { tune: [accordion({ level: -6, octave: 4 }), notes`5:1 4:1/2 3:1/2 4:2 | -:4 | 3:1 4:1/2 5:1/2 1:2 | -:4 | 7:3/2 5:5/2 | -:4 | -:4`], says: "1:18breathes*1/2 4:5leans*1 1:13opens*1/2" },
      { tune: [trombone({ level: -6, octave: 3 }), notes`5:3/2 5:1/2 7:1 5:1 | 4:2 3:2 | -:4 | -:4 | 1:3 -:1`], says: "1:6waits*1/2 5:9shivers*1/2 1:21sinks*1" },
      { tune: [siren("dub", { level: -14, octave: 5 }), notes`1:2 -:2 | -:4 | -:4 | -:2 5:2 | -:4 | -:4`], says: "1:15opens*1/2 1:19circles*1/2 4:3tears*1" },
    ],
  },
  // Hands and hands and hands, in fives and sevens, over an organ that holds one note.
  "the skull": {
    bpm: [138, 141], tonics: ["e", "f", "f#"], mode: "hijaz", kit: "room", way: chords`i:60`, mouths: ["hollow", "water"],
    bed: organ("flute", { level: -15, octave: 3 }), stab: marimba({ level: -8, octave: 4 }), strikes: "--x--x--x--x---- ---------------- ----x--x--------",
    place: { yard: { seconds: 3.6, size: 1.6, dark: 0.45 }, dub: { beats: 5 / 4, again: 0.48, dark: 0.6 } },
    beats: [
      [hits({ kick: "X---------x-----", snare: "--------X-------" }), hits({ darbuka: "X--x-xx--X--x-x--x--", frame: "x---------x---------", shaker: "x-ox-" }), notes`1:5 -:3 | 1:3 2:1 | 1:6 5:1 4:1 | 1:4`],
      [hits({ kick: "X------x-------- X--------------x", snare: "--------X-------", rim: "--x--x----x--x--" }), hits({ conga: "x--x---x-x---x", tek: "--x--x-", davul: "X-------------" }), notes`1:4 | -:1 5:3 | 1:4 | -:1 4:2 3:1 | 1:7 -:1 | -:4`],
      [hits({ kick: "X--------------- ------x---------", snare: "--------X-------", foot: "x---x---x---x---" }), hits({ frame: "x--x--x--x--", slap: "-----x-----------x--", ka: "x-xx-xx-x-" }), notes`1:2 1:1 5:1 | 4:4 | 1:2 1:1 3:1 | 1:4 | -:4`],
    ],
    ways: ["hands:17 floor:34 hole:7 wide:36 smoke:9", "pressure:9 floor:25 hands:14 turned:38 hands:5 drown:8", "rain:7 hands:9 wide:31 hole:10 floor:35 smoke:8"],
    voices: [
      { tune: [oud({ level: -5, octave: 3 }), notes`1:1/2 2:1/2 3:1 2:1 1:1 | -:4 | 5:1 4:1/2 3:1/2 2:2 | 1:3 -:1 | -:4 | -:4 | -:4`], says: "1:24leans*1/2 1:5tears*1 5:9sinks*1" },
      { tune: [ney({ level: -6, octave: 4 }), notes`5:6 6:1 5:1 | -:4 | 4:3 3:1 | 2:1 1:3`], says: "1:11waits*1/4 1:19opens*3/4 1:7circles*1" },
      { tune: [monks({ level: -8, singers: 2, octave: 3 }), notes`1:8 | 2:2 1:6 | -:8`], says: "1:13breathes*1/4 5:8shivers*1/2 1:17sinks*3/4" },
    ],
  },
  // A church after everybody has gone. What stands there is large and does not mind one.
  "the crypt": {
    bpm: [140, 141], tonics: ["f", "f#", "g"], mode: "harmonic", kit: "hall", way: chords`i:20 | VI:12 | i:12`, mouths: ["growl", "metal"],
    bed: choir({ level: -13, octave: 3, singers: 3, vowel: "o" }), stab: bell("dark", { level: -10, octave: 4 }), strikes: "x--------------- ---------------- ---------------- ------------x---",
    place: { yard: { seconds: 8, size: 2.8, dark: 0.45 }, dub: { beats: 3 / 2, again: 0.4, dark: 0.7 } },
    beats: [
      [hits({ kick: "X--------------- X---------x-----", snare: "--------X-------", hat: "----x-------x---" }), hits({ frame: "x--------------- ---------------- ------x---------", tek: "----------x---x-" }), notes`1:7 5:1 | 1:4 | 4:3 3:1 | 1:4`],
      [hits({ kick: "X-----x---------", snare: "--------X-------", tom: "---------------- -------------x-x ----------------" }), hits({ davul: "X--------------- --------x-------", ka: "--x---x---x---x-" }), notes`1:3 -:1 | -:2 1:2 | 3:3 -:1 | 5:4 | 1:8`],
      [hits({ kick: "X--x------------ X---------------", snare: "--------X-------", ride: "x---x---x---x---" }), hits({ slap: "-----------x---- ---------------- ---x------------", shaker: "x---o---x---o---" }), notes`1:4 | 1:3 3:1 | 4:4 | 5:3 4:1 | 1:4 | -:4 | -:2 5:2`],
    ],
    ways: ["word:12 floor:31 hole:11 wide:33 drown:9", "echo:9 floor:37 rain:8 turned:27 stop:2 drown:11", "pressure:13 wide:29 word:11 floor:34 smoke:9"],
    voices: [
      { tune: [voice("ah", { choir: true, level: -7, octave: 4, singers: 2 }), notes`5:4 | 6:2 5:2 | 3:4 | -:4 | 2:3 1:1 | 1:4 | -:4`], says: "1:21opens*1/4 -:1 5:6tears*1/2 1:9sinks*1" },
      { tune: [organ("principal", { level: -9, octave: 4 }), notes`1:2 3:2 | 5:4 | 4:2 3:2 | 1:4 | -:4 | -:4`], says: "1:10tears*1/2 1:16breathes*1/2 5:11leans*1/2" },
      { tune: [strings("viola", { players: 4, level: -7, octave: 4 }), notes`5:7 4:1 | 3:4 | 2:3 1:1 | -:4`], says: "1:7waits*1/2 5:5shivers*1 1:25opens*1/2" },
    ],
  },
  // Many bows and a grievance. A drum on every beat of a march nobody has ordered.
  "the refusal": {
    bpm: [139, 141], swing: 0.54, tonics: ["g", "g#", "a"], mode: "minor", kit: "heavy", way: chords`i:16 | VI:8 | iv:12`, mouths: ["horn", "yoi"],
    bed: strings("cello", { players: 4, level: -12, octave: 3 }), stab: strings("violin", { players: 4, level: -10, octave: 4 }), strikes: "x--x--x--------- ---------------- ---------------- x--x------------ ---------------- ---------------- ---------------- ----------------",
    place: { yard: { seconds: 3, size: 1.5, dark: 0.3 }, dub: { beats: 3 / 4, again: 0.45, dark: 0.6 } },
    beats: [
      [hits({ kick: "X-----x---x----- X-----x---------", snare: "--------X-------", tom: "---------------- ------------x-x-" }), hits({ davul: "X---x---X---x---", conga: "--x--x--x-x--x-- ------x---x--x-- x-x-----------x-" }), notes`1:1 1:1 1:1 1:1 | 1:1 1:1 5:1 4:1 | 3:1 3:1 3:1 3:1 | 4:2 5:2 | 1:4`],
      [hits({ kick: "X--------------- X------x--------", snare: "--------X-------", hat: "x-xxx-x-x-xxx-x-" }), hits({ frame: "x--x--x-x--x--x-", claps: "---------------- --------x-------" }), notes`1:3 5:1 | 4:4 | 1:3 7:1 | 5:4 | 1:3 -:1 | -:4 | 3:3 1:1`],
      [hits({ kick: "X---X---X---X---", snare: "--------X-------", floor: "---------------- ---------------- ------x---x---x-" }), hits({ slap: "----x--x-------- ----x--x----x-x-", shaker: "x-x-x-x-x-x-x-x-" }), notes`1:2 -:2 | 1:2 3:1 4:1 | 5:4 | -:4 | 4:2 3:2 | 1:4`],
    ],
    ways: ["word:9 floor:28 echo:7 wide:41 hole:5 steps:14 smoke:6", "hands:10 steps:27 word:15 wide:35 drown:7", "rain:6 pressure:7 floor:33 hole:9 turned:38 stop:3"],
    voices: [
      { tune: [strings("violin", { players: 5, level: -5, octave: 4 }), notes`5:3 4:1 | 3:4 | 7:3 5:1 | 5:4 | 4:2 3:2 | 1:4 | -:4 | -:4 | -:4`], says: "1:17opens*1 4:7tears*1 1:13sinks*1" },
      { tune: [cello({ level: -4, octave: 3 }), notes`1:3 2:1 | 3:4 | 5:3 4:1 | 1:4 | -:4 | -:4 | -:4`], says: "1:13shivers*1/2 -:2 5:5tears*3/2 1:18breathes*1/2" },
      { tune: [trombone({ level: -6, octave: 3 }), notes`1:1 1:1 5:2 | 4:3 -:1 | 3:1 3:1 5:2 | 1:4 | -:4`], says: "1:6sinks*2 1:22opens*1/2 5:9circles*1" },
    ],
  },
  // Under water something looks for something. Once in seven bars it gets an answer.
  "the sounding": {
    bpm: [136, 140], tonics: ["e", "f", "f#"], mode: "dorian", kit: "wide", way: chords`i9:36 | iv7:20`, mouths: ["water", "deep"],
    bed: haze("glass", { level: -14, octave: 4, attack: 2, release: 3 }), stab: vibraphone({ level: -8, octave: 5 }), strikes: "x--------------- ---------------- ---------------- ---------------- ---------------- ---------------- --------------x- ---------------- ----------------",
    place: { yard: { seconds: 9.5, size: 3, dark: 0.55 }, dub: { beats: 7 / 4, again: 0.6, dark: 0.75 } },
    beats: [
      [hits({ kick: "X---------------", snare: "--------X-------", hat: "--------------x- ----------------" }), hits({ tek: "-----x---------- ---------------- ----------x-----", shaker: "o-------o-------" }), notes`1:10 -:2 | 5:6 -:2 | 4:3 1:5`],
      [hits({ kick: "X---------x----- ----------------", snare: "--------X-------", perc: "---x--------x--- ------x---------" }), hits({ conga: "x--------------- ------x--------- ---------------- --x-------------" }), notes`1:4 | -:4 | 1:3 5:1 | 7:4 | 5:4 | -:4 | 1:4`],
      [hits({ kick: "X--------------- ------x---------", snare: "--------X-------", rim: "----x---------x- --------------x- ----x-----------" }), hits({ frame: "x-----------x--- ----------------", ka: "------x-x-------" }), notes`1:6 4:2 | 5:4 | 1:7 -:1`],
    ],
    ways: ["rain:15 floor:39 under:9 wide:32 smoke:11", "pressure:12 floor:33 rain:13 turned:35 drown:9", "echo:11 wide:35 under:12 floor:36 drown:10"],
    voices: [
      { tune: [flute({ level: -7, octave: 4 }), notes`5:6 7:2 | -:4 | 9:3 8:5 | -:8 | -:4`], says: "1:27breathes*1/4 5:12opens*1/2" },
      { tune: [bowl({ level: -7, octave: 4 }), notes`1:8 | 5:8 | -:4 | 4:8`], says: "1:9waits*1/4 1:23shivers*1/4 4:7leans*1/4" },
      { tune: [voice("oo", { choir: true, level: -8, octave: 4, singers: 2 }), notes`3:7 2:1 | 1:8 | -:12`], says: "1:19sinks*3/4 1:6waits*1/2 5:14circles*1/4" },
    ],
  },
  // A break has been here once and was thrown down a shaft. A bass with a beard.
  "the shaft": {
    bpm: [140, 143], swing: 0.52, tonics: ["f", "g", "g#"], mode: "phrygian", kit: "break", way: chords`i:24 | II:4 | i:16`, mouths: ["growl", "radio"],
    bed: reese({ level: -15, octave: 2, open: 420, sub: 0, detune: 0.011 }), stab: stab("hoover", { level: -15, octave: 3 }), strikes: "----------x----- ---------------- ---------------- --x-------------",
    place: { yard: { seconds: 2, size: 0.7, dark: 0.15 }, dub: { beats: 1 / 2, again: 0.6, dark: 0.6 } },
    beats: [
      [hits({ kick: "X-x-------x----- X---------------", snare: "--------X-------", ghost: "----o--o-o----o- -------o-o--o---", hat: "x-x-x-x-x-x-x-x-" }), hits({ claps: "---------------- --------------x- ----------------", shaker: "x-x-xxx-x-x-x-xx" }), notes`1:3 -:1 | 1:2 3:1 1:1 | 5:4 | 4:3 -:1 | 1:4`],
      [hits({ kick: "X---------x--x-- X--x------------", snare: "--------X-------", ghost: "-------o-----o-- -o----o-------o-", ride: "x---x---x---x---" }), hits({ tek: "---x---x--x----- ------x--x---x-- --------x-------" }), notes`1:4 | -:3 1:1 | 4:4 | -:3 3:1 | 1:4 | 5:2 4:2 | 1:4`],
      [hits({ kick: "X------x-------- X---------x-----", snare: "--------X------- --------X--x--x-", open: "--x------------- ----------------" }), hits({ slap: "x-----x--------- ----x------x----", conga: "---x------x---x- ---x------------ ----------x-----" }), notes`1:3/2 1:1/2 -:2 | 1:4 | 5:3/2 5:1/2 -:2 | 4:4 | 3:2 1:2 | -:4`],
    ],
    ways: ["pressure:8 floor:27 hole:5 floor:21 word:9 wide:30 stop:2 smoke:5", "echo:10 turned:33 hole:10 floor:39 drown:8", "hands:9 floor:30 under:7 wide:23 hole:6 turned:26 stop:3"],
    voices: [
      { tune: [voice("eh", { level: -6, octave: 4 }), notes`5:1/2 5:1/2 -:3 | -:4 | 4:1/2 3:1/2 1:2 -:1 | -:4 | -:4`], says: "1:19shivers*1 -:1 5:6tears*2 1:12sinks*2" },
      { tune: [lead({ level: -10, shape: "saw", drive: 1, open: 2200, octave: 4 }), notes`1:4 | 2:3 1:1 | 5:4 | -:4 | 4:3 3:1 | -:4 | -:4`], says: "1:15opens*1 1:9circles*1 1:14sinks*3/2" },
      { tune: [siren("rave", { level: -14, octave: 5 }), notes`5:3 -:1 | -:4 | -:4 | -:4 | 8:2 -:2 | -:4 | -:4`], says: "1:5tears*1 1:24opens*3/2 4:7breathes*1" },
    ],
  },
  // The last train: warm chords, somebody at an electric piano, a sub that walks home.
  "the last train": {
    bpm: [138, 141], swing: 0.58, tonics: ["f", "g", "a"], mode: "dorian", kit: "tight", way: chords`i9:12 | IV7:8 | i9:8 | v7:8`, mouths: ["wub", "colour"],
    bed: epiano({ level: -11, octave: 3, tremolo: 0.6 }), stab: haze("strings", { level: -14, octave: 4, attack: 0.02, release: 0.5 }), strikes: "--x---x--------- ----------x----- --x------------- ----------------",
    place: { yard: { seconds: 3.4, size: 1.3, dark: 0.4 }, dub: { beats: 3 / 4, again: 0.5, dark: 0.55 } },
    beats: [
      [hits({ kick: "X------x--x----- X---------x---x-", snare: "--------X-------", hat: "x-xxx-xxx-xxx-xx", ghost: "---o--o------o--" }), hits({ conga: "x--x-----x-x---- ---x--x-----x--- x---------x--x--", shaker: "x-x-x-x-x-x-x-x-" }), notes`1:2 5:1 7:1 | 1:2 -:2 | 4:2 5:1 4:1 | 3:2 1:2 | 1:3 -:1`],
      [hits({ kick: "X---------x-----", snare: "--------X-------", open: "--x---x---x---x-", rim: "-------x-----x-- ---x------------" }), hits({ claps: "--------x------- ----------------", tek: "x--x--x----x---- ------x--x------ ---x------------" }), notes`1:3 3:1 | 4:4 | 5:3 4:1 | 1:4 | -:2 5:2 | 7:3 5:1 | 1:4`],
      [hits({ kick: "X--x------x----- X-----x---------", snare: "--------X-------", ride: "x-x-x-x-x-x-x-x-" }), hits({ slap: "------x----x---- ---------------x", conga: "x-----x---x-----" }), notes`1:3/2 1:1/2 3:1 4:1 | 5:4 | 4:3/2 4:1/2 3:1 1:1 | 1:4 | 5:1 4:1 3:2 | 1:4`],
    ],
    ways: ["word:11 wide:29 rain:7 floor:23 echo:6 wide:26 smoke:7", "echo:9 floor:30 word:11 wide:42 smoke:9", "rain:10 wide:33 hands:9 turned:25 hole:5 floor:18 drown:7"],
    voices: [
      { tune: [vibraphone({ level: -5, octave: 4 }), notes`5:1 7:1 9:2 | 8:3/2 7:1/2 5:2 | -:4 | 4:1 5:1 7:2 | 5:4 | -:4 | -:4`], says: "1:17breathes*1/2 5:9opens*1 1:11leans*1/2" },
      { tune: [clean({ level: -4, octave: 4 }), notes`3:1 5:1/2 4:1/2 3:2 | -:4 | 7:1 5:1/2 4:1/2 5:2 | -:4 | 1:4`], says: "1:7waits*1 1:19circles*1/2 4:6opens*1 1:5sinks*1" },
      { tune: [voice("oo", { level: -5, octave: 4 }), notes`5:3 4:1 | 3:4 | -:4 | 7:3/2 8:1/2 5:2 | -:4 | 4:2 1:2`], says: "1:22opens*3/4 1:13sinks*1" },
    ],
  },
  // Something very heavy turns over in its sleep. It has been there longer than the town.
  "the leviathan": {
    bpm: [136, 139], tonics: ["e", "f", "f#"], mode: "minor", kit: "steel", way: chords`i:36 | iv:8`, mouths: ["deep", "grind"],
    bed: monks({ level: -13, octave: 2, singers: 2 }), stab: bell("glass", { level: -13, octave: 5 }), strikes: "---------------- ---------------- ------x--------- ---------------- ---------------- ---------------- x--------------- ---------------- ----------------",
    place: { yard: { seconds: 6.5, size: 3.4, dark: 0.7 }, dub: { beats: 2, again: 0.45, dark: 0.8 } },
    beats: [
      [hits({ kick: "X--------------- ---------------- X------x--------", snare: "--------X-------" }), hits({ davul: "X--------------- ----------x-----", frame: "------x--------- ----------------" }), notes`1:8 | -:4 | 1:6 5:2 | 4:4 | 1:4`],
      [hits({ kick: "X---------------", snare: "--------X-------", floor: "---------------- ----------x---x-", foot: "----x-------x---" }), hits({ ka: "x---------x----- ------x--------- ----------------", shaker: "x---x---x---x---" }), notes`1:11 7:1 | 5:8 | 1:8 | -:4`],
      [hits({ kick: "X-----x--------- X---------------", snare: "--------X-------", china: "---------------- ---------------- ---------------- --------x-------" }), hits({ slap: "---------------- ---x------------", conga: "x--------x------ ---------------- ----x-----------" }), notes`1:4 | 1:2 -:2 | 3:4 | 1:4 | 4:3 5:1 | 1:4 | -:4`],
    ],
    ways: ["pressure:15 floor:41 hole:9 turned:32 drown:9", "rain:11 floor:35 under:10 floor:37 stop:3 smoke:7", "hands:12 turned:37 hole:12 wide:35 smoke:10"],
    voices: [
      { tune: [trombone({ level: -7, octave: 2 }), notes`1:7 -:1 | -:4 | 3:4 | 1:8 | -:8`], says: "1:24opens*1/4 5:7sinks*1/2 1:10leans*1/4" },
      { tune: [cello({ level: -5, octave: 3 }), notes`5:4 | 4:8 | 1:8 | -:8 | -:4`], says: "1:26leans*1/4 5:6tears*1/2 1:9sinks*1/2" },
      { tune: [voice("oh", { choir: true, level: -7, octave: 3, singers: 2 }), notes`1:8 | 3:4 | 2:2 1:6 | -:12`], says: "1:12waits*1/4 1:7shivers*1/4 1:22breathes*1/4" },
    ],
  },
};

const NAMES = Object.keys(CHARACTERS), DROPS = ["floor", "wide", "steps", "turned"];
const [WHAT, OF] = [
  "low long sunken patient unlit heavy slow drowned warm buried mute distant ancestral half iron standing".split(" "),
  "weight meditation dub pressure water patience dread chamber system echo ground depth ceremony tide foundation signal".split(" "),
];
/** How much of whom goes into the yard and into the echo (dB): what is low stays out of both. */
const SENDS = {
  drums: [-22, -34], hands: [-14, -20], wub: [-26, -60], stab: [-12, -5], bed: [-9, -60], tune: [-9, -8], rain: [-12, -60], air: [-10, -14],
};
/** The kick comes first, then the sub, then the mouth. */
const YIELDS = { low: 0.7, wub: 0.5 };

/** A character on one of its nights, by a song's number. */
export function taken(rand) {
  const number = Number(/\/(\d+)$/.exec(rand.seed)?.[1] ?? rand.fork("character").int(1, 108)), name = NAMES[(number - 1) % NAMES.length], c = CHARACTERS[name], { beat, way, voice } = turns(number || 1);
  const [drummer, hands, low] = c.beats[beat], acts = c.ways[way].split(" ").map((x) => { const [word, bars] = x.split(":"); return { word, bars: Number(bars) }; });
  return { name, c, drummer, hands, low, acts, voice: c.voices[voice] };
}

export default function deepDubstep(rand) {
  const { c, name, drummer, hands, low, acts, voice: { tune: [singer, tune], says } } = taken(rand), long = acts.reduce((n, x) => n + x.bars, 0);
  const drops = acts.filter((x) => DROPS.includes(x.word)).length, way = c.way.loop(BAR * long), { mouth, tunes } = lives(rand, { says, tune, way: c.way, drops, times: 4 });
  const all = new Ground(long), luck = rand.fork("stage"), odd = luck.shuffle([3, 5, 6, 7, 9]);
  const grounded = drummer.events.some((e) => e.hit === "kick" && e.at.is(0)), harmony = (from, to) => way.slice(BAR * from, BAR * to);
  // (Rain, or a record that has been played too often: hardly struck, and never where one would think.)
  const crackle = hits({ shaker: Array.from({ length: 104 }, () => luck.pick("-", "-", "o")).join(""), ka: Array.from({ length: 104 }, () => (luck.chance(0.06) ? "o" : "-")).join("") }, 1 / 8);
  let [heard, dropped, begins] = [0, 0, 0];
  /** The tune as far as it has come; and the chord off the beat, thrown. */
  const sung = () => tunes[Math.min(heard++, tunes.length - 1)].line.map((e) => ({ ...e, degree: e.degree > 11 ? e.degree - 7 : e.degree < 0 ? e.degree + 7 : e.degree })).means("aches"), thrown = (from, to) => harmony(from, to).struck(c.strikes);
  /** A drop: the drums and the sub are there at once, the mouth has a sentence, and whoever else comes does so when he likes, and stays over the border if he likes. */
  const drop = (a, b, more = {}) => {
    const long = b - a, words = mouth[dropped].line, said = spoken((more.back ? MOVES.backs.make(null, words) : words).loop(BAR * 64)), first = odd[dropped % 5], second = odd[(dropped + 2) % 5];
    dropped++;
    all.lay("drums", more.steps ? drummer.without("kick").and(hits({ kick: "X---X---X---X---" }).loop(drummer.len)) : drummer, a, b).lay("low", low, a, b);
    // (His cymbal, and a foot under it even where the foot is else on three alone, as in a one drop; and once in a while a bar in which nobody strikes anything and only the floor is there.)
    all.who.set("drums", all.line("drums").and(hits({ crash: "X", ...(!grounded && !more.steps && { kick: "X" }) }, BAR).events.map((e) => ({ ...e, at: e.at.plus(BAR * a) }))));
    for (let k = a + 11 + first; k < b - 4; k += 11 + second) all.hush("drums", BAR * k, BAR * (k + 1));
    all.lay("hands", hands, a + first, b + (long > 25 ? 3 : 0)).lay("stab", thrown(a + second, b + 2), a + second, b + 2);
    // Its last word goes on into whatever comes.
    all.lay("wub", said.take(BAR * (long + 2)), a, Math.min(b + 2, all.long));
    if (more.tune) all.lay("tune", sung(), a + second + 2, b - 1);
    if (more.bed) all.lay("bed", harmony(a + first, b), a + first, b);
    return { heat: 1 };
  };
  const SCENES = {
    // ---- Before anything, and between ----
    rain: (a, b) => { all.lay("bed", harmony(a, b + 4), a, b + 4).lay("rain", crackle, a, b + 1).lay("tune", sung(), a + 3, b); return { name: "rain", heat: 0.34 }; },
    hands: (a, b) => { all.lay("hands", hands, a, b).lay("bed", harmony(a + 4, b), a + 4, b).lay("low", low, b - 3, b); return { name: "hands", heat: 0.52 }; },
    echo: (a, b) => { all.lay("stab", thrown(a, b), a, b).lay("drums", hits({ rim: "--------x-------", foot: "----x-------x---" }), a + 3, b); return { name: "a yard, and what it answers", heat: 0.5 }; },
    // The sub by itself: one hears how large the room is.
    pressure: (a, b) => { all.lay("low", low, a, b).lay("hands", hands, a + 5, b).lay("drums", hits({ rim: "--------x-------" }), a + 2, b); return { name: "pressure", heat: 0.6 }; },
    word: (a, b) => { all.lay("tune", sung(), a, b).lay("bed", harmony(a + 2, b + 3), a + 2, b + 3); if (c.rains) all.lay("rain", crackle, a, b); return { name: "one line, going round", heat: 0.4 }; },
    // All that is left of a drop is what the walls have kept.
    hole: (a, b) => { all.lay("bed", harmony(a, b + 5), a, b + 5).lay("stab", thrown(a + 2, b), a + 2, b).lay("air", hits({ fall: "x" }, BAR * (b - a)), a, b); return { name: "a hole", heat: 0.38 }; },
    under: (a, b) => { all.lay("low", low, a, b).lay("drums", hits({ foot: "x---x---x---x---", rim: "--------x-------" }), a, b).lay("wub", spoken(mouth[Math.max(0, dropped - 1)].line).with({ vel: 0.4 }), a + 1, b); return { name: "under the floor", heat: 0.62, sweep: { wub: [0.35, 0.6] } }; },
    // ---- Drops ----
    floor: (a, b) => ({ name: ["the floor", "the floor again", "still the floor"][dropped], ...drop(a, b) }),
    wide: (a, b) => ({ name: "all of the room", ...drop(a, b, { tune: true, bed: true }) }),
    steps: (a, b) => ({ name: "it steps", ...drop(a, b, { steps: true, tune: dropped > 0 }) }),
    // The mouth has it the other way about, and the chords stand under it.
    turned: (a, b) => ({ name: "the other way about", ...drop(a, b, { bed: true, back: true }) }),
    // ---- And after ----
    smoke: (a, b) => { all.lay("bed", harmony(a, b), a, b).lay("tune", sung(), a, b - 1).lay("hands", hands, a, a + 2); return { name: "smoke", heat: 0.32, pace: [1, 0.8] }; },
    drown: (a, b) => { all.lay("stab", thrown(a, b), a, b).lay("bed", harmony(a, b), a, b); return { name: "it drowns", heat: 0.34 }; },
    stop: (a) => { all.lay("drums", hits({ kick: "X", snare: "X", crash: "X" }, BAR), a, a + 1).lay("low", notes`1:3 -:1`, a, a + 1); return { name: "stop", heat: 0.9 }; },
  };
  const told = acts.map(({ word, bars }) => { const a = begins, b = a + bars; begins = b; return { word, a, b, bars, ...SCENES[word](a, b) }; });

  const { yard, dub } = c.place, over = through(way), lines = new Map();
  /** Each line whole, from the scene on in which it is first heard: it goes on through all the others by itself. */
  const line = (who) => {
    if (!lines.has(who)) { const first = told.find((x) => all.has(who, x.a, x.b)); lines.set(who, through(all.line(who).slice(BAR * first.a))); }
    return lines.get(who);
  };
  const seats = {
    drums: drums(c.kit, { level: -2, press: 0.35 }), hands: drums("hand", { level: -7, press: 0.2 }), low: sub808({ level: -4, drive: 1.1, ring: 7, grit: 0.25, glide: 0.09 }),
    wub: wobble(c.mouths[0], { level: -5, sub: 0, into: [c.mouths[1]] }), stab: c.stab, bed: c.bed, tune: singer, rain: drums("hand", { level: -15, press: 0.5, drums: false, cut: 700 }), air: sweeps({ level: -8 }),
  };
  const seated = (who) => {
    const [wet, said] = SENDS[who] ?? [-60, -60];
    return { ...seats[who], yard: wet, dub: said, ...(YIELDS[who] && { duck: { by: "kick", under: 120, much: YIELDS[who] } }) };
  };
  /** The beats of nothing before a drop: more of them after somebody who sings, for he lingers. */
  const breath = (i) => (!told[i + 1] || !DROPS.includes(told[i + 1].word) || DROPS.includes(told[i].word) ? 0 : all.has("tune", told[i].a, told[i].b) ? 2 : 1 + (i % 2));
  // (A gap is not for strings that ring: so they are not struck in it, nor held into it.)
  told.forEach(({ b }, i) => { if (breath(i)) for (const [who, seat] of Object.entries(seats)) if (seat.rings) all.hush(who, BAR * b - breath(i), BAR * b); });
  const scenes = told.map(({ word, a, b, ...scene }, i) => {
    const next = told[i + 1], falls = next && DROPS.includes(next.word), here = Object.keys(seats).filter((who) => all.has(who, a, b)), drops = DROPS.includes(word), move = {};
    // Before a drop somebody leans on the echo: what was thrown is said again, louder and louder. The drop cuts it dead, and after a bar it is there again.
    if (falls && !drops) { move.dub = { again: [dub.again, dub.again, dub.again + 0.15, 0.98] }; if (here.includes("stab")) move.stab = { dub: [SENDS.stab[1] - 4, SENDS.stab[1], 0] }; if (here.includes("tune")) move.tune = { dub: [SENDS.tune[1], SENDS.tune[1], -2] }; }
    if (drops) { move.dub = { level: [-60, ...Array(scene.bars).fill(0)] }; move.wub = { yard: [-34, -26, -16] }; }
    if (word === "drown") move.dub = { again: [dub.again, 0.9, 0.95, 0.6] };
    return { ...scene, over, ...Object.fromEntries(here.map((who) => [who, line(who)])), ...(Object.keys(move).length && { move }), ...(breath(i) && { gap: breath(i) }) };
  });
  const cast = Object.fromEntries(Object.keys(seats).filter((who) => scenes.some((x) => x[who])).map((who) => [who, seated(who)]));
  return song({
    title: `${luck.pick(WHAT)} ${luck.pick(OF)}`, kind: name, bpm: luck.int(...c.bpm), swing: c.swing ?? 0.5, key: `${luck.pick(c.tonics)} ${c.mode}`, players: cast,
    master: { loud: 1, top: -1.5 },
    desk: { yard: room({ ...yard, over: 180 }), dub: echo({ ...dub, into: { yard: -8 } }) },
  }, function* () { yield* scenes; });
}
