// Eight songs in the cold. Each has one tune on the top string that one could whistle on the way home, and a wall that moves against it.
import { bass, choir, cello, churchbell, clean, drums, guitar, haze, horn, nylon, organ, piano, scream, steel, strings, violin } from "../../../players/index.js";
import { echo, room } from "../../../music/index.js";
import { songs } from "../tracker.js";

const of = (bar, n, fill = bar) => `[${bar}]*${n - 1} ${fill}`;
const RUN = "x-x-x-xxTTTTFFFF", STAMP = "X---X---X---X---";
/** Feet and hands of so many bars of four, the last of them filled. */
const blast = (n = 8, fill = RUN) => ({ kick: of("X-x-x-x-X-x-x-x-", n, fill === RUN ? STAMP : undefined), snare: of("-x-x-x-x-x-x-x-x", n, fill), hat: `C---[R---]*${4 * n - 1}` });
const bomb = (n = 8, fill = RUN) => ({ kick: "xxxxxxxxxxxxxxxx", snare: of("X-x-X-x-X-x-X-x-", n, fill), hat: `C---[C---R---R---R---]*${n - 1} R---R---R---` });
const skank = (n = 8, fill = "--X---X-X-XXTTFF") => ({ kick: "X---X---X---X-x-", snare: of("--X---X---X---X-", n, fill), hat: `C---[H---]*${4 * n - 1}` });
const roll = (n = 8, fill = "--------X-xxTTFF") => ({ kick: "XxxxXxxxXxxxXxxx", snare: of("--------X-------", n, fill), hat: `C---[R---]*${4 * n - 1}` });
const march = (n = 8, fill = "----X---X-x-TTFF") => ({ kick: "X-----x-X-x-----", snare: of("----X-------X---", n, fill), hat: `C---[R-x-]*${4 * n - 1}` });
/** The same in three. */
const blast3 = (n = 8, fill = "x-x-x-xxTTFF") => ({ kick: of("X-x-x-x-x-x-", n), snare: of("-x-x-x-x-x-x", n, fill), hat: `C---[R---]*${3 * n - 1}` });
const waltz = (n = 8, fill = "------X-TTFF") => ({ kick: "X-----x-x---", snare: of("------X-----", n, fill), hat: `C---[R-x-]*${3 * n - 1}` });
const gallop3 = (n = 8, fill = "------X-xxFF") => ({ kick: "XxxxxxXxxxxx", snare: of("------X-----", n, fill), hat: `C---[R---]*${3 * n - 1}` });

const under = { by: "kick", under: 120, much: 0.5 }, PICK = { pick: 16 }, LOW = { pick: 8, vel: 0.85 };
/** Who is always there: a guitar on either hand, a bass between them, the kit, the throat. */
const band = ({ kit = "blast", left = "black", right = "cold", throat = "shriek", grit = 0.5, ...more } = {}) => () => ({
  drums: drums(kit, { level: -6, press: 0.1, room: -24, echo: -60 }), left: guitar(left, { level: -4, octave: 3, pan: -0.7, room: -14, echo: -60, cut: 110 }), right: guitar(right, { level: -7, octave: 3, pan: 0.7, room: -15, echo: -60, cut: 110 }),
  bass: bass({ level: -5, octave: 2, grit, duck: under }), cry: scream(throat, { level: -8, room: -11, echo: -16 }), ...more,
});
const cold = (seconds = 1.6, size = 1, dark = 0.3) => () => ({ room: room({ seconds, size, dark, over: 220 }), echo: echo({ beats: 3 / 4, again: 0.35, dark: 0.6, into: { room: -12 } }) });
const COLUMNS = { bass: LOW, left: { ...PICK, means: "storms" }, right: PICK, wall: PICK, tune: { means: "sings" }, cry: { means: "rages", vel: 0.95 }, clean: { vel: 0.7 } };
const master = { loud: 1.5, top: -3 };

