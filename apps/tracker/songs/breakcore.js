// Eight broken drums and what each of them loved. A break is two bars of tape, thirty-two sixteenths, and `amen[7]` is where the knife goes in;
// against it stands something slow that would be a song without any of this.
import { bell, cello, choir, drums, epiano, harp, haze, lead, musicbox, piano, reese, shout, singer, stab, strings, sub808, supersaw, sweeps, trombone, violin, voice } from "../../../players/index.js";
import { echo, hits, room, tape } from "../../../music/index.js";
import { songs } from "../tracker.js";

/** The breaks, each played once by a drummer and recorded. On the amen the kicks lie at 0, 2, 10, 16 and 26, the snares at 4, 12, 20 and 30. */
const BREAKS = {
  amen: (how = {}) => tape(hits({ kick: "X-x-------xx---- X-x-------x-----", snare: "----X--o-o--X--o -o--X--o-o----X-", ride: "x-x-x-x-x-x-x-x-", crash: "---------------- ----------x-----" }), "break", { bpm: 138, worn: 0.4, room: 0.3, ...how }),
  think: (how = {}) => tape(hits({ kick: "X-----x--xx----- X--x--x---x-----", snare: "----X--x-o--X--- ----X--o-x--X-o-", hat: "x-x-x-x-x-x-x-x-", bell: "x---x---x---x---" }), "break", { bpm: 128, worn: 0.35, room: 0.35, ...how }),
  steam: (how = {}) => tape(hits({ kick: "X--x--x---x----- X-x---x--x------", snare: "----X--o----X--o ----X--o-o--X-oo", hat: "x-xxx-x-x-xxx-x-", open: "---------------- --------------x-" }), "studio", { bpm: 144, worn: 0.5, room: 0.4, ...how }),
};
const place = (seconds, size, dark, beats = 3 / 4) => () => ({ room: room({ seconds, size, dark, over: 220 }), echo: echo({ beats, again: 0.4, dark: 0.5, into: { room: -12 } }) });
const crew = ({ word = "hey", low, stomp = {}, cuts = {}, ...more }) => () => ({
  cuts: drums("break", { level: -1, press: 0.4, room: -30, echo: -60, ...cuts }), stomp: drums("gabber", { level: -7, press: 0, room: -60, echo: -60, ...stomp }), drums: drums("tight", { level: -8, room: -26, echo: -60 }),
  low: low ?? reese({ level: -5, open: 480, room: -60, echo: -60, duck: { by: "kick", under: 140, much: 0.7 } }), yo: shout(word, { level: -7, room: -12, echo: -9 }), air: sweeps({ level: -7, room: -12 }), ...more,
});
const COLUMNS = { amen: { by: "cuts", long: 2 }, think: { by: "cuts", long: 2 }, steam: { by: "cuts", long: 2 }, low: { vel: 0.95 }, tune: { means: "sings" }, other: { means: "sings" }, bed: { vel: 0.7 }, yo: {}, air: {} };
const master = { loud: 1.5, top: 0 };
const HIT = "boom:16 -:112";

