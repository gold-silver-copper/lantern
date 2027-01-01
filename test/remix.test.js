// Contract and audio quality tests for root `remix.js` across all 5 genres, multiple seeds,
// with and without separated parts, and edge cases (waltz, drifting tempo, short jingle, instrumental).
import { test } from "node:test";
import assert from "node:assert/strict";
import { remix } from "../remix.js";
import { Renderer } from "../engine/render.js";
import { view } from "../engine/view.js";
import { setSong } from "../ghost/kit.js";
import { told } from "../ghost/song.js";
import { perform, write } from "../music/song.js";
import { prepare } from "../remix/ear.js";
import { compose, GENRES, HOUSE } from "../remix/produce.js";
import { refused } from "./wake.js";

const RATE = 48000;

/** Synthesize a rhythmic musical test track with clear beat, chord roots, and vocal-like formant melody. */
function makeTrack({ seconds = 32, bpm = 126, meter = 4, vocal = true, drift = 0 } = {}) {
  const n = Math.round(seconds * RATE);
  const voiceL = new Float32Array(n), voiceR = new Float32Array(n);
  const drumsL = new Float32Array(n), drumsR = new Float32Array(n);
  const bedL = new Float32Array(n), bedR = new Float32Array(n);
  const roots = [57, 53, 50, 52]; // A minor: A, F, D, E
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);

  let phaseB = 0, phaseV = 0, beat = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const curBpm = bpm * (1 + drift * Math.sin((2 * Math.PI * t) / Math.max(8, seconds)));
    beat += curBpm / (60 * RATE);
    const bar = Math.floor(beat / meter);
    const inBar = beat - bar * meter;
    const frac = beat - Math.floor(beat);

    // Drums: kick on beat 0 & 2, snare on 1 & 3 (or 2 in waltz)
    const isKick = Math.floor(inBar) === 0 || (meter === 4 && Math.floor(inBar) === 2);
    const isSnare = (meter === 4 && (Math.floor(inBar) === 1 || Math.floor(inBar) === 3)) || (meter === 3 && Math.floor(inBar) === 2);
    let d = 0;
    if (isKick && frac < 0.25) d += 0.55 * Math.exp(-frac * 22) * Math.sin(2 * Math.PI * (55 + 90 * Math.exp(-frac * 35)) * frac * (60 / curBpm));
    if (isSnare && frac < 0.2) d += 0.35 * Math.exp(-frac * 28) * Math.sin(2 * Math.PI * 210 * t + 7 * Math.sin(1317 * t));
    drumsL[i] = drumsR[i] = d;

    // Harmonic bed (chords + bass)
    const r = roots[bar % roots.length];
    const f0 = hz(r - 12);
    phaseB += (2 * Math.PI * f0) / RATE;
    const b = 0.22 * Math.sin(phaseB) + 0.1 * Math.sin(2 * phaseB) + 0.08 * Math.sin(3 * phaseB);
    const loud = bar % 8 >= 4 ? 1.0 : 0.48;
    bedL[i] = b * loud;
    bedR[i] = b * loud * 0.96;

    // Vocal melody on bars 2..7 of every 8-bar cycle
    if (vocal && (bar % 8 >= 2)) {
      const deg = [69, 72, 76, 74, 72, 71][Math.floor(beat) % 6];
      const vf = hz(deg);
      phaseV += (2 * Math.PI * vf) / RATE;
      const env = frac < 0.72 ? Math.sin(Math.min(1, frac / 0.08) * Math.PI / 2) * Math.exp(-frac * 1.4) : 0;
      const v = 0.32 * env * (Math.sin(phaseV) + 0.45 * Math.sin(2 * phaseV) + 0.25 * Math.sin(3 * phaseV));
      voiceL[i] = voiceR[i] = v;
    }
  }
  const l = new Float32Array(n), r = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    l[i] = Math.tanh(bedL[i] + drumsL[i] + voiceL[i]);
    r[i] = Math.tanh(bedR[i] + drumsR[i] + voiceR[i]);
  }
  return {
    song: { l, r },
    parts: { voice: { l: voiceL, r: voiceR }, drums: { l: drumsL, r: drumsR } },
  };
}

