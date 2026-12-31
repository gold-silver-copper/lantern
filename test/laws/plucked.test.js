// What has to be true of guitars and all that is plucked.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CABINETS } from "../../players/cabinet.js";
import { RIGS, String_, bass, clean, guitar } from "../../players/guitar.js";
import * as plucked from "../../players/plucked.js";
import { level } from "../level.js";
import { direct } from "../lab/amp.js";
import { AMPS, STROKES, apart, between, strummed } from "../lab/heavy-sounds.js";

const RATE = 48000, hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const { harp, nylon, steel, lute, oud, koto, kora, kanun, tambura, sitar, tanpura } = plucked;
const BOXES = { harp, nylon, steel, lute, oud, koto, kora, kanun, tambura, sitar, tanpura };
const KINDS = ["thall", "wall", "black", "doom", "crunch", ...AMPS.now, "lead"];
const AMPED = Object.fromEntries(KINDS.map((k) => [k, (strip) => guitar(k, strip)]));
const ALL = { ...BOXES, ...AMPED, bass, clean };
/** Events (`at` and `long` in seconds) as a player plays them, dry. */
function play(of, events, seconds, bpm = 120) {
  const inst = of.make({ rate: RATE, bpm }), n = Math.round(seconds * RATE), L = new Float32Array(n), R = new Float32Array(n);
  const all = events.map(({ at = 0, long = 1, ...e }) => ({ f: Math.round(at * RATE), n: Math.round(long * RATE), vel: 0.8, heat: 0.8, ...e }));
  inst.ready?.(all);
  const cuts = [...new Set([0, n, ...all.map((e) => e.f), ...Array.from({ length: Math.ceil(n / 128) }, (_, i) => i * 128)])].sort((a, b) => a - b);
  cuts.forEach((from, i) => { for (const e of all) if (e.f === from) inst.note(e); if (cuts[i + 1] > from) inst.run(L, R, from, cuts[i + 1]); });
  return [L, R];
}
const mono = ([L, R]) => L.map((v, i) => (v + R[i]) / 2);
const rms = (x, a, b) => { let s = 0; for (let i = Math.round(a * RATE); i < Math.round(b * RATE); i++) s += x[i] ** 2; return Math.sqrt(s / ((b - a) * RATE)); };
const db = (x) => 20 * Math.log10(x + 1e-12);
/** Cents a note is off, by where its first partials are strongest together. */
function off(x, f, from, to, stiff = 0) {
  const a = Math.round(from * RATE), n = Math.round((to - from) * RATE);
  let [best, at] = [0, 0];
  for (let c = -80; c <= 80; c += 2) {
    let power = 0;
    for (const k of [1, 2, 3]) {
      const w = (2 * Math.PI * k * f * 2 ** (c / 1200) * Math.sqrt((1 + stiff * k * k) / (1 + stiff))) / RATE;
      let [p, q] = [0, 0];
      for (let i = 0; i < n; i += 2) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n); p += x[a + i] * h * Math.cos(w * i); q += x[a + i] * h * Math.sin(w * i); }
      power += p * p + q * q;
    }
    if (power > best) [best, at] = [power, c];
  }
  return at;
}
/** How bright: the mean speed of the wave against its size, Hz. */
const bright = (x, a, b) => { let [d, s] = [0, 0]; for (let i = Math.round(a * RATE) + 1; i < b * RATE; i++) { d += (x[i] - x[i - 1]) ** 2; s += x[i] ** 2; } return (Math.sqrt(d / s) * RATE) / (2 * Math.PI); };

test("the wire speaks along its length on the stroke, not throughout the note", () => {
  const heard = (axial) => {
    const s = new String_(RATE, 9), x = new Float64Array(720);
    s.pluck({ f: 50, length: 0.7, axial, winding: 0.0004, vel: 1, ring: 6 });
    s.add(x, 0, x.length);
    return x;
  };
  const a = heard(2800), b = heard(3600);
  assert.notDeepEqual(a.slice(0, 96), b.slice(0, 96));
  assert.deepEqual(a.slice(480), b.slice(480));
});

