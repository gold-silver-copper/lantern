// Shared producer helpers for all five remix grammars: rational cross-metre tempo/pitch fitting
// (keeping the singer within ~7% of her natural speed), harmonic progressions extracted from the
// dropped song, clean voice/bed tape blocks with true silent pre-drop holes, and unified desk levels.

import { clamp } from "../players/dsp.js";

export const TONICS = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"];
export const GENRES = ["trap", "witch-house", "dubstep", "black-metal", "breakcore"];
const mod = (x, n) => ((x % n) + n) % n;

const CROSS_METRES = [
  [1, "1:1", 0],
  [2, "2:1", 0],
  [0.5, "1:2", 0.15],
  [3 / 2, "3:2", 0.42],
  [4 / 3, "4:3", 0.45],
  [3 / 4, "3:4", 0.45],
  [2 / 3, "2:3", 0.48],
  [5 / 4, "5:4", 0.95],
  [4 / 5, "4:5", 0.95],
  [5 / 6, "5:6", 1.05],
  [6 / 5, "6:5", 1.05],
  [3 / 8, "3:8", 0.85],
  [1 / 3, "1:3", 0.9],
];

/**
 * Fit the dropped song's `srcBpm` into a genre's tempo window `[low, high]` around `target`.
 * Prefers 1:1 / 2:1 / 1:2 when within ~6% of her natural speed, and steps to clean rational
 * cross-metres (3:2, 4:3, 3:4, 2:3, ...) so her voice never sounds hurried (> 7.5% off).
 */
export function fitTempo(heard, rand, { low, high, target, firm = 40, pitch = 0, factors = null }) {
  const src = clamp(heard.bpm || 120, 50, 240);
  const pool = factors
    ? CROSS_METRES.filter(([e]) => factors.some((f) => Math.abs(f - e) < 1e-6))
    : CROSS_METRES;
  let best = null;
  for (const [each, eachName, pen] of pool) {
    const raw = src * each;
    const clamped = clamp(Math.round(raw), low, high);
    const ratio = clamped / raw;
    const off = Math.abs(ratio - 1);
    const stretchPen = off > 0.075 ? 10 + off * 40 : off * 10;
    const dist = (Math.abs(clamped - target) / Math.max(12, firm)) * 0.55;
    const score = stretchPen + pen + dist;
    if (!best || score < best.score) best = { bpm: clamped, each, eachName, raw, score };
  }
  const jitter = rand.int(-2, 2);
  const cand = clamp(best.bpm + jitter, low, high);
  const bpm = Math.abs(cand / best.raw - 1) <= 0.07 ? cand : best.bpm;
  const herSpeed = bpm / best.raw;
  const natural = Math.round(12 * Math.log2(herSpeed));
  const up = Math.round(clamp(pitch ? pitch : heard.sings ? clamp(Math.round(natural * 0.5), -2, 2) : clamp(natural, -3, 3), -3, 3));
  const tonic = mod((heard.key?.tonic ?? 9) + up, 12);
  const mode = heard.key?.mode ?? "minor";
  return { bpm, each: best.each, eachName: best.eachName, herSpeed, up, tonic, mode, key: `${TONICS[tonic]} ${mode}` };
}

/** Extract a 4-bar scale-degree chord/bass progression from `heard` starting at 1-based `songBar`. */
export function wayAt(heard, songBar = 1, bars = 4, each = 1) {
  const chords = heard.chords?.length ? heard.chords : [1, 6, 4, 5];
  const out = [];
  for (let i = 0; i < bars; i++) {
    const idx = clamp(Math.floor(songBar - 1 + i / each), 0, chords.length - 1);
    out.push(clamp(chords[idx] || 1, 1, 7));
  }
  if (new Set(out).size === 1 && out.length >= 4) out[2] = out[0] === 1 ? 6 : 1;
  return out;
}

/** Safe song bar (1-based) so `bars` remix bars fit cleanly inside the song. */
export function safeBar(heard, bar, remixBars, each) {
  const need = Math.max(1, Math.ceil(remixBars / each));
  return clamp(Math.round(bar), 1, Math.max(1, heard.bars - need + 1));
}

/** How many remix bars to target so the song lasts 70–160 s (or 60–110 s for short jingles). */
export function targetBars(heard, bpm, meter, rand) {
  const barSec = (meter * 60) / bpm;
  const wantSec = heard.seconds < 65
    ? clamp(Math.max(66, heard.seconds * 1.45), 66, 108)
    : clamp((0.58 * heard.seconds + 42) * rand.between(0.92, 1.08), 88, 168);
  return Math.max(24, Math.round(wantSec / barSec / 4) * 4);
}

