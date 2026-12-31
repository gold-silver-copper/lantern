// Black metal. Two guitars that never stop and never play the same, a melody on the top string, a drummer with four beats and somebody out in the trees.
import { chords, echo, hits, notes, room } from "../../../music/index.js";
import { bass, choir, clean, drums, guitar, haze, organ, scream, strings, sweeps } from "../../../players/index.js";
import { OFF, ON, play, step, track as set } from "../live.js";

const ORDER = ["way", "kick", "snare", "ride", "left", "right", "low", "solo", "cry", "clean", "choir", "air", "gap"];

// `left` and `right` are written in two voices each: what is held, and what moves against it. `turn` is the second riff, for when it is slow or in double feet.
const TRACKS = [
  { title: "ninth winter", bpm: 172, keys: ["e minor", "f minor"], plan: 0, cold: [1.6, 0.9, 0.35], left: "black", right: "cold", throat: "shriek", soft: () => clean({ level: -3, octave: 3, room: -7 }), far: () => choir({ level: -9, octave: 4, singers: 2, room: -6 }),
    way: () => chords`i | VI | III | VII`,
    riff: () => notes`1+5+8:4 | 1+6+8:4 | 3+7+10:4 | 2+7+9:4`.with({ tone: "tremolo" }), beside: () => notes`5+8:2 5+10:2 | 6+10:2 6+8:2 | 7+10:2 7+12:2 | 7+11:2 7+9:2`.with({ tone: "tremolo" }),
    turn: () => notes`1+5+8:3 1+5+7 | 1+6+8:3 1+6+10 | 4+8+11:3 4+8+10 | 5+9+12:4`.with({ tone: "tremolo" }),
    solo: () => notes`8:3 7 | 10:2 8:2 | 12:3 10 | 11:2 9:2`.with({ tone: "tremolo" }), solo2: () => notes`12:3 13 | 15:2 13:2 | 14:3 12 | 11 12 9:2`.with({ tone: "tremolo" }),
    low: () => notes`1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 | 6:1/2 6:1/2 6:1/2 6:1/2 6:1/2 6:1/2 6:1/2 6:1/2 | 3:1/2 3:1/2 3:1/2 3:1/2 3:1/2 3:1/2 3:1/2 3:1/2 | 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2`,
    cry: () => notes`5:3 - | -:2 6:2 | 7:4 | -:4`, picked: () => notes`1:1/2 5:1/2 8:1/2 10:1/2 8:1/2 5:1/2 3:1/2 5:1/2 | 1:1/2 6:1/2 8:1/2 10:1/2 8:1/2 6:1/2 3:1/2 6:1/2 | 3:1/2 7:1/2 10:1/2 12:1/2 10:1/2 7:1/2 5:1/2 7:1/2 | 2:1/2 7:1/2 9:1/2 11:1/2 9:1/2 7:1/2 4:1/2 7:1/2` },
  { title: "a door in the spruce", bpm: 184, keys: ["f# phrygian", "e phrygian"], plan: 1, cold: [1.2, 0.7, 0.2], left: "fuzz", right: "black", throat: "shriek", soft: () => clean({ level: -3, octave: 3, room: -8 }), far: () => organ("full", { level: -14, octave: 3 }),
    way: () => chords`i | II | i | VII`,
    riff: () => notes`1+5+8:2 1+6+8:2 | 2+6+9:4 | 1+5+8:2 1+4+8:2 | 2+7+9:4`.with({ tone: "tremolo" }), beside: () => notes`8+12:2 8+13:2 | 9+13:2 9+11:2 | 8+12:2 8+11:2 | 7+11:2 7+9:2`.with({ tone: "tremolo" }),
    turn: () => notes`1+5+8:1/2 1+5+8:1/2 1+5+8 2+6+9 1+5+8 | 1+5+8:1/2 1+5+8:1/2 1+5+8 4+8+11 2+6+9 | 1+5+8:1/2 1+5+8:1/2 1+5+8 2+6+9 1+5+8 | 7+11+14:2 6+10+13:2`,
    solo: () => notes`8 9 8:2 | 11:3 9 | 8 9 12:2 | 11 9 7:2`.with({ tone: "tremolo" }), solo2: () => notes`15 16 15 12 | 13:3 11 | 12 13 15:2 | 14 11 9:2`.with({ tone: "tremolo" }),
    low: () => notes`1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 | 2:1/2 2:1/2 2:1/2 2:1/2 2:1/2 2:1/2 2:1/2 2:1/2 | 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 | 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2`,
    cry: () => notes`5 5 6:2 | -:4 | 5:3 - | 4:4`, picked: () => notes`1 5:1/2 6:1/2 5 2:1/2 1:1/2 | 2 6:1/2 9:1/2 6 4:1/2 2:1/2 | 1 5:1/2 8:1/2 9 8:1/2 5:1/2 | 7, 4:1/2 7:1/2 4 2` },
  { title: "salt on the altar", bpm: 160, keys: ["d minor", "e minor"], plan: 2, cold: [2.4, 1.4, 0.5], left: "cold", right: "ember", throat: "howl", soft: () => clean({ level: -2, octave: 3, room: -5 }), far: () => choir({ level: -7, octave: 3, singers: 3, room: -5 }),
    way: () => chords`i | iv | VI | v`,
    riff: () => notes`1+5+8:2 1+5+10:2 | 1+6+8:2 1+6+11:2 | 1+6+10:2 1+6+8:2 | 2+5+9:2 2+5+7:2`.with({ tone: "tremolo" }), beside: () => notes`8+10:4 | 8+11:4 | 8+13:4 | 7+12:4`.with({ tone: "tremolo" }),
    turn: () => notes`1+5+8:4 | 4+8+11:4 | 6+10+13:4 | 5+9+12:4`,
    solo: () => notes`5:3/2 8:1/2 10:2 | 11:3/2 10:1/2 8:2 | 13:3/2 12:1/2 10:2 | 12:4`.with({ tone: "tremolo" }), solo2: () => notes`12:3/2 15:1/2 17:2 | 18:3/2 17:1/2 15:2 | 17:3/2 15:1/2 13:2 | 14:2 12:2`.with({ tone: "tremolo" }),
    low: () => notes`1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 5:1/2 3:1/2 | 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 6:1/2 5:1/2 | 6:1/2 6:1/2 6:1/2 6:1/2 6:1/2 6:1/2 4:1/2 6:1/2 | 5:1/2 5:1/2 5:1/2 5:1/2 5:1/2 5:1/2 4:1/2 2:1/2`,
    cry: () => notes`-:4 | 8:3>-3 - | 6:2 5:2 | -:4`, picked: () => notes`1:3/2 5:3/2 8 | 1:3/2 6:3/2 8 | 1:3/2 6:3/2 10 | 2:3/2 5:3/2 9` },
  { title: "the well is full", bpm: 196, keys: ["e minor", "f# minor"], plan: 0, cold: [1.1, 0.6, 0.15], left: "black", right: "black", throat: "fry", soft: () => clean({ level: -4, octave: 3, room: -8 }), far: () => strings("cello", { level: -10, octave: 3 }),
    way: () => chords`i | i(#7) | iv | iv(#7)`,
    riff: () => notes`1+5+8:4 | 1+4+7:4 | 4+8+11:4 | 3+7+10:4`.with({ tone: "tremolo" }), beside: () => notes`8+12 8+10 8+12:2 | 7+11 7+9 7+11:2 | 8+13 8+11 8+13:2 | 7+12 7+10 7+12:2`.with({ tone: "tremolo" }),
    turn: () => notes`1+5+8:1/2_ 1+5+8:1/2_ 3+7+10 1+5+8:1/2_ 1+5+8:1/2_ 2+6+9 | 1+5+8:1/2_ 1+5+8:1/2_ 4+8+11 3+7+10 2+6+9 | 1+5+8:1/2_ 1+5+8:1/2_ 3+7+10 1+5+8:1/2_ 1+5+8:1/2_ 6+10+13 | 5+9+12:2 4+8+11:2`,
    solo: () => notes`8:1/2 10:1/2 12 10 8 | 9:1/2 11:1/2 7:3 | 11:1/2 13:1/2 15 13 11 | 12:1/2 10:1/2 7:3`.with({ tone: "tremolo" }), solo2: () => notes`15:1/2 17:1/2 19 17 15 | 16:1/2 14:1/2 11:3 | 18:1/2 17:1/2 15 13 11 | 10 12 14:2`.with({ tone: "tremolo" }),
    low: () => notes`1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 | 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 | 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 | 3:1/2 3:1/2 3:1/2 3:1/2 3:1/2 3:1/2 3:1/2 3:1/2`,
    cry: () => notes`8 8 7:2 | -:4 | 8:4>-2 | -:2 5:2`, picked: () => notes`1:1/2 3:1/2 5:1/2 8:1/2 5:2 | 7,:1/2 2:1/2 4:1/2 7:1/2 4:2 | 4:1/2 6:1/2 8:1/2 11:1/2 8:2 | 3:1/2 5:1/2 7:1/2 10:1/2 7:2` },
  { title: "crown of nails", bpm: 178, keys: ["f harmonic", "e harmonic"], plan: 1, cold: [1.9, 1.1, 0.3], left: "cold", right: "black", throat: "shriek", soft: () => clean({ level: -3, octave: 3, room: -7 }), far: () => organ("full", { level: -13, octave: 3 }),
    way: () => chords`i | iv | V | i`,
    riff: () => notes`1+5+8:2 1+5+9:2 | 1+4+8:2 1+6+8:2 | 2+5+7:2 2+5+9:2 | 1+5+8:4`.with({ tone: "tremolo" }), beside: () => notes`8+10:2 8+12:2 | 8+11:2 8+13:2 | 7+12:2 7+11:2 | 8+12:2 8+10:2`.with({ tone: "tremolo" }),
    turn: () => notes`1+5+8:3/2 2+6+9:1/2 1+5+8:2 | 4+8+11:3/2 5+9+12:1/2 4+8+11:2 | 5+9+12:3/2 6+10+13:1/2 5+9+12:2 | 1+5+8:4`,
    solo: () => notes`8 9:1/2 10:1/2 12:2 | 13:3/2 12:1/2 11:2 | 12:1/2 11:1/2 9 7:2 | 8:4`.with({ tone: "tremolo" }), solo2: () => notes`15 16:1/2 17:1/2 19:2 | 20:3/2 18:1/2 15:2 | 16:1/2 14:1/2 12 11 9 | 15:4`.with({ tone: "tremolo" }),
    low: () => notes`1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 | 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 | 5:1/2 5:1/2 5:1/2 5:1/2 5:1/2 5:1/2 5:1/2 5:1/2 | 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2`,
    cry: () => notes`8:2 -:2 | 6:3 - | 7:4>-1 | -:4`, picked: () => notes`1 5:1/2 8:1/2 9 8 | 4 8:1/2 11:1/2 9 8 | 5 9:1/2 11:1/2 12 11 | 8:3 -` },
  { title: "no lamp", bpm: 152, keys: ["d# minor", "e minor"], plan: 2, cold: [3, 1.8, 0.55], left: "hollow", right: "cold", throat: "howl", soft: () => clean({ level: -2, octave: 3, room: -4 }), far: () => haze("dark", { level: -9, octave: 3 }),
    way: () => chords`i | III | VI | iv`,
    riff: () => notes`1+3+8:4 | 3+5+10:4 | 1+6+8:4 | 1+4+6:4`.with({ tone: "tremolo" }), beside: () => notes`5+8:3 5+9 | 7+10:3 7+12 | 6+10:3 6+9 | 6+8:3 6+7`.with({ tone: "tremolo" }),
    turn: () => notes`1+3+8:2 1+5+8:2 | 3+5+10:2 3+7+10:2 | 1+6+8:2 1+6+10:2 | 1+4+8:2 1+6+8:2`,
    solo: () => notes`10:2 9 8 | 12:3 10 | 8:2 10:2 | 8 6:3`.with({ tone: "tremolo" }), solo2: () => notes`15:2 14 12 | 17:3 15 | 13:2 15 17 | 18:2 15:2`.with({ tone: "tremolo" }),
    low: () => notes`1 1:1/2 1:1/2 1 1:1/2 1:1/2 | 3 3:1/2 3:1/2 3 3:1/2 3:1/2 | 6 6:1/2 6:1/2 6 6:1/2 6:1/2 | 4 4:1/2 4:1/2 4 4:1/2 3:1/2`,
    cry: () => notes`-:4 | -:4 | 6:4>-2 | 4:4>-5`, picked: () => notes`1:1/2 5:1/2 8:1/2 5:1/2 10:1/2 8:1/2 9:1/2 5:1/2 | 3:1/2 7:1/2 10:1/2 7:1/2 12:1/2 10:1/2 7:1/2 5:1/2 | 1:1/2 6:1/2 8:1/2 6:1/2 10:1/2 8:1/2 9:1/2 6:1/2 | 4:1/2 6:1/2 8:1/2 6:1/2 11:1/2 8:1/2 6:1/2 4:1/2` },
  { title: "wolf hour radio", bpm: 188, keys: ["g minor", "f minor"], plan: 0, cold: [1.3, 0.8, 0.25], left: "ember", right: "fuzz", throat: "shriek", soft: () => clean({ level: -3, octave: 3, room: -7 }), far: () => strings("violin", { level: -10, octave: 4 }),
    way: () => chords`VI | VII | i | i`,
    riff: () => notes`1+6+8:2 1+6+10:2 | 2+7+9:2 2+7+11:2 | 1+5+8:2 1+5+10:2 | 1+5+9:2 1+5+8:2`.with({ tone: "tremolo" }), beside: () => notes`8+10:4 | 9+11:4 | 8+12:4 | 10+12:4`.with({ tone: "tremolo" }),
    turn: () => notes`6+10+13 6+10+13:1/2 6+10+13:1/2 6+10+13:2 | 7+11+14 7+11+14:1/2 7+11+14:1/2 7+11+14:2 | 8+12+15 8+12+15:1/2 8+12+15:1/2 8+12+15:2 | 5+9+12:2 3+7+10:2`,
    solo: () => notes`10:2 8 10 | 11:2 9 11 | 12:3/2 13:1/2 12 10 | 9 8:3`.with({ tone: "tremolo" }), solo2: () => notes`13:1/2 15:1/2 17 15 13 | 14:1/2 16:1/2 18 16 14 | 19:2 17 15 | 16 15:3`.with({ tone: "tremolo" }),
    low: () => notes`6:1/2 6:1/2 6:1/2 6:1/2 6:1/2 6:1/2 6:1/2 6:1/2 | 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 | 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 | 1:1/2 1:1/2 1:1/2 1:1/2 3:1/2 3:1/2 5:1/2 5:1/2`,
    cry: () => notes`6:2 6:2 | 7:3 - | 8:4 | -:4`, picked: () => notes`6:1/2 8:1/2 10:1/2 8:1/2 13 10 | 7:1/2 9:1/2 11:1/2 9:1/2 14 11 | 8 10:1/2 12:1/2 10 8 | 5 8:3` },
  { title: "ash wednesday", bpm: 168, keys: ["e dorian", "d dorian"], plan: 1, cold: [2.1, 1.2, 0.4], left: "black", right: "hollow", throat: "growl", soft: () => clean({ level: -3, octave: 3, room: -6 }), far: () => choir({ level: -8, octave: 3, singers: 2, room: -5 }),
    way: () => chords`i | IV | VII | i`,
    riff: () => notes`1+5+8:3 1+5+7 | 1+4+6:3 1+4+8 | 2+4+7:3 2+4+9 | 1+5+8:4`.with({ tone: "tremolo" }), beside: () => notes`5+10:2 5+8:2 | 6+11:2 6+8:2 | 7+11:2 7+9:2 | 5+8 5+9 5+10:2`.with({ tone: "tremolo" }),
    turn: () => notes`1+5+8 1+5+8:1/2 3+7+10:1/2 4+8+11 3+7+10 | 4+8+11 4+8+11:1/2 5+9+12:1/2 6+8+11:2 | 7+11+14 7+11+14:1/2 5+9+12:1/2 4+8+11 2+6+9 | 1+5+8:4`,
    solo: () => notes`8:1/2 9:1/2 10 8 5 | 6:1/2 8:1/2 11:3 | 9:1/2 11:1/2 14 11 9 | 10 9 8:2`.with({ tone: "tremolo" }), solo2: () => notes`12:1/2 14:1/2 15 12 10 | 13:1/2 15:1/2 18:3 | 16:1/2 14:1/2 11 14 16 | 17 16 15:2`.with({ tone: "tremolo" }),
    low: () => notes`1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 | 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 4:1/2 | 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 7:1/2 | 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2 1:1/2`,
    cry: () => notes`5:4 | -:4 | 7:3>-4 - | 5:2 -:2`, picked: () => notes`1 5 8 10 | 4 6 8 11 | 7, 4 7 9 | 1 5 8:2` },
];

