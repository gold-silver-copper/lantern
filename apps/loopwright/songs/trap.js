// Trap. Eight tracks, each a hook of two or four bars that one can hum, an 808 written against it, and hats somebody has sat over.
import { chords, echo, hits, notes, room } from "../../../music/index.js";
import { bell, clean, drums, epiano, flute, harp, haze, musicbox, piano, pluck, shout, strings, sub808, supersaw, sweeps, voice } from "../../../players/index.js";
import { GONE, OFF, ON, every, lid, play, step, track as set } from "../live.js";

const ORDER = ["way", "kick", "clap", "hats", "perc", "low", "hook", "answer", "bed", "shout", "air", "gap"];

// Each: what it is called, how fast, its key, who plays, and its lines. `low`, `hook` and `hats` have what they are changed to under the same name and a number.
const TRACKS = [
  { title: "cold phones", bpm: 142, keys: ["f minor", "g minor"], kit: "machine", drive: 2.4, ring: 1.6, plan: 0, words: ["yeah", "what"], room: [3.6, 1.6, 0.35],
    lead: () => bell("dark", { level: -1, octave: 4, echo: -13, room: -11 }), second: () => musicbox({ level: -8, octave: 5, echo: -10 }), pad: () => voice("oh", { choir: true, octave: 3, level: -14 }),
    way: () => chords`i | i | VI | v`,
    hook: () => notes`8:1/2 5:1/2 6 5:1/2 3:1/2 2 | 3:1/2 2:1/2 1:3/2 -:1/2 5, | 8:1/2 5:1/2 6 5:1/2 3:1/2 2 | 3:1/2 4:1/2 5:5/2 -:1/2`,
    hook2: () => notes`8:1/2 5:1/2 6 5:1/2 3:1/2 2 | 3:1/2 2:1/2 1 10:1/2 9:1/2 8 | 8:1/2 5:1/2 6 5:1/2 3:1/2 2 | 3:1/2 4:1/2 5 7:1/2 8:3/2`,
    low: () => notes`1:3/2! 1! 1:1/2 3 | 1:3/2! 1:3/2! 8:1/2~ 5:1/2 | 6:3/2! 6! 6:1/2 8 | 5:3/2! 5:3/2! 7:1/2~ 5:1/2`,
    low2: () => notes`1:3/2! 1! 8:1/2~ 1 | 1:3/4! 1:3/4! 1:3/2! 3:1/2~ 5:1/2 | 6:3/2! 6! 8:1/2~ 6 | 5:3/4! 5:3/4! 5! 12:1/2~ 7:1/2~ 5:1/2`,
    kick: () => hits({ kick: "X-----X--------- X-----X-------x-" }), clap: () => hits({ clap: "--------X-------" }),
    hats: () => hits({ hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-x-3-x-" }), hats2: () => hits({ hat: "x-x-x-xxx-x-x-x- x-x-3-x-x-x-4466" }), perc: () => hits({ rim: "---x------x--x--" }),
    answer: () => notes`-:4 | -:2 12:1/2 10:1/2 8 | -:4 | -:5/2 9:1/2 10:1/2 12:1/2` },
  { title: "red receipts", bpm: 156, keys: ["g minor", "a minor"], kit: "tight", drive: 4.2, ring: 1, plan: 1, words: ["go", "what"], room: [1.1, 0.6, 0.15],
    lead: () => supersaw({ level: -5, octave: 4, open: 7000, detune: 0.4, room: -16, echo: -18 }), second: () => pluck({ level: -7, octave: 5, echo: -12 }), pad: () => haze("strings", { level: -13, octave: 3, attack: 0.05 }),
    way: () => chords`i | iv | VI | v`,
    hook: () => notes`5:3/4 5:3/4 5:1/2 7 5 | 4:3/4 4:3/4 4:1/2 3 1 | 6:3/4 6:3/4 6:1/2 8 7 | 5:2 4 3`,
    hook2: () => notes`5:3/4 5:3/4 5:1/2 7 5 | 4:3/4 4:3/4 4:1/2 3 1 | 8:3/4 8:3/4 8:1/2 10 9 | 8:3/4 7:3/4 5:1/2 7:2`,
    low: () => notes`1! 1:1/2! 1:3/2! 1 | 4! 4:1/2! 4:3/2! 4 | 6! 6:1/2! 6:3/2! 6 | 5! 5:1/2! 5:3/2! 7:1/2~ 5:1/2`,
    low2: () => notes`1! 1:1/2! 1:3/2! 8:1/2~ 1:1/2 | 4! 4:1/2! 4! 4:1/2! 6 | 6! 6:1/2! 6:3/2! 8:1/2~ 6:1/2 | 5:3/2! 5:3/2! 12:1/2~ 5:1/2`,
    kick: () => hits({ kick: "X---X-X--------- X---X-X-------x-" }), clap: () => hits({ clap: "--------X-------", snare: "--------X-------" }),
    hats: () => hits({ hat: "x-xxx-x-x-xxx-x-" }), hats2: () => hits({ hat: "x-xxx-x-3-xxx-x- x-xxx-x-x-x-3344" }), perc: () => hits({ open: "--x---x---x---x-" }),
    answer: () => notes`-:2 12:1/2 10:1/2 12 | -:2 11:1/2 10:1/2 8 | -:2 13:1/2 12:1/2 10 | -:2 9:1/2 10:1/2 12` },
  { title: "vault choir", bpm: 132, keys: ["f# phrygian", "e phrygian"], kit: "wide", drive: 2, ring: 2.8, plan: 2, words: ["uh", "ay"], room: [5.5, 2.2, 0.5],
    lead: () => voice("oo", { level: -1, octave: 4, echo: -13, room: -8 }), second: () => bell("glass", { level: -7, octave: 5, echo: -9 }), pad: () => strings("cello", { level: -13, octave: 3 }),
    way: () => chords`i | i | II | i`,
    hook: () => notes`5:3/2 6:1/2 5 3 | 2:3/2 3:1/2 1:2 | 4:3/2 6:1/2 4 3 | 2 1:5/2 -:1/2`,
    hook2: () => notes`8:3/2 9:1/2 8 5 | 6:3/2 5:1/2 3:2 | 4:3/2 6:1/2 9 8 | 6 5:5/2 -:1/2`,
    low: () => notes`1:5/2! 1:3/2! | 1:5/2! 8~ 1:1/2 | 2:5/2! 2:3/2! | 1:3/2! 1:5/2!`,
    low2: () => notes`1:5/2! 8:3/2!>-12 | 1:7/4! 1:3/4! 5~ 3:1/2 | 2:5/2! 9:3/2!>-12 | 1:3/2! 5~ 8~ 1:1/2`,
    kick: () => hits({ kick: "X---------X----- X---------------  X---------X----- X-----X---------" }), clap: () => hits({ snare: "--------X-------", snap: "--------x-------" }),
    hats: () => hits({ hat: "x---x---x---x-x- x---x---x-3-x---" }), hats2: () => hits({ hat: "x-x-x-x-x-x-3-x- x-x-6-x-x-x-x-33" }), perc: () => hits({ rim: "------x------x--", perc: "---------------- --x-------------" }),
    answer: () => notes`-:3 12:1/2 13:1/2 | 12:2 -:2 | -:3 11:1/2 13:1/2 | 12:3/2 10:1/2 8:2` },
  { title: "motel flute", bpm: 140, keys: ["g# minor", "a minor"], kit: "dusty", drive: 2.6, ring: 1.4, plan: 3, words: ["ay", "yeah"], room: [1.6, 0.9, 0.35],
    lead: () => flute({ level: -2, octave: 4, echo: -13, room: -12 }), second: () => clean({ level: -7, octave: 4, echo: -12 }), pad: () => piano({ level: -10, octave: 3, room: -12 }),
    way: () => chords`i | VI | iv | v`,
    hook: () => notes`5:1/2 8 7:1/2 5 6:1/2 5:1/2 | 3:3/2 4:1/2 5:2 | 6:1/2 8 7:1/2 6 5:1/2 4:1/2 | 5:3 -`,
    hook2: () => notes`5:1/2 8 10:1/2 9 8:1/2 7:1/2 | 8:3/2 7:1/2 5:2 | 6:1/2 8 11:1/2 10 8:1/2 6:1/2 | 7:3/2 8:1/2 9 7`,
    low: () => notes`1:3/4! 1:7/4! 3:1/2 5 | 6:3/2! 6! 8:1/2~ 6 | 4:3/4! 4:7/4! 6:1/2 8 | 5:3/2! 5! 7:1/2~ 5`,
    low2: () => notes`1:3/4! 1:3/4! 1! 8:1/2~ 5~ | 6:3/2! 6:3/2! 5:1/2 3:1/2 | 4:3/4! 4:3/4! 4! 11:1/2~ 8 | 5:3/4! 5:3/4! 5:3/2! 12:1/2~ 7:1/2`,
    kick: () => hits({ kick: "X--X------------ X-----X---------" }), clap: () => hits({ clap: "--------X-------", snare: "---------------- --------------o-" }),
    hats: () => hits({ hat: "x-xxx-x-x-xxx-x- x-xxx-x-x-x-x-33" }), hats2: () => hits({ hat: "x-3-x-x-x-xxx-x- x-xxx-4-x-x-6633" }), perc: () => hits({ rim: "------x---x-----" }),
    answer: () => notes`-:7/2 5:1/2 | 8:1/2 7:1/2 5 -:2 | -:7/2 6:1/2 | 9:1/2 7:1/2 5 -:2` },
  { title: "night bus", bpm: 143, keys: ["e minor", "f minor"], kit: "tight", drive: 2.8, ring: 1.9, plan: 1, words: ["bow", "uh"], room: [1.9, 0.9, 0.6],
    lead: () => piano({ level: 0, octave: 4, echo: -16, room: -13 }), second: () => strings("violin", { level: -9, octave: 5 }), pad: () => haze("dark", { level: -12, octave: 3 }),
    way: () => chords`i | i | VI | iv`,
    hook: () => notes`1:1/2 3:1/2 5 4:1/2 3:1/2 2 | 1:1/2 3:1/2 7 5:2 | 1:1/2 3:1/2 6 5:1/2 3:1/2 4 | 3:1/2 2:1/2 1:2 -`,
    hook2: () => notes`8:1/2 10:1/2 12 11:1/2 10:1/2 9 | 8:1/2 10:1/2 14 12:2 | 8:1/2 10:1/2 13 12:1/2 10:1/2 11 | 10:1/2 9:1/2 8:2 -`,
    low: () => notes`1:7/4!~ 5:9/4 | 1:3/2! 1:3/2!~ 3 | 6:7/4!~ 8:9/4 | 4:3/2! 4:3/2!~ 1`,
    low2: () => notes`1:7/4!~ 8:3/4~ 5:3/2 | 1:3/2! 1:3/2!~ 8 | 6:7/4!~ 13:3/4~ 8:3/2 | 4:3/2! 4:3/4! 8:3/4~ 4`,
    kick: () => hits({ kick: "X--------------- X-----X---------" }), clap: () => hits({ clap: "--------X------- ------------X---" }),
    hats: () => hits({ hat: "x--x--x-x--x--x- x--x--x-x--x-33-" }), hats2: () => hits({ hat: "x--x--x-3--x--x- x--x--x-x--4-3x-" }), perc: () => hits({ perc: "----------x---x- x-----x---------" }),
    answer: () => notes`5:3 4 | 3:4 | 6:3 5 | 4:2 6:2` },
  { title: "velvet cassette", bpm: 130, keys: ["f# minor", "g minor"], kit: "dusty", drive: 5, ring: 0.9, plan: 0, words: ["hey", "yo"], room: [2, 0.8, 0.75],
    lead: () => bell("cow", { level: -4, octave: 4, echo: -20, room: -15 }), second: () => voice("ah", { level: -8, octave: 4, echo: -11 }), pad: () => voice("ah", { choir: true, octave: 3, level: -14 }),
    way: () => chords`i | i | VI | VII`,
    hook: () => notes`8:1/2 8:1/2 10:1/2 8:1/2 12:1/2 11:1/2 10:1/2 8:1/2 | 7:1/2 7:1/2 8:1/2 5:1/2 -:1/2 5:1/2 7 | 8:1/2 8:1/2 10:1/2 8:1/2 13:1/2 12:1/2 10:1/2 8:1/2 | 9:1/2 9:1/2 7:1/2 9:1/2 -:1/2 10:1/2 9`,
    hook2: () => notes`8:1/2 8:1/4 8:1/4 10:1/2 8:1/2 12:1/2 11:1/2 10:1/2 8:1/2 | 7:1/2 7:1/2 8:1/2 5:1/2 12:1/2 10:1/2 7 | 8:1/2 8:1/4 8:1/4 10:1/2 8:1/2 15:1/2 13:1/2 12:1/2 10:1/2 | 9:1/2 9:1/2 7:1/2 9:1/2 12:1/2 11:1/2 9`,
    low: () => notes`1:3/2! 1! 3:1/2 1! | 1:3/2! 1:3/2! 5:1/2~ 3:1/2 | 6:3/2! 6! 8:1/2 6! | 7:3/2! 7:3/2! 5:1/2~ 7:1/2`,
    low2: () => notes`1:3/2! 1! 8:1/2~ 1! | 1:3/4! 1:3/4! 1:3/2! 5:1/2~ 3:1/2 | 6:3/2! 6! 13:1/2~ 6! | 7:3/4! 7:3/4! 7:3/2! 9:1/2~ 7:1/2`,
    kick: () => hits({ kick: "X-----X-----X--- X-----X---------" }), clap: () => hits({ clap: "--------X-------" }),
    hats: () => hits({ hat: "x-o-x-o-x-o-x-o- x-o-x-o-x-o-x-33" }), hats2: () => hits({ hat: "xoxoxoxoxoxoxoxo xoxo3-xoxoxo4-3-", open: "--------------x-" }), perc: () => hits({ rim: "---x--x---x--x--" }),
    answer: () => notes`-:4 | -:2 12:3/2 -:1/2 | -:4 | -:2 14:3/2 -:1/2` },
  { title: "pink lobby", bpm: 137, keys: ["f dorian", "a dorian"], kit: "machine", drive: 1.7, ring: 2.6, plan: 2, words: ["yeah", "ay"], room: [4.2, 1.5, 0.25],
    lead: () => epiano({ level: 0, octave: 4, echo: -14, room: -11 }), second: () => bell("glass", { level: -7, octave: 5, echo: -10 }), pad: () => haze("air", { level: -13, octave: 4 }),
    way: () => chords`IV7 | v7 | i9 | i9`,
    hook: () => notes`8:3/2 6:1/2 8 10 | 9:3/2 7:1/2 5:2 | 7:1/2 8 5:1/2 3 5 | 8:3 -`,
    hook2: () => notes`8:1/2 10 6:1/2 8 11 | 9:3/2 12:1/2 9 7 | 7:1/2 8 10:1/2 12 10 | 8:2 5 7`,
    low: () => notes`4:5/2! 4:3/2! | 5:5/2! 5:3/2! | 1:5/2! 8:3/2!>-12 | 1:3/2! 1:5/2!`,
    low2: () => notes`4:3/2! 4! 8:1/2~ 6 | 5:3/2! 5! 9:1/2~ 7 | 1:3/2! 1! 8:1/2~ 5 | 1:3/2! 1! 3~ 1:1/2`,
    kick: () => hits({ kick: "X---------x----- X---------x----- X---------x----- X-----X---------" }), clap: () => hits({ snap: "--------X-------", clap: "--------x-------" }),
    hats: () => hits({ hat: "x-x-x-x-x-x-x-3-" }), hats2: () => hits({ hat: "x-x-x-xxx-x-3-x- x-6-x-x-x-x-x-33" }), perc: () => hits({ rim: "------------x---" }),
    answer: () => notes`-:2 12:1/2 13:1/2 12 | -:2 11:1/2 12:1/2 14 | -:2 12:1/2 10:1/2 8 | -:4` },
  { title: "silver exits", bpm: 148, keys: ["g harmonic", "f# harmonic"], kit: "wide", drive: 3, ring: 1.3, plan: 3, words: ["go", "ay"], room: [2.8, 1.3, 0.2],
    lead: () => harp({ level: 1, octave: 4, echo: -14, room: -12 }), second: () => flute({ level: -7, octave: 5, echo: -11 }), pad: () => strings("cello", { level: -13, octave: 3 }),
    way: () => chords`i | iv | V | i`,
    hook: () => notes`1:1/2 5:1/2 8:1/2 7:1/2 8:1/2 5:1/2 3 | 4:1/2 6:1/2 8:1/2 6:1/2 4:1/2 6:1/2 1 | 5:1/2 7:1/2 9:1/2 8:1/2 7:1/2 9:1/2 5 | 8:3/2 7:1/2 8:3/2 -:1/2`,
    hook2: () => notes`1:1/4 3:1/4 5:1/2 8:1/2 7:1/2 8:1/2 10:1/2 8 | 4:1/4 6:1/4 8:1/2 11:1/2 10:1/2 8:1/2 6:1/2 4 | 5:1/4 7:1/4 9:1/2 12:1/2 11:1/2 9:1/2 7:1/2 5 | 8:3/2 7:1/2 8:3/2 -:1/2`,
    low: () => notes`1:3/2! 1:3/2! 5:1/2~ 3:1/2 | 4:3/2! 4:3/2! 8:1/2~ 6:1/2 | 5:3/2! 5:3/2! 7:1/2~ 5:1/2 | 1:3/2! 1! 8:1/2~ 1`,
    low2: () => notes`1:3/4! 1:3/4! 1! 8:1/2~ 5 | 4:3/4! 4:3/4! 4! 11:1/2~ 8 | 5:3/4! 5:3/4! 5! 12:1/2~ 7 | 1:3/2! 8!>-12 1:3/2!`,
    kick: () => hits({ kick: "X-----X---------" }), clap: () => hits({ clap: "--------X-------", snare: "--------x-------" }),
    hats: () => hits({ hat: "x-x-x-x-3-x-x-x- x-x-x-x-x-x-x-44" }), hats2: () => hits({ hat: "xxx-xxx-3-x-xxx- xxx-xxx-x-3-4466" }), perc: () => hits({ perc: "---x------x-----" }),
    answer: () => notes`12:3 11 | 10 8:3 | 9:2 11:2 | 12:4` },
];

/** Four ways to play a set. `t` is the track; what is written here is how somebody treats lines he did not write, and so it is on the screen too. */
const PLANS = [
  // At once all of it; the break takes the floor away; the second drop slides more.
  (t) => [
    step("hook", 4, 0.45, { way: t.way, hook: t.hook }),
    step("drop", 8, 0.95, { kick: t.kick, clap: t.clap, hats: t.hats, low: t.low, air: () => hits({ boom: "x" }, 32) }),
    step("talk", 8, 0.95, { hats: t.hats2, shout: t.shout, gap: () => 1 }),
    step("floor only", 8, 0.86, { hook: OFF, answer: t.answer, shout: OFF, perc: t.perc, gap: GONE }),
    step("hook again", 8, 0.97, { hook: ON, bed: t.bed, answer: OFF }),
    step("break", 4, 0.42, { kick: OFF, clap: OFF, hats: OFF, perc: OFF, low: OFF, hook: ({ hook }) => lid(hook, 0.35, 1), air: () => hits({ rise: "x" }, 16), gap: () => 2 }),
    step("second drop", 8, 1, { kick: ON, clap: ON, hats: ON, low: t.low2, hook: t.hook2, shout: ON, air: () => hits({ boom: "x" }, 32), gap: GONE }),
    step("all of it", 8, 1, { answer: ON, perc: ON, hats: ({ hats }) => every(2, hats, (x) => x.fast(2).loop(x.len)) }),
    step("half", 4, 0.8, { hook: OFF, bed: OFF, gap: () => 1 }),
    step("last", 8, 1, { hook: t.hook, bed: ON, hats: t.hats2, gap: GONE }),
    step("out", 4, 0.35, { kick: OFF, clap: OFF, hats: OFF, perc: OFF, low: OFF, shout: OFF, answer: OFF, air: GONE }),
  ],
  // Hats first, then the 808 under them; the hook is made to wait.
  (t) => [
    step("hats", 2, 0.5, { hats: t.hats, clap: t.clap }),
    step("hook", 4, 0.6, { way: t.way, hook: t.hook, gap: () => 1 }),
    step("drop", 8, 1, { kick: t.kick, low: t.low, air: () => hits({ boom: "x" }, 32), gap: GONE }),
    step("answer", 8, 1, { answer: t.answer, hats: t.hats2 }),
    step("verse", 8, 0.86, { hook: OFF, answer: OFF, perc: t.perc, shout: t.shout }),
    step("pull", 4, 0.4, { low: OFF, kick: OFF, clap: OFF, hook: ({ hook }) => lid(hook, 0.3, 1), hats: () => hits({ hat: "o---o---o-o-o-o- o-o-o-o-oooooooo" }), air: () => hits({ rise: "x" }, 16), gap: () => 1 }),
    step("second drop", 8, 1, { low: t.low2, kick: ON, clap: ON, hook: t.hook2, hats: t.hats2, bed: t.bed, air: () => hits({ boom: "x" }, 32), gap: GONE }),
    step("ghost", 8, 0.45, { kick: OFF, clap: OFF, hats: OFF, perc: OFF, shout: OFF, low: OFF, hook: t.hook, answer: ON, air: () => hits({ fall: "x" }, 32), gap: () => 2 }),
    step("all of it", 8, 1, { kick: ON, clap: ON, hats: ON, perc: ON, shout: ON, low: ON, air: () => hits({ boom: "x" }, 32), gap: GONE }),
    step("once more", 8, 1, { hook: t.hook2 }),
    step("out", 4, 0.4, { low: OFF, kick: OFF, shout: OFF, bed: OFF, perc: OFF, answer: OFF, hook: ({ hook }) => lid(hook, 1, 0.2) }),
  ],
  // A room first, then a slow thing in it that gets bigger.
  (t) => [
    step("room", 4, 0.4, { way: t.way, bed: t.bed, hook: t.hook }),
    step("low", 8, 0.92, { low: t.low, kick: t.kick, clap: t.clap, hats: t.hats }),
    step("closer", 8, 0.97, { perc: t.perc, answer: t.answer, shout: t.shout, gap: () => 1 }),
    step("sub and hands", 8, 0.86, { hook: OFF, bed: OFF, shout: OFF, hats: t.hats2, gap: GONE }),
    step("nobody", 8, 0.4, { kick: OFF, clap: OFF, hats: OFF, perc: OFF, low: OFF, bed: ON, answer: OFF, hook: t.hook2, air: () => hits({ rise: "x" }, 32), gap: () => 1 }),
    step("the drop", 8, 1, { kick: ON, clap: ON, hats: ON, low: t.low2, shout: ON, air: () => hits({ boom: "x" }, 32), gap: GONE }),
    step("all of it", 8, 1, { answer: ON, perc: ON }),
    step("thin", 4, 0.75, { kick: OFF, low: OFF, answer: OFF, gap: () => 1 }),
    step("home", 8, 1, { kick: ON, low: ON, hook: t.hook, answer: ON, gap: GONE }),
    step("out", 4, 0.35, { kick: OFF, low: OFF, clap: OFF, hats: OFF, perc: OFF, shout: OFF, answer: OFF, air: () => hits({ fall: "x" }, 16) }),
  ],
  // The hook through a wall, and a stop in the middle of the first drop.
  (t) => [
    step("next door", 4, 0.45, { way: t.way, hook: t.hook, hats: t.hats }),
    step("drop", 7, 0.97, { kick: t.kick, clap: t.clap, low: t.low, hook: t.hook, air: () => hits({ boom: "x" }, 28) }),
    step("wait", 1, 0.6, { kick: OFF, low: OFF, clap: OFF, hats: OFF, hook: OFF, shout: () => notes`-:2 1:2`, air: OFF }),
    step("back in", 8, 1, { kick: ON, low: ON, clap: ON, hats: t.hats2, hook: ON, answer: t.answer, shout: t.shout, air: ON }),
    step("chords", 8, 0.9, { hook: OFF, bed: t.bed, answer: OFF, perc: t.perc }),
    step("break", 6, 0.42, { kick: OFF, low: OFF, clap: OFF, hats: OFF, perc: OFF, shout: OFF, hook: t.hook, air: () => hits({ rise: "x" }, 24), gap: () => 2 }),
    step("second drop", 8, 1, { kick: ON, low: t.low2, clap: ON, hats: ON, hook: t.hook2, air: () => hits({ boom: "x" }, 32), gap: GONE }),
    step("all of it", 8, 1, { answer: ON, perc: ON, shout: ON }),
    step("low alone", 4, 0.82, { hook: OFF, answer: OFF, bed: OFF, gap: () => 1 }),
    step("home", 8, 1, { hook: t.hook, bed: ON, answer: ON, gap: GONE }),
    step("out", 4, 0.35, { kick: OFF, low: OFF, clap: OFF, hats: OFF, perc: OFF, shout: OFF, answer: OFF }),
  ],
];

export function track(rand) {
  const n = Number(/(\d+)$/.exec(rand.seed)?.[1] ?? 1) - 1, t = { ...TRACKS[n % TRACKS.length] }, again = Math.floor(n / TRACKS.length);
  t.bed ??= ({ way }) => way.loud(0.9);
  t.shout ??= rand.pick(() => notes`-:15 1`, () => notes`-:7 1 | -:7 1`, () => notes`-:3 1 | -:12`);
  const steps = PLANS[(t.plan + again) % PLANS.length](t);
  const about = {
    title: t.title, kind: "trap", bpm: t.bpm + (again ? rand.int(-4, 4) : 0), key: t.keys[again % 2], swing: t.kit === "dusty" ? 0.55 : 0.5,
    players: {
      kick: drums(t.kit, { level: -2.5, press: 0.45 }), clap: drums(t.kit === "dusty" ? "tight" : t.kit, { level: -3, press: 0.45, room: -19 }), hats: drums(t.kit === "dusty" ? "tight" : t.kit, { level: t.kit === "wide" ? -8 : -4, room: -24, pan: 0.12 }), perc: drums(t.kit, { level: -9, room: -15, pan: -0.3 }),
      low: sub808({ level: -4, drive: t.drive, ring: t.ring, grit: 1.15, glide: 0.08, duck: { by: "kick", under: 120, much: 0.4 } }), hook: t.lead(), answer: t.second(), bed: t.pad(),
      shout: shout(t.words, { level: -9, echo: -9, room: -14 }), air: sweeps({ level: -8 }),
    },
    desk: { room: room({ seconds: t.room[0], size: t.room[1], dark: t.room[2], over: 200 }), echo: echo({ beats: 3 / 4, again: 0.36, into: "room" }) },
    master: { loud: 0.5, top: 1.5 },
  };
  return set(about, steps, ORDER);
}
export default (rand) => play(track(rand));
