// What has to be true of a tape, whoever is on it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Renderer } from "../../engine/render.js";
import { view } from "../../engine/view.js";
import { cut } from "../../music/cut.js";
import { chords, hits, join, notes, rest, tape } from "../../music/phrase.js";
import { perform, song } from "../../music/song.js";
import { q } from "../../music/time.js";
import { written } from "../../music/written.js";
import { Clock } from "../../players/dsp.js";
import { cello, choir, deck, drums, lead, organ, piano, player } from "../../players/index.js";
import { Front, Tapes } from "../../players/tape.js";
import { differ, read } from "../written.js";

const RATE = 48000, THEME = notes`5:3/2 6:1/2 8:2 | 7:1/2 6:1/2 5:1 3:2`, BEAT = hits({ kick: "X-----x-X-x-----", snare: "----X--o-o--X--o" });
/** A tone with nothing in it that jumps. */
const tone = () => lead({ voices: 1, open: 700 }), HELD = notes`1:8`;
const of = (line, section = {}, about = {}) => song({ bpm: 120, key: "a minor", ...about, players: { reel: deck(), ...about.players } }, function* () { yield { bars: Math.ceil(line.len / 4), reel: line, ...section }; });
/** The deck alone, `from` a frame on: what began before it is resumed there. */
function heard(made, { from = 0, score = perform(made) } = {}) {
  const p = score.players.indexOf("reel"), events = score.events.filter((e) => e.p === p), inst = made.players.reel.make(score), n = score.sounding - from, [L, R] = [new Float32Array(n), new Float32Array(n)];
  inst.ready(events, from);
  for (const e of events) if (e.f < from && e.f + e.n > from) inst.resume(e, from - e.f);
  for (let i = 0, k = events.filter((e) => e.f < from).length; i < n;) {
    while (events[k]?.f <= from + i) inst.note(events[k++]);
    const to = Math.min(n, i + 128 - (i % 128), (events[k]?.f ?? Infinity) - from);
    inst.run(L, R, i, to); i = to;
  }
  return [L, R];
}
const peak = (x) => x.reduce((a, v) => Math.max(a, Math.abs(v)), 0), step = (x) => { let s = 0; for (let i = 1; i < x.length; i++) s = Math.max(s, Math.abs(x[i] - x[i - 1])); return s; };
/** A copy of a copy, so many times. */
const copies = (line, many, how) => { for (; many > 0; many--) line = tape(line, deck(), how); return line; };
/** How many samples of two sounds are more than so far apart. */
const apart = (a, b, by = 0) => { assert.equal(a.length, b.length); let n = 0; for (let i = 0; i < a.length; i++) if (!(Math.abs(a[i] - b[i]) <= by)) n++; return n; };

test("any player can be taped, and the same line is the same sound", () => {
  for (const who of [cello, piano, () => choir({ singers: 1 }), () => organ("flute"), () => drums("studio")]) {
    // (Recorded twice: without its print nobody knows that it is there already.)
    const line = who().drums ? BEAT : THEME, [a, b] = [0, 1].map(() => {
      const made = of(tape(line, who())), score = perform(made);
      score.events = score.events.map((e) => ({ ...e, tape: { ...e.tape, print: undefined } }));
      return heard(made, { score });
    });
    assert.ok(peak(a[0]) > 0.02 && peak(a[0]) < 1.5, `it peaks at ${peak(a[0])}`);
    for (const side of [0, 1]) assert.equal(apart(a[side], b[side]), 0);
  }
});

test("a line on tape has its key and its chords; equal tapes are one", () => {
  const way = chords`iv | v`, line = notes`^1:4 | ^3:4`, on = (more, key) => perform(of(tape(line, cello(), more), { key })).events[0].tape;
  assert.deepEqual(on({ over: way }, "a minor").events.map((e) => e.midi % 12), [2, 7]);
  assert.equal(on({ over: way }, "a minor").print, on({ over: way }, "a minor").print);
  assert.notEqual(on({ over: way }, "a minor").print, on({ over: way }, "b minor").print);
  assert.equal(on({ over: way, key: "a minor" }, "b minor").print, on({ over: way }, "a minor").print);
});

