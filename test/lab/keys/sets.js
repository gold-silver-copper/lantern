// The recordings of the keyboards' exam: none of these is ever fitted to. And those the fits here use.
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const HOME = fileURLToPath(new URL("../../..", import.meta.url));
const REFS = join(HOME, "refs");
const PITCH = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
const midi = (n, o) => PITCH[n] + 12 * o;
const many = (names, octaves, f) => octaves.flatMap((o) => names.map((n) => f(n, o)));

const VCSL = "https://raw.githubusercontent.com/sgossner/VCSL/master/", IOWA = "https://theremin.music.uiowa.edu/sound files/";
const vcsl = (path, m, vel) => ({ file: `vcsl/${path}`, from: VCSL + path, midi: m, vel });
const iowa = (path, m, vel = 0.95) => ({ file: `iowa/${path.split("/").at(-1)}`, from: IOWA + path, midi: m, vel });
const Z = "Chordophones/Zithers/", I = "Idiophones/Struck Idiophones/", A = "Aerophones/Edge-blown Aerophones/Renaissance Organ/", P = "MIS Pitches - 2014/Percussion/", G = "MIS/Percussion/gongs & tamtams/";

/** Each: who plays it (`make` of a version's players), whether it is struck, its recordings. */
export const EXAM = [
  { name: "piano, Steinway, pedal up", make: (o) => o.piano(), struck: true, refs: many(["E", "G#"], [2, 3, 4, 5], (n, o) => vcsl(`${Z}Grand Piano, Steinway B/NoSus/JHPiano_NoSus_Close_${n}${o}_vl3_rr1.wav`, midi(n, o + 1), 0.7)) },
  { name: "piano, Kawai", make: (o) => o.piano(), struck: true, refs: many([2, 3, 4], [0, 1, 2, 3, 4, 5, 6], (l, o) => vcsl(`${Z}Grand Piano, Kawai/Sustains/GPiano_sus_F#${o}_v${l}_rr1_Player.wav`, midi("F#", o + 2), [0, 0, 0.35, 0.65, 0.9][l])) },
  { name: "piano, Steinway, pedal down", make: (o) => o.piano({ pedal: true }), struck: true, refs: many(["D", "G#"], [1, 2, 3, 4, 5, 6], (n, o) => [2, 4].map((l) => vcsl(`${Z}Grand Piano, Steinway B/Sus/JHPiano_Sus_Close_${n}${o}_vl${l}_rr1.wav`, midi(n, o + 1), l === 2 ? 0.5 : 0.95))).flat() },
  { name: "piano worn, Knight", make: (o) => o.piano({ worn: 0.3 }), struck: true, refs: many(["D#", "F"], [1, 2, 3, 4, 5], (n, o) => [1, 2].map((l) => vcsl(`${Z}Upright Piano, Knight/Sustains/Player_vl${l}_rr1_${n}${o}.wav`, midi(n, o + 2), l === 1 ? 0.5 : 0.85))).flat() },
  { name: "harpsichord, a fifth maker", make: (o) => o.harpsichord(), struck: true, refs: many(["D#", "G", "A"], [1, 2, 3, 4], (n, o) => vcsl(`${Z}Harpsichord, Unk/Sustains/Harpsi4_Sus_Main_${n}${o}_rr1.wav`, midi(n, o + 2), 0.75)) },
  { name: "organ full, Renaissance", make: (o) => o.organ("full"), refs: many(["E", "G#"], [1, 2, 3, 4], (n, o) => vcsl(`${A}Full/RenOrgan_Full_Room_${n}${o}_rr1.wav`, midi(n, o + 3), 0.75)) },
  { name: "organ flute, Renaissance", make: (o) => o.organ("flute"), refs: many(["E", "G#"], [1, 2, 3, 4], (n, o) => vcsl(`${A}8'/RenOrgan_8foot_Room_${n}${o}_rr1.wav`, midi(n, o + 3), 0.75)) },
  { name: "tamtam, unfitted", make: (o) => o.tamtam(), struck: true, refs: [iowa(`${G}22tamtam.ff.aif`, 43, 0.8), vcsl(`${I}Gong 1/gong_fff.wav`, 49, 0.95), vcsl(`${I}Gong 1/gong_mf.wav`, 49, 0.5), iowa(`${G}20windgong.ff.aif`, 44, 0.8)] },
  { name: "marimba, Iowa", make: (o) => o.marimba(), struck: true, refs: [["Gb2", 42], ["F3", 53], ["C4", 60], ["F5", 77], ["C6", 84]].map(([n, m]) => iowa(`${P}Marimba/Marimba.yarn.ff.${n}.stereo.aif`, m)) },
  { name: "vibraphone, Iowa", make: (o) => o.vibraphone({ motor: 0, pedal: true }), struck: true, refs: [["Gb3", 54], ["F4", 65], ["C5", 72], ["Gb5", 78]].map(([n, m]) => iowa(`${P}Vibraphone/Vibraphone.sustain.ff.${n}.stereo.aif`, m)) },
  { name: "xylophone, Iowa", make: (o) => o.xylophone(), struck: true, refs: [["F4", 65], ["F5", 77], ["F6", 89]].map(([n, m]) => iowa(`${P}Xylophone/Xylophone.hardrubber.ff.${n}.stereo.aif`, m)) },
  { name: "glockenspiel, Iowa brass", make: (o) => o.glockenspiel(), struck: true, refs: [["F5", 77], ["C6", 84], ["F6", 89], ["C7", 96]].map(([n, m]) => iowa(`${P}Bells/bells.brass.ff.${n}.stereo.aif`, m)) },
  { name: "tubular, D F B", make: (o) => o.tubular(), struck: true, refs: [["D4_v4_2", 62], ["F4_v4_1", 65], ["B4_v4_1", 71]].map(([n, m]) => vcsl(`${I}Tubular Bells 2/TB_hit_${n}.wav`, m, 0.9)) },
];

