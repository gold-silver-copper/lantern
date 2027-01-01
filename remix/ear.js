// Only the count-in and the phrase being cued are on the music stand. The hook is elected again after each four bars.
import { LONGEST, RATE } from "./file.js";
import { glance, like, mean, whole } from "./glance.js";
import { Fft, hann } from "./fft.js";

const N = 4096, fft = new Fft(N), window = hann(N), re = new Float64Array(N), im = new Float64Array(N);
const row = () => Array(12).fill(0), highest = (a) => a.indexOf(Math.max(...a));
const slice = ({ l, r }, from, to) => ({ l: l.subarray(from, to), r: r.subarray(from, to) });
const names = "c c# d d# e f f# g g# a a# b".split(" ");

// A look at the middle of a syllable. With no isolated voice, favour the mid channel and discount its low octave.
function listen(track, at, grain = 1) {
  let power = 0;
  for (let i = 0; i < N; i++) {
    const k = Math.round(at) + (i - N / 2) * 2;
    const x = ((track.l[k] ?? 0) + (track.r[k] ?? 0)) * grain / 2;
    re[i] = x * window[i]; im[i] = 0; power += x * x;
  }
  fft.run(re, im);
  const low = row(), notes = row(), top = row();
  for (let i = 5; i < 260; i++) re[i] = Math.hypot(re[i], im[i]);
  for (let i = 6; i < 259; i++) {
    const x = re[i]; if (x < re[i - 1] || x <= re[i + 1]) continue;
    const d = (re[i + 1] - re[i - 1]) / (2 * (2*x - re[i - 1] - re[i + 1]) || 1);
    const pitch = Math.round(69 + 12 * Math.log2((i + d) * RATE / (2*N*440))), pc = pitch % 12;
    if (pitch < 53) low[pc] += x;
    if (pitch >= 45) notes[pc] += Math.sqrt(x);
    if (pitch >= 48 && pitch <= 83) top[pc] += x;
  }
  return { low, notes, top, rms: Math.sqrt(power / N) };
}

const scales = { major: [0,2,4,5,7,9,11], minor: [0,2,3,5,7,8,10] };
function keyOf(high, low) {
  let best = { score: -1 };
  for (const [mode, scale] of Object.entries(scales)) for (let n = 0; n < 12; n++) {
    const shape = row().map((_, i) => { const d = (i + 12 - n) % 12; return !d ? 6 : d === 7 ? 5 : d === scale[2] ? 4.5 : scale.includes(d) ? 3.4 : 1.8; });
    const score = like(high, shape) + 0.13 * low[n] / (Math.max(...low) || 1);
    if (score > best.score) best = { score, key: `${names[n]} ${mode}` };
  }
  return best.key;
}

// A bass note is evidence for the root, but the upper voices can outvote a kick.
function harmony(bass, notes, previous) {
  const weight = Math.max(...bass) || 1, loud = Math.max(...notes) || 1;
  let best = -1, root = previous;
  for (let n = 0; n < 12; n++) {
    const third = Math.max(notes[(n+3)%12], notes[(n+4)%12]);
    const chord = (notes[n] + third + 0.8 * notes[(n+7)%12]) / loud;
    const score = chord + 0.85 * bass[n] / weight + (n === previous ? 0.17 : 0);
    if (score > best) { best = score; root = n; }
  }
  return root;
}

// Lock the next phrase to the closest credible downbeat of a sliding window. Never revise a beat already played.
function nextGrid(track, grid, count, step) {
  const start = grid.at(-1), from = Math.max(0, Math.round(start - step * count)), to = Math.min(track.l.length, Math.round(start + step * count));
  let nearby;
  try { nearby = whole(glance(slice(track, from, to))); } catch { /* In silence carry the last good pulse. */ }
  const marks = nearby && Math.abs(nearby.bpm * step / (60 * RATE) - 1) < 0.09 ? Array.from(nearby.beats, (x) => from + x) : [];
  const i = marks.reduce((a, x, i) => Math.abs(x - start) < Math.abs(marks[a] - start) ? i : a, 0);
  for (let j = 1; j <= count; j++) {
    const plain = start + j * step, here = marks[i+j], a = grid.at(-1);
    grid.push(here && Math.abs(here - plain) < step * 0.48 && Math.abs(here - a - step) < 0.25 * step ? here : a + step);
  }
}

/** Each memory has four bars of the recording, in its own beats. Nothing in a memory depends on a later one. */
export function* learn(track, parts = null) {
  const short = Math.min(track.l.length, RATE * 16);
  let start = 0, first;
  for (;;) {
    try { first = whole(glance(slice(track, start, start + short))); break; }
    catch (e) { if (start + short >= track.l.length || !e.message.includes("silent")) throw e; start += short; }
  }
  const bpm = Math.max(65, Math.min(175, first.bpm)), meter = first.meter, step = 60 * RATE / bpm, n = 4 * meter;
  const grid = [Math.max(0, start + first.at(0))], high = row(), low = row(), memories = [];
  let best = -1, hook = 0, gain = Math.min(10, first.gain);
  for (let id = 0; id < 64; id++) {
    if (id && grid.at(-1) + step * n > Math.min(track.l.length, RATE * LONGEST)) break;
    if (!id) for (let j = 1; j <= n; j++) grid.push(start + first.at(j));
    else nextGrid(track, grid, n, step);
    const marks = grid.slice(-n-1), tune = [], soloTune = [], roots = [], face = [], loud = [], voice = [];
    for (let j = 0; j < n; j++) {
      const bass = row(), notes = row();
      for (const u of [0.25, 0.75]) {
        const at = marks[j] + u * (marks[j+1] - marks[j]), band = listen(track, at), solo = parts ? listen(parts.voice, at, parts.grain) : band;
        const singing = parts && solo.rms > band.rms * 0.12, singer = singing ? solo : band;
        loud.push(band.rms); voice.push(solo.rms);
        const note = highest(singer.top); tune.push(singer.rms * gain > 0.018 && Math.max(...singer.top) > 0.01 ? note : null);
        soloTune.push(singing ? tune.at(-1) : null);
        face.push(...singer.notes);
        for (let k = 0; k < 12; k++) { high[k] += band.notes[k]; low[k] += band.low[k]; bass[k] += band.low[k]; notes[k] += band.notes[k]; }
      }
      roots.push(harmony(bass, notes, roots.at(-1)));
    }
    const level = mean(loud), sung = parts && mean(voice) > 0.12 * level;
    gain = Math.min(10, Math.max(0.25, Math.min(gain * 1.2, 0.125 / Math.max(0.001, level))));
    let repeat = 0;
    for (const m of memories) repeat = Math.max(repeat, like(m.face, face));
    const score = repeat + 0.35 * Math.min(1, level * first.gain * 5) + 0.16 * Number(sung) + 0.025 * new Set(tune).size;
    const memory = { marks, gain, roots, tune: sung ? soloTune : tune, sung, key: keyOf(high, low), hook, meter, bpm };
    if (score > best) { best = score; hook = id; }
    memories.push({ face });
    yield memory;
  }
}
