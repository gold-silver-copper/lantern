// What somebody has to know of a song who wants to play with it, once its beats and its key are found (listen.js): its chords, where somebody sings and on which
// eighths a word begins, where it is loud, where it is quiet, and what it keeps coming back to.

import { Fft, hann } from "./fft.js";
import { SCALES } from "./listen.js";
import { melody } from "./tune.js";
import { PARTS } from "./tape.js";

const RATE = 48000;
/** Frames between two looks for strokes: a hundred a second. */
const STEP = 480, PER = RATE / STEP;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mean = (x) => { let s = 0; for (const y of x) s += y; return x.length ? s / x.length : 0; };
const db = (x) => 10 * Math.log10(x + 1e-12);
const sorted = (x) => Float64Array.from(x).sort();
/** The value under which so much of all lies. */
const under = (x, p) => { const y = sorted(x); return y.length ? y[Math.min(y.length - 1, Math.max(0, Math.round(p * (y.length - 1))))] : 0; };
const normal = (x) => { const m = mean(x), s = Math.sqrt(mean(x.map((y) => (y - m) ** 2))) || 1; return x.map((y) => (y - m) / s); };

// ---- Strokes ----

/** Bands by which a stroke is heard (Hz). */
const BANDS = [30, 60, 100, 160, 250, 400, 630, 1000, 1600, 2500, 4000, 6300, 10000, 16000];
/** Of one part of the tape: how much is new at each look, in all bands, in the low ones, and in the high ones; and how loud it is. */
function strokes([l, r], frames, grain) {
  const N = 1024, fft = new Fft(N), w = hann(N), looks = Math.floor(frames / STEP) + 1, re = new Float64Array(N), im = new Float64Array(N), many = BANDS.length - 1, bin = BANDS.map((f) => Math.max(1, Math.round((f * N) / RATE)));
  const flux = new Float32Array(looks), low = new Float32Array(looks), high = new Float32Array(looks), loud = new Float32Array(looks), past = Array.from({ length: 4 }, () => new Float32Array(many));
  // (Two looks to one transform.)
  for (let t = 0; t < looks; t += 2) {
    const a = t * STEP - N / 2, b = a + STEP;
    for (let i = 0; i < N; i++) { const p = a + i, q = b + i; re[i] = p >= 0 && p < frames ? (l[p] + r[p]) * grain * 0.5 * w[i] : 0; im[i] = q >= 0 && q < frames ? (l[q] + r[q]) * grain * 0.5 * w[i] : 0; }
    fft.run(re, im);
    for (let s = 0; s < 2 && t + s < looks; s++) {
      const now = past[(t + s) % 4], before = past[(t + s + 3) % 4], older = past[(t + s + 2) % 4], out = new Float32Array(many);
      let all = 0, sum = 0, lows = 0, highs = 0;
      for (let b = 0; b < many; b++) {
        let e = 0;
        for (let k = bin[b]; k < Math.max(bin[b] + 1, bin[b + 1]); k++) { const g = N - k, x = s ? (im[k] + im[g]) / 2 : (re[k] + re[g]) / 2, y = s ? (re[g] - re[k]) / 2 : (im[k] - im[g]) / 2; e += x * x + y * y; }
        all += e;
        out[b] = Math.log(1 + 400 * Math.sqrt(e / (N / 8)));
        const d = Math.max(0, out[b] - Math.max(before[b], 0.6 * before[b] + 0.4 * older[b]));
        sum += d; if (b < 3) lows += d; if (b > 7) highs += d;
      }
      now.set(out);
      flux[t + s] = sum; low[t + s] = lows; high[t + s] = highs; loud[t + s] = all / (N * N * 0.19);
    }
  }
  return { flux, low, high, loud, looks };
}
/** What stands out of its surroundings, everywhere by as much: quiet places have strokes too. */
function standing(x, half = 50) {
  const n = x.length, sum = new Float64Array(n + 1), sq = new Float64Array(n + 1), out = new Float32Array(n);
  for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + x[i];
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - half), b = Math.min(n, i + half + 1); out[i] = Math.max(0, x[i] - (sum[b] - sum[a]) / (b - a)); }
  for (let i = 0; i < n; i++) sq[i + 1] = sq[i] + out[i] ** 2;
  const all = Math.sqrt(sq[n] / n) || 1, y = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 400), b = Math.min(n, i + 401), s = Math.sqrt((sq[b] - sq[a]) / (b - a)); y[i] = out[i] / (0.8 * s + 0.2 * all + 1e-9); }
  // (A little rounder: nobody is on time to a hundredth.)
  for (let i = 0; i < n; i++) out[i] = 0.25 * (y[i - 1] ?? 0) + 0.5 * y[i] + 0.25 * (y[i + 1] ?? 0);
  return out;
}

