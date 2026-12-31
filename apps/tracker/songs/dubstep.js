// Eight tunes at a hundred and forty. A sub that never leaves, a snare on three with room about it, and mouths that wait for each other to finish.
import { accordion, bell, choir, drums, epiano, haze, lead, organ, piano, pluck, scream, shout, stab, strings, sub808, supersaw, sweeps, vibraphone, voice, wobble } from "../../../players/index.js";
import { echo, room } from "../../../music/index.js";
import { songs } from "../tracker.js";

const place = (seconds, size, dark, beats = 3 / 4) => () => ({ room: room({ seconds, size, dark, over: 220 }), wall: room({ seconds: 1.1, size: 0.8, dark: 0.15, over: 160 }), echo: echo({ beats, again: 0.42, dark: 0.55, into: { room: -12 } }) });
/** A mouth: no sub of its own, for there is one already, and no room. */
const mouth = (kind, level, more = {}) => wobble(kind, { level, sub: 0, duck: 0.4, room: -60, echo: -60, ...more });
const crew = ({ kit = "tight-heavy", word = "go", low = {}, ...more }) => () => ({
  drums: drums(kit, { level: -2, press: 0.35, room: -60, echo: -60 }), hands: drums(kit, { level: -1, press: 0.35, room: -22, wall: -9, echo: -60 }), tops: drums("tight", { level: -5, room: -24, echo: -60 }),
  low: sub808({ level: -7, drive: 1.3, ring: 8, grit: 0.35, room: -60, echo: -60, duck: { by: "kick", under: 140, much: 0.7 }, ...low }), yo: shout(word, { level: -6, room: -10, echo: -8 }), air: sweeps({ level: -6, room: -12 }), ...more,
});
const COLUMNS = { snare: { by: "hands" }, hat: { by: "tops" }, low: { vel: 0.95 }, call: { vel: 0.95 }, reply: { vel: 0.95 }, third: { vel: 0.95 }, tune: { means: "sings" }, bed: { vel: 0.7 }, yo: {}, air: {} };
const master = { loud: 2, top: 0 };
const HALF = "--------X-------", HATS = "x-x-x-xxx-x-x-x-";
/** Four bars towards it: the snare doubles, everything thins, and then half a bar of nothing. */
const towards = (more = {}) => ({ move: { hands: { level: [-13, -7] }, air: { level: [-16, -11] }, ...more } });
const RISE = { snare: "x-------x------- x---x---x---x--- x-x-x-x-x-x-x-x- xxxxxxxx--------", air: "rise:56 -:8" };
const HIT = "boom:16 -:48";

// ---- 1. F minor: one mouth holds one breath for twenty bars ----
const wellTune = "c5:8 ab4:4 g4 f4:16 | db5:8 c5:4 ab4 g4:16", wellBed = "f3+ab3+c4:32 db3+f3+ab3:16 c3+e3+g3";
const well = {
  name: "Twenty Bars Down", key: "f minor", bpm: 140, columns: COLUMNS, master, desk: place(2.6, 1.6, 0.4),
  players: crew({ word: "down", call: mouth("growl", -3, { into: ["yoi", "tear"], sub: 0 }), reply: mouth("bark", -4), tune: bell("dark", { level: 0, octave: 4, echo: -12, room: -10 }), bed: haze("dark", { level: -9, octave: 3, attack: 0.08, cut: 200, room: -9 }) }),
  patterns: [
    { name: "the rim of it", heat: 0.38, tune: wellTune, bed: wellBed, sweep: { bed: [0.35, 0.6] } },
    { name: "a stone falls", heat: 0.5, tune: wellTune, bed: wellBed, hat: "x---x---x---x---", kick: "x-------------x-" },
    { name: "leaning over", heat: 0.45, ...RISE, ...towards({ tune: { level: [-3, -7] } }), tune: "[c5:4 ab4 g4 f4]*3 c5:2 ab4 c5 f5 -:8", bed: "f3+ab3+c4:32 e3+g3+c4:24 -:8", yo: "-:56 f3:8", sweep: { bed: [0.7, 0.2], tune: [1, 0.35] } },
    { name: "one breath", heat: 1, bars: 4, air: HIT, kick: "X---------X----- X-----X--------- X---------X---x- X-----------X-x-", snare: HALF, hat: HATS, low: "f1:320", call: "f1:320{rate:2,1,3,1/2,4,1,1/4,6,2,3,1/2,8,1,4;open:-.2,.5,-.4,.8,0,1,-.6,.9,.2,1,-.3,1;grit:0,.6,-.4,.9,.2,1,-.2,.8,1;into:0,.3,1,.2,0,1.6,.4,2,1,.1,2;glide:0,0,1,0,-2,0,0,3,0,0,-5,0,0}" },
    { name: "still the same breath", heat: 1, kick: "X---------X----- X-----X--------- X---------X---x- X--X------X-x-x-", snare: "[--------X-------]*3 --------X--x-xx-", hat: "x-x-x-xxx-x-3-x-" },
    { name: "and still", heat: 1, kick: "X-----X---X----- X-----X--------- X-----X---X---x- X--X--X---X-X---", snare: "[--------X-------]*3 --------X---xxxx", hat: "x-xxx-xxx-x-x-2-", tune: wellTune },
    { name: "the bottom", heat: 0.3, tune: "f5:12 eb5:4 c5:16 | db5:12 c5:4 ab4:8 g4", bed: "f3+ab3+c4:32 db3+f3+bb3:16 c3+e3+bb3" },
    { name: "it can talk", heat: 1, air: HIT, kick: "X---------X----- X-----X-------x- X---------X----- X-----X---X-x---", snare: HALF, hat: HATS, low: "f1:16 f1:12 ab1:4 db1:16 c1:8 e1", call: "f1:6*2 -:2 f1:1*4 -:1 f1:4*3 -:2 | -:16 | f1:6*2 -:2 ab1:1*4 -:1 ab1:4*3 -:2 | -:16", reply: "-:16 | f1:3@bite f1@bite ab1:2@bite -:2 f1:6*3 | -:16 | c1:3@bite c1@bite e1:2@bite -:2 g1:6*4>c1" },
    { name: "it can shout", heat: 1, kick: "X-----X---X----- X-----X---X---x- X-----X---X----- X--X--X---X-xxxx", snare: "--------X------- --------X------- --------X------- --------X---X-XX", hat: "x-x-2-xxx-x-3-x-", low: "f1:16 f1:12 ab1:4 db1:16 c1:8 e1", call: "f1:4*4 f1:3*1 -:2 f1:7*6{grit:.2,1} | f1:7{rate:1,8;open:-.5,1} -:9 | db1:4*4 db1:3*1 -:2 db1:7*6{grit:.2,1} | -:16", reply: "-:16 | -:10 ab1:2@bite f1:4*3 | -:16 | c1:4*3 e1:3*3 -:2 g1:7*6{open:-.4,1;grit:0,1}", tune: wellTune, yo: "f3:6 -:58" },
    { name: "up the rope", heat: 0.4, tune: wellTune, bed: wellBed, sweep: { bed: [0.7, 0.2], tune: [0.8, 0.3] } },
  ],
  order: [0, 0, 1, 1, 2, 3, 4, 4, 5, 5, 6, 6, 1, 2, 7, 8, 7, 8, 6, 2, 7, 8, 8, 8, 9],
};

