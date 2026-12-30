// What has to be true of a tune that is thought about: its rules, those who judge it, and what comes of it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, join, notes, rest, tape } from "../../music/phrase.js";
import { rewritten, spelled } from "../../music/grow.js";
import { perform, write } from "../../music/song.js";
import { random } from "../../music/random.js";
import { MOVES, STROKES, THOUGHTS, agrees, apart, bears, beside, born, drives, ideas, judged, opposite, seated, struck, turnedRound, unlearned } from "../../music/living.js";
import living, { begun } from "../../songs/living.js";

const tune = notes`5:3/2 6:1/2 8:2 | 7:1 6:1 5:2 | 4:1 5:1/2 6:1/2 9:2 | 8:3 -:1 | 5:3/2 6:1/2 8:2 | 7:1 6:1 5:2 | 10:3/2 9:1/2 8:2 | 7:1 8:3`, way = chords`i | VI | iv | v`;
const beat = hits({ kick: "X-----x-X-------", snare: "----X-------X--o", hat: "x-x-x-x-x-x-x-x-" }).loop(16);
const low = notes`^1:4 | ^1:3 ^5:1 | ^1:4 | ^1:3/2 ^1:5/2`;
const MANY = Array.from({ length: 60 }, (_, i) => begun(random(`living/${i + 1}`))).map((song) => ({ ...song, told: song.think() }));
const SONGS = Array.from({ length: 100 }, (_, i) => { const made = write(living, `living/${i + 1}`); return { n: i + 1, made, sections: [...made.form()] }; });
const none = (faults) => assert.deepEqual(faults.slice(0, 12), [], `${faults.length} faults`);
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;

test("every move gives a line as long as it got", () => {
  for (const [line, rules] of [[tune, THOUGHTS], [beat, STROKES], [low, STROKES]]) {
    const ctx = { env: { seed: line }, way, moves: MOVES }, from = { term: "seed", line };
    let now = [from];
    for (let k = 0; k < 4; k++) {
      now = ideas(random(`moves/${k}`), random(`one/${k}`).pick(now), rules, { ctx, near: [0.01, 1], tries: 120 });
      assert.ok(now.length > 10);
      for (const { line: x, term } of now) {
        assert.ok(x.len.is(line.len), spelled(term));
        assert.ok(x.events.every((e) => e.at >= 0 && e.at < x.len && e.dur > 0), spelled(term));
      }
    }
  }
});

test("beats that are neighbours trade places, and what is held over both is not pressed to nothing", () => {
  for (const [a, b] of [[0, 2], [0, 3], [1, 2], [1, 3]]) {
    const { len, events } = MOVES.trades.make(null, notes`1:4`, a, b);
    assert.ok(len.is(4) && events.every((e) => e.dur > 0), `${a} and ${b}`);
  }
});

test("a rule turned round takes away what it did, or goes the other way", () => {
  const rand = random("round");
  for (const rule of THOUGHTS) {
    const back = unlearned(rule);
    if (rule.from !== "?x" || !back) continue;
    assert.deepEqual(rewritten(rand, rewritten(rand, "seed", rule, MOVES), { ...back }, MOVES), "seed", rule.name);
  }
  const higher = THOUGHTS.find((r) => r.name === "climbs as it goes");
  assert.ok(rewritten(rand, "seed", opposite(higher), MOVES).at(-1) < 0);
  assert.equal(opposite(THOUGHTS.find((r) => r.name === "changes places")), null);
  // The first thought goes, and the last stays without it.
  assert.deepEqual(rewritten(rand, ["late", ["dress", "seed"], 1], unlearned(THOUGHTS.find((r) => r.name === "is dressed")), MOVES), ["late", "seed", 1]);
  assert.ok(turnedRound(THOUGHTS).length > THOUGHTS.length);
});