test("a tape cut and joined again is that tape, sample for sample", () => {
  for (const loop of [tape(THEME, cello()), tape(BEAT, "break")]) {
    const [whole, pieces] = [loop, join(loop.slices(8))].map((x) => heard(of(x.loop(8))));
    for (const side of [0, 1]) assert.equal(apart(whole[side], pieces[side]), 0);
  }
});

test("turned round, a cut is the taped sound backwards", () => {
  const loop = tape(THEME, cello()), [on] = heard(of(join(loop.slice(2, 4), rest(2)))), [back] = heard(of(join(loop.slice(2, 4).reverse(), rest(2)))), n = RATE;
  let wrong = 0;
  for (let i = 100; i < n - 100; i++) if (Math.abs(on[i] - back[n - i]) > 1e-6) wrong++;
  assert.equal(wrong, 0);
  assert.ok(peak(on) > 0.02);
});

test("no cut of a held note clicks, wherever and however it is cut", () => {
  const loop = tape(HELD, tone(), { worn: 0, room: 0 }), [whole] = heard(of(loop)), most = 2.2 * step(whole.subarray(4800)) + 0.03 * peak(whole);
  for (const text of [".b .d .f .g", "a. c. e. g.", ".b< .d< .f< .g<", "p a b< c<", ".b~ .d~", "a a a a"]) {
    const [x] = heard(of(cut(loop, text)));
    assert.ok(peak(x) > 0.1 * peak(whole), text);
    assert.ok(step(x) < most, `${text}: a step of ${step(x)}, where ${most} would do`);
  }
  // (And it goes round without one.)
  const [round] = heard(of(loop.loop(16)));
  assert.ok(step(round) < most, `round and round: ${step(round)}`);
});

test("what a tape begins with keeps its attack", () => {
  const loop = tape(hits({ kick: "X-------" }), "machine"), first = (text) => peak(heard(of(cut(loop, text)))[0].subarray(text === "a" ? 0 : 3 * RATE / 4, (text === "a" ? 0 : 3 * RATE / 4) + 144));
  assert.ok(first("a") > 0.7 * first("b c d a"), `${first("a")} against ${first("b c d a")}`);
});

test("a cut on a stroke has the whole of its attack and no step; in a held tone it does not click", () => {
  const energy = (x) => x.reduce((sum, v) => sum + v * v, 0), dB = (a, b) => Math.abs(10 * Math.log10(a / b)), on = RATE / 2;
  const loop = tape(hits({ kick: "X-------", snare: "----X---" }), "break", { worn: 0 }), [whole] = heard(of(loop)), there = whole.subarray(on, on + 144);
  for (const line of [loop.slice(1, 2), loop.slice(1, 3 / 2)]) {
    const [x] = heard(of(join(rest(1), line, rest(q(3).minus(line.len))))), own = x.subarray(on, on + 144);
    assert.ok(dB(energy(own), energy(there)) < 0.5, `its energy is ${energy(own)}, and ${energy(there)} on the tape`);
    assert.ok(2 * dB(peak(own), peak(there)) < 0.5, `its peak is ${peak(own)}, and ${peak(there)} on the tape`);
    assert.ok(Math.abs(own[0]) < 1e-6, `it begins with a step of ${own[0]}`);
  }
  const tones = tape(HELD, tone(), { worn: 0, room: 0 }), [held] = heard(of(tones)), most = 2.2 * step(held.subarray(4800)) + 0.03 * peak(held);
  for (const from of [1, 9 / 8, 5 / 4, 11 / 8]) for (const semis of [0, 5]) {
    const [x] = heard(of(join(rest(1), tones.slice(from, from + 1).pitch(semis), rest(2))));
    assert.ok(step(x) < most * 2 ** (semis / 12), `from beat ${from}, ${semis} semitones up: a step of ${step(x)}`);
  }
});

