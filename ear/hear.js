// A song, learnt by ear: its beat and bars, its key and chords, its bass, its tune, its drummer's pattern, how it is built. All of it on
// the song's own beats, and each with how sure it is, for whoever plays from it has to know when to be silent.
//
//   const heard = hear({ l, r }, { voice, drums })     // 48000 Hz; the parts from the net, or null
import { HOP, LOOKS, about, barsOf, beatOf, standing, strokes } from "./beat.js";
import { KINDS, NAMES, bassOf, beatNotes, chordsOf, keyOf, moves, notesOf } from "./chords.js";
import { formOf } from "./form.js";
import { guessed } from "./guess.js";
import { at, clamp, mean, middle, quantile, rms } from "./looks.js";
import { EACH, led, notesOn, sung } from "./tune.js";
import { LONGEST, RATE } from "./file.js";

/** The quietest a voice may be against its song (times) to be taken for one, and the least of the song it sounds in. */
const SOMEBODY = 0.14, OFTEN = 0.1;
/** How sure a tune has to be to be played before people. */
export const SURE = 0.6;

/** The song no longer than it is listened to, and nothing in it that is no number. */
function fit({ l, r }) {
  const n = Math.min(l.length, LONGEST * RATE), ok = (x) => { for (let i = 0; i < n; i++) if (!(Math.abs(x[i]) < 1e4)) return false; return true; }, side = (x) => (ok(x) ? x.subarray(0, n) : x.slice(0, n).map((v) => (Math.abs(v) < 1e4 ? v : 0)));
  const a = side(l);
  return { l: a, r: l === r ? a : side(r) };
}
/** How loud somebody is while he is heard at all. */
const active = (x) => { const each = 4800, all = []; for (let i = 0; i + each <= x.length; i += each) all.push(rms(x, i, i + each)); const top = quantile(all, 0.95), on = all.filter((y) => y > 0.12 * top); return on.length ? Math.sqrt(mean(on.map((y) => y * y))) : 0; };

/** How hard each of the 16 steps of a bar is struck, as a rule, by a kick, a snare and a hat (0 to 1). */
function patternOf(s, beats, bars, meter) {
  const steps = 4 * meter, rows = { kick: s.low, snare: s.mid, hat: s.top }, out = {};
  for (const [name, row] of Object.entries(rows)) {
    const y = standing(row), sum = new Float64Array(steps);
    for (const b of bars) for (let k = 0; k < steps; k++) { const i = b + (k >> 2); if (i + 1 >= beats.length) continue; const f = (beats[i] + ((beats[i + 1] - beats[i]) * (k & 3)) / 4) / HOP; sum[k] += Math.max(at(y, f - 1), at(y, f), at(y, f + 1)); }
    const top = Math.max(...sum) || 1;
    out[name] = Array.from(sum, (x) => Math.round((100 * x) / top) / 100);
  }
  return out;
}

