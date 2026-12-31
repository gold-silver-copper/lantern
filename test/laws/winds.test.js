// What has to be true of whoever blows, woodwind or brass.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as winds from "../../players/winds.js";
import * as brass from "../../players/brass.js";
import { notes } from "../../music/index.js";
import { perform, song } from "../../music/song.js";
import { Renderer } from "../../engine/render.js";

const RATE = 48000;
/** Each with the lowest and highest note it is asked for. */
const ALL = {
  flute: [winds.flute, 60, 96], clarinet: [winds.clarinet, 50, 89], oboe: [winds.oboe, 58, 88], bassoon: [winds.bassoon, 34, 74], recorder: [winds.recorder, 65, 93],
  shakuhachi: [winds.shakuhachi, 62, 90], ney: [winds.ney, 57, 86], bansuri: [winds.bansuri, 52, 84], gaida: [(o) => winds.gaida({ drone: false, ...o }), 62, 82],
  horn: [brass.horn, 34, 77], trumpet: [brass.trumpet, 53, 84], trombone: [brass.trombone, 40, 74], tuba: [brass.tuba, 26, 62],
};
const s = (x) => Math.round(x * RATE);
/** Notes `[at, seconds, midi, more]` played by one of `of`: left and right. */
function sound(of, line, seconds, block = 128) {
  const inst = of.make({ rate: RATE, bpm: 120 }), n = s(seconds), [L, R] = [new Float32Array(n), new Float32Array(n)];
  const events = line.map(([at, long, midi, more]) => ({ f: s(at), n: s(long), midi, vel: 0.6, heat: 0.7, ...more }));
  inst.ready?.(events);
  let i = 0;
  for (const e of events) { while (i < e.f) { const to = Math.min(e.f, i + block); inst.run(L, R, i, to); i = to; } inst.note(e); }
  while (i < n) { const to = Math.min(n, i + block); inst.run(L, R, i, to); i = to; }
  return [L, R];
}
const rms = (x, a, b) => { let e = 0; for (let i = s(a); i < s(b); i++) e += x[i] * x[i]; return Math.sqrt(e / (s(b) - s(a))); };
/** Brightness: how much of it there is after a difference, for as much as there is. */
const bright = (x, a, b) => { let [d, e] = [0, 0]; for (let i = s(a) + 1; i < s(b); i++) { d += (x[i] - x[i - 1]) ** 2; e += x[i] ** 2; } return Math.sqrt(d / e); };
const each = (f) => { for (const [name, [make, low, high]] of Object.entries(ALL)) f(name, make, low, high); };

/**
 * Cents that a note is off `f` in the mean of the second and a half after `from`: how far the strongest of its first three
 * harmonics has turned against one that is in tune. (The tallest line of its spectrum would not do: under vibrato
 * the lines beside a harmonic are taller than the one it swings about.)
 */
function off(x, f, from = 0.6, hop = 0.002) {
  const wide = s(Math.max(0.03, 5 / f));
  const sine = (hertz, t) => { let [a, b] = [0, 0]; const w = (2 * Math.PI * hertz) / RATE, at = s(t) - (wide >> 1); for (let i = 0; i < wide; i++) { const y = x[at + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / wide)); a += y * Math.cos(w * (at + i)); b -= y * Math.sin(w * (at + i)); } return [Math.hypot(a, b), Math.atan2(b, a)]; };
  const k = [1, 2, 3].sort((a, b) => sine(b * f, from + 0.75)[0] - sine(a * f, from + 0.75)[0])[0];
  let [turned, last] = [0, sine(k * f, from)[1]];
  const hops = Math.round(1.5 / hop);
  for (let i = 1; i <= hops; i++) { const phase = sine(k * f, from + i * hop)[1], step = (phase - last) / (2 * Math.PI); turned += step - Math.round(step); last = phase; }
  return 1200 * Math.log2(1 + turned / (hops * hop) / (k * f));
}

