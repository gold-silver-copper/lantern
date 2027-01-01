// Follow the strongest continuous pitch, then find the line of steps that best fits it.
import { Fft } from "./fft.js";
import { SCALES } from "./listen.js";
import { RATE } from "./file.js";
import { clamp } from "../players/dsp.js";

const SLOW = 12000, HOP = 240;
/** Looks a second. */
const EACH = SLOW / HOP;
/** The lowest and the highest that anybody leads (midi). */
const LOWEST = 40, HIGHEST = 91;
const midi = (hz) => 69 + 12 * Math.log2(hz / 440);

/** Of what might be meant at each look, the way that leaps least. `silent` is how much must speak for a note. */
function followed(all, silent) {
  let was = [0], states = [];
  const back = [];
  for (const now of all) {
    const from = [], next = [];
    // (The first state is silence.)
    let [b, k] = [was[0], 0];
    states.forEach((_, j) => { const s = was[j + 1] - 0.35; if (s > b) { b = s; k = j + 1; } });
    next.push(b + silent); from.push(k);
    for (const [m, much] of now) {
      let [b, k] = [was[0] - 0.35, 0];
      states.forEach((o, j) => { const s = was[j + 1] - Math.min(0.9, 0.09 * Math.abs(o[0] - m)); if (s > b) { b = s; k = j + 1; } });
      next.push(b + much); from.push(k);
    }
    const top = Math.max(...next);
    was = next.map((x) => x - top); states = now; back.push(from);
  }
  const pitch = new Float32Array(all.length), sure = new Float32Array(all.length);
  let k = was.indexOf(Math.max(...was));
  for (let t = all.length - 1; t >= 0; t--) { if (k > 0) { pitch[t] = all[t][k - 1][0]; sure[t] = all[t][k - 1][1]; } k = back[t][k]; }
  return { pitch, sure };
}

/** A voice by itself: how far a wave lies from its next (McLeod and Wyvill 2005). */
function sung([l, r]) {
  const x = Float32Array.from({ length: Math.floor(l.length / 4) }, (_, i) => { let v = 0; for (let j = 4 * i; j < 4 * i + 4; j++) v += l[j] + r[j]; return v; }), n = 2048, w = 1024, half = w >> 1, fft = new Fft(n), re = new Float64Array(n), im = new Float64Array(n), many = Math.floor(x.length / HOP) + 1, least = Math.floor(SLOW / 1500), most = Math.floor(SLOW / 80);
  const level = new Float32Array(many), all = new Array(many), sum = [0, 1].map(() => new Float64Array(w + 1));
  const put = (to, s, t) => { to.fill(0); const at = t * HOP - half; for (let i = Math.max(0, -at), end = Math.min(w, x.length - at); i < end; i++) to[i] = x[at + i]; for (let i = 0; i < w; i++) s[i + 1] = s[i] + to[i] * to[i]; level[t] = Math.sqrt(s[w] / w); };
  const peaks = (ac, s, t) => {
    const like = (lag) => { const m = s[w - lag] + s[w] - s[lag]; return m > 1e-9 ? (2 * ac[lag]) / n / m : 0; }, out = [];
    let [a, b] = [like(least - 1), like(least)], top = 0;
    for (let lag = least; lag < most; lag++) {
      const c = like(lag + 1);
      if (b > 0.35 && b >= a && b > c) { const d = clamp((0.5 * (a - c)) / (a - 2 * b + c - 1e-9), -0.5, 0.5); out.push([midi(SLOW / (lag + d)), b]); top = Math.max(top, b); }
      a = b; b = c;
    }
    // (Twice as long a wave is as like: the shortest that is nearly as good is meant.)
    return out.filter(([m, b]) => b > top - 0.25 && m >= LOWEST && m <= HIGHEST).map(([m, b]) => [m, b - 0.0035 * (HIGHEST - m)]).sort((p, q) => q[1] - p[1]).slice(0, 5);
  };
  for (let t = 0; t < many; t += 2) {
    put(re, sum[0], t); if (t + 1 < many) put(im, sum[1], t + 1); else im.fill(0);
    fft.run(re, im);
    // What each is like, moved against itself: both at once, for both are even.
    const p = new Float64Array(n / 2 + 1), q = new Float64Array(n / 2 + 1);
    for (let k = 0; k <= n / 2; k++) { const j = (n - k) & (n - 1); p[k] = ((re[k] + re[j]) ** 2 + (im[k] - im[j]) ** 2) / 4; q[k] = ((im[k] + im[j]) ** 2 + (re[j] - re[k]) ** 2) / 4; }
    for (let k = 0; k <= n / 2; k++) { re[k] = p[k]; im[k] = q[k]; if (k && k < n / 2) { re[n - k] = p[k]; im[n - k] = q[k]; } }
    fft.run(re, im);
    all[t] = peaks(re, sum[0], t); if (t + 1 < many) all[t + 1] = peaks(im, sum[1], t + 1);
  }
  const loud = level.slice().sort()[Math.floor(many * 0.95)], line = followed(all.map((x, t) => (level[t] > 0.03 * loud ? x : [])), 0.62);
  return { ...line, level, loud };
}