// ---- Notes ----

/** What notes sound at each twentieth of a second: `[twelve of them, twelve of the bass]`, in semitones from C, of a song that is `tuning` semitones sharp. */
function pitches(parts, frames, grain) {
  const down = 4, rate = RATE / down, N = 4096, hop = 600, n = Math.floor(frames / down), x = new Float32Array(n), taps = Float64Array.from({ length: 33 }, (_, i) => { const u = i - 16, y = u ? Math.sin((Math.PI * u) / 4.6) / (Math.PI * u) : 1 / 4.6; return y * (0.54 + 0.46 * Math.cos((Math.PI * u) / 16.5)); });
  for (const [[l, r], much] of parts) for (let i = 0; i < n; i++) { let s = 0; const at = i * down - 16; for (let k = 0; k < 33; k++) { const p = at + k; if (p >= 0 && p < frames) s += taps[k] * (l[p] + r[p]); } x[i] += s * 0.5 * grain * much; }
  const fft = new Fft(N), w = hann(N), looks = Math.max(1, Math.floor(n / hop)), re = new Float64Array(N), im = new Float64Array(N), one = Math.round((60 * N) / rate), last = Math.round((2200 * N) / rate), all = [], astray = [0, 0];
  for (let t = 0; t < looks; t += 2) {
    for (let i = 0; i < N; i++) { const p = t * hop - N / 2 + i, q = p + hop; re[i] = p >= 0 && p < n ? x[p] * w[i] : 0; im[i] = q >= 0 && q < n ? x[q] * w[i] : 0; }
    fft.run(re, im);
    for (let s = 0; s < 2 && t + s < looks; s++) {
      const mag = new Float32Array(last + 2);
      for (let k = Math.max(1, Math.round((36 * N) / rate)); k < last + 2; k++) { const g = N - k; mag[k] = s ? Math.hypot(im[k] + im[g], re[g] - re[k]) / 2 : Math.hypot(re[k] + re[g], im[k] - im[g]) / 2; }
      // Only peaks are notes: `[pitch, how loud]`.
      const peaks = [];
      for (let k = Math.round((38 * N) / rate); k < last; k++) {
        const [a, b, c] = [mag[k - 1], mag[k], mag[k + 1]];
        if (b < a || b <= c || b < 0.02) continue;
        const d = (0.5 * (a - c)) / (a - 2 * b + c || 1), f = ((k + clamp(d, -0.5, 0.5)) * rate) / N, midi = 69 + 12 * Math.log2(f / 440);
        peaks.push([midi, Math.sqrt(b), f]);
        if (k > one * 3) { const off = 2 * Math.PI * (midi - Math.round(midi)); astray[0] += b * Math.cos(off); astray[1] += b * Math.sin(off); }
      }
      all.push(peaks);
    }
  }
  const tuning = Math.hypot(...astray) > 0 ? Math.atan2(astray[1], astray[0]) / (2 * Math.PI) : 0, notes = new Float32Array(12 * looks), bass = new Float32Array(12 * looks);
  all.forEach((peaks, t) => { for (const [midi, much, f] of peaks) { const k = ((Math.round(midi - tuning) % 12) + 12) % 12, near = 1 - Math.min(1, 1.4 * Math.abs(midi - tuning - Math.round(midi - tuning))); if (f > 90) notes[12 * t + k] += much * near * (f > 1000 ? 0.5 : 1); if (f < 190) bass[12 * t + k] += much * near; } });
  return { notes, bass, looks, tuning, per: rate / hop };
}
const alike = (a, b) => { const [ma, mb] = [mean(a), mean(b)]; let [xy, xx, yy] = [0, 0, 0]; for (let i = 0; i < a.length; i++) { const x = a[i] - ma, y = b[i] - mb; xy += x * y; xx += x * x; yy += y * y; } return xy / Math.sqrt(xx * yy + 1e-12); };