function stats(l, r) {
  let peak = 0, bad = 0, sum = 0;
  const win = RATE * 2, wins = [];
  for (let i = 0; i < l.length; i++) {
    const a = l[i], b = r[i];
    if (!Number.isFinite(a) || !Number.isFinite(b)) bad++;
    const m = Math.max(Math.abs(a), Math.abs(b));
    if (m > peak) peak = m;
    sum += a * a + b * b;
  }
  for (let i = 0; i + win <= l.length; i += win) {
    let s = 0;
    for (let j = i; j < i + win; j += 4) s += l[j] * l[j] + r[j] * r[j];
    wins.push(10 * Math.log10(Math.max(1e-9, s / (win / 2))));
  }
  wins.sort((a, b) => a - b);
  const rmsDb = 10 * Math.log10(Math.max(1e-9, sum / (2 * l.length)));
  const contrast = wins.length >= 4 ? wins[Math.floor(wins.length * 0.9)] - wins[Math.floor(wins.length * 0.15)] : 0;
  return { secs: l.length / RATE, peak, peakDb: 20 * Math.log10(Math.max(1e-9, peak)), rmsDb, contrast, bad };
}

test("contract across all 5 genres: valid audio, < 0 dBFS, 60-240s, faster than realtime, inputs untouched, genres distinct", async () => {
  const { song, parts } = makeTrack({ seconds: 32, bpm: 126, meter: 4, vocal: true });
  const beforeL = song.l.slice(), beforeV = parts.voice.l.slice();
  const prints = new Map();

  for (const genre of GENRES) {
    const t0 = performance.now();
    const out = await remix(song, { parts, genre, seed: 1 });
    const dt = (performance.now() - t0) / 1000;
    const s = stats(out.l, out.r);
    console.log(`${genre.padEnd(12)} ${s.secs.toFixed(1)}s  peak=${s.peakDb.toFixed(2)}dB  rms=${s.rmsDb.toFixed(1)}dB  contrast=${s.contrast.toFixed(1)}dB  render=${dt.toFixed(2)}s (${(s.secs / Math.max(0.01, dt)).toFixed(1)}x)`);
    assert.equal(s.bad, 0, `${genre}: NaN/Inf samples`);
    assert.ok(s.peak < 1.0, `${genre}: peak ${s.peak} >= 1.0`);
    assert.ok(s.secs >= 60 && s.secs <= 240, `${genre}: duration ${s.secs}s outside 60..240`);
    assert.ok(s.rmsDb > -24 && s.rmsDb < -5, `${genre}: rms ${s.rmsDb} dB out of range`);
    assert.ok(s.contrast >= 3.0, `${genre}: low dynamic contrast ${s.contrast.toFixed(1)} dB`);
    assert.ok(dt < s.secs, `${genre}: slower than realtime (${dt.toFixed(2)}s > ${s.secs.toFixed(1)}s)`);
    assert.ok(typeof out.notes === "string" && out.notes.length > 20, `${genre}: missing notes`);
    assert.ok(Array.isArray(out.program) && out.program.length >= 8, `${genre}: missing program commits`);
    // Fingerprint first 4s of loud drop to confirm genres differ
    const mid = Math.floor(out.l.length * 0.4);
    prints.set(genre, out.l.subarray(mid, mid + 24000));
  }

  // Inputs must be untouched
  assert.deepEqual(song.l, beforeL, "song.l was mutated");
  assert.deepEqual(parts.voice.l, beforeV, "parts.voice.l was mutated");

  // Every pair of genres must be clearly different
  for (let i = 0; i < GENRES.length; i++) {
    for (let j = i + 1; j < GENRES.length; j++) {
      const a = prints.get(GENRES[i]), b = prints.get(GENRES[j]);
      let diff = 0;
      for (let k = 0; k < Math.min(a.length, b.length); k += 4) diff += Math.abs(a[k] - b[k]);
      assert.ok(diff / (a.length / 4) > 0.03, `${GENRES[i]} and ${GENRES[j]} sound too alike`);
    }
  }
});

