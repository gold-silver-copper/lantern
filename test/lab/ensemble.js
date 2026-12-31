// node test/lab/ensemble.js [OTHER]: measures ensemble realism (vibrato-removed partial
// spectral spread, modulation spectrum smoothness, high-frequency side correlation, and
// onset spread) against real stereo string sections (VSCO 2 CE, CC0) and real 4-singer
// unison choirs (Choral Singing Dataset via Chandna et al. 2020, CC BY 4.0).
//
// Also exports `partialSpread`, `modSpectrum`, and `iaccHi` so the ensemble laws use the
// exact same measure. Requires ffmpeg on PATH when run as a CLI script.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Svf } from "../../players/dsp.js";
import { pitchOf, RATE } from "../like.js";

const here = fileURLToPath(new URL("../..", import.meta.url));
const VSCO = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/";
const CSD = "https://raw.githubusercontent.com/pc2752/unison_analysis_synthesis_examples/master/";

async function fetchTo(url, file) {
  if (existsSync(file)) return file;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, new Uint8Array(await res.arrayBuffer()));
  return file;
}

function decodeStereo(file) {
  const { stdout, stderr } = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "2", "-ar", String(RATE), "-"], { maxBuffer: 2 ** 29 });
  if (!stdout?.length) throw new Error(`${file}: ${stderr}`);
  const f32 = new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3)));
  const n = f32.length >> 1, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = f32[2 * i]; R[i] = f32[2 * i + 1]; }
  return [L, R];
}

function trimOnset(L, R) {
  let peak = 0;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  let at = 0;
  while (at < L.length && Math.max(Math.abs(L[at]), Math.abs(R[at])) < peak * 0.02) at++;
  at = Math.max(0, at - 48);
  return [L.subarray(at), R.subarray(at)];
}

/**
 * Vibrato-removed partial spectral spread (cents): tracks the common instantaneous pitch
 * contour f_inst(t) on 30 ms frames, phase-demodulates harmonics k = 1..4 to baseband,
 * and returns the RMS energy-weighted cents spread across +-55 c on a 1-cent grid.
 * A single voice or violin with arbitrary vibrato collapses near the ~2-3 c window floor;
 * an ensemble of independent players retains its true simultaneous inter-player spread.
 */