// ---- 2. E minor: one asks, one denies ----
const askTune = "e5:2 b4 g4 b4 e5:4 fs5 g5:8 fs5:4 e5 | c5:2 g4 e4 g4 c5:4 e5 d5:8 b4", askBed = "e3+g3+b3:32 c3+e3+g3:16 d3+fs3+a3";
const ask = {
  name: "Interrogation Room", key: "e minor", bpm: 140, columns: COLUMNS, master, desk: place(1.3, 0.9, 0.3, 1 / 2),
  players: crew({ word: "talk", call: mouth("talk", -1), reply: mouth("bark", -1, { goes: "bite" }), third: mouth("deep", -1), tune: piano({ level: -1, octave: 5, room: -13, echo: -16 }), bed: strings("cello", { players: 5, level: -10, octave: 3, cut: 190, room: -10 }) }),
  patterns: [
    { name: "a chair", heat: 0.36, tune: askTune },
    { name: "a lamp", heat: 0.42, move: { bed: { level: -14 }, drums: { level: -8 } }, tune: askTune, bed: askBed, hat: "x---x---x---x-x-", kick: "x---------x-----" },
    { name: "where were you", heat: 0.45, ...RISE, ...towards({ tune: { level: -5 }, bed: { level: -14 } }), tune: "[e5:2 b4 g4 b4]*3 [e5:2 g5]*6 e5:1 g5 e5 g5 e5 g5 e5 g5 -:8", bed: "e3+g3+b3:32 b2+ds3+fs3:24 -:8", yo: "-:58 e3:6", sweep: { tune: [1, 0.4], bed: [0.6, 0.25] } },
    { name: "he asks", heat: 1, air: HIT, kick: "X-----X---X----- X---------X---x- X-----X---X----- X-----X-------x-", snare: HALF, hat: HATS, low: "e1:14 -:2 e1:10 g1:6 e1:14 -:2 c1:8 d1", call: "e1:3*2 e1*4 -:2 e1:6*3>g1 -:2 | -:16 | e1:3*2 e1*4 -:2 g1:6*3>e1 -:2 | -:16", reply: "-:16 | e1:2 e1 -:1 e1:2 -:3 e1:2 g1:4 | -:16 | c1:2 c1 -:1 c1:2 -:3 d1:2 d1:2 e1:2" },
    { name: "and asks again", heat: 1, kick: "X-----X---X----- X---------X---x- X-----X---X----- X--X--X---X-x-x-", snare: "[--------X-------]*3 --------X--x--xx", hat: "x-x-x-xxx-3-x-x-", low: "e1:14 -:2 e1:10 g1:6 e1:14 -:2 c1:8 d1", call: "e1:2*4 e1:4*1 -:2 e1:2*4 e1:6*6{open:0,1} | -:16 | e1:2*4 e1:4*1 -:2 b1:2*4 b1:6*6>e1 | -:12 e1:4*8", reply: "-:16 | e1:1 e1 e1:2 -:2 g1:2 -:2 e1:1 e1 e1:2 g1 | -:16 | c1:1 c1 c1:2 -:2 d1:2 -:2 d1:1 d1 -:4" },
    { name: "the tape turns", heat: 0.32, bed: askBed, tune: "e5:8 d5 b4:16 | c5:8 b4 fs4:16" },
    { name: "three of them", heat: 1, air: HIT, kick: "X--X--X---X----- X---------X--X-- X--X--X---X----- X-----X---X-x-x-", snare: HALF, hat: "x-xxx-xxx-2-x-x-", low: "e1:16 g1 c1 b1:8 ds1", call: "e1:3*3 e1*3 e1:2*4 -:2 e1:6*2 | -:16 | c1:3*3 c1*3 c1:2*4 -:2 c1:6*2 | -:16", reply: "-:16 | g1:2 g1 -:2 g1:2 -:2 g1:2 g1 g1 | -:16 | b1:2 b1 -:2 b1:1 b1 -:2 ds1:2 ds1 ds1", third: "-:28 b1:4{rate:1,6;open:-1,1} -:24 fs1:8{rate:8,1;open:1,-1}", tune: askTune },
    { name: "he signs", heat: 1, kick: "X--X--X---X----- X-----X---X--X-- X--X--X---X----- X--X--X---XxXxXx", snare: "--------X------- --------X------- --------X------- --------X-X-XXXX", hat: "x-xxx-xxx-2-3-x-", low: "e1:16 g1 c1 b1:8 ds1", call: "e1:8{rate:1,6;open:-.3,1;grit:0,1} -:2 e1:6*4 | -:16 | c1:8{rate:6,1;open:1,-.3;grit:1,0} -:2 c1:6*4 | -:16", reply: "-:16 | g1:1 g1 g1 g1 -:2 g1:2 -:2 b1:3 b1 | -:16 | b1:1 b1 b1 b1 -:2 b1:2 -:2 ds1:3 fs1", third: "e2:8*1 -:24 c2:8*1 -:24", tune: askTune, yo: "e3:6 -:58" },
    { name: "he is let go", heat: 0.4, tune: "e5:2 b4 g4 b4 e5:4 fs5 g5:8 fs5:4 e5 | c5:2 g4 e4 g4 b4:8 e4:16", bed: "e3+g3+b3:32 c3+e3+g3:16 e3+g3+b3" },
  ],
  order: [0, 1, 1, 2, 3, 4, 3, 4, 3, 4, 5, 5, 1, 2, 6, 7, 6, 7, 6, 7, 7, 8],
};

