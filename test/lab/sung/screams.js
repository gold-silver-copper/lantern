// node test/lab/sung/screams.js KIND MINUTES SEED BASE: fits `shriek` or `growl` to the
// odd-numbered singers of EMVD (CC BY 4.0, see refs.py) and judges it by the even ones, who
// are never fitted to, beside the scream of BASE. Nobody free to use cries as `howl` does: it
// is fitted to the howl of BASE, to stay what it was. With `monks` for KIND: their undertone
// against a Tuvan singer's; with `near`: how near `witch` and `shout` are to those of BASE.
// Both also try other numbers. What is fitted is written to out/; for 0 minutes nothing is.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Svf } from "../../../players/dsp.js";
import { level } from "../../level.js";
import { distance, onset, real, unfolds } from "../../like.js";

const RATE = 48000, DIR = resolve("refs/voices"), MOMENTS = Array.from({ length: 26 }, (_, i) => 0.004 * 1000 ** (i / 25));
const [kind, minutes, seed, base] = process.argv.slice(2);
// (The table of screams is the player's own business: a copy that shows it, for this run.)
let copies = 0;
/** The player with some of its text otherwise. */
async function player(...edits) {
  const lab = `players/sung-lab-${process.pid}-${copies++}.js`;
  const text = edits.reduce((t, [from, to]) => { if (!t.includes(from)) throw new Error(`no "${from}"`); return t.replace(from, to); }, readFileSync("players/sung.js", "utf8"));
  writeFileSync(lab, `${text}\nexport { SCREAMS };\n`);
  return import(pathToFileURL(resolve(lab)));
}
const now = await player(), was = await import(pathToFileURL(`${resolve(base)}/players/index.js`));

const middle = (all) => { const a = all.filter(Number.isFinite).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : NaN; };
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;

/** How far each 22 ms, ten times a second, is from repeating itself: 0 a pure tone, near 1 noise. */
function unlike(x) {
  const n = 1056, out = [];
  for (let at = Math.floor(x.length * 0.15); at + 2 * n < x.length * 0.85; at += 4800) {
    let [sum, best] = [0, 1];
    for (let lag = 2; lag <= 800; lag += 2) {
      let [apart, all] = [0, 0];
      for (let i = 0; i < n; i += 2) { const a = x[at + i], b = x[at + i + lag]; apart += (a - b) ** 2; all += a * a + b * b; }
      const d = apart / (all || 1);
      sum += d;
      if (lag > 18) best = Math.min(best, d / (sum / (lag / 2)));
    }
    out.push(best);
  }
  return middle(out);
}
/** How much loudness moves, against itself, 15 to 50 and 50 to 200 times a second, in four bands. */
function moves(x) {
  const N = x.length < 33600 ? 256 : 512, sums = [0, 0];
  let count = 0;
  for (const f of [700, 1400, 2800, 5000]) {
    const [a, b] = [new Svf(RATE, f, 1.5), new Svf(RATE, f, 1.5)], loud = [];
    let e = 0;
    x.forEach((v, i) => { a.run(v); b.run(a.band); e += b.band ** 2; if (i % 48 === 47) { loud.push(Math.sqrt(e / 48)); e = 0; } });
    for (let at = 20; at + N <= loud.length; at += N / 2) {
      const part = loud.slice(at, at + N), m = mean(part);
      if (m < 1e-5) continue;
      count++;
      for (let k = Math.ceil((15 * N) / 1000); k <= (200 * N) / 1000; k++) {
        let [p, q] = [0, 0];
        part.forEach((v, i) => { const w = (v / m - 1) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)), t = (2 * Math.PI * k * i) / N; p += w * Math.cos(t); q += w * Math.sin(t); });
        sums[(k * 1000) / N < 50 ? 0 : 1] += ((p * p + q * q) * 2) / (N * N * 0.375);
      }
    }
  }
  return sums.map((s) => Math.sqrt(s / Math.max(1, count)));
}
const heard = (x) => { const y = x.subarray(0, 2.4 * RATE), seen = unfolds(y).filter((_, i) => MOMENTS[i] < 1.2); return { seen, unlike: unlike(y), moves: moves(y) }; };
/** Of several: the middle of each measure, and of each band over the held part. */
const typical = (all) => ({
  unlike: middle(all.map((h) => h.unlike)), moves: [0, 1].map((k) => middle(all.map((h) => h.moves[k]))),
  bands: all[0].seen[0].map((_, b) => middle(all.map((h) => mean(h.seen.slice(-6).map((s) => s[b]))))),
});
const gap = (a, b) => mean(Array.from(a.bands, (v, k) => (Math.max(v, b.bands[k]) < -50 ? 0 : Math.min(20, Math.abs(v - b.bands[k]))))) + 18 * Math.abs(a.unlike - b.unlike) + 12 * Math.abs(a.moves[0] - b.moves[0]) + 18 * Math.abs(a.moves[1] - b.moves[1]);

