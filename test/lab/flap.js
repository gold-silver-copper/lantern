// node test/lab/flap.js: how much each guitar and wobble flaps on low notes: how far what is
// heard over 300 Hz swells and sinks 25 to 120 times a second, against its mean. Goes with tighter.js.
import { Renderer } from "../../engine/render.js";
import { notes, riff } from "../../music/index.js";
import { perform, song } from "../../music/song.js";
import { guitar, reese, wobble } from "../../players/index.js";

const poles = (y, f, high) => { const c = 1 - Math.exp((-2 * Math.PI * f) / 48000); for (let r = 0; r < 2; r++) { let s = 0; y = y.map((v) => { s += (v - s) * c; return high ? v - s : s; }); } return y; };
const RIFF = riff("X-xx--x-3-x-X--. 0-------5-------"), WUB = notes`1:1*2 1:1*3 3:1*4 1:1*1 | 5:2*6 4:1*3 1:1*2`;
function flap(player, x) {
  const made = song({ bpm: 140, key: `${process.argv[2] ?? "f#"} minor`, players: { x: { ...player, room: -60, echo: -60, duck: 0, cut: 20 } } }, function* () { yield { bars: 2, heat: 0.85, x }; }), score = perform(made), n = score.sounding;
  const L = new Float32Array(n), R = new Float32Array(n);
  new Renderer(score, made).fill(L, R);
  const mid = poles(poles(Float64Array.from(L), 300, true), 3000, false).map(Math.abs), env = poles(mid, 180, false), slow = poles(env, 20, false);
  let [a, b] = [0, 0];
  for (let i = 0; i < n; i++) { a += (env[i] - slow[i]) ** 2; b += slow[i] ** 2; }
  return Math.sqrt(a / b).toFixed(2);
}
const say = (what, all) => console.log(what.padEnd(9) + all.map(([k, v]) => `${k} ${v}`).join("  "));
say("guitars", ["thall", "wall", "black", "doom", "crunch", "lead"].map((k) => [k, flap(guitar(k, { octave: 1 }), RIFF)]));
say("wobbles", ["deep", "wub", "yoi", "growl", "bark", "talk", "horn", "hollow", "metal", "radio", "water", "grind", "pluck", "colour", "tear"].map((k) => [k, flap(wobble(k, { sub: 0 }), WUB)]).concat([["reese", flap(reese({ sub: 0 }), WUB)]]));
