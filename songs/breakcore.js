// Breakcore: programs. A break is recorded and cut by living players, bit registers, recursive folds, and shifting clocks.
import endless from "../ghost/endless/breakcore.js";
import { genre } from "../ghost/song.js";
import fold from "./breakcore/fold-until-it-sings.js";
import wire from "./breakcore/on-the-wire.js";
import paper from "./breakcore/paper-cuts.js";
import wrongBit from "./breakcore/wrong-bit.js";

export default genre("breakcore", [wrongBit, paper, wire, fold], {
  endless,
  master: { loud: 0.8, top: 0 },
  house: {
    drums: { level: -2.5, press: 0.4, room: -60 }, "drums gabber": { level: -8, press: 0, room: -60 },
    "drums heavy": { level: -3, press: 0.4, room: -60 }, "drums studio": { level: -2.5, press: 0.35, room: -60 },
    "drums tight": { level: -5, press: 0.25, room: -60 }, "drums wood": { level: -3, press: 0.35, room: -60 },
    "drums press": { level: -3, press: 0.4, room: -60 }, "drums steel": { level: -3.5, press: 0.35, room: -60 },
    "drums machine": { level: -4, press: 0.3, room: -60 }, "drums room": { level: -3, press: 0.35, room: -60 },
    "drums hall": { level: -3.5, press: 0.35, room: -60 }, "drums blast": { level: -3.5, press: 0.4, room: -60 },
    reese: { level: -7, duck: 0.4 }, sub808: { level: -4, duck: 0.4 }, wobble: { level: -6, duck: 0.45 },
    piano: { level: -2, room: -13, echo: -20, duck: 0.15 }, haze: { level: -10, room: -9, duck: 0.4 },
    "voice ah": { level: -6, room: -8, echo: -12, duck: 0.15 }, singer: { level: -5, room: -8, echo: -16, duck: 0.2 },
    choir: { level: -8, room: -7, duck: 0.3 }, witch: { level: -4, room: -8, echo: -12, duck: 0.15 },
    scream: { level: -8, room: -12, echo: -14, duck: 0.2 }, organ: { level: -10, room: -9, duck: 0.35 },
    cello: { level: -4, room: -8, duck: 0.15 }, bell: { level: -2, room: -12, echo: -14 },
    erhu: { level: -3, room: -7, echo: -12, duck: 0.1 }, strings: { level: -6, room: -9, duck: 0.2 },
    theremin: { level: -4, room: -7, echo: -11, duck: 0.15 }, harpsichord: { level: -3, room: -11, echo: -16, duck: 0.15 },
    trumpet: { level: -5, room: -10, echo: -14, duck: 0.2 }, glockenspiel: { level: -5, room: -9, echo: -12 },
    shout: { level: -6, room: -10, echo: -8 }, violin: { level: -3, room: -7, echo: -14, duck: 0.1 },
    flute: { level: -4, room: -8, echo: -12, duck: 0.15 }, koto: { level: -2.5, room: -9, echo: -14, duck: 0.15 },
    shakuhachi: { level: -4, room: -8, echo: -12, duck: 0.15 }, monks: { level: -8, room: -7, duck: 0.3 },
    harp: { level: -3, room: -9, echo: -14, duck: 0.15 }, musicbox: { level: -4, room: -11, echo: -14 },
  },
});
