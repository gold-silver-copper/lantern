// Shared producer helpers for all five remix grammars: tempo/pitch fitting, harmonic progressions
// extracted from the dropped song, clean voice/bed tape blocks, and unified genre desk levels.

import { clamp } from "../players/dsp.js";

export const TONICS = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"];
export const GENRES = ["trap", "witch-house", "dubstep", "black-metal", "breakcore"];
const mod = (x, n) => ((x % n) + n) % n;

/**
 * Fit the dropped song's `srcBpm` into a genre's tempo window `[low, high]` around `target`.
 * Returns `{ bpm, each, up, key }` where `each` (0.5, 1, or 2) keeps OLA time-stretch clean
 * and `key` is transposed by `up` semitones so every synth, bass, and guitar stays in tune.
 */
export function fitTempo(heard, rand, { low, high, target, firm = 40, pitch = 0, factors = [1, 2, 0.5] }) {
  const src = clamp(heard.bpm || 120, 50, 240);
  let best = null;
  for (const each of factors) {
    const raw = src * each;
    const clamped = clamp(Math.round(raw), low, high);
    const stretch = Math.abs(12 * Math.log2(clamped / raw));
    const dist = Math.abs(clamped - target) / Math.max(10, firm);
    const score = stretch * 1.4 + dist + (each === 0.5 ? 0.6 : 0);
    if (!best || score < best.score) best = { bpm: clamped, each, raw, score };
  }
  const jitter = rand.int(-3, 3);
  const bpm = clamp(best.bpm + jitter, low, high);
  const natural = Math.round(12 * Math.log2(bpm / best.raw));
  const up = clamp(pitch ? pitch : heard.sings ? clamp(Math.round(natural * 0.5), -2, 2) : clamp(natural, -3, 3), -3, 3);
  const tonic = mod((heard.key?.tonic ?? 9) + up, 12);
  const mode = heard.key?.mode ?? "minor";
  return { bpm, each: best.each, up, tonic, mode, key: `${TONICS[tonic]} ${mode}` };
}

/** Extract a 4-bar scale-degree chord/bass progression from `heard` starting at 1-based `songBar`. */
export function wayAt(heard, songBar = 1, bars = 4, each = 1) {
  const chords = heard.chords?.length ? heard.chords : [1, 6, 4, 5];
  const out = [];
  for (let i = 0; i < bars; i++) {
    const idx = clamp(Math.floor(songBar - 1 + i / each), 0, chords.length - 1);
    out.push(clamp(chords[idx] || 1, 1, 7));
  }
  // Ensure harmonic movement if a flat section had all identical roots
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

/** Unified desk house levels for remixes across all 5 genres. */
export const HOUSE = {
  "reel voice": { level: -0.5, room: -14, echo: -20, duck: 0.12, cut: 140 },
  "reel bed": { level: -6.2, room: -16, echo: -22, duck: 0.48, cut: 130 },
  "reel groove": { level: -3.2, room: -16, echo: -22, duck: 0.36, cut: 110 },
  "reel band": { level: -5, room: -16, echo: -22, duck: 0.42, cut: 130 },
  "reel all": { level: -3.5, room: -16, echo: -22, duck: 0.32, cut: 100 },
  "reel drums": { level: -6, room: -60, duck: 0.25, cut: 80 },
  drums: { level: -2.5, press: 0.4, room: -60 },
  "drums gabber": { level: -7.5, press: 0, room: -60 },
  "drums heavy": { level: -2.8, press: 0.4, room: -60 },
  "drums studio": { level: -2.5, press: 0.35, room: -60 },
  "drums tight": { level: -3.8, press: 0.28, room: -60 },
  "drums wood": { level: -3, press: 0.35, room: -60 },
  "drums press": { level: -2.8, press: 0.4, room: -60 },
  "drums steel": { level: -3.2, press: 0.35, room: -60 },
  "drums machine": { level: -3.4, press: 0.3, room: -60 },
  "drums room": { level: -3, press: 0.35, room: -60 },
  "drums hall": { level: -3.2, press: 0.35, room: -60 },
  "drums blast": { level: -3.2, press: 0.4, room: -60 },
  "drums metal": { level: -3.2, press: 0.4, room: -60 },
  "drums dusty": { level: -3.5, press: 0.3, room: -18 },
  "drums cellar": { level: -3.5, press: 0.35, room: -14 },
  "drums tight-heavy": { level: -3, press: 0.38, room: -60 },
  "drums wide": { level: -3.5, press: 0.3, room: -60 },
  "drums march": { level: -3.2, press: 0.35, room: -22 },
  "drums hand": { level: -3.5, press: 0.3, room: -20 },
  "drums dub": { level: -3.2, press: 0.35, room: -16 },
  sub808: { level: -4.2, duck: 0.42 },
  reese: { level: -6.8, duck: 0.42 },
  wobble: { level: -5.5, duck: 0.45 },
  guitar: { level: -5.5, room: -11, duck: 0.3 },
  bass: { level: -5.5, duck: 0.35 },
  piano: { level: -5, room: -12, echo: -18, duck: 0.2 },
  bell: { level: -5.5, room: -11, echo: -15, duck: 0.15 },
  haze: { level: -9.5, room: -8, duck: 0.4 },
  supersaw: { level: -7.5, room: -9, duck: 0.42 },
  choir: { level: -8, room: -7, duck: 0.3 },
  witch: { level: -6, room: -8, echo: -12, duck: 0.2 },
  organ: { level: -9, room: -8, duck: 0.35 },
  flute: { level: -6, room: -9, echo: -14, duck: 0.15 },
  violin: { level: -5.5, room: -7, echo: -14, duck: 0.15 },
  scream: { level: -9, room: -11, echo: -14, duck: 0.2 },
  musicbox: { level: -6, room: -10, echo: -14 },
  harpsichord: { level: -5.5, room: -11, echo: -16, duck: 0.2 },
};

/**
 * Helper to build stem declarations for a commit:
 * - If the song has a singer: `mouth = tape("voice", ...)` + `bed = tape("bed", ...)`
 * - If instrumental: `bed = tape("groove", ...)` (no original drums, keeping melody/chords forward!)
 */
export function stemLines({ sings, up, worn = 0, crush = 1, partAt, bars, bedMode = "run", voiceMode = "run", trick = null, meter = 4, bedFilter = null, voiceLevel = 0, bedLevel = 0, bedCut = null }) {
  const opts = (o) => {
    const kv = Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== 0 && v !== false).map(([k, v]) => `${k}: ${typeof v === "number" ? Math.round(v * 100) / 100 : v}`);
    return kv.length ? `, { ${kv.join(", ")} }` : "";
  };
  const out = [];
  if (sings) {
    const vPlay = voiceMode === "chop"
      ? `from(bar(${partAt}), [0, 1, slice(2, { times: 2 }),\n    3, 4, 5, slice(6, { times: 3 }), 7])`
      : voiceMode === "back"
        ? `slice(bar(${partAt}), { long: ${bars * 2 * meter}, back: true })`
        : `run(bar(${partAt}), ${bars})`;
    out.push(`const mouth = tape("voice"${opts({ up })})\n  .play(${vPlay})${voiceLevel ? `\n  .level(${voiceLevel})` : ""}`);
    if (voiceMode === "off") out.push("mouth.stop()");
  }
  const bPart = sings ? "bed" : "groove";
  const bPlay = bedMode === "knife" && trick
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
