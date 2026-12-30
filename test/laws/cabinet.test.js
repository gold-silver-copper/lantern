// Laws for zero-delay partitioned convolution and physics-based guitar cabinets.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Convolver, realFft } from "../../players/convolve.js";
import { Box, CABINETS, cabinet, impedance } from "../../players/cabinet.js";
import { Noise } from "../../players/dsp.js";

const RATE = 48000;
const RIG_NAMES = ["thall", "wall", "black", "doom", "crunch", "hollow", "fuzz", "chug", "cold", "ember", "lead"];
const THIRDS = [63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300];

/** Direct time-domain convolution reference for verifying `Convolver`. */
function directConvolve(x, h) {
  const y = new Float64Array(x.length);
  for (let n = 0; n < x.length; n++) {
    let sum = 0;
    const end = Math.min(h.length, n + 1);
    for (let k = 0; k < end; k++) sum += x[n - k] * h[k];
    y[n] = sum;
  }
  return y;
}

/** Run `conv` on a copy of `input` sliced into stretches cycling through `cuts`. */
function runCut(conv, input, cuts) {
  const out = new Float64Array(input.length);
  conv.reset();
  let at = 0, step = 0;
  while (at < input.length) {
    const n = Math.min(cuts[step++ % cuts.length], input.length - at);
    const slice = Float64Array.from(input.subarray(at, at + n));
    conv.run(slice, n);
    out.set(slice, at);
    at += n;
  }
  return out;
}

test("convolution equals the direct sum within 1e-5 for any cutting", () => {
  const noise = new Noise(42);
  const input = Float64Array.from({ length: 1800 }, () => noise.next());
  const cuttings = [[1], [32], [64], [128], [1, 7, 13, 31, 64, 17, 128, 3, 65, 5, 19, 111]];
  for (const len of [40, 300, 1024, 4096]) {
    const h = Float32Array.from({ length: len }, (_, i) => noise.next() * Math.exp((-5 * i) / len));
    const expected = directConvolve(input, h);
    const conv = new Convolver(h);
    for (const cuts of cuttings) {
      const got = runCut(conv, input, cuts);
      let worst = 0;
      for (let i = 0; i < expected.length; i++) worst = Math.max(worst, Math.abs(got[i] - expected[i]));
      assert.ok(worst < 1e-5, `len=${len} cuts=${cuts.join(",")}: max error ${worst}`);
    }
  }
});

test("no delay in convolver or synthesized cabinet responses", () => {
  const h = Float32Array.from([0.8, -0.4, 0.25, 0.1, ...new Array(700).fill(0)]);
  h[64] = 0.15; h[512] = -0.12;
  const conv = new Convolver(h);
  const impulse = new Float64Array(600);
  impulse[0] = 1;
  conv.run(impulse, impulse.length);
  assert.ok(Math.abs(impulse[0] - h[0]) < 1e-6, `sample 0: ${impulse[0]} vs ${h[0]}`);
  assert.ok(Math.abs(impulse[64] - h[64]) < 1e-6, `sample 64: ${impulse[64]} vs ${h[64]}`);
  assert.ok(Math.abs(impulse[512] - h[512]) < 1e-6, `sample 512: ${impulse[512]} vs ${h[512]}`);

  for (const name of RIG_NAMES) {
    const [L, R] = cabinet({ cab: name, rate: RATE, seed: 11 });
    for (const [side, ir] of [[0, L], [1, R]]) {
      let peak = 0, peakAt = 0;
      for (let i = 0; i < ir.length; i++) {
        const a = Math.abs(ir[i]);
        if (a > peak) { peak = a; peakAt = i; }
      }
      assert.ok(peak > 0 && Number.isFinite(peak), `${name} side ${side}: finite non-zero peak`);
      assert.ok(peakAt < Math.round(0.002 * RATE), `${name} side ${side}: peak delayed to sample ${peakAt}`);
    }
  }
});

