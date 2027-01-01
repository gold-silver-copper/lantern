// Unified listening for any dropped song: prepares 16-bit stems (from SCNet parts or spectral fallback),
// runs amenable's drifting beat/key/bass/phrase listener, and extracts per-bar vocal onsets, harmonic degrees,
// stem gains, and structural landmarks so both the 5 genre composers and living Muzyka players can hear the song.

import { clamp } from "../players/dsp.js";
import { RATE } from "./file.js";
import { SCALES, cleaned, listen } from "./listen.js";
import { phrasesOf } from "./phrases.js";
import { guessed } from "./split.js";
import { PARTS, taped } from "./tape.js";

/** Maximum seconds analyzed (8 min) and minimum seconds (short jingles loop cleanly). */
const LONGEST = 480, SHORTEST = 12;
const TONICS = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"];
const AIM = 0.13, LOUD_Q = 0.85, LIFT = 2.4;

const mean = (x) => (x.length ? x.reduce((a, b) => a + b, 0) / x.length : 0);
const under = (a, q) => {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  return s[Math.min(s.length - 1, Math.floor(q * (s.length - 1)))];
};
const normal = (a) => {
  const m = mean(a), v = Math.sqrt(mean(a.map((x) => (x - m) ** 2))) || 1;
  return a.map((x) => (x - m) / v);
};

/** Clamp or loop a mono channel without mutating the caller's Float32Array. */
function fitChannel(x) {
  const most = LONGEST * RATE, least = SHORTEST * RATE;
  if (!x || !x.length) return new Float32Array(least);
  if (x.length > most) return x.slice(0, most);
  if (x.length >= least) return x.slice();
  const n = Math.ceil(least / x.length), out = new Float32Array(x.length * n);
  for (let i = 0; i < n; i++) out.set(x, i * x.length);
  return out;
}

/** Exhaust a generator synchronously, forwarding progress to `tell`. */
function exhaust(gen, tell = () => {}) {
  for (;;) {
    const step = gen.next();
    if (step.done) return step.value;
    if (typeof step.value === "number") tell(step.value);
  }
}

/** Measure normalized gain for each stem part across bars. */
function partGains(tape, beats, first, meter, bars) {
  const out = {};
  for (const [name, sides] of Object.entries(PARTS)) {
    const rms = Array.from({ length: bars }, (_, b) => {
      const from = Math.round(beats[first + b * meter] ?? 0);
      const to = Math.min(tape.a[0].length, Math.round(beats[first + (b + 1) * meter] ?? tape.a[0].length));
      let s = 0, n = 0;
      for (let i = from; i < to; i += 6) {
        for (const side of [0, 1]) {
          let x = 0;
          for (const [which, much] of sides) x += much * tape[which][side][i];
          s += x * x; n++;
        }
      }
      return Math.sqrt(s / Math.max(1, n)) * tape.grain;
    });
    const ref = under(rms, LOUD_Q);
    out[name] = Math.min(name === "all" ? 32 : LIFT * (out.all ?? 12), AIM / Math.max(1e-5, ref));
  }
  return out;
}

/** Measure per-eighth vocal onset strengths and drum hit strengths on the beat grid. */
function gridActivity(tape, beats, first, meter, bars) {
  const totalEighths = Math.max(2, (beats.length - 1) * 2);
  const words = new Float32Array(totalEighths);
  const hits = new Float32Array(totalEighths);
  const voiceRms = new Float32Array(totalEighths);
  const allRms = new Float32Array(totalEighths);
  const len = tape.a[0].length, g = tape.grain;

  for (let h = 0; h < totalEighths; h++) {
    const b = h >> 1, half = h & 1;
    const b0 = beats[b] ?? 0, b1 = beats[b + 1] ?? b0 + RATE / 2;
    const f0 = clamp(Math.round(b0 + half * 0.5 * (b1 - b0)), 0, len - 1);
    const f1 = clamp(Math.round(b0 + (half + 1) * 0.5 * (b1 - b0)), f0 + 1, len);
    let vs = 0, ds = 0, as = 0, n = 0;
    for (let i = f0; i < f1; i += 4) {
      const vl = tape.v[0][i] * g, vr = tape.v[1][i] * g;
      const dl = tape.d[0][i] * g, dr = tape.d[1][i] * g;
      const al = tape.a[0][i] * g, ar = tape.a[1][i] * g;
      vs += vl * vl + vr * vr;
      ds += dl * dl + dr * dr;
      as += al * al + ar * ar;
      n += 2;
    }
    voiceRms[h] = Math.sqrt(vs / Math.max(1, n));
    allRms[h] = Math.sqrt(as / Math.max(1, n));
    hits[h] = Math.sqrt(ds / Math.max(1, n));
  }

  // Normalize hits and compute vocal onsets (positive rise + sustained voice presence)
  const hitMax = Math.max(1e-4, under(Array.from(hits), 0.95));
  const vMax = Math.max(1e-4, under(Array.from(voiceRms), 0.95));
  const aMax = Math.max(1e-4, under(Array.from(allRms), 0.9));
  for (let h = 0; h < totalEighths; h++) {
    hits[h] = clamp(hits[h] / hitMax, 0, 1);
    const cur = voiceRms[h] / vMax, prev = h ? voiceRms[h - 1] / vMax : 0;
    const rise = Math.max(0, cur - 0.65 * prev);
    words[h] = clamp(0.65 * rise + 0.35 * cur, 0, 1);
  }
  const voiceShare = under(Array.from(voiceRms), 0.85) / Math.max(1e-5, aMax);
  return { words, hits, voiceRms, allRms, voiceShare };
}