function play(of, midi, seconds = 2) {
  const inst = of.make({ rate: RATE, bpm: 120 }), e = { f: 0, n: seconds * RATE, midi, vel: 0.9, heat: 0.8 }, n = Math.ceil(((seconds + 0.2) * RATE) / 128) * 128, L = new Float32Array(n), R = new Float32Array(n);
  inst.ready?.([e], 0); inst.note(e);
  for (let i = 0; i < n; i += 128) inst.run(L, R, i, i + 128);
  return onset(L);
}

if (kind === "monks") {
  const power = (x, f, from, n) => { let [p, q] = [0, 0]; for (let i = 0; i < n; i++) { const w = x[from + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)), t = (2 * Math.PI * f * i) / RATE; p += w * Math.cos(t); q += w * Math.sin(t); } return p * p + q * q; };
  /** The first 16 partials of the octave under a pitch, dB. */
  const partials = (x, about) => {
    const from = Math.floor(x.length * 0.45), n = 24576, strength = (f) => mean([1, 2, 3, 4, 6].map((k) => power(x, k * f, from, n)));
    let f = about;
    for (let c = -60; c <= 60; c += 3) if (strength(about * 2 ** (c / 1200)) > strength(f)) f = about * 2 ** (c / 1200);
    const all = Array.from({ length: 16 }, (_, k) => 10 * Math.log10(Math.max(...[-1, 0, 1].map((d) => power(x, (k + 1) * f * (1 + d * 0.004), from, n))) + 1e-20)), top = Math.max(...all);
    return all.map((v) => v - top);
  };
  const tuvan = partials(await real(`${DIR}/tuvan-low.wav`), 59.4), say = (name, all) => console.log(`${name.padEnd(8)} off ${mean(all.map((v, k) => Math.abs(v - tuvan[k]))).toFixed(1)} dB | ${all.map((v) => v.toFixed(0)).join(" ")}`);
  say("Tuvan", tuvan);
  const tries = [];
  for (const closes of ["0.55 + 0.3", "0.65 + 0.25", "0.75 + 0.2", "0.9 + 0.07"]) for (const rough of [1, 2, 3]) tries.push([`${closes}, ${rough}`, await player(["0.55 + 0.3 * own(k, 6)", `${closes} * own(k, 6)`], ["size: 1.08, id: 90 + k,", `size: 1.08, rough: ${rough}, id: 90 + k,`])]);
  for (const [name, side] of [["was", was], ["now", now], ...tries]) for (const midi of [41, 45, 48]) say(`${name} ${midi}`, partials(play(side.monks({ singers: 1 }), midi, 3), 220 * 2 ** ((midi - 69) / 12)));
  process.exit();
}
if (kind === "near") {
  const far = (a, b) => `sound ${mean(a.map((x, i) => distance(x.seen, b[i].seen))).toFixed(2)} unlike ${mean(a.map((x, i) => x.unlike - b[i].unlike)).toFixed(3)} moves ${[0, 1].map((k) => mean(a.map((x, i) => x.moves[k] - b[i].moves[k])).toFixed(3)).join(" ")}`;
  const sing = (side, name) => [48, 53, 57, 62].map((midi) => midi + (name === "witch" ? 7 : 0)).map((midi) => heard(play(side[name](), midi)));
  for (const [name, text, roughs, closes] of [["witch", "rough: 6, closes: 0.25,", [3, 4, 5, 6, 8], [0.15, 0.25, 0.4]], ["shout", "rough: 2.8, closes: 0.1,", [2.2, 2.8, 3.6, 5], [0.05, 0.1, 0.2]]]) {
    const old = sing(was, name), up = [49, 54, 58, 63].map((midi) => midi + (name === "witch" ? 7 : 0)).map((midi) => heard(play(was[name](), midi)));
    console.log(`${name}: a semitone higher, as it was: ${far(up, old)}`);
    for (const c of closes) for (const q of roughs) console.log(`${name} closes ${c} rough ${q}: ${far(sing(await player([text, `rough: ${q}, closes: ${c},`]), name), old)}`);
  }
  process.exit();
}

