// What a song stands on: how it is tuned, its key, a chord for every beat, and what its bass plays.
import { clamp, looks, mean, thinned } from "./looks.js";
import { RATE } from "./file.js";

/** Notes from here on are told apart, so many of them. */
const LOW = 24, MANY = 84;
/** At this many samples a second, a look every so many of them. */
export const SLOW = 12000;
const N = 4096, HOP = 600, PEAKS = 32;

export const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
/** Chords by what is in them over the root; `rare`: how much must speak for one before it is believed. */
export const KINDS = {
  "": { notes: [0, 4, 7], rare: 0 }, m: { notes: [0, 3, 7], rare: 0 }, 5: { notes: [0, 7], rare: 0.045 },
  7: { notes: [0, 4, 7, 10], rare: 0.035 }, m7: { notes: [0, 3, 7, 10], rare: 0.03 }, maj7: { notes: [0, 4, 7, 11], rare: 0.03 }, sus4: { notes: [0, 5, 7], rare: 0.05 }, dim: { notes: [0, 3, 6], rare: 0.05 },
};
export const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10] };
const mod = (x, n) => ((x % n) + n) % n;

/** Every note that sounds, look by look: `{ notes, many, tuning }`, where `tuning` is how many semitones the song stands over the pitch everybody has. */
export function notesOf(x) {
  const slow = thinned(x, RATE / SLOW), all = [], deep = new Float32Array(N / 2 + 1);
  let [co, si, much] = [0, 0, 0];
  const many = looks(slow, N, HOP, (t, power) => {
    let top = 0;
    for (let k = 9; k < 1500; k++) if (power[k] > top) top = power[k];
    const found = [], least = Math.max(top * 1e-5, 1e-7);
    for (let k = 9; k < 1500; k++) {
      const b = power[k];
      if (b < least || b < power[k - 1] || b < power[k + 1]) continue;
      const [p, q, r] = [Math.log(power[k - 1] + 1e-12), Math.log(b), Math.log(power[k + 1] + 1e-12)], d = clamp((0.5 * (p - r)) / (p - 2 * q + r - 1e-9), -0.5, 0.5);
      found.push([69 + 12 * Math.log2(((k + d) * SLOW) / N / 440), Math.sqrt(b)]);
    }
    if (found.length > PEAKS) found.sort((a, b) => b[1] - a[1]).length = PEAKS;
    for (const [m, a] of found) if (m > 48 && m < 88) { const w = Math.sqrt(a); co += w * Math.cos(2 * Math.PI * m); si += w * Math.sin(2 * Math.PI * m); much += w; }
    all.push(found);
  });
  const tuning = Math.hypot(co, si) > 0.05 * much ? Math.atan2(si, co) / (2 * Math.PI) : 0, notes = new Float32Array(many * MANY);
  all.forEach((found, t) => {
    for (const [m, a] of found) { const n = Math.round(m - tuning), i = n - LOW, off = m - tuning - n; if (i >= 0 && i < MANY) notes[t * MANY + i] += a * Math.exp(-((off / 0.3) ** 2)); }
  });
  return { notes, many, tuning, steady: much ? Math.hypot(co, si) / much : 0 };
}

/** The notes of a stretch as twelve, each octave on the others, what is only somebody's overtone left out; and the twelve of the bass. */
function twelve({ notes, many }, from, to) {
  const s = new Float64Array(MANY), c = new Float64Array(12), low = new Float64Array(12), a = clamp(Math.floor(from), 0, many - 1), b = clamp(Math.ceil(to), a + 1, many);
  for (let t = a; t < b; t++) for (let i = 0; i < MANY; i++) s[i] += notes[t * MANY + i];
  for (let i = MANY - 1; i >= 0; i--) {
    const own = Math.max(0, s[i] - 0.45 * (s[i - 19] ?? 0) - 0.35 * (s[i - 28] ?? 0) - 0.15 * (s[i - 12] ?? 0)), midi = LOW + i;
    if (midi >= 36 && midi < 92) c[midi % 12] += Math.sqrt(own) * (midi < 45 ? 0.7 : midi > 80 ? 0.5 : 1);
    if (midi < 55) low[midi % 12] += (own + 0.5 * (s[i + 12] ?? 0)) * (midi < 43 ? 1.3 : 1);
  }
  return [c, low];
}
const unit = (x) => { const n = Math.hypot(...x) || 1; return x.map((y) => y / n); };
const least = (x) => { const s = [...x].sort((a, b) => a - b), floor = mean(s.slice(0, 5)); return x.map((y) => Math.max(0, y - floor)); };

