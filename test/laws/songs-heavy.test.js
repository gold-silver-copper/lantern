// What has to be true of the songs of thall and black metal, whatever they play.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, random } from "../../music/index.js";
import { broken, cries, drummer, gesture, gutted, kept, plaint, shared, strokes, walks, SHAPES, SIGNS } from "../../music/heavy.js";
import { hits, inBars } from "../../music/phrase.js";
import { perform, write } from "../../music/song.js";

const of = async (genre, n) => write((await import(`../../songs/${genre}.js`)).default, `${genre}/${n}`);
const forms = async (genre, many) => Promise.all(Array.from({ length: many }, async (_, i) => perform(await of(genre, i + 1))));

test("a bending hand: up, down, slid, let fall", () => {
  const line = strokes("0--^3-_.6-~0 V---");
  assert.deepEqual(line.events.map((e) => [Number(e.at), Number(e.dur), e.semis, e.bend, !!e.slide]), [[0, 1, 0, 1, false], [1, 0.75, 3, -2, false], [2, 0.75, 6, undefined, true], [2.75, 0.25, 0, undefined, false], [3, 1, 0, -12, false]]);
  for (const e of line.events) assert.equal(e.src.text, "0--^3-_.6-~0 V---");
});

test("a riff is eight bars, grows only in its gesture, and lands as it did", () => {
  for (const sign of Object.keys(SIGNS)) for (let n = 1; n <= 20; n++) {
    const rand = random(`${sign}/${n}`), one = gesture(rand, { long: rand.pick(5, 7, 9, 11, 13), sign });
    for (const k of [0, 1, 3, 9]) assert.ok(one.said(k).len.is(32));
    assert.equal(one.said(0).events[0].at.n, 0);
    assert.ok(one.said(0).take(12).events.some((e) => e.semis > 0 && e.semis < 12), `${sign} ${n}: nothing in it to hum`);
    const end = (k) => one.said(k).skip(28).events.map((e) => `${e.at} ${e.semis}`).join();
    assert.equal(end(0), end(3));
    assert.notDeepEqual(one.said(0).events.map((e) => [e.at, e.semis, e.bend]), one.said(3).events.map((e) => [e.at, e.semis, e.bend]));
  }
});

test("a breakdown takes away: fewer strokes, never two at once, on one of every other bar", () => {
  for (let n = 1; n <= 40; n++) {
    const line = gesture(random(n), { long: 7, sign: "neck" }).said(1);
    let before = line.events.length;
    for (const keep of [4, 3, 2, 1]) {
      const left = gutted(line, keep), down = broken(line, keep);
      assert.ok(left.events.length < before); before = left.events.length;
      for (const bar of left.bars()) assert.ok(bar.events.length <= keep);
      left.events.slice(1).forEach((e, i) => assert.ok(e.at >= left.events[i].at.plus(left.events[i].dur)));
      for (const b of [0, 2, 4, 6]) assert.ok(down.events.some((e) => e.at.is(4 * b)));
    }
  }
});

test("two guitars between them play all of a riff, and nothing twice", () => {
  const line = gesture(random(3), { long: 9, sign: "rub" }).said(), [a, b] = shared(line);
  const struck = (x) => x.events.map((e) => Number(e.at));
  for (const at of struck(line)) assert.equal(struck(a).includes(at) + struck(b).includes(at), 1);
});

test("a drummer's feet are the riff's, and nobody ghosts on a stroke of it", () => {
  for (let n = 1; n <= 30; n++) {
    const rand = random(n), line = gesture(rand, { long: 7, sign: "pull" }).said(1), beat = drummer(rand, line, { runs: false });
    const at = (test) => beat.events.filter(test).map((e) => Number(e.at)), kicks = new Set(at((e) => e.hit === "kick"));
    for (const e of line.events) if (e.semis <= 15) assert.ok(kicks.has(Number(e.at)));
    for (const t of at((e) => e.hit === "snare" && e.vel < 0.4)) assert.ok(!kicks.has(t));
    assert.ok(beat.len.is(line.len));
  }
});

test("a tune of heavy music comes home, stays in reach, and has its top once or twice", () => {
  for (const meter of [3, 4]) for (const shape of Object.keys(SHAPES)) for (let n = 1; n <= 12; n++) {
    const way = inBars(meter).chords("i | VI | III | VII"), line = plaint(random(`${shape}/${n}`), way, { shape, meter, rhythms: meter === 3 ? [[2, 1], [1, 1, 1], [3]] : [[2, 2], [3, 1], [1, 1, 2]] });
    const d = line.events.map((e) => e.degree), top = Math.max(...d);
    assert.ok(line.len.is(8 * meter));
    assert.equal((((d.at(-1) - 1) % 7) + 7) % 7, 0);
    assert.ok(top - Math.min(...d) <= 14, `${shape} ${n} spans ${top - Math.min(...d)}`);
    assert.ok(d.filter((x) => x === top).length <= 4);
  }
});

