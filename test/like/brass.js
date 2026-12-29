// What the brass is held against: University of Iowa's and VSCO 2's, as in winds.js.
import { horn, trombone, trumpet, tuba } from "../../players/brass.js";
import { FF, MF, PP, rows } from "./winds.js";

const V = "Brass/";
export default [
  ...await rows("horn", horn(), [["Bb1", "Brass/frenchhorn/Horn.DYN.Bb1B1.aiff", "A#0", "softmiddlehard"], ["Bb2", "Brass/frenchhorn/Horn.DYN.C2B2.aiff", "A#1", "soft"], ["D4", "Brass/frenchhorn/Horn.DYN.C4B4.aiff", "D3", "softmiddlehard"], ["C4", "Brass/frenchhorn/Horn.DYN.C4B4.aiff", "C3"], ["F4", "Brass/frenchhorn/Horn.DYN.C4B4.aiff", "F3", "softmiddlehard"], ["D5", "Brass/frenchhorn/Horn.DYN.C5F5.aiff", "D4", "middlehard"], ["Eb2", "Brass/frenchhorn/Horn.DYN.C2B2.aiff", "D#1", "soft"]],
    { soft: ["pp", PP, `${V}F Horn/sus/MOHorn_sus_NOTE_v1_1.wav`, 0.4], middle: ["mf", MF, `${V}F Horn/sus/MOHorn_sus_NOTE_v2_1.wav`, 0.62], hard: ["ff", FF, `${V}F Horn/sus/MOHorn_sus_NOTE_v3_1.wav`, 0.88] }),
  ...await rows("trumpet", trumpet(), [["F3", "Brass/Bbtrumpet/Trumpet.novib.DYN.E3B3.aiff", "F2"], ["C4", "Brass/Bbtrumpet/Trumpet.novib.DYN.C4B4.aiff", "C3"], ["G4", "Brass/Bbtrumpet/Trumpet.novib.DYN.C4B4.aiff", "G3"], ["D5", "Brass/Bbtrumpet/Trumpet.novib.DYN.C5B5.aiff", "D4"], ["A5", "Brass/Bbtrumpet/Trumpet.novib.DYN.C5B5.aiff", "A4"]],
    { soft: ["pp", PP, `${V}Trumpet/sus/Sum_SHTrumpet_sus_NOTE_v1_rr1.wav`, 0.4], hard: ["ff", FF, `${V}Trumpet/sus/Sum_SHTrumpet_sus_NOTE_v3_rr1.wav`, 0.88] }),
  ...await rows("trombone", trombone(), [["F2", "Brass/tenortrombone/TenorTrombone.DYN. E2B2.aiff", "F1", "hard"], ["Bb2", "Brass/tenortrombone/TenorTrombone.DYN. E2B2.aiff", "A#1", "hard"], ["F3", "Brass/tenortrombone/TenorTrombone.DYN.C3B3.aiff", "F2"], ["C4", "Brass/tenortrombone/TenorTrombone.DYN.C4B4.aiff", "C3"], ["F4", "Brass/tenortrombone/TenorTrombone.DYN.C4B4.aiff", "F3"]],
    { soft: ["pp", PP, `${V}Tenor Trombone/sus/tenortbn_sus_NOTE_v1_1.wav`, 0.4], middle: ["mf", MF, `${V}Tenor Trombone/sus/tenortbn_sus_NOTE_v2_1.wav`, 0.62], hard: ["ff", FF, `${V}Tenor Trombone/sus/tenortbn_sus_NOTE_v3_1.wav`, 0.88] }),
  ...await rows("tuba", tuba(), [["F1", "Brass/tuba/Tuba.DYN.C1B1.aiff", "F0", "middlehard"], ["Bb1", "Brass/tuba/Tuba.DYN.C1B1.aiff", "A#0"], ["Eb2", "Brass/tuba/Tuba.DYN.C2B2.aiff", "D#1"], ["Bb2", "Brass/tuba/Tuba.DYN.C2B2.aiff", "A#1"], ["F3", "Brass/tuba/Tuba.DYN.C3C4.aiff", "F2"]],
    { soft: ["pp", PP, `${V}Tuba/sus/Tuba3_sus_NOTE_v1_rr1_Mid.wav`, 0.4], middle: ["mf", MF, `${V}Tuba/sus/Tuba3_sus_NOTE_v2_rr1_Mid.wav`, 0.62], hard: ["ff", FF, `${V}Tuba/sus/Tuba3_sus_NOTE_v3_rr1_Mid.wav`, 0.88] }),
  // The mutes and the short notes are of VSCO 2 alone: `theirs` is the next note of the same instrument, a harder yardstick.
  ...["straight", "harmon"].map((mute) => ({ name: `trumpet-${mute}`, player: trumpet({ mute }), refs: [["A#2", 58], ["C3", 60], ["G3", 67, "G#3", 68], ["A#3", 70], ["D4", 74], ["F4", 77]].flatMap(([n, m, n2 = n, m2 = m]) => [["v1", 0.4], ["v3", 0.88]].map(([v, vel]) => {
    const [a, b] = mute === "harmon" ? [n2, m2] : [n, m];
    return { path: `${V}Trumpet/${mute}M-sus/Sum_SHTrumpet_${mute}M-sus_${a}_${v}_rr1.wav`, midi: b, vel };
  })) })),
  { name: "trumpet-short", player: trumpet(), tone: "stac", refs: [["A2", 57], ["A#3", 70]].flatMap(([n, m]) => ["v1_rr1", "v1_rr2", "v3_rr1", "v3_rr2"].map((v) => ({ path: `${V}Trumpet/stac/Sum_SHTrumpet_stac_${n}_${v}.wav`, midi: m, vel: v[1] === "1" ? 0.4 : 0.88 }))) },
  { name: "horn-short", player: horn(), tone: "stac", refs: ["v1_rr1", "v1_rr2", "v2_rr1", "v2_rr2"].map((v) => ({ path: `${V}F Horn/stac/MOHorn_stac_A2_${v}.wav`, midi: 57, vel: v[1] === "1" ? 0.4 : 0.62 })) },
];