test("only a low string that reaches the fret clanks, and the fret cannot give it energy", () => {
  const pluck = (travel) => {
    const s = new String_(RATE, 3), x = new Float64Array(960);
    s.pluck({ f: 50, vel: 1, pick: 0.1, pickup: 0, length: 0.7, winding: 0.0006, ring: 6, travel });
    s.add(x, 0, x.length);
    return x;
  };
  const clear = pluck(0), grazes = pluck(0.002);
  assert.deepEqual(pluck(0.0005), clear);
  assert.deepEqual(grazes.slice(0, 32), clear.slice(0, 32));
  assert.ok(rms(grazes, 0, 0.02) < rms(clear, 0, 0.02));
});

test("the bass thumb reaches the fret, a light finger clears it, and a slide is not struck twice", (t) => {
  const note = (vel, tone) => mono(play(bass({ grit: 0 }), [{ midi: 28, vel, tone, slide: true, long: 0.2 }, { midi: 31, at: 0.2 }], 0.5));
  const thumb = note(1, "slap"), soft = note(0.3), middle = note(0.8);
  const pluck = String_.prototype.pluck;
  const stopped = t.mock.method(String_.prototype, "pluck", function (how) { pluck.call(this, { ...how, travel: 0 }); });
  const clear = note(1, "slap");
  assert.equal(stopped.mock.callCount(), 1);
  assert.deepEqual(soft, note(0.3, "slap"));
  assert.deepEqual(middle, note(0.8, "slap"));
  assert.ok(rms(thumb.map((v, i) => v - clear[i]), 0, 0.04) > 0.01);
  assert.ok(bright(thumb, 0, 0.04) > bright(soft, 0, 0.04));
});

test("a trace of grit keeps the full direct bass", () => {
  const hear = (grit) => mono(play(bass({ grit, pick: true }), [{ midi: 33 }], 0.4));
  const clean = hear(0), almost = hear(1e-5);
  assert.ok(rms(almost.map((v, i) => v - clean[i]), 0, 0.4) < 1e-4);
});

test("a close chord uses two different wires and a stopped string stiffens with the square of shortening", (t) => {
  const heard = [], pluck = String_.prototype.pluck;
  t.mock.method(String_.prototype, "pluck", function (how) { heard.push([this, how]); pluck.call(this, how); });
  play(guitar("black", { pan: -0.7 }), [{ midi: 33 }, { midi: 40, at: 0.2 }, { midi: 43, at: 0.2 }], 0.5);
  const [[a, open], [b, stopped], [c]] = heard;
  assert.equal(a, b); assert.notEqual(b, c);
  assert.ok(open.winding > 0 && stopped.length < open.length);
  assert.ok(Math.abs(stopped.stiff / open.stiff - (open.length / stopped.length) ** 2) < 1e-6);
});

test("the pitch lift goes with the energy left in the wire", () => {
  const lift = (palm) => {
    const s = new String_(RATE, 3), x = new Float64Array(12000);
    s.pluck({ f: hz(28), length: 0.7, vel: 1, sharp: 0.004, palm, ring: 6 });
    for (let i = 0; i < x.length; i += 32) { s.press(palm); s.move(32, 0.03); s.add(x, i, i + 32); }
    // Hold the last measured energy steady while the tension settles.
    const left = s.energy / s.begin;
    s.move(12 * s.n, 0.03);
    assert.ok(Math.abs(s.stretch - left) < 1e-5, `lift ${s.stretch} at ${left} of the initial energy`);
    return s.stretch;
  };
  assert.ok(lift(0.9) < lift(0));
});

