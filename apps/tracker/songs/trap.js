// Eight beats. A loop of four bars one goes home with, an 808 that is a tune of its own, a clap on three, and hats that only roll where a line turns.
import { bell, choir, clean, drums, epiano, flute, harp, haze, lead, musicbox, piano, pluck, shout, strings, sub808, supersaw, sweeps, vibraphone, voice } from "../../../players/index.js";
import { echo, room } from "../../../music/index.js";
import { songs } from "../tracker.js";

const CLAP = "--------C-------";
const place = (seconds, size, dark, beats = 3 / 4) => () => ({ room: room({ seconds, size, dark, over: 220 }), echo: echo({ beats, again: 0.36, dark: 0.55, into: { room: -12 } }) });
const crew = ({ kit = "tight", low = {}, word = "yeah", who = "man", ...more }) => () => ({
  drums: drums(kit, { level: -3, press: 0.35, room: -26, echo: -60 }), low: sub808({ level: -4, drive: 2.6, grit: 1.15, ring: 1.8, glide: 0.06, room: -60, echo: -60, duck: { by: "kick", under: 120, much: 0.5 }, ...low }),
  yo: shout(word, { who, level: -9, room: -14, echo: -8 }), air: sweeps({ level: -8, room: -14 }), ...more,
});
const COLUMNS = { low: { vel: 0.95 }, hook: { means: "shines" }, answer: { means: "sings" }, bed: { vel: 0.7 }, yo: {}, air: {} };
const master = { loud: 1, top: 1.5 };
const DROP = { air: "boom:16 -:48" };

