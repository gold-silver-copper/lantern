// node test/lab/strange/judge.js: whether a pair is worth having. Against every player there is: who is nearest, by the
// yardstick of test/like.js, and how near players are to each other as a rule; how rough it is beside them; how it comes,
// holds and goes; and what it costs beside a violin. It leaves a phrase of each in out/.
import { mkdirSync, writeFileSync } from "node:fs";
import { wav } from "../../../engine/wav.js";
import * as PLAYERS from "../../../players/index.js";
import { heard, off } from "../../laws/heard.js";
import { level } from "../../level.js";
import { invented } from "../../../music/invented.js";
import { random } from "../../../music/random.js";
import { distance, unfolds } from "../../like.js";

const RATE = 48000, NOTES = [48, 57, 66], hz = (m) => 440 * 2 ** ((m - 69) / 12), mono = ([L, R]) => L.map((v, i) => (v + R[i]) / 2);
const PAIRS = [["bow", "strings"], ["pluck", "throat"], ["breath", "bell"], ["breath", "strings"]].map(([by, on]) => [`${by} on ${on}`, (more) => PLAYERS.strange({ by, on, ...more })]);
const NOT = ["player", "Poly", "drums", "sweeps", "strange", "siren", "haze"];
/** Who plucks: nobody new may be near them for being plucked. */
const PLUCKED = ["pluck", "clean", "guitar", "harp", "nylon", "steel", "lute", "oud", "koto", "kora", "kanun", "tambura", "sitar", "tanpura", "harpsichord", "clavinet"];
const rest = Object.entries(PLAYERS).filter(([name]) => !NOT.includes(name)).map(([name, make]) => [name, name === "guitar" ? () => make("lead") : make]);

/** How rough a held sound is: each two of its partials rub by how near they are (Plomp and Levelt's curve, as Sethares wrote it), by how loud they are; 0 for a pure note. */
function rough(x, from) {
  const n = 16384, re = Float64Array.from({ length: n }, (_, i) => (x[from + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n))), peaks = [], mag = new Float64Array(3500);
  for (let k = 8; k < mag.length; k++) { let [a, b, c, s] = [0, 0, 1, 0]; const [p, q] = [Math.cos((2 * Math.PI * k) / n), Math.sin((2 * Math.PI * k) / n)]; for (let i = 0; i < n; i++) { a += re[i] * c; b += re[i] * s; const t = c * p - s * q; s = s * p + c * q; c = t; } mag[k] = Math.hypot(a, b); }
  const top = Math.max(...mag);
  for (let k = 9; k < mag.length - 1; k++) if (mag[k] > top * 0.01 && mag[k] >= mag[k - 1] && mag[k] > mag[k + 1]) peaks.push([(k * RATE) / n, mag[k] / top]);
  let [sum, all] = [0, 0];
  peaks.forEach(([f, a], i) => { all += a * a; for (const [g, b] of peaks.slice(i + 1)) { const d = (0.24 * (g - f)) / (0.021 * f + 19); sum += a * b * (Math.exp(-3.5 * d) - Math.exp(-5.75 * d)); } });
  return all ? sum / all : 0;
}
const loud = (x, a) => { let s = 0; for (let i = Math.round(a * RATE); i < (a + 0.05) * RATE; i++) s += (x[i] ?? 0) ** 2; return 10 * Math.log10(s / (0.05 * RATE) + 1e-12); };
const known = (make) => NOTES.map((midi) => { const x = mono(heard(make(), [{ midi, n: 1.5 * RATE, vel: 0.7 }], 3)); return { seen: unfolds(x), rough: rough(x, 0.6 * RATE) }; });
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length, apart = (a, b) => mean(a.map(({ seen }, i) => distance(seen, b[i].seen)));

const all = new Map();
for (const [name, make] of [...rest, ...PAIRS]) try {
  const it = known(make), silent = it.some(({ seen }) => seen.every((bands) => bands.every((v) => v > -1e-9))), broken = it.some(({ seen, rough }) => !Number.isFinite(rough) || seen.some((bands) => bands.some((v) => !Number.isFinite(v))));
  if (silent || broken) console.log(`left out: ${name}, ${silent ? "silent" : "no number"} on one of these notes`); else all.set(name, it);
} catch (e) { console.log(`left out: ${name}, ${e.message}`); }
const nearest = (name) => [...all].filter(([other]) => other !== name).map(([other, it]) => [other, apart(all.get(name), it)]).sort((a, b) => a[1] - b[1]);
const usual = rest.filter(([name]) => all.has(name)).map(([name]) => [name, nearest(name)[0][1], mean(all.get(name).map((x) => x.rough))]);
const spread = (k) => { const s = usual.map((x) => x[k]).sort((a, b) => a - b); return [0.1, 0.5, 0.9].map((p) => s[Math.floor(p * (s.length - 1))].toFixed(k === 1 ? 1 : 3)).join(" / "); };
console.log(`players there are: to the nearest other ${spread(1)} dB, rough ${spread(2)} (a tenth, half, nine tenths of them)`);

