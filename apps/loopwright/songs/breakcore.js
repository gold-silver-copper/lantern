// Breakcore. One tape of two bars of drums, `a` to `p` its eighths, and a knife: `c4` strikes four times in the time of one, `/` climbs, `<` runs
// backwards, `~` drags. Against it somebody plays a tune he means.
import { chords, echo, hits, notes, room, tape } from "../../../music/index.js";
import { cut, drawn } from "../../../music/cut.js";
import { acid, bell, drums, epiano, haze, lead, musicbox, piano, reese, shout, stab, strings, sub808, sweeps, trumpet, violin, voice } from "../../../players/index.js";
import { GONE, OFF, ON, lid, play, step, track as set } from "../live.js";

const ORDER = ["way", "amen", "drums", "stomp", "low", "stab", "tune", "second", "pad", "shout", "air", "gap"];

const TRACKS = [
  { title: "paper planes home", bpm: 174, keys: ["a minor", "g minor"], kit: "break", plan: 0, room: [2.6, 1.2, 0.45], word: ["go"],
    lead: () => piano({ level: 1, octave: 4, echo: -15 }), other: () => voice("ah", { level: -5, octave: 4, echo: -10 }), pads: () => strings("violin", { level: -12, octave: 4 }), bass: () => reese({ level: -7, open: 420, duck: 0.35 }), stabs: () => stab("rave", { level: -10, octave: 3 }),
    way: () => chords`i | VI | III | VII`,
    amen: () => tape(hits({ kick: "X-X-------xx---- X-X-------x-----", snare: "----X--o-o--X--o -o--X--o-o----X-", ride: "x-x-x-x-x-x-x-x-", crash: "---------------- ----------x-----" }), "break", { bpm: 138 }),
    tune: () => notes`5:3/2 3:1/2 5 8 | 6:3 5 | 5:3/2 3:1/2 7 5 | 4:2 2:2`, tune2: () => notes`8:3/2 7:1/2 8 10 | 13:3 12 | 10:3/2 9:1/2 7 10 | 9:4`,
    low: () => notes`1:3/2 1:1/2 1:2 | 6:3/2 6:1/2 6:2 | 3:3/2 3:1/2 3:2 | 7,:3/2 7,:1/2 7,:2`, riff: () => notes`-:3/2 8+10+12:1/2 -:1/2 8+10+12:1/2 - | -:3/2 8+10+13:1/2 -:1/2 8+10+13:1/2 - | -:3/2 7+10+12:1/2 -:1/2 7+10+12:1/2 - | -:3/2 7+9+11:1/2 -:1/2 7+9+11:1/2 -`,
    cuts: [({ amen }) => cut(amen, "abcdefgh ijklmnop abcdefgh ijklm4nop4"), ({ amen }) => cut(amen, "abcdc4c4gh ijmne4e4o4p abghcdc6/_ ijklm3n3o8/_"), ({ amen }) => cut(amen, "a4bc<d a4bc<d e8/_e8\\_ ijklm<n<o4p4 abcm e12/____ o4p4m4")] },
  { title: "ward rave", bpm: 180, keys: ["f minor", "f# minor"], kit: "press", plan: 1, room: [1.4, 0.8, 0.25], word: ["what"],
    lead: () => stab("rave", { level: -4, octave: 4, echo: -14 }), other: () => bell("glass", { level: -7, octave: 5 }), pads: () => haze("strings", { level: -9, octave: 4 }), bass: () => sub808({ level: -5, drive: 3, ring: 1.4 }), stabs: () => stab("hoover", { level: -10, octave: 3 }),
    way: () => chords`i | i | VI | VII`,
    amen: () => tape(hits({ kick: "X-x---x---x--x-- X-x---x---x--x--", snare: "----X--o-o-oX--o ----X--o-o-oX-oo", hat: "xxxxxxx-xxxxx-xx", open: "-------x-----x--" }), "studio", { bpm: 126, worn: 0.5 }),
    tune: () => notes`8:3/4 8:3/4 8:1/2 7 5 | 8:3/4 8:3/4 10:1/2 9 7 | 6:3/4 6:3/4 6:1/2 8 10 | 9:3/2 7:1/2 9:2`, tune2: () => notes`8:3/4 8:3/4 8:1/2 12 10 | 8:3/4 8:3/4 10:1/2 14 12 | 13:3/4 13:3/4 12:1/2 10 8 | 9:1/2 10:1/2 11:1/2 12:1/2 14:2`,
    low: () => notes`1:3/4! 1:3/4! 1:1/2! 1:2 | 1:3/4! 1:3/4! 3:1/2! 1:2 | 6:3/4! 6:3/4! 6:1/2! 6:2 | 7:3/4! 7:3/4! 7:1/2! 5:2`, riff: () => notes`1+5+8:1/4 -:3/4 1+5+8:1/4 -:11/4 | -:4 | 6+10+13:1/4 -:3/4 6+10+13:1/4 -:11/4 | 7+11+14:1/2 -:7/2`,
    cuts: [({ amen }) => cut(amen, "abcdefgh abcdefgh ijklmnop ijkle4e4m4p"), ({ amen }) => cut(amen, "aac4daac4d ijmnijm8/_ abc<dabc<d e3e3e3e3m4m6o8p"), ({ amen }) => cut(amen, "a8/_e4e4 a8\\_m4m4 abcdefgh mnom16/____ ijklm4n4o6p8")] },
  { title: "box of teeth", bpm: 190, keys: ["e minor", "f minor"], kit: "steel", plan: 2, room: [3, 1.5, 0.3], word: ["no"],
    lead: () => musicbox({ level: -5, octave: 5, echo: -13 }), other: () => violin({ level: -6, octave: 4 }), pads: () => voice("oo", { choir: true, octave: 4, level: -16 }), bass: () => reese({ level: -6, open: 520, drive: 3.4 }), stabs: () => stab("organ", { level: -11, octave: 3 }),
    way: () => chords`i | iv | VI | v`,
    amen: () => tape(hits({ kick: "X-----x--xx----- X--x--x---x-----", snare: "----X--x-o--X--- ----X--o-x--X-o-", hat: "x-x-x-x-x-x-x-x-", bell: "x---x---x---x---" }), "break", { bpm: 134 }),
    tune: () => notes`1 5 8:3/2 7:1/2 | 6 4 8:2 | 6 8 10:3/2 8:1/2 | 7 5 9:2`, tune2: () => notes`8:1/2 5:1/2 8:1/2 10:1/2 12:3/2 10:1/2 | 11:1/2 8:1/2 6:1/2 8:1/2 11:2 | 13:1/2 10:1/2 8:1/2 10:1/2 13:3/2 12:1/2 | 11:1/2 9:1/2 7:1/2 9:1/2 12:2`,
    low: () => notes`1 1:1/2 1:1/2 8 1 | 4 4:1/2 4:1/2 1 4 | 6 6:1/2 6:1/2 3 6 | 5 5:1/2 5:1/2 2 5`, riff: () => notes`-:2 5+8+10:1/2 -:3/2 | -:2 6+8+11:1/2 -:3/2 | -:2 6+8+10:1/2 -:3/2 | -:2 5+7+9:1/2 5+7+9:1/2 -`,
    cuts: [({ amen }) => cut(amen, "abcdefgh ijklmnop abcdefgh mnopm4n4o4p4"), ({ amen }) => cut(amen, "ab#c#defgh ijc4c4m<nop a3a3cda3a3gh e6/_e6\\_m4o4p4p4"), ({ amen }) => cut(amen, "a_~c_~e4e4g4h4 i_~k_~m8/_o8\\_ abcdm4m4m4m4 a16/____e4e8.")] },
  { title: "cathedral dial-up", loud: 0, bpm: 168, keys: ["d minor", "c minor"], kit: "hall", plan: 0, room: [4.5, 1.9, 0.5], word: ["hey"],
    lead: () => voice("ah", { level: 1, octave: 4, echo: -12 }), other: () => musicbox({ level: -7, octave: 5 }), pads: () => haze("glass", { level: -10, octave: 4 }), bass: () => sub808({ octave: 2, level: -5, drive: 2, ring: 2.4 }), stabs: () => stab("brass", { level: -11, octave: 3 }),
    way: () => chords`VI | VII | i | i`,
    amen: () => tape(hits({ kick: "X--x--x---x----- X-x---x--x------", snare: "----X--o----X--o ----X--o-o--X-oo", hat: "x-xxx-x-x-xxx-x-", open: "---------------- --------------x-" }), "break", { bpm: 144 }),
    tune: () => notes`8:3 7 | 9:3 7 | 5:2 8:2 | 7:1/2 5:7/2`, tune2: () => notes`10:3 8 | 11:3 9 | 12:2 10:2 | 9:1/2 8:7/2`,
    low: () => notes`6:3! 6:1/2! 5:1/2 | 7:3! 7:1/2! 6:1/2 | 1:3! 1:1/2! 3:1/2 | 1:2! 5:2`, riff: () => notes`-:4 | -:7/2 9+11+14:1/2 | -:4 | -:5/2 8+10+12:1/2 8+10+12:1/2 -:1/2`,
    cuts: [({ amen }) => cut(amen, "abcdefgh ijklmnop abcdefgh ijklmno4p4"), ({ amen }) => cut(amen, "abcde<f<gh ijklc3c3o4p abcda<b<c<d< e4e4e6e6e8/_o8p8"), ({ amen }) => cut(amen, "ababcdcd ijijm4m4o4p4 a4a4c<dg4g4e<f m12/___m12\\___")] },
  { title: "acid postman", bpm: 200, keys: ["a minor", "g phrygian"], kit: "gabber", plan: 1, room: [1, 0.5, 0.15], word: ["rewind"],
    lead: () => acid({ level: -3, octave: 3, res: 0.86, drive: 2.6, echo: -16 }), other: () => stab("rave", { level: -8, octave: 4 }), pads: () => haze("air", { level: -9, octave: 4 }), bass: () => reese({ level: -6, open: 700, drive: 3.6 }), stabs: () => stab("hoover", { level: -10, octave: 3 }),
    way: () => chords`i | i | VII | VI`,
    amen: () => tape(hits({ kick: "X--x--x---x----- X-----x---xx----", snare: "----X-o--o--X--- o---X--o-o--X-X-", ride: "x---x---x---x---", foot: "--x---x---x---x-" }), "heavy", { bpm: 132 }),
    tune: () => notes`1:1/2 1:1/2 8:1/2~ 1:1/2 3:1/2 1:1/2 7:1/2~ 5:1/2 | 1:1/2 1:1/2 8:1/2~ 1:1/2 5:1/2 4:1/2 3:1/2~ 2:1/2 | 7,:1/2 7,:1/2 7:1/2~ 7,:1/2 2:1/2 7,:1/2 5:1/2~ 4:1/2 | 6,:1/2 6,:1/2 6:1/2~ 6,:1/2 1:1/2 3:1/2 5:1/2~ 7:1/2`,
    tune2: () => notes`8:1/2 1:1/2 8:1/4 8:1/4 1:1/2 10:1/2~ 8:1/2 7:1/2~ 5:1/2 | 8:1/2 1:1/2 8:1/4 8:1/4 1:1/2 12:1/2~ 11:1/2 10:1/2~ 9:1/2 | 7:1/2 7,:1/2 7:1/4 7:1/4 7,:1/2 9:1/2~ 7:1/2 5:1/2~ 4:1/2 | 6:1/2 6,:1/2 6:1/4 6:1/4 8:1/2 10:1/2~ 12:1/2 14:1/2~ 15:1/2`,
    low: () => notes`1:1/2 -:1/2 1:1/2 -:1/2 1:1/2 -:1/2 1 | 1:1/2 -:1/2 1:1/2 -:1/2 1:1/2 -:1/2 3 | 7,:1/2 -:1/2 7,:1/2 -:1/2 7,:1/2 -:1/2 7, | 6:1/2 -:1/2 6:1/2 -:1/2 6:1/2 -:1/2 5`, riff: () => notes`8+10+12:1/2 -:7/2 | -:3 8+10+12:1/2 -:1/2 | 7+9+11:1/2 -:7/2 | -:3 6+8+10:1/2 6+8+10:1/2`,
    cuts: [({ amen }) => cut(amen, "abcdefgh ijklmnop abcdefgh ijklm4n4op"), ({ amen }) => cut(amen, "a4bc4da4bc4d ijijklmn e3e3gh e3e3gh m8/_m8\\_o4o4o6p8"), ({ amen }) => cut(amen, "aeaeaeae a4e4a4e4a6e6a8e8 abc<d<efg<h< m16/____e4e8e8")] },
  { title: "blue corridor", bpm: 172, keys: ["c dorian", "d dorian"], kit: "room", plan: 2, room: [1.9, 1, 0.5], word: ["yeah"],
    lead: () => trumpet({ level: -1.5, octave: 4, echo: -13 }), other: () => bell("glass", { level: -9, octave: 5 }), pads: () => epiano({ level: -6, octave: 4 }), bass: () => sub808({ octave: 2, level: -5, drive: 1.6, ring: 1.6 }), stabs: () => stab("organ", { level: -10, octave: 3 }),
    way: () => chords`i9 | IV7 | i9 | VII7`,
    amen: () => tape(hits({ kick: "X-x-----X-x---x- X-x-----X--x----", snare: "----X-o-----X--o ----X--o-o--X-x-", ride: "x---x-x-x---x-x-", foot: "----x-------x---" }), "studio", { bpm: 128, worn: 0.6 }),
    tune: () => notes`-:1/2 5:1/2 8:1/2 9:1/2 10:2 | 9:1/2 8:1/2 6:3 | -:1/2 5:1/2 8:1/2 9:1/2 12:2 | 11:1/2 9:1/2 8:3`, tune2: () => notes`-:1/2 10:1/2 12:1/2 13:1/2 12:2 | 11:1/2 10:1/2 8:3 | -:1/2 10:1/2 12:1/2 14:1/2 15:2 | 14:1/2 11:1/2 8:3`,
    low: () => notes`1:3/2 5:1/2 7 8 | 4:3/2 8:1/2 6 5 | 1:3/2 3:1/2 5 7 | 7:3/2 4:1/2 2 1`, riff: () => notes`-:3/2 7+9+10:1/2 -:2 | -:3/2 6+8+10:1/2 -:2 | -:3/2 7+9+10:1/2 -:2 | -:3/2 7+9+11:1/2 - 7+9+11:1/2 -:1/2`,
    cuts: [({ amen }) => cut(amen, "abcdefgh ijklmnop abcdefgh ijklmnop"), ({ amen }) => cut(amen, "abcdghcd ijklopkl abc3dgh3cd m4nopm4n4o4p4"), ({ amen }) => cut(amen, "abc<dabc<d e4fg4he4fg4h ijklm<n<o<p< c6/_c6/_c8/_c8/_")] },
  { title: "bow and wire", bpm: 178, keys: ["g harmonic", "f harmonic"], kit: "wood", plan: 0, room: [2.4, 1.1, 0.35], word: ["go"],
    lead: () => violin({ level: 1, octave: 4, echo: -14 }), other: () => piano({ level: -5, octave: 5 }), pads: () => strings("cello", { level: -9, octave: 3 }), bass: () => reese({ level: -7, open: 380 }), stabs: () => stab("brass", { level: -10, octave: 3 }),
    way: () => chords`i | iv | V | i`,
    amen: () => tape(hits({ kick: "X-x-------xx---- X-x-------x-----", snare: "----X--o-o--X--o -o--X--o-o----X-", hat: "x-x-x-x-x-x-x-x-", open: "--------------x- ----------------" }), "room", { bpm: 140 }),
    tune: () => notes`8:3/2 7:1/2 8 5 | 6:3/2 5:1/2 4:2 | 5:3/2 4:1/2 5 7 | 8:2 5:2`, tune2: () => notes`8:1/2 9:1/2 10:1/2 9:1/2 8:1/2 7:1/2 8 | 11:1/2 10:1/2 9:1/2 8:1/2 6:2 | 7:1/2 9:1/2 12:1/2 11:1/2 9:1/2 7:1/2 5 | 8:1/2 10:1/2 12:3`,
    low: () => notes`1:2 5 1 | 4:2 1 4 | 5:2 2 5 | 1:2 3:1/2 2:1/2 1`, riff: () => notes`8+10+12:1/4 8+10+12:1/4 -:7/2 | -:4 | 7+9+12:1/4 7+9+12:1/4 -:7/2 | -:3 8+10+12:1/2 -:1/2`,
    cuts: [({ amen }) => cut(amen, "abcdefgh ijklmnop abcdefgh ijm4m4opp4p4"), ({ amen }) => cut(amen, "a3bc3da3bc3d mnopmnop abcde4f4g4h4 e3/_e3\\_m8/_op"), ({ amen }) => cut(amen, "a_v b_^ c4c4 g4h4 ijk<lm<no<p abc6/_e6/_m6/_ a4e4m4c4c4p4o8.")] },
  { title: "continue?", bpm: 196, keys: ["f minor", "e minor"], kit: "machine", plan: 1, room: [1.2, 0.6, 0.1], word: ["ay"],
    lead: () => lead({ level: -2, octave: 5, shape: "square", voices: 1, open: 6000, echo: -15 }), other: () => lead({ level: -10, octave: 5, shape: "square", voices: 1 }), pads: () => haze("strings", { level: -10, octave: 4 }), bass: () => reese({ level: -7, open: 600 }), stabs: () => stab("rave", { level: -10, octave: 3 }),
    way: () => chords`i | VI | VII | v`,
    amen: () => tape(hits({ kick: "X-----x-X-x----- X-----x---xx----", snare: "----X--o----X--o ----X--o-o--X-X-", hat: "x-xxx-x-x-xxx-xx", crash: "x--------------- ----------------" }), "press", { bpm: 140 }),
    tune: () => notes`1:1/2 5:1/2 8:1/2 5:1/2 10:1/2 9:1/2 8 | 6:1/2 8:1/2 10:1/2 8:1/2 12:1/2 10:1/2 8 | 7:1/2 9:1/2 11:1/2 9:1/2 12:1/2 11:1/2 9 | 10:1/2 9:1/2 7:1/2 5:1/2 7:2`, tune2: () => notes`8:1/2 8:1/2 12:1/2 10:1/2 12 15 | 13:1/2 12:1/2 10:1/2 8:1/2 10 13 | 11:1/2 11:1/2 14:1/2 13:1/2 11 9 | 12:1/2 11:1/2 9:1/2 7:1/2 9:2`,
    low: () => notes`1:1/2 8:1/2 1:1/2 8:1/2 1:1/2 8:1/2 5 | 6:1/2 1:1/2 6:1/2 1:1/2 6:1/2 1:1/2 3 | 7:1/2 2:1/2 7:1/2 2:1/2 7:1/2 2:1/2 4 | 5:1/2 2:1/2 5:1/2 2:1/2 5:1/2 7:1/2 5`, riff: () => notes`8+12:1/2 -:7/2 | 6+13:1/2 -:7/2 | 7+14:1/2 -:7/2 | 5+12:1/2 - 5+12:1/2 -:2`,
    cuts: [({ amen }) => cut(amen, "abcdefgh ijklmnop abcdefgh ijklm4m4m4m4"), ({ amen }) => cut(amen, "ab#ab#cdcd ij#ij#klm8p8 a3bc3de3fg3h m4/_m4/_m8/_m8/_"), ({ amen }) => cut(amen, "a#4a#4c#da#4a#4c#d m16/___m16\\___ abghcdef e4e4e4e4e8e8e8e8")] },
];