test("a humbucker cancels both the reflection at its centre and the wave between its coils", () => {
  // A ten-sample wave cancels at the centre (50 samples round trip); a sixteen-sample one across the coils (eight samples).
  for (const period of [10, 16, 23]) {
    const s = new String_(RATE, 3), x = new Float64Array(240);
    s.pluck({ f: 100, vel: 1, ring: 6, pickup: 50 / 480, coils: 8 / 480 });
    let at = 0;
    s.struck = () => Math.sin(2 * Math.PI * at++ / period);
    s.add(x, 0, x.length);
    const peak = Math.max(...x.slice(60).map(Math.abs));
    assert.ok(period === 23 ? peak > 0.1 : peak < 1e-6, `${period} samples: ${peak}`);
  }
  const riff = [{ midi: 40, long: 0.5 }];
  assert.notDeepEqual(...[300, 1000].map((cable) => play(guitar("crunch", { rig: { cable } }), riff, 0.5)[0]));
});

test("a string is in tune down to the lowest a riff has", () => {
  for (const midi of [26, 30, 35, 40, 52, 64, 76]) for (const palm of [0, 0.75]) for (const stiff of [0, 1e-4]) {
    const s = new String_(RATE, 3), x = new Float64Array(palm ? 24000 : 96000);
    s.pluck({ f: hz(midi), vel: 0.8, palm, ring: 6, bright: 0.6, stiff });
    for (let i = 0; i < x.length; i += 64) s.add(x, i, i + 64);
    const cents = off(x, hz(midi), 0, x.length / RATE, stiff);
    assert.ok(Math.abs(cents) <= 6, `note ${midi}, palm ${palm}, stiff ${stiff}: ${cents} cents`);
  }
});

test("every instrument is in tune, sound, and silent when it is done", () => {
  for (const [name, make] of Object.entries(ALL)) for (const midi of name === "lead" ? [57, 69] : name in BOXES ? [48, 60, 72] : name === "clean" ? [48, 64] : [28, 40]) {
    const long = midi < 45 ? 3 : 1.2, x = mono(play(make(), [{ midi, long }], long));
    assert.ok(x.every((v) => Math.abs(v) < 4), `${name} ${midi} is a number and no more than 4`);
    // (Before a lead's vibrato comes in.)
    const cents = off(x, hz(midi), 0.06, name === "lead" ? 0.3 : long - 0.2);
    assert.ok(Math.abs(cents) <= (name === "lead" ? 10 : 6), `${name} ${midi} is ${cents} cents off`);
  }
  for (const [name, make] of Object.entries(ALL)) {
    const x = mono(play(make(), [{ midi: 45, long: 0.5 }], 14));
    assert.ok(db(rms(x, 13.5, 14)) < -80, `${name}: ${db(rms(x, 13.5, 14)).toFixed(0)} dB long after`);
  }
});

test("a hand can come down on a ringing note without picking again", () => {
  const [open, stopped] = [0, -1].map((v) => mono(play(guitar("thall"), [{ midi: 28, long: 1, how: { rings: { points: [0, 0, v, v, v], from: 0, to: 1 } } }], 1)));
  assert.deepEqual(open.slice(0, RATE / 4), stopped.slice(0, RATE / 4));
  assert.ok(db(rms(stopped, 0.75, 0.9)) < db(rms(open, 0.75, 0.9)) - 15);
});

test("a muted low chug carries to the last beat of the pick before the gate shuts", () => {
  for (const kind of ["chug", "thall"]) for (const long of [0.075, 0.15]) {
    const x = mono(play(guitar(kind), [{ midi: 28, long, mute: true }], long + 0.05));
    const tail = db(rms(x, long - 0.03, long)) - db(rms(x, 0.01, 0.04));
    assert.ok(tail > -12, `${kind} lost ${-tail} dB before ${long} seconds`);
  }
});

test("a riff that stops leaves the box what rings in it, and no more", () => {
  for (const kind of ["thall", "wall", "hollow", "chug"]) for (const mute of [false, true]) {
    const x = mono(play(guitar(kind), [{ midi: 28, long: 0.4, mute }], 1));
    const loud = db(rms(x, 0.02, mute ? 0.08 : 0.4)), over = 0.41 + RIGS[kind].shut + CABINETS[kind].time, [soon, later] = [0.415, over].map((a) => db(rms(x, a, a + 0.015)) - loud);
    // The gate shuts before the cabinet. Its cone and room still ring at 15 ms.
    assert.ok(soon < -10 && later < -60, `${kind}${mute ? ", muted" : ""}: ${soon.toFixed(0)} dB after 15 ms, ${later.toFixed(0)} when its box is done`);
  }
});