const PHRASE = [[0, 1.5, 0], [1.5, 0.5, 3], [2, 1, 7], [3, 1, 5], [4, 0.5, 3], [4.5, 0.5, 2], [5, 3, 0], [5, 3, 7], [5, 3, 15]];
mkdirSync("out", { recursive: true });
for (const [name, make] of PAIRS) {
  console.log(`\n${name}: level ${level(make()).toFixed(1)}, rough ${mean(all.get(name).map((x) => x.rough)).toFixed(3)}; nearest ${nearest(name).slice(0, 6).map(([o, d]) => `${o} ${d.toFixed(1)}`).join(", ")}; of who plucks ${nearest(name).find(([o]) => PLUCKED.includes(o)).map((x) => (x.toFixed ? x.toFixed(1) : x)).join(" ")}`);
  for (const midi of NOTES) {
    const x = mono(heard(make(), [{ midi, n: 2 * RATE, vel: 0.7 }], 8)), l = Array.from({ length: 158 }, (_, i) => loud(x, i * 0.05)), top = Math.max(...l), when = (test) => l.findIndex(test) * 0.05;
    const gone = (by) => (l.findLastIndex((v) => v > top - by) + 1) * 0.05 - 2;
    console.log(`  ${midi}: ${off(x, hz(midi), 0.5, 1.9)} cents; within 6 dB of its top after ${when((v) => v > top - 6).toFixed(2)} s; ${gone(20).toFixed(2)}, ${gone(60).toFixed(2)} s after its end 20 and 60 dB down; each half second ${l.filter((_, i) => i % 10 === 4).slice(0, 10).map((v) => v.toFixed(0)).join(" ")}`);
  }
  const [L, R] = heard(make(), PHRASE.map(([at, long, up]) => ({ at, n: long * 0.95 * RATE, midi: 50 + up, vel: 0.7 })), 11), peak = [L, R].reduce((top, side) => side.reduce((a, v) => Math.max(a, Math.abs(v)), top), 0);
  writeFileSync(`out/${name.replaceAll(" ", "-")}.wav`, new Uint8Array(wav([[L.map((v) => (0.6 * v) / peak), R.map((v) => (0.6 * v) / peak)]], RATE)));
  // What a line, a note at a time and all of it ringing on, and a chord cost, by turns with a violin.
  for (const [what, notes] of [["a line", Array.from({ length: 24 }, (_, i) => ({ f: i * 12000, n: 11500, midi: 55 + (i * 5) % 14 }))], ["a chord", [48, 55, 60, 64].map((midi) => ({ f: 0, n: 5 * RATE, midi }))]]) {
    const spent = [[], []], both = [make, PLAYERS.violin].map((of) => { const inst = of().make({ rate: RATE, bpm: 120 }), events = notes.map((e) => ({ p: 0, vel: 0.7, heat: 0.7, ...e, midi: e.midi + (of === make ? 0 : 7) })); inst.ready?.(events); return { inst, events, k: 0 }; }), [l, r] = [new Float32Array(128), new Float32Array(128)];
    for (let b = 0; b < 2250; b++) for (const i of b & 1 ? [1, 0] : [0, 1]) { const it = both[i], began = performance.now(); while (it.events[it.k]?.f < (b + 1) * 128) it.inst.note(it.events[it.k++]); it.inst.run(l, r, 0, 128); spent[i].push(performance.now() - began); }
    const [a, b] = spent.map((s) => mean(s.slice(300)) * 375);
    console.log(`  ${what}: ${a.toFixed(1)} ms/s, a violin ${b.toFixed(1)}: ${(a / b).toFixed(2)}`);
  }
}

// What songs would be given: each in tune, as loud as anybody, and how far from the others.
const ones = Array.from({ length: 40 }, (_, i) => invented(random(`judge/${i}`))), kept = ones.map(({ player }) => known(() => player));
console.log("");
const middle = (s) => s.sort((a, b) => a - b)[s.length >> 1];
ones.forEach(({ name, by, on, player }, i) => {
  const cents = NOTES.map((midi) => off(mono(heard(player, [{ midi, n: 2 * RATE }], 2)), hz(midi), 0.5, 1.9)), far = kept.flatMap((it, j) => (j === i || ones[j].by !== by || ones[j].on !== on ? [] : [apart(kept[i], it)]));
  console.log(`${name.padEnd(30)} ${`${by} on ${on}`.padEnd(16)} level ${level(player).toFixed(1)}, ${cents.join(" ")} cents, rough ${mean(kept[i].map((x) => x.rough)).toFixed(3)}, dB from its pair's others: nearest ${Math.min(...far).toFixed(1)}, median ${middle(far).toFixed(1)}`);
});