// ---- 1. The old way: E minor, four chords, and a tune that goes up a step each time it is asked ----
const moonL = "b4:8 g4:4 a4 b4:12 e5:4 | e5:8 d5:4 c5 b4:8 g4 | d5:8 b4:4 c5 d5:12 g5:4", moonR = "e3+g3:16 e3+a3 | c3+g3 c3+e3 | g3+b3 g3+d4";
const moon = {
  name: "Moon over the Black Tarn", key: "e minor", bpm: 186, columns: COLUMNS, master: { loud: 0.5, top: -3 }, desk: cold(1.6), players: band({ choir: choir({ level: -14, octave: 3, singers: 2, room: -5 }), clean: clean({ level: -4, octave: 3, room: -6, echo: -14 }) }),
  patterns: [
    { name: "one guitar", heat: 0.62, left: `${moonL} | fs5:8 e5:4 d5 fs5:8 d5`, sweep: { left: [0.45, 0.95] }, move: { left: { level: [-11, -8] } }, hat: "[----]*31 xxxx" },
    { name: "the tune", heat: 0.95, ...blast(), left: `${moonL} | fs5:8 e5:4 d5 fs5:8 d5`, right: `${moonR} | fs3+a3 d3+a3`, bass: "e2:32 c2 g2 d2" },
    { name: "the tune, home", heat: 0.96, ...blast(8, "x-x-x-x-XxXxTTFF"), left: `${moonL} | fs5:8 e5:4 d5 e5:16`, right: `${moonR} | fs3+a3 e3+b3`, bass: "e2:32 c2 g2 d2:16 e2", cry: "-:16 e5:14 -:18 d5:12 -:4 e5:24 -:40" },
    { name: "half a step", heat: 0.72, ...skank(), move: { drums: { level: -9 }, right: { level: -10 } }, left: "[b4:6 c5:2 b4:4 g4 c5:8 a4 b4:6 c5:2 b4:4 e4 as4:16]*2", right: "[e3+b3:16 f3+c4 e3+b3 ds3+as3]*2", bass: "[e2:16 f2 e2 ds2]*2", cry: "e5:12 -:4 f5:12 -:4 e5:8 -:24 e5:12 -:4 c5:12 -:4 b4:28 -:4" },
    { name: "what it wanted", heat: 1, ...bomb(), left: "e5:12 d5:4 b4:16 | a4:8 c5 b4:16 | e5:12 fs5:4 g5:16 | fs5:8 e5 ds5:16", right: "c3+g3:16 g3+b3 | a3+c4 e3+g3 | c3+g3 g3+d4 | d3+a3 b2+fs3", bass: "c2:16 g2 a2 e2 c2 g2 d2 b1", cry: "-:32 e5:28 -:4 -:32 b5:30 -:2" },
    { name: "nobody for miles", heat: 0.34, clean: "e3:2 b3 e4 g4 b4 g4 e4 b3 | e3 b3 e4 fs4 a4 fs4 e4 b3 | c3 g3 c4 e4 g4 e4 c4 g3 | c3 g3 c4 d4 b4 g4 d4 g3 | a2 e3 a3 c4 e4 c4 a3 e3 | a2 e3 a3 b3 d4 b3 a3 e3 | b2 fs3 b3 ds4 fs4 ds4 b3 fs3 | b2 fs3 a3 ds4 fs4 a4 b4 ds5", choir: "-:64 a3+c4+e4:32 b3+ds4+fs4" },
    { name: "it comes nearer", heat: 0.7, ...roll(), left: "b4:32 c5 e5:16 d5 fs5:16 ds5", right: "e3+b3:32 c3+g3 a3+c4 b3+ds4", bass: "e2:32 c2 a1 b1", choir: "g3+b3+e4:32 g3+c4+e4 a3+c4+e4 b3+ds4+fs4", sweep: { left: [0.4, 1], right: [0.4, 1] }, clean: "e4:4 b4 e5 b4 e4 b4 e5 b4 c4 g4 e5 g4 c4 g4 e5 g4 a3 e4 c5 e4 a3 e4 c5 e4 b3 fs4 ds5 fs4 b3 fs4 ds5 b4" },
    { name: "an octave over it", heat: 1, ...blast(), left: "b5:8 g5:4 a5 b5:12 e5:4 | e5:8 d5:4 c5 b4:8 g4 | d5:8 b4:4 c5 d5:12 g5:4 | fs5:8 g5:4 a5 b5:16", right: "g4:8 e4:4 fs4 g4:12 b4:4 | c5:8 b4:4 a4 g4:8 e4 | b4:8 g4:4 a4 b4:12 d5:4 | d5:8 e5:4 fs5 g5:16", bass: "e2:32 c2 g2 d2:16 e2", choir: "e3+g3+b3:32 e3+g3+c4 d3+g3+b3 d3+fs3+a3:16 e3+g3+b3", cry: "e5:24 -:40 e5:16 -:16 b5:30 -:2" },
    { name: "one last stroke", heat: 0.6, bars: 4, kick: "X" + "-".repeat(63), snare: "F" + "-".repeat(63), hat: "C" + "-".repeat(63), left: "e5:40 -:24", right: "e3+b3:40 -:24", bass: "e2:40 -:24", choir: "e3+g3+b3:60 -:4" },
  ],
  order: [0, 1, 2, 3, 3, 1, 4, 4, 5, 6, 3, 1, 2, 4, 7, 7, 8],
};

