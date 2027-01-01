// What somebody sings, note by note: how high his voice is a hundred times a second (what of it comes again after how long), and from that a step of the key for each sixteenth of the song.

import { SCALES } from "./listen.js";

const RATE = 48000, DOWN = 4, OWN = RATE / DOWN, HOP = 120, WIDE = 480;
/** From how low to how high anybody sings (Hz), as so many samples that one turn lasts. */
const LAGS = [Math.floor(OWN / 1000), Math.ceil(OWN / 80)];
/** How like itself a voice has to be one turn later, and how loud against where it is loudest, before it is a note. */
const LIKE = 0.72, LOUD = 0.06;

/** `[[beat, beats, step, how loud], ...]`, counted from the first beat of the first whole bar; step 1 is home in octave 4. `voice` is two sides of a tape, `heard` what has been found of the song. */
export function tuneOf([l, r], { beats, first, bars, key, tuning, words }) {
  const n = Math.floor(l.length / DOWN), x = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < DOWN; k++) s += l[i * DOWN + k] + r[i * DOWN + k]; x[i] = s; }
  const looks = Math.max(0, Math.floor((n - WIDE - LAGS[1]) / HOP)), high = new Float32Array(looks), loud = new Float32Array(looks);
  let top = 1e-9;
  for (let t = 0; t < looks; t++) { let e = 0; for (let i = t * HOP; i < t * HOP + WIDE; i += 2) e += x[i] * x[i]; loud[t] = Math.sqrt(e); if (loud[t] > top) top = loud[t]; }
  const like = new Float32Array(LAGS[1] + 2);
  for (let t = 0; t < looks; t++) {
    if (loud[t] < LOUD * top) continue;
    const a = t * HOP;
    let most = 0;
    for (let lag = LAGS[0]; lag <= LAGS[1]; lag++) { let xy = 0, yy = 1e-9; for (let i = a; i < a + WIDE; i += 2) { const y = x[i + lag]; xy += x[i] * y; yy += y * y; } like[lag] = (2 * xy) / (loud[t] ** 2 + yy); if (like[lag] > most) most = like[lag]; }
    if (most < LIKE) continue;
    // (After two turns it is as like as after one: the first that is nearly as good is the true one.)
    for (let lag = LAGS[0] + 1; lag < LAGS[1]; lag++) if (like[lag] > 0.9 * most && like[lag] >= like[lag - 1] && like[lag] >= like[lag + 1]) { const d = (0.5 * (like[lag - 1] - like[lag + 1])) / (like[lag - 1] - 2 * like[lag] + like[lag + 1] || 1); high[t] = 69 + 12 * Math.log2(OWN / (lag + d) / 440) - tuning; break; }
  }
  const scale = SCALES[key.mode], step = (midi) => { let best = 0, off = 99; const from = 12 * Math.floor((midi - 60 - key.tonic) / 12); for (let o = -1; o <= 1; o++) scale.forEach((s, k) => { const d = Math.abs(midi - 60 - key.tonic - from - 12 * o - s); if (d < off) { off = d; best = 1 + k + 7 * (from / 12 + o); } }); return best; };
  const at = (b) => { const k = Math.min(beats.length - 2, Math.max(0, Math.floor(b + first))); return beats[k] + (beats[k + 1] - beats[k]) * (b + first - k); }, out = [];
  // A look belongs to the note at its centre. A pickup can fall before the first sample.
  const index = (beat) => Math.max(0, Math.ceil((at(beat) / DOWN - WIDE / 2) / HOP));
  for (let c = 0; c < 16 * bars; c++) {
    const a = index(c / 4), z = Math.max(a + 1, index((c + 1) / 4)), own = [...high.subarray(a, z)].filter((m) => m > 0).sort((p, q) => p - q);
    if (own.length < 0.45 * (z - a)) continue;
    const d = step(own[own.length >> 1]), much = Math.max(...loud.subarray(a, z)) / top, last = out.at(-1), begins = c % 2 === 0 && (words[2 * first + c / 2] ?? 0) > 0.35;
    if (last && last[2] === d && Math.abs(last[0] + last[1] - c / 4) < 1e-9 && !begins) { last[1] += 1 / 4; last[3] = Math.max(last[3], much); } else out.push([c / 4, 1 / 4, d, much]);
  }
  // (One that is there for a sixteenth only, between two others, is a slide from the one to the other.)
  // (And an ear slips by an octave: nobody sings much more than one over and under where he mostly is.)
  const all = out.map(([, , d]) => d).sort((p, q) => p - q), middle = all[all.length >> 1] ?? 0;
  for (const note of out) { while (note[2] > middle + 7) note[2] -= 7; while (note[2] < middle - 7) note[2] += 7; }
  return out.filter(([a, b], i) => b > 1 / 4 || !(out[i - 1] && Math.abs(out[i - 1][0] + out[i - 1][1] - a) < 1e-9 && out[i + 1] && Math.abs(a + b - out[i + 1][0]) < 1e-9)).map(([a, b, d, m]) => [a, b, d, Math.round(100 * m) / 100]);
}
