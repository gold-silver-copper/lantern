// Eight slow ones. A wall of saws that bows to the kick, three to five notes that one cannot get rid of, hats from another music, and somebody
// who sings from under the floor.
import { bell, choir, churchbell, cello, drums, epiano, harp, haze, lead, organ, piano, reese, saw, singer, stab, strings, sub808, supersaw, sweeps, theremin, voice, witch } from "../../../players/index.js";
import { echo, room } from "../../../music/index.js";
import { songs } from "../tracker.js";

const place = (seconds, size, dark, beats = 3 / 4) => () => ({ room: room({ seconds, size, dark, over: 200 }), cave: room({ seconds: 0.9, size: 0.5, dark: 0.4, over: 180 }), echo: echo({ beats, again: 0.5, dark: 0.6, into: { room: -9 } }) });
const saws = (level = -8, more = {}) => supersaw({ level, octave: 4, detune: 0.6, open: 3400, duck: { by: "kick", under: 1000, much: 0.85 }, cut: 160, room: -12, echo: -60, ...more });
const crew = ({ kit = "dusty", low, ...more }) => () => ({
  drums: drums(kit, { level: -2, press: 0.2, room: -60, cave: -11, echo: -60 }), tops: drums("tight", { level: -6, room: -22, echo: -24 }),
  low: low ?? sub808({ level: -4, drive: 3, ring: 2.4, glide: 0.13, grit: 1, room: -60, echo: -60, duck: { by: "kick", under: 140, much: 0.6 } }), air: sweeps({ level: -8, room: -8 }), ...more,
});
const COLUMNS = { hat: { by: "tops" }, low: { vel: 0.95 }, hook: { means: "speaks" }, ghost: { means: "aches" }, wall: { vel: 0.8 }, bed: { vel: 0.7 }, air: {} };
const master = { loud: 2, top: 0 };
const FELL = "boom:16 -:48", CLAP = "--------C-------";

// ---- 1. C sharp minor: four notes and a candle ----
const waxHook = "gs5:6 e5 cs5:4 | ds5:16 | gs5:6 e5 cs5:4 | b4:8 c5", waxWall = "cs4+e4+gs4:16 a3+cs4+e4 fs3+a3+cs4 gs3+c4+ds4";
const wax = {
  name: "Black Candle, White Wax", key: "c# minor", bpm: 120, columns: COLUMNS, master, desk: place(5, 2.2, 0.55),
  players: crew({ wall: saws(), hook: bell("dark", { level: 0, octave: 5, room: -7, echo: -11 }), ghost: voice("oo", { level: -3, octave: 4, room: -4, echo: -9 }) }),
  patterns: [
    { name: "a match", heat: 0.36, hook: waxHook },
    { name: "it takes", heat: 0.5, hook: waxHook, wall: waxWall, sweep: { wall: [0.2, 0.42] }, hat: "x---x---x---x-x-" },
    { name: "wait for it", heat: 0.52, hook: "[gs5:6 e5 cs5:4]*3 -:16", wall: "cs4+e4+gs4:16 a3+cs4+e4 gs3+c4+ds4 -", air: "rise:48 -:16", snare: "--------c-------c---c---c---c---c-c-c-c-cccccccc----------------", sweep: { wall: [0.4, 0.15] } },
    { name: "black", heat: 1, air: FELL, kick: "X---------X----- X-----X--------- X---------X---x- X-------x-X-----", snare: CLAP, hat: "x-x-x-x-x-x-x-x- x-x-x-3-x-x-22x- x-x-x-x-x-x-x-x- x-3-x-x-4-4-22--", low: "cs2:14 -:2 a1:14 -:2 fs1:14 -:2 gs1:10~ c2:6", wall: waxWall, hook: waxHook },
    { name: "white", heat: 1, kick: "X-----X---X----- X-----X-------x- X-----X---X---x- X-------x-X-X---", snare: "[--------C-------]*3 --------C----c--", hat: "x-x-2-x-x-x-3-x- x-x-x-3-x-x-22x- x-x-2-x-x-x-3-x- x-3-x-x-6-------", low: "cs2:6 -:2 cs2:6~ e2:2 a1:6 -:2 a1:8 fs1:6 -:2 fs1:6~ a1:2 gs1:10~ c2:6", wall: "cs4+e4+gs4+b4:16 a3+cs4+e4+gs4 fs3+a3+cs4+e4 gs3+c4+ds4+fs4", hook: waxHook, ghost: "e5:12 ds5:4 cs5:16 | a4:12 b4:4 c5:16" },
    { name: "somebody breathes on it", heat: 0.32, ghost: "gs4:24 e4:8 a4:16 gs4", wall: "cs4+e4+gs4:32 a3+cs4+fs4:16 gs3+c4+ds4", sweep: { wall: [0.12, 0.3] } },
    { name: "both ends", heat: 1, air: FELL, kick: "X-----X---X----- X--X--X-------x- X-----X---X---x- X--X----x-X-X-x-", snare: "--------C------- --------C----c-- --------C------- --------C---cccc", hat: "x-x-2-x-x-x-3-x- x-x-x-3-x-x-22x- x-x-2-x-x-x-3-x- x-3-x-x-6-------", low: "cs2:6 -:2 cs2:6~ e2:2 a1:6 -:2 a1:8 fs1:6 -:2 fs1:6~ a1:2 gs1:10~ c2:6", wall: "cs4+gs4+cs5+e5:16 a3+e4+a4+cs5 fs3+cs4+a4+cs5 gs3+ds4+gs4+c5", hook: "gs5+gs6:6 e5+e6 cs5+cs6:4 | ds5+ds6:16 | gs5+gs6:6 e5+e6 cs5+cs6:4 | b4+b5:8 c5+c6", ghost: "e5:12 ds5:4 cs5:16 | a5:12 gs5:4 ds5:16" },
  ],
  order: [0, 1, 2, 3, 4, 3, 4, 5, 5, 1, 2, 4, 6, 3, 6, 5, 2, 6, 6, 4, 0],
};

