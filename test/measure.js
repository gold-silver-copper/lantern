// Side-by-side measurement & MP3 export for CI:
// Prints one row per remix (song, genre, producer, tempo in->out + herSpeed, exact section LUFS,
// peak, max sample jump + location vs raw input jump, whole-voice/groove seconds, hook drop, render time)
// — including amenable's breakcore right beside ours — and writes MP3s into out/remixes/.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { remix } from "../remix.js";
import { cleaned, listen } from "../remix/listen.js";
import { GENRES } from "../remix/produce.js";
import { encodeWav } from "../remix/wav.js";
import { render as amenableRender } from "./ref/render.js";
import { write as amenableWrite } from "./ref/write.js";

const RATE = 48000;
const OUT = path.resolve("out/remixes");
fs.mkdirSync(OUT, { recursive: true });

function exhaust(gen) { for (;;) { const s = gen.next(); if (s.done) return s.value; } }

/** Synthesize a musical test track with clear beat, chord progression, and optional vocal melody. */
function makeTrack({ seconds = 36, bpm = 126, meter = 4, vocal = true, roots = [57, 53, 50, 52] } = {}) {
  const n = Math.round(seconds * RATE);
  const voiceL = new Float32Array(n), voiceR = new Float32Array(n);
  const drumsL = new Float32Array(n), drumsR = new Float32Array(n);
  const bedL = new Float32Array(n), bedR = new Float32Array(n);
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  let phaseB = 0, phaseV = 0, beat = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    beat += bpm / (60 * RATE);
    const bar = Math.floor(beat / meter), inBar = beat - bar * meter, frac = beat - Math.floor(beat);
    const isKick = Math.floor(inBar) === 0 || (meter === 4 && Math.floor(inBar) === 2);
    const isSnare = (meter === 4 && (Math.floor(inBar) === 1 || Math.floor(inBar) === 3)) || (meter === 3 && Math.floor(inBar) === 2);
    let d = 0;
    if (isKick && frac < 0.25) d += 0.55 * Math.exp(-frac * 22) * Math.sin(2 * Math.PI * (55 + 90 * Math.exp(-frac * 35)) * frac * (60 / bpm));
    if (isSnare && frac < 0.2) d += 0.35 * Math.exp(-frac * 28) * Math.sin(2 * Math.PI * 210 * t + 7 * Math.sin(1317 * t));
    drumsL[i] = drumsR[i] = d;

    const r = roots[bar % roots.length];
    phaseB += (2 * Math.PI * hz(r - 12)) / RATE;
    const b = 0.22 * Math.sin(phaseB) + 0.1 * Math.sin(2 * phaseB) + 0.08 * Math.sin(3 * phaseB);
    const loud = bar % 8 >= 4 ? 1.0 : 0.48;
    bedL[i] = b * loud; bedR[i] = b * loud * 0.96;

    if (vocal && (bar % 8 >= 2)) {
      const deg = [69, 72, 76, 74, 72, 71][Math.floor(beat) % 6];
      phaseV += (2 * Math.PI * hz(deg)) / RATE;
      const env = frac < 0.72 ? Math.sin(Math.min(1, frac / 0.08) * Math.PI / 2) * Math.sin(Math.min(1, (0.72 - frac) / 0.06) * Math.PI / 2) * Math.exp(-frac * 1.4) : 0;
      const v = 0.32 * env * (Math.sin(phaseV) + 0.45 * Math.sin(2 * phaseV) + 0.25 * Math.sin(3 * phaseV));
      voiceL[i] = voiceR[i] = v;
    }
  }
  const l = new Float32Array(n), r = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    l[i] = Math.tanh(bedL[i] + drumsL[i] + voiceL[i]);
    r[i] = Math.tanh(bedR[i] + drumsR[i] + voiceR[i]);
  }
  return { song: { l, r }, parts: { voice: { l: voiceL, r: voiceR }, drums: { l: drumsL, r: drumsR } } };
}

/** Approximate K-weighted LUFS (dB) on a slice [a, b). */
function lufs(l, r, a = 0, b = l.length) {
  const from = Math.max(0, Math.floor(a)), to = Math.min(l.length, Math.floor(b));
  if (to <= from) return -60;
  let sum = 0;
  for (let i = from; i < to; i += 2) sum += l[i] * l[i] + r[i] * r[i];
  const rms = sum / Math.max(1, to - from);
  return 10 * Math.log10(Math.max(1e-9, rms)) - 0.691;
}