test("a drum learns what it can of a tune's rule, and a rule is born of all that was done", () => {
  const named = (name) => THOUGHTS.find((r) => r.name === name);
  assert.equal(struck(named("is dressed")), null);
  assert.equal(struck(named("turns every other bar over")), null);
  assert.deepEqual(struck(named("comes late")).to, named("comes late").to);
  const all = born(["then", ["late", "seed", 1], ["turn", "seed"]], "does as the river does");
  assert.deepEqual(rewritten(random(1), "other", all, MOVES), ["then", ["late", "other", 1], ["turn", "other"]]);
  assert.deepEqual(struck(all).to, ["then", ["late", "?x", 1], "?x"]);
  // It names nothing that only the tune has.
  assert.deepEqual(born(["mixes", "met", ["back", "seed"], 3], "").to, ["mixes", "?x", ["back", "?x"], 3]);
});

test("those who judge throw out what is planted", () => {
  const rand = random("planted"), all = ideas(rand, { term: "seed", line: tune }, THOUGHTS, { ctx: { env: { seed: tune }, way, moves: MOVES }, tries: 80 });
  const planted = {
    "one note": tune.map((e) => ({ ...e, degree: 5 })),
    "anywhere": tune.map((e) => ({ ...e, degree: rand.int(-6, 18) })),
    "hardly there": join(notes`5:1 -:3`, rest(28)),
    "all at once": notes(Array.from({ length: 32 }, (_, i) => `${i && i % 4 === 0 ? "| " : ""}${[1, 9, 2, 12][i % 4]}:1/2 ${[14, 3, 11, 0][i % 4]}:1/2`).join(" ")),
  };
  for (const [name, line] of Object.entries(planted)) assert.ok(judged([...all, { line }], tune).at(-1).ayes < 2, name);
  // And where there is nothing else they are for none of it.
  const hammered = tune.map((e, i) => ({ ...e, degree: [5, 5, 5, 8, 8, 8, 2, 2][i % 8] }));
  assert.ok(!bears(hammered) && bears(tune));
  for (const { ayes } of judged(Object.values(planted).map((line) => ({ line })), tune)) assert.ok(ayes < 2);
  assert.ok(judged([{ line: tune }], tune)[0].ayes >= 2, "the tune itself");
  const bad = { "nobody on the one": beat.filter((e) => e.at % 4 !== 0), "hardly there": beat.filter((e) => e.at < 1), "a storm": join(Array.from({ length: 64 }, () => beat.take(1 / 4))) };
  for (const [name, line] of Object.entries(bad)) assert.ok(drives(line, beat) < drives(beat, beat) - 0.6, name);
  // A break that begins a beat late has its two on the one.
  const loop = join(tape(beat.take(8), "break").slices(16)).loop(16);
  assert.ok(drives(MOVES.late.make(null, loop, 1), loop) < drives(loop, loop) - 0.6, "a break a beat late");
});

test("two lines are moved out of each other's way", () => {
  for (const { told, home, theme } of MANY) {
    const far = told.at(-1).now.line, moved = beside(far, theme, home);
    assert.ok(agrees(moved, theme) >= agrees(far, theme) - 0.05);
    assert.ok(moved.events.every((e, i) => Math.abs(e.degree - far.events[i].degree) <= 2));
    const { two } = told.find((x) => x.word === "met");
    assert.ok(agrees(two[0].line, two[1].line) > 0, `${agrees(two[0].line, two[1].line)}`);
  }
  assert.ok(mean(MANY.map(({ told }) => { const { two: [a, b] } = told.find((x) => x.word === "met"); return apart(a.line, b.line); })) > 0.4, "they are two");
});

