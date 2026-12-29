// node test/lab/tighter.js OUT: each guitar and wobble by itself on low notes, in dB as test/level.js hears
// them, with the bands, and the wobbles and guitars one after another as a file. Goes when the ears are satisfied.
import { mkdirSync, writeFileSync } from "node:fs";
import { Renderer } from "../../engine/render.js";
import { wav } from "../../engine/wav.js";
import { notes, riff } from "../../music/index.js";
import { perform, song } from "../../music/song.js";
import { guitar, wobble } from "../../players/index.js";
import { level } from "../level.js";

const RIFF = riff("X-xx--x-3-x-X--. xxx-x-X-5-3-s---"), WUB = notes`1:1*2 1:1*3 3:1*4 1:1*1 | 5:2*6 4:1*3 1:1*2`;
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const solo = (player, x) => {
  const made = song({ bpm: 140, key: "f# minor", players: { x: { ...player, room: -60, echo: -60, duck: 0 } } }, function* () { yield { bars: 2, heat: 0.85, x }; }), score = perform(made), n = score.sounding;
  const [L, R] = [new Float32Array(n), new Float32Array(n)];
  new Renderer(score, made).fill(L, R);
  return [L, R];
};
const show = (name, player, x) => {
  const [L, R] = solo(player, x), all = Math.sqrt(L.reduce((a, v) => a + v * v, 0) / L.length), k = 0.12 / all;
  const bands = [[40, 90], [90, 180], [180, 400], [400, 900], [900, 2500], [2500, 7000]].map(([a, b]) => share(L, a, b).toFixed(0).padStart(4)).join("");
  console.log(name.padEnd(14), `level ${level(player).toFixed(1).padStart(6)}   40-90 90-180 -400 -900 -2500 -7000: ${bands}`);
  return [L.map((v) => v * k), R.map((v) => v * k)];
};
/** What lies between two pitches, in dB under all of it. */
function share(x, a, b) {
  const pass = (y, f, high) => { const c = 1 - Math.exp((-2 * Math.PI * f) / 48000); for (let r = 0; r < 3; r++) { let s = 0; y = y.map((v) => { s += (v - s) * c; return high ? v - s : s; }); } return y; };
  const e = (y) => y.reduce((s, v) => s + v * v, 0);
  return 10 * Math.log10(e(pass(pass(Float64Array.from(x), a, true), b, false)) / e(x));
}
const guitars = ["thall", "wall"].map((k) => show(k, guitar(k), RIFF)), wubs = ["deep", "wub", "yoi", "growl", "bark", "talk", "horn", "hollow", "metal", "radio", "water", "grind", "pluck", "colour", "tear"].map((k) => show(k, wobble(k, { sub: 0 }), WUB));
writeFileSync(`${out}/guitars.wav`, new Uint8Array(wav(guitars, 48000))); writeFileSync(`${out}/wobbles.wav`, new Uint8Array(wav(wubs, 48000)));