// ---- 2. F minor, very slow: an organ, and a girl in the pipes ----
const drainHook = "f4+c5:8 ab4 g4 e4 | f4:32", drainWall = "f3+ab3+c4:24 e3+g3+c4:8 db3+f3+ab3:24 c3+e3+g3:8";
const drain = {
  name: "Sister of the Drain", key: "f minor", bpm: 104, columns: COLUMNS, master, desk: place(6.5, 2.6, 0.6, 1),
  players: crew({ wall: saws(-9, { octave: 3, open: 2600 }), hook: organ("full", { level: -8, octave: 4, room: -7 }), ghost: singer("treble", { level: -2, octave: 5, room: -3, echo: -10 }), low: reese({ level: -4, open: 560, drive: 2.6, room: -60, echo: -60, duck: { by: "kick", under: 200, much: 0.8 } }) }),
  patterns: [
    { name: "the plughole", heat: 0.36, ghost: "c5:12 bb4:4 ab4:16 | g4:8 ab4 f4:16" },
    { name: "a congregation of one", heat: 0.46, hook: drainHook, ghost: "c5:12 bb4:4 ab4:16 | g4:8 ab4 f4:16" },
    { name: "the water stops", heat: 0.5, hook: "f4+c5:8 ab4 g4 e4 f4:8 ab4 -:16", air: "rise:48 -:16", hat: "x---x---x---x---x-x-x-x-x-x-x-x-xxxxxxxxxxxxxxxx----------------" },
    { name: "down", heat: 1, air: FELL, kick: "X------------x-- X-----X--------- X------------x-- X-----X-----x---", snare: CLAP, hat: "x-x-x-xxx-x-x-x- x-x-x-x-3-3-x-x-", low: "f1:24~ e1:8 db1:24 c1:8", wall: drainWall, hook: drainHook },
    { name: "down, and she answers", heat: 1, kick: "X------------x-- X-----X---x----- X------------x-- X-----X-----x-x-", snare: "[--------C-------]*3 --------C-----c-", hat: "x-x-x-xxx-x-2-x- x-x-x-x-3-3-x-x- x-x-x-xxx-x-2-x- x-x-4-x-6---3---", low: "f1:12 -:4 f1:8 e1 db1:12 -:4 db1:8 c1", wall: "f3+ab3+c4+f4:24 e3+g3+c4+e4:8 db3+f3+ab3+db4:24 c3+e3+g3+c4:8", hook: drainHook, ghost: "-:16 c5:8 db5 c5:12 bb4:4 g4:16" },
    { name: "hair", heat: 0.32, wall: "f3+ab3+c4:32 db3+f3+bb3", ghost: "ab4:24 bb4:8 c5:32", sweep: { wall: [0.15, 0.32] } },
    { name: "the whole house gurgles", heat: 1, air: FELL, kick: "X-----X------x-- X--X--X---x----- X-----X------x-- X--X--X-----xxxx", snare: "[--------C-------]*3 --------C---c-cc", hat: "x-x-2-xxx-x-2-x- x-x-x-x-3-3-x-x-", low: "f1:12 -:4 f1:8 e1 db1:12 -:4 db1:8 c1", wall: "f3+c4+f4+ab4:24 e3+c4+e4+g4:8 db3+ab3+db4+f4:24 c3+g3+c4+e4:8", hook: "f4+c5+f5:8 ab4+ab5 g4+g5 e4+e5 | f4+f5:16 ab4+ab5:8 g4+g5", ghost: "f5:12 eb5:4 c5:16 | db5:8 c5 e5:16" },
  ],
  order: [0, 1, 1, 2, 3, 4, 3, 4, 5, 5, 1, 2, 6, 4, 6, 6, 0],
};