/** Map a pitch class (0..11) to its nearest 1-indexed scale degree (1..7) in `key`. */
function toDegree(pc, key) {
  const scale = SCALES[key.mode] ?? SCALES.minor;
  const rel = ((pc - key.tonic) % 12 + 12) % 12;
  let best = 0, dist = 99;
  for (let i = 0; i < scale.length; i++) {
    const d = Math.min(Math.abs(scale[i] - rel), 12 - Math.abs(scale[i] - rel));
    if (d < dist) { dist = d; best = i; }
  }
  return best + 1;
}

/**
 * Analyze a dropped song (`{ l, r }`, 48 kHz) with optional separated `parts` (`{ voice, drums }`).
 * Never mutates inputs. Returns `{ tape, reel, heard, songInfo }`.
 */
export function prepare(songInput, parts = null, tell = () => {}) {
  const l = fitChannel(songInput.l), r = songInput.r ? fitChannel(songInput.r) : l.slice();
  const clean = exhaust(cleaned({ l, r }), (p) => tell(0.05 * p));
  const song = { l: clean.l, r: clean.r };

  let stems;
  if (parts?.voice?.l && parts?.drums?.l) {
    // Apply the exact same cleaning gain (`clean.gain`) to provided parts so stems stay phase/level aligned!
    const g = clean.gain ?? 1;
    const scaleCh = (ch) => { const c = fitChannel(ch); for (let i = 0; i < c.length; i++) c[i] *= g; return c; };
    stems = {
      voice: { l: scaleCh(parts.voice.l), r: scaleCh(parts.voice.r ?? parts.voice.l) },
      drums: { l: scaleCh(parts.drums.l), r: scaleCh(parts.drums.r ?? parts.drums.l) },
      clean: true,
    };
  } else {
    stems = { ...guessed(song, (p) => tell(0.05 + 0.25 * p)), clean: false };
  }

  const tape = taped(song, stems);
  const raw = exhaust(listen(song), (p) => tell(0.3 + 0.55 * p));
  const meter = raw.meter || 4;
  const bars = Math.max(2, Math.floor((raw.beats.length - 1 - raw.first) / meter));
  const gains = partGains(tape, raw.beats, raw.first, meter, bars);
  const { words, hits, voiceRms, allRms, voiceShare } = gridActivity(tape, raw.beats, raw.first, meter, bars);

  // Per-bar musical summary: root pitch class, scale degree, vocal presence, loudness, busyness
  const each = [];
  const chords = [];
  const bass = [];
  const sungBars = [];
  const vRef = Math.max(1e-5, under(Array.from(voiceRms), 0.9));
  const aRef = Math.max(1e-5, under(Array.from(allRms), 0.9));

  for (let b = 0; b < bars; b++) {
    const b0 = raw.first + b * meter;
    const bassSum = new Float32Array(12), chrSum = new Float32Array(12);
    let busy = 0, loud = 0, vSum = 0, wMax = 0, n = 0;
    for (let j = 0; j < meter; j++) {
      const idx = clamp(b0 + j, 0, raw.bass.length - 1);
      for (let p = 0; p < 12; p++) {
        bassSum[p] += raw.bass[idx][p];
        chrSum[p] += raw.chroma[idx][p];
      }
      for (let h = 0; h < 2; h++) {
        const hi = clamp((b0 + j) * 2 + h, 0, words.length - 1);
        vSum += voiceRms[hi];
        wMax = Math.max(wMax, words[hi]);
        busy += hits[hi];
        loud += allRms[hi];
        n++;
      }
    }
    let root = raw.key.tonic, bestB = -1;
    for (let p = 0; p < 12; p++) {
      const sc = 0.7 * bassSum[p] + 0.3 * chrSum[p];
      if (sc > bestB) { bestB = sc; root = p; }
    }
    const deg = toDegree(root, raw.key);
    const sung = clamp((vSum / Math.max(1, n)) / vRef, 0, 1);
    const barLoud = 20 * Math.log10(Math.max(1e-5, (loud / Math.max(1, n)) / aRef));
    each.push({ bar: b + 1, root, deg, sung, words: wMax, busy: busy / Math.max(1, n), loud: barLoud });
    chords.push(deg);
    bass.push(deg);
    sungBars.push(sung);
  }

  // Structural landmarks using amenable's phrasesOf + vocal/energy ranking
  const span = bars >= 24 ? 8 : bars >= 8 ? 4 : Math.max(1, bars >> 1);
  const found = bars >= 8 ? phrasesOf(raw, span) : null;
  const sings = (stems.clean ? voiceShare > 0.16 : voiceShare > 0.28) && sungBars.filter((x) => x > 0.28).length >= Math.min(4, Math.ceil(bars / 5));

  // Rank windows for hook, verse, other, quiet, start, end
  const winCount = Math.max(1, bars - span + 1);
  const wLoud = [], wSung = [], wRep = [], wStart = [];
  for (let b = 0; b < winCount; b++) {
    const sl = each.slice(b, b + span);
    wLoud.push(mean(sl.map((x) => x.loud)));
    wSung.push(mean(sl.map((x) => x.sung)));
    const phIdx = found?.all?.findIndex((p) => Math.abs(p.from / meter - b) < 2) ?? -1;
    const rep = phIdx >= 0 && found.kin?.[phIdx] ? found.kin[phIdx].filter((x) => x > 0.65).length : 0;
    wRep.push(rep);
    wStart.push(b % 4 === 0 ? 0.35 : b % 2 === 0 ? 0.1 : 0);
  }
  const nLoud = normal(wLoud), nSung = normal(wSung), nRep = normal(wRep);
  const pickWin = (fn, ok = () => true) => {
    let best = -1, bestV = -Infinity;
    for (let b = 0; b < winCount; b++) {
      if (!ok(b)) continue;
      const v = fn(b);
      if (v > bestV) { bestV = v; best = b; }
    }
    return best < 0 ? 0 : best;
  };

  const hookB = pickWin((b) => 0.9 * nLoud[b] + (sings ? 0.9 * nSung[b] : 0) + 0.8 * nRep[b] + wStart[b] - (b < 2 ? 0.25 : 0));
  const apart = (b) => Math.abs(b - hookB) >= span;
  const verseB = pickWin((b) => (sings ? 0.9 * nSung[b] : 0.4 * nLoud[b]) - 0.25 * Math.abs(nLoud[b]) + wStart[b], (b) => apart(b) && wLoud[b] > -18);
  const otherB = pickWin((b) => 0.5 * nLoud[b] - (sings ? 0.4 * nSung[b] : 0) + wStart[b], (b) => apart(b) && Math.abs(b - verseB) >= Math.min(4, span));
  const quietSpan = Math.min(4, bars);
  let quietB = 0, qBest = Infinity;
  for (let b = 0; b + quietSpan <= bars; b++) {
    const lAvg = mean(each.slice(b, b + quietSpan).map((x) => x.loud));
    const pen = (lAvg < -22 ? 25 : 0) + (Math.abs(b - hookB) < 4 ? 5 : 0) + (b % 4 ? 1.5 : 0);
    if (lAvg + pen < qBest) { qBest = lAvg + pen; quietB = b; }
  }
  const active = each.findIndex((x) => x.loud > -24);
  const startB = Math.max(0, active < 0 ? 0 : active);
  const endB = Math.max(startB, bars - Math.min(4, bars));

  const places = {
    hook: { bar: hookB + 1, bars: span },
    verse: { bar: (apart(verseB) ? verseB : Math.max(0, hookB - span)) + 1, bars: span },
    other: { bar: (apart(otherB) ? otherB : Math.min(bars - span, hookB + span)) + 1, bars: span },
    quiet: { bar: quietB + 1, bars: quietSpan },
    start: { bar: startB + 1, bars: Math.min(8, bars - startB) },
    end: { bar: endB + 1, bars: Math.min(4, bars - endB) },
  };

  const keyName = `${TONICS[raw.key.tonic]} ${raw.key.mode}`;
  const seconds = song.l.length / RATE;
  const heard = {
    ...raw,
    meter,
    bars,
    seconds,
    sings,
    clean: stems.clean,
    key: { ...raw.key, name: keyName },
    gains,
    words,
    hits,
    each,
    chords,
    bass,
    places,
    found,
  };

  const reel = {
    ...tape,
    beats: Float64Array.from(raw.beats),
    first: raw.first,
    tuning: raw.tuning ?? 0,
    gains,
    hits,
  };

  const songInfo = {
    bpm: Math.round(raw.bpm * 10) / 10,
    key: keyName,
    tonic: raw.key.tonic,
    mode: raw.key.mode,
    meter,
    bars,
    first: raw.first,
    sings,
    clean: stems.clean,
    each: 1,
    hook: places.hook.bar,
    verse: places.verse.bar,
    other: places.other.bar,
    quiet: places.quiet.bar,
    chords,
    bass,
    sung: sungBars.map((x) => Math.round(x * 100) / 100),
    words: Array.from(words, (x) => Math.round(x * 100) / 100),
    hits: Array.from(hits, (x) => Math.round(x * 100) / 100),
  };

  tell(1);
  return { tape, reel, heard, songInfo };
}
