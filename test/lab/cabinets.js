// Lab proof for physics-based guitar cabinets without modifying players/guitar.js.
// Usage: node test/lab/cabinets.js [measure|cost|pairs|all]
//
// Real miked cabinet references (measured only, never shipped):
//   Reference set (5): micbuffa/WebAudio-Guitar-Amplifier-Simulator (MIT License)
//     https://github.com/micbuffa/WebAudio-Guitar-Amplifier-Simulator
//     assets/impulses/cabinet/{Marshall1960,marshall-4_impact,voxCustomBrightM930OnAxis1,FenderChampAxisStereo,Block Inside}.wav
//   Held-out set (2): olegkapitonov/spiceAmp (GPL-3.0, measured only)
//     https://github.com/olegkapitonov/spiceAmp
//     Models/Cabinets/{4x12_impulse,2x12_impulse}.wav

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Box, cabinet } from "../../players/cabinet.js";
import { realFft } from "../../players/convolve.js";
import { Noise, asked } from "../../players/dsp.js";
import { filters, pass } from "../../players/guitar.js";
import { perform, write } from "../../music/song.js";
import { Renderer } from "../../engine/render.js";
import { laid } from "../pairs.js";

const RATE = 48000;
const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const REFS = join(ROOT, "refs", "cabs");
const JOB = process.argv[2] ?? "all";

const MICBUFFA = "https://raw.githubusercontent.com/micbuffa/WebAudio-Guitar-Amplifier-Simulator/master/assets/impulses/cabinet/";
const SPICEAMP = "https://raw.githubusercontent.com/olegkapitonov/spiceAmp/master/Models/Cabinets/";
const REF_CABS = [
  ["Marshall1960.wav", `${MICBUFFA}Marshall1960.wav`],
  ["marshall-4_impact.wav", `${MICBUFFA}marshall-4_impact.wav`],
  ["voxCustomBrightM930OnAxis1.wav", `${MICBUFFA}voxCustomBrightM930OnAxis1.wav`],
  ["FenderChampAxisStereo.wav", `${MICBUFFA}FenderChampAxisStereo.wav`],
  ["Block Inside.wav", `${MICBUFFA}Block%20Inside.wav`],
];
const HELD_CABS = [
  ["spiceAmp-4x12.wav", `${SPICEAMP}4x12_impulse.wav`],
  ["spiceAmp-2x12.wav", `${SPICEAMP}2x12_impulse.wav`],
];

// Old 7-biquad box parameters from RIGS in players/guitar.js:320-343.
const OLD_BOXES = {
  thall: { box: 84, thump: 0, honk: -0.5, cone: 4.5, top: 5600 },
  wall: { box: 84, thump: 0.5, honk: -1, cone: 3.5, top: 5100 },
  black: { box: 130, thump: -3, honk: -2, cone: 4, top: 6200 },
  doom: { box: 62, thump: 4, honk: 1, cone: 2.5, top: 4200 },
  crunch: { box: 84, thump: 3, honk: -3.9, cone: 3.5, top: 6500 },
  hollow: { box: 68, thump: 4, honk: -7, cone: 4.5, top: 5700 },
  fuzz: { box: 85, thump: 0, honk: 4, cone: -3, top: 3000 },
  chug: { box: 98, thump: 1, honk: 5, cone: 1, top: 4600 },
  cold: { box: 170, thump: -6, honk: -4, cone: -3, top: 6000 },
  ember: { box: 72, thump: -1, honk: 3, cone: 4, top: 6200 },
  lead: { box: 84, thump: 3.5, honk: -1, cone: 2.5, top: 5200 },
};

const THIRDS = [63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300];
const RIG_NAMES = Object.keys(OLD_BOXES);

async function fetchRealIr(name, url) {
  const file = join(REFS, name);
  if (!existsSync(file)) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, new Uint8Array(await res.arrayBuffer()));
  }
  const { stdout, stderr } = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { maxBuffer: 2 ** 26 });
  if (!stdout?.length) throw new Error(`ffmpeg ${name}: ${stderr}`);
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3)));
}

/** Impulse response of today's 7-biquad box from players/guitar.js:249. */
function oldBoxIr({ box = 84, thump = 3.5, honk = 0, cone = 1.5, top = 4400 }) {
  const chain = filters(
    RATE,
    ["high", box, 1.05], ["peak", 125, 0.9, thump], ["peak", 430, 1, -2 + honk],
    ["peak", 2500, 1.2, cone], ["peak", top * 0.84, 3, -5], ["low", top, 0.62], ["low", top * 1.18, 0.9],
  );
  const x = new Float64Array(4096);
  x[0] = 1;
  pass(chain, x, x.length);
  return Float32Array.from(x);
}