const KICKS = () => hits({ kick: "X-------X--x----" }), HALF = () => hits({ kick: "X---------------", snare: "--------X-------" }).loud(0.5);
/** The breath is held: hands only, quicker and quicker, no bass, and then nothing. */
const rush = (name) => step(name, 4, 0.3, { drums: ({ amen }) => lid(cut(amen, "e_e_e_e_ e_e_e_e_ eeeeeeee e4e4e4e4e8e8..").loud(0.55), 0.2, 0.7), stomp: OFF, low: OFF, stab: OFF, tune: ({ tune }) => lid(tune.loud(0.7), 0.25, 0.75), pad: ({ pad }) => lid(pad.loud(0.7), 0.3, 0.75), air: () => hits({ rise: "x" }, 16) });

const PLANS = [
  // The tune first, then the knife; half way it is slow, and one hears what it was about.
  (t) => [
    step("the tune", 8, 0.42, { way: t.way, tune: t.tune, pad: t.pad }), step("a tape", 4, 0.5, { amen: t.amen, drums: ({ amen }) => lid(amen, 0.3, 0.6) }), rush("hold on"),
    step("drop", 8, 1, { drums: t.cuts[0], stomp: KICKS, low: t.low, tune: t.tune, pad: GONE, air: () => hits({ boom: "x" }, 32) }), step("the knife", 8, 1, { drums: t.cuts[1], stab: t.riff }), step("worse", 8, 1, { drums: t.cuts[2], tune: OFF, gap: () => 2 }),
    step("half time", 8, 0.42, { drums: ({ amen }) => drawn(amen).loud(0.5), stomp: HALF, stab: GONE, low: OFF, tune: t.tune, second: t.second, pad: t.pad, air: GONE, gap: GONE }), rush("up"),
    step("second drop", 8, 1, { drums: t.cuts[1], stomp: KICKS, low: ON, tune: t.tune2, second: GONE, shout: () => notes`1 -:15`, air: () => hits({ boom: "x" }, 32) }), step("all of it", 16, 1, { drums: t.cuts[0], stab: t.riff, second: t.second }),
    step("too much", 8, 1, { drums: t.cuts[2], shout: OFF, gap: () => 1 }), step("home", 8, 0.4, { drums: GONE, stomp: GONE, low: GONE, stab: GONE, shout: GONE, second: GONE, air: GONE, gap: GONE, tune: t.tune }),
  ],
  // It is there at once, and stops for nobody but the tune.
  (t) => [
    step("at once", 8, 0.97, { way: t.way, amen: t.amen, drums: t.cuts[0], stomp: KICKS, low: t.low }), step("stabs", 8, 1, { stab: t.riff, drums: t.cuts[1], gap: () => 2 }),
    step("the tune", 8, 0.42, { drums: OFF, stomp: OFF, low: OFF, stab: GONE, tune: t.tune, pad: t.pad, gap: GONE }), rush("hold on"),
    step("drop", 8, 1, { drums: t.cuts[0], stomp: ON, low: ON, tune: t.tune, pad: GONE, shout: () => notes`1 -:15`, air: () => hits({ boom: "x" }, 32) }), step("the knife", 8, 1, { drums: t.cuts[2], tune: t.tune2 }), step("stop", 1, 0.5, { drums: ({ amen }) => cut(amen, "a......."), stomp: OFF, low: OFF, tune: OFF, shout: OFF, air: OFF }),
    step("no", 7, 1, { drums: t.cuts[1], stomp: ON, low: ON, stab: t.riff }), step("half time", 8, 0.42, { drums: ({ amen }) => drawn(amen).loud(0.5), stomp: HALF, low: OFF, stab: GONE, tune: t.tune, second: t.second, pad: t.pad, air: GONE }), rush("up"),
    step("all of it", 8, 1, { drums: t.cuts[1], stomp: KICKS, low: ON, tune: t.tune2, second: t.second, stab: t.riff, shout: GONE, air: () => hits({ boom: "x" }, 32) }), step("still", 8, 1, { drums: t.cuts[0] }), step("worse", 8, 1, { drums: t.cuts[2], tune: t.tune, gap: () => 1 }),
    step("last", 4, 0.4, { drums: GONE, stomp: GONE, low: GONE, stab: GONE, second: GONE, air: GONE, gap: GONE }),
  ],
  // The tape at half its pace, and the tune over it; then the same tape as it was.
  (t) => [
    step("slow", 8, 0.36, { way: t.way, amen: t.amen, drums: ({ amen }) => drawn(amen).loud(0.5), stomp: HALF, tune: t.tune, pad: t.pad }), rush("hold on"),
    step("drop", 8, 1, { drums: t.cuts[0], stomp: KICKS, low: t.low, tune: t.tune, pad: GONE, air: () => hits({ boom: "x" }, 32) }), step("with stabs", 8, 1, { stab: t.riff, drums: t.cuts[1] }), step("bare", 8, 0.97, { tune: OFF, stab: OFF, drums: t.cuts[2], gap: () => 2 }),
    step("the tune", 8, 0.4, { drums: OFF, stomp: OFF, low: OFF, stab: GONE, tune: t.tune, second: t.second, pad: t.pad, air: GONE, gap: GONE }), rush("up"),
    step("second drop", 8, 1, { drums: t.cuts[1], stomp: ON, low: ON, tune: t.tune2, second: GONE, pad: GONE, shout: () => notes`1 -:15`, air: () => hits({ boom: "x" }, 32) }), step("all of it", 16, 1, { drums: t.cuts[0], stab: t.riff, second: t.second }), step("too much", 8, 1, { drums: t.cuts[2], shout: GONE, gap: () => 1 }),
    step("slow again", 8, 0.34, { drums: ({ amen }) => drawn(amen).loud(0.45), stomp: HALF, low: GONE, stab: GONE, second: GONE, tune: t.tune, air: GONE, gap: GONE }),
  ],
];