/** Notes as [beat, length, MIDI, loudness], counted from the first whole bar. */
export function melody(voice, { beats, first, bars, tuning, words }) {
  const { pitch, sure, level, loud } = sung(voice);
  const notes = Array.from({ length: HIGHEST - LOWEST + 3 }, (_, i) => LOWEST - 1 + i + tuning);
  const look = (c) => {
    const b = c / 4 + first, i = Math.min(Math.floor(b), beats.length - 2);
    return clamp(Math.round((beats[i] + (beats[i + 1] - beats[i]) * (b - i)) * EACH / RATE), 0, pitch.length);
  };
  const back = [], levels = [];
  let was = new Float32Array(notes.length);
  for (let c = 0; c < bars * 16; c++) {
    const a = look(c), b = look(c + 1), now = new Float32Array(notes.length), from = new Uint8Array(notes.length);
    let high = 0;
    for (let t = a; t < b; t++) {
      high = Math.max(high, level[t]);
      if (!pitch[t]) { now[0] += 0.9; continue; }
      for (let j = 1; j < notes.length; j++) now[j] += Math.min(1, sure[t] + 0.1) * Math.max(0, 1 - 1.4 * Math.abs(pitch[t] - notes[j]) ** 1.5);
    }
    const top = was.indexOf(Math.max(...was));
    for (let j = 0; j < notes.length; j++) {
      const stays = was[j] >= was[top] - 0.42;
      from[j] = stays ? j : top;
      now[j] = now[j] / Math.max(1, b - a) + (j ? 0 : 0.02) + (stays ? was[j] : was[top] - 0.42);
    }
    back.push(from); levels.push(Math.min(1, high / (loud || 1))); was = now;
  }
  const path = new Uint8Array(back.length), out = [];
  let j = was.indexOf(Math.max(...was));
  for (let i = path.length - 1; i >= 0; i--) { path[i] = j; j = back[i][j]; }
  for (let c = 0; c < path.length; c++) if (path[c]) {
    const last = out.at(-1), d = LOWEST - 1 + path[c], much = Math.round(100 * levels[c]) / 100;
    if (last && last[2] === d && last[0] + last[1] === c / 4 && !(c % 2 === 0 && words[2 * first + c / 2] > 0.35)) {
      last[1] += 0.25; last[3] = Math.max(last[3], much);
    } else out.push([c / 4, 0.25, d, much]);
  }
  return out;
}

/** A song's notes as steps of the key. */
export function tuneOf(voice, heard) {
  const { key } = heard, scale = SCALES[key.mode];
  return melody(voice, heard).map(([a, n, midi, loud]) => {
    let best = 0, off = Infinity;
    for (let d = -21; d < 21; d++) {
      const note = 60 + key.tonic + 12 * Math.floor(d / 7) + scale[(d + 21) % 7];
      if (Math.abs(midi - note) < off) { off = Math.abs(midi - note); best = d + 1; }
    }
    return [a, n, best, loud];
  });
}
