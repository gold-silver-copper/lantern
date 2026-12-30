// node test/lab/desk.js GENRE [--whole], with origin/main checked out at ../was and ffmpeg installed.
// Predictions for an eight-second passage: integrated loudness within 0.5 LU, tune against rest within 1 dB,
// width within 1 dB overall. Below 250 Hz the steeper crossover may narrow it by up to 3 dB. With the room
// hearing repeats rather than attacks, I expect more late energy on sparse lines, within 3 dB either way.
// A star marks a larger move. The most changed passage maximizes the largest fraction of these limits.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { wav } from "../../engine/wav.js";
import { Biquad } from "../../players/dsp.js";
import { SONGS } from "../../songs/index.js";

const [genre, option] = process.argv.slice(2), rate = 48000;
if (!SONGS.some(({ file }) => file === genre)) throw new Error("name a genre");
const limits = { loud: 0.5, width: 1, low: 3, tune: 1, tail: 3 }, names = Object.keys(limits);
const parts = ["hook", "tune", "solo", "soprano", "top", "first", "lead", "left", "right", "born", "second", "riff", "line"];
const versions = await Promise.all(["../../../was/", "../../"].map(async (root) => {
  const { Renderer } = await import(`${root}engine/render.js`), { perform, write } = await import(`${root}music/song.js`);
  const { default: writer } = await import(`${root}songs/${genre}.js`);
  return (seed) => { const made = write(writer, seed); return { made, score: perform(made), Renderer }; };
}));
const db = (power) => 10 * Math.log10(Math.max(power, 1e-12));
const loud = (sound) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", "pipe:0", "-af", "ebur128=framelog=verbose", "-f", "null", "-"], { input: new Uint8Array(wav([sound], rate)) });
  if (r.error || r.status) throw r.error ?? new Error(String(r.stderr));
  return Number(String(r.stderr).match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)[1]);
};

/** Width in dB side/mid; two cascaded low passes with a combined -3 dB at 250 Hz. */
function width([L, R], low) {
  const filter = () => { const a = new Biquad(rate, "low", 250, 0.541), b = new Biquad(rate, "low", 250, 1.307); return (x) => b.run(a.run(x)); };
  const mid = filter(), side = filter();
  let m = 0, s = 0;
  for (let i = 0; i < L.length; i++) {
    const x = (L[i] + R[i]) / 2, y = (L[i] - R[i]) / 2;
    m += (low ? mid(x) : x) ** 2; s += (low ? side(y) : y) ** 2;
  }
  return db(s / L.length) - db(m / L.length);
}

/** The tune is the change from removing its strip, including what it does to the master and returns. */
function measure({ score, made, Renderer }, start, n, who) {
  const play = (events) => new Renderer({ ...score, events }, made, start);
  const hear = (desk, length) => {
    const pair = [new Float32Array(length), new Float32Array(length)];
    desk.fill(...pair);
    return pair;
  };
  const desk = play(score.events), sound = hear(desk, n);
  // Close all inputs together. Leave the master, echo and room running, not the held notes.
  desk.strips.length = 0;
  const tail = db(hear(desk, 2 * rate).reduce((sum, x) => x.subarray(rate).reduce((s, y) => s + y * y, sum), 0) / (2 * rate));
  let tune = null;
  if (who) {
    const rest = hear(play(score.events.filter((e) => score.players[e.p] !== who)), n);
    let a = 0, b = 0;
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { a += (sound[k][i] - rest[k][i]) ** 2; b += rest[k][i] ** 2; }
    if (a > n * 1e-10 && b > n * 1e-10) tune = db(a / b);
  }
  const metrics = { loud: loud(sound), width: width(sound, false), low: width(sound, true), tune, tail };
  return { sound, metrics };
}

const rows = [], fmt = (v) => v === null ? "n/a" : v.toFixed(2);
let most;
console.log("old → new (delta): LUFS; side/mid dB full and <250 Hz; named tune proxy/rest dB; stereo mean power dBFS 1–2 s after muting strips");
for (let i = 1; i <= 12; i++) {
  const seed = `${genre}/${i}`, pair = versions.map((make) => make(seed)), { score } = pair[0];
  const scenes = score.sections.toSorted((a, b) => b.heat - a.heat || b.n - a.n);
  const samples = [["hot", scenes[0]], ["cool", scenes.find((s) => s.heat === scenes.at(-1).heat)]];
  if (option === "--whole") samples.push(["whole", { f: 0, n: score.sounding, name: "whole" }]);
  for (const [kind, scene] of samples) {
    // If the scene is short, include its approach rather than the following scene.
    const n = kind === "whole" ? scene.n : 8 * rate, start = Math.max(0, scene.f + Math.min(0, scene.n - n));
    const who = parts.find((p) => score.events.some((e) => e.f < start + n && e.f + e.n > start && score.players[e.p] === p && e.midi !== undefined));
    const take = pair.map((v) => measure(v, start, n, who)), [a, b] = take.map((x) => x.metrics);
    const delta = Object.fromEntries(names.map((k) => [k, a[k] === null || b[k] === null ? null : b[k] - a[k]]));
    const id = `${seed} ${kind} ${scene.name} @${(start / rate).toFixed(2)}s ${who ?? "no lead"}`;
    console.log(id, names.map((k) => `${k} ${fmt(a[k])} → ${fmt(b[k])} (${fmt(delta[k])})${Math.abs(delta[k]) > limits[k] ? "*" : ""}`).join("; "));
    rows.push({ id, delta });
    const change = Math.max(...names.map((k) => Math.abs(delta[k]) / limits[k]));
    if (!most || change > most.change) most = { id, change, take };
  }
}
for (const k of names) {
  const all = rows.filter((r) => r.delta[k] !== null).sort((a, b) => a.delta[k] - b.delta[k]);
  if (!all.length) { console.log(`${genre} ${k}: n/a`); continue; }
  const worst = Math.abs(all[0].delta[k]) > Math.abs(all.at(-1).delta[k]) ? all[0] : all.at(-1);
  console.log(`${genre} ${k} (${all.length}): median ${fmt((all[(all.length - 1) >> 1].delta[k] + all[all.length >> 1].delta[k]) / 2)}, largest ${fmt(worst.delta[k])} ${worst.id}`);
}
const target = Math.min(...most.take.map((x) => x.metrics.loud));
console.log(`matched pair ${most.id}, ${target} LUFS, ${most.change.toFixed(2)} times predicted limit`);
mkdirSync("out", { recursive: true });
most.take.forEach(({ sound, metrics }, i) => {
  const gain = 10 ** ((target - metrics.loud) / 20);
  writeFileSync(`out/${genre}-${i ? "new" : "old"}.wav`, new Uint8Array(wav([sound.map((x) => x.map((y) => gain * y))], rate)));
});