/** All of that of a tape (tape.js); `grid` is what `listen` gives. `tell` hears how far it is. What comes back has nothing of the song's sound in it: numbers and lists. */
export function listened(tape, grid, nobody, tell) {
  const { a, v, d, grain } = tape, frames = a[0].length;
  const whole = strokes(a, frames, grain); tell(0.25);
  const drums = strokes(d, frames, grain); tell(0.4);
  const voice = strokes(v, frames, grain); tell(0.55);
  // ---- Beats ----
  const heardNotes = pitches([[a, 1], [d, -0.8]], frames, grain), { notes, bass, per } = heardNotes; tell(0.7);
  const o = standing(whole.flux), p = standing(drums.flux), deep = standing(whole.low), beaters = clamp((db(mean(drums.loud)) - db(mean(whole.loud)) + 18) / 12, 0, 1), both = o.map((x, i) => x + 0.9 * beaters * p[i] + 0.5 * deep[i]);
  const { first } = grid, beats = Array.from(grid.beats), meter = 4, bpm = (60 * RATE) / under(beats.slice(1).map((x, i) => x - beats[i]), 0.5);
  const many = beats.length, look = (x) => clamp(Math.round(x / STEP), 0, whole.looks - 1), around = (x, f, ahead = 5, behind = 3) => { let m = 0; for (let t = look(x) - behind; t <= look(x) + ahead; t++) m = Math.max(m, f[t] ?? 0); return m; };
  const energy = (f, x, y) => { let s = 0, n = 0; for (let t = look(x); t < Math.max(look(x) + 1, look(y)); t++) { s += f[t]; n++; } return s / n; };
  // ---- What notes ----
  const twelve = (f, x, y) => { const out = new Float64Array(12), i = clamp(Math.floor((x / RATE) * per), 0, heardNotes.looks - 1), j = clamp(Math.ceil((y / RATE) * per), i + 1, heardNotes.looks); for (let t = i; t < j; t++) for (let k = 0; k < 12; k++) out[k] += f[12 * t + k]; return out.map((z) => z / (j - i)); };
  const bars = Math.max(1, Math.floor((many - 1 - first) / meter));
  // ---- Eighths ----
  const eighth = (h) => { const x = h / 2, k = clamp(Math.floor(x), 0, many - 2); return beats[k] + (beats[k + 1] - beats[k]) * (x - k); }, halves = 2 * many;
  const top = under(both, 0.985) || 1, hits = Float32Array.from({ length: halves }, (_, h) => clamp(around(eighth(h), both, 4, 3) / top, 0, 1));
  // A voice that answers only in the refrain is measured while she sings, not against a song's worth of silence.
  const said = standing(voice.flux), loudest = under(said, 0.985) || 1, level = under(voice.loud, 0.95), singing = db(level);
  let part = 0, band = 0;
  const floor = 0.25 * level;
  for (let i = 0; i < voice.loud.length; i++) if (voice.loud[i] > floor) {
    part += voice.loud[i]; band += whole.loud[i];
  }
  const against = part ? db(part) - db(band) : -Infinity;
  const somebody = nobody ? 0 : clamp((against + 24) / 12, 0, 1);
  const sung = Float32Array.from({ length: halves }, (_, h) => somebody * clamp((db(energy(voice.loud, eighth(h), eighth(h + 1))) - singing + 24) / 16, 0, 1)), words = Float32Array.from({ length: halves }, (_, h) => sung[h] * clamp(around(eighth(h), said, 7, 3) / loudest, 0, 1));
  const line = somebody > 0.35 ? melody(v, { beats, first, bars, tuning: grid.tuning, words }) : [];
  const key = modeOf(grid.key, line);
  // (Where nobody sings, the note of the key that is heard most in each eighth, 1 to 7.)
  const scale = SCALES[key.mode], tops = Array.from({ length: halves }, (_, h) => { const n = twelve(notes, eighth(h), eighth(h + 1)), own = scale.map((s) => n[(key.tonic + s) % 12]), top = Math.max(...own); return top > 1e-6 ? own.indexOf(top) + 1 : 0; });
  // ---- Each bar ----
  const full = under(whole.loud, 0.9) || 1e-9, steps = SCALES[key.mode], template = steps.map((_, k) => [0, 2, 4].map((s) => (key.tonic + steps[(k + s) % 7]) % 12));
  const each = Array.from({ length: bars }, (_, b) => {
    const i = first + b * meter, x = beats[i], y = beats[i + meter] ?? frames, n = twelve(notes, x + 1200, y), low = twelve(bass, x, y), sumN = mean(n) * 12 + 1e-9, sumL = mean(low) * 12 + 1e-9;
    const chord = template.map(([r, t, f], k) => (n[r] + 0.8 * n[t] + 0.8 * n[f]) / sumN + (0.9 * low[r] + 0.15 * low[f]) / sumL - (k === 6 ? 0.08 : 0)), best = chord.indexOf(Math.max(...chord));
    const h = 2 * i, own = [...sung.subarray(h, h + 2 * meter)], pattern = Array.from({ length: 2 * meter }, (_, k) => [around(eighth(h + k), whole.low), around(eighth(h + k), whole.high)]).flat();
    return { from: x / RATE, loud: db(energy(whole.loud, x, y) / full), sung: mean(own), words: mean([...words.subarray(h, h + 2 * meter)]), busy: mean([...hits.subarray(h, h + 2 * meter)]), low: db(energy(whole.low, x, y) + 1e-3), chord: best + 1, sure: chord[best] - sorted(chord)[5], notes: [...n], pattern, voiceNotes: null };
  });
  // Who sings is told by his tune; a voice's notes say more of a refrain than what lies under it.
  if (somebody > 0.2) { const own = pitches([[v, 1]], frames, grain); each.forEach((b, k) => { const i = first + k * meter, out = new Float64Array(12), s = Math.floor((beats[i] / RATE) * own.per), e = Math.min(own.looks, Math.ceil(((beats[i + meter] ?? frames) / RATE) * own.per)); for (let t = s; t < e; t++) for (let q = 0; q < 12; q++) out[q] += own.notes[12 * t + q]; b.voiceNotes = [...out]; }); }
  tell(0.97);
  const places = placed(each, meter);
  const gains = loudnesses(tape, beats, first, meter, bars);
  tell(1);
  return {
    line, seconds: frames / RATE, bpm, beats, first, bars, key: { tonic: key.tonic, mode: key.mode }, tuning: grid.tuning, sure: grid.sure, gains, somebody, beaters, tops,
    hits: [...hits], sung: [...sung], words: [...words], each: each.map(({ notes, pattern, voiceNotes, ...b }) => b), places,
  };
}