test("a kit's sides come in without its middle being another, and hardly lean to the other side", () => {
  const n = RATE / 2, power = (x) => x.subarray(n / 2).reduce((sum, v) => sum + v * v, 0);
  for (const hz of [40, 80, 150, 250, 350, 500, 800, 1500, 4000]) {
    const x = Float32Array.from({ length: n }, (_, i) => 0.5 * Math.sin((2 * Math.PI * hz * i) / RATE)), [L, R] = [x.slice(), new Float32Array(n)];
    new Front(RATE, 1).run(L, R, n);
    assert.ok(power(R) < 1.8 * power(L), `${hz} Hz: on the right ${power(R) / power(L)} of what is on the left`);
    if (hz >= 800) assert.ok(power(R) < 0.3 * power(L), `${hz} Hz has lost its side`);
    assert.equal(apart(L.map((v, i) => v + R[i]), x, 1e-6), 0, `${hz} Hz: the middle is another`);
  }
});

test("a tape goes as its section does: slower and lower, and to its very end", () => {
  const loop = tape(HELD, tone(), { worn: 0, room: 0 }), made = of(loop, { pace: [1, 0.4] }), score = perform(made), [x] = heard(made), clock = new Clock(score);
  /** Turns a second about a frame: the way up through nothing, of a tone whose lowest partial is its strongest. */
  const turns = (at) => { let [low, n, was] = [0, 0, 0]; for (let i = at - 9600; i < at + 4800; i++) { low += (x[i] - low) * 0.02; if (i >= at - 4800 && was < 0 && low >= 0) n++; was = low; } return n; };
  const [a, b] = [0.2 * RATE, x.length - 9600].map((f) => ({ turns: turns(Math.max(9600, f)), pace: clock.at(Math.max(9600, f)).pace }));
  assert.ok(Math.abs(b.turns / a.turns / (b.pace / a.pace) - 1) < 0.12, `${a.turns} and ${b.turns} turns at ${a.pace} and ${b.pace}`);
  assert.ok(peak(x.subarray(x.length - 960)) > 0.2 * peak(x), "it is there to the end");
  // (And so is a kit's: what is on its last beat is heard on the last beat of the section.)
  const kit = of(tape(hits({ kick: "------------X---" }), "machine"), { pace: [1, 0.4], bars: 1 }), it = perform(kit), [y] = heard(kit), from = new Clock(it);
  const struck = y.findIndex((v) => Math.abs(v) > 0.3 * peak(y));
  assert.ok(Math.abs(from.at(struck).beat - 3) < 0.05, `struck on beat ${from.at(struck).beat}`);
  const lit = view(it).lit[0][0];
  assert.ok(Math.abs(from.at(lit).beat - 3) < 0.01, `lit on beat ${from.at(lit).beat}`);
});

test("gone to at any frame, it is what it would have been", () => {
  const loop = tape(THEME, cello());
  const cuts = { "as it is": loop, backwards: loop.reverse(), higher: loop.pitch(3), crushed: loop.crush(9), "drawn out": loop.take(4).slow(2, 0.06).map((e) => ({ ...e, dur: e.dur.times(2) })).lasting(8), pieces: cut(loop, "a_ c< d3/ f~_ h#") };
  for (const [name, line] of Object.entries(cuts)) for (const pace of [1, 0.7, [1, 0.45]]) {
    const made = of(line, { pace }), all = heard(made);
    for (const from of [17, 9001, 60001, Math.round(all[0].length * 0.83)]) {
      const some = heard(made, { from });
      for (const side of [0, 1]) assert.equal(apart(all[side].subarray(from), some[side], 1e-6), 0, `${name}, pace ${pace}, from ${from}`);
    }
  }
});