test("determinism, seed variety, and fallback without parts (parts: null)", async () => {
  const { song } = makeTrack({ seconds: 24, bpm: 134, meter: 4, vocal: true });
  const a1 = await remix(song, { parts: null, genre: "breakcore", seed: 1 });
  const a2 = await remix(song, { parts: null, genre: "breakcore", seed: 1 });
  const b1 = await remix(song, { parts: null, genre: "breakcore", seed: 2 });
  assert.equal(a1.l.length, a2.l.length);
  let eqDiff = 0;
  for (let i = 0; i < a1.l.length; i += 16) eqDiff += Math.abs(a1.l[i] - a2.l[i]);
  assert.equal(eqDiff, 0, "remix is not deterministic for same seed");

  let seedDiff = 0;
  const m = Math.min(a1.l.length, b1.l.length);
  for (let i = 0; i < m; i += 16) seedDiff += Math.abs(a1.l[i] - b1.l[i]);
  assert.ok(seedDiff / (m / 16) > 0.03, "seed 1 and seed 2 are too alike");
});

test("edge cases: 3/4 waltz, drifting tempo, instrumental, short jingle", async () => {
  for (const [label, opts, genre] of [
    ["waltz", { seconds: 28, bpm: 112, meter: 3, vocal: true }, "breakcore"],
    ["drift", { seconds: 28, bpm: 130, meter: 4, vocal: true, drift: 0.04 }, "dubstep"],
    ["instrumental", { seconds: 26, bpm: 164, meter: 4, vocal: false }, "black-metal"],
    ["jingle", { seconds: 10, bpm: 120, meter: 4, vocal: true }, "trap"],
  ]) {
    const { song, parts } = makeTrack(opts);
    const out = await remix(song, { parts, genre, seed: 1 });
    const s = stats(out.l, out.r);
    console.log(`edge:${label.padEnd(13)} ${genre.padEnd(11)} ${s.secs.toFixed(1)}s  peak=${s.peakDb.toFixed(2)}dB  rms=${s.rmsDb.toFixed(1)}dB`);
    assert.equal(s.bad, 0, `${label}: NaN/Inf`);
    assert.ok(s.peak < 1.0, `${label}: clipped`);
    assert.ok(s.secs >= 60 && s.secs <= 240, `${label}: duration ${s.secs}s`);
  }
});

test("law: every producer across all 5 genres builds valid score, view, and instruments (no render)", () => {
  const tracks = [
    makeTrack({ seconds: 20, bpm: 126, meter: 4, vocal: true }),
    makeTrack({ seconds: 20, bpm: 168, meter: 4, vocal: false }),
    makeTrack({ seconds: 20, bpm: 112, meter: 3, vocal: true }),
  ].map(({ song, parts }) => prepare(song, parts));
  const counts = { breakcore: 9, trap: 4, "witch-house": 4, dubstep: 4, "black-metal": 4 };
  let checked = 0;
  for (const tr of tracks) {
    for (const genre of GENRES) {
      for (let seed = 1; seed <= counts[genre]; seed++) {
        const built = compose(tr.heard, tr.songInfo, { genre, seed });
        assert.ok(Math.abs(built.herSpeed - 1) <= 0.08, `${genre}#${seed} (${built.producer}): herSpeed ${built.herSpeed.toFixed(3)} off by >8%`);
        for (const c of built.commits) {
          for (const line of c.text.split("\n")) assert.ok(line.length <= 54, `${genre}#${seed}: line >54: ${line}`);
        }
        setSong(built.songInfo);
        try {
          const ps = told(built.genre, { title: built.title, commits: built.commits }, { master: { loud: 0, top: 0 }, house: HOUSE });
          const made = write(ps, `remix/${genre}/${seed}`);
          const score = perform(made, RATE);
          score.tape = tr.reel;
          const v = view(score);
          new Renderer(score, made, 0, null, 0);
          assert.deepEqual(refused(made, score), [], `${genre}#${seed} (${built.producer}): refused instrument args`);
          const light = JSON.parse(score.light);
          assert.deepEqual(light.born.flat(), [], `${genre}#${seed} (${built.producer}): living voice reborn`);
          assert.ok(v.at.length >= 2 && v.at[0] === 0 && v.frames / RATE >= 60 && v.frames / RATE <= 240, `${genre}#${seed}: invalid score bounds`);
          checked++;
        } finally {
          setSong(null);
        }
      }
    }
  }
  console.log(`all-producers law: ${checked} scores verified (all 25 producers x 3 tracks, Renderer + view + refused + width + born)`);
});