export function partialSpread(x, f0, from, n, rate = RATE) {
  if (!f0 || from < 0 || from + n > x.length || n < Math.round(0.2 * rate)) return NaN;
  // 1. Decimate by 4x (12 kHz) and track common pitch on 30 ms Hann frames, 10 ms hop.
  const dec = 4, fsT = rate / dec, nT = Math.floor(n / dec);
  const xd = new Float64Array(nT);
  for (let i = 0; i < nT; i++) {
    const b = from + i * dec;
    xd[i] = 0.25 * (x[b] + x[b + 1] + x[b + 2] + x[b + 3]);
  }
  const win = Math.round(0.03 * fsT), hop = Math.round(0.01 * fsT), half = win >> 1;
  const frames = Math.max(2, Math.floor((nT - win) / hop) + 1);
  const hann = Float64Array.from({ length: win }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / win));
  const ks = [1, 2, 3].filter((k) => k * f0 < Math.min(3500, fsT * 0.42));
  const frameBuf = new Float64Array(win);
  const goertzel = (w) => {
    const c2 = 2 * Math.cos(w);
    let s1 = 0, s2 = 0;
    for (let i = 0; i < win; i++) { const s0 = frameBuf[i] + c2 * s1 - s2; s2 = s1; s1 = s0; }
    return s1 * s1 + s2 * s2 - c2 * s1 * s2;
  };
  const harmSum = (c) => {
    const f = f0 * 2 ** (c / 1200);
    let e = 0;
    for (const k of ks) e += goertzel((2 * Math.PI * k * f) / fsT);
    return e;
  };
  const track = new Float64Array(frames);
  for (let m = 0; m < frames; m++) {
    const at = m * hop;
    for (let i = 0; i < win; i++) frameBuf[i] = xd[at + i] * hann[i];
    // Coarse search +-120 c step 9 c, then fine +-10 c step 2 c + parabolic peak.
    let bestC = 0, bestE = -1;
    for (let c = -117; c <= 117; c += 9) { const e = harmSum(c); if (e > bestE) { bestE = e; bestC = c; } }
    let fBest = bestC, fE = -1;
    const fine = [];
    for (let g = 0; g <= 10; g++) {
      const c = bestC - 10 + g * 2, e = harmSum(c);
      fine.push([c, e]);
      if (e > fE) { fE = e; fBest = g; }
    }
    let c = fine[fBest][0];
    if (fBest > 0 && fBest < 10) {
      const a = Math.log(fine[fBest - 1][1] + 1e-20), b = Math.log(fine[fBest][1] + 1e-20), d = Math.log(fine[fBest + 1][1] + 1e-20);
      const den = a - 2 * b + d;
      if (den < 0) c += (a - d) / den;
    }
    track[m] = f0 * 2 ** (c / 1200);
  }
  // Light 3-point smooth (~15 Hz LP: keeps all 4-8 Hz vibrato, rejects 30 ms beating spikes).
  const smooth = new Float64Array(frames);
  for (let m = 0; m < frames; m++) smooth[m] = 0.25 * track[Math.max(0, m - 1)] + 0.5 * track[m] + 0.25 * track[Math.min(frames - 1, m + 1)];
  // 2. Integrate common phase phi[i].
  const phi = new Float64Array(n), hopFull = hop * dec, halfFull = half * dec;
  for (let i = 1; i < n; i++) {
    const pos = Math.max(0, Math.min(frames - 1.0001, (i - halfFull) / hopFull));
    const idx = pos | 0, frac = pos - idx;
    const f = smooth[idx] + (smooth[idx + 1] - smooth[idx]) * frac;
    phi[i] = phi[i - 1] + (2 * Math.PI * f) / rate;
  }
  // 3. Baseband-demodulate harmonics k=1..4, decimate by 16x, evaluate 1-cent grid over [-55, +55].
  const D = 16, mLen = Math.floor(n / D), fsD = rate / D;
  const reD = new Float64Array(mLen), imD = new Float64Array(mLen);
  let wSum = 0, m1 = 0, m2 = 0;
  for (let k = 1; k <= 4; k++) {
    if (k * f0 > rate * 0.35) break;
    for (let j = 0; j < mLen; j++) {
      let r = 0, im = 0;
      const base = j * D;
      for (let d = 0; d < D; d++) {
        const i = base + d, h = x[from + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
        const a = k * phi[i];
        r += h * Math.cos(a); im -= h * Math.sin(a);
      }
      reD[j] = r; imD[j] = im;
    }
    const spec = new Float64Array(111);
    let maxE = 0;
    for (let g = 0; g <= 110; g++) {
      const c = g - 55, df = k * f0 * (2 ** (c / 1200) - 1), w = (2 * Math.PI * df) / fsD;
      const cs1 = Math.cos(w), sn1 = Math.sin(w);
      let cs = 1, sn = 0, p = 0, q = 0;
      for (let j = 0; j < mLen; j++) {
        p += reD[j] * cs + imD[j] * sn;
        q += imD[j] * cs - reD[j] * sn;
        const nc = cs * cs1 - sn * sn1;
        sn = sn * cs1 + cs * sn1; cs = nc;
      }
      const e = p * p + q * q;
      spec[g] = e;
      if (e > maxE) maxE = e;
    }
    const floor = maxE * 0.003;
    for (let g = 0; g <= 110; g++) {
      const e = spec[g];
      if (e <= floor) continue;
      const c = g - 55;
      wSum += e; m1 += e * c; m2 += e * c * c;
    }
  }
  return wSum > 0 ? Math.sqrt(Math.max(0, m2 / wSum - (m1 / wSum) ** 2)) : NaN;
}