test("an open low string holds for four seconds and its weight never drops out", () => {
  for (const kind of ["thall", "wall", "doom", "crunch", "hollow", "fuzz", "chug"]) {
    // (Of both sides, not of their sum: two players in mono take from each other, real ones too.)
    const both = play(guitar(kind), [{ midi: 28, long: 4 }], 4), all = Array.from({ length: 12 }, (_, i) => db(Math.hypot(...both.map((x) => rms(x, 0.1 + i * 0.3, 0.1 + i * 0.3 + 0.2)))));
    // (Its partials beat against each other, and with less mud under them one hears that they do: some six decibels.)
    assert.ok(Math.max(...all) - Math.min(...all) < 7, `${kind}: ${all.map((v) => v.toFixed(0)).join(" ")}`);
  }
});

test("no start, stop or repeat clicks: nothing jumps further than the sound itself does", () => {
  for (const [name, make] of Object.entries(ALL)) {
    const midi = name in BOXES || name === "clean" ? 55 : 33;
    const x = mono(play(make(), [{ midi, long: 0.5 }, { at: 0.5, midi, long: 0.31 }], 1.2));
    const jump = (a, b) => { let m = 0; for (let i = Math.round(a * RATE) + 2; i < b * RATE; i++) m = Math.max(m, Math.abs(x[i] - 2 * x[i - 1] + x[i - 2])); return m; };
    assert.ok(jump(0.805, 0.86) <= 1.2 * jump(0.5, 0.8) + 1e-4, `${name}: let go it jumps ${jump(0.805, 0.86)}, sounding ${jump(0.5, 0.8)}`);
  }
});

test("harder is louder and brighter", () => {
  for (const [name, make] of Object.entries(BOXES)) {
    const [soft, hard] = [0.3, 1].map((vel) => mono(play(make(), [{ midi: 55, long: 1, vel }], 0.6)));
    assert.ok(db(rms(hard, 0, 0.3)) > db(rms(soft, 0, 0.3)) + 6, `${name} is louder`);
    assert.ok(bright(hard, 0, 0.15) > 1.1 * bright(soft, 0, 0.15), `${name}: ${bright(soft, 0, 0.15).toFixed(0)} Hz soft, ${bright(hard, 0, 0.15).toFixed(0)} hard`);
  }
});

test("the same note again is not the same sound, and the same song is", () => {
  for (const [name, make] of Object.entries(ALL)) {
    const four = [0, 1, 2, 3].map((i) => ({ at: i, midi: name in BOXES ? 55 : 40, long: 0.2 }));
    const x = mono(play(make(), four, 4)), y = mono(play(make(), four, 4));
    assert.deepEqual(x, y, `${name} is the same twice`);
    let [d, s] = [0, 0];
    for (let i = 0; i < 9600; i++) { d += (x[2 * RATE + i] - x[3 * RATE + i]) ** 2; s += x[3 * RATE + i] ** 2; }
    assert.ok(db(Math.sqrt(d / s)) > -30, `${name} repeats itself to ${db(Math.sqrt(d / s)).toFixed(0)} dB`);
  }
});

test("a tremolo rings through a change on a fractional beat and ends on its last stroke", (t) => {
  const bpm = 197, step = RATE * 60 / bpm / 4, frames = [], pluck = String_.prototype.pluck;
  t.mock.method(String_.prototype, "pluck", function (how) {
    frames.push(this.at);
    if (frames.length > 1) assert.ok(this.hush >= 0.05, "the pick has not silenced the string");
    pluck.call(this, how);
    if (frames.length > 1) assert.ok(this.keeps >= 0.4, "the new stroke meets the old one");
  });
  const events = Array.from({ length: 8 }, (_, k) => {
    const f = Math.round(3 * k * step);
    return { at: f / RATE, long: (Math.round(3 * (k + 1) * step) - f) / RATE, midi: 50 + k % 5, tone: "tremolo", wob: 4 };
  });
  play(guitar("black", { pan: -0.7 }), events, 2, bpm);
  assert.deepEqual(frames, Array.from({ length: 24 }, (_, i) => Math.round(i * step) % 4096));
});

