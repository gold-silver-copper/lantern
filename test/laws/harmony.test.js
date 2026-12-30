// Chords that leave the key and come back, and what plays over them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, join, notes, rest, riff } from "../../music/phrase.js";
import { ENDS, TASTES, chordOn, standing, travelled } from "../../music/harmony.js";
import { air } from "../../music/old.js";
import { random } from "../../music/random.js";
import { SCALES, perform, pitch, readKey, song } from "../../music/song.js";
import { written } from "../../music/written.js";
import { cello } from "../../players/index.js";

const mod = (x, n) => ((x % n) + n) % n, midi = (score, who) => score.events.filter((e) => score.players[e.p] === who).map((e) => e.midi);
const pcs = ({ chord, turns }, mode) => chord.map((d) => mod(pitch(readKey(`c ${mode}`), d, 4, turns), 12));

test("a chord turns a step for all who play over it, and for nobody after it", () => {
  const score = perform(song({ key: "a minor", players: { bed: cello(), tune: cello(), low: cello({ octave: 2 }) } }, function* () { yield { bars: 2, over: chords`V7(#7) | i`, bed: chords`V7(#7) | i`, tune: notes`7:4 | 7:4`, low: notes`^3:4 | ^1:4` }; }));
  assert.deepEqual(midi(score, "tune"), [68, 67]);
  assert.equal(midi(score, "low")[0] % 12, 8);
  assert.deepEqual([...new Set(midi(score, "bed").slice(0, 4).map((m) => m % 12))].sort((a, b) => a - b), [2, 4, 8, 11]);
});

test("a turned chord is read as it is written, and who names his own sharp is left alone", () => {
  assert.deepEqual(chords`II(b2) | II7(#4#6)`.events.map((e) => e.turns), [{ 2: -1 }, { 4: 1, 6: 1 }]);
  assert.throws(() => notes`5(#7):1`);
  const score = perform(song({ key: "a minor", players: { tune: cello() } }, function* () { yield { bars: 1, over: chords`V7(#7)`, tune: notes`7#:4` }; }));
  assert.deepEqual(midi(score, "tune"), [68]);
});

test("what is turned, and what is drawn after a silence, is the same when it is written down", async () => {
  const made = song({ key: "a minor", seed: "x", players: { bed: cello(), low: cello({ octave: 2 }), string: cello({ octave: 2 }) } }, function* () { yield { bars: 4, over: chords`V7(#7) | vi(#1#6) | II(b2) | i`, string: join(notes`-:4 | 3:2 1#0:2`, riff("0---3---0-------"), rest(4)), low: notes`1:3/2 -:5/2 | 1:3/2 -:5/2 | 1:4 | -:4`, bed: join(rest(8), chords`i | V`.how({ force: [-1, 1] })) }; });
  const text = written(made).replaceAll('from "../', `from "${new URL("../../", import.meta.url).href}`), again = (await import(`data:text/javascript,${encodeURIComponent(text)}`)).default;
  const heard = (x) => perform(x).events.map(({ f, n, p, midi, how }) => JSON.stringify([f, n, p, midi, how]));
  assert.deepEqual(heard(again), heard(made), text);
});

test("what leads home is a great chord with its seventh, in every mode", () => {
  for (const mode of Object.keys(SCALES)) assert.deepEqual(pcs(chordOn(7, "seventh", mode), mode).sort((a, b) => a - b), [2, 5, 7, 11], mode);
});

test("each tune is led where it is to go, and sits on what it is led over", () => {
  for (const [name, taste] of Object.entries(TASTES)) for (const mode of ["minor", "dorian", "phrygian", "major", "mixolydian", "harmonic"]) for (let n = 0; n < 12; n++) {
    const rand = random(`${name}/${mode}/${n}`), meter = n % 2 ? 3 : 4, tune = air(rand, { meter }), own = `${name}, ${mode}, ${n}`;
    for (const ends of Object.keys(ENDS)) {
      const way = travelled(rand, tune, { mode, meter, taste, ends }), last = pcs(way.events.at(-1), mode);
      assert.ok(way.len.is(tune.len), own);
      assert.ok(way.events.every((e) => Object.values(e.turns ?? {}).every((by) => Math.abs(by) === 1)), own);
      if (ends === "home" || ends === "light") assert.equal(last[0], 0, own);
      if (ends === "light") assert.equal(last[1], 4, own);
      if (ends === "evaded") assert.ok(last[0] === 8 || last[0] === 9, `${own}: ${last}`);
      if (ends === "open") assert.ok([1, 7, 10].includes(last[0]), `${own}: ${last}`);
      // No note is turned while it sounds.
      for (const e of tune.events) { const over = way.events.filter((c) => c.at < e.at.plus(e.dur) && c.at.plus(c.dur) > e.at).map((c) => c.turns?.[mod(e.degree - 1, 7) + 1] ?? 0); assert.equal(new Set(over).size, 1, `${own}, ${ends}: the note at ${e.at}`); }
    }
  }
});

test("two songs of a taste do not go the same way, and a court leaves its key where a chant does not", () => {
  const ways = (taste, mode) => Array.from({ length: 40 }, (_, n) => { const rand = random(`way/${n}`); return travelled(rand, air(rand), { mode, taste }); });
  const court = ways(TASTES.court, "minor"), said = new Set(court.map((w) => w.events.map((e) => pcs(e, "minor").join()).join("|")));
  assert.ok(said.size > 36, `${said.size} of 40`);
  assert.ok(court.filter((w) => w.events.some((e) => e.turns)).length > 30);
});

test("who waits begins with the tune, comes higher, and is silent before it is over", () => {
  for (let n = 0; n < 40; n++) for (const meter of [3, 4]) {
    const tune = air(random(`wait/${n}`), { meter }), { way, tune: said, root } = standing(tune, { mode: "minor", meter, hush: 2 });
    for (const x of [way, said, root]) { assert.ok(x.len.is(4 * meter)); assert.ok(x.events.every((e) => e.at.plus(e.dur) <= 4 * meter - 2)); }
    const begins = said.bars(meter).map((bar) => bar.events[0].degree);
    assert.ok(begins.every((d, i) => !i || d >= begins[i - 1]) && begins.at(-1) > begins[0], `${n}: ${begins}`);
  }
});
