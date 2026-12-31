// A song written out is that song: its text, read again, gives the same score and the same samples.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, join, notes, rest, riff, stack, tape } from "../../music/phrase.js";
import { cut } from "../../music/cut.js";
import { perform, song } from "../../music/song.js";
import { written } from "../../music/written.js";
import { cello, deck, drums, piano, player, violin } from "../../players/index.js";
import { Renderer } from "../../engine/render.js";
import { ENDS, WRITTEN, of } from "../songs.js";
import { differ, read } from "../written.js";

const RATE = 48000;
const one = (section, players = { x: piano(), d: drums() }, more = {}) => song({ players, ...more }, function* () { yield { bars: 4, ...section }; });
const again = async (made) => { const text = written(made); assert.equal(differ(perform(made), perform(await read(text))), "", text); return text; };

test("twelve songs of each genre are the same score, event for event, when their text is read again", async () => {
  for (const file of WRITTEN) for (const n of [...Array.from({ length: 12 }, (_, i) => i + 1), ...ENDS.map((mood) => `1${mood}`)]) {
    const made = await of(file, n), not = differ(perform(made), perform(await read(written(made))));
    assert.equal(not, "", `${file} ${n}: ${not}`);
  }
});

test("and the same samples, from the beginning and from the middle", async () => {
  for (const file of WRITTEN) {
    const made = await of(file, 2), both = [made, await read(written(made))].map((x) => [x, perform(x)]);
    for (const start of [0, both[0][1].sections[both[0][1].sections.length >> 1].f + 777]) {
      const [a, b] = both.map(([x, score]) => { const L = new Float32Array(12 * RATE), R = new Float32Array(12 * RATE); new Renderer(score, x, start).fill(L, R); return [L, R]; });
      const differs = a.reduce((n, side, k) => n + side.reduce((m, v, i) => m + (v === b[k][i] ? 0 : 1), 0), 0);
      assert.equal(differs, 0, `${file}: ${differs} samples from ${start}`);
    }
  }
});

test("what is written out from a text is still that song", async () => {
  for (const file of WRITTEN) { const made = await of(file, 1); assert.equal(differ(perform(made), perform(await read(written(await read(written(made)))))), "", file); }
});

test("what no song says yet can be written too", async () => {
  const tune = notes`5:3/2~ 6:1/2_ 1+3+8:2%33 | ^1:1>-2 3#7:1 -:1 2b,:1*3@pizz`;
  await again(one({ x: tune, d: hits({ kick: "a-b-", hat: "x-3-" }, 1 / 4, { a: 41, b: "20'3.5 - 90,12" }) }));
  await again(one({ x: tune.means("aches"), over: chords`i7:3/2 -:1/2 VI:2 | iv v` }, { x: violin(), d: drums() }));
  await again(one({ x: tune.how({ rock: [0, 1, 0.3] }) }, { x: violin() }));
  await again(one({ x: notes`1:4 | 2:4 | 3:4 | 4:4`.how({ rock: [0, 1, 0.3], bright: [1, -1] }).slice(4, 12) }, { x: cello({ level: -3 }) }));
  await again(one({ x: riff("0-x.3---X-v-s---").loud(0.8), d: stack(hits({ crash: "x" }, 16).reverse(), hits({ snare: "x-x-x-" }, 1 / 6)) }));
  await again(one({ d: stack(hits({ kick: "X---X---" }), hits({ snare: "----X---", hat: "x-x-x-x-" }).means("locks")) }));
  await again(one({ x: tune.pitch(-5), d: cut(tape(hits({ kick: "x--x", snare: "--x-" }), "break", { worn: 0.123456 }), "ab c3_ e'2.5:3/4 .:1/4 b+1/8 | h<_ g8/_ a%40", tape(hits({ tom: "xx" }), "studio")) }));
  await again(one({ x: tune }, { x: { ...violin({ level: -2 }), pan: 0.3 } }, { bpm: 71, swing: 0.6 }));
});

test("any cut of a curve that goes over many bars can be written, however short the notes left in it are", async () => {
  // (32 beats and the note of three quarters at 8: a song had no text for its sub.)
  for (const long of [16, 32, 64, 128]) for (const dur of [1 / 8, 1 / 6, 1 / 4, 1 / 3, 3 / 4, 1]) for (const at of [0, 8, long / 2 + 1 / 3, long - 5 / 4]) {
    const drawn = notes`1:1`.lasting(1).map((e) => ({ ...e, dur: e.dur.times(dur) })).late(at).lasting(long).how({ rock: [-0.2, 0, 0.6] }), from = Math.floor(at);
    await again(one({ x: drawn.slice(from, from + 1 + (at % 1 ? 1 : 0)).lasting(4) }, { x: violin() }));
  }
});