// ---- 1. D minor: a piano writes, and the drum tears it up ----
const letterTune = "a5:6 f5:2 d5:8 | c5:4 d5 f5:8 | bb4:6 d5:2 g5:8 | f5:4 e5 cs5:8 | a5:6 f5:2 d5:8 | c5:4 d5 a5:8 | bb5:6 a5:2 g5:4 f5 | e5:16", letterBed = "d3+f3+a3+e4:32 bb2+f3+a3+d4 d3+f3+a3+c4:16 f3+a3+c4 g3+bb3+d4 a3+cs4+e4+g4";
const letterCut = "0:2 2 4 6 8 10 12 14 | 16 18 20 22 24 26 28 30 | 0:2 0 4 4 10 0 12:4 | 16:2 4r2 4 26 26:1 26 4:2r3 30 30r4/ | 0:4 4:2 7:1 4 0:2 10 12 12:1 12 | 16:4 20:2 7:1 7 26:2 0 4:2r4 4 | 0:1 0 0 0 4:2 6 0 0 12 4< | 4:2 4r3 4 4r4 30:4r8/ 4:2r8 -";
const letter = {
  name: "Letter to a Broken Drum", key: "d minor", bpm: 178, columns: COLUMNS, master, desk: place(2.6, 1.4, 0.4), breaks: () => ({ amen: BREAKS.amen() }),
  players: crew({ word: "dear", tune: piano({ level: 1, octave: 5, room: -11, echo: -18 }), bed: haze("warm", { level: -10, octave: 3, attack: 0.3, release: 1, room: -8, cut: 200 }), other: violin({ level: -4, octave: 5, room: -7 }) }),
  patterns: [
    { name: "dear", heat: 0.36, tune: letterTune, bed: letterBed },
    { name: "I heard you through the wall", heat: 0.46, move: { cuts: { level: [-9, -3] } }, tune: letterTune, bed: letterBed, amen: "[0:2 2 4 6 8 10 12 14 16 18 20 22 24 26 28 30]*3 0:2 2 4 6 8 10 12 14 4r2 4r2 4r3 4r4 -:8", sweep: { cuts: [0.3, 0.75] } },
    { name: "all of it at once", heat: 1, amen: letterCut, air: HIT, stomp: "X---------X----- X---------X-----", low: "d1:28~ f1:4 bb1:32 d1:16 f1 g1 a1", bed: letterBed, tune: letterTune },
    { name: "I kept the good half", heat: 1, amen: "0:2 0 4:4 0:2 10 12:4 | 26:2 26 4:2r2 4 0 30 12:2 4r4 | 16:2 0:1 0 4:2 7 7:1 7 10:2 12 12< | 0:2 4r3 0 4r3 4 4,5 4,7 4,12 | 0:2 0 4:4 0:2 10 12:4 | 26:2 4 26 4 26:1 26 4:2 26 4r6/ | 4:1 4 4 4 0:2 4'5 4 0 4'7 0 | 4:2r2 4r3 4r4 4r6 4:4r12/ -:4", stomp: "X-----X---X---X- X-----X---X---x-", low: "d1:12 -:2 d1:2 d1:12 f1:4 | bb1:12 -:2 bb1 bb1:12 a1:4 | d1:12 -:2 d1 f1:16 | g1:12 -:4 a1:12 -:4", other: "-:16 a5:16 -:16 g5:16 f5 e5 d5 cs5", bed: "d3+f3+a3+e4:4 -:28 bb2+f3+a3+d4:4 -:28 d3+f3+a3+c4:4 -:12 f3+a3+c4:4 -:12 g3+bb3+d4:4 -:12 a3+cs4+e4+g4:4 -:12" },
    { name: "a page without a word", heat: 0.38, other: "a4:24 d5:8 f5:32 | e5:24 d5:8 cs5:32", bed: "d3+a3+f4:32 bb2+f3+d4 g2+d3+bb3 a2+e3+cs4", amen: "-:96 0:8= 4:8= 0:4= 4:4 4:2r4 -:6", sweep: { cuts: [0.5, 0.8] } },
    { name: "breathing", heat: 0.98, amen: "0:8 4:8 | 0:4 10:4 4:8 | 0:8 4:4 7:4 | 16:4 0 4:2 4r2 4r3 4r6 | 0:8 4:8 | 0:4 10 4:8 | 26:8 4:4 30 | 4:2r2 4r2 4r4 4r4 4:4r12/ -:4", stomp: "X--------------- X---------X-----", low: "d1:32 bb1 g1 a1", tune: letterTune, bed: letterBed, other: "d5:32 d5 bb4 cs5" },
    { name: "yours", heat: 0.34, tune: "a5:6 f5:2 d5:8 | c5:4 d5 f5:8 | bb4:6 d5:2 g5:8 | f5:4 e5 d5:8 | d5:32 -:32", bed: "d3+f3+a3+e4:32 bb2+f3+a3+d4 d3+a3+f4:48 -:16" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 5, 5, 1, 2, 3, 3, 2, 4, 2, 3, 6],
};

// ---- 2. C major: every sweet in the shop ----
const riotTune = "g5:2 e5 g5 a5 c6:4 g5 | a5:2 g5 e5 d5 e5:8 | f5:2 e5 f5 g5 a5:4 f5 | g5:2 f5 e5 c5 d5:8 | g5:2 e5 g5 a5 c6:4 d6 | e6:2 d6 c6 a5 g5:8 | a5:2 c6 a5 g5 f5:4 a5 | g5:2 b4 d5 g5 c6:8";
const riot = {
  name: "Sugar Riot", key: "c major", bpm: 198, columns: { ...COLUMNS, tune: { means: "shines" } }, master: { loud: 0.5, top: 0 }, desk: place(1.4, 0.8, 0.2, 1 / 2), breaks: () => ({ think: BREAKS.think({ worn: 0.1 }) }),
  players: crew({ word: "yay", low: lead({ shape: "square", voices: 1, level: -9, octave: 1, open: 900, drive: 2, room: -60, echo: -60, cut: 35, duck: 0.2 }), tune: supersaw({ level: -3, octave: 5, open: 7500, detune: 0.35, room: -13, echo: -16 }), bed: stab("rave", { level: -10, octave: 4, cut: 220, room: -14 }), other: musicbox({ level: -9, octave: 6, room: -10, echo: -12 }) }),
  patterns: [
    { name: "the shop is shut", heat: 0.4, other: riotTune, bed: "[c4+e4+g4:2 -:14 a3+c4+e4:2 -:14 f3+a3+c4:2 -:14 g3+b3+d4:2 -:14]*2", sweep: { bed: [0.3, 0.5] } },
    { name: "somebody has a key", heat: 0.48, move: { cuts: { level: [-12, -4] }, tune: { level: -7 } }, tune: riotTune, sweep: { tune: [0.3, 0.7] }, think: "[0:2 2 4 6 8 10 12 14]*6 [4:2 4]*2 4r2 4r2 4r3 4r3 | 4:2r4 4r4 4r6 4r6 -:8", kick: "o---o---o---o---" },
    { name: "the window goes", heat: 1, air: HIT, tune: riotTune, stomp: "X---X---X---X---", think: "0:2 4 4 6 0 4 12 14 | 0 4r2 4 0 10 4 12 30r3 | 16 4 20 22 0 4 28 30 | 0 4 4r4 4 0 4'5 4'7 4'12 | 0 4 4 6 0 4 12 14 | 0 4r2 4 0 10 4 12 30r3 | 16 4 0 4 0:1 0 4:2 0 4 | 4r2 4r3 4r4 4r4 4:4r12/ 4:2r8 -", low: "[c1:2 c2]*8 [a1:2 a2]*8 [f1:2 f2]*8 [g1:2 g2]*8", bed: "[-:2 c4+e4+g4 -:2 c4+e4+g4]*4 [-:2 a3+c4+e4 -:2 a3+c4+e4]*4 [-:2 f3+a3+c4 -:2 f3+a3+c4]*4 [-:2 g3+b3+d4 -:2 g3+b3+d4]*4" },
    { name: "hands full", heat: 1, tune: "e6:4 d6:2 c6 g5:4 c6 | d6:4 c6:2 a5 e5:8 | c6:4 b5:2 a5 f5:4 a5 | b5:4 a5:2 g5 d5:8 | e6:4 d6:2 c6 g5:4 c6 | d6:4 e6:2 g6 e6:8 | c6:4 a5:2 f5 a5:4 c6 | b5:4 d6 c6:8", stomp: "X---X---X---X---X---X---X---X-X-", think: "4:2 0 4 0 4 4 0 4r2 | 10 4 4r3 4 0 0 4 4< | 4:2 0 4 0 4 4 0 4r2 | 30:1 30 30 30 4:2 4 4,5 4,7 4,12 0 | 0:2 4 0:1 0 4:2 26 4 26:1 26 4:2 | 0 4 0 4r4 0 4 4'12 4 | 4< 4 4< 4 0 4 12 30r4 | 4:2r2 4r3 4r4 4r6 4:4r16/ -:4", low: "[c1:2 -:1 c1:1 c2:2 -]*4 [a1:2 -:1 a1:1 a2:2 -]*4 [f1:2 -:1 f1:1 f2:2 -]*4 [g1:2 -:1 g1:1 g2:2 -]*4", other: "[c6:1 e6 g6 e6]*8 [a5 c6 e6 c6]*8 [f5 a5 c6 a5]*8 [g5 b5 d6 b5]*8" },
    { name: "a sweet in the mouth", heat: 0.38, other: "e6:8 d6:4 c6 g5:16 | c6:8 b5:4 a5 e5:16 | a5:8 g5:4 f5 c6:16 | b5:8 a5:4 g5 d6:16", bed: "[c4+e4+g4:2 -:14]*2 [a3+c4+e4:2 -:14]*2 [f3+a3+c4:2 -:14]*2 [g3+b3+d4:2 -:14]*2", sweep: { bed: [0.5, 0.25] } },
    { name: "they are coming", heat: 0.6, tune: "[g5:2 g5 a5 g5]*4 [a5:2 a5 b5 a5]*4 [b5:2 b5 c6 b5]*4 [d6:1 b5]*12 -:8", snare: "c---c---c---c---c---c---c---c---".repeat(2) + "c-c-c-c-c-c-c-c-c-c-c-c-c-c-c-c-cccccccccccccccc22222222--------", air: "rise:120 -:8", sweep: { tune: [0.25, 0.8] }, yo: "-:120 c4:8" },
    { name: "swept up", heat: 0.4, other: "g5:2 e5 g5 a5 c6:4 g5 | a5:2 g5 e5 d5 e5:8 | f5:2 e5 f5 g5 a5:4 f5 | g5:2 b4 d5 g5 c6:8 | c6:32 -:32", bed: "c4+e4+g4:2 -:14 a3+c4+e4:2 -:14 f3+a3+c4:2 -:14 g3+b3+d4:2 -:14 c4+e4+g4:2 -:62" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 4, 5, 2, 3, 3, 4, 1, 5, 2, 3, 2, 3, 6],
};

// ---- 3. E minor: a music box somebody winds too far ----
const boxTune = "b5:6 a5:2 g5:4 e5 | fs5:12 -:4 | g5:6 fs5:2 e5:4 c5 | ds5:12 -:4 | b5:6 a5:2 g5:4 b5 | d6:8 a5:4 d6 | c6:6 b5:2 a5:4 g5 | fs5:4 ds5 e5:8";
const box = {
  name: "Grandmother Winds the Box", key: "e minor", bpm: 186, columns: { ...COLUMNS, tune: { means: "speaks" } }, master: { loud: 0.5, top: 0 }, desk: place(3.2, 1.7, 0.3, 3 / 4), breaks: () => ({ amen: BREAKS.amen({ worn: 0.7, room: 0.5 }) }),
  players: crew({ word: "oh", tune: musicbox({ level: -6, octave: 5, room: -8, echo: -14 }), bed: strings("viola", { players: 6, level: -8, octave: 3, room: -7, cut: 180 }), other: singer("treble", { level: -3, octave: 5, room: -5 }) }),
  patterns: [
    { name: "eight turns of the key", heat: 0.34, tune: boxTune },
    { name: "strings under the lid", heat: 0.44, tune: boxTune, bed: "e3+g3+b3:16 b2+fs3+b3 c3+e3+g3 b2+ds3+fs3 e3+g3+b3 d3+fs3+a3 c3+e3+g3 b2+e3+g3", amen: "-:112 4:2r2 4r3 4r4 -:10" },
    { name: "too far", heat: 1, air: HIT, tune: boxTune, amen: "0:2 2 4:4 10:2 0 12:4 | 0:2 7:1 7 4:2 4< 26 10 12 14 | 16:2 0 4 4:1 4 0:2 26 4:4 | 4:2 10 4r4 4 0 0 30 30r3 | 0:2 2 4:4 10:2 0 12:4 | 26:2 4 0 4 26 4r3 12 4 | 0:1 0 4:2 0:1 0 4:2 10 12 12'5 12'7 | 4:2 4,3 4,5 4,7 4:4r16\\ -:4", stomp: "X---------X-----X-----X---X-----", low: "e1:16 b1 c1:14~ g1:2 b1:16 e1 d1 c1:8 b1 e1:16", bed: "e3+g3+b3:16 b2+fs3+b3 c3+e3+g3 b2+ds3+fs3 e3+g3+b3 d3+fs3+a3 c3+e3+g3 b2+e3+g3" },
    { name: "the spring", heat: 1, amen: "4:1 4 4 4 0:2 4 0 0 4 4r4 | 0:2 4 4'3 4'5 0 4 4'7 4'12 | 4:1 4 4 4 0:2 4 26 26 4 30 | 4:2r3 0 4r3 0 4r6 4 4< 4 | 0:4 4:2 10 0 0 4:4 | 16:2 4 4 0 26:1 26 26 26 4:2 12 | 0:2 4# 0 4# 10 0 4 4r8/ | 4:2r2 4r2 4r3 4r3 4r4 4r6 4r8 -", stomp: "X---X---X---X---", low: "[e1:3 e1 e1:2]*4 [c1:3 c1 c1:2]*2 [b1:3 b1 b1:2]*2 [e1:3 e1 e1:2]*2 [d1:3 d1 d1:2]*2 [c1:3 c1 c1:2]*2 [e1:3 e1 e1:2]*2", other: "e5:12 g5:4 b5:16 | a5:12 g5:4 fs5:16 | g5:12 b5:4 a5:16 | g5:8 fs5 e5:16" },
    { name: "she sings to it", heat: 0.36, other: "e5:12 g5:4 b5:16 | a5:12 g5:4 fs5:16 | g5:12 b5:4 a5:16 | g5:8 fs5 e5:16", bed: "e3+g3+b3:32 a2+e3+c4:16 b2+ds3+fs3 | c3+e3+g3:32 a2+e3+c4:16 b2+e3+g3" },
    { name: "all four of them", heat: 1, air: HIT, tune: "b5+b6:6 a5+a6:2 g5+g6:4 e5+e6 | fs5+fs6:12 -:4 | g5+g6:6 fs5+fs6:2 e5+e6:4 c5+c6 | ds5+ds6:12 -:4 | b5+b6:6 a5+a6:2 g5+g6:4 b5+b6 | d6+d7:8 a5+a6:4 d6+d7 | c6+c7:6 b5+b6:2 a5+a6:4 g5+g6 | fs5+fs6:4 ds5+ds6 e5+e6:8", other: "e5:16 fs5 g5 fs5 | b5 a5 g5 e5", bed: "e3+g3+b3:16 b2+fs3+b3 c3+e3+g3 b2+ds3+fs3 e3+g3+b3 d3+fs3+a3 c3+e3+g3 b2+e3+g3", amen: "0:2 2 4 4r2 10 0 12:4 | 0:2 4 0 4 26 10 12 4r3 | 16:2 0 4 4:1 4 0:2 26 4:4 | 4:2 10 4r4 4 0 0 30 30r3 | 0:2 2 4 4r2 10 0 12:4 | 26:2 4 0 4 26 4r3 12 4 | 0:1 0 4:2 0:1 0 4:2 10 12 12'5 12'7 | 4:2r2 4r3 4r4 4r6 4:4r16/ -:4", stomp: "X-----X---X---X-", low: "e1:16 b1 c1 b1 e1 d1 c1:8 b1 e1:16" },
    { name: "unwound", heat: 0.3, tune: "b5:12 a5:4 | g5:8 e5 | fs5:16 | -:4 g5 fs5 e5 | c5:16 | ds5:12 -:4 | e5:16 | -:16" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 1, 2, 3, 5, 4, 4, 1, 5, 3, 5, 5, 6],
};

// ---- 4. A minor: a choir that does not look up when the roof comes in ----
const chapelBed = "a3+c4+e4:16 e3+b3+e4 f3+a3+c4 c3+g3+e4 d3+a3+f4 a3+c4+e4 b2+f3+d4 e3+gs3+b3", chapelTune = "e5:12 d5:4 b4:16 | c5:12 a4:4 g4:16 | f4:8 a4 c5:16 | d5:8 f5 e5:16";
const chapel = {
  name: "Chapel of Splinters", key: "a minor", bpm: 170, columns: { ...COLUMNS, bed: { means: "breathes" } }, master: { loud: 0.3, top: 0 }, desk: place(4.5, 2.4, 0.35, 1), breaks: () => ({ steam: BREAKS.steam() }),
  players: crew({ word: "lord", low: sub808({ level: -5, drive: 2.4, ring: 2, grit: 0.9, room: -60, echo: -60, duck: { by: "kick", under: 140, much: 0.6 } }), bed: choir({ singers: 3, level: -3, octave: 3, vowel: "a", room: -5, cut: 150 }), tune: singer("soprano", { level: -2, octave: 5, room: -5 }), other: harp({ level: -3, octave: 4, room: -9, echo: -13 }) }),
  patterns: [
    { name: "kyrie", heat: 0.38, bed: chapelBed },
    { name: "one of them", heat: 0.4, move: { cuts: { level: [-9, -3] } }, bed: chapelBed, tune: chapelTune, steam: "-:64 [0:4 4 8 12]*3 4:2r2 4r4 4r8/ -:10", sweep: { cuts: [0.25, 0.7] } },
    { name: "the roof", heat: 1, air: HIT, bed: chapelBed, steam: "0:3 3 4:2 6 10 12:4 | 0:3 3 4:2r2 4 10 12 14 | 16:2 18 20 4r3 25:3 28 30:2r2 | 4:2 4:1 4 0:2 4 4r4 4 0 4r6 | 0:3 3 4:2 6 10 12:4 | 0:1 0 0 4:3 4:2 0 4< 12 30 | 4:3 4 4:2 0 0 4:4 | 4:2r2 4r3 4,2 4,4 4,7 4,12r4 -:4", stomp: "X-----X---X-----X-----X-----X---", low: "a1:14 -:2 e1:14 -:2 f1:14 -:2 c1:14 -:2 d1:14 -:2 a1:14 -:2 b1:14 -:2 e1:12 gs1:4" },
    { name: "nobody looks up", heat: 1, bed: chapelBed, tune: chapelTune, steam: "0:2 4 4 0 4 4 0 4r3 | 0:2 4 4:1 4 4 4 0:2 10 4:4 | 0:2 4 4 0 4 4 0 4r3 | 25:1 25 25 25 4:2 4 4'3 4'5 4'8 4'12 | 0:2 4 4 0 4 4 0 4r3 | 0 4r2 0 4r2 0 4r4 0 4r4 | 4< 4 4< 4 0:1 0 4:2 0:1 0 4:2 | 4:4r4 4:4r6 4:4r12/ -:4", stomp: "X-----X-----X---X-----X-----X-X-", low: "a1:3 -:1 a1:3 -:1 a1:4 -:4 e1:3 -:1 e1:3 -:1 e1:4 -:4 f1:3 -:1 f1:3 -:1 f1:4 -:4 c1:3 -:1 c1:3 -:1 c1:4 -:4 d1:3 -:1 d1:3 -:1 d1:4 -:4 a1:3 -:1 a1:3 -:1 a1:4 -:4 b1:3 -:1 b1:3 -:1 b1:4 -:4 e1:3 -:1 e1:3 -:1 e1:8" },
    { name: "dust in the light", heat: 0.34, other: "[a3:2 e4 a4 c5 e5 c5 a4 e4]*2 [f3 c4 a4 c5 f5 c5 a4 c4]*2 [d3 a3 f4 a4 d5 a4 f4 a3]*2 [e3 b3 gs4 b4 e5 b4 gs4 b3]*2", tune: "-:32 a4:32 f5 e5" },
    { name: "at half the pace", heat: 1, air: HIT, bed: chapelBed, steam: "0:8= 4:8= | 0:4 6 4:8= | 0:8= 4:4 7 | 0:4 10 4:2r2 4r3 4:4r8 | 0:8= 4:8= | 0:4 6 4:8= | 0:8= 12:8= | 4:2r2 4r2 4r3 4r4 4:4r12/ -:4", stomp: "X---------------X-----X---------", low: "a1:16 e1 f1 c1 d1 a1 b1 e1", tune: "e5:12 d5:4 b4:16 | c5:12 d5:4 e5:16 | f5:12 a5:4 e5:16 | d5:8 b4 e5:16", other: "[a4:1 c5 e5 c5]*4 [g4 b4 e5 b4]*4 [a4 c5 f5 c5]*4 [g4 c5 e5 c5]*4 [a4 d5 f5 d5]*4 [a4 c5 e5 c5]*4 [b4 d5 f5 d5]*4 [b4 e5 gs5 e5]*4" },
    { name: "amen", heat: 0.32, bed: "a3+c4+e4:16 e3+b3+e4 f3+a3+c4 c3+g3+e4 d3+a3+f4:32 a2+e3+a3+cs4:32", tune: "-:64 f4:8 a4 d5:16 cs5:32" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 5, 5, 1, 2, 3, 4, 5, 3, 5, 3, 6],
};

// ---- 5. G minor: the sound system falls down the stairs ----
const teethStab = "[-:4 g3+bb3+d4:2 -:6 g3+bb3+d4:2 -]*2 -:4 eb3+g3+bb3:2 -:6 eb3+g3+bb3:2 - -:4 f3+a3+c4:2 -:6 f3+a3+c4:2 -", teethTune = "g4:4 bb4:2 c5 d5:4 c5:2 bb4 | c5:4 bb4:2 g4 f4:8 | g4:4 bb4:2 c5 d5:4 f5:2 d5 | c5:2 bb4 a4 f4 g4:8";
const teeth = {
  name: "Gold Teeth, Loose", key: "g minor", bpm: 182, columns: COLUMNS, master, desk: place(1.8, 1, 0.55, 3 / 4), breaks: () => ({ amen: BREAKS.amen({ worn: 0.6 }) }),
  players: crew({ word: "bo", low: sub808({ level: -4, drive: 2, ring: 1.4, grit: 0.9, room: -60, echo: -60, duck: { by: "kick", under: 140, much: 0.6 } }), tune: trombone({ level: -1, octave: 4, room: -11, echo: -11 }), bed: stab("organ", { level: -5, octave: 3, room: -13, echo: -10 }) }),
  patterns: [
    { name: "half the speed", heat: 0.46, bed: teethStab, hat: "x-------x-------", low: "g1:12 -:4 -:8 g1:4 bb1 | eb1:12 -:4 f1:12 -:4", sweep: { low: [0.4, 0.5] } },
    { name: "the horn", heat: 0.52, bed: teethStab, tune: teethTune, hat: "x---x---x---x---", yo: "-:56 g3:8" },
    { name: "down the stairs", heat: 1, bars: 8, air: HIT, bed: teethStab, amen: "0:2 2 4 7:1 7 10:2 10 12:4 | 0:2 0 4r2 4 10 26 12 14 | 16:2 2 4 7:1 7 26:2 0 4:4 | 4:2 4 0 0 4r3 4 30 30r4 | 0:2 2 4 7:1 7 10:2 10 12:4 | 0:1 0 0 0 4:2 4 26 0 4 4# | 26:2 26 4 4'5 0 0 4 4,5 | 4:4r3 4:4r4 4:2r4 4r6 -:4", stomp: "X-------------X-X-----X---X-----", low: "g1:6 -:2 g1:4~ bb1 | -:4 g1:6 -:2 f1:4 | eb1:6 -:2 eb1:4~ g1 | f1:6 -:2 d1:8" },
    { name: "and the horn after it", heat: 1, bars: 8, bed: teethStab, tune: teethTune, amen: "4:2 0 0 4 0 4 26 4r2 | 0 4 10 4:1 4 0:2 4 4r4 4 | 4:2 0 0 4 0 4 26 4r2 | 0:1 0 4:2 0:1 0 4:2 4'3 4'5 4'7 4'12 | 4:2 0 0 4 0 4 26 4r2 | 4< 0 4< 0 4:1 4 4 4 0:2 4 | 0:2 4 4r3 0 4 4r3 0 4 | 4:2r2 4r3 4r4 4r6 4:4r12\\ -:4", stomp: "X-----X-------X-X-----X---X---X-", low: "g1:3 -:1 g1:2 g2 g1:4 -:4 | g1:3 -:1 g1:2 bb1 f1:4 -:4 | eb1:3 -:1 eb1:2 eb2 eb1:4 -:4 | f1:3 -:1 f1:2 f2 d1:4 -:4", yo: "g3:4 -:60 g3:4 -:12 g3:4 -:44" },
    { name: "the landing", heat: 0.4, bars: 8, bed: "g3+bb3+d4:2 -:30 eb3+g3+bb3:2 -:30", tune: "d5:16 c5:8 bb4 g4:32 | bb4:16 a4:8 g4 f4:16 d4", air: "-:64 rise:56 -:8", amen: "-:64 0:4 4 0 4 0 4 0 4:2r2 4r3 4:2r3 4r3 4r3 4r3 4:2r4 4r4 4r6 4r6 4r8 4r8 4r12/ 4r12/ -:8", sweep: { cuts: [0.3, 0.9] } },
  ],
  order: [0, 0, 1, 1, 2, 3, 2, 3, 4, 2, 3, 3, 1, 4, 2, 3, 2, 3, 3, 1, 0],
};

// ---- 6. F sharp minor: strings, and a kick that has never heard of them ----
const balletTune = "cs6:12 b5:2 a5 | gs5:4 a5 fs5:8 | b5:12 a5:2 gs5 | fs5:4 gs5 e5:8 | a5:12 b5:2 cs6 | d6:8 cs6:4 b5 | cs6:6 b5:2 gs5:4 f5 | fs5:16";
const ballet = {
  name: "Concrete Ballet", key: "f# minor", bpm: 206, columns: COLUMNS, master: { loud: 0.8, top: -0.5 }, desk: place(2, 1.2, 0.35, 1 / 2), breaks: () => ({ amen: BREAKS.amen({ worn: 0.2, room: 0.15 }) }),
  players: crew({ word: "ha", stomp: { level: -2 }, cuts: { level: -3 }, low: reese({ level: -9, open: 620, room: -60, echo: -60, duck: { by: "kick", under: 300, much: 0.9 } }), tune: strings("violin", { players: 6, level: 0, octave: 5, room: -8 }), other: violin({ level: -2, octave: 5, room: -9 }), bed: strings("cello", { players: 5, level: -7, octave: 3, room: -8, cut: 150 }) }),
  patterns: [
    { name: "first position", heat: 0.4, tune: balletTune, bed: "[fs3+a3+cs4:2 -:2]*8 [e3+gs3+b3 -]*8 [d3+fs3+a3 -]*8 [cs3+f3+gs3 -]*4 [fs3+a3+cs4 -]*4" },
    { name: "the floor shakes", heat: 0.5, move: { stomp: { level: [-14, -6] }, tune: { level: -4 } }, tune: balletTune, bed: "[fs3+a3+cs4:2 -:2]*8 [e3+gs3+b3 -]*8 [d3+fs3+a3 -]*8 [cs3+f3+gs3 -]*4 [fs3+a3+cs4 -]*2 -:8", stomp: "o---o---o---o---".repeat(6) + "o-o-o-o-o-o-o-o-ooooooo---------", sweep: { stomp: [0.2, 0.6] } },
    { name: "in boots", heat: 1, air: HIT, stomp: "X---X---X---X---X---X---X---X-XX", amen: "-:2 4 0 4 -:2 4 0 4r2 | -:2 4 0 4 -:2 4 4r3 4 | -:2 4 0 4 -:2 4 0 4r2 | 4:2 4'3 4'5 4'7 4'8 4'10 4'12 4r6 | -:2 4 0 4 -:2 4 0 4r2 | -:2 4 0 4 -:2 4 4r3 4 | 4:1 4 4 4 0:2 4 4:1 4 4 4 0:2 4 | 4:2r2 4r3 4r4 4r6 4:4r16/ -:4", tune: balletTune, low: "fs1:32 e1 d1 cs1:16 fs1", bed: "fs3+cs4:32 e3+b3 d3+a3 cs3+gs3:16 fs3+cs4" },
    { name: "a solo, unasked", heat: 1, stomp: "X---X---X---X---X---X---X-X-X-X-", amen: "0:2 4 4 0 4 4 0 4 | 4r3 0 4 4r3 0 4 4r4 0 | 0:2 4 4 0 4 4 0 4 | 26:1 26 4:2 26:1 26 4:2 4# 4# 4 4r8/ | 0:2 4 4 0 4 4 0 4 | 4r3 0 4 4r3 0 4 4r4 0 | 4< 4 4< 4 4<'5 4'5 4<'7 4'7 | 4:4r4 4:4r8 4:4r16/ -:4", other: "[fs5:1 a5 cs6 a5]*4 [fs5 a5 d6 a5]*4 [e5 gs5 b5 gs5]*4 [e5 gs5 cs6 gs5]*4 [d5 fs5 a5 fs5]*4 [d5 fs5 b5 fs5]*4 [cs5 f5 gs5 f5]*4 [fs5 a5 cs6 fs6]*4", low: "[fs1:2 -:2 fs1 fs1]*4 [e1 -:2 e1 e1]*4 [d1 -:2 d1 d1]*4 [cs1 -:2 cs1 cs1]*2 [fs1 -:2 fs1 fs1]*2" },
    { name: "she sits down", heat: 0.36, tune: "cs5:16 b4:8 a4 gs4:32 | a4:16 gs4:8 fs4 f4:32", bed: "fs3+a3+cs4:32 e3+gs3+b3 d3+fs3+a3 cs3+f3+gs3" },
    { name: "both of them", heat: 1, air: HIT, stomp: "X---X---X---X---X---X---X---X-XX", amen: "0:2 4 4r2 4 0 4 4 4r3 | 0 4 4 4r4 0 4 4'5 4'7 | 0:2 4 4r2 4 0 4 4 4r3 | 4:1 4 0 0 4 4 0 0 4:2r3 4 4r6 4 | 0:2 4 4r2 4 0 4 4 4r3 | 0 4 4 4r4 0 4 4'5 4'7 | 0:1 0 4:2 0:1 0 4:2 0:1 0 4:2 4r4 4 | 4:2r2 4r3 4r4 4r6 4:4r16/ -:4", tune: balletTune, other: "[fs6:1 cs6 a5 cs6]*8 [e6 b5 gs5 b5]*8 [d6 a5 fs5 a5]*8 [f6 cs6 gs5 cs6]*4 [fs6 cs6 a5 cs6]*4", low: "fs1:32 e1 d1 cs1:16 fs1", bed: "fs3+a3+cs4:32 e3+gs3+b3 d3+fs3+a3 cs3+f3+gs3:16 fs3+a3+cs4" },
    { name: "curtain", heat: 0.42, bars: 4, stomp: "X" + "-".repeat(63), tune: "fs5:32 -:32", bed: "fs3+a3+cs4:48 -:16" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 4, 1, 2, 3, 5, 4, 1, 5, 3, 5, 5, 2, 5, 6],
};

// ---- 7. B flat: the sound a telephone made when somebody was coming online ----
const dialTune = "f5:3 f5 g5:2 f5:4 d5 | -:4 d5 c5 bb4 | g5:3 g5 a5:2 g5:4 eb5 | -:4 eb5 d5 c5 | f5:3 f5 g5:2 bb5:4 d6 | c6:6 bb5:2 a5:4 g5 | bb5:3 bb5 c6:2 d6:4 eb6 | c6 a5 bb5:8";
const dial = {
  name: "Goodbye, Dial Tone", key: "bb major", bpm: 192, columns: { ...COLUMNS, tune: { means: "shines" } }, master, desk: place(1.1, 0.7, 0.2, 3 / 8), breaks: () => ({ think: BREAKS.think({ worn: 0.15, room: 0.1 }) }),
  players: crew({ word: "bye", low: lead({ shape: "square", voices: 1, level: -9, octave: 1, open: 700, drive: 1.6, room: -60, echo: -60, cut: 32, duck: 0.2 }), tune: lead({ shape: "square", voices: 2, level: -4, octave: 5, open: 5200, room: -14, echo: -14 }), other: lead({ shape: "square", voices: 1, level: -13, octave: 4, open: 3800, room: -18, echo: -20 }), bed: epiano({ level: -6, octave: 3, room: -11, cut: 170 }) }),
  patterns: [
    { name: "ringing", heat: 0.42, tune: dialTune, other: "[bb3:1 d4 f4 bb4]*4 [g3 bb3 d4 g4]*4 [eb3 g3 bb3 eb4]*4 [f3 a3 c4 f4]*4", sweep: { tune: [0.5, 0.7] } },
    { name: "handshake", heat: 0.48, move: { cuts: { level: [-12, -4] }, tune: { level: -8 } }, tune: dialTune, bed: "bb3+d4+f4+a4:16 g3+bb3+d4+f4 eb3+g3+bb3+d4 f3+a3+c4+eb4 bb3+d4+f4+a4:16 g3+bb3+d4+f4 eb3+g3+bb3+d4 f3+a3+c4+eb4", think: "[0:4 4 8 12]*6 4:2 4 4 4 4r2 4r2 4r3 4r3 | 4r4 4r4 4r6 4r6 -:8", sweep: { cuts: [0.2, 0.7] } },
    { name: "connected", heat: 1, air: HIT, tune: dialTune, think: "0:2 2 4 0 0 10 4:4 | 0:2 4 7 4 10:1 10 0:2 12 14 | 16:2 18 4 0 0 26 4:4 | 4:2r2 4 0 4r2 4 0 4r4 4 | 0:2 2 4 0 0 10 4:4 | 0:2 4 7 4 10:1 10 0:2 12 14 | 0:1 0 4:2 0:1 0 4:2 4,3 4,5 4,7 4,12 | 4:2r2 4r3 4r4 4r6 4:4r16/ -:4", stomp: "X-----X---X-----", low: "[bb1:2 -:1 bb1:1 bb2:2 -]*2 [g1:2 -:1 g1:1 g2:2 -]*2 [eb1:2 -:1 eb1:1 eb2:2 -]*2 [f1:2 -:1 f1:1 f2:2 -]*2", bed: "bb3+d4+f4+a4:16 g3+bb3+d4+f4 eb3+g3+bb3+d4 f3+a3+c4+eb4" },
    { name: "too many windows", heat: 1, tune: "d6:4 c6:2 bb5 f5:4 bb5 | c6:4 bb5:2 g5 d5:8 | bb5:4 a5:2 g5 eb5:4 g5 | a5:4 g5:2 f5 c5:8 | d6:4 eb6:2 f6 d6:4 bb5 | c6:4 d6:2 eb6 c6:8 | bb5:4 c6:2 d6 g5:4 bb5 | a5:4 c6 bb5:8", think: "4:2 4 0 4 4 0 4 4r3 | 0 4 4r4 0 4 4r4 0 4 | 4:2 4 0 4 4 0 4 4r3 | 4:1 4 4 4 4'5 4'5 4'5 4'5 4'7 4'7 4'7 4'7 4:2'12 4r8 | 4:2 4 0 4 4 0 4 4r3 | 0 4< 0 4< 26 4 26 4r4 | 0:1 0 0 0 4:2 4 0:1 0 0 0 4:2 4 | 4:4r4 4:4r8 4:4r16/ -:4", stomp: "X-----X---X---X-", low: "[bb1:1 bb2]*8 [g1 g2]*8 [eb1 eb2]*8 [f1 f2]*8", other: "[bb4:1 d5 f5 bb5]*4 [g4 bb4 d5 g5]*4 [eb4 g4 bb4 eb5]*4 [f4 a4 c5 f5]*4" },
    { name: "no carrier", heat: 0.36, bed: "bb3+d4+f4+a4:32 g3+bb3+d4+f4 eb3+g3+bb3+d4 f3+a3+c4+eb4", tune: "d6:12 c6:4 bb5:16 | a5:12 g5:4 f5:16 | g5:12 bb5:4 eb5:16 | c5:32", sweep: { tune: [0.55, 0.4] } },
    { name: "the last page loads", heat: 0.58, bed: "[bb3+d4+f4:2 -]*8 [c4+eb4+g4 -]*8 [d4+f4+a4 -]*8 [eb4+g4+bb4 -]*6 -:8", other: "[bb4:1 d5 f5 d5]*8 [c5 eb5 g5 eb5]*8 [d5 f5 a5 f5]*8 [eb5 g5 bb5 g5]*6 -:8", snare: "c-------".repeat(8) + "c---".repeat(8) + "c-c-c-c-cccccccc22222222--------", air: "rise:120 -:8", sweep: { bed: [0.4, 1], other: [0.3, 1] } },
    { name: "a dial tone", heat: 0.38, tune: "f5:3 f5 g5:2 f5:4 d5 | -:4 d5 c5 bb4 | g5:3 g5 a5:2 g5:4 eb5 | d5 c5 bb4:8 | f4+a4:48 -:16", bed: "bb3+d4+f4+a4:16 g3+bb3+d4+f4 eb3+g3+bb3+d4 bb3+d4+f4 -:64" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 5, 2, 3, 3, 4, 1, 5, 2, 3, 2, 3, 3, 6],
};

// ---- 8. C minor: a voice, an electric piano, and the end of the line ----
const busBed = "c3+g3+bb3+eb4:32 ab2+eb3+g3+c4 f3+ab3+c4+eb4 g3+b3+d4+f4", busTune = "g4:6 bb4:2 c5:8 | eb5:4 d5 c5:8 | c5:6 eb5:2 g5:8 | f5:4 eb5 c5:8 | ab4:6 c5:2 eb5:8 | d5:4 c5 ab4:8 | b4:6 d5:2 f5:8 | eb5:4 d5 g4:8";
const bus = {
  name: "The Last Bus Is on Fire", key: "c minor", bpm: 184, columns: COLUMNS, master, desk: place(2.8, 1.5, 0.45, 3 / 4), breaks: () => ({ amen: BREAKS.amen({ worn: 0.5 }) }),
  players: crew({ word: "run", tune: voice("ah", { level: -1, octave: 5, room: -8, echo: -11 }), bed: epiano({ level: -4, octave: 3, room: -11, cut: 160 }), other: bell("glass", { level: -5, octave: 6, room: -9, echo: -12 }), low: reese({ level: -4, open: 420, room: -60, echo: -60, duck: { by: "kick", under: 140, much: 0.7 } }) }),
  patterns: [
    { name: "night timetable", heat: 0.38, bed: busBed, other: "[-:12 g5:2 c6]*2 [-:12 eb6:2 c6]*2 [-:12 ab5:2 eb6]*2 [-:12 b5:2 d6]*2" },
    { name: "somebody on the top deck", heat: 0.42, move: { cuts: { level: [-9, -3] } }, bed: busBed, tune: busTune, amen: "-:64 [0:4 4 10 12]*3 4:2r2 4r4 4r8/ -:10", sweep: { cuts: [0.25, 0.8] } },
    { name: "doors open", heat: 1, air: HIT, bed: busBed, amen: "0:4 4:2 7:1 7 0:2 10 12:4 | 16:4 20:2 22 26:2 10 4 30 | 0:2 0 4 7:1 7 26:2 26 12 4r3 | 4 0 4r4 4 0 26 4'5 4'7 | 0:4 4:2 7:1 7 0:2 10 12:4 | 16:2 4 0:1 0 4:2 26 4< 4 4r2 | 0:2 4 4# 0 4 4# 0 4 | 4:2r2 4r3 4r4 4r6 4r8 4r12/ -:4", stomp: "X---------X-----X-----X---X-----", low: "c1:28~ g1:4 ab1:28~ c2:4 f1:28~ ab1:4 g1:16 b1", tune: busTune },
    { name: "nobody gets off", heat: 1, amen: "4:2 0 4 4 0 0 4 4r2 | 26 4 0 4 26:1 26 4:2 0 4r4 | 4:2 0 4 4 0 0 4 4r2 | 4:1 4 4 4 4,5 4,5 4,5 4,5 4,7 4,7 4,7 4,7 4:2r4 4 | 4:2 0 4 4 0 0 4 4r2 | 26 4 0 4 26:1 26 4:2 0 4r4 | 0:1 0 4:2 4 0:1 0 4:2 4 10 4 | 4:4r3 4:4r6 4:4r16\\ -:4", stomp: "X-----X---X---X-", low: "c1:6 -:2 c1:4 eb1 g1:6 -:2 c1:8 | ab1:6 -:2 ab1:4 c2 eb1:6 -:2 ab1:8 | f1:6 -:2 f1:4 ab1 c1:6 -:2 f1:8 | g1:6 -:2 g1:4 b1 d1:6 -:2 g1:8", other: "g6:2 eb6 c6 eb6 g6:8 -:16 | g6:2 eb6 c6 eb6 ab6:8 -:16 | ab6:2 f6 c6 f6 ab6:8 -:16 | g6:2 f6 d6 b5 g6:8 -:16", bed: "c3+g3+bb3+eb4:4 -:28 ab2+eb3+g3+c4:4 -:28 f3+ab3+c4+eb4:4 -:28 g3+b3+d4+f4:4 -:28" },
    { name: "the driver hums", heat: 0.34, tune: "g4:16 eb4:8 c4 | c5:16 bb4:8 g4 | ab4:16 g4:8 f4 | g4:32", bed: "c3+g3+bb3+eb4:16 -:16 ab2+eb3+g3+c4:16 -:16 f3+ab3+c4+eb4:16 -:16 g3+b3+d4+f4:16 -:16" },
    { name: "burning, on time", heat: 1, air: HIT, bed: busBed, tune: "g5:6 bb5:2 c6:8 | eb6:4 d6 c6:8 | c6:6 bb5:2 g5:8 | f5:4 eb5 c5:8 | ab5:6 c6:2 eb6:8 | d6:4 c6 ab5:8 | b5:6 d6:2 f6:8 | eb6:4 d6 c6:8", amen: "0:8 4:8 | 0:4 10 4:8 | 26:8 4:4 7:2 7 | 0:4 10 4:2 4r2 4r3 4r6 | 0:8 4:8 | 0:4 10 4:8 | 16:8 20:4 30 | 4:2r2 4r2 4r4 4r4 4:4r12/ -:4", stomp: "X---------------X---------X-----", low: "c1:32 ab1 f1 g1", other: "[c6:1 eb6 g6 eb6]*8 [c6 eb6 ab6 eb6]*8 [c6 f6 ab6 f6]*8 [b5 d6 g6 d6]*8" },
    { name: "terminus", heat: 0.34, bed: "c3+g3+bb3+eb4:32 ab2+eb3+g3+c4 c3+g3+c4+eb4:48 -:16", tune: "g4:6 bb4:2 c5:8 eb5:4 d5 c5:8 | c5:6 bb4:2 g4:24 | c4:40 -:24" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 5, 5, 1, 2, 3, 3, 4, 5, 3, 5, 3, 6],
};

export const MODULES = [letter, riot, box, chapel, teeth, ballet, dial, bus];
export default songs(MODULES);
