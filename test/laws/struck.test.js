// What has to be true of whatever is struck.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as play from "../../players/struck.js";
import { RATE, bright, heard, off, rms } from "./heard.js";

const hz = (m) => 440 * 2 ** ((m - 69) / 12);

const all = { marimba: [45, 60, 84], vibraphone: [53, 65, 84], glockenspiel: [79, 90, 103], xylophone: [65, 77, 96], balafon: [48, 60, 76], musicbox: [60, 80, 96], steelpan: [60, 72, 84], churchbell: [40, 55, 72], bowl: [48, 60, 76], bonang: [60, 72, 80], saron: [60, 72, 90], kempul: [45, 52, 62], gong: [36, 48, 60], tubular: [60, 67, 77] };

test("what is struck is in tune over its range", () => {
  for (const [name, notes] of Object.entries(all)) for (const midi of notes) {
    if (name === "saron" || name === "bonang") continue; // (Two of each, tuned apart on purpose.)
    const times = name === "tubular" ? 2.004 : 1, [L, R] = heard(play[name](name === "vibraphone" ? { motor: 0 } : {}), [{ midi, vel: 0.5, n: 2 * RATE }], 1.2);
    const c = off(L.map((v, i) => v + R[i]), hz(midi) * times, 0.05, 1.15);
    assert.ok(Math.abs(c) <= 6, `${name} ${midi} is ${c} cents off`);
  }
});

test("a harder stroke is louder and brighter, and no two are the same", () => {
  for (const [name, [, midi]] of Object.entries(all)) {
    const one = (vel, at = 0) => heard(play[name](), [{ midi, vel, at }], at + 0.4)[0].subarray(Math.round(at * RATE));
    const [soft, hard] = [one(0.25), one(1)];
    assert.ok(rms(hard, 0, 0.3) > 2 * rms(soft, 0, 0.3), `${name} is louder`);
    assert.ok(bright(hard, 0, 0.1) > 1.02 * bright(soft, 0, 0.1), `${name} is brighter: ${bright(soft, 0, 0.1)} and ${bright(hard, 0, 0.1)}`);
    const [a, b] = [one(0.7, 0.5), one(0.7, 0.75)];
    let apart = 0;
    for (let i = 0; i < 9000; i++) apart += (a[i] - b[i]) ** 2;
    assert.ok(Math.sqrt(apart / 9000) > 0.01 * rms(a, 0, 0.18), `${name} strikes twice alike`);
    assert.deepEqual(one(0.7, 0.5), a, `${name} is the same song twice`);
  }
});

test("a bar struck again goes on ringing, without a click, and is silent in the end", () => {
  for (const name of [...Object.keys(all), "tamtam"]) {
    const midi = all[name]?.[1] ?? 38, make = play[name], trim = 10 ** (make().trim / 20);
    const [L, R] = heard(make(), Array.from({ length: 12 }, (_, k) => ({ midi, at: k * 0.09, n: RATE / 12, vel: 0.5 + 0.04 * k })), 2);
    for (const v of [...L, ...R]) assert.ok(Number.isFinite(v) && Math.abs(v * trim) < 3, `${name}: ${v * trim}`);
    const [one] = heard(make({ ring: 0.05 }), [{ midi, n: RATE / 4 }], 4);
    assert.ok(rms(one, 3.5, 4) < 1e-4, `${name} still sounds`);
  }
});

test("a bar struck again while it rings has its top again", () => {
  for (const name of ["marimba", "vibraphone", "churchbell", "tubular"]) {
    const midi = all[name][1], [x] = heard(play[name]({ motor: 0, pedal: true }), [{ midi, n: 3 * RATE }, { midi, at: 2.5 }], 2.8);
    const top = (a) => bright(x, a, a + 0.1) * rms(x, a, a + 0.1);
    assert.ok(top(2.5) > 0.6 * top(0), `${name}: ${top(0)}, then ${top(2.5)}`);
  }
});

test("a vibraphone is damped when its key is over, and not with its pedal", () => {
  const [short, long] = [false, true].map((pedal) => heard(play.vibraphone({ pedal, motor: 0 }), [{ midi: 65, n: RATE / 2 }], 1.2)[0]);
  assert.ok(rms(short, 0.9, 1.1) < 0.01 * rms(short, 0.2, 0.4));
  assert.ok(rms(long, 0.9, 1.1) > 0.4 * rms(long, 0.2, 0.4));
  // Its motor lets the note out so many times a second.
  const [x] = heard(play.vibraphone({ motor: 5, pedal: true }), [{ midi: 65 }], 2.4);
  const swell = Array.from({ length: 200 }, (_, k) => rms(x, 0.2 + k / 100, 0.21 + k / 100)), mean = swell.reduce((a, b) => a + b) / 200;
  const turns = (f) => Math.hypot(...[Math.cos, Math.sin].map((g) => swell.reduce((s, v, k) => s + (v - mean) * g((2 * Math.PI * f * k) / 100), 0)));
  assert.ok(turns(5) > 2 * turns(3) && turns(5) > 2 * turns(8));
});

test("a tam-tam of any size rings however it is struck, a beater that leaves at once included", () => {
  for (let midi = 33; midi <= 52; midi++) for (const vel of [0.2, 0.5, 0.8, 1]) {
    const [x] = heard(play.tamtam(), [{ midi, vel }], 0.5), loud = rms(x, 0.2, 0.5);
    assert.ok(loud > 0.005 && loud < 3, `${midi} at ${vel}: ${loud}`);
  }
});

test("a tam-tam struck hard comes alight after the stroke, and struck softly only hums", () => {
  const top = (vel, a, b) => { const [x] = heard(play.tamtam(), [{ midi: 40, vel }], 1.2); const y = Float64Array.from(x); for (let k = 0; k < 4; k++) { let [was, z] = [0, 0]; for (let i = 0; i < y.length; i++) { z = 0.75 * (z + y[i] - was); was = y[i]; y[i] = z; } } return rms(y, a, b); };
  // (Over 2.5 kHz, and steeply: a little of the loud low modes would hide what is up there.)
  assert.ok(top(1, 0.3, 0.6) > 1.1 * top(1, 0.03, 0.09), "it climbs");
  assert.ok(top(1, 0.3, 0.6) > 12 * top(0.25, 0.3, 0.6), "more than by its force");
});

test("a harder head is brighter, and hardly louder; and none is there to choose for a pin, a clapper or a log", () => {
  for (const name of Object.keys(all)) {
    const { can } = play[name]();
    if (["musicbox", "churchbell", "templebell"].includes(name)) { assert.equal(can, undefined, name); continue; }
    const [soft, hard] = [-1, 1].map((v) => heard(play[name](), [{ midi: all[name][1], n: RATE, how: { bright: { points: [v], from: 0, to: 1 } } }], 0.5)[0]), up = rms(hard, 0, 0.5) / rms(soft, 0, 0.5);
    assert.ok(bright(hard, 0, 0.3) > 1.1 * bright(soft, 0, 0.3), `${name} is no brighter`);
    assert.ok(up > 0.6 && up < 3, `${name}: ${up} times as loud`);
  }
});