// ---- 1. E minor, a dark bell; the last bar leans on the raised seventh ----
const lotHook = "e5:3 g5 fs5:2 e5:4 b4 | e5:3 g5 b5:2 a5:4 fs5 | e5:3 g5 fs5:2 e5:4 c5 | ds5:6 b4 -:4", lotLow = "e1:6 -:4 e1 -:2 | e1:3 -:3 e1:6~ g1:4 | c2:7 -:3 c2:4~ g1:2 | b1:6 -:2 b1:4~ a1:2~ g1";
const lot = {
  name: "Cathedral Parking Lot", key: "e minor", bpm: 140, columns: COLUMNS, master, desk: place(2.4, 1.3, 0.5),
  players: crew({ word: "ay", hook: bell("dark", { level: -2, octave: 5, echo: -12, room: -12 }), answer: flute({ level: -5, octave: 5, echo: -10, room: -9 }), bed: strings("cello", { players: 5, level: -11, octave: 3, room: -9, cut: 180 }) }),
  patterns: [
    { name: "across the lot", heat: 0.4, hook: lotHook, sweep: { hook: [0.45, 0.8] } },
    { name: "engines off", heat: 0.45, hook: lotHook.replace("ds5:6 b4 -:4", "ds5:6 b4:4 -:6"), bed: "e3+g3+b3:32 c3+e3+g3:16 b2+ds3+fs3:10 -:6", hat: "x---x---x---x---x---x---x---x---x---x---x---x---x---x---x-------", snare: CLAP },
    { name: "in", heat: 1, ...DROP, kick: "X---------X----- X-----X---x----- X---------X---X- X-------X-----x-", snare: CLAP, hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-x-2-2- x-x-x-x-x-x-x-x- x-x-3-x-x-22x-33", low: lotLow, hook: lotHook, bed: "e3+b3:32 c3+g3:16 b2+fs3" },
    { name: "in, and somebody over it", heat: 1, kick: "X---------X----- X-----X---x---x- X---------X---X- X-------X-x---x-", snare: "--------C------- --------C------- --------C------- --------C-----cc", hat: "x-x-2-x-x-x-x-x- x-x-x-3-x-x-2-2- x-x-2-x-x-x-x-x- x-2-x-4-x-22x---", low: lotLow, hook: lotHook, answer: "-:8 b5:8 g5:12 fs5:4 | e5:16 fs5:6 ds5:6 b4:4", yo: "-:12 e3:4 -:28 e3:4 -:16", bed: "e3+b3:32 c3+g3:16 b2+fs3" },
    { name: "only the floor", heat: 0.88, kick: "X---------X----- X-----X---x----- X---------X---X- X-------X-----x-", snare: CLAP, hat: "x--x--x-x--x--x- x--x--x-x-x-2-2- x--x--x-x--x--x- x--x--x-3---3---", perc: "------r------R-- ------r---r-----", low: lotLow, yo: "-:4 e3:4 -:24 g3:4 -:4 e3:4 -:20", hook: "-:48 ds5:3 b4 fs4:2 ds4:8" },
    { name: "a window", heat: 0.32, answer: "e5:12 g5:4 fs5:12 b5:4 | a5:12 g5:4 fs5:8 ds5:8", bed: "e3+g3+b3:16 e3+a3+b3 c3+e3+a3 b2+ds3+a3" },
    { name: "wait", heat: 0.55, hook: "[e5:3 g5 fs5:2 e5:4 b4]*2 [e5:2 fs5]*4 e5:2 fs5 -:12", snare: "c---c---c---c--- c---c---c---c--- c-c-c-c-c-c-c-c- ccc2------------", air: "rise:52 -:12", sweep: { hook: [0.9, 0.35] } },
    { name: "everybody", heat: 1, ...DROP, kick: "X-----x---X----- X-----X---x---x- X-----x---X---X- X--x----X-x---x-", snare: "--------C------- --------C----c-- --------C------- --------C---cccc", hat: "x-2-x-x-3-x-x-x- x-x-2-x-x-4-2-2- x-2-x-x-3-x-x-x- x-2-x-4-3-22----", low: "e1:6 -:4 e1:4~ e2:2 | e1:3 -:3 e1:6~ g1:4 | c2:7 -:3 c2:4~ g1:2 | b1:6 -:2 b1:4~ a1:2~ g1", hook: "e5+e6:3 g5+g6 fs5+fs6:2 e5+e6:4 b4+b5 | e5+e6:3 g5+g6 b5+b6:2 a5+a6:4 fs5+fs6 | e5+e6:3 g5+g6 fs5+fs6:2 e5+e6:4 c5+c6 | ds5+ds6:6 b4+b5 -:4", answer: "-:8 b5:8 g5:12 fs5:4 | e5:16 fs5:6 ds5:6 b4:4", yo: "e3:4 -:28 e3:4 -:28", bed: "e3+g3+b3:32 c3+e3+g3:16 b2+ds3+fs3" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 4, 5, 6, 2, 3, 4, 4, 5, 5, 6, 7, 7, 3, 7, 4, 0],
};

// ---- 2. G minor, a piano that keeps falling down the same stairs ----
const stairs = "g5:2 bb4 d5 g5 f5 bb4 d5 f5 | eb5 g4 bb4 eb5 d5 g4 bb4 d5 | c5 eb4 g4 c5 eb5 c5 g4 eb4 | d5 a4 fs4 a4 d5:4 -", stairsLow = "g1:8 -:2 g1:4 bb1:2 | eb1:8 -:2 eb1:4~ g1:2 | c2:6 -:4 c2:4~ eb2:2 | d2:4 -:2 d2:4~ a1:4 fs1:2";
const glass = {
  name: "Stairs Made of Glass", key: "g minor", bpm: 146, columns: COLUMNS, master, desk: place(1.6, 0.9, 0.45, 1 / 2),
  players: crew({ word: "what", low: { drive: 3.2, ring: 1.4 }, hook: piano({ level: -1, octave: 5, room: -14, echo: -20 }), answer: voice("oo", { level: -6, octave: 5, room: -8, echo: -10 }), bed: haze("dark", { level: -12, octave: 3, cut: 200, room: -10 }) }),
  patterns: [
    { name: "the stairs", heat: 0.42, hook: stairs },
    { name: "somebody follows", heat: 0.5, hook: stairs, bed: "g3+bb3+d4:16 g3+bb3+eb4 g3+c4+eb4 fs3+a3+d4:12 -:4", snare: "[--------S-------]*3 --------S-S-----", hat: "x---x---x---x--- x---x---x---x--- x-x-x-x-x-x-x-x- x-x-x-x-x-------" },
    { name: "down", heat: 1, ...DROP, kick: "X-------X-X---x- X-------X-x----- X-----X---X---x- X---X-----X--x--", snare: CLAP, hat: "x-xxx-x-x-xxx-x- x-xxx-x-x-x-2222 x-xxx-x-x-xxx-x- x-xxx-3-x-22--33", low: stairsLow, hook: stairs, bed: "g3+d4:16 g3+eb4 g3+c4 fs3+d4" },
    { name: "down, with a ghost", heat: 1, kick: "X-------X-X---x- X--x----X-x----- X-----X---X---x- X---X-----X-xx--", snare: "[--------C-------]*3 ----c---C--c----", hat: "x-xxx-x-3-xxx-x- x-xxx-x-x-4-2222 x-xxx-x-x-xxx-2- x-xxx-3-x-22----", low: stairsLow, hook: stairs, answer: "d5:14 f5:2 g5:16 | eb5:12 d5:2 c5 d5:16", bed: "g3+d4:16 g3+eb4 g3+c4 fs3+d4" },
    { name: "the cellar", heat: 0.86, kick: "X-------X-X---x- X-------X-x----- X-----X---X---x- X---X-----X--x--", snare: CLAP, hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-x-2-2- x-x-x-x-x-x-x-x- x-x-x-x-3-3-6---", perc: "---r--r--------- ---r--r-------R-", low: "g1:4~ g2 g1:2 -:6 | eb1:8~ eb2:4 eb1:4 | c2:6~ c1:4 c2:4~ eb2:2 | d2:4 -:2 d2:4~ a1:4 fs1:2", yo: "-:14 g3:2 -:30 g3:2 g3 g3 -:12" },
    { name: "landing", heat: 0.34, answer: "bb4:16 g4:8 bb4 | c5:16 a4:8 d5", bed: "g3+bb3+d4:32 eb3+g3+c4:16 d3+fs3+a3", hook: "g4:4 d4 bb3 d4 g4:4 eb4 bb3 eb4 g4:4 eb4 c4 eb4 fs4:4 d4 a3:8" },
    { name: "one, two", heat: 0.58, hook: "[g5:2 bb4 d5 g5]*4 [g5:2 d5]*4 [g5:1 -]*4 -:8", snare: "c-------c------- c---c---c---c--- c-c-c-c-c-c-c-c- cccccccc--------", air: "rise:56 -:8", sweep: { hook: [1, 0.4] } },
    { name: "all the way down", heat: 1, ...DROP, kick: "X-------X-X---x- X--x----X-x----- X-----X---X---x- X---X-----X-xx--", snare: "--------C------- --------C------- --------C------- ----c---C--c-ccc", hat: "2-xxx-x-3-xxx-x- x-xxx-2-x-4-2222 2-xxx-x-3-xxx-2- x-xxx-3-x-22----", low: stairsLow, hook: "g5+g6:2 bb4 d5 g5+g6 f5+f6 bb4 d5 f5 | eb5+eb6 g4 bb4 eb5 d5+d6 g4 bb4 d5 | c5+c6 eb4 g4 c5 eb5+eb6 c5 g4 eb4 | d5+d6 a4 fs4 a4 d5+d6:4 -", answer: "d6:14 c6:2 bb5:16 | g5:12 a5:2 bb5 a5:16", bed: "g3+bb3+d4:16 g3+bb3+eb4 g3+c4+eb4 fs3+a3+d4", yo: "g3:4 -:60" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 5, 6, 2, 3, 4, 4, 5, 6, 7, 7, 3, 7, 4, 4, 5, 6, 7, 0],
};

// ---- 3. F minor, boys who sing one word, and room about it ----
const vowHook = "f4+c5:6 ab4+eb5:4 g4+d5:6 | f4+c5:12 -:4 | db4+ab4:6 f4+c5:4 eb4+bb4:6 | c4+g4:12 -:4", vowLow = "f1:10 -:2 f1:4 | f1:3 -:3 f1:6~ ab1:4 | db2:10 -:2 db2:4~ | c2:6~ bb1:2~ ab1:4~ g1";
const vow = {
  name: "Vow of Silence", key: "f minor", bpm: 134, columns: { ...COLUMNS, hook: { means: "breathes" } }, master, desk: place(3.6, 2.2, 0.45, 1),
  players: crew({ kit: "wide", word: "hey", low: { ring: 2.6, drive: 2.2 }, hook: choir({ parts: ["alto", "tenor"], singers: 3, vowel: "o", level: -1, octave: 4, room: -7, echo: -16 }), answer: harp({ level: -3, octave: 5, echo: -11, room: -10 }), bed: haze("glass", { level: -15, octave: 4, room: -8, cut: 220 }) }),
  patterns: [
    { name: "they stand up", heat: 0.38, hook: vowHook },
    { name: "a harp", heat: 0.46, hook: vowHook, answer: "-:8 c6:2 ab5 f5 c5 | -:8 ab4:2 c5 f5 c5 | -:8 ab5:2 f5 db5 ab4 | -:8 g5:2 eb5 c5 g4", hat: "----x-------x---", snare: CLAP },
    { name: "the vow", heat: 1, ...DROP, kick: "X-----------X--- X-----X--------- X-----------X-x- X-----------x---", snare: CLAP, hat: "x---x-x-x---x-x- x---x-x-x-x-3-3- x---x-x-x---x-x- x---x-x-2-2-3-6-", low: vowLow, hook: vowHook, bed: "c5+f5:32 ab4+db5:16 g4+c5" },
    { name: "the vow, plucked", heat: 1, kick: "X-----------X--- X-----X-------x- X-----------X-x- X-----X-----x---", snare: "[--------C-------]*3 --------C--c--c-", hat: "x-x-x-x-x-2-x-x- x-x-x-x-x-x-3-3- x-x-x-x-x-2-x-x- x-x-2-x-4---6---", low: vowLow, hook: vowHook, answer: "f5:2 ab5 c6 ab5 f5 ab5 c6 eb6 c6 ab5 f5 ab5 c6:8 | f5:2 ab5 db6 ab5 f5 ab5 db6 f6 eb6 c6 g5 c6 eb6:8", bed: "c5+f5:32 ab4+db5:16 g4+c5" },
    { name: "nobody speaks", heat: 0.85, kick: "X-----------X--- X-----X--------- X-----------X-x- X-----------x---", snare: CLAP, hat: "x---x---x---x--- x---x---x---3-3-", perc: "--s---s---s---s-", low: vowLow, yo: "-:28 f3:4 -:28 f3:4" },
    { name: "breath", heat: 0.3, answer: "f5:4 c5 ab4 c5 eb5 c5 ab4 c5 db5 ab4 f4 ab4 c5 g4 e4 g4", bed: "ab4+c5+f5:32 ab4+db5+f5:16 g4+c5+e5" },
    { name: "it is broken", heat: 0.56, hook: "f4+c5:16 g4+d5 ab4+eb5 g4+c5:8 -", snare: "c-------c-------c---c---c---c---c-c-c-c-c-c-c-c-cccccccc--------", air: "rise:56 -:8", sweep: { hook: [0.5, 1] } },
    { name: "all of them", heat: 1, ...DROP, kick: "X-----x-----X--- X-----X-------x- X-----x-----X-x- X-----X---x-x---", snare: "--------C------- --------C-----c- --------C------- --------C--ccccc", hat: "x-2-x-x-x-2-x-x- x-x-3-x-x-x-3-3- x-2-x-x-x-2-x-x- x-x-2-x-4------- ", low: vowLow, hook: "f4+c5+f5:6 ab4+eb5+ab5:4 g4+d5+g5:6 | f4+c5+f5:12 -:4 | db4+ab4+db5:6 f4+c5+f5:4 eb4+bb4+eb5:6 | c4+g4+c5:12 -:4", answer: "f5:2 ab5 c6 ab5 f5 ab5 c6 eb6 c6 ab5 f5 ab5 c6:8 | f5:2 ab5 db6 ab5 f5 ab5 db6 f6 eb6 c6 g5 c6 eb6:8", bed: "c5+f5:32 ab4+db5:16 g4+c5", yo: "-:28 f3:4 -:32" },
  ],
  order: [0, 1, 2, 2, 3, 3, 4, 5, 6, 2, 3, 4, 4, 5, 6, 7, 7, 3, 7, 4, 5, 0],
};

// ---- 4. A major that is sad about it: electric piano, a bell for every wish ----
const wishBed = "a3+cs4+e4+gs4:12 -:4 gs3+b3+ds4+fs4:12 -:4 fs3+a3+cs4+e4:12 -:4 d3+fs3+a3+cs4:10 e3+gs3+b3+d4:6", wishHook = "cs6:6 b5:2 gs5:4 e5 | -:4 fs5 gs5 b5 | a5:6 gs5:2 e5:4 cs5 | -:2 d5 fs5 a5 gs5:4 b5", wishLow = "a1:7 -:3 a1:4 -:2 | gs1:7 -:3 gs1:4~ e1:2 | fs1:7 -:3 fs1:4 -:2 | d2:8 -:2 e2:4~ e1:2";
const wish = {
  name: "Snow on the Charger", key: "a major", bpm: 150, columns: COLUMNS, master: { loud: 1, top: 1 }, desk: place(1.9, 1, 0.35, 3 / 4),
  players: crew({ word: "woo", who: "woman", low: { drive: 1.8, ring: 1.6, grit: 0.8 }, hook: bell("glass", { level: -3, octave: 5, echo: -13, room: -12 }), answer: lead({ shape: "square", voices: 2, level: -10, octave: 5, open: 3600, echo: -9, room: -12 }), bed: epiano({ level: -6, octave: 3, room: -13, cut: 170 }) }),
  patterns: [
    { name: "ninth chords", heat: 0.42, bed: wishBed },
    { name: "a wish", heat: 0.5, bed: wishBed, hook: wishHook, hat: "x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-------" },
    { name: "granted", heat: 1, ...DROP, kick: "X---------X----- X-------X-----x- X---------X----- X-----X---X-----", snare: "--------C------- --------C------- --------C------- --------C-----S-", hat: "x-x-x-x-xxx-x-x- x-x-x-x-x-x-xxxx x-x-x-x-xxx-x-x- x-x-2-x-x-x-2-3-", low: wishLow, bed: wishBed, hook: wishHook },
    { name: "granted twice", heat: 1, kick: "X---------X---x- X-------X-----x- X---------X---x- X-----X---X---X-", snare: "--------C------- --------C---c--- --------C------- --------C---c-c-", hat: "x-x-xxx-x-3-x-x- x-x-x-x-x-x-2-2- x-x-xxx-x-3-x-x- x-x-2-x-x-6---x-", low: wishLow, bed: wishBed, hook: wishHook, answer: "-:16 [b5:1 gs5 ds5 b4]*4 -:16 [a5:1 fs5 d5 a4]*2 [b5:1 gs5 e5 d5]*2", yo: "-:12 a3:4 -:48" },
    { name: "with the car", heat: 0.86, kick: "X---------X----- X-------X-----x- X---------X----- X-----X---X-----", snare: CLAP, hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-x-2-2-", perc: "----s-------s---", low: "a1:7 -:3 a1:4~ cs2:2 | gs1:7 -:3 gs1:4~ e1:2 | fs1:7 -:3 fs1:4~ a1:2 | d2:8 -:2 e2:4~ e1:2", answer: "[a5:2 e5 cs5 e5]*2 [gs5 ds5 b4 ds5]*2 [e5 cs5 a4 cs5]*2 fs5 d5 a4 d5 gs5 e5 b4 e5", yo: "-:28 a3:4 -:32" },
    { name: "snow", heat: 0.32, bed: "a3+cs4+e4+gs4:32 fs3+a3+cs4+e4:16 e3+gs3+b3+d4", hook: "e6:8 cs6 b5 gs5 a5:12 cs6:4 b5:16" },
    { name: "the light turns", heat: 0.55, bed: "[a3+cs4+e4+gs4:4]*4 [gs3+b3+ds4+fs4:4]*4 [fs3+a3+cs4+e4:4]*4 [e3+gs3+b3+d4:2]*4 -:8", snare: "c---------------c-------c-------c---c---c---c---c-c-cccc--------", air: "rise:56 -:8", sweep: { bed: [0.4, 1] } },
    { name: "all green", heat: 1, ...DROP, kick: "X-----x---X---x- X-------X-----x- X-----x---X---x- X-----X---X---X-", snare: "--------C-----c- --------C---c--- --------C-----c- --------C---cccc", hat: "x-x-xxx-x-3-x-x- x-x-x-x-x-4-2-2- x-x-xxx-x-3-x-x- x-x-2-x-x-6-----", low: wishLow, bed: wishBed, hook: "cs5+cs6:6 b4+b5:2 gs4+gs5:4 e4+e5 | -:4 fs4+fs5 gs4+gs5 b4+b5 | a4+a5:6 gs4+gs5:2 e4+e5:4 cs4+cs5 | -:2 d5 fs5 a5 gs4+gs5:4 b4+b5", answer: "[a5:1 e5 cs5 e5]*4 [gs5 ds5 b4 ds5]*4 [a5 fs5 cs5 fs5]*4 [a5 fs5 d5 fs5]*2 [b5 gs5 e5 gs5]*2", yo: "a3:4 -:60" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 4, 5, 6, 2, 3, 4, 4, 5, 5, 6, 7, 7, 3, 7, 7, 4, 1, 0],
};

// ---- 5. G sharp minor, drill: the snare comes late every second bar, and the 808 never stands still ----
const south = "gs4:3 b4 ds5:2 e5:3 ds5 b4:2 | as4:3 fs4 cs5:2 b4:8 | gs4:3 b4 ds5:2 gs5:3 fs5 ds5:2 | e5:6 ds5 -:4", southLow = "gs1:3 -:3 gs1:4~ gs2:2 -:4 | e1:6 -:2 e1:4~ e2:2 b1 | gs1:3 -:3 gs1:4~ b1:2~ gs1:4 | cs2:6~ e1:4 ds1:4~ ds2:2";
const drill = {
  name: "Southbound, Last Carriage", key: "g# minor", bpm: 143, columns: COLUMNS, master, desk: place(1.3, 0.8, 0.55, 3 / 4),
  players: crew({ word: "go", low: { glide: 0.11, drive: 3, ring: 1.5 }, hook: pluck({ level: -2, octave: 4, bright: 0.55, room: -10, echo: -14 }), answer: strings("violin", { players: 6, level: -9, octave: 5, room: -9 }), bed: choir({ singers: 2, level: -14, octave: 3, room: -8, cut: 200 }) }),
  patterns: [
    { name: "platform", heat: 0.42, hook: south, sweep: { hook: [0.5, 0.9] } },
    { name: "doors", heat: 0.5, hook: south.replace("ds5 -:4", "ds5:4 -:6"), bed: "gs3+b3+ds4:16 fs3+as3+cs4 gs3+b3+ds4 e3+gs3+b3:12 -:4", hat: "x--x--x-x--x--x-x--x--x-x--x--x-x--x--x-x--x--x-x--x--x-x-------" },
    { name: "moving", heat: 1, ...DROP, kick: "X-----X---x----- X-------X------- X-----X---x---x- X-----X---X-----", snare: "[--------C------- ------------C---]*2", hat: "x--x--x-x--x--x- x--x--x-3--3--2- x--x--x-x--x--x- x--x--x-x--3-33-", perc: "------r-----r---", low: southLow, hook: south, bed: "gs3+ds4:16 e3+b3 gs3+ds4 cs3+gs3" },
    { name: "moving faster", heat: 1, kick: "X-----X---x---x- X-------X-x----- X-----X---x---x- X-----X---X-xx--", snare: "[--------C--c---- ----c-------C---]*2", hat: "x-3x--x-x--x--x- x--x-3x-3--3--2- x-3x--x-x--x--x- x--x--x-6-------", low: southLow, hook: south, answer: "ds6:16 cs6:12 b5:4 | gs5:16 b5:8 as5", yo: "-:14 gs3:2 gs3 -:46" },
    { name: "tunnel", heat: 0.88, kick: "X-----X---x----- X-------X------- X-----X---x---x- X-----X---X-----", snare: "[--------C------- ------------C---]*2", hat: "x--x--x-x--x--x- x--x--x-x--x3-2-", low: "gs1:2~ gs2 gs1 -:4 gs1:4~ b1:2 | e1:6~ e2:4 e1:2 -:4 | gs1:2~ gs2 gs1 -:4 gs1:4~ ds2:2 | cs2:4~ e1:4 ds1:8~", perc: "---r------r----- ---r--------w---", yo: "-:12 gs3:4 -:28 gs3:4 -:16" },
    { name: "nobody at this station", heat: 0.3, bed: "gs3+b3+ds4:32 e3+gs3+b3:16 ds3+fs3+as3", answer: "ds5:24 e5:8 cs5:16 as4" },
    { name: "mind the gap", heat: 0.56, hook: "[gs4:3 b4 ds5:2]*2 [gs4:3 b4 ds5:2]*2 [gs4:2 b4 ds5 gs5]*3 -:8", snare: "c-----c---c-----c-----c---c-----c--c--c-c--c--c-cccccccc--------", air: "rise:56 -:8", sweep: { hook: [1, 0.45] } },
    { name: "last carriage", heat: 1, ...DROP, kick: "X-----X---x---x- X-------X-x---x- X-----X---x---x- X-----X---X-xx--", snare: "--------C--c---- ----c-------C--- --------C--c---- ----c-------Cccc", hat: "x-3x--x-x-3x--x- x--x-3x-3--3--2- x-3x--x-x-3x--x- x--x--x-6-------", low: southLow, hook: "gs4+gs5:3 b4+b5 ds5+ds6:2 e5+e6:3 ds5+ds6 b4+b5:2 | as4+as5:3 fs4+fs5 cs5+cs6:2 b4+b5:8 | gs4+gs5:3 b4+b5 ds5+ds6:2 gs5+gs6:3 fs5+fs6 ds5+ds6:2 | e5+e6:6 ds5+ds6 -:4", answer: "ds6:16 cs6:12 b5:4 | gs5:16 b5:8 as5", bed: "gs3+b3+ds4:16 e3+gs3+b3 gs3+b3+ds4 cs3+e3+gs3", yo: "gs3:2 gs3 -:60" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 4, 5, 6, 2, 3, 4, 4, 5, 6, 7, 7, 3, 7, 4, 4, 0],
};

// ---- 6. F sharp minor, cowbells: a tape from Memphis that was left in the sun ----
const sun = "fs5:2 fs5 a5 fs5 -:2 e5 fs5 cs5 | -:2 cs5 e5 fs5 a5:4 gs5 | fs5:2 fs5 a5 fs5 -:2 b5 a5 fs5 | gs5:2 gs5 e5 cs5 -:2 cs5 e5:4", sunLow = "fs1:3 -:1 fs1:3 -:1 fs1:6 -:2 | fs1:3 -:3 fs1:4 a1:6 | d2:3 -:1 d2:3 -:1 d2:6 -:2 | cs2:6 -:2 cs2:4~ gs1";
const tape = {
  name: "Left in the Sun", key: "f# minor", bpm: 130, columns: COLUMNS, master: { loud: 0, top: 0 }, desk: place(0.9, 0.6, 0.6, 1 / 2),
  players: crew({ kit: "dusty", word: "ha", low: { drive: 4.2, grit: 1.6, ring: 1 }, hook: bell("cow", { level: -3, octave: 5, echo: -22, wide: 0.15, room: -18 }), answer: epiano({ level: -6, octave: 4, echo: -10, room: -12, bark: 1.4 }), bed: haze("dark", { level: -12, octave: 3, cut: 190, room: -14 }) }),
  patterns: [
    { name: "side b", heat: 0.45, hook: sun, sweep: { hook: [0.55, 0.75] } },
    { name: "it plays", heat: 0.55, hook: sun, hat: "x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-----", snare: "----c-------c--- ----c-------c--- ----c-------c--- ----c---c-------", bed: "fs3+a3+cs4:32 d3+fs3+a3:16 cs3+e3+gs3:12 -:4" },
    { name: "windows down", heat: 1, ...DROP, kick: "X-----x-X-----x- X-----x---X----- X-----x-X-----x- X-------X-X--x--", snare: "----C-------C---", hat: "x-x-x-x-x-x-x-x- x-x-x-xxx-x-x-x-", low: sunLow, hook: sun, bed: "fs3+cs4:32 d3+a3:16 cs3+gs3" },
    { name: "windows down, bass up", heat: 1, kick: "X-----x-X-----x- X--x--x---X---x- X-----x-X-----x- X-------X-X-xx--", snare: "----C-------C--- ----C-------C--c", hat: "x-x-x-x-x-2-x-x- x-x-x-xxx-x-3-3-", perc: "--------------W- ----------w---W-", low: sunLow, hook: sun, answer: "-:12 fs4:4 -:12 a4:4 -:12 fs4:4 gs4:8 e4", bed: "fs3+cs4:32 d3+a3:16 cs3+gs3" },
    { name: "a trunk", heat: 0.9, kick: "X-----x-X-----x- X-----x---X-----", snare: "----C-------C---", hat: "--x---x---x---x-", perc: "W--w--W---w-W--- W--w--W---w-W-w-", low: "fs1:3 -:1 fs1:3 -:1 fs1:6~ fs2:2 | fs1:3 -:3 fs1:4 a1:6~ | b1:3 -:1 b1:3 -:1 b1:6~ d2:2 | cs2:6 -:2 cs2:4~ cs1", yo: "-:28 fs3:2 fs3 -:28 fs3:2 fs3" },
    { name: "heat haze", heat: 0.34, bed: "fs3+a3+cs4:16 e3+gs3+cs4 d3+fs3+b3 cs3+f3+gs3", answer: "cs5:16 b4:8 gs4 a4:12 b4:4 gs4:16", sweep: { bed: [0.5, 0.8] } },
    { name: "rewind", heat: 0.45, move: { hook: { level: [-9, -6] } }, hook: "[fs5:2 fs5 a5 fs5]*4 [fs5:1 a5]*12 -:8", snare: "c---c---c---c--- c---c---c---c--- c-c-c-c-c-c-c-c- cc22cc22--------", air: "rise:56 -:8", sweep: { hook: [0.9, 0.5] } },
    { name: "the whole street", heat: 1, ...DROP, kick: "X--x--x-X-----x- X--x--x---X---x- X--x--x-X-----x- X-------X-X-xx--", snare: "----C-------C--- ----C-------C--c ----C-------C--- ----C---c---CCCC", hat: "x-x-x-x-x-2-x-x- x-x-x-xxx-x-3-3-", perc: "W-------------W- ----------w---W-", low: sunLow, hook: "fs5+fs6:2 fs5 a5+a6 fs5 -:2 e5 fs5+fs6 cs5 | -:2 cs5 e5 fs5 a5+a6:4 gs5+gs6 | fs5+fs6:2 fs5 a5+a6 fs5 -:2 b5+b6 a5 fs5 | gs5+gs6:2 gs5 e5 cs5 -:2 cs5 e5+e6:4", answer: "cs5:16 b4:8 gs4 a4:12 b4:4 gs4:16", bed: "fs3+a3+cs4:32 d3+fs3+a3:16 cs3+e3+gs3", yo: "fs3:2 -:62" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 4, 5, 6, 2, 3, 4, 5, 6, 7, 7, 3, 7, 4, 4, 0],
};

// ---- 7. E, with the narrow second: a flute and four strings, and an 808 that bows ----
const dune = "b4:4 c5:2 b4 a4 gs4 a4:4 | b4:6 e5:2 ds5:4 c5 | b4:4 c5:2 b4 a4 gs4 f4:4 | gs4:6 f4:2 e4:8", duneLow = "e1:10 -:2 e1:2~ f1 | e1:6 -:2 a1:4~ c2 | e1:10 -:2 e1:2~ gs1 | f1:8~ e1";
const sand = {
  name: "Caravan Without Lights", key: "e hijaz", bpm: 138, columns: COLUMNS, master, desk: place(2.8, 1.6, 0.4, 3 / 4),
  players: crew({ word: "ya", low: { ring: 2.2, glide: 0.09 }, hook: flute({ level: -1, octave: 5, room: -8, echo: -12 }), answer: harp({ level: -4, octave: 4, room: -10, echo: -14 }), bed: strings("viola", { players: 5, level: -11, octave: 3, room: -8, cut: 180 }) }),
  patterns: [
    { name: "one flute", heat: 0.38, hook: dune },
    { name: "camels", heat: 0.5, hook: dune, answer: "[e4:2 b4 e5 b4 f4 b4 e5 b4]*3 e4:2 b4 e5 b4 f4 b4 -:4", perc: "[F--T--T-F---T---]*3 F--T--T---------" },
    { name: "the road", heat: 1, ...DROP, kick: "X---------X---x- X-------X------- X---------X---x- X-------X-----x-", snare: CLAP, hat: "x-x-x-3-x-x-x-x- x-x-x-x-x-3-x-2- x-x-x-3-x-x-x-x- x-x-x-x-3-3-22--", perc: "------T---T-----", low: duneLow, hook: dune, bed: "e3+b3:32 e3+c4:16 f3+a3:8 e3+gs3" },
    { name: "the road, at speed", heat: 1, kick: "X---------X---x- X-----x-X------- X---------X---x- X-----x-X--x--x-", snare: "[--------C-------]*3 --------C--c-cc-", hat: "x-x-x-3-x-x-2-x- x-x-x-x-x-3-x-2- x-x-x-3-x-x-2-x- x-x-x-x-6---22--", perc: "T-----T---T----- T--T--T---T---TT", low: duneLow, hook: dune, answer: "[e5:1 b4 gs4 b4]*4 [e5 c5 a4 c5]*4 [e5 b4 gs4 b4]*4 [f5 c5 a4 c5]*2 [e5 b4 gs4 b4]*2", bed: "e3+b3:32 e3+c4:16 f3+a3:8 e3+gs3", yo: "-:28 e3:4 -:32" },
    { name: "wheels", heat: 0.88, kick: "X---------X---x- X-------X-------", snare: CLAP, hat: "x-x-x-3-x-x-x-x- x-x-x-x-x-3-x-2-", perc: "F--T--T-F---T--- F--T--T-F-T-T-T-", low: "e1:6~ e2:4 e1:2 -:4 | e1:4 f1~ e1:8 | e1:6~ e2:4 e1:2 -:4 | a1:4~ gs1~ f1~ e1", yo: "-:12 e3:4 -:48" },
    { name: "stars", heat: 0.32, bed: "e3+gs3+b3:32 a3+c4+e4:16 f3+a3+c4", hook: "gs5:12 a5:2 gs5 f5:8 e5 | c5:12 d5:2 c5 b4:16" },
    { name: "sand in it", heat: 0.45, move: { answer: { level: [-13, -9] } }, answer: "[e4:2 f4 gs4 b4]*4 [e4:1 f4 gs4 b4]*6 -:8", bed: "e3+b3:16 f3+c4 gs3+d4:24 -:8", snare: "c-------c-------c---c---c---c---c-c-c-c-c-c-c-c-cccccccc--------", air: "rise:56 -:8" },
    { name: "with lights", heat: 1, ...DROP, kick: "X-----x---X---x- X-----x-X------- X-----x---X---x- X-----x-X--x--x-", snare: "--------C------- --------C----c-- --------C------- --------C--ccccc", hat: "x-2-x-3-x-x-2-x- x-x-x-x-x-3-x-2- x-2-x-3-x-x-2-x- x-x-x-x-6-------", perc: "T-----T---T----- T--T--T---T---TT", low: duneLow, hook: "b5:4 c6:2 b5 a5 gs5 a5:4 | b5:6 e6:2 ds6:4 c6 | b5:4 c6:2 b5 a5 gs5 f5:4 | gs5:6 f5:2 e5:8", answer: "[e5:1 b4 gs4 b4]*4 [e5 c5 a4 c5]*4 [e5 b4 gs4 b4]*4 [f5 c5 a4 c5]*2 [e5 b4 gs4 b4]*2", bed: "e3+gs3+b3:32 e3+a3+c4:16 f3+a3+c4:8 e3+gs3+b3", yo: "e3:4 -:60" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 4, 5, 6, 2, 3, 4, 5, 5, 6, 7, 7, 3, 7, 4, 4, 0],
};

// ---- 8. A minor, saws: everybody jumps ----
const rail = "a5:2 a5:1 a5 e5:2 a5 c6:3 b5 g5:2 | a5:2 a5:1 a5 e5:2 g5 e5:8 | f5:2 f5:1 f5 c5:2 f5 a5:3 g5 e5:2 | g5:2 g5:1 g5 d5:2 g5 b5:4 g5", railLow = "a1:4 -:2 a1:4 -:2 a1:4 | a1:4 -:2 a1:4 c2:6 | f1:4 -:2 f1:4 -:2 f1:4 | g1:4 -:2 g1:4 g1:2~ e1:4";
const quit = {
  name: "Jump the Rail", key: "a minor", bpm: 148, columns: COLUMNS, master: { loud: 1, top: 0 }, desk: place(1.2, 0.8, 0.3, 1 / 2),
  players: crew({ word: "hey", low: { drive: 4.5, grit: 1.5, ring: 1.2 }, hook: supersaw({ level: -4, octave: 5, open: 7000, detune: 0.4, room: -14, echo: -18 }), answer: vibraphone({ level: -5, octave: 5, echo: -10, room: -11 }), bed: haze("strings", { level: -13, octave: 3, attack: 0.05, cut: 220, room: -12 }) }),
  patterns: [
    { name: "at the rail", heat: 0.45, hook: rail, sweep: { hook: [0.3, 0.6] } },
    { name: "they push", heat: 0.52, hook: rail.replace("b5:4 g5", "b5:2 -:6"), bed: "a3+c4+e4:32 f3+a3+c4:16 g3+b3+d4:10 -:6", snare: CLAP, hat: "x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-x-------", sweep: { hook: [0.5, 0.7] } },
    { name: "jump", heat: 1, ...DROP, kick: "X-----X---x-X--- X-----X---X----- X-----X---x-X--- X-----X---X-x---", snare: CLAP, hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-x-2-2- x-x-x-x-x-x-x-x- x-x-x-x-2-2-3-3-", low: railLow, hook: rail, bed: "a3+e4:32 f3+c4:16 g3+d4" },
    { name: "jump, louder", heat: 1, kick: "X-----X---x-X--- X--x--X---X---x- X-----X---x-X--- X-----X---X-xxxx", snare: "[--------C-------]*3 --------C---c-c-", hat: "X-x-2-x-X-x-x-x- X-x-x-3-X-x-2-2- X-x-2-x-X-x-x-x- X-x-x-4-2-2-3---", low: railLow, hook: rail, answer: "e6:6 c6 b5:4 a5:16 | c6:6 a5 g5:4 b5:16", bed: "a3+e4:32 f3+c4:16 g3+d4", yo: "-:12 a3:4 -:12 a3:4 -:32" },
    { name: "on the floor", heat: 0.88, kick: "X-----X---x-X--- X-----X---X-----", snare: CLAP, hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-x-2-2-", perc: "------W-------w-", low: "a1:3 -:1 a2:2 a1:4 -:2 a1:4 | a1:4~ c2:2~ a1:4 g1:6 | f1:3 -:1 f2:2 f1:4 -:2 f1:4 | g1:4~ a1:2~ g1:4 e1:6", yo: "a3:4 -:12 a3:4 -:12 a3:4 -:28" },
    { name: "lying there", heat: 0.32, answer: "e5:8 c5 b4 a4 c5:8 a4 b4:16", bed: "a3+c4+e4:32 f3+a3+c4:16 e3+gs3+b3" },
    { name: "get up", heat: 0.58, hook: "[a5:2 a5:1 a5]*4 [b5:2 b5:1 b5]*4 [c6:2 c6:1 c6]*4 [d6:1]*8 -:8", snare: "c---c---c---c---c---c---c---c---c-c-c-c-c-c-c-c-cccccccc--------", air: "rise:56 -:8", sweep: { hook: [0.35, 0.8] } },
    { name: "the rail breaks", heat: 1, ...DROP, kick: "X-----X---x-X-x- X--x--X---X---x- X-----X---x-X-x- X-----X---X-xxxx", snare: "--------C------- --------C----c-- --------C------- --------C-cccccc", hat: "X-x-2-x-X-x-3-x- X-x-x-3-X-x-2-2- X-x-2-x-X-x-3-x- X-x-x-4-------3-", low: railLow, hook: "a5+e6:2 a5+e6:1 a5+e6 e5+b5:2 a5+e6 c6+g6:3 b5+e6 g5+d6:2 | a5+e6:2 a5+e6:1 a5+e6 e5+b5:2 g5+d6 e5+c6:8 | f5+c6:2 f5+c6:1 f5+c6 c5+a5:2 f5+c6 a5+e6:3 g5+d6 e5+c6:2 | g5+d6:2 g5+d6:1 g5+d6 d5+b5:2 g5+d6 b5+g6:4 g5+d6", answer: "e6:6 c6 b5:4 a5:16 | c6:6 a5 g5:4 b5:16", bed: "a3+c4+e4:32 f3+a3+c4:16 g3+b3+d4", yo: "a3:4 -:28 a3:4 -:28" },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 4, 5, 6, 2, 3, 4, 4, 5, 6, 7, 7, 3, 7, 7, 4, 4, 5, 0],
};

export const MODULES = [lot, glass, vow, wish, drill, tape, sand, quit];
export default songs(MODULES);
