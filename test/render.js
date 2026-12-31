// node test/render.js SONG [NUMBER] [OUT.wav]: a song as a file, and its numbers. The number may have a mood: 5~d80l20w50.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { perform, write } from "../music/song.js";
import { Renderer } from "../engine/render.js";
import { wav } from "../engine/wav.js";

const [name = "undertow", number = "1", out = `out/${name}-${number}.wav`] = process.argv.slice(2);
const { default: exported } = await import(`../songs/${name}.js`);
const song = write(exported, `${name}/${number}`);
let t = performance.now();
const score = perform(song);
const wrote = performance.now() - t;
t = performance.now();
const player = new Renderer(score, song);
const ready = performance.now() - t;
const chunks = [];
const costs = [];
while (!player.over) {
  const [L, R] = [new Float32Array(48000), new Float32Array(48000)];
  t = performance.now();
  player.fill(L, R);
  costs.push(performance.now() - t);
  chunks.push([L, R]);
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, new Uint8Array(wav(chunks, 48000)));
costs.sort((a, b) => a - b);
const at = (p) => costs[Math.min(costs.length - 1, Math.floor(p * costs.length))].toFixed(0);
console.log(`${song.title}: ${song.bpm} bpm, ${song.key}, ${score.bars} bars, ${score.events.length} events, ${(score.frames / 48000).toFixed(0)} s`);
console.log(`written in ${wrote.toFixed(0)} ms, set up in ${ready.toFixed(0)} ms; ms of work a second: median ${at(0.5)}, p95 ${at(0.95)}, worst ${at(1)}`);
console.log(score.sections.map((s) => `${s.name}@${((s.f) / 48000).toFixed(0)}s`).join("  "));