// ---- 2. In three: two guitars a third apart that never leave each other ----
const vigilA = "a4:4 d5 e5 f5:8 e5:4 | d5:4 f5 a5 a5:8 g5:4 | g5:4 f5 e5 d5:8 bb4:4 | cs5:4 e5 g5 a5:12", vigilB = "f4:4 a4 c5 d5:8 c5:4 | bb4:4 d5 f5 f5:8 e5:4 | d5:4 d5 c5 bb4:8 g4:4 | a4:4 cs5 e5 e5:12";
const vigil = {
  name: "Ashes for Saint Lucy", key: "d minor", bpm: 172, meter: 3, columns: { ...COLUMNS, left: { ...PICK, means: "sings" }, right: { ...PICK, means: "sings" } }, master, desk: cold(1.9, 1.2),
  players: band({ left: "lead", right: "black", throat: "growl", wall: guitar("wall", { level: -9, octave: 2, room: -18, cut: 90, duck: under }), nylon: nylon({ level: -3, octave: 4, room: -9 }), strings: strings("cello", { players: 4, level: -12, octave: 3, room: -6 }) }),
  patterns: [
    { name: "by a candle", heat: 0.35, nylon: "d3:2 a3 d4 f4 a4 f4 d3 a3 d4 f4 a4 e4 | bb2 f3 bb3 d4 f4 d4 f3 c4 f4 a4 c5 a4 | g3 bb3 d4 g4 bb4 g4 g3 bb3 d4 g4 bb4 g4 | a2 e3 a3 cs4 e4 g4 a3 cs4 e4 g4 a4 e4" },
    { name: "the two of them", heat: 0.92, ...gallop3(), left: vigilA, right: vigilB, wall: "d2+a2:24 bb2+f3 g2+d3 a2+e3", bass: "d2:24 bb1:12 f2 g2:24 a2" },
    { name: "faster than prayer", heat: 0.97, ...blast3(), left: vigilA, right: "d4:12 c4 bb3 c4 bb3 g3 a3 cs4", wall: "d2+a2:24 bb2+f3 g2+d3 a2+e3", bass: "d2:24 bb1:12 f2 g2:24 a2", cry: "d3:20 -:4 f3:16 -:8 g3:20 -:4 a3:22 -:2" },
    { name: "the stair", heat: 0.88, ...waltz(), left: "[d5:4 cs5 d5 e5 cs5 a4 | f5 e5 f5 g5 e5 cs5]*2", right: "[f4:4 e4 f4 g4 e4 cs4 | d5 cs5 d5 e5 cs5 a4]*2", wall: "[d2+a2:12 a2+e3 d2+a2 a2+e3]*2", bass: "[d2:12 a1 d2 a1]*2", cry: "d3:8 -:4 e3:8 -:4 f3:20 -:4 d3:8 -:4 e3:8 -:4 a3:20 -:4" },
    { name: "it opens", heat: 1, ...blast3(), left: "a5:12 f5 | g5:8 a5:4 bb5:12 | a5:8 g5:4 f5:12 | e5:8 f5:4 cs5:12", right: "f5:12 d5 | bb4:8 c5:4 d5:12 | c5:8 bb4:4 a4:12 | a4:8 a4:4 a4:12", wall: "d2+a2:24 g2+d3 f2+c3 a2+e3", bass: "d2:24 g1 f2 a1", strings: "d3+f3+a3:24 d3+g3+bb3 c3+f3+a3 cs3+e3+a3", cry: "a3:22 -:26 f3:12 -:12 a3:22 -:2" },
    { name: "only the strings", heat: 0.4, strings: "d3+a3:24 bb2+f3+d4:12 c3+f3+a3 | g2+d3+bb3:24 a2+e3+cs4", nylon: "-:12 a4:4 d5 e5 f5:12 e5:4 d5:8 | d5:12 bb4 | cs5:12 -:12" },
    { name: "and all of them", heat: 1, ...gallop3(8, "X-X-X-X-X-X-"), left: `${vigilA}`, right: vigilB, wall: "d2+a2:24 bb2+f3 g2+d3 a2+e3", strings: "d3+f3+a3:24 d3+f3+bb3 d3+g3+bb3 cs3+e3+a3", bass: "d2:24 bb1:12 f2 g2:24 a2", cry: "d3:22 -:26 d3:22 -:26" },
    { name: "amen", heat: 0.7, bars: 4, kick: "X" + "-".repeat(47), snare: "F" + "-".repeat(47), hat: "C" + "-".repeat(47), left: "d5:36 -:12", right: "f4:36 -:12", wall: "d2+a2:36 -:12", bass: "d2:36 -:12", strings: "d3+f3+a3:48" },
  ],
  order: [0, 0, 1, 1, 2, 2, 3, 1, 4, 4, 5, 5, 3, 2, 2, 1, 4, 4, 6, 6, 7],
};

