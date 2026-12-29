// What has to be true of baroque, dungeon synth and witch house, and of what writes them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hits, notes, random } from "../../music/index.js";
import { around, friction, heels, loom, ornate, parallels, pitches, sequence, spelt, subject, suspended } from "../../music/counterpoint.js";
import { air, counted, ground, leading, omen, stepped } from "../../music/old.js";
import { perform, write } from "../../music/song.js";

const GENRES = ["baroque", "dungeon-synth", "witch-house"], mod = (x, n) => ((x % n) + n) % n;
const songs = async (genre, many) => { const { default: exported } = await import(`../../songs/${genre}.js`); return Array.from({ length: many }, (_, i) => perform(write(exported, `${genre}/${i + 1}`))); };

test("an air is eight bars, says its first bar's rhythm three times and comes home", () => {
  for (const meter of [3, 4]) for (let n = 1; n <= 100; n++) {
    const line = air(random(n), { meter }), bars = line.bars(meter), beats = (b) => b.events.map((e) => `${e.at}/${e.dur}`).join(" "), d = line.events.map((e) => e.degree);
    assert.ok(line.len.is(8 * meter));
    assert.equal(beats(bars[0]), beats(bars[2])); assert.equal(beats(bars[0]), beats(bars[4]));
    assert.equal(d.at(-1), 1);
    assert.ok(Math.max(...d) - Math.min(...d) <= 13, `air ${n} goes from ${Math.min(...d)} to ${Math.max(...d)}`);
  }
});

test("an omen is eight bars and leaves silence", () => {
  for (let n = 1; n <= 100; n++) {
    const line = omen(random(n));
    assert.ok(line.len.is(32));
    assert.ok(line.events.reduce((s, e) => s + Number(e.dur), 0) < 31);
  }
});

test("chords under a tune are none of them diminished where another would do, and a bass keeps their time", () => {
  for (let n = 1; n <= 50; n++) {
    const way = ground(air(random(n)), "minor", 4);
    assert.ok(way.events.filter((c) => c.chord[0] === 2).length <= 1, `air ${n}`);
    for (const says of ["1-5>", "1.5.1.5>", "1->-"]) { const low = stepped(way, says, 4); assert.ok(low.len.is(way.len)); assert.equal(low.events[0].degree, way.events[0].chord[0] > 6 ? way.events[0].chord[0] - 7 : way.events[0].chord[0]); }
  }
});

test("the end of a section may be rewritten, not its length", () => {
  const from = { name: "a", bars: 4, heat: 0.5, sings: "x", x: notes`1:4`, y: notes`5:2 3:2` }, to = leading(from, 4, { x: notes`3:1/2 4:1/2` }, 2);
  assert.ok(to.x.len.is(16) && to.y.len.is(16));
  assert.ok(to.y.events.every((e) => e.at.plus(e.dur) <= 14));
  assert.ok(counted(hits({ bass: "X---x---X---x---" }), hits({ snare: "xxXx" }), 4).len.is(16));
});

test("a subject is two bars, ends at rest, and has a face of its own", () => {
  const faces = new Set();
  for (let n = 1; n <= 100; n++) for (const threes of [false, true]) {
    const s = subject(random(n), { threes }), end = s.at(-1);
    assert.ok(Math.abs(end.at + end.long - 8) < 1e-6);
    assert.ok([1, 3].includes(mod(end.degree - 1, 7) + 1), `subject ${n} ends on ${end.degree}`);
    faces.add(s.filter((x) => x.at < 4).map((x) => `${x.degree}:${x.long}`).join(" "));
  }
  assert.ok(faces.size >= 15, `${faces.size} faces`);
});

test("a sequence keeps its cell; a suspension is prepared, and falls; an ornament takes no time", () => {
  const key = { tonic: 0, scale: [0, 2, 3, 5, 7, 8, 10] }, scale = pitches(key), roots = [1, 4, 7, 3, 6, 2, 5, 1], chord = (t) => [0, 2, 4].map((n) => key.scale[(roots[Math.min(7, Math.floor(t / 2))] - 1 + n) % 7]);
  const own = spelt("1:1/2 3:1/2 2:1/2 1:1/2"), cell = own.map((n) => ({ at: n.at, long: n.long, step: n.degree - 1 })), bass = roots.map((d, i) => ({ at: 2 * i, long: 2, midi: 36 + key.scale[d - 1] }));
  for (let n = 1; n <= 30; n++) {
    const line = sequence(random(n), cell, [bass], { times: 8, each: 2, scale, chord, from: 67, low: 58, high: 82 });
    assert.equal(line.length, 32);
    for (let k = 0; k < 8; k++) { const at = (i) => scale.indexOf(line[4 * k + i].midi) - scale.indexOf(line[4 * k].midi); assert.deepEqual([0, 1, 2, 3].map(at), [0, 2, 1, 0]); }
    const held = [{ at: 0, long: 2, midi: 72 }, { at: 2, long: 2, midi: 70 }, { at: 4, long: 2, midi: 68 }, { at: 6, long: 2, midi: 67 }], low = [{ at: 0, long: 2, midi: 48 }, { at: 2, long: 2, midi: 43 }, { at: 4, long: 2, midi: 41 }, { at: 6, long: 2, midi: 48 }];
    for (const l of [suspended(random(n), held, [low], 1), ornate(random(n), held, scale, { much: 1 })]) assert.ok(Math.abs(l.reduce((s, x) => s + x.long, 0) - 8) < 1e-6);
  }
  assert.equal(friction([{ at: 0, long: 1, midi: 60 }], [[{ at: 0, long: 1, midi: 52 }]]), 0);
  assert.equal(heels(around("c minor"), own, 2).late, 1);
  assert.equal(parallels([{ at: 0, long: 1, midi: 67 }, { at: 1, long: 1, midi: 69 }], [{ at: 0, long: 1, midi: 60 }, { at: 1, long: 1, midi: 62 }]).length, 1);
});