/** How loud each part is where it is loud (so many of its bars are under that), and the most a part is lifted over all of it, for there may be nothing in it but dust. */
const LOUD = 0.8, AIM = 0.165, LIFT = 3.6;
/** By how much each part of the tape is to be made louder, so that every song comes as loud as every other. */
function loudnesses(tape, beats, first, meter, bars) {
  const out = {};
  for (const [name, sides] of Object.entries(PARTS)) {
    const all = Array.from({ length: bars }, (_, b) => {
      const from = Math.round(beats[first + b * meter]), to = Math.min(tape.a[0].length, Math.round(beats[first + (b + 1) * meter] ?? Infinity));
      let s = 0, n = 0;
      for (let i = from; i < to; i += 5) for (const side of [0, 1]) { let x = 0; for (const [which, much] of sides) x += much * tape[which][side][i]; s += x * x; n++; }
      return Math.sqrt(s / Math.max(1, n)) * tape.grain;
    });
    out[name] = Math.min(name === "all" ? 40 : LIFT * out.all, AIM / Math.max(1e-6, under(all, LOUD)));
  }
  return out;
}

// ---- What there is in it ----

/** How alike two runs of bars are. */
function same(each, a, b, n, meter) {
  let s = 0;
  for (let i = 0; i < n; i++) { const [x, y] = [each[a + i], each[b + i]]; if (!x || !y) return 0; const tune = x.voiceNotes && y.voiceNotes && x.sung > 0.2 && y.sung > 0.2 ? alike(x.voiceNotes, y.voiceNotes) : null, under_ = alike(x.notes, y.notes), beat = alike(x.pattern, y.pattern); s += tune === null ? 0.65 * under_ + 0.35 * beat : 0.45 * tune + 0.35 * under_ + 0.2 * beat; }
  return s / n;
}
/** Places worth going to, each `{ bar, bars }` (the first bar is 1): the `hook`, where else that comes (`again`), a `verse`, the `quiet`, the `solo` where nobody sings, the `other` that is least like the hook, the `loud`, the `start` and the `end`. */
function placed(each, meter) {
  const many = each.length, n = many >= 24 ? 8 : many >= 8 ? 4 : Math.max(1, many >> 1), wide = 4;
  const level = (b, n) => mean(each.slice(b, b + n).map((x) => x.loud)), voice = (b, n) => mean(each.slice(b, b + n).map((x) => x.sung)), sounds = each.map((x) => x.loud > -34);
  const plain = each.map((x) => x.loud > -19), begin = Math.max(0, plain.indexOf(true)), over = Math.max(begin + 1, plain.lastIndexOf(true) + 1);
  const from = Math.max(0, sounds.indexOf(true)), to = Math.max(from + 1, sounds.lastIndexOf(true) + 1), all = [];
  for (let b = from; b + n <= to || b === from; b++) all.push(b);
  if (many < 4) { const it = { bar: from + 1, bars: Math.max(1, to - from) }; return { hook: { ...it, times: 1, again: [] }, verse: it, quiet: it, solo: it, other: it, loud: it, start: it, end: it }; }
  const like = all.map((a) => all.map((b) => (Math.abs(a - b) < n ? null : same(each, a, b, n, meter))));
  const known = under(like.flat().filter((x) => x !== null), 0.9) || 1;
  const comes = all.map((_, i) => { const out = []; for (const [j, x] of like[i].entries()) if (x !== null && x >= Math.max(0.55, 0.92 * known)) { const last = out.at(-1); if (last !== undefined && j - last[0] < n) { if (x > last[1]) out[out.length - 1] = [j, x]; } else out.push([j, x]); } return out; });
  const loud = normal(all.map((b) => level(b, n))), sung = normal(all.map((b) => voice(b, n))), often = normal(all.map((_, i) => Math.min(4, comes[i].length) + comes[i].slice(0, 3).reduce((s, [, x]) => s + x, 0)));
  // (A refrain is stepped up to: it is louder, or fuller, than the bar before it; and it begins with a word.)
  const steps = normal(all.map((b) => (b ? clamp(level(b, 2) - level(Math.max(0, b - 2), Math.min(2, b)), -6, 8) : 0))), fours = all.map((b) => ((b - from) % 4 === 0 ? 0.35 : (b - from) % 2 === 0 ? 0.1 : 0)), begins = all.map((b) => 0.5 * ((each[b]?.words ?? 0) - 0.1));
  const score = all.map((b, i) => 0.9 * loud[i] + 0.8 * sung[i] + 0.9 * often[i] + 0.45 * steps[i] + fours[i] + begins[i] - (b < 4 ? 0.3 : 0)), pick = (f, ok = () => true) => { let best = -1; for (let i = 0; i < all.length; i++) if (ok(all[i], i) && (best < 0 || f(i) > f(best))) best = i; return best < 0 ? null : best; };
  const h = pick((i) => score[i]), hook = all[h], apart = (b) => Math.abs(b - hook) >= n;
  const it = (i) => ({ bar: (i === null ? hook : all[i]) + 1, bars: n });
  const verse = pick((i) => 0.8 * sung[i] - 1.5 * (like[h][i] ?? 1) - 0.25 * Math.abs(loud[i]) + fours[i], (b) => apart(b) && level(b, n) > -20), other = pick((i) => -2 * (like[h][i] ?? 1) + 0.3 * loud[i] + fours[i], (b, i) => apart(b) && i !== verse && level(b, n) > -18), solo = pick((i) => loud[i] - 1.6 * sung[i] + fours[i], (b) => apart(b));
  // What is quiet is shorter; but silence is not what is meant.
  let quiet = from, least = Infinity;
  for (let b = from; b + wide <= to; b++) { const x = level(b, wide), y = x + 0.15 * (b % 4 ? 3 : 0) + (x < -19 ? 30 : 0) + (Math.abs(b - hook) < 4 ? 6 : 0); if (y < least) { least = y; quiet = b; } }
  const high = pick((i) => loud[i] + 0.5 * mean(each.slice(all[i], all[i] + n).map((x) => x.busy)) * 4, (b, i) => apart(b) && i !== verse);
  return { hook: { ...it(h), times: comes[h].length + 1, again: comes[h].map(([j]) => all[j] + 1) }, verse: it(verse ?? h), other: it(other ?? verse ?? h), solo: it(solo ?? h), loud: it(high ?? h), quiet: { bar: quiet + 1, bars: wide }, start: { bar: begin + 1, bars: Math.min(8, to - begin) }, end: { bar: Math.max(begin, over - 4) + 1, bars: 4 } };
}