// ---- 3. G minor, the old school: more room than notes ----
const wetBed = "-:4 g3+bb3+d4:2 -:10 -:4 g3+bb3+d4:2 -:6 g3+bb3+d4:1 -:3 | -:4 eb3+g3+bb3:2 -:10 -:4 f3+a3+c4:2 -:6 f3+a3+c4:1 -:3", wetTune = "d5:6 c5:2 bb4:8 g4:16 | bb4:6 c5:2 d5:8 c5:16";
const wet = {
  name: "Wet Concrete", key: "g minor", bpm: 140, swing: 0.56, columns: { ...COLUMNS, bed: { vel: 0.8 } }, master: { loud: 2, top: -0.5 }, desk: place(3.4, 1.8, 0.55, 3 / 4),
  players: crew({ kit: "dub", word: "easy", low: { level: -4, drive: 1.6, grit: 0.5 }, call: mouth("deep", 0, { room: -22 }), reply: mouth("water", -2, { room: -18, echo: -14 }), tune: accordion({ level: -4, octave: 5, echo: -8, room: -9 }), bed: stab("organ", { level: -5, octave: 3, echo: -8, room: -10 }) }),
  patterns: [
    { name: "under the bridge", heat: 0.4, bed: wetBed, hat: "--x---x---x---x-" },
    { name: "somebody has a melodica", heat: 0.5, bed: wetBed, tune: wetTune, hat: "--x---x---x-x-x-", kick: "x---------------" },
    { name: "lights off", heat: 0.42, ...towards(), bed: "g3+bb3+d4:2 -:14 g3+bb3+d4:2 -:14 [g3+bb3+d4:2 -:6]*2 g3+bb3+d4:2 -:14", tune: "d5:32 g5:16 -:16", air: "rise:52 -:12", yo: "-:56 g3:8", snare: "--------------------------------x-------x-------x---x---x-------", sweep: { bed: [0.8, 0.3] } },
    { name: "weight", heat: 0.98, air: HIT, kick: "X---------x----- X-----------x--- X---------x----- X--x--------x---", snare: HALF, hat: "x-x-x-x-x-xxx-x-", low: "g1:12 -:4 g1:6 -:4 bb1:6 eb1:12 -:4 f1:6 -:2 f1:4 d1", call: "g1:10*1 -:6 g1:4*2 -:12 | eb1:10*1 -:6 f1:3*3 f1*3 f1:2*2 -:8" },
    { name: "weight, and a skank", heat: 1, kick: "X---------x----- X-----------x--- X---------x----- X--x------x-x---", snare: "[--------X-------]*3 --------X-----o-", hat: "x-x-x-x-x-xxx-3-", low: "g1:12 -:4 g1:6 -:4 bb1:6 eb1:12 -:4 f1:6 -:2 f1:4 d1", call: "g1:10*1 -:6 -:16 | eb1:10*1 -:6 -:16", reply: "-:16 g1:4*3 bb1:4*3 -:2 g1:6*2>d1 | -:16 f1:4*3 a1:4*3 -:2 c2:6*4>f1", bed: wetBed },
    { name: "puddles", heat: 0.34, tune: "g5:12 f5:4 d5:16 | eb5:12 d5:4 c5:8 a4", bed: "g3+bb3+d4:2 -:14 g3+bb3+d4:2 -:14 eb3+g3+bb3:2 -:14 f3+a3+c4:2 -:14" },
    { name: "a train goes over", heat: 1, air: HIT, kick: "X-----x---x----- X-----------x--- X-----x---x----- X--x------x-x---", snare: "[--------X-------]*3 --------X--o--x-", hat: "x-xxx-x-x-xxx-x-", low: "g1:64~ eb1:32~ f1", call: "g1:128{rate:1/2,1,1/4,2,1,3,1/2,4,1,1/8,2;open:-.5,.3,-.2,.6,-.6,.8,0,.9,-.4;grit:-.5,0,.4,-.3,.7,1,0;glide:0,0,-4,0,0,3,0,-2,-2,0}" },
    { name: "it is still going over", heat: 1, kick: "X-----x---x----- X-----------x--- X-----x---x----- X--x--x---x-x-x-", snare: "[--------X-------]*3 --------X--x-xx-", hat: "x-xxx-x-x-xxx-3-", bed: wetBed, tune: wetTune },
    { name: "drips", heat: 0.38, bed: wetBed, hat: "--x-------x-----", tune: "d5:32 g4:32" },
  ],
  order: [0, 1, 1, 2, 3, 4, 3, 4, 4, 5, 5, 2, 6, 7, 3, 4, 6, 7, 4, 8, 0],
};