test("a tremolo is as many strokes as it is asked, unlike, the first of a beat leant on", () => {
  for (const [kind, wob, bpm] of [["black", 4, 200], ["black", 4, 150], ["black", 3, 180], ["cold", 4, 200], ["hollow", 4, 160], ["ember", 4, 150]]) {
    const x = mono(play(guitar(kind, { pan: -0.7 }), [{ midi: 52, long: 2.4, tone: "tremolo", wob }], 2.5, bpm));
    // The edge of the pick pulses at the asked rate, without silencing the string.
    const step = 144, e = Array.from({ length: Math.floor((2.4 * RATE) / step) - 1 }, (_, k) => { let s = 0; for (let i = Math.max(1, k * step); i < (k + 2) * step; i++) s += (x[i] - x[i - 1]) ** 2; return db(Math.sqrt(s / step) + 1e-4); });
    const mean = e.reduce((a, b) => a + b) / e.length, often = (f) => Math.hypot(...[Math.cos, Math.sin].map((g) => e.reduce((s, v, k) => s + (v - mean) * g((2 * Math.PI * f * k * step) / RATE), 0)));
    const want = (bpm / 60) * wob, best = Array.from({ length: 60 }, (_, i) => want * (0.6 + i / 60)).sort((a, b) => often(b) - often(a))[0];
    assert.ok(Math.abs(best / want - 1) < 0.04, `${bpm} by ${wob}: ${want.toFixed(1)} a second asked, ${best.toFixed(1)} heard`);
  }
});

test("a lone pick reaches the amp within one millisecond of the written stroke, even after a rest", () => {
  for (const kind of ["thall", "chug", "wall"]) for (const how of [{ mute: true }, {}, { tone: "tremolo", wob: 4 }]) {
    const strokes = [0.05, 0.45, 1.55].map((f) => ({ f, n: 0.35, midi: 28, ...how }));
    const x = direct(kind, strokes, 2, { pan: -0.5 });
    assert.equal(x.length, 2 * RATE);
    for (const { f } of strokes) {
      const at = Math.round(f * RATE), peak = Math.max(...x.subarray(at, at + 2400).map(Math.abs));
      const onset = x.subarray(at - 480, at + 48).findIndex((v) => Math.abs(v) > 0.1 * peak);
      assert.ok(onset >= 480, `${kind} at ${f}s: ${onset < 0 ? "no attack in the first millisecond" : "early attack"}`);
    }
  }
});

test("two takes trade the lead, but one always picks with the kick", (t) => {
  const hits = [], pluck = String_.prototype.pluck;
  t.mock.method(String_.prototype, "pluck", function (how) { hits.push(this); pluck.call(this, how); });
  const inst = guitar("thall").make({ rate: RATE, bpm: 120 }), block = new Float32Array(128), first = new Set();
  for (let k = 0; k < 48; k++) {
    inst.note({ f: k * 2400, n: 2400, vel: 0.8, midi: 28, heat: 1 });
    hits.length = 0; inst.run(block, block, 0, 1);
    assert.ok(hits.length, "one on the first frame");
    first.add(hits[0]);
    for (let i = 1; i < 2400; i += 128) inst.run(block, block, 0, Math.min(128, 2400 - i));
    assert.equal(hits.length, 2);
  }
  assert.equal(first.size, 2, "neither side always follows");
});

