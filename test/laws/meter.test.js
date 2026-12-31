// A section may have bars of its own: five, seven, seven halves among fours, and all that counts bars counts them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, inBars, join, notes, rest, song, through } from "../../music/index.js";
import { perform } from "../../music/song.js";
import { written } from "../../music/written.js";
import { barOf } from "../../engine/bars.js";
import { view } from "../../engine/view.js";
import { Clock } from "../../players/dsp.js";
import { page } from "../../studio/page.js";
import { cello, drums, epiano, violin, wobble } from "../../players/index.js";
import { differ, read } from "../written.js";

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

test("a page shows the bars a section has, and finds the bar a frame is in", () => {
  const score = view(perform(made)), text = (i) => page(score, i).lines.map((line) => line.map((x) => x.text).join("")).join("\n");
  assert.match(text(1), /bars: 4, meter: 7 \/ 2, heat/);
  assert.match(text(2), /bars: 2, meter: 5, heat/);
  assert.doesNotMatch(text(0), /meter/);
  assert.equal(barOf(score.at, score.at[3] + 1.75 * BEAT), 3.5);
});

test("written out and read again it is the same song, in its own bars", async () => {
  const text = written(made);
  assert.match(text, /meter: 7 \/ 2/);
  assert.match(text, /const \{[^}]*notes: notes7_2[^}]*\} = inBars\(7 \/ 2\);/);
  assert.equal(differ(perform(made), perform(await read(text))), "", text);
  const all = song({ meter: 7 / 2, players: { x: epiano() } }, function* () { yield { bars: 4, over: way, x: way.arp(1 / 2) }; yield { bars: 2, meter: 4, x: chords`i | iv v` }; });
  const other = written(all);
  assert.match(other, /meter: 7 \/ 2/);
  assert.equal(differ(perform(all), perform(await read(other))), "", other);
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

test("a long curve through sections whose metre changes is written down as one line, and read again it is the same", async () => {
  // (46 beats; the notes lie over both borders, at 12 and at 26.)
  const line = notes`1:13 3:9 5:24`.curve({ bright: [-0.9, -0.5, 0.1, 0.6, -0.3] }).how({ force: [0, 1, -0.2] });
  for (const meters of [[undefined, 7 / 2, undefined], [7 / 2, undefined, 5]]) {
    const made = cut(through(line), violin(), meters), score = perform(made), text = written(made);
    const held = score.events.filter((e) => score.players[e.p] === "x");
    assert.equal(held.length, meters[0] ? 4 : 3, "no border strikes it again");
    assert.ok(held.filter((e) => e.through).length >= 2 && score.sections.some((x) => x.meter === 7 / 2));
    assert.equal(differ(score, perform(await read(text))), "", text);
    assert.equal(text.match(/through\(/g).length, 1, text);
    assert.equal(text.match(/curve\(/g).length, 1, text);
  }
  // A mouth's rate and what it turns into, as a wub has them; and over a line that goes round where nobody counts.
  const wub = through(notes`1:19~ 4:12 -:3`.how({ rate: [4, 1 / 16, 3], glide: [0, -5, 0] }).curve({ open: [-0.5, 0.8, 0] })), made = cut(wub, wobble("deep"));
  assert.equal(differ(perform(made), perform(await read(written(made)))), "", written(made));
});

test("and so is a curve of which each section has its own piece, cut where its bars are of another length", async () => {
  const tune = notes`1:3/2 3:1/2 5:2 4:3/4 3:1/4 2:3 1:4 -:1`.loop(46), drawn = tune.curve({ bright: [-0.9, 0.1, 0.6, -0.3] }).how({ rock: [-0.5, 1] });
  // (One curve within another too: every thirteen beats somebody breathes.)
  const within = join(...[0, 13, 26, 39].map((at) => tune.slice(at, Math.min(46, at + 13)).curve({ force: [0.8, -0.4, 0.5] }))).lasting(46).how({ rock: [-0.5, 1] });
  for (const line of [drawn, within]) for (const meters of [[undefined, 7 / 2, undefined], [7 / 2, 5, 3]]) {
    const made = cut((from, to) => line.slice(from, to), violin(), meters), text = written(made);
    assert.equal(differ(perform(made), perform(await read(text))), "", text);
    // (A breath within is told whole, from its own beginning, and may be told in fours wherever it is cut.)
    if (line === drawn) assert.match(text, /notes7_2/, text);
  }
});

test("a line runs through bars of any length, and a hand that does leans on the beats of each", async () => {
  const x = through(notes`1:6`), d = through(hits({ hat: "x-" })), run = song({ bpm: 120, players: { x: epiano(), d: drums() } }, function* () { yield { bars: 1, x, d }; yield { bars: 2, meter: 7 / 2, x, d }; yield { bars: 1, x, d }; });
  const s = perform(run, 48000, { still: true }), f = (who) => s.events.filter((e) => s.players[e.p] === who);
  assert.deepEqual(f("x").map((e) => [e.f / BEAT, e.n / BEAT]), [[0, 6], [6, 6], [12, 3]]);
  const vel = new Map(f("d").map((e) => [e.f / BEAT, e.vel]));
  // (The second bar of seven begins at seven and a half: there it is the first beat, and at eight it is half of one.)
  assert.ok(vel.get(7.5) > vel.get(8) + 0.05 && vel.get(4) > vel.get(4.5) + 0.05);
  assert.equal(differ(s, perform(await read(written(run)), 48000, { still: true })), "", written(run));
});

test("bars there cannot be are refused, by the section that has them", () => {
  const with_ = (meter) => () => perform(song({ players: { x: epiano() } }, function* () { yield { bars: 1, x: rest(4) }; yield { bars: 1, meter, x: rest(4) }; }));
  for (const bad of [7 / 3, 0, 1, 13, "7/2", NaN, null]) assert.throws(with_(bad), /section 2: a bar has 2 to 12 beats/, `${bad}`);
  assert.throws(() => song({ meter: 1.25 }, function* () {}), /a bar has 2 to 12 beats/);
  assert.throws(() => seven.notes`1:4 | 1:3`, /bar line at beat 4/);
});
