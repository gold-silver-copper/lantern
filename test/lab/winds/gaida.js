// node test/lab/winds/gaida.js BASE: how near the chanter is to a real one, here and in BASE.
//
// Kept back: one in three of the notes of the tune its row was fitted to (a street in Sofia,
// archive.org aporee_34245_39372, public domain). A second player: Demetri Tashie's "Gaida", a
// dance of Greek Macedonia, at the Golden Festival of 2011 (archive.org, CC BY-NC-ND 3.0; only
// measured). Its name is the dance's, so it is taken for a bagpipe only if it does what one
// does and a lute, a voice or a band does not: a low note that never stops under the tune, and
// notes that do not fade.
//
// The rule, set before it was run: at least eight such notes, and on them the chanter is nearer
// in the mean by its harmonics, and by likeness no farther. Fewer, or no drone: no second set.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { distance, plays, unfolds } from "../../like.js";

const RATE = 48000, N = 8192, MANY = 14, TOP = 11000;
/** A recording of archive.org's, as one channel. */
async function recording(name) {
  const file = `refs/archive/${name.split("/").at(-1)}`;
  if (!existsSync(file)) {
    const answer = await fetch(`https://archive.org/download/${name}`);
    if (!answer.ok) throw new Error(`${name}: ${answer.status}`);
    mkdirSync("refs/archive", { recursive: true });
    writeFileSync(file, new Uint8Array(await answer.arrayBuffer()));
  }
  const { stdout } = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { maxBuffer: 2 ** 30 });
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3)));
}

const hann = (n) => Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)), HANN = hann(N), LONG = hann(4 * N);
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12), mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
const median = (all) => [...all].sort((a, b) => a - b)[all.length >> 1];
/** How strong a sine of `f` Hz is in the samples from `at` on, as many as the window has. */
function sine(x, at, f, window = HANN) {
  const c = Math.cos((2 * Math.PI * f) / RATE), s = Math.sin((2 * Math.PI * f) / RATE);
  let [p, q, a, b] = [1, 0, 0, 0];
  for (let i = 0; i < window.length; i++) { const y = (x[at + i] ?? 0) * window[i]; a += y * p; b += y * q; const r = p * c - q * s; q = p * s + q * c; p = r; }
  return (4 * Math.hypot(a, b)) / window.length;
}
const partials = (f) => Array.from({ length: Math.min(MANY, Math.floor(TOP / f)) }, (_, k) => k + 1);
/** A note near `midi`, `seconds` long from `from` on: its harmonics in dB. */
function harmonics(x, from, seconds, midi) {
  const looks = [];
  for (let t = from; t < from + seconds; t += 0.04) {
    const at = Math.round(t * RATE), sum = (cents) => partials(hz(midi)).slice(0, 9).reduce((a, k) => a + sine(x, at, k * hz(midi + cents / 100)), 0);
    const tries = Array.from({ length: 21 }, (_, i) => 4 * i - 40), sums = tries.map(sum), f = hz(midi + tries[sums.indexOf(Math.max(...sums))] / 100);
    looks.push(partials(hz(midi)).map((k) => 20 * Math.log10(sine(x, at, k * f) + 1e-9)));
  }
  return looks[0].map((_, k) => median(looks.map((l) => l[k])));
}
/** How far two notes' harmonics are apart, equally loud, what is strong counting most; and each of them. */
function apart(real, ours) {
  const [a, b] = [real, ours].map((h) => h.map((v) => v - Math.max(...h)));
  const weight = a.map((v, k) => Math.max(0.03, (Math.max(v, b[k]) + 55) / 55)), all = weight.reduce((p, q) => p + q);
  const level = a.reduce((s, v, k) => s + weight[k] * (b[k] - v), 0) / all, off = a.map((v, k) => b[k] - v - level);
  return { off, far: off.reduce((s, v, k) => s + weight[k] * Math.abs(v), 0) / all };
}

/** Notes that stand clear: a pitch that stays for a third of a second, has more than half of all there is, and does not fade by 3 dB. */
function clear(x) {
  const found = [];
  let run = [];
  const close = () => { const third = Math.floor(run.length / 3), loud = (part) => 10 * Math.log10(mean(part.map((r) => r.power))); if (run.length >= 5 && loud(run.slice(0, third)) - loud(run.slice(-third)) < 3) found.push([run[0].t, run.length * 0.08, median(run.map((r) => r.midi))]); run = []; };
  for (let t = 0; t < x.length / RATE - 0.2; t += 0.08) {
    const at = Math.round(t * RATE), pitches = Array.from({ length: 81 }, (_, i) => 62 + i / 4);
    const score = pitches.map((m) => { const f = hz(m); let s = 0; for (let k = 1; k <= 6; k++) s += sine(x, at, k * f) / k ** 0.3; for (let k = 1; k <= 3; k++) s -= 0.7 * sine(x, at, (k - 0.5) * f); return s; });
    const midi = pitches[score.indexOf(Math.max(...score))];
    let [all, wide] = [0, 0];
    for (let i = 0; i < N; i++) { all += (x[at + i] * HANN[i]) ** 2; wide += HANN[i] ** 2; }
    const share = partials(hz(midi)).reduce((s, k) => s + sine(x, at, k * hz(midi)) ** 2 / 2, 0) / (all / wide);
    if (share < 0.5 || (run.length && Math.abs(midi - median(run.map((r) => r.midi))) > 0.6)) close();
    if (share >= 0.5) run.push({ t, midi, power: all });
  }
  close();
  return found;
}