// ---- 3. One riff until one lives in it; a cold organ sings over it ----
const frostA = "[a3:2 e4 c5 e4 b4 e4 a4 e4]*2 [f3 c4 a4 c4 g4 c4 a4 c4]*2 | [c4 g4 e5 g4 d5 g4 c5 g4]*2 [g3 d4 b4 d4 c5 d4 b4 d4]*2";
const frost = {
  name: "The Long Way Down to the Sea", key: "a minor", bpm: 150, columns: { ...COLUMNS, left: { vel: 0.85 }, far: { means: "breathes" } }, master: { loud: 2, top: -3.5 }, desk: cold(2.6, 1.5, 0.4),
  players: band({ kit: "cellar", left: "black", right: "fuzz", throat: "howl", far: organ("reed", { level: -6, octave: 4, room: -5 }), low: haze("dark", { level: -12, octave: 3, attack: 1.2, release: 2, room: -5 }) }),
  patterns: [
    { name: "one riff", heat: 0.5, left: frostA, sweep: { left: [0.5, 0.9] }, move: { left: { level: [-10, -8] } } },
    { name: "somebody walks", heat: 0.86, ...march(), left: frostA, right: "a2+e3:32 f2+c3 c3+g3 g2+d3", bass: "a1:32 f2 c2 g1" },
    { name: "the far organ", heat: 0.88, ...march(), left: frostA, right: "a2+e3:32 f2+c3 c3+g3 g2+d3", bass: "a1:32 f2 c2 g1", far: "e5:24 d5:8 c5:24 a4:8 | c5:16 d5 b4:32" },
    { name: "and it answers", heat: 0.88, ...march(), left: frostA, right: "a2+e3:32 f2+c3 c3+g3 g2+d3", bass: "a1:32 f2 c2 g1", far: "e5:24 g5:8 a5:24 f5:8 | g5:16 e5 d5:32", cry: "a4:40 -:24 c5:44 -:20" },
    { name: "down", heat: 0.92, ...roll(), left: "a4:32 g4 f4 e4", right: "a2+c3:32 e3+g3 d3+f3 e3+gs3", bass: "a1:32 e2 d2 e2", far: "c5:32 b4 a4 gs4", low: "a3+c4+e4:32 g3+b3+e4 f3+a3+d4 e3+gs3+b3", cry: "e4:28 -:36 e4:28 -:36" },
    { name: "the sea", heat: 0.32, low: "a3+c4+e4:32 a3+c4+f4 g3+c4+e4 g3+b3+d4", far: "e5:24 d5:8 c5:24 a4:8 | c5:16 d5 b4:32", sweep: { far: [0.45, 0.7] } },
    { name: "run", heat: 1, ...blast(), left: "e5:16 d5:8 c5 c5:16 a4 | g5:16 e5:8 g5 d5:32", right: "a3+c4:32 f3+c4 c4+e4 g3+b3", bass: "a1:32 f2 c2 g1", far: "e5:24 d5:8 c5:24 a4:8 | c5:16 d5 b4:32", cry: "a4:28 -:36 g4:28 -:36", low: "a3+c4+e4:32 a3+c4+f4 g3+c4+e4 g3+b3+d4" },
    { name: "still there", heat: 0.5, left: frostA, far: "e5:24 g5:8 a5:24 f5:8 | g5:16 e5 a4:32", sweep: { left: [0.9, 0.3] } },
  ],
  order: [0, 1, 2, 3, 2, 3, 4, 5, 5, 6, 6, 4, 6, 3, 7],
};

// ---- 4. A cathedral on fire: choir, organ, and the raised seventh ----
const throneL = "cs5:4 ds5 e5:8 gs5:12 fs5:4 | e5:8 cs5:4 e5 ds5:16 | cs5:4 ds5 e5:8 a5:12 gs5:4 | fs5:4 e5 ds5 fs5 e5:16";
const throne = {
  name: "A Throne for Nobody", key: "c# minor", bpm: 204, columns: COLUMNS, master, desk: cold(3.4, 2, 0.35),
  players: band({ right: "black", left: "cold", kit: "hall", choir: choir({ level: -9, octave: 3, singers: 2, room: -5 }), organ: organ("full", { level: -13, octave: 3, room: -5 }), bell: churchbell({ level: -11, octave: 3, room: -5 }) }),
  patterns: [
    { name: "the doors", heat: 0.45, organ: "cs3+gs3+e4:32 a2+e3+cs4 fs2+cs3+a3 gs2+ds3+c4", bell: "cs4:64 fs3:32 gs3", choir: "-:64 cs4+a4:32 c4+gs4" },
    { name: "they are open", heat: 0.97, ...blast(), left: throneL, right: "cs3+e3:32 a3+cs4:16 gs3+c4 | cs3+e3:16 a3+e4 gs3+c4 cs4+e4", bass: "cs2:32 a1:16 gs1 cs2 a1 gs1 cs2" },
    { name: "a hundred mouths", heat: 0.98, ...blast(), left: throneL, right: "cs3+e3:32 a3+cs4:16 gs3+c4 | cs3+e3:16 a3+e4 gs3+c4 cs4+e4", bass: "cs2:32 a1:16 gs1 cs2 a1 gs1 cs2", choir: "e4+gs4:32 e4+a4:16 ds4+gs4 | e4+gs4 e4+a4 ds4+gs4 e4+gs4", cry: "-:16 e5:14 -:34 gs5:20 -:12 e5:28 -:4" },
    { name: "the crown", heat: 0.9, ...roll(), left: "gs4:4 a4 gs4 fs4 e4:8 cs4 | fs4:4 gs4 a4 cs5 gs4:16 | a4:4 b4 cs5 e5 ds5:8 b4 | c5:4 ds5 gs5 fs5 gs5:16", right: "cs3+gs3:32 fs3+cs4:16 cs3+gs3 | a2+e3 b2+fs3 gs2+ds3:32", bass: "cs2:32 fs2:16 cs2 a1 b1 gs1:32", organ: "cs3+e3+gs3:32 cs3+fs3+a3:16 cs3+e3+gs3 | cs3+e3+a3 b2+ds3+fs3 c3+ds3+gs3:32", cry: "cs5:24 -:8 cs5:24 -:8 e5:24 -:8 gs5:28 -:4" },
    { name: "nobody sits on it", heat: 1, ...bomb(), left: "gs5:16 e5:8 gs5 | a5:16 cs5 | b5:16 fs5:8 a5 | gs5:12 fs5:4 gs5:16", right: "cs4+e4:32 a3+e4 b3+ds4 gs3+c4", bass: "cs2:32 a1 b1 gs1", choir: "e4+gs4+cs5:32 e4+a4+cs5 ds4+fs4+b4 ds4+gs4+c5", organ: "cs3+gs3:32 a2+e3 b2+fs3 gs2+ds3", cry: "-:32 e5:28 -:36 gs5:30 -:2" },
    { name: "a boy counts", heat: 0.36, choir: "cs4+e4:16 ds4+fs4 e4+gs4:32 | fs4+a4:16 e4+gs4 ds4+gs4:32", bell: "cs4:64 gs3", organ: "cs3:64 gs2" },
    { name: "tremors", heat: 0.75, ...skank(8, "XXXXXXXXXXXXXXXX"), left: "[cs4:4 cs4 d4 cs4 | e4 d4 cs4 c4]*4", right: "[cs3+gs3:16 d3+a3]*4", bass: "[cs2:16 d2]*4", bell: "cs4:128" },
    { name: "ash", heat: 0.55, bars: 4, kick: "X" + "-".repeat(63), hat: "C" + "-".repeat(63), left: "cs5:32 -:32", right: "cs3+gs3:32 -:32", bass: "cs2:32 -:32", choir: "e4+gs4+cs5:60 -:4", organ: "cs3+gs3+e4:60 -:4", bell: "cs4:64" },
  ],
  order: [0, 1, 1, 2, 2, 3, 4, 5, 6, 6, 3, 1, 2, 4, 4, 5, 6, 4, 4, 7],
};