test("each step can be followed, and it gets far", () => {
  const far = [];
  for (const { told, theme, title } of MANY) {
    for (const { word, was, now } of told) if (["kept", "turned", "born"].includes(word)) {
      assert.ok(now.step <= 0.6 && Math.abs(apart(now.line, was.line) - now.step) < 1e-9, `${title}: ${now.name} ${now.step}`);
      // (Two others may want it: what he who sings it cannot bear does not come to pass.)
      assert.ok(!now.step || bears(now.line), `${title}: ${now.name}`);
      for (const [who, { line }] of Object.entries(now.voices)) {
        assert.ok(apart(line, was.voices[who].line) <= 0.55 + 1e-9, `${title}: ${who}`);
        const { line: seed } = told[0].now.voices[who];
        assert.ok(drives(line, seed) >= drives(seed, seed) - 0.6 - 1e-9, `${title}: ${who} does not do its work in ${now.name}`);
      }
    }
    far.push(apart(told.at(-1).now.line, theme));
  }
  assert.ok(mean(far) > 0.55, `${mean(far)}`);
  // It is the first bars by which it is known: they do not stay what they were.
  assert.ok(mean(MANY.map(({ told, theme }) => apart(told.at(-1).now.line.take(8), theme.take(8)))) > 0.4, "it begins as it always did");
  // Where the rules are turned round it does not simply go back.
  for (const { told, theme, title } of MANY) { const { now } = told.find((x) => x.word === "turned"); assert.ok(!now.step || apart(now.line, theme) >= 0.08, title); }
  assert.ok(new Set(MANY.map(({ told }) => spelled(told.at(-1).now.term) + told.map((x) => x.now.name).join())).size > 58);
});

test("in every song one thing is asked and answered, the rules are turned and the tune is two", () => {
  for (const { told, words, title } of MANY) {
    for (const word of ["ask", "turned", "parted", "met", "home"]) assert.equal(words.filter((w) => w === word).length, 1, `${title}: ${word}`);
    assert.ok(told.find((x) => x.word === "ask").may.ayes >= 2, title);
  }
});

test("all of them play from the ninth bar on, eight bars without a hole, and for six bars of ten in the whole song", () => {
  /** Whether drums, bass, chords and somebody with a tune are there in a bar. */
  const whole = (x, bar) => { const there = (who) => x[who]?.loop(4 * x.bars).events.some((e) => e.at < 4 * bar + 4 && e.at.plus(e.dur) > 4 * bar); return ["beat", "low", "bed"].every(there) && ["tune", "other", "guest"].some(there); };
  const faults = [];
  for (const { n, sections } of SONGS) {
    const bars = sections.flatMap((x) => Array.from({ length: x.bars }, (_, bar) => whole(x, bar))), share = bars.filter(Boolean).length / bars.length;
    if (!bars.slice(8, 16).every(Boolean)) faults.push(`${n}: not all in bars 9 to 16`);
    if (share < 0.6) faults.push(`${n}: ${share.toFixed(2)} of its bars`);
    if (sections.slice(0, -1).some((x) => x.bars % 8)) faults.push(`${n}: ${sections.map((x) => x.bars)}`);
  }
  none(faults);
});

test("no chord turns a note, and at home and at both ends the tune is as it was learnt, to its last note", () => {
  const faults = [];
  for (const { n, sections } of SONGS) {
    const { theme } = begun(random(`living/${n}`)), has = (line, tune) => tune.events.every((e) => line?.events.some((o) => o.at.is(e.at) && o.degree === e.degree));
    for (const x of sections) if (x.over.events.some((e) => e.turns)) faults.push(`${n}: "${x.name}" turns a step`);
    const first = sections[0], home = sections.find((x) => x.name.startsWith("home, and"));
    if (!has(first.tune ?? first.other, theme) || !has(home.tune, theme) || !has(sections.at(-1).tune, join(theme.take(8), theme.skip(24)))) faults.push(`${n}: another tune`);
  }
  none(faults);
});

test("nobody leaves his range, and a song is told in its time", () => {
  assert.deepEqual(seated(notes`1:1 30:1 -20:1`, "c minor", { octave: 4 }, [55, 98]).events.map((e) => e.oct), [0, -1, 3]);
  for (const { n, made } of SONGS) {
    const s = perform(made), seconds = s.sounding / s.rate;
    assert.ok(seconds >= 80 && seconds <= 240, `song ${n} lasts ${seconds}`);
    const at = (who, low, high) => s.events.filter((e) => e.p === s.players.indexOf(who)).forEach((e) => assert.ok(e.midi >= low && e.midi <= high, `song ${n}: ${who} is asked for ${e.midi}`));
    const hums = s.events.filter((e) => e.p === s.players.indexOf("jury") && e.how.open.points.length === 5);
    assert.ok(hums.length, `song ${n}: the jury has nothing to say`);
    at("tune", 36, 100); at("other", 36, 100); at("second", 50, 98);
  }
});