test("all are in tune from their lowest note to their highest", () => each((name, make, low, high) => {
  const read = (midi, sharp = 0) => off(sound(make(), [[0, 2.2, midi + sharp / 100, { vel: 0.7 }]], 2.2)[0], 440 * 2 ** ((midi - 69) / 12));
  for (let midi = low; midi <= high; midi += 6) assert.ok(Math.abs(read(midi)) <= 6, `${name}: note ${midi} is ${read(midi)} cents off`);
  // (And one that is ten cents sharp is seen to be, high and low, whatever it sounds like.)
  for (const midi of [low, high]) { const seen = read(midi, 10) - read(midi); assert.ok(Math.abs(seen - 10) < 0.5, `${name}: note ${midi}, ten cents sharp, is read ${seen}`); }
}));

test("nothing clicks, nothing is no number, and it is silent when it is done", () => each((name, make, low, high) => {
  const m = Math.round((low + high) / 2);
  const line = [[0.1, 0.4, m], [0.5, 0.2, m + 2], [0.7, 0.2, m + 4], [0.9, 0.5, m + 4], [1.6, 0.05, m], [1.8, 0.5, low, { tone: "flutter" }], [2.4, 0.5, m, { tone: "fall" }], [3, 0.3, high, { vel: 1, hard: true }]];
  const [L, R] = sound(make(), line, 5.6);
  for (const x of [L, R]) for (let i = 1; i < x.length; i++) assert.ok(Math.abs(x[i]) < 2, `${name}: ${x[i]} at ${i / RATE}`);
  // A click is a jump that all of the note round it has none of: seen in what is left over 9 kHz of the third difference.
  const jolt = new Float32Array(L.length);
  for (let i = 3; i < L.length; i++) jolt[i] = Math.abs(L[i] - 3 * L[i - 1] + 3 * L[i - 2] - L[i - 3]);
  let whole = 0;
  for (const v of jolt) whole = Math.max(whole, v);
  // (Where each note begins or is let go there may be none that is not in the notes too.)
  for (const [at, long] of line) for (const edge of [at, at + long]) {
    let [here, by] = [0, 0];
    for (let i = s(edge) - 40; i < s(edge) + 40; i++) here = Math.max(here, jolt[i]);
    for (let i = s(edge) - 3000; i < s(edge) + 6000; i++) if (Math.abs(i - s(edge)) > 200) by = Math.max(by, jolt[i] ?? 0);
    assert.ok(here <= by * 1.6 + 1e-3, `${name}: a click at ${edge} s, ${here} by ${by}`);
  }
  assert.ok(rms(L, 5.2, 5.6) < 1e-5, `${name} still sounds: ${rms(L, 5.2, 5.6)}`);
}));

test("harder is louder and brighter, and speaks sooner", () => each((name, make, low, high) => {
  if (name === "gaida") return;
  const m = Math.round(low + (high - low) * 0.4);
  const [[p], [f]] = [0.3, 0.95].map((vel) => sound(make(), [[0, 1.5, m, { vel }]], 1.6));
  assert.ok(rms(f, 0.5, 1.4) > rms(p, 0.5, 1.4) * 1.5, `${name} is louder`);
  assert.ok(bright(f, 0.5, 1.4) > bright(p, 0.5, 1.4) * 1.03, `${name}: ${bright(p, 0.5, 1.4)} and ${bright(f, 0.5, 1.4)}`);
  const speaks = (x) => { const top = rms(x, 0.6, 1.2); let t = 0; while (rms(x, t, t + 0.01) < top * 0.5) t += 0.002; return t; };
  assert.ok(speaks(f) < speaks(p), `${name} speaks after ${speaks(f)} and ${speaks(p)} s`);
}));

