// node test/lab/drums/cost.js OTHER...: what drums cost to make and to play, this
// checkout against others, by turns; two copies of one tell what is only chance.

import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { KITS } from "../../../players/drums-kits.js";

const roots = [process.cwd(), ...process.argv.slice(2)], ROUNDS = 13;
const trees = await Promise.all(roots.map(async (root) => (await import(pathToFileURL(`${resolve(root)}/players/drums.js`))).drums));
const middle = (all) => [...all].sort((a, b) => a - b)[all.length >> 1];
/** How long each takes against the first, the middle of many rounds, each round begun by another. */
function against(what, run) {
  const took = trees.map(() => []);
  for (let round = -2; round < ROUNDS; round++) for (let k = 0; k < trees.length; k++) {
    const i = (k + round + 2) % trees.length, ms = run(trees[i], round + 2);
    if (round >= 0) took[i].push(ms);
  }
  const ratio = took.map((all) => middle(all.map((ms, r) => ms / took[0][r])));
  console.log(what.padEnd(22), `${middle(took[0]).toFixed(1).padStart(7)} ms here; others against it`, ratio.slice(1).map((v) => v.toFixed(3)).join("  "));
  return took.map(middle);
}

// (At a rate of its own each round, or it would only be handed what it made before.)
const make = (kit, hit) => (drums, round) => {
  const [job] = drums(kit).make({ rate: 48000 + round, bpm: 120 }).ready([{ hit, midi: 48, vel: 0.82, f: 0, n: 1 }], 0), began = performance.now();
  job();
  return performance.now() - began;
};
const sum = trees.map(() => 0);
for (const [kit, hits] of Object.entries({ studio: Object.keys(KITS.studio.hits), march: ["cymbal", "suspended", "tamtam", "timpani", "bass", "tambourine", "triangle"], hand: ["claps", "shaker", "conga"], machine: Object.keys(KITS.machine.hits), gabber: ["kick", "snare"] }))
  for (const hit of hits) against(`make ${kit} ${hit}`, make(kit, hit)).forEach((ms, i) => { sum[i] += ms; });
console.log("all of them made:", sum.map((ms) => (ms / sum[0]).toFixed(3)).join("  "));

const ROWS = { blast: ["kick", "snare", "hat", "crash"], studio: ["kick", "hat", "snare", "ride"], machine: ["kick", "hat", "snare", "open"], hand: ["darbuka", "davul", "shaker", "claps"] };
for (const [kit, row] of Object.entries(ROWS)) against(`play ${kit}, 20 s`, (drums) => {
  const inst = drums(kit).make({ rate: 48000, bpm: 120 }), L = new Float32Array(960000), R = new Float32Array(960000);
  const all = Array.from({ length: 220 }, (_, i) => ({ hit: row[i % 4], vel: 0.6 + 0.1 * (i % 5), f: i * 4300, n: 4000 }));
  for (const job of inst.ready(all, 0)) job();
  const began = performance.now();
  for (let i = 0, k = 0; i < L.length; i += 128) { while (all[k]?.f < i + 128) inst.note(all[k++]); inst.run(L, R, i, i + 128); }
  return performance.now() - began;
});