/** Third-octave profile (mean-centered 125-4000 Hz), peak density (/oct), 1/12-about-1/3 ripple (dB) and >5 kHz cliff (dB). */
function analyzeIr(ir) {
  const n = 8192, bins = (n >> 1) + 1, df = RATE / n;
  const buf = new Float64Array(n);
  for (let i = 0; i < Math.min(n, ir.length); i++) buf[i] = ir[i];
  const re = new Float64Array(bins), im = new Float64Array(bins);
  realFft(n).forward(buf, re, im);
  const pow = new Float64Array(bins);
  for (let m = 0; m < bins; m++) pow[m] = re[m] * re[m] + im[m] * im[m];

  const bandPower = (loHz, hiHz) => {
    const lo = Math.max(1, Math.floor(loHz / df)), hi = Math.min(bins - 1, Math.ceil(hiHz / df));
    let s = 0;
    for (let m = lo; m <= hi; m++) s += pow[m];
    return 10 * Math.log10(s / Math.max(1, hi - lo + 1) + 1e-24);
  };
  const thirds = THIRDS.map((fc) => bandPower(fc * 2 ** (-1 / 6), fc * 2 ** (1 / 6)));
  let mean = 0;
  for (let i = 3; i <= 18; i++) mean += thirds[i];
  mean /= 16;
  const norm = thirds.map((v) => v - mean);

  // Peak density: local maxima on a 1/24-octave grid in 500..5000 Hz with >= 1.5 dB prominence.
  const grid = [];
  for (let f = 500; f <= 5000; f *= 2 ** (1 / 24)) grid.push(bandPower(f * 2 ** (-1 / 48), f * 2 ** (1 / 48)));
  let peaks = 0;
  for (let i = 1; i < grid.length - 1; i++) {
    if (grid[i] > grid[i - 1] && grid[i] > grid[i + 1]) {
      let lMin = grid[i], rMin = grid[i];
      for (let j = i - 1; j >= Math.max(0, i - 6); j--) lMin = Math.min(lMin, grid[j]);
      for (let j = i + 1; j <= Math.min(grid.length - 1, i + 6); j++) rMin = Math.min(rMin, grid[j]);
      if (grid[i] - Math.max(lMin, rMin) >= 1.5) peaks++;
    }
  }
  const density = peaks / Math.log2(5000 / 500);

  // Fine ripple: standard deviation of 1/12-octave band levels about their surrounding 1/3-octave level (250..5000 Hz).
  const diffs = [];
  for (let f = 250; f <= 5000; f *= 2 ** (1 / 12)) {
    diffs.push(bandPower(f * 2 ** (-1 / 24), f * 2 ** (1 / 24)) - bandPower(f * 2 ** (-1 / 6), f * 2 ** (1 / 6)));
  }
  const dMean = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  const ripple = Math.sqrt(diffs.reduce((a, b) => a + (b - dMean) ** 2, 0) / diffs.length);

  const cliff = bandPower(2800, 4200) - bandPower(6000, 8500);
  return { norm, density, ripple, cliff };
}

function bandDist(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; }
  return Math.sqrt(s / a.length);
}