function measureAudio(l, r) {
  let peak = 0, maxJump = 0, jumpAt = 0;
  for (let i = 0; i < l.length; i++) {
    const m = Math.max(Math.abs(l[i]), Math.abs(r[i]));
    if (m > peak) peak = m;
    if (i) {
      const j = Math.max(Math.abs(l[i] - l[i - 1]), Math.abs(r[i] - r[i - 1]));
      if (j > maxJump) { maxJump = j; jumpAt = i; }
    }
  }
  return { peakDb: 20 * Math.log10(Math.max(1e-9, peak)), maxJump, jumpAt };
}

/** Exact per-commit frame bounds from each commit's own `bpm` and `meter` (no reverb-tail drift!). */
function commitBounds(program) {
  let f = 0;
  return program.map((c) => {
    const bpm = Number(/const bpm = ([\d.]+)/.exec(c.text)?.[1] ?? 120);
    const meter = Number(/const meter = (\d+)/.exec(c.text)?.[1] ?? 4);
    const n = Math.round(c.bars * meter * (60 / bpm) * RATE);
    const span = { c, from: f, to: f + n, n };
    f += n;
    return span;
  });
}

function saveAudio(name, l, r) {
  const wavPath = path.join(OUT, `${name}.wav`);
  const mp3Path = path.join(OUT, `${name}.mp3`);
  fs.writeFileSync(wavPath, Buffer.from(encodeWav(l, r, RATE)));
  try {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wavPath, "-b:a", "192k", mp3Path]);
    fs.unlinkSync(wavPath);
    return `${name}.mp3`;
  } catch {
    return `${name}.wav`;
  }
}

const TRACKS = [
  ["pop-126", { seconds: 36, bpm: 126, meter: 4, vocal: true, roots: [57, 53, 50, 52] }],
  ["waltz-112", { seconds: 34, bpm: 112, meter: 3, vocal: true, roots: [55, 51, 48, 50] }],
  ["fast-168", { seconds: 32, bpm: 168, meter: 4, vocal: false, roots: [52, 55, 50, 57] }],
];

console.log("song       | genre          | producer            | tempo & her speed      | sections LUFS (intro/verse/hole/drop1/break/drop2) | peak    | jump @sec(where)      | whole   | hookAt | render");
console.log("-".repeat(190));

