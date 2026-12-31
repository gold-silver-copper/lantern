// A section may have bars of its own: five, seven, seven halves among fours, and all that counts bars counts them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, inBars, join, notes, rest, song, through } from "../../music/index.js";
import { perform } from "../../music/song.js";
import { barOf } from "../../engine/bars.js";
import { view } from "../../engine/view.js";
import { Clock } from "../../players/dsp.js";
import { cello, drums, epiano, violin, wobble } from "../../players/index.js";

const seven = inBars(7 / 2), five = inBars(5), BEAT = 24000;
const way = seven.chords`i | VI:2 iv:3/2`;
const made = song({ bpm: 120, players: { x: epiano(), d: drums(), low: cello({ octave: 2, loose: 0 }) }, seed: 3 }, function* () {
  yield { name: "four", bars: 2, x: notes`1:4 | 5:4` };
  yield { name: "seven", bars: 4, meter: 7 / 2, over: way, x: way, low: seven.notes`1:3/2 1:2 | ^1:7/2`, d: hits({ kick: "X------X------", hat: "x-x-x-x-x-x-x-" }), sweep: { x: [0.4, 1] }, move: { x: { level: [-12, 0] } } };
  yield { name: "five", bars: 2, meter: 5, pace: [1, 0.5], x: five.notes`1:5 | 3:5` };
  yield { name: "four again", bars: 1, x: notes`1:4`, d: hits({ kick: "X---" }) };
});

test("bars are as long as their section says, and those after it begin where it ends", () => {
  const s = perform(made), long = s.at.slice(1).map((f, i) => f - s.at[i]);
  assert.equal(s.bars, 9);
  assert.deepEqual(long.slice(0, 6), [4, 4, 3.5, 3.5, 3.5, 3.5].map((x) => x * BEAT));
  assert.equal(long[8], 4 * BEAT);
  // (From one pace to half of it, evenly: half as long again.)
  assert.ok(Math.abs(long[6] + long[7] - 15 * BEAT) < 2 && long[7] > long[6]);
  assert.deepEqual(s.sections.map((x) => [x.bar, x.f, x.meter]), [[0, 0, undefined], [2, s.at[2], 7 / 2], [6, s.at[6], 5], [8, s.at[8], undefined]]);
  assert.equal(s.sounding, s.at[9]);
  // A clock that players and the desk read has the same beats.
  const clock = new Clock(s), beats = [0, 4, 8, 11.5, 15, 18.5, 22, 27, 32];
  beats.forEach((beat, b) => assert.ok(Math.abs(clock.at(s.at[b]).beat - beat) < 1e-3, `bar ${b + 1} at beat ${clock.at(s.at[b]).beat}`));
});

test("whoever plays, plays on those bars: a kick, a chord and a root on each that has one", () => {
  const s = perform(made, 48000, { still: true }), of = (who, test = () => true) => [...new Set(s.events.filter((e) => s.players[e.p] === who && test(e)).map((e) => e.f))], inside = s.at.slice(2, 6);
  const kicks = of("d", (e) => e.hit === "kick");
  for (const f of inside) assert.ok(kicks.includes(f), `a kick at ${f}`);
  assert.deepEqual(of("x").filter((f) => f >= s.at[2] && f < s.at[6]), [0, 1, 1 + 2 / 3.5, 2, 3, 3 + 2 / 3.5].map((b) => Math.round(s.at[2] + 3.5 * BEAT * b)));
  // A bass over its chord: the sixth step under the second bar, the first under the first.
  const low = s.events.filter((e) => s.players[e.p] === "low");
  assert.equal(low.filter((e) => e.f < s.at[3])[0].midi % 12, 9);
  assert.equal(low.find((e) => e.f >= s.at[3]).midi % 12, 5);
});

test("a hand on the hats leans on the beats of its own bars", () => {
  const s = perform(song({ players: { d: drums() } }, function* () { yield { bars: 8, meter: 7 / 2, d: hits({ hat: "x-x-x-x-x-x-x-" }) }; }), 48000, { still: true });
  const mean = (test) => { const all = s.events.filter((_, i) => test(i % 7, i / 7 | 0)).map((e) => e.vel); return all.reduce((a, b) => a + b, 0) / all.length; };
  // (In every other bar what is a beat is half of one as the whole song counts.)
  for (const odd of [0, 1]) assert.ok(mean((k, bar) => bar % 2 === odd && k % 2 === 0) > mean((k, bar) => bar % 2 === odd && k % 2 === 1) + 0.02, `bars ${odd}`);
});

test("a page is told the bars a section has, and finds the bar a frame is in", () => {
  const score = view(perform(made));
  assert.deepEqual(score.sections.map((x) => [x.bar, x.bars, x.meter]), [[0, 2, undefined], [2, 4, 7 / 2], [6, 2, 5], [8, 1, undefined]]);
  assert.equal(barOf(score.at, score.at[3] + 1.75 * BEAT), 3.5);
});

/** Three bars of four, then of seven halves, then of four again, and `x` in each: a line for all of them, or what is made for the beats from one to another. */
const cut = (x, player = violin(), meters = [undefined, 7 / 2, undefined]) => song({ bpm: 120, key: "e minor", players: { x: player, d: drums() }, seed: 7 }, function* () {
  let at = 0;
  for (const [i, bars] of [3, 4, 5].entries()) {
    const from = at, meter = meters[i];
    at += bars * (meter ?? 4);
    yield { name: `${meter ?? 4}`, bars, ...(meter && { meter }), heat: [0.5, 1, 0.7][i], x: typeof x === "function" ? x(from, at) : x, d: hits({ kick: "X---" }) };
  }
});

test("bars there cannot be are refused, by the section that has them", () => {
  const with_ = (meter) => () => perform(song({ players: { x: epiano() } }, function* () { yield { bars: 1, x: rest(4) }; yield { bars: 1, meter, x: rest(4) }; }));
  for (const bad of [7 / 3, 0, 1, 13, "7/2", NaN, null]) assert.throws(with_(bad), /section 2: a bar has 2 to 12 beats/, `${bad}`);
  assert.throws(() => song({ meter: 1.25 }, function* () {}), /a bar has 2 to 12 beats/);
  assert.throws(() => seven.notes`1:4 | 1:3`, /bar line at beat 4/);
});