// ---- What a drummer has ----
const BLAST = { kick: () => hits({ kick: "x-x-x-x-x-x-x-x-" }), snare: () => hits({ snare: "-x-x-x-x-x-x-x-x" }), ride: () => hits({ ride: "x-x-x-x-x-x-x-x-", crash: "X--------------- ---------------- ---------------- ----------------" }) };
const SKANK = { kick: () => hits({ kick: "X-x---x-X-x---x-" }), snare: () => hits({ snare: "----X-------X---" }), ride: () => hits({ hat: "x-x-x-x-x-x-x-x-" }) };
const FEET = { kick: () => hits({ kick: "xxxxxxxxxxxxxxxx" }), snare: () => hits({ snare: "--------X-------" }), ride: () => hits({ china: "X-------x-------", crash: "X--------------- ----------------" }) };
const SLOW = { kick: () => hits({ kick: "X-----x---x----- X--------------x" }), snare: () => hits({ snare: "--------X-------" }), ride: () => hits({ ride: "x---x---x---x---", crash: "X--------------- ----------------" }) };
const FILL = () => hits({ snare: "xxxxxxxx--------", tom: "--------xxxx----", floor: "------------xxxx" }), REST = { kick: OFF, snare: OFF, ride: OFF, left: OFF, right: OFF, low: OFF, solo: OFF, cry: OFF };

