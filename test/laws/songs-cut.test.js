// What has to be true of breakcore, living and the knife they share.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, notes, tape } from "../../music/phrase.js";
import { perform, write } from "../../music/song.js";
import { random } from "../../music/random.js";
import { SAYS, cut, hook, hush, sings, told, tucked, waltzed, walk } from "../../music/cut.js";

const of = async (genre, n) => perform(write((await import(`../../songs/${genre}.js`)).default, `${genre}/${n}`));
const beat = tape(hits({ kick: "x-------x-------", snare: "----x-------x---" }), "break", { bpm: 140 });
const mod = (x, n) => ((x % n) + n) % n;

test("a cut lasts as long as it is written, and starts each piece where its letter is", () => {
  for (const [text, beats] of [["ab cd ef gh", 4], ["c8_ a6/_ g<_ c~_", 4], ["a_ .. .. c^_", 4], ["c3 ", 1 / 2], ["c24\\_ ij", 2]]) assert.ok(cut(beat, text).len.is(beats), text);
  const plain = cut(beat, "ab cd ef gh ij kl mn op").events;
  plain.forEach((e, i) => assert.ok(Math.abs(e.from - (i / 2) % 4) < 1e-9 && Number(e.at) === i / 2));
  assert.equal(cut(beat, "c5_").events.length, 5);
  assert.ok(cut(beat, "c<").events.every((e) => e.rev));
  assert.throws(() => cut(beat, "ab z! cd"), /cannot read/);
});

test("a tune said by a drum goes where the tune goes", () => {
  const line = notes`1:1 3:1 5:1 2:1`, said = sings(beat, line, "d minor", 170).events.map((e) => 12 * Math.log2(e.rate));
  [3, 7, 2].forEach((up, i) => assert.ok(Math.abs(said[i + 1] - said[0] - up) < 1e-6, `${said}`));
});

test("a hush is silence for all but those it leaves", () => {
  const left = notes`1:8`, { a, b } = hush({ bars: 2, a: notes`1:4`, b: left }, 5, 2, { left: ["b"] });
  for (const e of a.events) assert.ok(e.at.plus(e.dur) <= 5 || e.at >= 7);
  assert.equal(b, left);
  // In seven a section is longer, and goes on after it.
  const { c } = hush({ bars: 4, c: notes`1:1` }, 26, 1, { meter: 7 });
  assert.ok(c.len.is(28) && c.events.some((e) => e.at >= 20 && e.at < 26) && c.events.some((e) => e.at.is(27)));
});

test("a story is told in its order, and what may be left out is left out now and then", () => {
  const tellings = Array.from({ length: 60 }, (_, n) => [...told("a b? c", random(n))].join(" "));
  assert.deepEqual([...new Set(tellings)].sort(), ["a b c", "a c"]);
});

test("what is tucked is under its top, on the same steps of the key", () => {
  const line = notes`1:1 8:1 15:1 24:1`, low = tucked(line, "a minor", 5, 90).events.map((e) => e.degree);
  // (The first degree is 81, and each seven an octave.)
  assert.deepEqual(low, [1, 1, 1, 3]);
});

test("a waltz has three beats for four, and a bass that walks begins on the root", () => {
  assert.ok(waltzed(notes`5:3/2 4:1/2 3:1 2:1 | 1:4`).len.is(6));
  const way = chords`i | iv | v | i`;
  assert.deepEqual(walk(random(1), way).events.filter((e) => e.at % 4 === 0).map((e) => mod(e.degree - 1, 7) + 1), [1, 4, 5, 1]);
});

test("a hook says one bar again, has its height once and late, and comes home", () => {
  for (const [says, rhythms] of Object.entries(SAYS)) if (says !== "seven") for (let n = 1; n <= 40; n++) {
    const t = hook(random(`${says}${n}`), chords`i | VI | III | VII`, { says: rhythms }), d = t.events.map((e) => e.degree), high = Math.max(...d);
    const bars = t.bars().map((b) => b.events.map((e) => `${e.at} ${e.dur}`).join());
    assert.ok(t.len.is(32));
    assert.ok(new Set(bars).size < 7, `${says} ${n} never says a rhythm again`);
    assert.equal(mod(d.at(-1) - 1, 7), 0, `${says} ${n} ends on ${d.at(-1)}`);
    assert.ok(t.events.find((e) => e.degree === high).at >= 16, `${says} ${n} is at its height too soon`);
  }
});

test("songs of a genre are not one song with other notes", async () => {
  for (const g of ["breakcore", "living"]) {
    const all = await Promise.all(Array.from({ length: 40 }, (_, i) => of(g, i + 1)));
    assert.ok(new Set(all.map((s) => s.sections.map((x) => `${x.name} ${x.bars}`).join())).size > 34, `${g}: orders of sections`);
    assert.ok(new Set(all.map((s) => s.sections.map((x) => `${x.bars}/${Math.round(5 * x.heat)}`).join())).size > 20, `${g}: ways to rise and fall`);
  }
});

test("living comes home: the tune it began with, in the key it began in", async () => {
  for (let n = 1; n <= 40; n++) {
    const s = await of("living", n), home = s.sections.find((x) => x.name === "home, and what it became");
    const first = s.sections.find((x) => ["a seed", "somebody hums"].includes(x.name)), who = s.players.indexOf(first.name === "a seed" ? "tune" : "other");
    const sung = (x, p) => s.events.filter((e) => e.p === p && e.f >= x.f && e.f < x.f + 16 * s.perBeat - 99).map((e) => e.midi % 12);
    const seed = sung(first, who), again = sung(home, s.players.indexOf("tune")).filter((m, i, all) => m !== all[i - 1]);
    assert.deepEqual(again, seed.filter((m, i, all) => m !== all[i - 1]), `song ${n}`);
  }
});

test("who walks into a breakcore song is still there at its end", async () => {
  const { GUESTS } = await import("../../songs/breakcore.js");
  for (let n = 1; n <= 40; n++) {
    const s = await of("breakcore", n), all = s.sections.find((x) => x.name === "all of it"), guest = s.sections.find((x) => x.name in GUESTS);
    assert.ok(guest, `song ${n} has a guest`);
    const p = s.players.indexOf(GUESTS[guest.name].stays);
    assert.ok(s.events.some((e) => e.p === p && e.f >= all.f && e.f < all.f + all.n), `song ${n}: ${guest.name}`);
  }
});