test("notes that touch are slurred where they are short, and tongued where they are long, hard or the same", () => each((name, make, low, high) => {
  if (name === "gaida") return;
  const m = Math.round((low + high) / 2);
  // How far the sound falls between two notes, for how loud they are.
  const dip = (long, next, more) => { const [x] = sound(make(), [[0, long, m], [long, long, next, more]], 2 * long + 0.2); let least = 1; for (let t = long - 0.01; t < long + 0.05; t += 0.002) least = Math.min(least, rms(x, t, t + 0.012)); return least / rms(x, long - 0.1, long - 0.02); };
  const slurred = dip(0.25, m + 2);
  assert.ok(slurred > 0.4, `${name}: slurred, ${slurred} is left`);
  for (const [why, d] of [["long", dip(0.8, m + 2)], ["hard", dip(0.25, m + 2, { hard: true })], ["the same", dip(0.25, m)]]) assert.ok(d < slurred * 0.8, `${name}, ${why}: ${d} is left, ${slurred} slurred`);
  const long = dip(0.8, m + 2);
  const [x] = sound(make(), [[0, 0.8, m, { slide: true }], [0.8, 0.8, m + 2]], 1.8);
  let least = 1;
  for (let t = 0.79; t < 0.85; t += 0.002) least = Math.min(least, rms(x, t, t + 0.012));
  assert.ok(least / rms(x, 0.7, 0.78) > long, `${name}: a slide is slurred however long`);
}));

test("no two notes are the same, the same line is, and it does not matter how it is cut", () => each((name, make, low) => {
  const line = Array.from({ length: 4 }, (_, i) => [i * 0.3, 0.2, low + 9]);
  const [[a], [b], [c]] = [sound(make(), line, 1.4), sound(make(), line, 1.4), sound(make(), line, 1.4, 61)];
  assert.deepEqual(a, b);
  let worst = 0;
  for (let i = 0; i < a.length; i++) worst = Math.max(worst, Math.abs(a[i] - c[i]));
  assert.ok(worst < 3e-5, `${name}: cut otherwise it is ${worst} off`);
  let off = 0;
  for (let i = 0; i < s(0.2); i++) off += Math.abs(a[i] - a[i + s(0.3)]);
  assert.ok(off > 1, `${name} says a note twice alike`);
}));

test("a chord is as many players, and an ensemble is wide", () => {
  for (const make of [brass.horn, winds.flute]) {
    const chord = [55, 60, 64, 67].map((m) => [0, 1, m + 5]);
    const [one] = sound(make(), [chord[0]], 1.2), [all] = sound(make(), chord, 1.2);
    assert.ok(rms(all, 0.4, 0.9) > rms(one, 0.4, 0.9) * 1.5);
    const [L, R] = sound(make({ ensemble: true }), chord, 1.2);
    const side = L.map((v, i) => v - R[i]);
    assert.ok(rms(side, 0.4, 0.9) > rms(L, 0.4, 0.9) * 0.3, "it has sides");
    const [l, r] = sound(make(), chord, 1.2);
    assert.deepEqual(l, r);
  }
});

test("a gaida never stops for a repeated note, and its drone goes on under a rest", () => {
  const [x] = sound(winds.gaida(), [[0, 0.3, 69], [0.3, 0.3, 69], [0.9, 0.3, 71], [2.2, 0.5, 69]], 4.8);
  let least = 1;
  for (let t = 0.15; t < 2.6; t += 0.01) least = Math.min(least, rms(x, t, t + 0.03));
  assert.ok(least > rms(x, 0.1, 0.28) * 0.1, `${least} is left`);
  assert.ok(rms(x, 4.6, 4.8) < 1e-4, "and it ends");
});

test("in a song the softest first note is heard, of one or of many", () => each((name, make) => {
  for (const ensemble of name === "gaida" ? [false] : [false, true]) {
    const x = { ...make({ ensemble }), room: -60, echo: -60 };
    const made = song({ bpm: 120, key: "e minor", players: { x } }, function* () { yield { bars: 1, heat: 0, x: notes`1:2 -:2`.loud(0.6) }; });
    const [L, R] = [new Float32Array(RATE), new Float32Array(RATE)];
    new Renderer(perform(made), made).fill(L, R);
    assert.ok(rms(L, 0.4, 0.9) > 1e-3, `${name}${ensemble ? ", many" : ""}: ${rms(L, 0.4, 0.9)}`);
  }
}));