// ---- 4. D sharp minor: a foundry, in threes ----
const forge = {
  name: "Foundry, Third Shift", key: "eb minor", bpm: 146, columns: COLUMNS, master: { loud: 2.5, top: -1 }, desk: place(1, 0.7, 0.2, 1 / 3),
  players: crew({ kit: "steel", word: "burn", call: mouth("grind", -5), reply: mouth("metal", -7, { goes: "bite" }), third: mouth("tear", -7), tune: stab("brass", { level: -4, octave: 4, room: -10 }), bed: choir({ singers: 2, level: -9, octave: 3, cut: 200, room: -7 }) }),
  patterns: [
    { name: "it is lit", heat: 0.4, bed: "eb3+gb3+bb3:32 b2+eb3+gb3:16 bb2+d3+f3", tune: "eb4:3 -:3 eb4:2 gb4:8 f4:6 d4:2 bb3:8 | eb4:3 -:3 eb4:2 bb4:8 ab4:6 gb4:2 f4:8" },
    { name: "they come in", heat: 0.52, bed: "eb3+gb3+bb3:32 b2+eb3+gb3:16 bb2+d3+f3", tune: "eb4:3 -:3 eb4:2 gb4:8 f4:6 d4:2 bb3:8 | eb4:3 -:3 eb4:2 bb4:8 ab4:6 gb4:2 f4:8", hat: "x--x--x-x--x--x-", kick: "x-----x---------" },
    { name: "the crane", heat: 0.46, ...RISE, ...towards({ tune: { level: [-9, -6] }, bed: { level: -12 } }), bed: "eb3+gb3+bb3:16 e3+g3+b3 f3+ab3+c4 gb3+a3+db4:8 -", tune: "[eb4:2]*8 [f4]*8 [gb4]*8 [a4:1]*8 -:8", yo: "-:58 eb3:6", sweep: { tune: [0.4, 1] } },
    { name: "hammer", heat: 1, air: HIT, kick: "X-----X---X----- X-----X--------- X-----X---X----- X--X--X---X-----", snare: HALF, hat: "x--x--x-x--x--x-", low: "eb1:32 b1:16 bb1:8 d1", call: "eb1:3*3 eb1*3 eb1:2*6 -:2 eb1:6*3 | -:16 | b1:3*3 b1*3 b1:2*6 -:2 b1:6*3 | -:16", reply: "-:16 | eb1:2 -:1 eb1:2 -:1 gb1:2 -:2 eb1:2 gb1 bb1 | -:16 | bb1:2 -:1 bb1:2 -:1 d1:2 -:2 f1:2 d1 bb1" },
    { name: "hammer and tongs", heat: 1, kick: "X-----X---X----- X-----X-------x- X-----X---X----- X--X--X---X-xxxx", snare: "[--------X-------]*3 --------X--X--XX", hat: "x-3x--x-x-3x--x-", low: "eb1:32 b1:16 bb1:8 d1", call: "eb1:3*3 eb1*6 eb1:2*3 -:2 eb1:6*6{grit:0,1} | -:16 | b1:3*3 b1*6 b1:2*3 -:2 b1:6*6{grit:0,1} | -:16", reply: "-:16 | eb1:1 eb1 -:2 eb1:2 gb1 -:2 bb1:2 gb1 eb1 | -:16 | -:16", third: "-:48 bb1:8{rate:3,12;open:-.4,1} -:2 bb1:6*3>eb1", tune: "eb4+bb4:2 -:30 b3+gb4:2 -:14 bb3+f4:2 -:14" },
    { name: "slag", heat: 0.32, bed: "eb3+gb3+bb3:16 eb3+ab3+b3 db3+f3+ab3 bb2+d3+f3", tune: "bb4:12 -:4 ab4:12 -:4 f4:12 -:4 d4:12 -:4", sweep: { tune: [0.4, 0.5] } },
    { name: "the whole floor", heat: 1, air: HIT, kick: "X--X--X---X--X-- X-----X---X----- X--X--X---X--X-- X--X--X---X-X-X-", snare: "--------X------- --------X-----X- --------X------- --------X---X-XX", hat: "x-3x--x-x-3x--x-", low: "eb1:16 e1 b1 bb1", call: "eb1:4*3 eb1:2*12 -:2 eb1:8{rate:6,3,1.5;open:1,-.2} | -:16 | b1:4*3 b1:2*12 -:2 b1:8{rate:6,3,1.5;open:1,-.2} | -:16", reply: "-:16 | e1:2 e1 -:4 -:2 e1:2 g1 b1 | -:16 | bb1:2 bb1 -:4 -:2 d1:2 f1 ab1", third: "-:20 e1:4*6 -:8 -:20 bb1:4*6 -:8", tune: "eb4+gb4+bb4:2 -:14 e4+g4+b4:2 -:14 eb4+gb4+b4:2 -:14 d4+f4+bb4:2 -:14", yo: "eb3:6 -:58" },
    { name: "one long pour", heat: 1, bars: 8, kick: "X-----X---X----- X-----X--------- X-----X---X----- X--X--X---X-x-x-", snare: HALF, hat: "x-3x--x-x-3x--x-", low: "eb1:128", third: "eb1:128{rate:3,6,1.5,12,3,1,6,.5,9;open:.2,1,-.5,.8,0,1,-.8,1;grit:0,1,.2,.8,1;glide:0,1,0,0,-3,0,5,0}" },
    { name: "the whistle", heat: 0.42, bed: "eb3+gb3+bb3:64", tune: "eb4:3 -:3 eb4:2 gb4:8 f4:6 d4:2 eb4:32 -:8" },
  ],
  order: [0, 1, 1, 2, 3, 4, 3, 4, 3, 4, 5, 5, 2, 6, 6, 7, 5, 2, 6, 6, 4, 6, 8],
};