test("a pan is one guitarist, and the one across is another", () => {
  const riff = [{ midi: 40, long: 0.4 }, { at: 0.5, midi: 43, long: 0.4 }];
  const [L, R] = play(guitar("black", { pan: -0.8 }), riff, 1), [K] = play(guitar("black", { pan: 0.8 }), riff, 1);
  assert.deepEqual(L, R, "one take is in the middle of its strip");
  let [d, s] = [0, 0];
  L.forEach((v, i) => { d += (v - K[i]) ** 2; s += v * v; });
  assert.ok(db(Math.sqrt(d / s)) > -12, `left and right differ by ${db(Math.sqrt(d / s)).toFixed(0)} dB`);
  const [A, B] = play(guitar("thall"), riff, 1);
  assert.notDeepEqual(A, B, "two takes are wide");
  assert.notDeepEqual(A, play(guitar("thall", { hands: 2 }), riff, 1)[0], "the same rig in another pair of hands");
});

test("a slur goes on: as loud as it would have been, on the new note, with no new stroke", () => {
  for (const [name, a, b] of [["lead", 64, 66], ["lead", 64, 69], ["nylon", 60, 62], ["steel", 60, 65], ["sitar", 60, 65], ["oud", 55, 57], ["clean", 60, 62]]) {
    const x = mono(play(ALL[name](), [{ midi: a, long: 0.6, slide: true }, { at: 0.6, midi: b, long: 0.6 }], 1.2));
    // (Against the same string left to ring: an oud's dies fast by itself.)
    const rings = mono(play(ALL[name](), [{ midi: a, long: 1.2 }], 1.2));
    assert.ok(db(rms(x, 0.65, 0.8)) > db(rms(rings, 0.65, 0.8)) - 7, `${name}: ${db(rms(rings, 0.65, 0.8)).toFixed(0)} dB left to ring, ${db(rms(x, 0.65, 0.8)).toFixed(0)} slurred`);
    const cents = off(x, hz(b), 0.72, name === "lead" ? 0.88 : 1.15);
    assert.ok(Math.abs(cents) <= 12, `${name} goes to ${b} and is ${cents} cents off`);
  }
});

test("a hand does what it is asked: darker over the neck, dead under the palm, ringing where it is let", () => {
  const long = 1, asked = (of, midi, how, seconds = 2) => mono(play(of, [{ midi, long, how: Object.fromEntries(Object.entries(how).map(([k, v]) => [k, { points: [v], from: 0, to: 1 }])) }], seconds));
  for (const [name, make] of Object.entries({ ...BOXES, bass, clean })) {
    const of = make(), midi = name === "bass" ? 40 : 57, at = (how, a, b) => db(rms(asked(of, midi, how), a, b));
    const [dark, round, edge] = [-1, 0, 1].map((v) => bright(asked(of, midi, { bright: v }), 0, 0.15));
    assert.ok(dark < round && round < edge, `${name}: ${[dark, round, edge].map(Math.round)} Hz`);
    if (!of.can.rings) continue;
    const held = [-1, -0.5, -0.1, 0].map((v) => at({ rings: v }, 0.5, 0.9));
    assert.ok(held.every((v, i) => !i || v > held[i - 1]), `${name}, less and less of a hand on it: ${held.map((v) => v.toFixed(0))} dB`);
    assert.ok(at({ rings: 1 }, 1.1, 1.2) > at({}, 1.1, 1.2) + 6, `${name} is left ringing`);
  }
  // A palm is heard through any amp, and what is left ringing holds the gate open a while.
  for (const kind of ["thall", "black", ...AMPS.now]) {
    const [palm, own, lets] = [-1, 0, 1].map((v) => asked(guitar(kind), 40, { rings: v }));
    assert.ok(bright(palm, 0.1, 0.4) < 0.9 * bright(own, 0.1, 0.4), `${kind} is no darker under the palm`);
    assert.ok(db(rms(lets, 1.1, 1.2)) > db(rms(own, 1.1, 1.2)) + 6 && db(rms(lets, 1.6, 2)) < -80, `${kind} rings on, and stops`);
  }
  // A finger rocks, and what is pulled off its note comes back to it.
  assert.notDeepEqual(asked(AMPED.lead(), 57, { rock: 1 }, 1), asked(AMPED.lead(), 57, {}, 1));
  for (const [name, make] of Object.entries({ nylon, lute, clean })) {
    const x = mono(play(make(), [{ midi: 57, long, how: { pitch: { points: [-1, 0, 0, 0, 0], from: 0, to: 1 } } }], long)), cents = off(x, hz(57), 0.4, 0.95);
    assert.ok(Math.abs(cents) <= 6, `${name} is ${cents} cents off`);
  }
});