test("a gesture does what it says, and only one of them moves the pitch", () => {
  const asked = (make, midi, how) => sound(make(), [[0, 2.2, midi, { how: Object.fromEntries(Object.entries(how).map(([g, v]) => [g, { points: [v].flat(), from: 0, to: 1 }])) }]], 2.4)[0];
  for (const [make, midi] of [[winds.flute, 74], [winds.clarinet, 62], [winds.oboe, 70], [brass.horn, 58], [brass.trombone, 53]]) {
    const f = 440 * 2 ** ((midi - 69) / 12), [soft, hard] = [-1, 1].map((force) => asked(make, midi, { force })), name = `note ${midi}`;
    assert.ok(rms(hard, 0.8, 2) > 1.5 * rms(soft, 0.8, 2) && bright(hard, 0.8, 2) > bright(soft, 0.8, 2), `${name}: harder is louder and brighter`);
    const grows = asked(make, midi, { force: [-1, 1] });
    assert.ok(rms(grows, 1.6, 2.1) > 1.3 * rms(grows, 0.4, 0.9), `${name} grows while it sounds`);
    assert.ok(Math.abs(off(asked(make, midi, { pitch: 1 }), f * 2 ** (2 / 12))) <= 8, `${name} is two semitones up`);
    for (const g of Object.keys(make().can)) if (g !== "tone" && g !== "pitch") for (const v of [-1, 1]) assert.ok(Math.abs(off(asked(make, midi, { [g]: v }), f)) <= 6, `${name}, ${g} ${v}: ${off(asked(make, midi, { [g]: v }), f)} cents off`);
  }
  // (A bag blows as it blows.)
  assert.deepEqual(Object.keys(winds.gaida().can), ["pitch"]);
});

test("a wind ensemble spreads its partials and decorrelates its sides", () => {
  const spread = (x, midi, a, b) => {
    const f0 = 440 * 2 ** ((midi - 69) / 12), from = s(a), n = s(b - a);
    let [wSum, m1, m2] = [0, 0, 0];
    for (const k of [2, 3, 4]) for (let c = -56; c <= 56; c += 4) {
      const w = (2 * Math.PI * k * f0 * 2 ** (c / 1200)) / RATE;
      let [p, q] = [0, 0];
      for (let i = 0; i < n; i++) { const h = x[from + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)); p += h * Math.cos(w * i); q += h * Math.sin(w * i); }
      const e = p * p + q * q; wSum += e; m1 += e * c; m2 += e * c * c;
    }
    return Math.sqrt(Math.max(0, m2 / wSum - (m1 / wSum) ** 2));
  };
  for (const [name, make, midi] of [["horn", brass.horn, 60], ["flute", winds.flute, 74]]) {
    const [eL, eR] = sound(make({ ensemble: true }), [[0, 1.8, midi]], 1.9);
    const [oL] = sound(make(), [[0, 1.8, midi]], 1.9);
    const [es, os] = [spread(eL, midi, 0.5, 1.5), spread(oL, midi, 0.5, 1.5)];
    assert.ok(es > os * 1.15 && es > 4, `${name}: ensemble spread ${es.toFixed(1)} c vs solo ${os.toFixed(1)} c`);
    let [xy, xx, yy] = [0, 0, 0];
    for (let i = s(0.5); i < s(1.5); i++) { xy += eL[i] * eR[i]; xx += eL[i] ** 2; yy += eR[i] ** 2; }
    assert.ok(Math.abs(xy / Math.sqrt(xx * yy)) < 0.85, `${name}: ensemble L/R corr ${(xy / Math.sqrt(xx * yy)).toFixed(2)}`);
  }
});
