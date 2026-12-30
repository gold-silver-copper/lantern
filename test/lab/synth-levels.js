// node test/lab/synth-levels.js OTHER: each synthesiser, by kind, here and in another checkout: how loud (as test/level.js has it: -17 is
// right), how bright (Hz, the middle of its power over 100), and the milliseconds of work a second of a chord of four takes.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spectrum } from "../like.js";

const RATE = 48000, trees = [process.argv[2], "."].map((root) => (path) => import(pathToFileURL(`${resolve(root)}/${path}`)));
const WHO = {
  acid: [[], [{ wave: "square" }], [{ res: 0.9, drive: 3 }]], haze: ["warm", "air", "dark", "strings", "glass"].map((x) => [x]), pad: [[]], lead: [[], [{ shape: "square" }], [{ shape: "square", voices: 1 }], [{ shape: "square", drive: 1.6, open: 5200 }]],
  stab: ["rave", "hoover", "organ", "brass"].map((x) => [x]), drone: [[]], siren: [[]], bell: ["glass", "dark", "cow"].map((x) => [x]), pluck: [[]], supersaw: [[]], reese: [[]], sub808: [[]],
};
const [old, now] = await Promise.all(trees.map(async (load) => ({ players: await load("players/index.js"), ...(await load("test/level.js")) })));
/** Two seconds of a chord, or of one note of who plays a single line: its sound, and the best of so many times. */
function chord(player, one) {
  let best = Infinity, x;
  for (let turn = 0; turn < 8; turn++) {
    const inst = player.make({ rate: RATE, bpm: 120 }), L = new Float32Array(2 * RATE), R = new Float32Array(2 * RATE), low = 12 * (player.octave + 1);
    for (const up of one ? [0] : [0, 3, 7, 12]) inst.note({ f: 0, p: 0, n: 2 * RATE, vel: 0.8, heat: 0.8, midi: low + up });
    const began = performance.now();
    for (let i = 0; i < 2 * RATE; i += 128) inst.run(L, R, i, i + 128);
    best = Math.min(best, (performance.now() - began) / 2); x = L.map((v, i) => (v + R[i]) / 2);
  }
  return { cost: best, x };
}
/** Half of its power over 100 Hz lies under this. */
function middle(x) {
  const sum = new Float64Array(36), at = (k) => 40 * (14000 / 40) ** ((k + 0.5) / 36);
  for (let t = 0.5; t < 1.9; t += 0.1) spectrum(x, t).forEach((v, k) => { sum[k] += at(k) > 100 ? 10 ** (v / 10) : 0; });
  let [left, k] = [sum.reduce((a, v) => a + v, 0) / 2, 0];
  while ((left -= sum[k]) > 0) k++;
  return at(k);
}
for (const [name, all] of Object.entries(WHO)) for (const given of all) {
  const [a, b] = [old, now].map(({ players, level }) => { const p = players[name](...given), { cost, x } = chord(p, ["acid", "reese", "sub808"].includes(name)); return { level: level(p), cost, middle: middle(x) }; });
  console.log(`${`${name} ${given.map((x) => (typeof x === "string" ? x : Object.values(x).join(" "))).join(" ")}`.padEnd(24)} level ${a.level.toFixed(1)} to ${b.level.toFixed(1)}   middle ${a.middle.toFixed(0)} to ${b.middle.toFixed(0)}   cost ${a.cost.toFixed(2)} to ${b.cost.toFixed(2)} (${(b.cost / a.cost).toFixed(2)})`);
}
