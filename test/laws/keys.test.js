// What has to be true of keyboards and organs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { clavinet, epiano, harpsichord, piano } from "../../players/keys.js";
import { accordion, bandoneon, organ, tonewheels } from "../../players/organs.js";
import { RATE, RINGS, bright, heard, off, rms, sine } from "./heard.js";

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const strings = { piano: piano(), harpsichord: harpsichord(), front: harpsichord({ stop: "front" }), full: harpsichord({ stop: "full" }), lute: harpsichord({ stop: "lute" }), clavinet: clavinet(), epiano: epiano({ tremolo: 0 }) };
const winds = { principal: organ("principal"), flute: organ("flute"), reed: organ("reed"), full: organ("full"), pedal: organ("pedal"), accordion: accordion(), bandoneon: bandoneon(), tonewheels: tonewheels({ spin: 0 }) };
const mono = ([L, R]) => L.map((v, i) => (v + R[i]) / 2);

test("keyboards are in tune over their range", () => {
  for (const [name, p] of Object.entries({ ...strings, ...winds })) for (const midi of name === "pedal" ? [36, 43, 55] : [36, 48, 60, 72, 84]) {
    if (name === "tonewheels" && midi < 48) continue; // (Its lowest wheels are an octave in.)
    const x = mono(heard(p, [{ midi, n: 2 * RATE }], 1.6)), f = hz(midi), [a, b] = name === "lute" ? [0.02, 0.5] : [0.4, 1.5], all = [1, 2].map((k) => sine(x, k * f, a, b));
    // (By the stronger of its first two; a piano is stretched, and an accordion's two reeds are apart.)
    const c = off(x, all[1] > all[0] ? 2 * f : f, a, b), most = name === "accordion" ? 7 : 6;
    assert.ok(Math.abs(c) <= most, `${name} ${midi} is ${c} cents off`);
  }
});

test("a string struck harder is louder and brighter; a jack and a pipe hardly know", () => {
  for (const [name, p] of Object.entries({ ...strings, ...winds })) {
    const [soft, hard] = [0.25, 1].map((vel) => mono(heard(p, [{ midi: 55, vel }], 0.6))), up = rms(hard, 0.05, 0.5) / rms(soft, 0.05, 0.5);
    if (["piano", "clavinet", "epiano"].includes(name)) assert.ok(up > 2.5 && bright(hard, 0, 0.2) > 1.1 * bright(soft, 0, 0.2), `${name}: ${up}`);
    else if (!["accordion", "bandoneon"].includes(name)) assert.ok(up < 1.3, `${name}: ${up}`);
  }
});

test("dampers: a key let go is still soon, unless the pedal is down; and all is silent in the end", () => {
  for (const [name, p] of Object.entries({ ...strings, ...winds })) {
    const x = mono(heard(p, [{ midi: 60, n: RATE / 2 }], 3.5));
    assert.ok(rms(x, 1.1, 1.3) < 0.03 * rms(x, 0.2, 0.45), `${name} rings on`);
    assert.ok(rms(x, 3, 3.5) < 1e-4, `${name} is not silent`);
  }
  for (const make of [piano, epiano]) {
    const x = mono(heard(make(), [{ midi: 48, n: RATE / 4, how: RINGS }, { midi: 67, at: 1.5, n: RATE / 4, how: RINGS }], 2.6));
    assert.ok(rms(x, 1.1, 1.4) > 0.15 * rms(x, 0.1, 0.25), "the pedal holds it");
    assert.ok(sine(x, hz(48), 2.1, 2.5) < 0.2 * sine(x, hz(48), 1, 1.4), "and lets it go for the next chord");
  }
});

test("nothing clicks: not a key let go, not one struck again, not a chord", () => {
  for (const [name, p] of Object.entries({ ...strings, ...winds })) {
    const events = [0, 4, 7, 12].flatMap((d) => [0, 0.21, 0.42].map((at) => ({ midi: 48 + d, at, n: RATE * 0.2, vel: 0.6 })));
    const [L] = heard(p, events, 1.6);
    for (const v of L) assert.ok(Number.isFinite(v) && Math.abs(v) < 8, `${name}: ${v}`);
    // As a key comes up the sound may only grow smoother: no step greater than while it was held.
    let [held, after] = [0, 0];
    for (let i = 0.5 * RATE; i < 0.6 * RATE; i++) held = Math.max(held, Math.abs(L[i] - 2 * L[i - 1] + L[i - 2]));
    for (let i = 0.62 * RATE; i < 0.7 * RATE; i++) after = Math.max(after, Math.abs(L[i] - 2 * L[i - 1] + L[i - 2]));
    assert.ok(after < 1.6 * held + 0.002, `${name}: ${after} after ${held}`);
  }
});