test("what is drawn out can be crushed too", () => {
  const long = (x) => heard(of(x.take(4).slow(2, 0.06).map((e) => ({ ...e, dur: e.dur.times(2) })).lasting(8)))[0], loop = tape(THEME, cello());
  assert.ok(apart(long(loop), long(loop.crush(14)), 1e-3) > RATE / 4);
});

test("nobody is asked for more than a block, and what is too long is told", () => {
  let most = 0;
  const own = () => player(() => ({ note() {}, run(L, R, from, to) { most = Math.max(most, to, L.length); for (let i = from; i < to; i++) L[i] += 0.1; } }));
  heard(of(tape(HELD, own())));
  assert.equal(most, 128);
  assert.throws(() => perform(of(tape(notes`1:200`, own()))), /a tape of 100 s: 60 are the most/);
  const many = join(...[1, 2, 3, 4, 5, 6].map((degree) => tape(notes(`${degree}:100`), own())));
  assert.throws(() => perform(of(many)), /240 s at most/);
  assert.throws(() => tape(THEME, 3), /a tape is of a beat by a kit/);
  assert.throws(() => tape(tape(THEME, cello()), deck(), { over: chords`i` }), /a copy is of cuts/);
  assert.throws(() => perform(of(tape(tape(THEME, cello()), cello()))), /only a deck/);
  assert.throws(() => perform(of(tape(THEME, deck()))), /nothing to play but tapes/);
  assert.throws(() => copies(tape(THEME, cello()), 9), /9 times over: 8 are the most/);
  assert.throws(() => heard(of(THEME)), /a deck plays tapes/);
});

test("written out and read again it is the same score and the same sound", async () => {
  const way = chords`i VI | iv v7`, loop = tape(THEME, { ...cello({ level: -4 }), pan: 0.2 }, { over: way, worn: 0.7, room: 0.1 }), long = tape(notes`1:3 5:1 | 4:4 | 3:4 | 2:4`, piano(), { key: "d dorian", bpm: 90 });
  for (const line of [cut(loop, "ab c4/. d<_ g~_"), long.loop(32), join(cut(long, "a_ c_"), long.slice(10, 14), rest(2)), cut(loop, "aB c_ .D e_", tape(BEAT, "break"))]) {
    const made = of(line, { over: way }), text = written(made), back = await read(text);
    assert.equal(differ(perform(made), perform(back)), "", text);
    const [a, b] = [made, back].map((x) => { const L = new Float32Array(3 * RATE); new Renderer(perform(x), x).fill(L, new Float32Array(L.length)); return L; });
    assert.equal(apart(a, b), 0, text);
  }
});

test("a copy by a machine that nothing is wrong with is what it was made of", () => {
  for (const loop of [tape(THEME, cello()), tape(HELD, tone()), tape(BEAT, "break").loop(8)]) {
    const [a, b] = [loop, copies(loop, 2, { worn: 0, room: 0 })].map((x) => heard(of(x)));
    for (const side of [0, 1]) assert.equal(apart(a[side], b[side], 1e-6), 0);
  }
});