/** Load an in-memory copy of players/guitar.js whose Amp replaces only its 7-biquad `this.box` with `Box`. */
async function loadGuitarWithNewBox() {
  const srcPath = resolve(ROOT, "players/guitar.js");
  let src = readFileSync(srcPath, "utf8");
  const randUrl = pathToFileURL(resolve(ROOT, "music/random.js")).href;
  const dspUrl = pathToFileURL(resolve(ROOT, "players/dsp.js")).href;
  const cabUrl = pathToFileURL(resolve(ROOT, "players/cabinet.js")).href;

  const swap = (from, to) => {
    if (!src.includes(from)) throw new Error(`Expected snippet not found in guitar.js: ${from}`);
    src = src.replace(from, to);
  };
  swap(`from "../music/random.js";`, `from "${randUrl}";`);
  swap(`from "./dsp.js";`, `from "${dspUrl}";\nimport { Box } from "${cabUrl}";`);
  swap(
    `constructor(rate, { gain, tight, boost = 0, mids = 0, bite = 0, body = 1, box = 84, thump = 3.5, honk = 0, cone = 1.5, top = 4400, master = 1.15 }) {`,
    `constructor(rate, how) { const { gain, tight, boost = 0, mids = 0, bite = 0, body = 1, master = 1.15, cab, seed = 1, side = 0 } = how;`,
  );
  swap(
    `this.box = filters(rate, ["high", box, 1.05], ["peak", 125, 0.9, thump], ["peak", 430, 1, -2 + honk], ["peak", 2500, 1.2, cone], ["peak", top * 0.84, 3, -5], ["low", top, 0.62], ["low", top * 1.18, 0.9]);`,
    `this.box = new Box(rate, { ...how, cab, seed }, side);`,
  );
  swap(`pass(this.box, x, n);`, `this.box.run(x, n);`);
  swap(
    `this.amp = new Amp(rate, { ...rig, gain: rig.gain * (1 + 0.12 * k), top: rig.top * (1 - 0.05 * k) });`,
    `this.amp = new Amp(rate, { ...rig, gain: rig.gain * (1 + 0.12 * k), top: rig.top * (1 - 0.05 * k), seed, side: k });`,
  );
  swap(
    `const rig = { ...PLAIN, ...chosen(RIGS, kind, "guitar"), ...own },`,
    `const rig = { ...PLAIN, ...chosen(RIGS, kind, "guitar"), ...own, cab: kind },`,
  );
  const url = `data:text/javascript;base64,${Buffer.from(src).toString("base64")}`;
  return (await import(url)).guitar;
}

if (JOB === "measure" || JOB === "all") {
  console.log("=== MEASURE: 10 seeds/rig vs 5 ref real cabs (micbuffa, MIT) and 2 held-out cabs (spiceAmp, GPL-3.0) ===");
  const refs = [], held = [];
  for (const [name, url] of REF_CABS) refs.push({ name, ...analyzeIr(await fetchRealIr(name, url)) });
  for (const [name, url] of HELD_CABS) held.push({ name, ...analyzeIr(await fetchRealIr(name, url)) });
  const allReal = [...refs, ...held];

  let pairSum = 0, pairN = 0;
  for (let i = 0; i < allReal.length; i++) for (let j = i + 1; j < allReal.length; j++) {
    pairSum += bandDist(allReal[i].norm, allReal[j].norm); pairN++;
  }
  const realBetween = pairSum / pairN;
  const meanOf = (list, key) => list.reduce((a, r) => a + r[key], 0) / list.length;
  console.log(`Real cabs (${allReal.length}): pairwise 1/3-oct=${realBetween.toFixed(2)} dB, density=${meanOf(allReal, "density").toFixed(2)}/oct, ripple=${meanOf(allReal, "ripple").toFixed(2)} dB, cliff=${meanOf(allReal, "cliff").toFixed(1)} dB`);
  for (const r of refs) console.log(`  ref  ${r.name.padEnd(32)} density=${r.density.toFixed(2)}/oct  ripple=${r.ripple.toFixed(2)} dB  cliff=${r.cliff.toFixed(1)} dB`);
  for (const r of held) console.log(`  held ${r.name.padEnd(32)} density=${r.density.toFixed(2)}/oct  ripple=${r.ripple.toFixed(2)} dB  cliff=${r.cliff.toFixed(1)} dB`);

  console.log("\nrig      oldRef  newRef  oldHeld  newHeld  oldDens  newDens  oldRip  newRip  oldClf  newClf");
  for (const name of RIG_NAMES) {
    const oldA = analyzeIr(oldBoxIr(OLD_BOXES[name]));
    const oldRef = Math.min(...refs.map((r) => bandDist(oldA.norm, r.norm)));
    const oldHeld = Math.min(...held.map((r) => bandDist(oldA.norm, r.norm)));
    let rSum = 0, hSum = 0, densSum = 0, ripSum = 0, clfSum = 0, count = 0;
    for (let seed = 1; seed <= 10; seed++) {
      const [L, R] = cabinet({ cab: name, rate: RATE, seed });
      for (const ir of [L, R]) {
        const a = analyzeIr(ir);
        rSum += Math.min(...refs.map((r) => bandDist(a.norm, r.norm)));
        hSum += Math.min(...held.map((r) => bandDist(a.norm, r.norm)));
        densSum += a.density; ripSum += a.ripple; clfSum += a.cliff; count++;
      }
    }
    console.log(
      `${name.padEnd(8)} ${oldRef.toFixed(2).padStart(6)}  ${(rSum / count).toFixed(2).padStart(6)}  ${oldHeld.toFixed(2).padStart(7)}  ${(hSum / count).toFixed(2).padStart(7)}  ${oldA.density.toFixed(2).padStart(7)}  ${(densSum / count).toFixed(2).padStart(7)}  ${oldA.ripple.toFixed(2).padStart(6)}  ${(ripSum / count).toFixed(2).padStart(6)}  ${oldA.cliff.toFixed(1).padStart(6)}  ${(clfSum / count).toFixed(1).padStart(6)}`,
    );
  }
}