export function track(rand) {
  const n = Number(/(\d+)$/.exec(rand.seed)?.[1] ?? 1) - 1, t = { ...TRACKS[n % TRACKS.length] }, again = Math.floor(n / TRACKS.length);
  // (Under the tune and never over it: a voice sent up over 1500 Hz has all its mouth ring on one note, and screams.)
  t.pad = ({ way }) => way.loud(0.9); t.second = again % 2 ? ({ tune }) => tune.late(2).take(16).up(-2) : ({ tune }) => tune.filter((e) => e.dur >= 1).up(-2);
  const about = {
    title: t.title, kind: "breakcore", bpm: t.bpm + (again ? rand.int(-6, 6) : 0), key: t.keys[again % 2],
    players: {
      drums: drums(t.kit, { level: -1.5, press: 0.4 }), stomp: drums("gabber", { level: -8, press: 0 }), low: t.bass(), stab: t.stabs(), tune: t.lead(), second: t.other(), pad: t.pads(),
      shout: shout(t.word, { level: -8, room: -12, echo: -9 }), air: sweeps({ level: -9 }),
    },
    desk: { room: room({ seconds: t.room[0], size: t.room[1], dark: t.room[2], over: 200 }), echo: echo({ beats: 3 / 4, again: 0.38, into: "room" }) },
    master: { loud: t.loud ?? 0.5 },
  };
  return set(about, PLANS[(t.plan + again) % PLANS.length](t), ORDER);
}
export default (rand) => play(track(rand));