/** Unified desk house levels for remixes across all 5 genres, leaving headroom for true drop contrast. */
export const HOUSE = {
  "reel voice": { level: -1.8, room: -14, echo: -20, duck: 0.12, cut: 140 },
  "reel bed": { level: -7.5, room: -16, echo: -22, duck: 0.52, cut: 130 },
  "reel groove": { level: -4.2, room: -16, echo: -22, duck: 0.4, cut: 110 },
  "reel band": { level: -6, room: -16, echo: -22, duck: 0.45, cut: 130 },
  "reel all": { level: -4.5, room: -16, echo: -22, duck: 0.35, cut: 100 },
  "reel drums": { level: -6.5, room: -60, duck: 0.25, cut: 80 },
  drums: { level: -2.2, press: 0.35, room: -60 },
  "drums gabber": { level: -7.0, press: 0, room: -60 },
  "drums heavy": { level: -2.6, press: 0.35, room: -60 },
  "drums studio": { level: -2.4, press: 0.3, room: -60 },
  "drums tight": { level: -3.5, press: 0.25, room: -60 },
  "drums wood": { level: -2.8, press: 0.3, room: -60 },
  "drums press": { level: -2.6, press: 0.35, room: -60 },
  "drums steel": { level: -3.0, press: 0.3, room: -60 },
  "drums machine": { level: -3.2, press: 0.28, room: -60 },
  "drums room": { level: -2.8, press: 0.3, room: -60 },
  "drums hall": { level: -3.0, press: 0.3, room: -60 },
  "drums blast": { level: -3.2, press: 0.35, room: -60 },
  "drums metal": { level: -3.2, press: 0.35, room: -60 },
  "drums dub": { level: -3.0, press: 0.3, room: -60 },
  "drums cellar": { level: -3.0, press: 0.3, room: -60 },
  "drums dusty": { level: -3.2, press: 0.3, room: -60 },
  "drums wide": { level: -3.0, press: 0.3, room: -60 },
  "drums tight-heavy": { level: -2.8, press: 0.35, room: -60 },
  sub808: { level: -3.0, room: -60, duck: 0.12 },
  reese: { level: -4.2, room: -22, duck: 0.22 },
  wobble: { level: -3.2, room: -24, duck: 0.2 },
  "guitar black": { level: -4.8, room: -16, duck: 0.3, cut: 120 },
  "guitar metal": { level: -4.8, room: -18, duck: 0.3, cut: 120 },
  "guitar grunge": { level: -4.8, room: -18, duck: 0.3, cut: 120 },
  bass: { level: -4.5, room: -60, duck: 0.2 },
  haze: { level: -7.5, room: -12, duck: 0.45 },
  choir: { level: -7.5, room: -10, duck: 0.4 },
  organ: { level: -7.0, room: -12, duck: 0.4 },
  supersaw: { level: -6.5, room: -14, duck: 0.35 },
  witch: { level: -6.5, room: -12, echo: -16, duck: 0.35 },
  bell: { level: -7.0, room: -12, echo: -16, duck: 0.35 },
  piano: { level: -6.5, room: -14, duck: 0.35 },
  strings: { level: -7.5, room: -10, duck: 0.45 },
};

/**
 * Emit clean, readable song-tape code lines (`<= 54` chars per line).
 * Supports `voiceMode`/`bedMode` of `"run"`, `"hole"` (crisp half-beat pickup + dead silence),
 * `"chop"`, `"back"`, `"half"`, `"knife"`, or `"off"`.
 */
export function stemLines({ sings, up, worn = 0, crush = 1, partAt, bars, bedMode = "run", voiceMode = "run", trick = null, meter = 4, bedFilter = null, voiceLevel = 0, bedLevel = 0, bedCut = null }) {
  const opts = (o) => {
    const kv = Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== 0 && v !== false).map(([k, v]) => `${k}: ${typeof v === "number" ? Math.round(v * 100) / 100 : v}`);
    return kv.length ? `, { ${kv.join(", ")} }` : "";
  };
  const rests = Array(2 * meter - 1).fill("null").join(", ");
  const out = [];
  if (sings) {
    const vPlay = voiceMode === "hole"
      ? `slice(bar(${partAt}), { loud: 0.42 }),\n    ${rests}`
      : voiceMode === "chop"
        ? `from(bar(${partAt}), [0, 1, slice(2, { times: 2 }),\n    3, 4, 5, slice(6, { times: 3 }), 7])`
        : voiceMode === "back"
          ? `slice(bar(${partAt}), { long: ${bars * 2 * meter}, back: true })`
          : `run(bar(${partAt}), ${bars})`;
    out.push(`const mouth = tape("voice"${opts({ up })})\n  .play(${vPlay})${voiceLevel ? `\n  .level(${voiceLevel})` : ""}`);
    if (voiceMode === "off") out.push("mouth.stop()");
  }
  const bPart = sings ? "bed" : "groove";
  const bPlay = bedMode === "hole"
    ? `slice(bar(${partAt}), { loud: 0.36 }),\n    ${rests}`
    : bedMode === "knife" && trick
      ? `knife("${trick}", bar(${partAt}), { meter: ${meter} })`
      : bedMode === "half"
        ? `slice(bar(${partAt}), { long: ${bars * 2 * meter}, slow: 2 })`
        : bedCut ?? `run(bar(${partAt}), ${bars})`;
  const bTail = [bedFilter && `  .filter(${bedFilter})`, bedLevel && `  .level(${bedLevel})`].filter(Boolean).join("\n");
  const bHead = `const bed = tape("${bPart}"${opts({ up, worn, crush: crush > 1 ? crush : 0 })})`;
  out.push(`${bHead.length > 54 ? bHead.replace(", { ", ",\n  { ") : bHead}\n  .play(${bPlay})${bTail ? "\n" + bTail : ""}`);
  if (bedMode === "off") out.push("bed.stop()");
  return out.join("\n");
}