test("beats, basses and screams fill the bars they are given", () => {
  for (let n = 1; n <= 60; n++) for (const meter of [3, 4]) {
    const rand = random(n), beat = hits({ kick: "x".repeat(4 * meter), ride: "x---" });
    const said = kept(rand, [hits({ snare: "xxxx" }), hits({ tom: "xxxxxxxx" })], meter, [beat, 8], [beat, 2]);
    assert.ok(said.len.is(10 * meter));
    for (const at of [0, 8 * meter]) assert.ok(said.events.some((e) => e.hit === "crash" && e.at.is(at)));
    const cry = cries(rand, { meter });
    assert.ok(cry.len.is(8 * meter));
    assert.ok(cry.events.reduce((s, e) => s + e.dur, 0) < 0.6 * 8 * meter, "who screams has to breathe");
    for (const how of ["held", "walk", "lilt", "drive"]) assert.ok(walks(inBars(meter).chords("i | VI | iv | v"), how, { meter }).len.is(4 * meter));
  }
  assert.ok(walks(chords`i | VI`, "walk").events.length === 8);
});

test("the songs are no one song: many forms, and none of them has more than a few", async () => {
  for (const genre of ["thall", "black-metal"]) {
    const all = await forms(genre, 60), seen = new Map();
    for (const s of all) { const form = s.sections.map((x) => `${x.name} ${x.bars}`).join(); seen.set(form, (seen.get(form) ?? 0) + 1); }
    assert.ok(seen.size >= 25, `${genre}: ${seen.size} forms in 60 songs`);
    assert.ok(Math.max(...seen.values()) <= 9, `${genre}: one form ${Math.max(...seen.values())} times`);
  }
});

test("each song has somewhere quiet, somewhere loud and is over a minute with room to spare", async () => {
  for (const genre of ["thall", "black-metal"]) for (const s of await forms(genre, 200)) {
    assert.ok(s.sections.some((x) => x.heat <= 0.4) && s.sections.some((x) => x.heat >= 0.9), s.title);
    assert.ok(s.sounding > 66 * s.rate && s.sounding < 270 * s.rate, `${genre} ${s.title}: ${s.sounding / s.rate} s`);
  }
});

test("a song performed twice is the same song twice", async () => {
  for (const genre of ["thall", "black-metal"]) for (let n = 1; n <= 12; n++) {
    const made = await of(genre, n), seen = () => perform(made).events.map((e) => [e.f, e.n, e.p, e.hit ?? e.midi]);
    assert.deepEqual(seen(), seen());
  }
});

test("a wall never stands on a chord without a true fifth", async () => {
  for (let n = 1; n <= 60; n++) {
    const s = perform(await of("black-metal", n)), wall = s.players.indexOf("chords"), at = new Map();
    for (const e of s.events) if (e.p === wall) at.set(e.f, [...(at.get(e.f) ?? []), e.midi]);
    for (const [f, chord] of at) if (chord.length > 1) assert.ok(chord.some((a) => chord.some((b) => (b - a + 120) % 12 === 7)), `song ${n} at ${f}: ${chord}`);
  }
});

test("the pagan wall comes in on the chords that are there", async () => {
  for (let n = 1, seen = 0; seen < 12; n++) {
    const s = perform(await of("black-metal", n)), tune = s.sections.find((x) => x.name === "the tune");
    if (s.kind !== "pagan" || !tune) continue;
    seen++;
    const lowest = (who, b) => Math.min(...s.events.filter((e) => e.p === s.players.indexOf(who) && Math.abs(e.f - s.at[tune.bar + b]) < 400).map((e) => e.midi));
    for (let b = 4; b < 8; b++) assert.equal((lowest("chords", b) - lowest("bass", b) + 120) % 12, 0, `song ${n}, bar ${b + 1}`);
  }
});

test("black metal's wrist keeps its pace whatever the band does", async () => {
  for (let n = 1; n <= 40; n++) for (const e of (await of("black-metal", n).then(perform)).events) if (e.tone === "tremolo") assert.ok(e.wob === 4 || e.wob === 2);
});