test("each copy loses: the eighth has less top and more noise than the first, is as loud and as long", () => {
  const print = tape(notes`5:1 8:1 6:1 5:1 -:4`, lead({ voices: 1, open: 9000 }), { worn: 0, room: 0 }), all = [1, 8].map((n) => copies(print, n, { worn: 0.6, room: 0 }));
  const [one, eight] = all.map((x) => heard(of(x))[0]), rms = (x) => Math.sqrt(x.reduce((sum, v) => sum + v * v, 0) / x.length), dB = (a, b) => 20 * Math.log10(a / b);
  /** What changes from sample to sample, twice over: nearly all of it is top. */
  const top = (x) => rms(x.map((v, i) => (i > 1 ? v - 2 * x[i - 1] + x[i - 2] : 0))), sung = (x) => x.subarray(4800, 2 * RATE), still = (x) => x.subarray(2.75 * RATE, 3.75 * RATE);
  assert.ok(dB(top(sung(eight)), top(sung(one))) < -3, `its top is ${dB(top(sung(eight)), top(sung(one)))} dB on the first's`);
  assert.ok(dB(rms(still(eight)), rms(still(one))) > 3, `its noise is ${dB(rms(still(eight)), rms(still(one)))} dB on the first's`);
  const lens = all.map((x) => new Tapes({ rate: RATE, bpm: 120 }).reel(perform(of(x)).events[0].tape).len);
  assert.ok(Math.abs(lens[0] - lens[1]) <= 1 && lens[0] === 4 * RATE, `${lens}`);
  for (const [name, line, how] of [["a lead", print, { worn: 0.6, room: 0 }], ["a cello in a room", tape(THEME, cello()), { worn: 1, room: 0.5 }], ["a break", tape(BEAT, "break"), {}]]) {
    const [a, b] = [1, 8].map((n) => { const [L, R] = heard(of(copies(line, n, how))); return Math.hypot(rms(L), rms(R)); });
    assert.ok(Math.abs(dB(b, a)) < 1.5, `${name} is ${dB(b, a)} dB louder the eighth time`);
  }
});

test("a copy is the same each time, whoever makes it; and equal ones are one", () => {
  const line = copies(cut(tape(THEME, cello()), "ab c<_ d~_ e_ f_ g4_ h_ i_"), 3, { worn: 0.9 }), scores = [0, 1].map(() => perform(of(line)));
  assert.equal(scores[0].events[0].tape.print, scores[1].events[0].tape.print);
  const [a, b] = scores.map((score) => {
    // (None has its print: all are made anew, and each once.)
    const bare = new Map(), anew = (reel) => { if (!bare.has(reel)) bare.set(reel, { ...reel, print: undefined, events: reel.events?.map((e) => (e.tape ? { ...e, tape: anew(e.tape) } : e)) }); return bare.get(reel); };
    score.events = score.events.map((e) => ({ ...e, tape: anew(e.tape) }));
    return heard(of(line), { score });
  });
  for (const side of [0, 1]) assert.equal(apart(a[side], b[side]), 0);
  assert.ok(peak(a[0]) > 0.02);
});

test("the eighth copy goes round without a step", () => {
  const line = copies(tape(HELD, tone(), { worn: 0, room: 0 }), 8, { worn: 0.7, room: 0.2 }), [x] = heard(of(line.loop(16))), n = 4 * RATE;
  const seam = step(x.subarray(n - 600, n + 600)), others = step(x.subarray(n / 4, (3 * n) / 4));
  assert.ok(seam < 1.3 * others + 0.01 * peak(x), `a step of ${seam} at the seam, where others are ${others}`);
});

test("a copy goes as its section does, can be gone to anywhere, and is written out", async () => {
  const line = copies(cut(tape(THEME, cello()), "ab cd e< f. g3/_ .h ij_ kl"), 2, { worn: 0.8, room: 0.1 }), twice = join(cut(line, "a_ c<"), tape(line, deck()).slice(2, 4), line.slice(3, 9 / 2), rest(1)), short = twice.lasting(8);
  for (const pace of [1, [1, 0.45]]) {
    const made = of(line, { pace }), all = heard(made);
    assert.ok(peak(all[0].subarray(-4800)) > 0.02 * peak(all[0]));
    for (const from of [9001, Math.round(all[0].length * 0.6)]) { const some = heard(made, { from }); for (const side of [0, 1]) assert.equal(apart(all[side].subarray(from), some[side], 1e-6), 0, `pace ${pace}, from ${from}`); }
  }
  for (const x of [line, short, copies(line, 6)]) {
    const made = of(x), text = written(made), back = await read(text);
    assert.equal(differ(perform(made), perform(back)), "", text);
    assert.ok(text.length < 6000, `${text.length} characters`);
    assert.ok(view(perform(made)).lit.length > 0);
  }
});