// ---- 5. F sharp minor: riddim. Two notes, two dogs ----
const dogsLow = "fs1:14 -:2 fs1:14 -:2 fs1:14 -:2 e1:8 g1";
const dogs = {
  name: "Two Dogs and a Fence", key: "f# phrygian", bpm: 142, columns: COLUMNS, master: { loud: 2, top: 0 }, desk: place(0.8, 0.6, 0.35, 1 / 2),
  players: crew({ kit: "heavy", word: "oi", call: mouth("bark", -0.5), reply: mouth("yoi", -1.5), third: mouth("hollow", -3), tune: pluck({ level: 0, octave: 4, bright: 0.8, echo: -14, room: -12 }), bed: haze("glass", { level: -10, octave: 3, cut: 200, room: -9 }) }),
  patterns: [
    { name: "a fence", heat: 0.38, move: { tune: { level: -5 } }, tune: "fs4:3 g4 fs4:2 cs5:3 b4 fs4:2 | fs4:3 g4 fs4:2 d5:3 cs5 b4:2" },
    { name: "a gate", heat: 0.42, move: { tune: { level: -5 }, hands: { level: -9 } }, tune: "fs4:3 g4 fs4:2 cs5:3 b4 fs4:2 | fs4:3 g4 fs4:2 d5:3 cs5 b4:2", bed: "fs3+a3+cs4:32 g3+b3+d4:16 fs3+a3+cs4", hat: "x-x-x-x-x-x-x-x-", snare: "--------x-------" },
    { name: "the gate opens", heat: 0.45, ...RISE, ...towards({ tune: { level: -6 } }), tune: "[fs4:3 g4 fs4:2]*4 [fs4:2 g4]*4 [fs4:1 g4]*4 -:8", yo: "-:48 fs3:4 -:4 fs3:4 -:4", sweep: { tune: [1, 0.4] } },
    { name: "the first dog", heat: 1, air: HIT, kick: "X-----X---X----- X-----X---X-----", snare: HALF, hat: "x-x-x-x-x-x-x-xx", low: dogsLow, call: "[fs1:2*3 -:1 fs1:2*3 -:1 fs1:2*3 -:3 fs1:2*3 -:1 fs1:2*3]*3 e1:2*3 -:1 e1:2*3 -:1 e1:2*3 -:3 g1:2*3 -:1 g1:2*3" },
    { name: "the second dog", heat: 1, kick: "X-----X---X----- X-----X---X---x- X-----X---X----- X--X--X---X-x---", snare: "[--------X-------]*3 --------X---x-x-", hat: "x-x-x-x-x-x-3-xx", low: dogsLow, call: "fs1:2*3 -:1 fs1:2*3 -:1 fs1:2*3 -:8 | -:16 | fs1:2*3 -:1 fs1:2*3 -:1 fs1:2*3 -:8 | -:16", reply: "-:10 fs1:6*3{open:0,1} | fs1:4*3 -:4 -:2 fs1:6*3{open:1,-.5} | -:10 fs1:6*6 | e1:4*3 -:4 -:2 g1:6*3>fs1" },
    { name: "both", heat: 1, air: HIT, kick: "X--X--X---X----- X--X--X---X---x-", snare: "--------X------- --------X------- --------X------- --------X--X--X-", hat: "x-x-x-x-x-3-x-xx", low: "fs1:16 g1 fs1 cs1", call: "[fs1:1*3 fs1 -:2]*2 -:2 fs1:2*3 -:1 fs1:3*3 | [g1:1*3 g1 -:2]*2 -:2 g1:2*3 -:1 g1:3*3 | [fs1:1*3 fs1 -:2]*2 -:2 fs1:2*3 -:1 fs1:3*3 | -:16", reply: "-:48 cs1:4*3 cs1:3*6 -:3 g1:6*3>fs1", third: "fs1:32*1 fs1:28*1 -:4", tune: "fs4:3 g4 fs4:2 cs5:3 b4 fs4:2 | fs4:3 g4 fs4:2 d5:3 cs5 b4:2" },
    { name: "asleep", heat: 0.32, bed: "fs3+a3+cs4:32 g3+b3+d4:16 e3+g3+b3", tune: "cs5:8 b4 a4 g4 | fs4:16 e4", sweep: { bed: [0.4, 0.7] } },
    { name: "the fence is gone", heat: 1, kick: "X-X---X---X----- X-X---X---X--X--", snare: "--------X------- --------X------- --------X------- --------X-XXXXXX", hat: "x-2-x-2-x-3-x-xx", low: "fs1:16 g1 a1 g1:8 cs1", call: "fs1:2*4 fs1*2 -:4 -:2 fs1:6*4 | g1:2*4 g1*2 -:4 -:2 g1:6*4 | a1:2*4 a1*2 -:4 -:2 a1:6*4 | -:16", reply: "-:4 fs1:3*6 -:9 | -:4 g1:3*6 -:9 | -:4 a1:3*6 -:9 | g1:6*3 -:4 cs1:6*6{open:-.5,1}", yo: "fs3:3 -:5 -:56" },
  ],
  order: [0, 1, 1, 2, 3, 3, 4, 3, 4, 4, 6, 6, 1, 2, 5, 7, 5, 7, 3, 4, 5, 7, 7, 0],
};

