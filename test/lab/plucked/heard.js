// node test/lab/plucked/heard.js OTHER: thirty seconds of three songs here and there, as files in out/amp/; the balance of
// each and of a longer stretch, by band; how loud each rig is, and how dear.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { wav } from "../../../engine/wav.js";
import { level } from "../../level.js";
import { measure } from "../../measure.js";

const RATE = 48000, trees = [process.argv[2], "."].map((root) => (path) => import(pathToFileURL(`${resolve(root)}/${path}`)));
mkdirSync("out/amp", { recursive: true });
const says = (all) => all.map((v) => v.toFixed(1).padStart(6)).join("");
for (const [genre, number] of [["thall", 1], ["thall", 19], ["black-metal", 17]]) {
  const sounds = [];
  for (const load of trees) {
    const [{ write, perform }, { Renderer }, song] = await Promise.all([load("music/song.js"), load("engine/render.js"), load(`songs/${genre}.js`)]);
    const made = write(song.default, `${genre}/${number}`), score = perform(made), full = score.sections.find((s) => s.heat >= 0.9 && s.f > 0) ?? score.sections[1];
    const n = Math.min(100 * RATE, score.frames - full.f), L = new Float32Array(n), R = new Float32Array(n);
    new Renderer(score, made, full.f).fill(L, R);
    sounds.push([L, R]);
    console.log(`${genre} ${number}, "${full.name}" from ${(full.f / RATE).toFixed(1)} s, ${(n / RATE).toFixed(0)} s`);
  }
  const cut = sounds.map((both) => both.map((x) => x.slice(0, 30 * RATE)));
  cut.forEach((both, k) => writeFileSync(`out/amp/${genre}-${number}-${["old", "new"][k]}.wav`, new Uint8Array(wav([both], RATE))));
  for (const [what, [a, b]] of [["30 s", cut], ["all", sounds]]) {
    const [was, now] = [measure(...a), measure(...b)], off = now.bands.map((v, k) => v - was.bands[k]);
    console.log(`  ${what.padEnd(5)} old ${says(was.bands)}\n        new ${says(now.bands)}\n        off ${says(off)}  the most ${Math.max(...off.filter((_, k) => was.bands[k] > -45).map(Math.abs)).toFixed(1)} dB; level ${was.level.toFixed(1)} and ${now.level.toFixed(1)}, punch ${was.punch.toFixed(1)} and ${now.punch.toFixed(1)}`);
  }
}
const [old, now] = await Promise.all(trees.map((load) => load("players/index.js")));
const cost = (player) => {
  const inst = player.make({ rate: RATE, bpm: 120 }), L = new Float32Array(128), R = new Float32Array(128), began = performance.now();
  for (let s = 0; s < 6; s++) { for (const midi of [33, 40, 45]) inst.note({ f: s * RATE, n: 45000, midi, vel: 0.8, heat: 0.8 }); for (let i = 0; i < 375; i++) inst.run(L, R, 0, 128); }
  return (performance.now() - began) / 6;
};
for (const kind of ["thall", "wall", "black", "doom", "crunch", "lead"]) {
  const best = [Infinity, Infinity], both = [old, now].map((all) => all.guitar(kind));
  for (let turn = 0; turn < 16; turn++) for (const k of turn & 1 ? [1, 0] : [0, 1]) best[k] = Math.min(best[k], cost(both[k]));
  console.log(`${kind.padEnd(7)} level ${level(both[0]).toFixed(1)} and ${level(both[1]).toFixed(1)} (right at -17); cost ${best[0].toFixed(1)} and ${best[1].toFixed(1)} ms/s, ${(best[1] / best[0]).toFixed(2)}`);
}