test("the amps are as loud as each other, and no two are one", () => {
  const not = Object.keys(RIGS).flatMap((kind) => { const is = level(guitar(kind)); return Math.abs(is + 17) < 1.5 ? [] : [`${kind} is at ${is.toFixed(1)} dB, not -17`]; });
  const all = [...AMPS.old, ...AMPS.now], each = all.map((kind) => Object.keys(STROKES).map((how) => strummed(kind, how)));
  for (let i = AMPS.old.length; i < all.length; i++) for (let k = 0; k < i; k++) {
    const far = each[i].map((it, j) => apart(it, each[k][j]).spectrum), mean = far.reduce((a, b) => a + b) / far.length;
    if (mean < 2.5) not.push(`${all[i]} and ${all[k]} are ${mean.toFixed(1)} dB apart`);
  }
  assert.deepEqual(not, []);
});

test("a chug is shorter under the palm, ember keeps a third apart, cold has no needle", () => {
  const [chug, thall] = ["chug", "thall"].map((kind) => strummed(kind, "palm mute").short);
  assert.ok(chug < 0.85 * thall, `muted, chug lasts ${chug.toFixed(3)} s and thall ${thall.toFixed(3)}`);
  const [ember, wall] = ["ember", "wall"].map(between);
  assert.ok(ember < wall - 3, `between two notes ember tears ${ember.toFixed(1)} dB, wall ${wall.toFixed(1)}`);
  // (Of all of it, what lies from 2 to 8 kHz.)
  const [cold, black] = ["cold", "black"].map((kind) => { const { bands } = strummed(kind, "power chord"); return db(Math.sqrt(10 ** (bands[6] / 10) + 10 ** (bands[7] / 10))); });
  assert.ok(cold < black - 1, `cold has ${cold.toFixed(1)} dB there, black ${black.toFixed(1)}`);
});

test("crunch cleans up under a soft hand", () => {
  const [soft, hard] = [0.15, 1].map((vel) => mono(play(guitar("crunch"), [{ midi: 40, vel }], 1)));
  assert.ok(db(rms(hard, 0.05, 0.5)) > db(rms(soft, 0.05, 0.5)) + 4 && bright(hard, 0.05, 0.5) > 1.2 * bright(soft, 0.05, 0.5), `${bright(soft, 0.05, 0.5).toFixed(0)} Hz soft, ${bright(hard, 0.05, 0.5).toFixed(0)} hard`);
});

test("a bend gets where it is sent, in tune", () => {
  for (const [kind, midi, bend] of [["lead", 64, 2], ["thall", 40, -5], ...AMPS.now.map((kind) => [kind, 40, -5]), ["bass", 40, -5], ["sitar", 60, 3]]) {
    const x = mono(play(ALL[kind](kind === "lead" ? { rig: { sways: 0 } } : {}), [{ midi, long: 1.6, bend }], 1.6));
    const cents = off(x, hz(midi + bend), 1.36, 1.58);
    assert.ok(Math.abs(cents) <= 10, `${kind}: ${cents} cents from the note it is bent to`);
  }
});

test("a sitar's top comes up after the stroke, a guitar's only falls", () => {
  const of = (make) => { const x = mono(play(make(), [{ midi: 48, long: 3 }], 2)); return bright(x, 0.6, 0.9) / bright(x, 0.02, 0.1); };
  assert.ok(of(sitar) > 1.5 * of(steel), `sitar ${of(sitar).toFixed(2)}, steel ${of(steel).toFixed(2)}`);
});