/** All that is known of a song by listening to it. `tell(part, words)` hears how far it is. */
export function hear(given, parts, tell = () => {}) {
  const song = fit(given), n = song.l.length, whole = middle(song), level = rms(whole);
  if (n < RATE / 2 || !(level > 1e-6)) throw new Error("There is no sound in that song.");
  const guess = !parts;
  let { voice, drums } = parts ?? {};
  if (guess) { tell(0, "guessing who sings and who drums"); ({ voice, drums } = guessed(song)); }
  voice = fit(voice); drums = fit(drums);
  tell(0.25, "finding the beat");
  const drumming = middle(drums), beaten = rms(drumming) > 0.08 * level, all = strokes(whole, level), own = beaten ? strokes(drumming, level) : all;
  let { beats, bpm, sure: steady } = beatOf(beaten ? [[own, guess ? 0.4 : 0.7], [all, guess ? 0.6 : 0.3]] : [[all, 1]], beaten && !guess ? drumming : whole);
  // Where each beat falls in three, it is told as half as many again that fall in two: then all that is struck lies on halves and quarters, and four of them are two bars of three.
  const y = standing(all.all), between = (x) => { let s = 0; for (let i = 0; i + 1 < beats.length; i++) s += at(y, (beats[i] + (beats[i + 1] - beats[i]) * x) / HOP); return s; };
  const threes = (between(1 / 3) + between(2 / 3)) / 2, fours = (between(1 / 4) + between(3 / 4)) / 2 + 0.5 * between(1 / 2), threefold = threes > 1.25 * fours && threes > 0.2 * between(0), grid = 4;
  if (threefold) {
    const lows = standing(own.low), told = [0, 1].map((o) => Float64Array.from({ length: Math.floor((beats.length - 1 - o) * 1.5) }, (_, i) => at(beats, o + (i * 2) / 3))), score = (b) => mean([...about(lows, b)]);
    beats = told.reduce((a, b) => (score(b) > score(a) ? b : a)); bpm *= 1.5;
  }
  tell(0.4, "working out the chords");
  // (A singer's notes are not the band's chords: he is left out of them, unless there is nobody else.)
  const singing = middle(voice), him = active(singing), there = (() => { const each = RATE / 4, top = active(whole); let k = 0; for (let i = 0; i + each <= n; i += each) if (rms(singing, i, i + each) > 0.08 * top) k++; return (k * each) / n; })(), somebody = !guess && him > SOMEBODY * active(whole) && there > OFTEN, alone = somebody ? middle(song, drums, voice) : middle(song, drums), bare = rms(alone) < 0.12 * level;
  const told = notesOf(bare ? whole : alone), notes = beatNotes(told, beats), change = moves(notes), kick = about(standing(own.low), beats.subarray(0, -1)), snare = about(standing(own.mid), beats.subarray(0, -1));
  const bass = bassOf(told, beats), bassMoves = notes.map((_, i) => (i && bass[2 * i].midi && bass[2 * i].midi !== bass[2 * i - 1].midi ? bass[2 * i].sure : 0));
  const { meter, place, sure: barred, against } = barsOf({ low: kick, mid: snare, moves: change, bass: bassMoves });
  const early = keyOf(notes, chordsOf(notes)), chords = chordsOf(notes, { key: early, place, meter }), key = keyOf(notes, chords);
  tell(0.6, "writing down the tune");
  const line = somebody ? sung(singing) : led(guess ? singing : alone), struck = (() => {
    const row = standing(strokes(somebody || guess ? singing : alone).all, 30, 400), out = new Float32Array((beats.length - 1) * grid);
    for (let c = 0; c < out.length; c++) { const b = Math.floor(c / grid), f = (beats[b] + ((beats[b + 1] - beats[b]) * (c - b * grid)) / grid) / HOP; out[c] = Math.max(at(row, f - 2), at(row, f - 1), at(row, f), at(row, f + 1), at(row, f + 2)) / 1.6; }
    return out;
  })();
  const scale = new Set(key.scale.map((s) => (s + key.tonic) % 12)), tune = notesOn(line, beats, grid, { struck, own: key.sure > 0.1 ? scale : null, tuning: told.tuning });
  // How far to trust it: a tune keeps to its key and leans on its chords, and what is only a likeness of one does not. So eight bars about each note are asked how much of them does.
  const keeps = tune.map((e) => { const c = chords[Math.floor(e.at / grid)], t = c ? KINDS[c.kind].notes.map((k) => (c.root + k) % 12) : []; return [e.long, scale.has(e.midi % 12) ? 1 : 0, t.includes(e.midi % 12) ? 1 : 0]; });
  const span = 16 * grid, trust = tune.map((e) => { let [a, k, h] = [1e-9, 0, 0]; tune.forEach((o, i) => { if (Math.abs(o.at - e.at) < span) { const [w, x, y] = keeps[i]; a += w; k += w * x; h += w * y; } }); return key.sure > 0.1 ? clamp((k / a - 0.62) / 0.26, 0, 1) * clamp((h / a - 0.2) / 0.25, 0.3, 1) : clamp((h / a - 0.25) / 0.25, 0.3, 1); });
  tune.forEach((e, i) => { e.sure = clamp(e.sure * trust[i] * (somebody ? 1 : 0.85), 0, 1); });
  tell(0.85, "seeing how it is built");
  const bars = []; for (let b = 0; b < place.length; b++) if (place[b] === 0) bars.push(b);
  const last = bars.at(-1); if (bars.length > 1 && last + meter > beats.length - 1) bars.pop();
  if (!bars.length) bars.push(0);
  const spans = (row, each) => Float32Array.from({ length: beats.length - 1 }, (_, i) => { const a = Math.max(0, Math.round((beats[i] / RATE) * each)), b = Math.min(row.length, Math.max(a + 1, Math.round((beats[i + 1] / RATE) * each))); let s = 0; for (let t = a; t < b; t++) s += row[t]; return b > a ? s / (b - a) : 0; });
  const loud = spans(all.loud, LOOKS), voiced = Float32Array.from(line.pitch, (p, t) => (p && line.level[t] > 0.1 * line.loud ? (somebody ? 1 : line.sure[t]) : 0)), sings = spans(voiced, EACH), busy = spans(all.all, LOOKS), high = spans(line.pitch.map((p, t) => (voiced[t] ? Math.max(0, p - 50) : 0)), EACH);
  const form = formOf({ bars, meter, chroma: notes.map((x) => x.chroma), loud, sings, busy, high });
  return {
    seconds: n / RATE, bpm, beats, bars, meter, grid, place, tuning: told.tuning, key: { ...key, name: `${NAMES[key.tonic]} ${key.mode}` }, chords, bass, tune, form, pattern: patternOf(own, beats, bars, meter),
    sung: somebody, guess, threefold, loud, sings, level, voiceLevel: him, against,
    sure: { beat: steady, bars: barred, key: key.sure, chords: mean(chords.map((c) => c.sure)), tune: tune.length ? tune.reduce((s, e) => s + e.sure * e.long, 0) / tune.reduce((s, e) => s + e.long, 0) : 0 },
    song, voice, drums,
  };
}
/** How sure the tune is in a stretch of beats, and how much of it somebody leads: 0 to 1 each. */
export function tuneIn({ tune, grid }, beat, beats) {
  const own = tune.filter((e) => e.at >= beat * grid && e.at < (beat + beats) * grid), long = own.reduce((s, e) => s + e.long, 0);
  return { notes: own, sure: long ? own.reduce((s, e) => s + e.sure * e.long, 0) / long : 0, covers: long / (beats * grid) };
}