// ---- 3. A minor: a piano on a tape that somebody keeps rewinding ----
const callHook = "e5:3 e5 c5:2 -:8 | e5:3 e5 d5:2 b4:8 | c5:3 c5 a4:2 -:8 | b4:3 c5 b4:2 gs4:8";
const call = {
  name: "Hex on the Answering Machine", key: "a minor", bpm: 136, columns: COLUMNS, master: { loud: 1.5, top: 0 }, desk: place(3.6, 1.7, 0.5, 3 / 4),
  players: crew({ kit: "wide", wall: saws(-9, { open: 4200 }), hook: piano({ level: 0, octave: 5, worn: 0.9, room: -10, echo: -11 }), ghost: witch({ level: -4, octave: 4, voiced: 0.45, room: -6, echo: -9 }), bed: haze("dark", { level: -9, octave: 3, attack: 0.6, release: 1.4, room: -7 }) }),
  patterns: [
    { name: "you have one message", heat: 0.36, hook: callHook },
    { name: "it is from you", heat: 0.48, hook: callHook, bed: "a3+c4+e4:16 g3+b3+e4 f3+a3+c4 e3+gs3+b3", ghost: "-:48 e4:8 -", hat: "----x-------x---" },
    { name: "rewind", heat: 0.52, hook: "[e5:3 e5 c5:2]*2 [e5:2 c5]*4 [e5:1 c5]*8 -:16", bed: "a3+c4+e4:16 f3+a3+d4 e3+gs3+d4 -", snare: "c-------c-------c---c---c---c---cccccccccccccccc----------------", air: "rise:48 -:16" },
    { name: "erase", heat: 1, air: FELL, kick: "X-------X-X----- X-------X------- X-------X-X----- X---X-----X---x-", snare: CLAP, hat: "x-xxx-x-x-xxx-x- x-xxx-x-3-3-22x- x-xxx-x-x-xxx-x- x-xxx-x-6---4---", low: "a1:10 -:2 a1:4 g1:10 -:2 g1:4 f1:10 -:2 f1:4 e1:8~ gs1", wall: "a3+c4+e4:16 g3+b3+e4 f3+a3+c4 e3+gs3+b3", hook: callHook },
    { name: "erase, erase", heat: 1, kick: "X-------X-X---x- X--x----X-----x- X-------X-X---x- X---X-----X-xx--", snare: "[--------C-------]*3 ----c---C-----cc", hat: "x-xxx-2-x-xxx-x- x-xxx-x-3-3-22x- x-xxx-2-x-xxx-x- x-3-x-3-8-------", low: "a1:4 a2:2 a1:4 -:2 a1:4 g1:4 g2:2 g1:4 -:2 g1:4 f1:4 f2:2 f1:4 -:2 f1:4 e1:8~ gs1", wall: "a3+c4+e4+a4:6 a3+c4+e4+a4 -:4 g3+b3+e4+g4:6 g3+b3+e4+g4 -:4 f3+a3+c4+f4:6 f3+a3+c4+f4 -:4 e3+gs3+b3+e4:6 e3+gs3+b3+e4 -:4", hook: callHook, ghost: "a4:12 -:4 b4:12 -:4 c5:12 -:4 b4:16" },
    { name: "the line is open", heat: 0.3, bed: "a3+c4+e4:32 f3+a3+c4:16 e3+gs3+b3", ghost: "e4:16 d4 c4 b3", hook: "-:12 e6:2 c6 -:12 e6:2 b5 -:12 c6:2 a5 -:16" },
    { name: "it calls back", heat: 1, air: FELL, kick: "X-------X-X---x- X--x----X-----x- X-------X-X---x- X---X-----X-xx--", snare: "--------C------- --------C----c-- --------C------- ----c---C---cccc", hat: "x-xxx-2-x-xxx-x- x-xxx-x-3-3-22x- x-xxx-2-x-xxx-x- x-3-x-3-8-------", low: "a1:10 -:2 a1:4 g1:10 -:2 g1:4 f1:10 -:2 f1:4 e1:8~ gs1", wall: "a3+e4+a4+c5:16 g3+e4+g4+b4 f3+c4+f4+a4 e3+b3+e4+gs4", hook: "e5+e6:3 e5+e6 c5+c6:2 -:8 | e5+e6:3 e5+e6 d5+d6:2 b4+b5:8 | c5+c6:3 c5+c6 a4+a5:2 -:8 | b4+b5:3 c5+c6 b4+b5:2 gs4+gs5:8", ghost: "a4:12 -:4 e5:12 -:4 c5:12 -:4 b4:16" },
  ],
  order: [0, 1, 1, 2, 3, 4, 3, 4, 5, 5, 1, 2, 6, 4, 6, 3, 5, 2, 6, 4, 6, 6, 0],
};

