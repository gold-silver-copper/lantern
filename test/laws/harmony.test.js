// Chords that leave the key and come back, and what plays over them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, join, notes, rest, riff } from "../../music/phrase.js";
import { perform, song } from "../../music/song.js";
import { written } from "../../music/written.js";
import { cello } from "../../players/index.js";

const midi = (score, who) => score.events.filter((e) => score.players[e.p] === who).map((e) => e.midi);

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