/** Envelope modulation spectrum in 1-8 Hz (low) and 8-25 Hz (beating), plus 1-8 Hz peak/mean. */
export function modSpectrum(x, from, n, rate = RATE) {
  const bands = [350, 700, 1400, 2800], hop = 240, fs = rate / hop;
  const frames = Math.floor(n / hop);
  if (frames < 80) return { low: NaN, beat: NaN, pm: NaN };
  let [lowSum, beatSum, pmSum, used] = [0, 0, 0, 0];
  for (const fc of bands) {
    const bp = new Svf(rate);
    bp.set(fc, 2);
    const env = new Float64Array(frames);
    for (let f = 0; f < frames; f++) {
      let e = 0;
      for (let i = 0; i < hop; i++) { bp.run(x[from + f * hop + i]); e += bp.band * bp.band; }
      env[f] = Math.sqrt(e / hop);
    }
    const dc = env.reduce((a, b) => a + b, 0) / frames;
    if (dc < 1e-6) continue;
    const spec = (hz) => {
      const w = (2 * Math.PI * hz) / fs;
      let [p, q] = [0, 0];
      for (let f = 0; f < frames; f++) {
        const h = (env[f] - dc) * (0.5 - 0.5 * Math.cos((2 * Math.PI * f) / frames));
        p += h * Math.cos(w * f); q += h * Math.sin(w * f);
      }
      return Math.hypot(p, q) / (frames * 0.5 * dc);
    };
    const lows = [];
    for (let hz = 1; hz <= 8; hz += 0.5) lows.push(spec(hz));
    const beats = [];
    for (let hz = 8.5; hz <= 25; hz += 1) beats.push(spec(hz));
    const lowRms = Math.sqrt(lows.reduce((a, b) => a + b * b, 0) / lows.length);
    const beatRms = Math.sqrt(beats.reduce((a, b) => a + b * b, 0) / beats.length);
    const lowMean = lows.reduce((a, b) => a + b, 0) / lows.length;
    lowSum += lowRms; beatSum += beatRms; pmSum += Math.max(...lows) / (lowMean + 1e-9); used++;
  }
  return used ? { low: lowSum / used, beat: beatSum / used, pm: pmSum / used } : { low: NaN, beat: NaN, pm: NaN };
}

/** High-frequency (>1 kHz) inter-channel correlation |corr(L_hi, R_hi)|. */
export function iaccHi(L, R, from, n, rate = RATE) {
  let diff = 0;
  for (let i = from; i < from + n; i++) diff += Math.abs(L[i] - R[i]);
  if (diff < 1e-7) return 1.0;
  const a = 1 - Math.exp((-2 * Math.PI * 1000) / rate);
  let [lpL, lpR, xy, xx, yy] = [0, 0, 0, 0, 0];
  for (let i = from; i < from + n; i++) {
    lpL += (L[i] - lpL) * a; lpR += (R[i] - lpR) * a;
    const hL = L[i] - lpL, hR = R[i] - lpR;
    xy += hL * hR; xx += hL * hL; yy += hR * hR;
  }
  return xx > 0 && yy > 0 ? Math.abs(xy / Math.sqrt(xx * yy)) : NaN;
}

/** 10%-90% RMS envelope rise time in ms. */
function onsetMs(x) {
  const hop = 240, win = 960;
  let steady = 0;
  const a = Math.min(x.length - win, Math.round(0.6 * RATE)), b = Math.min(x.length - win, Math.round(1.4 * RATE));
  if (b <= a) return NaN;
  for (let i = a; i < b; i++) steady += x[i] * x[i];
  steady = Math.sqrt(steady / (b - a));
  let t10 = -1, t90 = -1;
  for (let i = 0; i + win < Math.min(x.length, Math.round(1.0 * RATE)); i += hop) {
    let e = 0;
    for (let j = 0; j < win; j++) e += x[i + j] * x[i + j];
    const r = Math.sqrt(e / win);
    if (t10 < 0 && r >= 0.1 * steady) t10 = i;
    if (t10 >= 0 && t90 < 0 && r >= 0.9 * steady) { t90 = i; break; }
  }
  return t10 >= 0 && t90 >= 0 ? ((t90 - t10) / RATE) * 1000 : NaN;
}