test("voices that are woven keep to their ranges, one under another, without parallels", () => {
  const seats = { top: { range: [60, 81], octave: 4 }, middle: { range: [53, 72], octave: 4 }, low: { range: [38, 58], octave: 2 } };
  let [together, apart] = [0, 0];
  for (let n = 1; n <= 40; n++) {
    const k = around(n % 2 ? "d minor" : "f major"), parts = loom(random(n), seats), roots = [1, 4, 7, 3, 6, 2, 5, 1];
    const lines = parts.spun(k, spelt("1:1/2 3:1/2 2:1/2 1:1/2").map((x) => ({ at: x.at, long: x.long, step: x.degree - 1 })), roots, { each: 2, voices: ["top"] });
    const all = parts.weave(k, { roots, each: 2, given: lines, free: ["middle", "low"], rhythm: () => Array.from({ length: 16 }, (_, at) => ({ at, long: 1 })) });
    for (const [name, line] of Object.entries(all)) {
      assert.ok(line.every((x) => x.midi >= seats[name].range[0] && x.midi <= seats[name].range[1] + 1), `${n}: ${name}`);
      assert.ok(Math.abs(line.reduce((s, x) => s + x.long, 0) - 16) < 1e-6);
    }
    together += parallels(all.top, all.low).length + parallels(all.top, all.middle).length + parallels(all.middle, all.low).length;
    for (let t = 0; t < 16; t++) { const at = (l) => l.find((x) => x.at <= t && t < x.at + x.long).midi; if (at(all.top) < at(all.middle) || at(all.middle) < at(all.low)) apart++; }
  }
  assert.ok(together < 10, `${together} parallels in 40 times eight bars`);
  assert.ok(apart < 13, `${apart} beats of 640 where one is over whom he should be under`);
});

test("twenty songs are twenty songs: they go their own way and are not all as long", async () => {
  for (const g of GENRES) {
    const all = await songs(g, 20);
    assert.ok(new Set(all.map((s) => s.sections.map((x) => x.name).join())).size >= 14, g);
    assert.ok(new Set(all.map((s) => s.bars)).size >= 5, g);
    for (const [i, s] of all.entries()) assert.ok(s.sections.some((x) => x.heat >= 0.9) && s.sections.some((x) => x.heat <= 0.4), `${g} ${i + 1} is never loud, or never soft`);
  }
});

test("the sign of a witch house song stands alone", async () => {
  for (const [i, s] of (await songs("witch-house", 40)).entries()) {
    const sign = s.players.indexOf("sign"), own = s.events.filter((e) => e.p === sign);
    assert.ok(own.length, `song ${i + 1} has none`);
    for (const x of s.sections.filter((x) => own.some((e) => e.f >= x.f && e.f < x.f + x.n))) assert.ok(s.events.every((e) => e.p === sign || e.f < x.f || e.f >= x.f + x.n), `song ${i + 1}, ${x.name}`);
  }
});

test("a concerto's keys and basses stand on the same chord", async () => {
  let [good, all] = [0, 0];
  for (const s of (await songs("baroque", 40)).filter((s) => s.kind === "concerto")) {
    const [keys, low] = ["keys", "basses"].map((w) => s.events.filter((e) => e.p === s.players.indexOf(w)));
    for (const x of s.sections) for (let b = x.bar; b < x.bar + x.bars; b++) {
      const near = (e) => Math.abs(e.f - s.at[b]) < 1500, [chord, bass] = [keys.filter(near), low.find(near)];
      if (!chord.length || !bass) continue;
      all++; if (chord.some((e) => mod(e.midi - bass.midi, 12) === 0)) good++;
    }
  }
  assert.ok(all > 50 && good / all > 0.95, `${good} of ${all} bars`);
});
