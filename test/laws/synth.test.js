// The synthesisers: what a hand on them does.
import { test } from "node:test";
import assert from "node:assert/strict";
import { grooved } from "../../music/groove.js";
import { hits } from "../../music/phrase.js";
import { temper } from "../../music/play.js";
import { random } from "../../music/random.js";
import * as PLAYERS from "../../players/index.js";
import { Half } from "../../players/dsp.js";
import { Diode } from "../../players/synth.js";
import { RATE, bright, heard, off, rms, sine } from "./heard.js";

const { acid, bell, drone, haze, lead, pad, pluck, reese, siren, stab, sub808, supersaw, sweeps } = PLAYERS;
/** Every one, and each kind of whoever has kinds. */
const ALL = {
  acid: acid(), "acid square": acid({ wave: "square" }), drone: drone(), lead: lead(), "lead square": lead({ shape: "square", drive: 1.6 }), pad: pad(), pluck: pluck(), reese: reese(), sub808: sub808(), supersaw: supersaw(),
  ...Object.fromEntries(Object.entries({ bell: [bell, "glass dark cow"], haze: [haze, "warm air dark strings glass"], siren: [siren, "dub air rave"], stab: [stab, "rave hoover organ brass"] }).flatMap(([name, [make, kinds]]) => kinds.split(" ").map((kind) => [`${name} ${kind}`, make(kind)]))),
};
/**
 * How loud the loudest is that belongs to no partial of `f`, against the loudest of all (dB), up to 16 kHz and from `at` seconds on:
 * what is no further off a partial than `wide` of its pitch and 15 Hz belongs to it.
 */
function strange(x, f, at, wide) {
  const n = 65536, re = new Float64Array(n), im = new Float64Array(n), from = Math.round(at * RATE);
  for (let i = 0; i < n; i++) { const t = (2 * Math.PI * i) / n; re[i] = x[from + i] * (0.35875 - 0.48829 * Math.cos(t) + 0.14128 * Math.cos(2 * t) - 0.01168 * Math.cos(3 * t)); }
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
  for (let half = 1; half < n; half *= 2) for (let k = 0; k < half; k++) {
    const c = Math.cos((Math.PI * k) / half), s = -Math.sin((Math.PI * k) / half);
    for (let i = k; i < n; i += 2 * half) { const j = i + half, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b; }
  }
  let [own, other] = [0, 0];
  for (let i = 1; i < (16000 / RATE) * n; i++) {
    const hz = (i * RATE) / n, near = Math.max(1, Math.round(hz / f)) * f, p = re[i] ** 2 + im[i] ** 2;
    if (Math.abs(hz - near) <= near * wide + 15) own = Math.max(own, p); else other = Math.max(other, p);
  }
  return 10 * Math.log10(other / own);
}
const pitch = (midi) => 440 * 2 ** ((midi - 69) / 12), steady = (v) => ({ points: [v, v], from: 0, to: 1 });