const PLANS = [
  // One guitar in the cold; then all of it; a clean one in the middle.
  (t) => [
    step("one guitar", 4, 0.5, { way: t.way, left: t.riff }), step("counted in", 1, 0.7, { snare: FILL }), step("blast", 8, 0.97, { ...BLAST, right: t.beside, low: t.low }), step("he", 8, 1, { cry: t.cry }),
    step("top string", 8, 1, { cry: OFF, solo: t.solo }), step("double feet", 8, 0.97, { ...FEET, left: t.turn, right: ({ left }) => left.octave(1), solo: OFF, cry: t.cry }),
    step("nobody", 8, 0.36, { ...REST, clean: t.picked, choir: t.far }), step("they come", 4, 0.55, { left: t.riff, clean: OFF, snare: () => hits({ snare: "o-o-o-o-o-o-o-o- oooooooooooooooo" }) }),
    step("blast again", 8, 1, { ...BLAST, right: t.beside, low: ON, solo: t.solo, choir: OFF }), step("higher", 8, 1, { solo: t.solo2, cry: t.cry, choir: ON }), step("slow", 8, 0.97, { ...SLOW, left: t.turn, right: t.beside, solo: OFF }),
    step("last", 8, 1, { ...BLAST, left: t.riff, solo: t.solo2 }), step("smoke", 4, 0.34, { ...REST, clean: t.picked, choir: OFF }),
  ],
  // At once at full speed; half way it falls to a march.
  (t) => [
    step("at once", 8, 0.97, { way: t.way, ...BLAST, left: t.riff, right: t.beside, low: t.low }), step("he", 8, 1, { cry: t.cry }), step("skank", 8, 0.96, { ...SKANK, left: t.turn, cry: OFF, solo: t.solo }),
    step("held", 4, 0.5, { kick: OFF, snare: OFF, ride: OFF, low: OFF, right: OFF, left: t.riff, solo: OFF, air: () => hits({ rise: "x" }, 16) }), step("top string", 8, 1, { ...BLAST, low: ON, right: ON, solo: t.solo, air: OFF }), step("worse", 8, 1, { cry: ON, solo: OFF }),
    step("the march", 8, 0.97, { ...SLOW, left: t.turn, right: ({ left }) => left.octave(1), cry: t.cry, choir: t.far }), step("alone", 8, 0.36, { ...REST, choir: OFF, clean: t.picked }), step("counted in", 1, 0.7, { snare: FILL, clean: OFF }),
    step("all of it", 8, 1, { ...BLAST, left: t.riff, right: t.beside, low: ON, solo: t.solo2, choir: ON }), step("and he", 8, 1, { cry: ON }), step("double feet", 8, 1, { ...FEET, left: t.turn }), step("cut", 1, 0.9, { left: () => notes`1+5+8:4`, right: () => notes`1+5+8:4`, low: () => notes`1:4`, kick: () => hits({ kick: "X---------------" }), snare: OFF, ride: () => hits({ crash: "X---------------" }), solo: OFF, cry: OFF, choir: OFF }),
  ],
  // The clean one begins and is never quite gone; slow first, fast late.
  (t) => [
    step("snow", 8, 0.36, { way: t.way, clean: t.picked }), step("slow", 8, 0.96, { ...SLOW, left: t.riff, right: t.beside, low: t.low, clean: OFF }), step("far off", 8, 1, { choir: t.far, cry: t.cry }),
    step("blast", 8, 1, { ...BLAST, choir: OFF, solo: t.solo, cry: OFF }), step("he", 8, 1, { cry: ON }), step("snow again", 8, 0.36, { ...REST, clean: ON, choir: ON }),
    step("one guitar", 4, 0.55, { left: t.riff, clean: OFF, choir: OFF }), step("double feet", 8, 0.97, { ...FEET, left: t.turn, right: ({ left }) => left.octave(1), low: ON, cry: ON }), step("all of it", 8, 1, { ...BLAST, left: t.riff, right: t.beside, solo: t.solo2, choir: ON }),
    step("once more", 8, 1, { cry: OFF }), step("snow", 4, 0.32, { ...REST, choir: OFF, clean: ON }),
  ],
];