// ---- 6. A minor, but it wants to be C: the one with tears ----
const mothTune = "a5:6 g5:2 e5:8 | -:4 e5 d5 c5 | c6:6 b5:2 a5:8 | -:4 g5 a5 b5", mothBed = "f3+a3+c4+e4:16 c3+g3+c4+e4 a3+c4+e4+g4 g3+b3+d4";
const moths = {
  name: "Kingdom of Moths", key: "a minor", bpm: 140, columns: COLUMNS, master, desk: place(3, 1.7, 0.3, 3 / 4),
  players: crew({ word: "now", call: mouth("colour", -2.5), reply: mouth("yoi", -2.5), tune: supersaw({ level: -2, octave: 5, open: 6500, detune: 0.4, room: -9, echo: -13 }), wings: vibraphone({ level: -5, octave: 5, echo: -10, room: -9 }), bed: supersaw({ level: -9, octave: 4, open: 3800, detune: 0.5, attack: 0.02, cut: 220, room: -10, duck: 0.5 }) }),
  patterns: [
    { name: "one lamp", heat: 0.36, wings: "[a4:2 e5 c5 e5]*2 [g4 e5 c5 e5]*2 [a4 e5 c5 g5]*2 [b4 d5 g4 d5]*2", bed: mothBed, sweep: { bed: [0.2, 0.4] } },
    { name: "they come", heat: 0.42, move: { tune: { level: -6 }, bed: { level: -13 } }, wings: "[a4:2 e5 c5 e5]*2 [g4 e5 c5 e5]*2 [a4 e5 c5 g5]*2 [b4 d5 g4 d5]*2", tune: mothTune, bed: mothBed, sweep: { tune: [0.45, 0.6], bed: [0.4, 0.5] }, hat: "x---x---x---x-x-" },
    { name: "closer", heat: 0.46, ...RISE, ...towards({ tune: { level: [-10, -6] }, bed: { level: -14 } }), tune: "e5:4 e5 e5 e5 g5 g5 g5 g5 a5:2 a5 a5 a5 a5 a5 a5 a5 b5:1 b5 b5 b5 b5 b5 b5 b5 -:8", bed: "f3+a3+c4+e4:16 g3+b3+d4 a3+c4+e4 b3+d4+g4:8 -", yo: "-:58 a3:6", sweep: { tune: [0.3, 0.9], bed: [0.3, 0.8] } },
    { name: "into the light", heat: 1, air: HIT, kick: "X---------X----- X-----X---X----- X---------X----- X-----X---X---x-", snare: HALF, hat: HATS, low: "f1:16 c1 a1 g1", tune: mothTune, bed: mothBed, call: "-:10 f1:6*3 | -:10 c1:6*4 | -:10 a1:6*3 | -:10 g1:6*6" },
    { name: "wings and teeth", heat: 1, kick: "X-----X---X----- X-----X---X---x- X-----X---X----- X--X--X---X-x-x-", snare: "[--------X-------]*3 --------X--x-xxx", hat: "x-x-x-xxx-3-x-x-", low: "f1:16 c1 a1 g1", bed: "f3+a3+c4+e4:6 -:10 c3+g3+c4+e4:6 -:10 a3+c4+e4+g4:6 -:10 g3+b3+d4:6 -:10", call: "f1:4*2 f1:2*4 -:4 f1:6*3 | -:16 | a1:4*2 a1:2*4 -:4 a1:6*3 | -:16", reply: "-:16 | c1:3*3 c1*6 c1:2*2 -:2 c1:6*4{open:0,1} | -:16 | g1:3*3 g1*6 g1:2*2 -:2 g1:6*8>a1", tune: "a5:6 -:26 c6:6 -:26" },
    { name: "dust", heat: 0.32, wings: "e6:8 c6 g5:16 a5:8 e5 d5:16", bed: "f3+a3+c4+e4:32 a3+c4+e4+g4:16 g3+b3+d4", sweep: { bed: [0.25, 0.4] } },
    { name: "the last lamp", heat: 1, air: HIT, kick: "X-----X---X----- X-----X---X---x- X-----X---X----- X--X--X---X-x-x-", snare: "--------X------- --------X------- --------X------- --------X-xXxXXX", hat: "x-xxx-xxx-3-x-2-", low: "f1:16 c1 a1 g1:8 b1", tune: "a4+a5:6 g4+g5:2 e4+e5:8 | -:4 e4+e5 d4+d5 c4+c5 | c5+c6:6 b4+b5:2 a4+a5:8 | -:4 g4+g5 a4+a5 b4+b5:2 d5+d6", bed: mothBed, call: "f1:6*2 -:4 f1:6*6 | c1:6*3 -:4 c1:6*4 | a1:6*2 -:4 a1:6*6 | g1:6*4 -:4 b1:6*8", wings: "[a5:1 e5 c5 e5]*4 [g5 e5 c5 e5]*4 [a5 e5 c5 e5]*4 [b5 d5 g5 d5]*4" },
    { name: "morning", heat: 0.36, wings: "[a4:2 e5 c5 e5]*2 [g4 e5 c5 e5]*2 [f4 c5 a4 c5]*2 c5:16", tune: "a5:6 g5:2 e5:8 | -:4 e5 d5 c5 | c5:32", bed: "f3+a3+c4+e4:16 c3+g3+c4+e4 f3+a3+c4 c3+g3+c4+e4", sweep: { tune: [0.5, 0.25], bed: [0.4, 0.2] } },
  ],
  order: [0, 1, 1, 2, 3, 4, 3, 4, 3, 4, 5, 5, 1, 2, 6, 4, 6, 4, 5, 2, 6, 4, 6, 6, 7],
};

