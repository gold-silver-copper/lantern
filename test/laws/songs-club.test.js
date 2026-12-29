// What has to be true of every trap and dubstep song, whatever it says.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, notes } from "../../music/phrase.js";
import { perform, write } from "../../music/song.js";
import { random } from "../../music/random.js";
import { dressed, echoes, holes, hook, into, leave, talk, ticks, under808 } from "../../music/club.js";
import trap from "../../songs/trap.js";
import dubstep from "../../songs/dubstep.js";

const MANY = Array.from({ length: 60 }, (_, i) => i + 1);
const made = (song, genre, n) => { const m = write(song, `${genre}/${n}`); return [m, perform(m)]; };
const inside = (s, x) => s.events.filter((e) => e.f >= x.f && e.f < x.f + x.n);

test("a hook says one thing again, moves, and has its highest place where it was planned", () => {
  for (const n of MANY) {
    const { hook: h } = hook(random(n), [chords`i | VI | iv | v`, chords`i | i | VI | VII`], { cells: ["3/2 1/2 1 -1", "3/4 3/4 1/2 1 -1", "-1/2 1/2 1 1 -1"], plan: "aiabaiph", key: "minor" });
    assert.ok(h.len.is(32));
    const bars = h.bars().map((b) => b.events.map((e) => `${e.at}:${e.degree}`).join(" "));
    assert.equal(bars[0], bars[2]);
    assert.equal(bars[0], bars[4]);
    const d = h.events.map((e) => e.degree), high = Math.max(...d);
    assert.ok(new Set(d).size >= 3 && high - Math.min(...d) <= 14, `hook ${n}: ${d}`);
    assert.ok(h.bars()[6].events.some((e) => e.degree === high), `hook ${n} is highest elsewhere: ${bars.join(" | ")}`);
    assert.ok(h.events.every((e) => e.vel > 0.3 && e.vel <= 1));
  }
});

test("who answers does it where the other is silent", () => {
  for (const n of MANY) {
    const { hook: h } = hook(random(n), [chords`i | VI | iv | v`], { cells: ["3/2 1/2 1 -1", "1 -1/2 1 -3/2"], plan: "aiabaiph", key: "minor" });
    for (const from of [0, 1]) for (const e of echoes(h, { from }).events) assert.ok(!h.events.some((x) => x.at < e.at.plus(e.dur) && e.at < x.at.plus(x.dur)), `song ${n} at ${e.at}`);
  }
  assert.deepEqual(holes(notes`1:2 -:2 | 3:4`), [[2, 2]]);
});

test("who answers the tune of a dubstep song is hardly ever without a word", () => {
  const spoke = MANY.filter((n) => { const [, s] = made(dubstep, "dubstep", n); return s.events.some((e) => s.players[e.p] === "line"); });
  assert.ok(spoke.length >= 0.75 * MANY.length, `in ${spoke.length} of ${MANY.length}`);
});

test("edits of a scene keep its length, and leave who is to stay", () => {
  const scene = { bars: 2, over: chords`i`, a: notes`1:1`, b: notes`2:4` };
  const s = leave(scene, 2, "a");
  assert.ok(s.a.len.is(8) || s.a === scene.a);
  assert.ok(s.b.len.is(8) && s.b.events.every((e) => e.at.plus(e.dur) <= 6));
  const t = into(s, 1, { b: hits({ kick: "x" }) });
  assert.ok(t.b.len.is(8) && t.b.events.at(-1).at >= 7);
  assert.ok(dressed(notes`1:1 2:3/2 -:3/2`).len.is(4));
  const both = talk("Ax B!", { A: notes`1:2`, B: notes`2:2`, x: notes`3:1`, "!": notes`4:2` }, ["p", "q", "r"]);
  assert.ok(Object.values(both).every((p) => p.len.is(8)));
});

test("808s and hats are read as they are written, and leave the clap alone", () => {
  for (const n of MANY) {
    const line = notes(under808(random(n), notes`5:3/2 3:1/2 -:2`, { answers: n % 2 === 0 }));
    assert.ok(line.len.is(4) && line.events.every((e) => Number(e.at) !== 2) && line.events[0].hard);
    assert.ok(ticks(random(n), ["x-x-x-x-", "x--x--x-"], ["x-3-", "-66-"]).len.is(16));
  }
});

test("no two of ten trap or dubstep songs go the same way for long", () => {
  for (const [song, genre] of [[trap, "trap"], [dubstep, "dubstep"]]) {
    const forms = MANY.map((n) => made(song, genre, n)[1].sections.map((x) => x.name + x.bars).join(" "));
    assert.ok(new Set(forms).size >= 18, `${genre}: ${new Set(forms).size} forms in ${MANY.length}`);
    const long = MANY.map((n) => made(song, genre, n)[1].bars);
    assert.ok(new Set(long).size >= 8, `${genre}: ${new Set(long).size} lengths`);
  }
});

test("trap's 808 and its kick are one blow, and the clap is where a head nods", () => {
  for (const n of MANY) {
    const [m, s] = made(trap, "trap", n);
    const [low, drums] = ["low", "drums"].map((x) => s.players.indexOf(x));
    for (const x of s.sections.filter((x) => x.name === "hook")) {
      const all = inside(s, x), kicks = new Set(all.filter((e) => e.p === drums && e.hit === "kick").map((e) => e.f)), claps = all.filter((e) => e.hit === "clap").map((e) => e.f);
      // (The last bar turns it over.)
      const till = x.f + x.n - 4 * s.perBeat - 100;
      for (const e of all) if (e.p === low && e.hard && e.f < till) assert.ok(kicks.has(e.f), `song ${n}, ${x.name}`);
      for (let b = 0; b < x.bars - 1; b++) assert.ok(m.kind === "drill" && b % 2 ? true : claps.some((f) => Math.abs(f - x.f - (4 * b + 2) * s.perBeat) < 3), `song ${n}, ${x.name}, bar ${b + 1}`);
    }
  }
});

test("dubstep's throats never sound together, any of them, and each is heard in a drop", () => {
  for (const n of MANY) {
    const [m, s] = made(dubstep, "dubstep", n);
    const throats = s.players.map((x, p) => (m.players[x].duck === 0.55 ? p : -1)).filter((p) => p >= 0);
    assert.equal(throats.length, 3);
    const all = s.events.filter((e) => throats.includes(e.p));
    for (let i = 1; i < all.length; i++) assert.ok(all[i].f >= all[i - 1].f + all[i - 1].n - 2, `song ${n} at ${all[i].f}`);
    for (const x of s.sections.filter((x) => x.heat === 1 && x.bars === 8)) assert.ok(new Set(inside(s, x).filter((e) => throats.includes(e.p)).map((e) => e.p)).size >= 2, `song ${n}, ${x.name}`);
  }
});

test("the second drop is no copy of the first", () => {
  for (const n of MANY) {
    const [m, s] = made(dubstep, "dubstep", n);
    // (What their mouths say; the sub under them has the roots of both.)
    const says = (name) => { const x = s.sections.find((x) => x.name === name && x.bars === 8); return x && inside(s, x).filter((e) => m.players[s.players[e.p]].duck === 0.55).map((e) => `${s.players[e.p]} ${e.midi} ${Math.round((4 * (e.f - x.f)) / s.perBeat)}`); };
    const [a, b] = [says("drop"), says("turned about")];
    if (!a || !b) continue;
    const same = b.filter((x) => a.includes(x)).length / b.length;
    assert.ok(same < 0.5, `song ${n}: ${same}`);
  }
});