if (JOB === "cost" || JOB === "all") {
  console.log("\n=== COST: cold init (2 sides) and steady-state convolution (ms CPU per audio second) ===");
  const noise = new Noise(99), block = new Float64Array(128), seconds = 10, blocks = (seconds * RATE) / 128;
  for (const name of RIG_NAMES) {
    const t0 = performance.now();
    const [L] = cabinet({ cab: name, rate: RATE, seed: 9000 + RIG_NAMES.indexOf(name) });
    const initMs = performance.now() - t0;

    const box = new Box(RATE, { cab: name, seed: 11 }, 0);
    const oldChain = filters(RATE, ["high", OLD_BOXES[name].box, 1.05], ["peak", 125, 0.9, OLD_BOXES[name].thump], ["peak", 430, 1, -2 + OLD_BOXES[name].honk], ["peak", 2500, 1.2, OLD_BOXES[name].cone], ["peak", OLD_BOXES[name].top * 0.84, 3, -5], ["low", OLD_BOXES[name].top, 0.62], ["low", OLD_BOXES[name].top * 1.18, 0.9]);

    const tNew0 = performance.now();
    for (let b = 0; b < blocks; b++) {
      for (let i = 0; i < 128; i++) block[i] = noise.next() * 0.25;
      box.run(block, 128);
    }
    const newMsPerSec = (performance.now() - tNew0) / seconds;

    const tOld0 = performance.now();
    for (let b = 0; b < blocks; b++) {
      for (let i = 0; i < 128; i++) block[i] = noise.next() * 0.25;
      pass(oldChain, block, 128);
    }
    const oldMsPerSec = (performance.now() - tOld0) / seconds;
    console.log(`${name.padEnd(8)} taps=${String(L.length).padStart(4)}  init(2 sides)=${initMs.toFixed(1).padStart(5)} ms  run=${newMsPerSec.toFixed(2).padStart(5)} ms/s (old 7-biquad=${oldMsPerSec.toFixed(2)} ms/s)`);
  }
}

if (JOB === "pairs" || JOB === "all") {
  console.log("\n=== PAIRS: loudness-matched old vs new box behind same hands and amp ===");
  const guitarNew = await loadGuitarWithNewBox();
  const stereo = (n) => [new Float32Array(n), new Float32Array(n)];
  const energy = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return s / x.length; };
  const length = 20 * RATE, sets = [];

  for (const [genre, number] of [["black-metal", 1], ["black-metal", 4], ["thall", 1], ["thall", 5]]) {
    const mod = await import(pathToFileURL(resolve(ROOT, `songs/${genre}.js`)).href);
    const made = write(mod.default, `${genre}/${number}`), score = perform(made);
    const all = new Renderer(score, made, 0);
    const best = score.sections.map((s) => {
      const sides = stereo(s.n);
      all.fill(...sides);
      return { s, power: energy(sides[0]) + energy(sides[1]) };
    }).sort((a, b) => b.power - a.power)[0].s;
    const at = Math.max(0, Math.min(best.f, score.sounding - length));
    const ask = `${genre}/${number}: ${best.name}`;
    console.log(`  ${ask} @ ${(at / RATE).toFixed(2)} s`);

    const [oldL, oldR] = stereo(length);
    new Renderer(score, made, at).fill(oldL, oldR);

    const playersNew = { ...made.players };
    for (const [who, p] of Object.entries(playersNew)) {
      const src = asked.get(p.make);
      if (src?.name === "guitar") playersNew[who] = { ...p, make: guitarNew(...src.given).make };
    }
    const madeNew = { ...made, players: playersNew };
    const [newL, newR] = stereo(length);
    new Renderer(score, madeNew, at).fill(newL, newR);

    sets.push({ what: `${ask} (new cabinet)`, ask, other: { L: oldL, R: oldR }, sought: { L: newL, R: newR } });
  }
  laid("cabinets", sets, { title: "Old filters vs physics cabinet", says: "Which guitar cabinet would you keep?", choice: "sounds better" });
}
