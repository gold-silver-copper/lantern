// Pitches between the keys: scales that have them, accidentals of a quarter tone, and keys that are not all alike.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, notes, song, tape, through } from "../../music/index.js";
import { BETWEEN, SCALES, TUNINGS, perform, pitch, readKey, seated } from "../../music/song.js";
import { written } from "../../music/written.js";
import { deck, harpsichord, kanun, organ, oud, tonewheels, violin } from "../../players/index.js";
import { differ, read } from "../written.js";
import { RATE, heard, off } from "./heard.js";

const play = (key, x, more = {}, section = {}) => perform(song({ bpm: 120, key, players: { x: harpsichord() }, ...more }, function* () { yield { bars: 2, x: x.runs ? x : x.lasting(8), ...section }; }));
const midis = (s) => s.events.map((e) => e.midi), near = (a, b, by = 1e-6) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < by);
const cents = (a, b) => 100 * (b - a);

test("a scale says its steps by name or by hand, and its octave comes after the last of them", () => {
  assert.deepEqual(midis(play("d rast", notes`1 2 3 4 5 6 7 8`)), [62, 64, 65.5, 67, 69, 71, 72.5, 74]);
  assert.deepEqual(readKey("d 0 2 3.5 5 7 9 10.5"), readKey("d rast"));
  for (const [name, scale] of Object.entries({ ...SCALES, ...BETWEEN })) {
    assert.ok(scale[0] === 0 && scale.every((x, i) => x < 12 && (!i || x > scale[i - 1])), name);
    const key = readKey(`c ${name}`);
    for (let d = -9; d <= 12; d++) { assert.ok(Math.abs(pitch(key, d + scale.length, 4) - pitch(key, d, 4) - 12) < 1e-9, `${name}, ${d}`); assert.ok(pitch(key, d + 1, 4) > pitch(key, d, 4), `${name}, ${d}`); }
  }
  // Five steps: the sixth is the octave; and who is seated stays in his seat.
  assert.ok(near(midis(play("c slendro", notes`1 6 11 0`)), [60, 72, 84, 57.55]));
  const line = seated(notes`1 6 11 14`, "c slendro", { octave: 4 }, [48, 72]);
  for (const e of line.events) { const at = pitch(readKey("c slendro"), e.degree, 4 + (e.oct ?? 0)); assert.ok(at >= 48 && at <= 72, `${at}`); }
});

test("a scale that is none is refused, and so is a tuning", () => {
  for (const bad of ["d raast", "d 0", "d 0 2 2", "d 0 5 3", "d 0 4 12", "d 0 x", "h rast", "d constructor"]) assert.throws(() => readKey(bad), RangeError, bad);
  for (const tuning of ["meantime", [1, 2], Array(12).fill(5), Array(12).fill("0")]) assert.throws(() => song({ tuning }, function* () {}), /no tuning/);
});

test("an accidental may be a quarter tone, or any part of a step", () => {
  assert.deepEqual(midis(play("c major", notes`3b.5 3b 7b.5 4#.5 1#1.25 4#`)), [63.5, 63, 70.5, 65.5, 61.25, 66]);
  assert.throws(() => notes`3b.:1`, SyntaxError);
});

test("in meantone every third of a key is pure and no fifth of it howls; just has the simplest parts", () => {
  const { meantone, just } = TUNINGS, step = (t, a, b) => 100 * (b - a) + t[b % 12] - t[a % 12];
  // From the second step, lowered, to the fourth, raised, eleven fifths lie one after another.
  for (const a of [1, 8, 3, 10, 5, 0, 7, 2]) assert.ok(Math.abs(step(meantone, a, a + 4) - 1200 * Math.log2(5 / 4)) < 1e-6, `the third over ${a}`);
  for (const a of [1, 8, 3, 10, 5, 0, 7, 2, 9, 4, 11]) assert.ok(Math.abs(step(meantone, a, a + 7) - 300 * Math.log2(5)) < 1e-6, `the fifth over ${a}`);
  for (const [semis, ratio] of [[4, 5 / 4], [7, 3 / 2], [3, 6 / 5], [8, 8 / 5], [11, 15 / 8]]) assert.ok(Math.abs(step(just, 0, semis) - 1200 * Math.log2(ratio)) < 1e-6);
  const [c, e, g] = midis(play("c major", chords`i`, { tuning: "meantone" }, { bars: 1 })).sort((a, b) => a - b).map((m) => m % 12).sort((a, b) => a - b);
  assert.ok(Math.abs(cents(c, e) - 386.31) < 0.01 && Math.abs(cents(c, g) - 696.58) < 0.01, `${c} ${e} ${g}`);
});

