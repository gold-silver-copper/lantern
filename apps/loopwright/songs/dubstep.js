// Dubstep. Two mouths that talk to each other over a snare on three, a sub that never leaves, and in every track one long one: a single note
// of twelve to twenty bars that is bent, torn and sped up by a handful of numbers.
import { chords, echo, hits, notes, room } from "../../../music/index.js";
import { bell, drums, epiano, haze, musicbox, piano, pluck, shout, stab, sub808, supersaw, sweeps, tonewheels, voice, wobble } from "../../../players/index.js";
import { GONE, OFF, ON, lid, play, step, track as set } from "../live.js";

const ORDER = ["way", "kick", "snare", "hats", "low", "call", "reply", "long", "tune", "bed", "shout", "air", "gap"];
const mouth = (kind, level = -5, more = {}) => () => wobble(kind, { level, sub: 0, duck: 0.55, room: -34, ...more });

const TRACKS = [
  { title: "yes landlord", bpm: 140, keys: ["f minor", "g minor"], kit: "tight-heavy", plan: 0, one: mouth("growl"), two: mouth("yoi"), third: ["growl", ["tear", "yoi"]], room: [1.4, 0.8, 0.4],
    lead: () => pluck({ level: -4, bright: 0.8, echo: -14 }), pad: () => haze("dark", { level: -10, attack: 0.08 }), word: ["yes"],
    way: () => chords`i | VI | i | v`,
    tune: () => notes`5:3/2 3:1/2 5 8 | 6:2 5 3 | 5:3/2 3:1/2 5 10 | 9:2 7:2`,
    call: () => notes`1:3/2*2 1:1/2*4 -:2 | 1:1/2*4 1:1/2*4 3*3 -:2 | 1:3/2*2 1:1/2*6 -:2 | 5*3 3*4 -:2`,
    reply: () => notes`-:5/2 8:1/2*6 8*3 | -:5/2 6:3/2*2>-12 | -:5/2 8:1/2*6 10*3 | -:5/2 8:1/4 8:1/4 7*4`,
    call2: () => notes`1*2 1*3 -:2 | 1:1/4 1:1/4 1:1/4 1:1/4 6*6 -:2 | 1*2 1*3 -:2 | 1:2/3*3 3:2/3*3 5:2/3*3 -:2`,
    reply2: () => notes`-:5/2 8:3/2*6 | -:5/2 8:1/2*8 6*4>-12 | -:5/2 10:3/2*6 | -:5/2 12:3/2*8>-24`,
    long: () => notes`1:64`.how({ rate: [2, 2, 1, 3, 3, 6, 1 / 2, 4, 4, 8, 12, 1], glide: [0, 0, 0, 3, 0, 0, -1, 0, 7, 0, 12, 0], into: [0, 0, 1, 0.4, 2, 1], grit: [-0.3, 0.2, 0, 0.8], open: [-0.5, 0, -0.2, 0.5, 0.2] }),
    low: () => notes`1:4 | 1:2 6:2 | 1:4 | 5:2 3:2`,
    kick: () => hits({ kick: "X-----x--------- X--x--------x---" }), hats: () => hits({ hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-x-x-3-" }) },
  { title: "tin riddim", bpm: 142, keys: ["g phrygian", "f phrygian"], kit: "steel", plan: 2, one: mouth("bark", -5, { goes: "bite" }), two: mouth("metal", -6), third: ["bark", ["metal", "talk"]], room: [0.9, 0.5, 0.3],
    lead: () => stab("rave", { level: -8, octave: 4, echo: -12 }), pad: () => haze("strings", { level: -13 }), word: ["go"],
    way: () => chords`i | i | II | i`,
    tune: () => notes`8:2/3 8:2/3 8:2/3 9 8 | 7:2/3 7:2/3 7:2/3 8:2 | 9:2/3 9:2/3 9:2/3 11 9 | 8:4`,
    call: () => notes`1:2/3*3 1:2/3*3 1:2/3*3 -:2 | 1:2/3*3 1:1/3 1:1/3 1:2/3*3 -:2 | 2:2/3*3 2:2/3*3 2:2/3*3 -:2 | 1:2/3*3 -:2/3 1:2/3*3 -:2`,
    reply: () => notes`-:8/3 8:2/3*3 5:2/3*3 | -:8/3 8:4/3*3>-7 | -:8/3 9:2/3*3 6:2/3*3 | -:8/3 8:1/3 8:1/3 8:2/3*6`,
    call2: () => notes`1:1/3 1:1/3 1:2/3*3 3:2/3*3 -:2 | 1:1/3 1:1/3 1:2/3*3 5:2/3*6 -:2 | 2:1/3 2:1/3 2:2/3*3 4:2/3*3 -:2 | 1:1/3 1:1/3 1:1/3 1:1/3 1:2/3*6 -:2`,
    reply2: () => notes`-:8/3 12:2/3*6 8:2/3*6 | -:8/3 8:4/3*6>-12 | -:8/3 13:2/3*6 9:2/3*6 | -:8/3 8:4/3*9>12`,
    long: () => notes`1:64`.how({ rate: [3, 3, 3, 6, 6, 3 / 2, 3 / 2, 9, 3, 12], glide: [0, 0, 1, 0, 0, 5, 0, -1, 0], into: [0, 1, 0, 2, 1], grit: [0, 0.6, 0.2, 1], open: [-0.3, 0.3, -0.4, 0.4] }),
    low: () => notes`1:4 | 1:4 | 2:4 | 1:4`,
    kick: () => hits({ kick: "X--------------- X-----X---------" }), hats: () => hits({ hat: "x-xx-xx-xx-x" }, 1 / 3) },
  { title: "tidal office", bpm: 138, keys: ["f minor", "e minor"], kit: "dub", plan: 1, one: mouth("deep", -2.5), two: mouth("water", -4), third: ["deep", ["water", "growl"]], room: [3.8, 1.7, 0.65],
    lead: () => epiano({ level: -3, echo: -9 }), pad: () => tonewheels({ level: -11, octave: 3, echo: -14 }), word: ["down"],
    way: () => chords`i7 | i7 | VI7 | iv7`,
    tune: () => notes`-:3/2 7:1/2 8 5 | 4:3/2 3:1/2 5:2 | -:3/2 8:1/2 10 8 | 7 6:3`,
    call: () => notes`1:2*1 -:2 | 1:3/2*3 1:1/2*3 -:2 | 1:2*1 -:2 | 4*2 3*2 -:2`,
    reply: () => notes`-:3 5*2 | -:5/2 8:3/2*3>-7 | -:3 6*2 | -:5/2 5:3/2*1`,
    call2: () => notes`1:2*3 -:2 | 1*2 5*3 -:2 | 1:2*3/2 -:2 | 4:2/3*3 3:2/3*3 1:2/3*3 -:2`,
    reply2: () => notes`-:5/2 8:3/2*6 | -:5/2 10:3/2*2>-12 | -:5/2 8:3/2*6 | -:3 12*3>-12`,
    long: () => notes`1:80`.how({ rate: [1, 1, 1 / 2, 1 / 4, 2, 2, 3, 1, 1 / 8, 1, 4, 6, 2, 1], glide: [0, 0, 0, -1, 0, 5, 5, 0, 0, 3, 0, 0], into: [0, 0, 1, 0, 1, 2, 0], grit: [-0.7, -0.4, 0, -0.3, 0.5], open: [-0.6, 0, -0.3, 0.3, -0.1] }),
    low: () => notes`1:4 | 1:3 -:1/2 5:1/2 | 6:4 | 4:2 3:2`,
    kick: () => hits({ kick: "X---------x----- X--------------x" }), hats: () => hits({ hat: "----x-------x-x-", rim: "------x--------- ---------------- ------x---x-----" }) },
  { title: "crane fight", bpm: 148, keys: ["f# minor", "g minor"], kit: "heavy", plan: 0, one: mouth("tear", -7), two: mouth("grind", -6), third: ["tear", ["grind", "bark"]], room: [0.8, 0.45, 0.2],
    lead: () => supersaw({ level: -6, octave: 4, open: 5200, echo: -15 }), pad: () => haze("strings", { level: -12 }), word: ["rewind"],
    way: () => chords`i | i | VI | VII`,
    tune: () => notes`8:3/4 8:3/4 5:1/2 7 8 | 10:3/2 9:1/2 7:2 | 8:3/4 8:3/4 6:1/2 8 10 | 11:3/2 10:1/2 9:2`,
    call: () => notes`1:1/2*4 1:1/2*4 1*6 -:2 | 1:3/4*4 1:3/4*4 3:1/2*8 -:2 | 1:1/2*4 1:1/2*4 1*8 -:2 | 6*4 7*6 -:2`,
    reply: () => notes`-:5/2 8:1/4 8:1/4 8*8 | -:5/2 5:3/2*6>-12 | -:5/2 8:1/4 8:1/4 10*8 | -:5/2 12:1/2*8 10:1/2*8 8:1/2*8`,
    call2: () => notes`1:1/4 1:1/4 1:1/4 1:1/4 8*8 -:2 | 1:3/4*8 3:3/4*8 5:1/2*8 -:2 | 1:1/4 1:1/4 1:1/4 1:1/4 10*8 -:2 | 6:1/2*6 6:1/2*8 7*12 -:2`,
    reply2: () => notes`-:5/2 12:3/2*12>-24 | -:5/2 8:1/2*4 8:1/2*8 8:1/2*12 | -:5/2 13:3/2*12>-24 | -:5/2 14:3/2*9>12`,
    long: () => notes`1:48`.how({ rate: [4, 8, 4, 12, 2, 6, 6, 12], glide: [0, 0, 6, 0, -1, 0, 12, 0], into: [0, 1, 2, 0, 1], grit: [0.2, 0.8, 0.5, 1], open: [0, 0.4, -0.2, 0.5] }),
    low: () => notes`1:4 | 1:2 3:2 | 6:4 | 7:4`,
    kick: () => hits({ kick: "X-----X---x----- X--X------X-----" }), hats: () => hits({ hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-3-x-3-" }) },
  { title: "one breath", bpm: 140, keys: ["e minor", "f minor"], kit: "tight-heavy", plan: 3, one: mouth("wub", -3.5), two: mouth("talk"), third: ["wub", ["growl", "tear"]], room: [2.4, 1.2, 0.5],
    lead: () => piano({ level: -2, echo: -13 }), pad: () => haze("air", { level: -10 }), word: ["breathe"],
    way: () => chords`i | iv | i | VI`,
    tune: () => notes`1:1/2 5:1/2 8:3 | 6:3/2 5:1/2 4:2 | 1:1/2 5:1/2 10:3 | 9 8:3`,
    call: () => notes`1*2 1*4 -:2 | 4*3 1*6 -:2 | 1*2 1*4 -:2 | 6:3/2*3 5:1/2*6 -:2`,
    reply: () => notes`-:5/2 5:1/2*4 8*3 | -:5/2 8:3/2*2 | -:5/2 5:1/2*4 10*3 | -:5/2 8:1/2*3 6:1/2*3 5:1/2*3`,
    call2: () => notes`1:2/3*3 1:2/3*3 8:2/3*6 -:2 | 4:2/3*3 4:2/3*3 11:2/3*6 -:2 | 1:2/3*3 1:2/3*3 8:2/3*6 -:2 | 6*4 6*8 -:2`,
    reply2: () => notes`-:5/2 12:3/2*6>-12 | -:5/2 11:3/2*8>-12 | -:5/2 12:3/2*6>-12 | -:5/2 13:1/2*4 10:1/2*6 8:1/2*8`,
    long: () => notes`1:80`.how({ rate: [1 / 4, 1, 1, 2, 2, 4, 1 / 2, 3, 3, 6, 6, 1 / 8, 8, 12, 2], glide: [0, 0, 0, 5, 3, 0, 0, -1, 0, 7, 7, 0, 12, 0], into: [0, 0, 0.5, 1, 0, 1, 2, 2, 0], grit: [-0.8, -0.2, 0.3, 0, 0.7, 1, 0], open: [-0.9, -0.3, 0.2, -0.2, 0.5, 0.1] }),
    low: () => notes`1:4 | 4:4 | 1:4 | 6:2 5:2`,
    kick: () => hits({ kick: "X------------x-- X-----x---------" }), hats: () => hits({ hat: "x---x---x---x-x- x---x---x-x-x---" }) },
  { title: "brass customs", bpm: 144, keys: ["g hijaz", "f hijaz"], kit: "wide", plan: 2, one: mouth("horn", -5), two: mouth("bark", -5, { goes: "bite" }), third: ["horn", ["yoi", "grind"]], room: [2, 1, 0.4],
    lead: () => musicbox({ level: -5, octave: 5, echo: -11 }), pad: () => stab("brass", { level: -13, octave: 3 }), word: ["hey"],
    way: () => chords`i | II | i | II`,
    tune: () => notes`5:1/2 6:1/2 5:1/2 4:1/2 3 2 | 3:1/2 4:1/2 2 1:2 | 8:1/2 9:1/2 8:1/2 6:1/2 5 4 | 5:1/2 6:1/2 4 5:2`,
    call: () => notes`1:3/4*2 1:3/4*2 3:1/2*4 -:2 | 2:3/2*3 1:1/2*4 -:2 | 1:3/4*2 1:3/4*2 5:1/2*4 -:2 | 2:1/2*4 3:1/2*4 2*6 -:2`,
    reply: () => notes`-:5/2 8:1/4 8:1/4 6*4 | -:5/2 5:3/2*3>-5 | -:5/2 8:1/4 8:1/4 9*4 | -:5/2 6:1/2*4 5:1/2*4 3:1/2*4`,
    call2: () => notes`1:1/2*2 3:1/2*3 4:1/2*4 5:1/2*6 -:2 | 6:3/2*4 5:1/2*8 -:2 | 1:1/2*2 3:1/2*3 4:1/2*4 8:1/2*6 -:2 | 9*4 8*8 -:2`,
    reply2: () => notes`-:5/2 12:1/4 12:1/4 13*6 | -:5/2 9:3/2*6>-12 | -:5/2 12:1/4 12:1/4 16*6 | -:5/2 15:3/2*8>-24`,
    long: () => notes`1:64`.how({ rate: [2, 2, 3, 3, 4, 4, 1, 6, 2, 8, 12, 4], glide: [0, 0, 1, 0, 4, 1, 0, 0, 7, 8, 7, 0], into: [0, 1, 0, 2, 0, 1], grit: [-0.2, 0.3, 0.1, 0.9], open: [-0.4, 0.2, -0.1, 0.5] }),
    low: () => notes`1:4 | 2:4 | 1:4 | 2:2 1:2`,
    kick: () => hits({ kick: "X--x------x----- X-----x---------" }), hats: () => hits({ hat: "x-x-xxx-x-x-xxx-" }) },
  { title: "blue elevator", bpm: 141, keys: ["f minor", "g minor"], kit: "machine", plan: 1, one: mouth("yoi"), two: mouth("colour", -6), third: ["yoi", ["colour", "tear"]], room: [2.8, 1.4, 0.2],
    lead: () => supersaw({ level: -5, octave: 4, open: 7500, detune: 0.3, echo: -13 }), pad: () => supersaw({ level: -13, octave: 4, open: 3200, duck: 0.6 }), word: ["higher"],
    way: () => chords`VI | VII | i | III`,
    tune: () => notes`8:3/2 10:3/2 12 | 11:3/2 9:3/2 7 | 8:3/2 10:3/2 8 | 7:3/2 5:5/2`,
    call: () => notes`6:3/2*2 6:1/2*4 -:2 | 7:3/2*3 7:1/2*6 -:2 | 1:3/2*2 1:1/2*4 -:2 | 3*3 3*4 -:2`,
    reply: () => notes`-:5/2 8:1/2*4 10*3 | -:5/2 9:3/2*4 | -:5/2 8:1/2*4 12*3 | -:5/2 10:1/2*4 9:1/2*4 7:1/2*4`,
    call2: () => notes`6*2 13*4 -:2 | 7*2 14*4 -:2 | 8*3 5*6 -:2 | 3:2/3*3 5:2/3*3 7:2/3*3 -:2`,
    reply2: () => notes`-:5/2 15:3/2*6>-12 | -:5/2 14:3/2*8>-12 | -:5/2 12:3/2*6>12 | -:5/2 10:1/2*6 12:1/2*8 14:1/2*12`,
    long: () => notes`1:64`.how({ rate: [1, 2, 2, 4, 3, 3, 1 / 2, 6, 6, 8, 2], glide: [0, 0, 3, 7, 7, 0, 0, 3, 12, 0], into: [0, 1, 0, 1, 2, 0], grit: [-0.6, 0, 0.3, 0.7], open: [-0.3, 0.3, 0, 0.5] }),
    low: () => notes`6:4 | 7:4 | 1:4 | 3:4`,
    kick: () => hits({ kick: "X--------------- X--x------x-----" }), hats: () => hits({ hat: "x-x-x-x-x-x-x-x-", open: "--------------x- ----------------" }) },
  { title: "dead channel", bpm: 145, keys: ["f# phrygian", "f phrygian"], kit: "steel", plan: 3, one: mouth("radio", -5), two: mouth("tear", -7), third: ["radio", ["metal", "tear"]], room: [1.1, 0.6, 0.15],
    lead: () => bell("dark", { level: -3, echo: -10 }), pad: () => voice("oh", { choir: true, octave: 3, level: -14 }), word: ["what"],
    way: () => chords`i | II | i | VII`,
    tune: () => notes`1:1/2 2:1/2 5 4:1/2 2:1/2 1 | 2:3 -:1 | 1:1/2 2:1/2 5 8:1/2 6:1/2 5 | 4 2:3`,
    call: () => notes`1:1/4 1:1/4 1:1/2*4 1*6 -:2 | 2*4 2:1/2*8 1:1/2*4 -:2 | 1:1/4 1:1/4 1:1/2*4 1*8 -:2 | 7,*3 1*6 -:2`,
    reply: () => notes`-:5/2 8:3/2*8>-12 | -:5/2 9:1/2*4 8*6 | -:5/2 8:3/2*12>-12 | -:5/2 5:1/2*8 4:1/2*8 2:1/2*8`,
    call2: () => notes`1:1/2*8 1:1/2*4 8*3 -:2 | 2:1/2*8 2:1/2*4 9*3 -:2 | 1:1/2*8 1:1/2*4 8*6 -:2 | 7,:2/3*3 1:2/3*6 2:2/3*9 -:2`,
    reply2: () => notes`-:5/2 12:1/4 12:1/4 12:1/4 12:1/4 8:1/2*12 | -:5/2 9:3/2*8>12 | -:5/2 15:3/2*12>-24 | -:5/2 14:1/2*4 9:1/2*8 8:1/2*12`,
    long: () => notes`1:64`.how({ rate: [6, 6, 3, 1, 8, 8, 4, 1 / 2, 12, 12, 2], glide: [0, 1, 0, 0, -1, 0, 6, 0, 1, 0], into: [0, 0, 1, 2, 1, 2], grit: [0.1, 0.5, 0, 1], open: [-0.4, 0.1, 0.5, -0.2, 0.4] }),
    low: () => notes`1:4 | 2:4 | 1:4 | 7:2 1:2`,
    kick: () => hits({ kick: "X-x------------- X-----x---x-----" }), hats: () => hits({ hat: "xxx-xxx-xxx-xxx-" }) },
];

const SNARE = () => hits({ snare: "--------X-------", clap: "--------x-------" });
/** A build of four bars, and the half beat of nothing at its end. */
const build = (t, name = "build") => step(name, 4, 0.42, {
  snare: () => lid(hits({ snare: "o---o---o---o--- o---o---o---o--- o-o-o-o-o-o-o-o- oooooooo33334444" }), 0.25, 0.7), kick: OFF, hats: OFF, low: OFF, call: OFF, reply: OFF, long: OFF, tune: ({ tune }) => lid(tune, 0.4, 1), bed: ({ bed }) => lid(bed, 0.3, 1),
  shout: () => notes`-:14 1:2`, air: () => hits({ rise: "x" }, 16), gap: () => 1 / 2,
});
const drops = (t, more = {}) => ({ kick: t.kick, snare: SNARE, hats: t.hats, low: t.low, call: t.call, reply: t.reply, tune: OFF, bed: OFF, shout: OFF, air: () => hits({ boom: "x", fall: "x" }, 32), gap: GONE, ...more });
const long = (t) => Number(t.long().len) / 4;

const PLANS = [
  // A tune, a build, two mouths; the long one is what the second drop has to say.
  (t) => [
    step("tune", 8, 0.42, { way: t.way, tune: t.tune, bed: t.bed }), build(t),
    step("drop", 8, 1, drops(t)), step("and again", 8, 1, { reply: t.reply2, hats: OFF, gap: () => 1 / 2 }),
    step("the tune", 8, 0.42, { kick: OFF, snare: OFF, low: OFF, call: OFF, reply: OFF, tune: t.tune, bed: t.bed, air: GONE, gap: GONE }), build(t, "build it"),
    step("the long one", long(t), 1, drops(t, { call: OFF, reply: OFF, low: OFF, long: t.long, air: () => hits({ boom: "x" }, 64) })),
    step("both of them", 8, 1, { long: OFF, low: ON, call: t.call2, reply: t.reply2, tune: t.tune, air: () => hits({ boom: "x" }, 32) }),
    step("all of it", 8, 1, { bed: ON }), step("off", 4, 0.35, { kick: OFF, snare: OFF, hats: OFF, call: OFF, reply: OFF, tune: OFF, air: GONE }),
  ],
  // Under water first: the sub and a rim, and it comes up slowly.
  (t) => [
    step("the chords", 4, 0.4, { way: t.way, bed: t.bed, hats: t.hats }), step("the tune", 8, 0.55, { tune: t.tune, low: t.low, kick: t.kick }), build(t),
    step("drop", 8, 1, drops(t, { bed: ON })), step("it answers", 8, 1, { tune: t.tune, call: t.call2 }),
    step("the long one", long(t), 0.97, { call: OFF, reply: OFF, low: OFF, tune: OFF, hats: OFF, long: t.long, gap: () => 1 }),
    step("quiet", 8, 0.38, { long: OFF, kick: OFF, snare: OFF, bed: t.bed, tune: t.tune, air: () => hits({ fall: "x" }, 32), gap: GONE }), build(t, "up"),
    step("second drop", 8, 1, drops(t, { call: t.call2, reply: t.reply2, bed: ON })), step("all of it", 8, 1, { tune: t.tune }), step("off", 4, 0.35, { kick: OFF, snare: OFF, hats: OFF, call: OFF, reply: OFF, bed: OFF, low: OFF, air: GONE }),
  ],
  // Nobody asked: it is there in the first bar. Then the tune explains it.
  (t) => [
    step("no hello", 8, 0.97, { way: t.way, ...drops(t, { tune: t.tune, bed: t.bed }), tune: GONE, bed: GONE, shout: GONE, gap: () => 1 }),
    step("excuse me", 8, 0.42, { kick: OFF, snare: OFF, hats: OFF, low: OFF, call: OFF, reply: OFF, tune: t.tune, bed: t.bed, air: GONE, gap: GONE }), build(t),
    step("drop", 8, 1, drops(t)), step("answers", 8, 1, { reply: t.reply2, tune: t.tune, gap: () => 1 / 2 }),
    step("the long one", long(t), 1, { call: OFF, reply: OFF, low: OFF, tune: OFF, long: t.long, air: GONE, gap: GONE }),
    step("breath", 4, 0.38, { long: OFF, kick: OFF, snare: OFF, hats: OFF, tune: t.tune, bed: t.bed }), build(t, "again"),
    step("second drop", 8, 1, drops(t, { call: t.call2, reply: t.reply2 })), step("all of it", 8, 1, { tune: t.tune, bed: t.bed }), step("last word", 2, 0.9, { tune: OFF, bed: OFF, reply: OFF, hats: OFF, gap: () => 4 }),
  ],
  // The long one is the first drop: nothing else for its whole breath. The talkers come after.
  (t) => [
    step("the tune", 8, 0.4, { way: t.way, tune: t.tune, bed: t.bed }), build(t),
    step("one note", long(t), 1, drops(t, { call: OFF, reply: OFF, low: OFF, long: t.long, hats: OFF, air: () => hits({ boom: "x" }, 64) })),
    step("two mouths", 8, 1, { long: OFF, low: ON, call: t.call, reply: t.reply, hats: t.hats, gap: () => 1 / 2 }),
    step("quiet", 8, 0.4, { kick: OFF, snare: OFF, hats: OFF, low: OFF, call: OFF, reply: OFF, tune: t.tune, bed: t.bed, air: () => hits({ fall: "x" }, 32), gap: GONE }), build(t, "up"),
    step("second drop", 8, 1, drops(t, { call: t.call2, reply: t.reply2 })), step("with the tune", 8, 1, { tune: t.tune, bed: t.bed }), step("gone", 4, 0.35, { kick: OFF, snare: OFF, hats: OFF, call: OFF, reply: OFF, tune: OFF, air: GONE }),
  ],
];

/** Only what is there can be commented out: what a step puts out of play that has not come yet is left out of it. */
function known(steps) {
  const there = new Set();
  return steps.map((s) => {
    const edits = Object.fromEntries(Object.entries(s.edits).filter(([who, what]) => (what !== OFF && what !== ON && what !== GONE) || there.has(who)));
    for (const [who, what] of Object.entries(edits)) if (what === GONE) there.delete(who); else there.add(who);
    return { ...s, edits };
  });
}

export function track(rand) {
  const n = Number(/(\d+)$/.exec(rand.seed)?.[1] ?? 1) - 1, t = { ...TRACKS[n % TRACKS.length] }, again = Math.floor(n / TRACKS.length), [kind, into] = t.third;
  t.bed = again % 2 ? ({ way }) => way.struck("--x---x-------x-").short(0.5) : ({ way }) => way.loud(0.9);
  const about = {
    title: t.title, kind: "dubstep", bpm: t.bpm + (again ? rand.int(-3, 3) : 0), key: t.keys[again % 2],
    players: {
      kick: drums(t.kit, { level: -2, press: 0.4 }), snare: drums(t.kit, { level: -1.5, press: 0.4, room: -12 }), hats: drums("tight", { level: -10, room: -22, pan: 0.1 }),
      low: sub808({ level: -8, drive: 1.2, ring: 8, grit: 0.35, duck: { by: "kick", under: 120, much: 0.6 } }), call: t.one(), reply: t.two(), long: wobble(kind, { into, level: -4, sub: 0.8, duck: 0.6, room: -30 }),
      tune: t.lead(), bed: t.pad(), shout: shout(t.word, { level: -6, room: -10, echo: -10 }), air: sweeps({ level: -6 }),
    },
    desk: { room: room({ seconds: t.room[0], size: t.room[1], dark: t.room[2], over: 200 }), echo: echo({ beats: 3 / 4, again: 0.42, into: "room" }) },
    master: { loud: 1, top: -1 },
  };
  return set(about, known(PLANS[(t.plan + again) % PLANS.length](t)), ORDER);
}
export default (rand) => play(track(rand));
