// node test/lab/heavy/mix.js GENRE N...: each number in ../evening and here, five
// seconds by turns: CPU a second, bands, how loud each section is, and both means.
import { resolve } from "node:path";
import { measure } from "../../measure.js";

const [genre, ...numbers] = process.argv.slice(2), RATE = 48000;
const load = async (name, root) => ({ name, all: [], ...(await import(resolve(root, "music/song.js"))), ...(await import(resolve(root, "engine/render.js"))), made: (await import(resolve(root, `songs/${genre}.js`))).default });
const both = [await load("evening", "../evening"), await load("here", ".")];
const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length, db = (x) => 10 * Math.log10(x);
const show = (x) => x.map((v) => v.toFixed(1).padStart(6)).join("");

console.log(`${"".padEnd(28)} cost level punch range moved |  25  60  120  250  500  1k  2k  4k  8k`);
for (const n of numbers) {
  const jobs = both.map((v) => {
    const song = v.write(v.made, `${genre}/${n}`), score = v.perform(song), player = new v.Renderer(score, song);
    // (What is only made once, the strokes of a kit, is no part of what a second costs.)
    while (player.prepare?.());
    return { v, score, player, L: new Float32Array(score.sounding), R: new Float32Array(score.sounding), at: 0, spent: 0 };
  });
  while (jobs.some((j) => j.at < j.L.length)) for (const j of jobs) {
    const to = Math.min(j.L.length, j.at + 5 * RATE), from = process.cpuUsage();
    if (to > j.at) j.player.fill(j.L.subarray(j.at, to), j.R.subarray(j.at, to));
    j.spent += process.cpuUsage(from).user / 1000; j.at = to;
  }
  for (const { v, score, L, R, spent } of jobs) {
    const m = measure(L, R), row = [spent / (L.length / RATE), m.level, m.punch, m.range, m.moved, ...m.bands];
    const loud = score.sections.map((x) => { let [a, b] = [0, 0]; for (let i = x.f; i < x.f + x.n; i++) { a += L[i] ** 2; b += R[i] ** 2; } return db(Math.max(a, b) / x.n); });
    const by = (test) => mean(loud.filter((_, i) => test(score.sections[i].heat)));
    // (What a song walks up to has to be heavier than the walk.)
    const [walk, storm] = [["the tune", "sworn"], ["all of it", "home"]].map((names) => Math.max(...score.sections.map((x, i) => (names.includes(x.name) ? loud[i] : -99))));
    v.all.push(row);
    console.log(`${`${n} ${score.kind} ${v.name}`.padEnd(28)}${show(row)}\n    hot over cool ${(by((h) => h >= 0.9) - by((h) => h <= 0.4)).toFixed(1)}, storm over walk ${walk > -99 && storm > -99 ? (storm - walk).toFixed(1) : "-"}: ${score.sections.map((x, i) => `${x.name} ${loud[i].toFixed(1)}`).join(", ")}`);
  }
}
for (const v of both) console.log(`${`mean ${v.name}`.padEnd(28)}${show(v.all[0].map((_, i) => mean(v.all.map((row) => row[i]))))}`);
console.log(`cost: ${(mean(both[1].all.map((x) => x[0])) / mean(both[0].all.map((x) => x[0]))).toFixed(2)} times evening`);