// ---- 5. From the forest: a dance in three, a fiddle, men at a fire ----
const windA = "d5:4 g5 f5:2 d5 e5:8 c5:4 | bb4:4 d5 c5:2 bb4 a4:12 | bb4:4 c5:2 d5 f5:4 e5:6 d5:2 c5:4 | bb4:4 a4 f4 g4:12", windC = "g3+bb3:12 c4+e4 bb3+d4 f3+c4 g3+bb3 c4+e4 f3+a3 g3+d4", windB = "g2:12 c2 bb1 f2 g2 c2 f2 g2";
const wind = {
  name: "Barrow Wind", key: "g dorian", bpm: 164, meter: 3, columns: { ...COLUMNS, violin: { means: "sings" }, men: { means: "sings" } }, master: { loud: 3, top: -3 }, desk: cold(2.2, 1.3, 0.45),
  players: band({ kit: "wood", left: "lead", right: "crunch", throat: "howl", violin: violin({ level: -2, octave: 5, room: -9 }), steel: steel({ level: -9, octave: 3, room: -10 }), men: choir({ parts: ["tenor", "bass"], singers: 3, vowel: "o", level: -5, octave: 3, room: -7 }) }),
  patterns: [
    { name: "by the fire", heat: 0.38, steel: "[g2+d3:4 g3+bb3:2 d4 g3+bb3:4 | c3+g3 c4+e4:2 g4 c4+e4:4 | bb2+f3 bb3+d4:2 f4 bb3+d4:4 | f2+c3 a3+c4:2 f4 a3+c4:4]*2" },
    { name: "the old air", heat: 0.45, move: { violin: { level: -7 } }, violin: windA, steel: "[g2+d3:4 g3+bb3:2 d4 g3+bb3:4 | c3+g3 c4+e4:2 g4 c4+e4:4 | bb2+f3 bb3+d4:2 f4 bb3+d4:4 | f2+c3 a3+c4:2 f4 a3+c4:4]*1 g2+d3:4 g3+bb3:2 d4 g3+bb3:4 c3+g3 c4+e4:2 g4 c4+e4:4 f2+c3 a3+c4:2 f4 a3+c4:4 g2+d3:4 g3+bb3:2 d4 g3+bb3:4" },
    { name: "in armour", heat: 0.95, ...gallop3(), left: windA, right: windC, bass: windB },
    { name: "a race home", heat: 0.98, ...blast3(), left: windA, right: windC, bass: windB, cry: "g4:20 -:4 f4:18 -:6 g4:20 -:4 g4:22 -:2", violin: "-:48 d6:12 c6 a5 bb5" },
    { name: "the men", heat: 0.92, ...waltz(), men: "g3:8 a3:4 bb3:12 | c4:8 bb3:4 a3:12 | bb3:8 c4:4 d4:12 | c4:4 bb3 a3 g3:12", left: "g4:12 bb4 c5 a4 bb4 d5 c5 g4", right: "g3+d4:24 f3+c4 bb3+d4 f3+c4:12 g3+d4", bass: "g2:24 f2 bb1 f2:12 g2" },
    { name: "the men, higher", heat: 1, ...gallop3(), men: "d4:8 c4:4 d4:12 | f4:8 e4:4 c4:12 | d4:8 e4:4 f4:12 | e4:4 d4 c4 d4:12", left: "g5:12 d5 c5 e5 f5 bb5 a5:8 f5:4 g5:12", right: "g3+bb3:24 c4+e4 bb3+d4 c4+e4:12 g3+d4", bass: "g2:24 c2 bb1 c2:12 g2", cry: "-:72 g4:22 -:2" },
    { name: "wet leaves", heat: 0.36, move: { violin: { level: -7 } }, violin: "g5:12 f5:8 d5:4 | e5:12 c5 | d5:12 bb4:8 c5:4 | a4:24", steel: "[g2:2 d3 g3 bb3 d4 bb3]*2 [c3 g3 c4 e4 g4 e4]*2 [bb2 f3 bb3 d4 f4 d4]*2 [f2 c3 f3 a3 c4 a3]*2" },
    { name: "all of it at once", heat: 1, ...blast3(8, "X-X-X-X-X-X-"), left: windA, violin: "bb5:4 d6 c6:2 bb5 c6:8 g5:4 | d5:4 f5 e5:2 d5 c5:12 | d5:4 e5:2 f5 a5:4 g5:6 f5:2 e5:4 | d5:4 c5 a4 bb4:12", right: windC, bass: windB, men: "g3:24 bb3:12 a3 g3 c4 a3 g3" },
    { name: "embers", heat: 0.4, bars: 4, steel: "g2+d3+g3+bb3+d4:48", violin: "g5:44 -:4", men: "g3+d4:44 -:4", kick: "X" + "-".repeat(47), hat: "C" + "-".repeat(47) },
  ],
  order: [0, 1, 2, 2, 3, 3, 4, 5, 6, 6, 2, 3, 4, 5, 6, 1, 2, 7, 7, 4, 5, 7, 8],
};