// ---- 4. E, with the low second: a machine that prays in sixteenths ----
const velvetHook = "[e4:1 b4 e5 b4 f5 b4 e5 b4]*2 [e4 c5 e5 c5 g5 c5 e5 c5]*2 [e4 a4 e5 a4 f5 a4 e5 a4]*2 [f4 a4 c5 a4 f5 a4 ds5 a4]*2";
const velvet = {
  name: "Velvet Abattoir", key: "e phrygian", bpm: 128, columns: { ...COLUMNS, hook: {} }, master, desk: place(3, 1.5, 0.45, 3 / 8),
  players: crew({ low: sub808({ level: -4, drive: 4, ring: 1.6, glide: 0.1, grit: 1.4, room: -60, echo: -60, duck: { by: "kick", under: 140, much: 0.6 } }), wall: stab("hoover", { level: -7, octave: 3, room: -9, release: 0.3 }), hook: lead({ shape: "square", voices: 2, level: -9, octave: 5, open: 3400, room: -13, echo: -14 }), ghost: choir({ singers: 3, vowel: "a", level: -4, octave: 4, room: -5 }) }),
  patterns: [
    { name: "the belt starts", heat: 0.42, hook: velvetHook, sweep: { hook: [0.3, 0.55] } },
    { name: "aprons", heat: 0.52, hook: velvetHook, ghost: "e4+b4:16 e4+c5 e4+a4 f4+a4", hat: "x---x---x---x---", sweep: { hook: [0.55, 0.65] } },
    { name: "the belt stops", heat: 0.54, hook: "[e4:1 b4 e5 b4 f5 b4 e5 b4]*4 [e4:1 b4 f5 b4]*4 -:16", ghost: "e4+b4:16 f4+c5 fs4+cs5 -", air: "rise:48 -:16", snare: "c---c---c---c---c-c-c-c-c-c-c-c-cccccccccccccccc----------------" },
    { name: "red", heat: 1, air: FELL, kick: "X-----X---X----- X-----X--------- X-----X---X----- X-----X---x-x---", snare: CLAP, hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-3-22x- x-x-x-x-x-x-x-x- x-2-x-2-x-6---x-", low: "e1:6 -:2 e1:4~ f1 e1:6 -:2 e1:8 e1:6 -:2 e1:4~ g1 f1:8 ds1", wall: "e3+b3:2 -:4 e3+b3:2 -:24 e3+b3:2 -:4 e3+b3:2 -:8 f3+c4:8 ds3+a3", hook: velvetHook },
    { name: "red, sung", heat: 1, kick: "X-----X---X---x- X-----X-------x- X-----X---X---x- X--X--X---x-x-x-", snare: "[--------C-------]*3 --------C--c--c-", hat: "x-x-2-x-x-x-x-x- x-x-x-x-x-3-22x- x-x-2-x-x-x-x-x- x-2-x-2-x-8-----", low: "e1:6 -:2 e1:4~ f1 e1:6 -:2 c2:8 a1:6 -:2 a1:4~ g1 f1:8 ds1", wall: "e3+b3:2 -:4 e3+b3:2 -:8 c3+g3:2 -:4 c3+g3:2 -:8 a3+e4:2 -:4 a3+e4:2 -:8 f3+c4:8 ds3+a3", hook: velvetHook, ghost: "e4+b4:16 g4+c5 a4+e5 a4+f5:8 a4+ds5" },
    { name: "the drain in the floor", heat: 0.32, ghost: "e4+g4+b4:32 f4+a4+c5:16 ds4+a4+b4", hook: "[e5:4 -]*4 [f5:4 -]*2 [ds5:4 -]*2", sweep: { hook: [0.4, 0.4] } },
    { name: "white tiles", heat: 1, air: FELL, kick: "X-----X---X---x- X-----X-------x- X-----X---X---x- X--X--X---x-xxxx", snare: "--------C------- --------C----c-- --------C------- --------C-cccccc", hat: "x-x-2-x-x-x-3-x- x-x-x-x-x-3-22x- x-x-2-x-x-x-3-x- x-2-x-2-x-8-----", low: "e1:6 -:2 e1:4~ f1 e1:6 -:2 c2:8 a1:6 -:2 a1:4~ g1 f1:8 ds1", wall: "e3+b3+e4:6 -:2 e3+b3+e4:6 -:2 c3+g3+c4:6 -:2 c3+g3+c4:6 -:2 a3+e4:6 -:2 a3+e4:6 -:2 f3+c4+f4:8 ds3+a3+b3", hook: "[e4:1 b4 e5 b4 f5 b4 e6 b4]*2 [e4 c5 e5 c5 g5 c5 e6 c5]*2 [e4 a4 e5 a4 f5 a4 e6 a4]*2 [f4 a4 c5 a4 f5 a4 ds6 a4]*2", ghost: "e5+b5:16 e5+c6 e5+a5 f5+a5:8 ds5+a5" },
  ],
  order: [0, 1, 1, 2, 3, 4, 3, 4, 5, 5, 1, 2, 6, 3, 6, 4, 5, 2, 6, 6, 4, 0],
};

// ---- 5. D minor: a harp under water, and the one who fell in ----
const brideHook = "d4:4 a4 f5 a4 bb3:4 f4 d5 f4 g3:4 d4 bb4 d4 a3:4 e4 cs5 e4", brideTune = "a4:12 f4:4 d5:16 | bb4:12 a4:4 cs5:8 e5";
const bride = {
  name: "Karaoke for the Drowned Bride", key: "d minor", bpm: 112, columns: { ...COLUMNS, hook: { means: "shines" } }, master: { loud: 0.5, top: 0 }, desk: place(5.5, 2.4, 0.5, 1 / 2),
  players: crew({ wall: saws(-8, { open: 3000 }), hook: harp({ level: 1, octave: 4, room: -7, echo: -12 }), ghost: singer("soprano", { level: -1, octave: 5, room: -4, echo: -10 }), bed: strings("cello", { players: 5, level: -8, octave: 3, room: -6, cut: 170 }) }),
  patterns: [
    { name: "the first verse", heat: 0.34, hook: brideHook },
    { name: "she has the microphone", heat: 0.46, hook: brideHook, ghost: brideTune, bed: "d3+a3:16 bb2+f3 g2+d3 a2+e3" },
    { name: "she breathes in", heat: 0.5, hook: "[d4:2 a4 f5 a4]*4 [d4:1 a4 f5 a4]*4 -:16", bed: "d3+a3:16 e3+bb3 cs3+a3 -", hat: "x---x---x---x---x-x-x-x-x-x-x-x-xxxxxxxxxxxxxxxx----------------", air: "rise:48 -:16" },
    { name: "the chorus", heat: 1, air: FELL, kick: "X---------x----- X---X---------x- X---------x----- X---X-----x-x---", snare: CLAP, hat: "x-x-x-3-x-x-x-x- x-x-x-3-x-x-22-- x-x-x-3-x-x-x-x- x-x-4-x-3-3-2-2-", low: "d2:12~ a1:4 bb1:14 -:2 g1:12~ f1:4 a1:14 -:2", wall: "d4+f4+a4:16 bb3+d4+f4 g3+bb3+d4 a3+cs4+e4", hook: brideHook, ghost: brideTune },
    { name: "the chorus, everybody", heat: 1, kick: "X---------x---x- X---X-----x---x- X---------x---x- X---X-----x-xx--", snare: "[--------C-------]*3 --------C---c-c-", hat: "x-2-x-3-x-x-x-x- x-x-x-3-x-x-22-- x-2-x-3-x-x-x-x- x-x-4-x-6---2-2-", low: "d2:12~ a1:4 bb1:14 -:2 g1:12~ f1:4 a1:14 -:2", wall: "d4+f4+a4+d5:16 bb3+d4+f4+bb4 g3+bb3+d4+g4 a3+cs4+e4+a4", hook: "[d5:1 a4 f5 a4]*4 [bb4 f4 d5 f4]*4 [g4 d4 bb4 d4]*4 [a4 e4 cs5 e4]*4", ghost: "d5:12 e5:4 f5:16 | g5:12 f5:4 e5:16" },
    { name: "the words run out", heat: 0.3, bed: "d3+a3+f4:32 g2+d3+bb3:16 a2+e3+cs4", ghost: "f4:24 e4:8 d4:16 cs4", hook: "d5:8 -:24 bb4:8 -:8 a4:8 -:8" },
  ],
  order: [0, 1, 1, 2, 3, 4, 3, 5, 5, 1, 2, 4, 3, 4, 5, 2, 4, 4, 0],
};

// ---- 6. G minor, the fastest: a rave remembered by somebody who died there ----
const staticHook = "g4+bb4+d5:3 -:3 g4+bb4+d5:2 -:8 | eb4+g4+bb4:3 -:3 eb4+g4+bb4:2 -:8 | c4+eb4+g4:3 -:3 c4+eb4+g4:2 -:4 eb4+g4+c5:4 | d4+fs4+a4:3 -:3 d4+fs4+a4:2 -:4 fs4+a4+d5:4";
const saint = {
  name: "Saint of Static", key: "g minor", bpm: 140, columns: { ...COLUMNS, hook: {} }, master, desk: place(4, 2, 0.45, 3 / 4),
  players: crew({ kit: "machine", wall: saws(-10, { open: 5000, octave: 4 }), hook: stab("rave", { level: -3, octave: 4, room: -8, echo: -9, release: 0.2 }), ghost: theremin({ level: -4, octave: 5, room: -6, echo: -12 }), bed: haze("glass", { level: -9, octave: 4, room: -6, attack: 1, release: 2 }) }),
  patterns: [
    { name: "through the wall", heat: 0.44, hook: staticHook, sweep: { hook: [0.25, 0.4] } },
    { name: "the queue", heat: 0.5, hook: staticHook, bed: "g3+bb3+d4:16 eb3+g3+bb3 c4+eb4+g4 d4+fs4+a4", hat: "--x---x---x---x-", sweep: { hook: [0.4, 0.6] } },
    { name: "lights", heat: 0.55, hook: "[g4+bb4+d5:2 -]*4 [a4+c5+eb5:2 -]*4 [bb4+d5+g5:1 -]*8 -:16", snare: "c---c---c---c---c-c-c-c-c-c-c-c-cccccccccccccccc----------------", air: "rise:48 -:16", bed: "g3+bb3+d4:48 -:16", sweep: { hook: [0.3, 0.9] } },
    { name: "halo", heat: 1, air: FELL, kick: "X-----------X--- X-------X------- X-----------X--- X-------X-----x-", snare: CLAP, hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-2-3-x- x-x-x-x-x-x-x-x- x-x-3-x-4-4-22--", low: "g1:12~ d2:4 eb2:8~ eb1 c2:12~ g1:4 d2:8~ d1", wall: "g3+d4+g4+bb4:16 eb4+g4+bb4 c4+eb4+g4 d4+fs4+a4", hook: staticHook },
    { name: "halo, cracked", heat: 1, kick: "X-----X-----X--- X-------X-----x- X-----X-----X--- X--X----X---x-x-", snare: "[--------C-------]*3 --------C--c-c-c", hat: "x-x-2-x-x-x-x-x- x-x-x-x-x-2-3-x- x-x-2-x-x-x-x-x- x-x-3-x-8-------", low: "g1:12~ d2:4 eb2:8~ eb1 c2:12~ g1:4 d2:8~ d1", wall: "g3+d4+g4+bb4:16 eb4+g4+bb4+eb5 c4+eb4+g4+c5 d4+fs4+a4+d5", hook: staticHook, ghost: "d5:12 c5:4 bb4:16 | g5:12 eb5:4 fs5:16" },
    { name: "six in the morning", heat: 0.32, bed: "g3+bb3+d4:32 eb3+g3+c4:16 d3+a3+c4", ghost: "bb4:16 a4 g4 fs4" },
    { name: "everyone he saved", heat: 1, air: FELL, kick: "X-----X-----X--- X-X-----X-----x- X-----X-----X--- X--X--X-X---x-x-", snare: "--------C------- --------C-----c- --------C------- --------C-c-cccc", hat: "x-x-2-x-x-x-3-x- x-x-x-x-x-2-3-x- x-x-2-x-x-x-3-x- x-x-3-x-8-------", low: "g1:12~ d2:4 eb2:8~ eb1 c2:12~ g1:4 d2:8~ d1", wall: "g3+d4+g4+bb4+d5:16 eb4+g4+bb4+eb5 c4+g4+c5+eb5 d4+a4+d5+fs5", hook: "g4+bb4+d5+g5:3 -:3 g4+bb4+d5+g5:2 -:8 | eb4+g4+bb4+eb5:3 -:3 eb4+g4+bb4+eb5:2 -:8 | c4+eb4+g4+c5:3 -:3 c4+eb4+g4+c5:2 -:4 eb4+g4+c5+eb5:4 | d4+fs4+a4+d5:3 -:3 d4+fs4+a4+d5:2 -:4 fs4+a4+d5+fs5:4", ghost: "g5:12 a5:4 bb5:16 | c6:12 bb5:4 a5:16" },
  ],
  order: [0, 0, 1, 2, 3, 4, 3, 4, 5, 5, 1, 2, 6, 4, 6, 3, 5, 2, 6, 4, 6, 6, 1, 0],
};

// ---- 7. B minor, the slowest: a saw, moths, one lamp ----
const mothHook = "fs5:16 d5:8 cs5 | b4:24 cs5:8 | d5:16 e5:8 d5 | as4:32", mothWall = "b3+d4+fs4:32 g3+b3+d4 e3+g3+b3 fs3+as3+cs4";
const moth = {
  name: "Moth Season", key: "b minor", bpm: 100, columns: { ...COLUMNS, hook: { means: "sings" } }, master, desk: place(7, 2.8, 0.55, 3 / 4),
  players: crew({ kit: "dusty", wall: saws(-8, { open: 2800, octave: 3, detune: 0.7 }), hook: saw({ level: -1, octave: 5, room: -5, echo: -13 }), ghost: voice("oh", { level: -4, octave: 4, room: -5, echo: -9 }), bed: epiano({ level: -4, octave: 4, room: -8, tremolo: 0.6 }) }),
  patterns: [
    { name: "a lamp", heat: 0.34, bars: 8, bed: "[b4:2 fs4 d5 fs4]*4 [b4 g4 d5 g4]*4 [b4 g4 e5 g4]*4 [as4 fs4 cs5 fs4]*4" },
    { name: "the first of them", heat: 0.44, bars: 8, bed: "[b4:2 fs4 d5 fs4]*4 [b4 g4 d5 g4]*4 [b4 g4 e5 g4]*4 [as4 fs4 cs5 fs4]*2 -:16", hook: mothHook, wall: "b3+d4+fs4:32 g3+b3+d4 e3+g3+b3 fs3+as3+cs4:16 -", sweep: { wall: [0.12, 0.4] }, air: "-:64 rise:48 -:16" },
    { name: "wings", heat: 1, bars: 8, air: "boom:16 -:112", kick: "X-----------x--- X-----X-------x- X-----------x--- X-----X---x-----", snare: CLAP, hat: "x-x-x-x-x-xxx-x- x-x-x-3-x-x-x-22 x-x-x-x-x-xxx-x- x-x-3-3-x-x-4-4-", low: "b1:28~ a1:4 g1:28~ fs1:4 e1:28~ fs1:4 fs1:24~ as1:8", wall: mothWall, hook: mothHook },
    { name: "dust off them", heat: 1, bars: 8, kick: "X-----X-----x--- X-----X-------x- X-----X-----x--- X--X--X---x-x---", snare: "[--------C-------]*3 --------C----c--", hat: "x-x-2-x-x-xxx-x- x-x-x-3-x-x-x-22 x-x-2-x-x-xxx-x- x-x-3-3-x-x-8---", low: "b1:12 -:4 b1:12~ a1:4 g1:12 -:4 g1:12~ fs1:4 e1:12 -:4 e1:12~ g1:4 fs1:24~ as1:8", wall: "b3+d4+fs4+b4:32 g3+b3+d4+g4 e3+g3+b3+e4 fs3+as3+cs4+fs4", hook: mothHook, ghost: "-:16 b4:16 -:16 d5:16 -:16 e5:16 fs5:24 -:8" },
    { name: "it flickers", heat: 0.3, bars: 8, bed: "b4:8 -:24 g4:8 -:24 e4:8 -:24 fs4:8 -:24", ghost: "d4:32 b3 e4 cs4" },
  ],
  order: [0, 1, 2, 3, 4, 1, 3, 2, 3, 3, 0],
};

// ---- 8. F sharp minor: a bell in a corridor that is longer than the house ----
const hallHook = "fs4:8 cs5 | a4 gs4 | fs4 d5 | cs5:16", hallWall = "fs3+a3+cs4:16 e3+a3+cs4 d3+fs3+b3 cs3+f3+gs3";
const antlers = {
  name: "Antlers in the Hallway", key: "f# minor", bpm: 124, columns: COLUMNS, master: { loud: 1.5, top: 0 }, desk: place(6, 2.5, 0.4, 3 / 4),
  players: crew({ kit: "tight", low: reese({ level: -4, open: 700, drive: 3, room: -60, echo: -60, duck: { by: "kick", under: 220, much: 0.8 } }), wall: saws(-9, { octave: 3, open: 3600, attack: 0.02 }), hook: churchbell({ level: -3, octave: 4, room: -7, echo: -18 }), ghost: cello({ level: -1, octave: 4, room: -5, echo: -14 }), bed: choir({ parts: ["tenor", "bass"], singers: 3, vowel: "o", level: -4, octave: 3, room: -5 }) }),
  patterns: [
    { name: "the bell", heat: 0.36, hook: hallHook },
    { name: "men along the wall", heat: 0.46, hook: hallHook, bed: "fs3+cs4:32 d3+a3:16 cs3+gs3", hat: "x-------x---x---" },
    { name: "the last door", heat: 0.5, bed: "fs3+cs4:16 g3+d4 gs3+d4 -", hook: "fs4:8 cs5 fs4 cs5 fs4 d5 -:16", air: "rise:48 -:16", snare: "c-------c-------c---c---c---c---cccccccc22222222----------------" },
    { name: "it is behind you", heat: 1, air: FELL, kick: "X-------x-X----- X-----X---x----- X-------x-X----- X-----X---X-x---", snare: CLAP, hat: "x-x-x-x-x-x-x-x- x-3-x-3-x-x-2-2- x-x-x-x-x-x-x-x- x-3-x-3-4-4-4-4-", low: "fs1:14 -:2 a1:14 -:2 d1:14 -:2 cs1:8~ f1", wall: hallWall, hook: hallHook },
    { name: "do not run", heat: 1, kick: "X---X---x-X---x- X-----X---x---x- X---X---x-X---x- X-----X---X-xxx-", snare: "[--------C-------]*3 ----c---C---c-cc", hat: "x-x-2-x-x-x-2-x- x-3-x-3-x-x-2-2- x-x-2-x-x-x-2-x- x-3-x-3-8---8---", low: "fs1:4 -:2 fs1:4 -:2 fs1:4 a1 -:2 a1:4 -:2 a1:4 d1 -:2 d1:4 -:2 d1:4 cs1:8~ f1", wall: "fs3+a3+cs4+fs4:16 e3+a3+cs4+e4 d3+fs3+b3+d4 cs3+f3+gs3+cs4", hook: hallHook, ghost: "cs5:12 b4:4 a4:16 | fs5:12 e5:4 cs5:16" },
    { name: "wallpaper", heat: 0.32, bed: "fs3+cs4:16 e3+b3 d3+a3 cs3+gs3", ghost: "a4:24 gs4:8 fs4:16 f4" },
    { name: "the whole herd", heat: 1, air: FELL, kick: "X---X---x-X---x- X-X---X---x---x- X---X---x-X---x- X-X---X-X-X-xxxx", snare: "--------C------- --------C-----c- --------C------- ----c---C-cccccc", hat: "x-x-2-x-x-x-2-x- x-3-x-3-x-x-2-2- x-x-2-x-x-x-2-x- x-3-x-3-8-------", low: "fs1:4 -:2 fs1:4 -:2 fs1:4 a1 -:2 a1:4 -:2 a1:4 d1 -:2 d1:4 -:2 d1:4 cs1:8~ f1", wall: "fs3+cs4+fs4+a4:16 e3+cs4+e4+a4 d3+b3+d4+fs4 cs3+gs3+cs4+f4", hook: "fs4+fs5:8 cs5+cs6 | a4+a5 gs4+gs5 | fs4+fs5 d5+d6 | cs5+cs6:16", bed: "fs3+cs4:16 a3+e4 b3+fs4 cs4+gs4", ghost: "cs5:12 b4:4 a4:16 | fs5:12 gs5:4 f5:16" },
  ],
  order: [0, 1, 1, 2, 3, 4, 3, 4, 5, 5, 1, 2, 6, 4, 6, 3, 5, 2, 6, 6, 0],
};

export const MODULES = [wax, drain, call, velvet, bride, saint, moth, antlers];
export default songs(MODULES);