/** What there is about each beat: `{ chroma, low }`, twelve numbers each. */
export function beatNotes(told, beats) {
  const look = (b) => b / (RATE / SLOW) / HOP;
  return Array.from({ length: beats.length - 1 }, (_, i) => { const [c, low] = twelve(told, look(beats[i]) + 0.6, look(beats[i + 1]) - 0.4); return { chroma: unit(least(c)), low: unit(low) }; });
}
/** How much what sounds in the two beats from each beat on differs from the two before. */
export const moves = (all) => all.map((_, i) => { if (!i) return 0; const sum = (a, b, of) => unit(Array.from({ length: 12 }, (_, k) => { let s = 0; for (let j = Math.max(0, a); j < Math.min(all.length, b); j++) s += all[j][of][k]; return s; })), like = (of) => { const [x, y] = [sum(i - 2, i, of), sum(i, i + 2, of)]; return x.reduce((s, v, k) => s + v * y[k], 0); }; return 1 - 0.6 * like("chroma") - 0.4 * like("low"); });

const PROFILE = { major: [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], minor: [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17] };
/** Its key (Krumhansl's profiles, and how many of its chords are of it): `{ tonic, mode, scale, sure }`. */
export function keyOf(all, chords = null) {
  const sum = Array.from({ length: 12 }, (_, k) => mean(all.map(({ chroma }) => chroma[k]))), like = (x, y) => { const [mx, my] = [mean(x), mean(y)]; let [xy, xx, yy] = [0, 0, 0]; for (let i = 0; i < 12; i++) { xy += (x[i] - mx) * (y[i] - my); xx += (x[i] - mx) ** 2; yy += (y[i] - my) ** 2; } return xy / Math.sqrt(xx * yy || 1); };
  const told = [];
  for (const mode of ["major", "minor"]) for (let tonic = 0; tonic < 12; tonic++) {
    let score = like(sum, PROFILE[mode].map((_, i) => PROFILE[mode][mod(i - tonic, 12)]));
    if (chords?.length) {
      const own = new Set(SCALES[mode].map((s) => mod(s + tonic, 12))), home = mode === "minor" ? "m" : "";
      score += mean(chords.map((c) => (KINDS[c.kind].notes.every((n) => own.has(mod(c.root + n, 12))) ? 0.4 : 0) + (c.root === tonic && (c.kind === home || c.kind === "5") ? 0.35 : 0)));
    }
    told.push({ tonic, mode, score });
  }
  told.sort((a, b) => b.score - a.score);
  const [{ tonic, mode, score }] = told, has = (step) => sum[mod(tonic + step, 12)];
  // (Which sixth, second or fourth it has says whether it is a mode of its own.)
  const named = mode === "minor" ? (has(9) > 1.5 * has(8) ? "dorian" : has(1) > 1.6 * has(2) ? "phrygian" : "minor") : has(10) > 1.6 * has(11) ? "mixolydian" : has(6) > 1.6 * has(5) ? "lydian" : "major";
  // (Its relative has the same notes: to be taken for that is no mistake.)
  const other = told.find((k) => k.tonic !== tonic && !(k.mode !== mode && k.tonic === mod(tonic + (mode === "minor" ? 3 : 9), 12)));
  return { tonic, mode: named, minor: mode === "minor", scale: SCALES[named], sure: clamp((score - (other?.score ?? 0)) * 4, 0, 1) };
}