// ---- 6. Three people in a cellar, two chords, no patience ----
const rust = {
  name: "Rust and Candles", key: "f# phrygian", bpm: 206, columns: { ...COLUMNS, right: { vel: 0.95 }, bass: { vel: 0.95 } }, master: { loud: 2, top: 0 }, desk: cold(0.7, 0.5, 0.5),
  chords: { F: "fs2+cs3+fs3", G: "g2+d3+g3", E: "e2+b2+e3", A: "a2+e3+a3", B: "b2+fs3+b3", C: "c3+g3+c4" },
  players: band({ kit: "cellar", left: "fuzz", right: "crunch", throat: "fry", grit: 0.9 }),
  patterns: [
    { name: "count", heat: 0.8, bars: 2, hat: "X---X---X---X---X---X---X---X---", right: "-:16 F:2 F F F F F G:4" },
    { name: "the riff", heat: 0.93, ...skank(4), right: "[F:4 F:2 G F:4 E | F:4 A G:8]*2", bass: "[fs2:4 fs2:2 g2 fs2:4 e2 | fs2:4 a2 g2:8]*2" },
    { name: "the riff, with nails", heat: 0.95, ...skank(4), right: "[F:4 F:2 G F:4 E | F:4 A G:8]*2", bass: "[fs2:4 fs2:2 g2 fs2:4 e2 | fs2:4 a2 g2:8]*2", cry: "fs4:6 -:2 fs4:6 -:2 g4:14 -:2 fs4:6 -:2 fs4:6 -:2 a4:14 -:2" },
    { name: "a wasp", heat: 1, ...blast(4), left: "cs5:8 d5 cs5 b4 | cs5 e5 d5:16", right: "F:8 F G G | F A G G", bass: "fs2:16 g2 fs2:8 a2 g2:16", cry: "fs4:28 -:4 a4:28 -:4" },
    { name: "a wasp, higher", heat: 1, ...blast(4, "xxxxxxxxxxxxxxxx"), left: "fs5:8 g5 fs5 e5 | fs5 a5 g5:16", right: "F:8 F G G | A A G G", bass: "fs2:16 g2 a2 g2", cry: "-:32 cs5:30 -:2" },
    { name: "stairs", heat: 0.9, ...march(4), right: "F:6 F:2 E:4 F | A:6 A:2 G:4 F | B:6 B:2 A:4 G | F:4 G A C", bass: "fs2:8 e2:4 fs2 | a2:8 g2:4 fs2 | b2:8 a2:4 g2 | fs2:4 g2 a2 c3", cry: "fs4:12 -:4 a4:12 -:4 b4:12 -:4 c5:14 -:2" },
    { name: "crawl", heat: 0.85, bars: 8, kick: "X-------x-x-----", snare: of("--------X-------", 8, "--------X-X-FFFF"), hat: "H---H---H---H---", right: "F:32 G:24 E:8 F:32 C:16 B", bass: "fs2:32 g2:24 e2:8 fs2:32 c3:16 b2", left: "cs5:32 d5 cs5 g5:16 fs5", cry: "fs4:44 -:20 g4:56 -:8" },
    { name: "a string is left", heat: 0.6, left: "cs5:8 d5 cs5 b4 | cs5 e5 d5:16", hat: "X---X---X---X---", sweep: { left: [0.4, 0.8] } },
    { name: "off", heat: 0.9, bars: 2, right: "F:2 F F F G:4 F:2 -:18", bass: "fs2:2 fs2 fs2 fs2 g2:4 fs2:2 -:18", kick: "X-X-X-X-X---X-------------------", snare: "X-X-X-X-X---X-------------------", hat: "------------C---" + "-".repeat(16), cry: "-:12 fs4:12 -:8" },
  ],
  order: [0, 1, 1, 2, 2, 3, 4, 3, 4, 1, 5, 5, 2, 2, 3, 4, 7, 7, 6, 6, 1, 2, 5, 5, 3, 4, 3, 4, 7, 1, 2, 2, 3, 4, 4, 8],
};