// ---- 7. B minor: a station between stations ----
const radioTune = "fs5:3 g5 fs5:2 d5:8 | e5:3 fs5 e5:2 b4:8 | fs5:3 g5 fs5:2 a5:8 | g5:3 fs5 d5:2 cs5:8";
const radio = {
  name: "Between Two Stations", key: "b minor", bpm: 138, columns: COLUMNS, master, desk: place(2, 1.1, 0.5, 5 / 8),
  players: crew({ kit: "dusty", word: "hello", low: { level: -5, drive: 1.8 }, call: mouth("radio", -4), reply: mouth("hollow", -3), third: mouth("growl", -3), tune: voice("oo", { level: -2, octave: 5, echo: -10, room: -8 }), bed: organ("reed", { level: -11, octave: 3, room: -8, cut: 200 }) }),
  patterns: [
    { name: "snow on the dial", heat: 0.36, tune: radioTune, sweep: { tune: [0.5, 0.7] } },
    { name: "a choir, or a kettle", heat: 0.5, tune: radioTune, bed: "b2+d3+fs3:16 g2+b2+e3 d3+fs3+a3 e3+g3+cs4", hat: "x-x---x-x-x---xx", kick: "x-----x---------" },
    { name: "turn it", heat: 0.45, ...RISE, ...towards({ tune: { level: -5 } }), tune: "fs5:16 g5 a5 as5:8 -", bed: "b2+d3+fs3:16 c3+e3+g3 d3+fs3+a3 cs3+e3+as3:8 -", yo: "-:54 b3:10", sweep: { tune: [0.4, 1], bed: [0.6, 0.3] } },
    { name: "somebody is there", heat: 1, air: HIT, kick: "X-----X--------- X---------X--x-- X-----X--------- X---------X-x---", snare: HALF, hat: "x-xxx-x-x-xxx-x-", low: "b1:16 g1 d1:16 e1:8 fs1", call: "b1:4{rate:2,8} b1:2*8 -:4 b1:6*2@blink | -:16 | d1:4{rate:2,8} d1:2*8 -:4 d1:6*2@blink | -:16", reply: "-:16 | g1:6*1 -:4 g1:3*2 g1*4 | -:16 | e1:6*1 -:4 fs1:3*2 fs1*4" },
    { name: "he repeats himself", heat: 1, kick: "X-----X--------- X---------X--x-- X-----X--------- X--X------X-x-x-", snare: "[--------X-------]*3 --------X--x-x-x", hat: "x-xxx-x-3-xxx-2-", low: "b1:16 g1 d1:16 e1:8 fs1", call: "b1:1*8@blink -:1 b1:1*8@blink -:1 b1:2*4 -:4 b1:6*4 | -:10 g1:6*6@blink | d1:1*8@blink -:1 d1:1*8@blink -:1 d1:2*4 -:4 d1:6*4 | -:16", reply: "-:16 g1:8{rate:4,1;open:.8,-.4} -:8 | -:16 e1:4*2 e1*4 -:2 fs1:6{rate:2,8;open:0,1}", tune: radioTune },
    { name: "static", heat: 0.32, bed: "b2+d3+fs3:32 g2+b2+e3:16 fs2+as2+e3", tune: "b4:12 cs5:4 d5:16 | e5:12 d5:4 cs5:16" },
    { name: "the other station", heat: 1, bars: 8, air: HIT, kick: "X--X--X--------- X---------X--X-- X--X--X--------- X---------X-X-X-", snare: "--------X------- --------X-----X- --------X------- --------X---X-XX", hat: "x-xxx-x-3-xxx-x-", low: "b1:128", third: "b1:128{rate:1/2,2,1/4,4,1,3,1/2,6,1/8,8,1;open:-.3,.6,-.5,1,0,.8,-.7,1,.3;grit:0,.5,1,-.2,.8;glide:0,0,3,0,-5,0,-4,0,1,0}" },
    { name: "both at once", heat: 1, bars: 4, kick: "X--X--X---X----- X-----X---X--X-- X--X--X---X----- X--X--X---XxXxXx", snare: "[--------X-------]*3 --------X-X-XXXX", hat: "x-xxx-x-3-xxx-2-", low: "b1:16 g1 d1:16 e1:8 fs1", call: "b1:2*8 -:2 b1:3*4 -:1 -:2 b1:6*2 | -:16 | d1:2*8 -:2 d1:3*4 -:1 -:2 d1:6*2 | -:16", third: "-:16 g1:6*4 -:4 g1:6*6{grit:0,1} | -:16 e1:6*4 -:4 fs1:6*6{grit:0,1}", tune: radioTune },
    { name: "off the air", heat: 0.34, tune: "fs5:3 g5 fs5:2 d5:8 | b4:32 -:16", bed: "b2+d3+fs3:60 -:4" },
  ],
  order: [0, 1, 1, 2, 3, 4, 3, 4, 3, 4, 5, 5, 1, 2, 6, 7, 7, 3, 4, 7, 7, 8],
};