test("a note that lies in lines within lines, each with a curve of its own length, can be written, and so can the whole", async () => {
  // (A breath of 20 or 28 beats that begins with a rest, in a hum of 112, in a song of its own: a choir under copies of a tape.)
  const breath = (long, wait) => join(rest(wait), notes`1:3 5:4 4:1 3:2`.loop(long - wait)).curve({ force: [0.85, -0.4, 0.2, 0.9] });
  const two = join(breath(20, 0), breath(28, 3), breath(20, 1), breath(28, 0)).lasting(112).curve({ bright: [-0.85, -0.5, 0.55, -0.15] }), three = join(rest(8), two).lasting(128).how({ rock: [-0.6, 0.7] });
  for (const line of [two, three]) {
    for (let at = 0; at < line.len; at += 5) for (const long of [1, 4]) await again(one({ bars: 1, x: line.slice(at, at + long).lasting(4) }, { x: violin() }));
    const text = await again(one({ bars: line.len / 4, x: line }, { x: violin() }));
    assert.ok(text.includes("curve({ bright") && text.includes("curve({ force"), text);
  }
});

test("a cut begins where it begins, and not at the eighth beside it: out of a tape that ran slower before it was cut, and turned round", async () => {
  // (Slowed first and cut then, what lay at 3/2 lies at 1439/960.)
  const beat = tape(hits({ kick: "X---x-x-", snare: "--x---x-" }).loop(8), "break");
  for (const semis of [-0.012, -0.03, -0.24]) for (const slow of [1, 1.0004, 1.17]) {
    const strip = slow === 1 ? beat.pitch(semis) : beat.pitch(semis).slow(slow, 0.07), piece = (at, long) => strip.slice(at, at + long);
    for (const x of [piece(3 / 2, 1 / 2), piece(2, 1), piece(3, 1).reverse(), strip.take(2).reverse().take(1), join(piece(3 / 2, 1 / 2), rest(1 / 2), piece(2, 1), piece(3, 1).again(4).reverse(), piece(3, 1).crush(3))]) await again(one({ d: x.lasting(4) }));
  }
});

test("a cut whose last roll goes down leaves its quote where it is", async () => {
  // (Two of 24 breakcores had a text that was no program.)
  const loop = tape(hits({ kick: "X---x-x-", snare: "--x---x-" }).loop(8), "break"), ends = "ab cd ef gh4\\", text = await again(one({ d: cut(loop, ends), x: notes`1:4` }));
  assert.ok(text.includes("h4\\ `"), text);
  await again(one({ d: cut(loop, `${ends} | ${ends}`), e: cut(loop, `ab4\\ ${ends.slice(6)} ab`) }, { d: drums(), e: drums("studio") }));
});

test("a line with a curve that was turned round can be written, whole, going round, cut, and beside the one it was", async () => {
  const sky = notes`5:13 3:7 7:11 -:3 1:10`.curve({ bright: [-0.6, 0.3, -0.4], force: [-0.45, 0.15, -0.45] }), back = sky.reverse(), say = (x) => again(one({ bars: Math.ceil(x.len / 4), x }, { x: violin() }));
  assert.ok((await say(back)).includes(".reverse()"));
  await say(back.loop(100));
  await say(join(rest(5), sky, rest(3), back.loop(61), rest(3)));
  for (let at = 0; at < back.len; at += 7) await say(back.slice(at, at + 4));
  // One way within the other, and both.
  await say(join(back, sky).how({ rock: [-0.5, 0.8, 0] }));
  await say(join(back, sky).how({ rock: [-0.5, 0.8, 0] }).reverse());
  await say(notes`1:4 5:4`.how({ rock: [0, 1] }).reverse().how({ bright: [-0.4, 0.7] }));
});

test("a player of a song's own is not made up", () => {
  assert.throws(() => written(one({ x: notes`1` }, { x: player(() => ({ note() {}, run() {} })) })), /x, a player of the song's own, cannot be written down/);
});

test("in what order gestures were drawn is no difference, and any other is", () => {
  const line = notes`1:2 3:2`, lifts = { force: [0, 1, -0.2] }, opens = { bright: [-0.9, 0.6] }, score = (x, player = violin()) => perform(one({ x }, { x: player }));
  const is = line.how(lifts).curve(opens), others = {
    "a point": line.how({ force: [0, 1, -0.3] }).curve(opens), "a corner": line.how(lifts).how(opens), "one gesture less": line.how(lifts), "each the other's": line.how({ bright: lifts.force }).curve({ force: opens.bright }),
    "how far it goes": line.how(lifts).lasting(8).curve(opens).lasting(4), "one note only": line.how(lifts).curve(opens).map((e, i) => (i ? { ...e, how: { ...e.how, force: { ...e.how.force, points: [0, 1, 0] } } } : e)),
  };
  assert.equal(differ(score(is), score(line.curve(opens).how(lifts))), "");
  for (const [what, x] of Object.entries(others)) assert.notEqual(differ(score(is), score(x)), "", what);
  // Nor is it for a tape of such a line: it has the print of any that sounds as it does, and is made once.
  const print = (x) => score(tape(x, violin()), deck()).events[0].tape.print;
  assert.equal(print(is), print(line.curve(opens).how(lifts)));
  for (const [what, x] of Object.entries(others)) assert.notEqual(print(is), print(x), `${what}, on a tape`);
});