/** Finds the steadiest voiced segment of length `sec` in a phrase recording (e.g. CSD choir). */
function bestSteady(x, sec = 0.7) {
  const n = Math.round(sec * RATE), hop = Math.round(0.15 * RATE);
  let best = { score: -1, from: 0, f0: 0 };
  for (let at = 0; at + n <= x.length; at += hop) {
    const seg = x.subarray(at, at + n);
    let e = 0;
    for (let i = 0; i < n; i++) e += seg[i] * seg[i];
    if (Math.sqrt(e / n) < 0.02) continue;
    const f1 = pitchOf(seg.subarray(0, n >> 1), 80, 900);
    const f2 = pitchOf(seg.subarray(n >> 1), 80, 900);
    if (!f1 || !f2) continue;
    const drift = Math.abs(1200 * Math.log2(f2 / f1));
    if (drift > 35) continue;
    const score = Math.sqrt(e / n) / (1 + drift / 5);
    if (score > best.score) best = { score, from: at, f0: (f1 + f2) / 2 };
  }
  return best.score > 0 ? best : null;
}

function measurePair(L, R, f0, from, n, withOnset = true) {
  const M = Float32Array.from(L, (v, i) => 0.5 * (v + R[i]));
  const sp = partialSpread(M, f0, from, n);
  const mod = modSpectrum(M, from, n);
  const iacc = iaccHi(L, R, from, n);
  const ons = withOnset ? onsetMs(M) : NaN;
  return { sp, low: mod.low, beat: mod.beat, pm: mod.pm, iacc, ons };
}

function avg(rows) {
  const mean = (k) => { const v = rows.map((r) => r[k]).filter(Number.isFinite); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; };
  return { sp: mean("sp"), low: mean("low"), beat: mean("beat"), pm: mean("pm"), iacc: mean("iacc"), ons: mean("ons") };
}

const fmt = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : "-");
function row(name, m) {
  console.log(`${name.padEnd(28)} ${fmt(m.sp, 1).padStart(7)} ${fmt(m.low, 3).padStart(8)} ${fmt(m.beat, 3).padStart(8)} ${fmt(m.pm, 2).padStart(7)} ${fmt(m.iacc, 2).padStart(7)} ${fmt(m.ons, 0).padStart(8)}`);
}

const KEYS = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
const load = (root, rel) => import(pathToFileURL(`${root}/${rel}`));
async function renderPlayer(root, makeFn, midi, roomed = false) {
  const [{ notes }, { song, perform }, { Renderer }, players] = await Promise.all([
    load(root, "music/index.js"), load(root, "music/song.js"), load(root, "engine/render.js"), load(root, "players/index.js"),
  ]);
  const p = makeFn(players);
  const strip = { ...p, octave: Math.floor(midi / 12) - 1, ...(roomed ? {} : { room: -60, echo: -60 }) };
  const made = song({ bpm: 120, key: `${KEYS[midi % 12]} major`, players: { x: strip } }, function* () {
    yield { bars: 2, heat: 0.7, x: notes`1:5 -:3`.loud(0.75) };
  });
  const score = perform(made), n = Math.round(2.4 * RATE), L = new Float32Array(n), R = new Float32Array(n);
  new Renderer(score, made).fill(L, R);
  return trimOnset(L, R);
}