test("another key in the same song finds the notes they share where they were", () => {
  for (const [key, same] of [["g minor", "g bb c d f"], ["eb major", "eb f g ab bb c d"], ["f minor", "f g ab bb c"]]) {
    const all = (k) => new Map(midis(play("c minor", notes`1 2 3 4 5 6 7 8`, { tuning: "meantone" }, { key: k })).map((m) => [Math.round(m) % 12, m - Math.round(m)])), [a, b] = [all("c minor"), all(key)];
    let shared = 0;
    for (const [pc, by] of b) if (a.has(pc)) { shared++; assert.ok(Math.abs(a.get(pc) - by) < 1e-9, `${key} (${same}): ${pc}`); }
    assert.ok(shared >= 5, `${key}: ${shared}`);
  }
});

test("only keys are tuned: what lies between them stays, and a song that asks for nothing has whole numbers", () => {
  assert.ok(near(midis(play("d rast", notes`1 3 7`, { tuning: "just" })), [62, 65.5, 72.5]));
  assert.ok(midis(play("d minor", notes`1 2 3 4 5 6 7 8`)).every(Number.isInteger));
  const own = TUNINGS.meantone.map((x) => Math.round(x));
  assert.ok(near(midis(play("d minor", notes`3 6`, { tuning: own })), [65.1, 70.14]));
  // A tape is made in the tuning of its song, and so is a line that runs through.
  const [e] = play("c minor", tape(notes`3:4`, harpsichord()), { tuning: "just", players: { x: deck() } }).events;
  assert.ok(near(e.tape.events.map((o) => o.midi), midis(play("c minor", notes`3:4 -:4`, { tuning: "just" }))));
  assert.ok(near(midis(play("c minor", through(notes`3:8`), { tuning: "just" })), [63 + TUNINGS.just[3] / 100]));
});

test("written out and read again they are the same pitches", async () => {
  const line = notes`1:1 3b.5:1/2 3:1/2 7#1.25:2 | 6b.5:4`;
  for (const [key, more] of [["d rast", {}], ["d 0 1.5 3 5 7 8 10", {}], ["d minor", { tuning: "meantone" }], ["g dorian", { tuning: [0, 1, 2, 3, 4, 5, 6, -7, 8, 9.5, 10, 11] }]]) {
    const made = song({ key, players: { x: violin() }, seed: 1, ...more }, function* () { yield { bars: 2, x: line, over: chords`i | iv` }; yield { bars: 1, key: "a bayati", x: line.up(1) }; });
    const text = written(made);
    assert.match(text, /b\.5/);
    assert.equal(differ(perform(made), perform(await read(text))), "", text);
  }
});

test("who has keys or strings plays between them in tune", () => {
  for (const [name, x, from, to] of [["harpsichord", harpsichord(), 0.4, 1.4], ["organ", organ("principal"), 0.4, 1.4], ["oud", oud(), 0.08, 0.9], ["kanun", kanun(), 0.08, 0.9]]) for (const midi of [55.5, 60.5, 63.6875]) {
    const [L, R] = heard(x, [{ midi, n: 1.5 * RATE }], 1.6), at = off(L.map((v, i) => v + R[i]), 440 * 2 ** ((midi - 69) / 12), from, to);
    assert.ok(Math.abs(at) <= 6, `${name} at ${midi}: ${at} cents`);
  }
});

test("an organ with a wheel for each key goes along with a temperament, and refuses a quarter tone", () => {
  const note = (midi) => heard(tonewheels(), [{ midi, n: 2000 }], 0.1);
  for (const midi of [60.17, 63.1]) assert.ok(note(midi)[0].some((x) => x !== 0));
  for (const midi of [60.5, 63.6875]) assert.throws(() => note(midi), /none between two/);
});
