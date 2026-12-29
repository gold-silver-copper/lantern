// node test/lab/winds/fall.js BASE: `@fall` against 22 falls of a trombone (VSCO 2, CC0): how far
// off its pitch and its level are from where the fall begins. The three numbers of ours are
// chosen on the notes of one half of the pitches and scored on the other half's, against BASE.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { distance, plays, real, unfolds } from "../../like.js";
import { variant } from "./variant.js";

const RATE = 48000, HOP = 0.02, LONG = 16, STEPS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const HALVES = [["A#1_1", "A2_1", "C#2_1", "C#2_2", "D#2_1", "D#2_2", "E2_1", "E2_2", "G#1_1", "G1_1"], ["A#2_1", "A#2_2", "A1_1", "B2_1", "C2_1", "D2_1", "D2_2", "D2_3", "F2_1", "F2_2", "G#2_1", "G2_1"]];
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
/** Semitones from `f` at second `t`, by how the sound repeats; nothing if it hardly does. */
function pitch(x, t, f) {
  const n = 1536, at = Math.round(t * RATE), low = Math.floor(RATE / (f * 1.12)), same = [];
  if (at + n + RATE / (f * 0.6) > x.length) return null;
  for (let lag = low; lag <= RATE / (f * 0.6); lag++) { let [s, e] = [0, 0]; for (let i = 0; i < n; i++) { const a = x[at + i], b = x[at + i + lag]; s += a * b; e += a * a + b * b; } same.push((2 * s) / (e + 1e-12)); }
  const best = same.indexOf(Math.max(...same));
  return same[best] > 0.6 ? 12 * Math.log2(RATE / (low + best) / f) : null;
}
/** What a fall does each 20 ms from where it is a third of a semitone under its note: semitones, and dB under what it was there. */
function falls(x, midi) {
  const f = 440 * 2 ** ((midi - 69) / 12), level = (t) => { let e = 1e-12; const a = Math.round(t * RATE); for (let i = 0; i < 1536; i++) e += (x[a + i] ?? 0) ** 2; return 10 * Math.log10(e); };
  let from = 0.12;
  // (Not a wrong reading: the next is under it too.)
  while (from < 1 && ![0, HOP].every((d) => { const p = pitch(x, from + d, f); return p !== null && p < -0.33; })) from += HOP;
  return Array.from({ length: LONG }, (_, i) => ({ pitch: pitch(x, from + i * HOP, f), level: Math.max(-40, level(from + i * HOP) - level(from)) }));
}
const notes = await Promise.all(HALVES.map((half) => Promise.all(half.map(async (name) => { const [, step, octave] = /([A-G]#?)(\d)/.exec(name), midi = 12 * (Number(octave) + 2) + STEPS.indexOf(step), x = await real(`Brass/OldTrombone/Fall/Trombone_Fall_${name}.wav`); return { midi, x, does: falls(x, midi), seen: unfolds(x) }; }))));
/** How far off a trombone's falls are from the real ones: in semitones, in dB, and by the yardstick. */
function off(of, half) {
  const all = half.map(({ midi, x, does, seen }) => {
    const y = plays(of, { midi, vel: 0.75, seconds: 0.55, tone: "fall", total: Math.max(1.5, x.length / RATE) }), mine = falls(y, midi), both = does.map((a, i) => [a, mine[i]]);
    // (Where one of them has no pitch any more there is none to compare.)
    const pitched = both.filter(([a, b]) => a.pitch !== null && b.pitch !== null);
    return { pitch: pitched.length ? mean(pitched.map(([a, b]) => Math.abs(a.pitch - b.pitch))) : 12, level: mean(both.map(([a, b]) => Math.abs(a.level - b.level))), like: distance(seen, unfolds(y)) };
  });
  return Object.fromEntries(["pitch", "level", "like"].map((k) => [k, mean(all.map((n) => n[k]))]));
}
const told = ({ pitch, level, like }) => `${pitch.toFixed(2)} semitones, ${level.toFixed(1)} dB, likeness ${like.toFixed(1)}`;
const base = (await import(pathToFileURL(`${resolve(process.argv[2])}/players/brass.js`))).trombone();
const tries = [];
for (const deep of [2.2, 2.9, 3.6]) for (const bends of [1.2, 1.5, 1.9]) for (const dies of [0.7, 0.8, 0.9]) {
  const { trombone } = await variant([["2.9 * x ** 1.5", `${deep} * x ** ${bends}`], ["0.9 * x ** 1.6", `${dies} * x ** 1.6`]]), of = trombone();
  tries.push({ name: `${deep} semitones, power ${bends}, breath ${dies}`, of, set: off(of, notes[0]) });
}
const cost = ({ set }) => set.pitch + set.level / 6;
tries.sort((a, b) => cost(a) - cost(b));
console.log(`To choose by, ${notes[0].length} falls. Before: ${told(off(base, notes[0]))}`);
for (const t of tries.slice(0, 6)) console.log(`  ${t.name.padEnd(42)} ${told(t.set)}`);
const [before, chosen, here] = [base, tries[0].of, (await variant()).trombone()].map((of) => off(of, notes[1]));
console.log(`Kept back, ${notes[1].length} falls.\n  before:       ${told(before)}\n  the chosen:   ${told(chosen)}\n  as committed: ${told(here)}`);
console.log(chosen.pitch < before.pitch && chosen.level < before.level && chosen.like <= before.like + 0.3 ? "THE CHOSEN MAY STAY" : "IT GOES");