export const FITS = {
  worn: [...many([1, 2], [0, 1, 2, 3, 4, 5, 6], (l, o) => vcsl(`${Z}Upright Piano, Knight/Sustains/Player_vl${l}_rr1_C#${o}.wav`, midi("C#", o + 2), l === 1 ? 0.5 : 0.85)),
    ...many([1, 3], [0, 1, 2, 3, 4, 5], (l, o) => vcsl(`${Z}Upright Piano, Yamaha/Sustains/Upright1_Sus_C${o}_vl${l}_rr1.wav`, midi("C", o + 2), l === 1 ? 0.3 : 0.9))],
  tamtam: [vcsl(`${I}Gong 1/gong_f.wav`, 49, 0.75), vcsl(`${I}Gong 1/gong_2_f.wav`, 49, 0.75), iowa(`${G}28tamtam.ff.aif`, 40, 0.8), iowa(`${G}40tamtam.ff.aif`, 36, 0.8), vcsl(`${I}Gong 1/gong_p.wav`, 49, 0.25), vcsl(`${I}Gong 1/gong_2_mp.wav`, 49, 0.4), iowa(`${G}40tamtam.mf.aif`, 36, 0.45)],
  harpsichord: many([1, 2, 3, 4, 5], [0], (o) => [vcsl(`${Z}Harpsichord, Flemish/Sustains/Low/HarpsiRH_Low_Far_C${o}_rr1.wav`, midi("C", o + 2), 0.75), vcsl(`${Z}Harpsichord, French/Sustains/Harpsi2_Normal_C${o}_rr1_Main.wav`, midi("C", o + 2), 0.75)]).flat(),
};

/** Brings a recording into refs/ if it is not there. Its path, or nothing if it is not to be had. */
export async function fetched({ file, from }) {
  const at = join(REFS, file);
  if (existsSync(at)) return at;
  for (let turn = 0; turn < 3; turn++) {
    try {
      const answer = await fetch(from.split("/").map((x, i) => (i < 3 ? x : encodeURIComponent(x))).join("/"), { headers: { "user-agent": "lantern (measures instruments)" } });
      if (!answer.ok) { console.log(`not to be had (${answer.status}): ${file}`); return null; }
      mkdirSync(dirname(at), { recursive: true });
      writeFileSync(`${at}.part`, new Uint8Array(await answer.arrayBuffer())); renameSync(`${at}.part`, at);
      return at;
    } catch (e) { console.log(`${file}: ${e.message}`); await new Promise((ok) => setTimeout(ok, 3000)); }
  }
  return null;
}

/** All players of a version: this one's, or `evening`'s beside it. */
export async function players(which) {
  const root = which === "evening" ? join(HOME, "..", "evening") : HOME;
  const all = await Promise.all(["keys", "organs", "struck"].map((x) => import(join(root, "players", `${x}.js`))));
  return Object.assign({}, ...all);
}
/** Seconds a note is held: all of a struck one, else until it falls away for good. */
export function held(x, struck) {
  if (struck) return x.length / 48000;
  const e = [];
  for (let i = 0; i + 2400 <= x.length; i += 2400) { let s = 0; for (let k = 0; k < 2400; k++) s += x[i + k] ** 2; e.push(Math.sqrt(s)); }
  const top = Math.max(...e);
  return Math.max(1, e.findLastIndex((v) => v > top * 0.25)) * 0.05;
}
