// What the keyboards are held against. The recordings are of VCSL (Versilian
// Community Sample Library, CC0), fetched into refs/vcsl/ when first asked for. A
// row has one take a note of each of two or more instruments, so that `theirs` is
// how far one real instrument is from another, not from itself.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { epiano, harpsichord, piano } from "../../players/keys.js";
import { organ } from "../../players/organs.js";
import { Room } from "../../players/dsp.js";

/** A recording of VCSL by its path there. */
export async function vcsl(path) {
  const file = join(fileURLToPath(new URL("../..", import.meta.url)), "refs", "vcsl", path);
  if (!existsSync(file)) {
    const answer = await fetch("https://raw.githubusercontent.com/sgossner/VCSL/master/" + path.split("/").map(encodeURIComponent).join("/"));
    if (!answer.ok) throw new Error(`${path}: ${answer.status}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, new Uint8Array(await answer.arrayBuffer()));
  }
  return file;
}
/** A note of a 1977 Mark I (Jeff Learman's jRhodes3d, CC BY 4.0), taken from its harp's own socket. */
async function rhodes(note, layer, vel) {
  const file = join(fileURLToPath(new URL("../..", import.meta.url)), "refs", "rhodes", `A_0${note}_${layer}.flac`);
  if (!existsSync(file)) {
    const answer = await fetch(`https://raw.githubusercontent.com/sfzinstruments/jlearman.jRhodes3d/HEAD/jRhodes3d-mono/A_0${note}_${layer}.flac`);
    if (!answer.ok) throw new Error(`${note}: ${answer.status}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, new Uint8Array(await answer.arrayBuffer()));
  }
  return { path: file, midi: Number(note.slice(0, 2)), vel };
}
const strings = "Chordophones/Zithers/";
const steinway = async (o, layer, vel) => ({ path: await vcsl(`${strings}Grand Piano, Steinway B/Sus/JHPiano_Sus_Close_C${o}_vl${layer}_rr1.wav`), vel, midi: 12 + 12 * o });
const kawai = async (o, layer, vel) => ({ path: await vcsl(`${strings}Grand Piano, Kawai/Sustains/GPiano_sus_C${o - 1}_v${layer}_rr1_Player.wav`), vel, midi: 12 + 12 * o });
const knight = async (o, layer, vel) => ({ path: await vcsl(`${strings}Upright Piano, Knight/Sustains/Player_vl${layer}_rr1_C#${o}.wav`), vel, midi: 25 + 12 * o });
const yamaha = async (o, layer, vel) => ({ path: await vcsl(`${strings}Upright Piano, Yamaha/Sustains/Upright1_Sus_C${o}_vl${layer}_rr1.wav`), vel, midi: 24 + 12 * o });
const each = (list, f) => Promise.all(list.flatMap(f));
const octaves = [1, 2, 3, 4, 5, 6, 7];

const jack = async (maker, path, midi) => ({ path: await vcsl(`${strings}Harpsichord, ${maker}/Sustains/${path}`), vel: 0.75, midi });
const pipes = "Aerophones/Edge-blown Aerophones/";
/** A player heard in a room that rings `seconds`: organs are not to be had without one. */
const inside = (player, seconds, wet) => ({ ...player, make(at) {
  const one = player.make(at), room = new Room(at.rate, seconds, 0.45, 1.3);
  let l, r, a, b;
  return { ...one, run(L, R, from, to) {
    if (!l) [l, r, a, b] = [0, 1, 2, 3].map(() => new Float32Array(L.length));
    one.run(l, r, from, to); room.run(l, r, a, b, from, to);
    for (let i = from; i < to; i++) { L[i] += l[i] + a[i] * wet; R[i] += r[i] + b[i] * wet; }
  } };
} });
const rode = async (n, midi, hold) => ({ path: `Keys/Organ/${n}.wav`, midi, vel: 0.75, ...hold });
const renaissance = async (stop, name, o, midi) => ({ path: await vcsl(`${pipes}Renaissance Organ/${stop}/RenOrgan_${name}_Room_C${o}_rr1.wav`), midi, vel: 0.75 });
const two = (n) => String(n).padStart(2, "0");

export default [
  { name: "piano soft", player: piano(), struck: true, refs: await each(octaves, (o) => [steinway(o, 2, 0.5), kawai(o, 2, 0.35)]) },
  { name: "piano", player: piano(), struck: true, refs: await each(octaves, (o) => [steinway(o, 3, 0.7), kawai(o, 3, 0.65)]) },
  { name: "piano hard", player: piano(), struck: true, refs: await each(octaves, (o) => [steinway(o, 4, 0.95), kawai(o, 4, 0.9)]) },
  { name: "piano worn", player: piano({ worn: 0.3 }), struck: true, refs: await each([0, 1, 2, 3, 4, 5, 6], (o) => [knight(o, 2, 0.85), yamaha(o, 3, 0.9)]) },
  { name: "worn soft", player: piano({ worn: 0.3 }), struck: true, refs: await each([0, 1, 2, 3, 4, 5], (o) => [knight(o, 1, 0.5), yamaha(o, 1, 0.3)]) },
  { name: "harpsichord", player: harpsichord({ stop: "back" }), struck: true, refs: await each([1, 2, 3, 4, 5], (o) => [
    jack("Flemish", `Low/HarpsiRH_Low_Far_C${o}_rr1.wav`, 24 + 12 * o), jack("French", `Harpsi2_Normal_C${o}_rr1_Main.wav`, 24 + 12 * o)]) },
  { name: "harpsi front", player: harpsichord({ stop: "front" }), struck: true, refs: await each([2, 3, 4], (o) => [
    jack("Flemish", `High/HarpsiRH_High_Far_F#${o}_rr1.wav`, 30 + 12 * o), jack("English", `Normal/ZuckermannKitHarpsi_Normal_Sus_F#${o}_rr1.wav`, 30 + 12 * o), jack("Italian", `stop1/Harpsichord_stop1_F#${o}_1.wav`, 30 + 12 * o)]) },
  { name: "harpsi lute", player: harpsichord({ stop: "lute" }), struck: true, refs: await each([1, 3, 4, 5], (o) => [jack("English", `Lute/ZuckermannKitHarpsi_Lute_Sus_C${o}_rr1.wav`, 24 + 12 * o)]) },
  // (One instrument only: `theirs` is from one force to the next.)
  { name: "epiano", player: epiano({ tremolo: 0, drive: 0 }), struck: true, refs: await each(["29__F1", "40__E2", "50__D3", "62__D4", "76__E5", "86__D6"], (n) => [rhodes(n, 2, 0.8), rhodes(n, 4, 0.4), rhodes(n, 5, 0.2)]) },
  { name: "organ full", player: inside(organ("full"), 1.8, 0.6), refs: await each([1, 2, 3, 4, 5], (o) => [rode(`Loud/Rode_Man3Open_${two(12 * o - 11)}`, 24 + 12 * o), renaissance("Full", "Full", o, 36 + 12 * o)]) },
  { name: "organ flute", player: inside(organ("flute"), 1.8, 0.6), refs: await each([1, 2, 3, 4, 5], (o) => [rode(`Quiet/NT5_Man3Quiet_${110 + 12 * o}_rr1`, 24 + 12 * o), renaissance("8'", "8foot", o, 36 + 12 * o)]) },
  { name: "organ pedal", player: inside(organ("pedal"), 1.8, 0.6), refs: await each([1, 7, 13, 19, 25, 31], (n) => [rode(`Loud/Rode_Pedal_${two(n)}`, 23 + n)]) },
];