// The singer can settle the third. A passing sixth or a leading tone need not change the scale.
function modeOf(key, line) {
  const count = new Float64Array(12);
  for (const [, n, midi] of line) count[midi % 12] += Math.min(1, n);
  const total = mean(count) * 12;
  if (total < 6) return key;
  let { tonic, mode } = key;
  const has = (i) => count[(tonic + i) % 12];
  // A sustained major third can be mistaken for home. The missing fifth then sounds a semitone lower.
  if (mode === "phrygian" && has(6) >= 2 && has(6) > 2 * has(7) && has(8) > 0.06 * total) {
    tonic = (tonic + 8) % 12; mode = "mixolydian";
  }
  const firm = (a, b) => has(a) >= 2 && has(a) > 1.5 * has(b);
  if (firm(3, 4) && SCALES[mode][2] === 4) mode = "minor";
  if (firm(4, 3) && SCALES[mode][2] === 3) mode = "major";
  if (SCALES[mode][2] === 3) {
    if (firm(8, 9) && mode === "dorian" || firm(10, 11) && mode === "harmonic" || firm(2, 1) && mode === "phrygian") mode = "minor";
    if (firm(1, 2)) mode = "phrygian";
    else if (firm(9, 8) && has(9) - has(8) > 0.09 * total) mode = "dorian";
  } else if (firm(10, 11)) mode = "mixolydian";
  return { tonic, mode };
}