for (const [songName, opts] of TRACKS) {
  const { song, parts } = makeTrack(opts);
  const raw = measureAudio(song.l, song.r);
  console.log(`# raw ${songName} (${opts.vocal ? "vocal" : "instrumental"}, ${opts.bpm} bpm ${opts.meter}/4): peak=${raw.peakDb.toFixed(1)}dB  rawJump=${raw.maxJump.toFixed(3)} @${(raw.jumpAt / RATE).toFixed(1)}s`);

  // 1. Amenable breakcore reference on the exact same song
  try {
    const t0 = performance.now();
    const clean = exhaust(cleaned(song));
    const heard = exhaust(listen(clean));
    const score = amenableWrite(heard, 1);
    const { l, r } = exhaust(amenableRender(score, heard, clean));
    const dt = (performance.now() - t0) / 1000;
    const { peakDb, maxJump, jumpAt } = measureAudio(l, r);
    const secLufs = score.scenes.slice(0, 6).map((s) => lufs(l, r, s.f, s.f + s.n).toFixed(1)).join("/");
    const hookScene = score.scenes.find((s) => s.name === "hook");
    const hookAt = hookScene ? `${(hookScene.f / RATE).toFixed(0)}s` : "-";
    const jumpSec = score.scenes.find((s) => jumpAt >= s.f && jumpAt < s.f + s.n)?.name ?? "tail";
    // Measure amenable-ref real speed from score.twice when present, else omit guessed ratio
    const twiceRef = score.twice;
    const refSpeed = twiceRef ? score.tempo / (heard.bpm * twiceRef) : null;
    const wholeS = score.scenes.filter((s) => !s.chop && s.name !== "hole" && s.name !== "drop").reduce((a, s) => a + s.n / RATE, 0);
    const saved = saveAudio(`${songName}-amenable-ref`, l, r);
    const tempoStr = refSpeed ? `${opts.bpm}->${Math.round(score.tempo)} ${twiceRef}:1 ${refSpeed.toFixed(2)}x` : `${opts.bpm}->${Math.round(score.tempo)}`;
    const jumpStr = `${maxJump.toFixed(2)} @${(jumpAt / RATE).toFixed(1)}s(${jumpSec.slice(0, 6)})`;
    console.log(`${songName.padEnd(10)} | amenable-ref   | ${(score.called || "everybody").padEnd(19)} | ${tempoStr.padEnd(22)} | ${secLufs.padEnd(50)} | ${peakDb.toFixed(1).padStart(5)}dB | ${jumpStr.padEnd(21)} | ${(wholeS.toFixed(0) + (opts.vocal ? "s(v)" : "s(i)")).padStart(7)} | ${hookAt.padStart(6)} | ${dt.toFixed(2)}s [${saved}]`);
  } catch (e) {
    console.log(`${songName.padEnd(10)} | amenable-ref   | error: ${e.message}`);
  }

  // 2. Producer across all 5 genres (plus seed 2 of breakcore on pop-126)
  const runs = songName === "pop-126"
    ? [...GENRES.map((g) => [g, 1]), ["breakcore", 2]]
    : [["breakcore", 1], ["trap", 1], ["dubstep", 1]];

  for (const [genre, seed] of runs) {
    const t0 = performance.now();
    const out = await remix(song, { parts, genre, seed });
    const dt = (performance.now() - t0) / 1000;
    const { peakDb, maxJump, jumpAt } = measureAudio(out.l, out.r);
    const tempoMatch = /· (\d+) bpm \(([^)]+)\)/.exec(out.notes);
    const bpmOut = tempoMatch ? tempoMatch[1] : "?";
    const speedMeta = tempoMatch ? tempoMatch[2] : "";
    const producer = /\/ ([^·]+) ·/.exec(out.notes)?.[1]?.trim() ?? genre;

    const bounds = commitBounds(out.program);
    const find = (pred) => bounds.find(({ c }) => pred(c));
    const intro = bounds[0];
    const verse = bounds[1];
    const hole = find((c) => c.bars === 1) ?? bounds[2];
    const drops = bounds.filter(({ c }) => c.drop);
    const between = drops[0] ? bounds.filter(({ c }) => c.bar > drops[0].c.bar && (!drops[1] || c.bar < drops[1].c.bar) && c.bars >= 4) : [];
    const brk = between.find(({ c }) => /breath|half|bridge|shrine|breakdown|acoustic/i.test(c.why)) ?? between.at(-1) ?? bounds[Math.floor(bounds.length / 2)];
    const secStr = [intro, verse, hole, drops[0], brk, drops[1]]
      .map((b) => (b ? lufs(out.l, out.r, b.from, b.to).toFixed(1) : "-"))
      .join("/");

    // Where the largest jump occurred
    const jSpan = bounds.find((b) => jumpAt >= b.from && jumpAt < b.to);
    const jWhere = jSpan ? (jSpan.c.drop ? "drop" : jSpan.c.bars === 1 ? "hole" : jSpan.c.why.split(/[: ]/)[0].slice(0, 6)) : "tail";

    // Whole voice (or uncut groove on instrumental) seconds using exact frame durations
    const wholeS = opts.vocal
      ? bounds.filter(({ c }) => /tape\("voice"/.test(c.text) && /\.play\(run\(/.test(c.text) && !/mouth\.stop\(\)/.test(c.text)).reduce((s, b) => s + b.n / RATE, 0)
      : bounds.filter(({ c }) => /tape\("groove"/.test(c.text) && /\.play\(run\(/.test(c.text) && !/bed\.stop\(\)/.test(c.text)).reduce((s, b) => s + b.n / RATE, 0);

    const hookAt = drops[0] ? `${(drops[0].from / RATE).toFixed(0)}s` : "-";
    const saved = saveAudio(`${songName}-${genre}-s${seed}`, out.l, out.r);
    const tempoStr = `${opts.bpm}->${bpmOut} ${speedMeta}`;
    const jumpStr = `${maxJump.toFixed(2)} @${(jumpAt / RATE).toFixed(1)}s(${jWhere})`;
    console.log(`${songName.padEnd(10)} | ${(genre + (seed > 1 ? "#" + seed : "")).padEnd(14)} | ${producer.padEnd(19)} | ${tempoStr.padEnd(22)} | ${secStr.padEnd(50)} | ${peakDb.toFixed(1).padStart(5)}dB | ${jumpStr.padEnd(21)} | ${(wholeS.toFixed(0) + (opts.vocal ? "s(v)" : "s(i)")).padStart(7)} | ${hookAt.padStart(6)} | ${dt.toFixed(2)}s [${saved}]`);
  }
}