// ---- 7. Four notes, very slowly; and near the end it breaks ----
const eleven = {
  name: "Eleventh Hour, Snow", key: "b minor", bpm: 152, columns: { ...COLUMNS, piano: { vel: 0.85, means: "aches" }, left: { ...PICK, means: "aches" } }, master, desk: cold(5, 2, 0.4),
  players: band({ kit: "hall", left: "ember", right: "doom", throat: "howl", grit: 0.3, piano: piano({ level: 0, octave: 4, room: -6 }), clean: clean({ level: -6, octave: 3, room: -5 }), cello: cello({ level: -4, octave: 3, room: -7 }) }),
  patterns: [
    { name: "four notes", heat: 0.34, piano: "fs5+fs4:24 d5+d4:8 e5+e4:24 cs5+cs4:8 | d5+d4:16 b4+b3 as4+as3:32", clean: "b2:4 fs3 b3 d4 b2 fs3 b3 d4 a2 e3 a3 cs4 a2 e3 a3 cs4 g2 d3 g3 b3 g2 d3 g3 b3 fs2 cs3 fs3 as3 fs2 cs3 fs3 as3" },
    { name: "snow on them", heat: 0.72, kick: "X-----------x---", snare: of("--------X-------", 8, "--------X---F-F-"), hat: "B-------B-------", left: "fs4:24 d4:8 e4:24 cs4:8 | d4:16 b3 as3:32", right: "b2+fs3:32 a2+e3 g2+d3 fs2+cs3", bass: "b1:32 a1 g1 fs1", piano: "fs5+fs4:24 d5+d4:8 e5+e4:24 cs5+cs4:8 | d5+d4:16 b4+b3 as4+as3:32" },
    { name: "he calls", heat: 0.78, kick: "X-----------x-x-", snare: of("--------X-------", 8, "--------X---F-F-"), hat: "R-------R-------", left: "fs4:24 d4:8 e4:24 cs4:8 | d4:16 b3 as3:32", right: "b2+fs3:32 a2+e3 g2+d3 fs2+cs3", bass: "b1:32 a1 g1 fs1", cry: "b4:52 -:12 b4:28 -:4 cs5:30 -:2" },
    { name: "a cello instead", heat: 0.5, cello: "b3:16 cs4 d4:32 | e4:16 d4 cs4:32 | g3:16 a3 b3:32 | cs4:16 b3 as3:32", clean: "[b2:4 fs3 d4 fs3]*4 [g2 d3 b3 d3]*2 [fs2 cs3 as3 cs3]*2 [e2 b2 g3 b2]*4 [fs2 cs3 as3 cs3]*4" },
    { name: "it gets up", heat: 0.88, ...roll(), left: "b4:24 cs5:8 d5:24 fs5:8 | e5:24 d5:8 cs5:32", right: "b2+fs3:32 g2+d3 e3+b3 fs2+cs3", bass: "b1:32 g1 e2 fs1", cello: "b3:32 d4 e4 cs4", cry: "b4:44 -:20 e5:28 -:4 cs5:28 -:4" },
    { name: "it breaks", heat: 1, ...bomb(), left: "fs5:24 d5:8 e5:24 cs5:8 | d5:16 b4 as4:32", right: "b3+d4:32 a3+cs4 g3+b3 fs3+as3", bass: "b1:32 a1 g1 fs1", piano: "fs6+fs5:24 d6+d5:8 e6+e5:24 cs6+cs5:8 | d6+d5:16 b5+b4 as5+as4:32", cry: "b4:60 -:4 e5:60 -:4" },
    { name: "it breaks open", heat: 1, ...blast(), left: "fs5:24 g5:8 a5:24 fs5:8 | g5:16 b5 as5:24 cs6:8", right: "b3+d4:32 d4+fs4 e4+g4 fs3+as3", bass: "b1:32 d2 e2 fs1", cello: "b3:32 a3 g3 as3", cry: "b4:60 -:4 e5:28 -:4 fs5:30 -:2" },
    { name: "four notes, and none", heat: 0.32, piano: "fs5+fs4:24 d5+d4:8 e5+e4:24 cs5+cs4:8 | d5+d4:16 as4+as3 b4+b3:32", clean: "b2:4 fs3 b3 d4 b2 fs3 b3 d4 a2 e3 a3 cs4 a2 e3 a3 cs4 g2 d3 g3 b3 fs2 cs3 fs3 as3 b2 fs3 b3 d4:20" },
  ],
  order: [0, 1, 1, 2, 3, 4, 1, 2, 3, 4, 5, 5, 6, 5, 6, 7],
};