/** A chord for each beat: `{ root, kind, sure }`. `place` is where in its bar a beat is: a chord changes on the first of a bar more easily than on the last. */
export function chordsOf(all, { key = null, place = null, meter = 4 } = {}) {
  const kinds = Object.keys(KINDS), states = kinds.flatMap((kind) => Array.from({ length: 12 }, (_, root) => ({ root, kind, notes: KINDS[kind].notes.map((n) => (root + n) % 12) })));
  const own = key && new Set(key.scale.map((s) => mod(s + key.tonic, 12))), shape = states.map((s) => { const x = new Array(12).fill(0); s.notes.forEach((n, i) => { x[n] = [1, 1, 0.85, 0.6][i]; }); return unit(x); });
  const score = all.map(({ chroma, low }) => states.map((s, i) => shape[i].reduce((y, v, k) => y + v * chroma[k], 0) + 0.28 * low[s.root] + 0.05 * low[(s.root + 7) % 12] - KINDS[s.kind].rare + (own ? (s.notes.every((n) => own.has(n)) ? 0.05 : 0) : 0)));
  const cost = (i) => (!place ? 0.35 : place[i] === 0 ? 0.13 : meter === 4 && place[i] === 2 ? 0.26 : 0.5);
  let was = score[0] ?? [];
  const back = [];
  for (let i = 1; i < all.length; i++) {
    let top = 0;
    for (let k = 1; k < was.length; k++) if (was[k] > was[top]) top = k;
    const leap = was[top] - cost(i), now = new Array(was.length), from = new Array(was.length);
    for (let k = 0; k < was.length; k++) { const stays = was[k] >= leap; from[k] = stays ? k : top; now[k] = (stays ? was[k] : leap) + score[i][k]; }
    was = now; back.push(from);
  }
  const path = new Array(all.length);
  if (all.length) path[all.length - 1] = was.indexOf(Math.max(...was));
  for (let i = all.length - 1; i > 0; i--) path[i - 1] = back[i - 1][path[i]];
  const out = path.map((k) => ({ root: states[k].root, kind: states[k].kind, sure: 0 }));
  // How sure: over all the beats it stands, how much better it is than the best on another root.
  for (let i = 0; i < out.length;) {
    let j = i;
    while (j < out.length && path[j] === path[i]) j++;
    const total = states.map((_, k) => { let s = 0; for (let b = i; b < j; b++) s += score[b][k]; return s / (j - i); }), mine = total[path[i]];
    let next = -Infinity;
    // (The relative third is no other chord to a bass that is not there: it counts for less.)
    states.forEach((s, k) => { if (s.root !== out[i].root) next = Math.max(next, total[k] - (states[path[i]].notes.filter((n) => s.notes.includes(n)).length > 1 ? 0.03 : 0)); });
    const sure = clamp((mine - 0.62) * 2.2, 0, 1) * clamp((mine - next) * 6 + 0.45, 0, 1);
    // (Whose third is not to be heard is a fifth: nobody says for him whether he is glad or sad.)
    const run = Array.from({ length: 12 }, (_, k) => { let s = 0; for (let b = i; b < j; b++) s += all[b].chroma[k]; return s; }), { root, kind } = out[i], third = kind !== "5" && kind !== "sus4" && run[(root + KINDS[kind].notes[1]) % 12] < 0.2 * Math.max(...run);
    for (let b = i; b < j; b++) { out[b].sure = sure; if (third) out[b].kind = "5"; }
    i = j;
  }
  return out;
}

/** What the bass plays in each half of a beat: `{ midi, sure }`, 0 where it is silent. */
export function bassOf({ notes, many }, beats) {
  const look = (b) => b / (RATE / SLOW) / HOP, out = [];
  let loudest = 1e-9;
  for (let i = 0; i < beats.length - 1; i++) for (const h of [0, 0.5]) {
    const a = beats[i] + h * (beats[i + 1] - beats[i]), b = a + 0.5 * (beats[i + 1] - beats[i]), s = new Float64Array(30);
    for (let t = clamp(Math.floor(look(a) + 0.5), 0, many - 1), end = clamp(Math.ceil(look(b)), t + 1, many); t < end; t++) for (let k = 0; k < 30; k++) { const n = t * MANY + k; s[k] += (notes[n] + 0.6 * notes[n + 12] + 0.35 * notes[n + 19]) / (end - t); }
    let k = 0;
    s.forEach((x, i) => { if (x > s[k]) k = i; });
    // (An octave down there, and nearly as strong, is the note.)
    if (k >= 12 && s[k - 12] > 0.6 * s[k]) k -= 12;
    const next = Math.max(...s.filter((_, i) => Math.abs(i - k) > 1 && Math.abs(i - k) !== 12));
    loudest = Math.max(loudest, s[k]); out.push({ midi: LOW + k, much: s[k], sure: clamp((s[k] - next) / (s[k] + 1e-9) * 2, 0, 1) });
  }
  return out.map(({ midi, much, sure }) => (much > 0.06 * loudest ? { midi, sure } : { midi: 0, sure: 1 }));
}