// ---- 8. E: something under the ice that has no hurry ----
const deepTune = "e4:24 g4:8 fs4:24 b3:8 | c4:24 e4:8 b3:32", deepBed = "e3+b3:32 e3+c4 | c3+g3 b2+fs3";
const leviathan = {
  name: "Leviathan, Asleep", key: "e minor", bpm: 140, columns: COLUMNS, master: { loud: 2, top: -0.5 }, desk: place(5, 2.6, 0.35, 1),
  players: crew({ kit: "tight-heavy", word: "wake", low: { level: -6 }, call: mouth("tear", -5, { into: ["water", "growl"] }), reply: mouth("horn", -4, { room: -14 }), tune: strings("cello", { players: 6, level: 1, octave: 4, room: -6 }), beast: scream("growl", { level: -7, octave: 2, room: -8, echo: -12 }), bed: choir({ singers: 2, level: -6, octave: 3, room: -4, cut: 180 }) }),
  patterns: [
    { name: "ice", heat: 0.34, bars: 8, tune: deepTune, bed: deepBed },
    { name: "it cracks", heat: 0.45, bars: 4, ...RISE, ...towards({ tune: { level: -3 }, beast: { level: -11 } }), bed: "e3+b3:32 f3+c4:24 -:8", tune: "e4:16 f4 g4:16 as4:8 -", beast: "-:52 e2:12" },
    { name: "an eye", heat: 1, bars: 8, air: "boom:16 -:112", kick: "X-----------X--- X-----X--------- X-----------X-x- X-----X---X-----", snare: HALF, hat: "x---x-x-x---x-xx", low: "e1:256", call: "e1:256{rate:1/2,1/4,1,1/8,2,1/2,4,1/4,1,6,1/2,3;open:-.6,.4,-.3,.7,-.8,.9,0,1,-.4,1;grit:-.4,.3,0,.8,-.2,1,.4;into:0,1,0,1.5,2,.5,0,2;glide:0,0,0,-2,0,0,3,0,-7,0,0,0,5,0}" },
    { name: "a mile of it", heat: 1, bars: 8, kick: "X-----------X--- X-----X--------- X-----------X-x- X-----X---X-x-x-", snare: "[--------X-------]*7 --------X--x-xxx", hat: "x-x-x-x-x-x-x-xx", tune: deepTune },
    { name: "it looks away", heat: 0.3, move: { tune: { level: -3 } }, bars: 8, bed: "e3+g3+b3:32 c3+e3+g3 a2+e3+c4 b2+fs3+b3", tune: "b4:24 a4:8 g4:32 | e4:24 fs4:8 ds4:32" },
    { name: "a tail", heat: 1, bars: 4, air: HIT, kick: "X-----X-----X--- X-----X---X----- X-----X-----X--- X--X--X---X-x---", snare: HALF, hat: "x-x-x-xxx-x-x-xx", low: "e1:16 e1 c1 b1", reply: "e1:7*1 -:3 e1:6>b1 | -:16 | c1:7*1 -:3 c1:6>g1 | -:16", call: "-:16 | e1:6*3 -:4 e1:6*6{open:-.3,1} | -:16 | b1:6*3 -:4 b1:6*8{open:1,-.5}", beast: "-:28 e2:4 -:32" },
    { name: "the ice is gone", heat: 1, bars: 4, kick: "X-----X-----X--- X-----X---X----- X-----X-----X--- X--X--X---X-xxxx", snare: "[--------X-------]*3 --------X---X-XX", hat: "x-xxx-xxx-x-3-xx", low: "e1:16 g1 c1 b1", call: "e1:4*6 e1:3*3 -:3 e1:6*2 | g1:4*6 g1:3*3 -:3 g1:6*4 | c1:4*6 c1:3*3 -:3 c1:6*2 | b1:14{rate:12,1;open:1,-.6;grit:1,0} -:2", reply: "-:10 e2:6>e1 -:48", beast: "e2:14 -:34 e2:14 -:2", bed: "e3+b3:32 c3+g3:16 b2+fs3" },
    { name: "asleep again", heat: 0.34, bars: 8, tune: "e4:24 g4:8 fs4:24 b3:8 | c4:24 b3:8 e4:32", bed: "e3+b3:32 e3+c4 c3+g3 e3+b3" },
  ],
  order: [0, 1, 2, 3, 4, 1, 5, 6, 5, 6, 4, 1, 2, 5, 6, 6, 7],
};

export const MODULES = [well, ask, wet, forge, dogs, moths, radio, leviathan];
export default songs(MODULES);