// ---- 8. Water over a cliff: a tune of sixteen bars that only goes up ----
const cascade = {
  name: "Cascade", key: "b minor", bpm: 178, columns: { ...COLUMNS, horn: { means: "sings" } }, master, desk: cold(3, 1.8, 0.25),
  players: band({ left: "cold", right: "hollow", throat: "howl", wall: guitar("ember", { level: -8, octave: 3, room: -10, cut: 110 }), horn: horn({ level: -3, octave: 3, room: -6 }), clean: clean({ level: -4, octave: 3, room: -5, echo: -12 }), air: haze("air", { level: -13, octave: 4, attack: 1.5, release: 2.5, room: -5 }) }),
  patterns: [
    { name: "drops", heat: 0.36, clean: "[g3:2 d4 a4 b4 d5 b4 a4 d4]*4 [d3 a3 fs4 a4 d5 a4 fs4 a3]*4 | [a3 e4 a4 b4 cs5 b4 a4 e4]*4 [b2 fs3 d4 fs4 b4 fs4 d4 fs3]*4", air: "g4+b4+d5:64 fs4+a4+d5 e4+a4+cs5 fs4+b4+d5" },
    { name: "a stream", heat: 0.9, ...roll(16), left: "b4:16 a4:8 fs4 a4:24 d5:8 | cs5:16 b4:8 a4 b4:32 | b4:16 d5:8 e5 fs5:24 e5:8 | e5:16 cs5:8 e5 d5:32", right: "g3+b3:32 d3+a3 a3+cs4 b3+d4 g3+d4 d4+fs4 a3+e4 b3+fs4", bass: "g1:32 d2 a1 b1 g1 d2 a1 b1" },
    { name: "a river", heat: 0.97, ...blast(16), left: "b4:16 a4:8 fs4 a4:24 d5:8 | cs5:16 b4:8 a4 b4:32 | b4:16 d5:8 e5 fs5:24 e5:8 | e5:16 cs5:8 e5 d5:32", right: "g3+b3:32 d3+a3 a3+cs4 b3+d4 g3+d4 d4+fs4 a3+e4 b3+fs4", wall: "d5:32 d5 e5 d5 g5 a5 a5 fs5", bass: "g1:32 d2 a1 b1 g1 d2 a1 b1", cry: "-:32 d5:28 -:36 fs4:30 -:34 d5:28 -:36 fs5:30 -:2" },
    { name: "over the edge", heat: 1, ...bomb(16), left: "fs5:16 e5:8 d5 e5:24 fs5:8 | g5:16 fs5:8 e5 fs5:32 | a5:16 g5:8 fs5 g5:24 a5:8 | b5:16 a5:8 fs5 e5:16 fs5", right: "b3+d4:32 a3+cs4 g3+b3 d4+fs4 fs4+a4 e4+g4 b3+d4 a3+cs4", wall: "d5:32 cs5 b4 a4 d5 b4 fs5 cs5", bass: "b1:32 a1 g1 d2 d2 e2 b1 a1", air: "fs4+b4:32 e4+a4 d4+g4 fs4+a4 a4+d5 g4+b4 fs4+b4 e4+a4", cry: "fs5:60 -:68 fs5:60 -:60 -:8" },
    { name: "a pool", heat: 0.34, clean: "[g3:2 d4 a4 b4 d5 b4 a4 d4]*4 [d3 a3 fs4 a4 d5 a4 fs4 a3]*4 [a3 e4 a4 b4 cs5 b4 a4 e4]*4 [b2 fs3 d4 fs4 b4 fs4 d4 fs3]*4", horn: "b3:16 a3:8 fs3 a3:32 cs4:16 b3:8 a3 b3:32" + " b3:16 d4:8 e4 fs4:32 e4:16 cs4:8 e4 d4:32" },
    { name: "it rises", heat: 0.78, ...march(8, "XxxxXxxxXxXxXXXX"), left: "[g4:4 b4 d5 b4]*2 [a4 d5 fs5 d5]*2 [a4 cs5 e5 cs5]*2 [b4 d5 fs5 d5]*2", right: "g3+d4:32 d3+a3 a3+e4 b3+fs4", bass: "g1:32 d2 a1 b1", sweep: { left: [0.4, 1], right: [0.4, 1] }, horn: "d4:32 fs4 e4 fs4" },
    { name: "and is gone", heat: 0.5, bars: 8, kick: "X" + "-".repeat(127), hat: "C" + "-".repeat(127), left: "b4:32 -:96", right: "b3+fs4:32 -:96", bass: "b1:32 -:96", clean: "[b2:2 fs3 d4 fs4 b4 fs4 d4 fs3]*8", air: "fs4+b4+d5:120 -:8" },
  ],
  order: [0, 1, 2, 5, 3, 4, 5, 2, 3, 3, 6],
};

export const MODULES = [moon, vigil, frost, throne, wind, rust, eleven, cascade];
export default songs(MODULES);
