// node test/lab/plucked/clean.js OTHER ROW...: the clean guitar here and there against each real guitar of
// those rows, how loud it is and how dear. It stays if the mean over the five guitars kept back is better and none is worse
// by over 0.5; with one of them missing nothing is decided.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { distance, onset, pitchOf, plays, real, unfolds } from "../../like.js";
import rows from "../../like/plucked.js";
import { level } from "../../level.js";

const RATE = 48000, sides = await Promise.all([process.argv[2], "."].map(async (root) => (await import(pathToFileURL(`${resolve(root)}/players/index.js`))).clean()));
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
const guitars = {};
for (const { name, refs } of rows) for (const { path, vel, midi: said } of refs) {
  const x = await real(path), seen = unfolds(x), seconds = x.length / RATE, heard = 69 + 12 * Math.log2((pitchOf(x) ?? NaN) / 440), midi = said ?? heard;
  const off = sides.map((player) => distance(seen, unfolds(plays(player, { midi, vel, seconds, total: seconds + 0.1 }))));
  const [, who, note] = path.split("/").at(-1).match(new RegExp(`^${name.replaceAll(" ", "-")}-([^-]+)-(.*)[.]wav$`));
  (guitars[`${name === "clean" ? "fitted" : "kept"} ${who}`] ??= []).push(off);
  console.log(`  ${who} ${note}: asked ${midi.toFixed(1)}, heard ${heard.toFixed(1)}, there ${off[0].toFixed(1)}, here ${off[1].toFixed(1)}`);
}
const told = Object.entries(guitars).map(([who, off]) => [who, ...[0, 1].map((k) => mean(off.map((o) => o[k])))]);
for (const [who, there, here] of told) console.log(`${who.padEnd(14)} there ${there.toFixed(2)}  here ${here.toFixed(2)}  ${(here - there).toFixed(2)}`);
const kept = told.filter(([who]) => who.startsWith("kept"));
console.log(`mean of the ${kept.length} kept: there ${mean(kept.map((g) => g[1])).toFixed(2)}, here ${mean(kept.map((g) => g[2])).toFixed(2)}; the worst is ${Math.max(...kept.map((g) => g[2] - g[1])).toFixed(2)} worse`);
const missing = ["black", "shiny", "geoff", "P1", "P2"].filter((who) => !(`kept ${who}` in guitars));
if (missing.length) console.log(`nothing is decided: ${missing.join(" and ")} could not be had`);
console.log(`level: there ${level(sides[0]).toFixed(2)}, here ${level(sides[1]).toFixed(2)} (a player is right at -17)`);

const cost = (player) => {
  const inst = player.make({ rate: RATE, bpm: 120 }), L = new Float32Array(128), R = new Float32Array(128), began = performance.now();
  for (let s = 0; s < 10; s++) { for (const midi of [52, 59, 64]) inst.note({ f: s * RATE, n: 45000, midi, vel: 0.8, heat: 0.8 }); for (let i = 0; i < 375; i++) inst.run(L, R, 0, 128); }
  return (performance.now() - began) / 10;
};
const best = [Infinity, Infinity];
for (let turn = 0; turn < 40; turn++) for (const k of turn & 1 ? [1, 0] : [0, 1]) best[k] = Math.min(best[k], cost(sides[k]));
console.log(`cost, a chord of three: there ${best[0].toFixed(2)}, here ${best[1].toFixed(2)} ms/s, ${(best[1] / best[0]).toFixed(2)}`);