test("no two strokes are alike, and the same song sounds the same twice", () => {
  for (const [name, p] of Object.entries(strings)) {
    const one = (at) => heard(p, [{ midi: 60, at }], at + 0.3)[0].slice(at * RATE);
    const [a, b] = [one(0.5), one(0.75)];
    let apart = 0;
    for (let i = 0; i < a.length; i++) apart += (a[i] - b[i]) ** 2;
    assert.ok(Math.sqrt(apart / a.length) > 0.005 * rms(a, 0, 0.29), `${name} strikes twice alike`);
    assert.deepEqual(one(0.5), a);
  }
});

test("a key struck again while it rings has its top again", () => {
  for (const name of ["piano", "epiano", "harpsichord"]) {
    const x = mono(heard(strings[name], [{ midi: 48, n: 3 * RATE }, { midi: 48, at: 2.5 }], 2.8));
    const top = (a) => bright(x, a, a + 0.1) * rms(x, a, a + 0.1);
    assert.ok(top(2.5) > 0.6 * top(0), `${name}: ${top(0)}, then ${top(2.5)}`);
  }
});

test("a pipe's harmonics come at their own times, and its wind is never quite steady", () => {
  const x = mono(heard(organ("principal"), [{ midi: 48, n: 3 * RATE }], 3)), f = hz(48);
  const comes = (k) => { const full = sine(x, k * f, 1, 2); let t = 0; while (sine(x, k * f, t, t + 0.03) < 0.7 * full) t += 0.002; return t; };
  assert.ok(comes(1) > comes(4) + 0.004, `${comes(1)} and ${comes(4)}`);
  const swell = Array.from({ length: 40 }, (_, k) => 20 * Math.log10(sine(x, 5 * f, 0.6 + k * 0.05, 0.7 + k * 0.05))), mean = swell.reduce((a, b) => a + b) / 40;
  const by = Math.sqrt(swell.reduce((s, v) => s + (v - mean) ** 2, 0) / 40);
  assert.ok(by > 0.1 && by < 4, `${by} dB`);
});

test("the speaker takes its time to turn faster, and a stop there is not is told", () => {
  const [L] = heard(tonewheels({ spin: 1, ping: 0 }), [{ midi: 72, n: 4 * RATE }], 4);
  const swells = (a) => { const e = Array.from({ length: 100 }, (_, k) => rms(L, a + k / 100, a + (k + 1) / 100)); let n = 0; const mean = e.reduce((x, y) => x + y) / 100; for (let k = 1; k < 100; k++) if (e[k] > mean && e[k - 1] <= mean) n++; return n; };
  assert.ok(swells(2.8) >= 5 && swells(2.8) > swells(0), `${swells(0)} and ${swells(2.8)}`);
  assert.throws(() => organ("tuba").make({ rate: RATE }), /no stop "tuba"/);
  assert.throws(() => harpsichord({ stop: "x" }).make({ rate: RATE }), /no stop "x"/);
  assert.throws(() => tonewheels({ bars: "99" }).make({ rate: RATE }), /drawbars/);
});

test("felt, box, bellows and drawbars make it brighter; what is let out is louder too; and nothing of it is out of tune", () => {
  const asked = (p, name, v) => mono(heard(p, [{ midi: 60, n: 1.5 * RATE, how: { [name]: { points: [v, v], from: 0, to: 1 } } }], 1.5));
  for (const [name, gesture] of [["piano", "bright"], ["tonewheels", "bright"], ["tonewheels", "force"], ["principal", "force"], ["reed", "force"], ["full", "force"], ["accordion", "force"], ["bandoneon", "force"]]) {
    const p = strings[name] ?? winds[name], [dark, usual, edge] = [-1, 0, 1].map((v) => asked(p, gesture, v)), up = rms(edge, 0.2, 1.4) / rms(dark, 0.2, 1.4);
    assert.ok(bright(edge, 0.02, 1) > 1.1 * bright(dark, 0.02, 1), `${name} ${gesture} is no brighter`);
    assert.ok(gesture === "force" ? up > 2 && up < 6 : up > 0.6 && up < 1.7, `${name} ${gesture}: ${up} times as loud`);
    for (const x of [dark, edge]) assert.ok(Math.abs(off(x, hz(60), 0.4, 1.4) - off(usual, hz(60), 0.4, 1.4)) <= 2, `${name} ${gesture} moves its pitch`);
  }
});