/** Whether a pitch is the hum of American mains, which never stops either. */
const mains = (midi) => [120, 180, 240].some((f) => Math.abs(12 * Math.log2(hz(midi) / f)) < 0.5);
/** The low note that never stops: the one that is most over its neighbours where it is weakest (a tenth of the time weaker still). Its pitch, and by how many dB. */
function drone(x) {
  const looks = Array.from({ length: 40 }, (_, i) => Math.round(((i + 0.5) / 40) * (x.length - 4 * N))), pitches = Array.from({ length: 121 }, (_, i) => 38 + i / 5);
  const level = pitches.map((m) => looks.map((at) => 20 * Math.log10(sine(x, at, hz(m), LONG) + 1e-9)));
  const over = pitches.map((_, i) => (i < 5 || i > 115 || mains(pitches[i]) ? -99 : looks.map((_, k) => level[i][k] - Math.max(level[i - 5][k], level[i + 5][k])).sort((a, b) => a - b)[4]));
  const best = over.indexOf(Math.max(...over));
  return { midi: pitches[best], over: over[best] };
}

const street = await recording("aporee_34245_39372/streetmusicianssofia.mp3"), festival = await recording("Demetri_Tashie_Live_at_The_2011_Golden_Festival-8650/Demetri_Tashie_-_01_-_Gaida.mp3");
const hum = drone(festival), second = clear(festival), counts = hum.over > 6 && second.length >= 8;
console.log(`the second player: ${second.length} clear notes that do not fade; its steadiest low note is ${hum.midi.toFixed(1)}, ${hum.over.toFixed(0)} dB over its neighbours nine tenths of the time (6 make a drone). ${counts ? "IT COUNTS" : "NO SECOND SET"}`);
const SETS = {
  // (Second, seconds, pitch: every third that the fit was not given.)
  "kept back": [street, [[167.36, 0.36, 67.15], [172.52, 1.68, 64], [179.44, 0.44, 69.21], [183.24, 0.84, 63.94], [204.16, 0.36, 71.02], [206.56, 0.56, 65.96], [214.2, 0.48, 69.21], [216.32, 0.56, 66.12], [238.52, 0.44, 69.21], [241.32, 0.48, 66.67], [250.16, 0.52, 69.25], [252.44, 0.4, 66.12]]],
  "the second player": [festival, second],
};
const players = await Promise.all([process.argv[2], "."].map(async (root) => (await import(pathToFileURL(`${resolve(root)}/players/index.js`))).gaida({ drone: false })));
for (const [name, [x, notes]] of Object.entries(SETS)) {
  const rows = notes.map(([t, seconds, midi]) => {
    const real = harmonics(x, t, seconds, midi), whole = unfolds(x.subarray(Math.round((t + 0.05) * RATE), Math.round((t + 0.35) * RATE)));
    const [was, now] = players.map((of) => { const y = plays(of, { midi, vel: 0.6, seconds: 1.2, total: 1.3 }); return { ...apart(real, harmonics(y, 0.3, 0.5, midi)), like: distance(whole, unfolds(y.subarray(0.35 * RATE, 0.65 * RATE))) }; });
    console.log(`  ${t.toFixed(1).padStart(6)} s  note ${midi.toFixed(1)}  harmonics ${was.far.toFixed(1)} -> ${now.far.toFixed(1)} dB  likeness ${was.like.toFixed(1)} -> ${now.like.toFixed(1)}`);
    return { was, now };
  });
  if (!rows.length) { console.log(`${name}: no note stands clear`); continue; }
  const of = (side, what) => mean(rows.map((r) => r[side][what])).toFixed(2), each = (side) => Array.from({ length: MANY }, (_, k) => { const all = rows.map((r) => r[side].off[k]).filter((v) => v !== undefined); return all.length ? mean(all).toFixed(0) : "-"; }).join(" ");
  console.log(`${name}, ${rows.length} notes: harmonics ${of("was", "far")} -> ${of("now", "far")} dB (nearer in ${rows.filter((r) => r.now.far < r.was.far).length}), likeness ${of("was", "like")} -> ${of("now", "like")} (nearer in ${rows.filter((r) => r.now.like < r.was.like).length})\n  each harmonic was off by ${each("was")}\n  and is now off by ${each("now")}`);
  if (name === "the second player") console.log(!counts ? "it does not count, whatever it says" : of("now", "far") - of("was", "far") < 0 && of("now", "like") - of("was", "like") <= 0 ? "BY THE RULE IT MAY STAY" : "BY THE RULE IT GOES");
}