const FILES = { shriek: /^(BlackShriek|HardcoreScream)-/, growl: /^DeathGrowl-/ }, NOTES = { shriek: [62, 69, 76], growl: [45, 52, 60], howl: [66, 70, 74] }[kind];
const people = [];
if (kind === "howl") [66, 70, 74, 64, 68, 72].forEach((midi, i) => people.push({ who: i < 3 ? 1 : 2, ...heard(play(was.scream(kind), midi)) }));
else for (const f of readdirSync(DIR).filter((f) => FILES[kind].test(f))) { const x = await real(`${DIR}/${f}`); if (x.length > 0.4 * RATE) people.push({ who: Number(basename(f).split("-")[1]), ...heard(x) }); }
if (!people.length) { console.log(`${kind}: nobody to be held to`); process.exit(); }
const [fitted, kept] = [1, 0].map((odd) => people.filter((p) => p.who % 2 === odd));
const judged = (of, by, goal) => {
  const ours = NOTES.map((midi) => heard(play(of, midi))), so = typical(ours);
  return { ...so, gap: gap(so, goal), like: mean(by.map((p) => Math.min(...ours.map((o) => distance(p.seen, o.seen))))) };
};
console.log(`${kind}: ${new Set(fitted.map((p) => p.who)).size} fitted to, ${new Set(kept.map((p) => p.who)).size} kept`);
const say = (name, j) => console.log(`${kind} ${seed} ${name.padEnd(14)} gap ${j.gap.toFixed(2)} like ${j.like.toFixed(2)} | unlike ${j.unlike.toFixed(2)} moves ${j.moves.map((v) => v.toFixed(2)).join(" ")} | ${j.bands.filter((_, k) => k % 3 === 1).map((v) => v.toFixed(0)).join(" ")}`);
const [goal, truth] = [typical(fitted), typical(kept)];
const other = kind === "howl" ? NaN : mean(kept.map((p) => Math.min(...kept.filter((q) => q.who !== p.who).map((q) => distance(p.seen, q.seen)))));
say(`real, ${fitted.length}+${kept.length}`, { ...truth, gap: 0, like: other });
say("was, kept", judged(was.scream(kind), kept, truth));
say("start, kept", judged(now.scream(kind), kept, truth));

const { who } = now.SCREAMS[kind];
Object.assign(who, { tune: 1, ring: 1, ...who });
const RANGE = { closes: [0.02, 0.97], flaps: [40, 150], rough: [0.5, 40], breath: [1, 200], drive: [0.5, 10], tune: [0.05, 1.02], ring: [0.05, 2], size: [who.size * 0.82, who.size * 1.2] };
let state = Number(seed) * 7919;
const chance = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32, normal = () => Math.sqrt(-2 * Math.log(chance() + 1e-9)) * Math.cos(2 * Math.PI * chance());
// (A second seed begins with false folds that keep step, and stays there.)
if (Number(seed) % 2 === 0) { who.flaps = 0; delete RANGE.flaps; }
const cost = () => { const j = judged(now.scream(kind), fitted, goal); return j.gap + 0.5 * j.like; };
const step = Object.fromEntries(Object.keys(RANGE).map((k) => [k, 0.3])), names = Object.keys(RANGE), began = Date.now();
let [best, tries] = [cost(), 0];
while (Date.now() - began < minutes * 60000) {
  // One or two at once.
  const moved = [names[Math.floor(chance() * names.length)], ...(chance() < 0.4 ? [names[Math.floor(chance() * names.length)]] : [])], before = { ...who };
  for (const k of moved) who[k] = Math.min(RANGE[k][1], Math.max(RANGE[k][0], who[k] * Math.exp(step[k] * (k === "size" ? 0.2 : 1) * normal())));
  const c = cost();
  tries++;
  if (c < best) { best = c; for (const k of moved) step[k] = Math.min(0.8, step[k] * 1.4); } else { Object.assign(who, before); for (const k of moved) step[k] = Math.max(0.04, step[k] * 0.9); }
}
say(`fitted, own`, judged(now.scream(kind), fitted, goal));
say("fitted, kept", judged(now.scream(kind), kept, truth));
const found = Object.fromEntries([...names, "flaps"].map((k) => [k, Number(who[k].toPrecision(3))])), of = now.scream(kind);
console.log(`${kind} ${seed} after ${tries} tries, cost ${best.toFixed(2)}: ${JSON.stringify(found)}; trim ${(of.trim - 17 - level(of)).toFixed(1)}`);
writeFileSync(`out/${kind}-${seed}.json`, JSON.stringify(found));