test("all eleven rigs are deterministic by seed, cached, and distinct left to right", () => {
  for (const name of RIG_NAMES) {
    assert.ok(Object.hasOwn(CABINETS, name), `missing recipe ${name}`);
    const first = cabinet({ cab: name, rate: RATE, seed: 17 });
    const again = cabinet({ cab: name, rate: RATE, seed: 17 });
    const other = cabinet({ cab: name, rate: RATE, seed: 29 });
    const mono = cabinet({ cab: name, rate: RATE, seed: 17, sides: 1 });
    assert.equal(first.length, 2);
    assert.equal(mono.length, 1);
    assert.ok(first[0] instanceof Float32Array && first[1] instanceof Float32Array);
    assert.strictEqual(first[0], again[0], `${name}: equal asking reuses cached IR`);
    assert.deepEqual(first[0], mono[0], `${name}: sides:1 matches side 0`);

    let lrDiff = 0, seedDiff = 0;
    const n = Math.min(first[0].length, first[1].length, other[0].length);
    for (let i = 0; i < n; i++) {
      lrDiff = Math.max(lrDiff, Math.abs(first[0][i] - first[1][i]));
      seedDiff = Math.max(seedDiff, Math.abs(first[0][i] - other[0][i]));
    }
    assert.ok(lrDiff > 1e-3, `${name}: left and right must differ (got ${lrDiff})`);
    assert.ok(seedDiff > 1e-3, `${name}: different seeds must differ (got ${seedDiff})`);

    const load = impedance(name);
    assert.ok(load.note > 60 && load.note < 180 && load.q > 0 && load.peak > 0 && load.edge > 1000 && load.rise > 0, `${name}: valid impedance`);
  }
});

test("no response rings over -40 dB after its named time, and Box stays clean", () => {
  for (const name of RIG_NAMES) {
    for (const side of [0, 1]) {
      const box = new Box(RATE, { cab: name, seed: 11 }, side);
      const cut = Math.round(box.time * RATE), total = cut + Math.round(0.05 * RATE);
      const out = new Float64Array(total), block = new Float64Array(128);
      for (let at = 0; at < total; at += 128) {
        const n = Math.min(128, total - at);
        block.fill(0);
        if (at === 0) block[0] = 1;
        box.run(block, n);
        for (let i = 0; i < n; i++) {
          assert.ok(Number.isFinite(block[i]), `${name} side ${side}: NaN/Inf at ${at + i}`);
          out[at + i] = block[i];
        }
      }
      let earlyPeak = 0, latePeak = 0;
      for (let i = 0; i < Math.min(cut, out.length); i++) earlyPeak = Math.max(earlyPeak, Math.abs(out[i]));
      for (let i = cut; i < out.length; i++) latePeak = Math.max(latePeak, Math.abs(out[i]));
      const dropDb = 20 * Math.log10((earlyPeak + 1e-20) / (latePeak + 1e-20));
      assert.ok(dropDb > 40, `${name} side ${side}: only ${dropDb.toFixed(1)} dB below peak after ${box.time}s`);
    }
  }
});

test("no peak rises over 9 dB above its third-octave neighbours", () => {
  for (const name of RIG_NAMES) {
    for (const seed of [1, 7, 23]) {
      const [L, R] = cabinet({ cab: name, rate: RATE, seed });
      for (const [side, ir] of [[0, L], [1, R]]) {
        const n = ir.length, bins = (n >> 1) + 1, df = RATE / n;
        const re = new Float64Array(bins), im = new Float64Array(bins);
        realFft(n).forward(Float64Array.from(ir), re, im);
        const bandDb = THIRDS.map((fc) => {
          const lo = Math.max(1, Math.floor((fc * 2 ** (-1 / 6)) / df));
          const hi = Math.min(bins - 1, Math.ceil((fc * 2 ** (1 / 6)) / df));
          let sum = 0;
          for (let m = lo; m <= hi; m++) sum += re[m] * re[m] + im[m] * im[m];
          return 10 * Math.log10(sum / Math.max(1, hi - lo + 1) + 1e-24);
        });
        for (let i = 1; i < THIRDS.length - 1; i++) {
          const over = bandDb[i] - 0.5 * (bandDb[i - 1] + bandDb[i + 1]);
          assert.ok(over <= 9, `${name} seed=${seed} side=${side} ${THIRDS[i]}Hz: +${over.toFixed(2)} dB over neighbours`);
        }
      }
    }
  }
});
