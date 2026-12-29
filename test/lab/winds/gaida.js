// node test/lab/winds/gaida.js BASE: how near the chanter is to a real one, here and in BASE, on
// one in three of the notes of the tune its row was fitted to, which the fit was not given (a
// street in Sofia, archive.org aporee_34245_39372, public domain). One gaida, one player: no
// second was to be had.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { distance, plays, unfolds } from "../../like.js";

const RATE = 48000, N = 8192, MANY = 14, TOP = 11000;
/** The recording, as one channel. */
async function recording() {
  const file = "refs/archive/streetmusicianssofia.mp3";
  if (!existsSync(file)) {
    const answer = await fetch("https://archive.org/download/aporee_34245_39372/streetmusicianssofia.mp3");
    if (!answer.ok) throw new Error(`the recording: ${answer.status}`);
    mkdirSync("refs/archive", { recursive: true });
    writeFileSync(file, new Uint8Array(await answer.arrayBuffer()));
  }
  const { stdout } = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { maxBuffer: 2 ** 30 });
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3)));
}

const HANN = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12), mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
const median = (all) => [...all].sort((a, b) => a - b)[all.length >> 1];
/** How strong a sine of `f` Hz is in the samples from `at` on, `N` of them. */
function sine(x, at, f) {
  const c = Math.cos((2 * Math.PI * f) / RATE), s = Math.sin((2 * Math.PI * f) / RATE);
  let [p, q, a, b] = [1, 0, 0, 0];
  for (let i = 0; i < N; i++) { const y = (x[at + i] ?? 0) * HANN[i]; a += y * p; b += y * q; const r = p * c - q * s; q = p * s + q * c; p = r; }
  return (4 * Math.hypot(a, b)) / N;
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

/** Second, seconds, pitch: every third that the fit was not given. */
const NOTES = [[167.36, 0.36, 67.15], [172.52, 1.68, 64], [179.44, 0.44, 69.21], [183.24, 0.84, 63.94], [204.16, 0.36, 71.02], [206.56, 0.56, 65.96], [214.2, 0.48, 69.21], [216.32, 0.56, 66.12], [238.52, 0.44, 69.21], [241.32, 0.48, 66.67], [250.16, 0.52, 69.25], [252.44, 0.4, 66.12]];
const street = await recording();
const players = await Promise.all([process.argv[2], "."].map(async (root) => (await import(pathToFileURL(`${resolve(root)}/players/index.js`))).gaida({ drone: false })));
const rows = NOTES.map(([t, seconds, midi]) => {
  const real = harmonics(street, t, seconds, midi), whole = unfolds(street.subarray(Math.round((t + 0.05) * RATE), Math.round((t + 0.35) * RATE)));
  const [was, now] = players.map((of) => { const y = plays(of, { midi, vel: 0.6, seconds: 1.2, total: 1.3 }); return { ...apart(real, harmonics(y, 0.3, 0.5, midi)), like: distance(whole, unfolds(y.subarray(0.35 * RATE, 0.65 * RATE))) }; });
  console.log(`  ${t.toFixed(1).padStart(6)} s  note ${midi.toFixed(1)}  harmonics ${was.far.toFixed(1)} -> ${now.far.toFixed(1)} dB  likeness ${was.like.toFixed(1)} -> ${now.like.toFixed(1)}`);
  return { was, now };
});
const of = (side, what) => mean(rows.map((r) => r[side][what])).toFixed(2), each = (side) => Array.from({ length: MANY }, (_, k) => { const all = rows.map((r) => r[side].off[k]).filter((v) => v !== undefined); return all.length ? mean(all).toFixed(0) : "-"; }).join(" ");
console.log(`kept back, ${rows.length} notes: harmonics ${of("was", "far")} -> ${of("now", "far")} dB (nearer in ${rows.filter((r) => r.now.far < r.was.far).length}), likeness ${of("was", "like")} -> ${of("now", "like")} (nearer in ${rows.filter((r) => r.now.like < r.was.like).length})\n  each harmonic was off by ${each("was")}\n  and is now off by ${each("now")}`);