test("whatever a synthesiser says can be asked of it is heard, and nothing asked is nothing changed", () => {
  const wrong = [], plays = (p, how, hit) => heard(p, [{ midi: 45, n: 1.5 * RATE, how, hit }], 1.6)[0], strokes = ["rise", "fall", "boom"].map((hit) => [`sweeps ${hit}`, sweeps(), hit]);
  for (const [name, p, hit] of [...Object.entries(ALL), ...strokes]) {
    const plain = plays(p, undefined, hit), names = Object.keys(p.can ?? {}).filter((g) => !["rate", "ratio", "into"].includes(g));
    assert.ok(names.length, `${name} can be asked for nothing`);
    assert.deepEqual(plays(p, Object.fromEntries(names.map((g) => [g, steady(0)])), hit), plain, name);
    for (const g of names) {
      const it = plays(p, { [g]: steady(1) }, hit);
      if (!it.every(Number.isFinite) || !it.some((y, i) => Math.abs(y - plain[i]) > 1e-3)) wrong.push(`${name}: ${g}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test("only radio lifts the top as it opens and takes it back as it closes", (t) => {
  // Give each mouth the same high tone out of the clip, so detuning and vowels cannot colour it.
  const phase = new WeakMap();
  const tone = t.mock.method(Half.prototype, "run", function () {
    const i = (phase.get(this) ?? 0) + 1; phase.set(this, i);
    return Math.sin(i * Math.PI / 3);
  });
  for (const kind of "deep wub yoi growl bark talk horn hollow metal radio water grind pluck colour tear".split(" ")) {
    const [x] = heard(PLAYERS.wobble(kind, { sub: 0 }), [{ midi: 36, wob: 5 }], 0.1);
    const up = rms(x, 0.025, 0.035), down = rms(x, 0.075, 0.085);
    assert.ok(kind === "radio" ? up > 3 * down : Math.abs(up - down) < 1e-4, `${kind}: ${up} and ${down}`);
    tone.mock.resetCalls();
  }
});

test("a long 808 settles onto the written note even at full level", () => {
  const [x] = heard(sub808({ ring: 4, grit: 0 }), [{ midi: 33, vel: 1, n: 2 * RATE }], 2);
  assert.ok(Math.abs(off(x, 55, 0.4, 1.8)) <= 2);
});

test("hard drive leaves nothing loud between the partials of either bass", () => {
  for (const [name, bass] of [["808", sub808({ ring: 4, drive: 3.5 })], ["reese", reese({ drive: 5.5, detune: 0, open: 1400 })]]) {
    const [x] = heard(bass, [{ midi: 76, vel: 1, how: { grit: steady(1) }, n: 3 * RATE }], 3);
    const other = strange(x, pitch(76), 0.55, 0.002);
    assert.ok(other < -70, `${name}: ${other.toFixed(1)} dB beside its partials`);
  }
});

test("the beating of a reese stays above its sub", () => {
  const [l, r] = heard(reese(), [{ midi: 28, n: 6 * RATE }], 6);
  const mid = l.map((x, i) => (x + r[i]) / 2);
  const strength = Array.from({ length: 10 }, (_, i) => sine(mid, pitch(28), 0.4 + i / 2, 0.9 + i / 2));
  assert.ok(Math.min(...strength) > 0.8 * Math.max(...strength), `${strength}`);
});

test("the silver box plays its note and nothing else, however far its resonance is turned up", () => {
  for (const f of [250, 700, 2000, 6000]) {
    const ladder = new Diode(2 * RATE), x = new Float32Array(2 * RATE);
    ladder.set(f, 1);
    for (let i = 0; i < x.length; i++) x[i] = ladder.run(i < 48 ? 1 : 0);
    assert.ok(rms(x, 1.9, 2) < 1e-4 * rms(x, 0, 0.01), `left alone at ${f} Hz it sings`);
    const at = (r) => sine(x, (f * r) / 2, 0.001, 0.2);
    assert.ok(at(1) > at(0.8) && at(1) > at(1.25), `its peak is not at ${f} Hz`);
  }
  for (const wave of ["saw", "square"]) for (const res of [0.5, 0.82, 1]) {
    const [x] = heard(acid({ wave, res, env: 0, open: 900 }), [{ midi: 45, n: 2 * RATE }], 2), other = strange(x, pitch(45), 0.5, 0.002);
    assert.ok(other < -45, `${wave} at ${res}: ${other.toFixed(0)} dB beside its partials`);
  }
});

test("its filter is swept over bars, and accents that come close together climb", () => {
  const line = (how, hard) => Array.from({ length: 16 }, (_, i) => ({ midi: 45, at: i / 4, n: 0.2 * RATE, hard, how: how && { open: { points: [-1, 1], from: i / 16, to: (i + 1) / 16 } } }));
  const edge = (x, i, long = 0.2) => bright(x, i / 4 + 0.01, i / 4 + long), [swept] = heard(acid(), line(true), 4), [plain] = heard(acid(), line(false), 4);
  assert.ok(edge(swept, 15) > 2 * edge(swept, 0), `${edge(swept, 0)} to ${edge(swept, 15)}`);
  assert.ok(edge(plain, 15) < 1.2 * edge(plain, 1), "nobody moved it");
  const [close] = heard(acid({ env: 0.2 }), [0, 1, 2, 3].map((i) => ({ midi: 45, at: i / 10, n: 0.09 * RATE, hard: true })), 0.5);
  assert.ok(bright(close, 0.33, 0.38) > 1.03 * bright(close, 0.03, 0.08), "the fourth is no higher than the first");
});

test("what a saw of 2 kHz folds back lies 60 dB under it, a haze's 54", () => {
  const wrong = [];
  for (const [name, p, wide] of [["acid", acid({ env: 0, open: 6000, res: 0.3 }), 0.002], ["lead", lead(), 0.02], ["lead square", lead({ shape: "square" }), 0.02], ["pad", pad(), 0.015], ["haze warm", haze("warm"), 0.015]]) {
    // (Under a haze lies its octave, and what is of that belongs to it.)
    const [x] = heard(p, [{ midi: 95, n: 3 * RATE }], 3), other = strange(x, pitch(95) / (name === "haze warm" ? 2 : 1), 1, wide);
    // (Its last 5 dB nobody hears under a chord: a haze is a bed, and plays no 2 kHz.)
    if (!(other < (name === "haze warm" ? -54 : -60))) wrong.push(`${name}: ${other.toFixed(0)} dB`);
  }
  assert.deepEqual(wrong, []);
});

test("no two notes are alike, none is out of tune, and the same song sounds the same twice", () => {
  const wrong = [];
  const { "haze glass": glass, "haze warm": warm, "stab brass": brass, "stab hoover": hoover } = ALL;
  for (const [name, p] of Object.entries({ glass, warm, brass, hoover, drone: drone(), lead: lead(), pad: pad() })) {
    const one = (at) => heard(p, [{ midi: 57, at }], at + 0.5)[0].slice(at * RATE), first = one(0);
    assert.deepEqual(one(0), first, name);
    if (!one(1).some((y, i) => Math.abs(y - first[i]) > 1e-2)) wrong.push(`${name} plays the same note twice`);
  }
  // (Where one oscillator is the note, each time; where several beat, in the mean. With both ears: who is low stands on the left, who is high on the right.)
  const both = ([l, r]) => l.map((v, i) => v + r[i]);
  for (const [name, p, each] of [["lead alone", lead({ voices: 1 }), true], ["glass", glass, true], ["lead", lead(), false], ["pad", pad(), false], ["warm", warm, false]]) {
    const all = [0, 1, 2, 3, 4, 5, 6, 7].map((at) => off(both(heard(p, [{ midi: 69, at, n: 1.5 * RATE }], at + 1.3)).slice(at * RATE), 440));
    if (!(Math.abs(all.reduce((a, c) => a + c, 0) / 8) <= 6 && (!each || all.every((c) => Math.abs(c) <= 6)))) wrong.push(`${name}: ${all} cents`);
  }
  assert.deepEqual(wrong, []);
});

test("a sweep is no drummer's: it lands where it is written, as loud as it is written", () => {
  const line = hits({ rise: "----x-----------", boom: "--------X-x-----", fall: "--------x-------" });
  assert.equal(grooved(line, { can: sweeps().can, who: temper(random("sweeps")), rand: random("sweeps") }), line);
});
