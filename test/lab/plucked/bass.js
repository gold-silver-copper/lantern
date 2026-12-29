// node test/lab/plucked/bass.js OTHER "bass finger" "bass pick" "bass kept": the bass here, a row of the
// guitar, against the bass there: how like real ones, how loud, how dear; and several takes of each
// against each other. Then a short search of the row's own numbers on the fitted notes, told on those kept back.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { distance, onset, pitchOf, plays, real, unfolds } from "../../like.js";
import rows from "../../like/plucked.js";
import { level } from "../../level.js";

const RATE = 48000, load = (root) => import(pathToFileURL(`${resolve(root)}/players/index.js`));
const [here, there] = await Promise.all([".", process.argv[2]].map(load));
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
const HOW = { "bass finger": { grit: 0 }, "bass pick": { grit: 0, pick: true }, "bass kept": { grit: 0 } };

const real_ = {};
for (const { name, refs } of rows) real_[name] = await Promise.all(refs.map(async ({ path, vel, midi }) => { const x = await real(path); return { vel, x, seen: unfolds(x), midi: midi ?? 69 + 12 * Math.log2(pitchOf(x) / 440) }; }));
const off = (player, name) => mean(real_[name].map(({ x, seen, midi, vel }) => { const seconds = x.length / RATE; return distance(seen, unfolds(plays(player, { midi, vel, seconds, total: seconds + 0.1 }))); }));
for (const name of Object.keys(real_)) console.log(`${name.padEnd(12)} from real: there ${off(there.bass(HOW[name]), name).toFixed(2)}  here ${off(here.bass(HOW[name]), name).toFixed(2)}`);

// Six takes of a note, one after the other.
function takes(player, more) {
  const inst = player.make({ rate: RATE, bpm: 120 }), each = 1.6 * RATE, n = 6 * each, L = new Float32Array(n), R = new Float32Array(n);
  for (let at = 0; at < n; at += 128) { if (at % each === 0) inst.note({ f: at, n: 1.3 * RATE, heat: 0.7, ...more }); inst.run(L, R, at, at + 128); }
  return Array.from({ length: 6 }, (_, k) => unfolds(onset(L.slice(k * each, (k + 1) * each))));
}
for (const how of [{ grit: 0 }, {}, { grit: 0.9 }]) for (const mute of [false, true]) {
  const [among, across] = [[], []];
  for (const midi of [28, 33, 40, 47]) for (const vel of [0.4, 0.9]) {
    const [a, b] = [there, here].map((all) => takes(all.bass(how), { midi, vel, mute }));
    a.forEach((x, i) => a.slice(i + 1).forEach((y) => among.push(distance(x, y))));
    across.push(...a.flatMap((x) => b.map((y) => distance(x, y))));
  }
  console.log(`takes ${JSON.stringify(how)}${mute ? " muted" : ""}: the old among themselves ${mean(among).toFixed(2)}, old and new ${mean(across).toFixed(2)}`);
}

for (const how of [{ grit: 0 }, {}, { grit: 0.5 }, { grit: 0.9 }]) console.log(`level ${JSON.stringify(how)}: there ${level(there.bass(how)).toFixed(2)}  here ${level(here.bass(how)).toFixed(2)}`);
const cost = (player) => { const inst = player.make({ rate: RATE, bpm: 120 }), L = new Float32Array(128), R = new Float32Array(128), began = performance.now(); for (let s = 0; s < 10; s++) { inst.note({ f: s * RATE, n: 45000, midi: 33, vel: 0.8, heat: 0.8 }); for (let i = 0; i < 375; i++) inst.run(L, R, 0, 128); } return (performance.now() - began) / 10; };
for (const how of [{ grit: 0 }, {}]) { const best = [1e9, 1e9]; for (let r = 0; r < 20; r++) for (const k of r & 1 ? [1, 0] : [0, 1]) best[k] = Math.min(best[k], cost([there, here][k].bass(how))); console.log(`cost ${JSON.stringify(how)}: there ${best[0].toFixed(1)}  here ${best[1].toFixed(1)} ms/s`); }

// One number at a time, a step up or down, as long as the fitted notes come nearer.
const fitted = ["bass finger", "bass pick"], judged = (rig, names) => mean(names.map((name) => off(here.bass({ ...HOW[name], rig }), name)));
let row = { place: 0.13, bright: 0.75, ring: 9, wear: 7, stiff: 0.65, coil: [3600, 1.1] }, best = judged(row, fitted);
console.log(`search: ${best.toFixed(2)} fitted, ${judged(row, ["bass kept"]).toFixed(2)} kept`);
for (const by of [1.25, 1.1]) for (let better = true; better;) {
  better = false;
  for (const key of ["place", "bright", "ring", "wear", "stiff", "hz", "sharp"]) for (const k of [by, 1 / by]) {
    const next = key === "hz" ? { ...row, coil: [row.coil[0] * k, row.coil[1]] } : key === "sharp" ? { ...row, coil: [row.coil[0], row.coil[1] * k] } : { ...row, [key]: key === "bright" ? Math.min(1, row[key] * k) : row[key] * k };
    const d = judged(next, fitted);
    if (d < best - 0.01) { [row, best, better] = [next, d, true]; console.log(`  ${best.toFixed(2)} fitted, ${judged(row, ["bass kept"]).toFixed(2)} kept ${JSON.stringify(row)}`); }
  }
}