export function track(rand) {
  const n = Number(/(\d+)$/.exec(rand.seed)?.[1] ?? 1) - 1, t = { ...TRACKS[n % TRACKS.length] }, again = Math.floor(n / TRACKS.length), far = t.far;
  t.far = again % 2 ? ({ way }) => way.roots().octave(0) : ({ way }) => way.loud(0.9);
  const about = {
    title: t.title, kind: "black metal", bpm: t.bpm + (again ? rand.int(-6, 6) : 0), key: t.keys[again % 2],
    players: {
      kick: drums("blast", { level: -6, press: 0.1, room: -30 }), snare: drums("blast", { level: -5, press: 0.1, room: -17 }), ride: drums("blast", { level: -10, room: -20, pan: 0.2 }),
      left: guitar(t.left, { level: -5, octave: 3, pan: -0.75, room: -15, cut: 110 }), right: guitar(t.right, { level: -6, octave: 3, pan: 0.75, room: -15, cut: 110 }), low: bass({ level: -6, octave: 2, grit: 0.5, duck: { by: "kick", under: 120, much: 0.5 } }),
      solo: guitar("lead", { level: -5, octave: 3, room: -9, echo: -13 }), cry: scream(t.throat, { level: -6, room: -10, echo: -15 }), clean: t.soft(), choir: far(), air: sweeps({ level: -12 }),
    },
    desk: { room: room({ seconds: t.cold[0], size: t.cold[1], dark: t.cold[2], over: 240 }), echo: echo({ beats: 3 / 4, again: 0.34, into: "room" }) },
    master: { loud: 0.4, top: -2.5 },
  };
  return set(about, PLANS[(t.plan + again) % PLANS.length](t), ORDER);
}
export default (rand) => play(track(rand));