async function main() {
  const other = process.argv[2] ? resolve(process.argv[2]) : null;
  console.log(`${"source".padEnd(28)} ${"spread".padStart(7)} ${"mod_1-8".padStart(8)} ${"mod_8-25".padStart(8)} ${"pk/mn".padStart(7)} ${"iacc>1k".padStart(7)} ${"onsetms".padStart(8)}`);
  console.log("-".repeat(79));

  const vscoGroups = [
    ["real: VSCO Violin Sect", ["Strings/Violin Section/susVib/VlnEns_susVib_D3_v1.wav", "Strings/Violin Section/susVib/VlnEns_susVib_A3_v1.wav", "Strings/Violin Section/susVib/VlnEns_susVib_E4_v1.wav"]],
    ["real: VSCO Viola Sect", ["Strings/Viola Section/susvib/ViolaEns_susvib_G2_v2_1.wav", "Strings/Viola Section/susvib/ViolaEns_susvib_D3_v2_1.wav"]],
    ["real: VSCO Cello Sect", ["Strings/Cello Section/susvib/susvib_G1_v3_1.wav", "Strings/Cello Section/susvib/susvib_D2_v3_1.wav"]],
    ["real: VSCO Solo Violin", ["Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_E4_f.wav", "Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_A4_f.wav"]],
  ];
  for (const [label, paths] of vscoGroups) {
    const res = [];
    for (const p of paths) {
      try {
        const file = await fetchTo(VSCO + p.split("/").map(encodeURIComponent).join("/"), join(here, "refs", p));
        const [L, R] = trimOnset(...decodeStereo(file));
        const M = Float32Array.from(L, (v, i) => 0.5 * (v + R[i]));
        const from = Math.min(Math.round(0.6 * RATE), Math.max(0, L.length - RATE));
        const n = Math.min(RATE, L.length - from);
        const f0 = pitchOf(M.subarray(from, from + n), 55, 1600);
        if (f0) res.push(measurePair(L, R, f0, from, n, true));
      } catch (err) { console.error(`  skip ${p}: ${err.message}`); }
    }
    if (res.length) row(label, avg(res));
  }

  const csdGroups = [
    ["real: CSD 4-singer Choir", ["UTS/ND_4_sop.mp3", "UTS/ND_4_alt.mp3", "UTS/ND_4_ten.mp3", "UTS/ND_4_bas.mp3"]],
    ["real: CSD Solo Alto", ["STU/csd_alto4_ElRossinyol_0_ori.wav"]],
  ];
  for (const [label, paths] of csdGroups) {
    const res = [];
    for (const p of paths) {
      try {
        const file = await fetchTo(CSD + p, join(here, "refs", "csd", p));
        const [L, R] = decodeStereo(file);
        const M = Float32Array.from(L, (v, i) => 0.5 * (v + R[i]));
        const seg = bestSteady(M, 0.7);
        if (seg) res.push(measurePair(L, R, seg.f0, seg.from, Math.round(0.7 * RATE), false));
      } catch (err) { console.error(`  skip ${p}: ${err.message}`); }
    }
    if (res.length) row(label, avg(res));
  }

  console.log("-".repeat(79));

  const cases = [
    ["strings('violin') dry", (p) => p.strings("violin"), 67, false],
    ["strings('violin') room", (p) => p.strings("violin"), 67, true],
    ["strings('cello') dry", (p) => p.strings("cello"), 50, false],
    ["violin() solo dry", (p) => p.violin(), 67, false],
    ["choir(alto) dry", (p) => p.choir({ parts: ["alto"], singers: 3 }), 62, false],
    ["choir(alto) room", (p) => p.choir({ parts: ["alto"], singers: 3 }), 62, true],
    ["singer('alto') solo dry", (p) => p.singer("alto"), 62, false],
    ["horn(ensemble) dry", (p) => p.horn({ ensemble: true }), 60, false],
    ["horn(ensemble) room", (p) => p.horn({ ensemble: true }), 60, true],
    ["flute(ensemble) dry", (p) => p.flute({ ensemble: true }), 74, false],
    ["horn() solo dry", (p) => p.horn(), 60, false],
  ];

  for (const [label, fn, midi, roomed] of cases) {
    const f0 = 440 * 2 ** ((midi - 69) / 12);
    const [L, R] = await renderPlayer(here, fn, midi, roomed);
    const from = Math.round(0.6 * RATE), n = Math.min(RATE, L.length - from);
    row(`now: ${label}`, measurePair(L, R, f0, from, n, true));
    if (other) {
      const [oL, oR] = await renderPlayer(other, fn, midi, roomed);
      const oN = Math.min(RATE, oL.length - from);
      row(`was: ${label}`, measurePair(oL, oR, f0, from, oN, true));
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
