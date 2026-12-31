// Playing: what a line means, the gestures it becomes, and who can be asked for them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, join, notes, stack } from "../../music/phrase.js";
import { BEATS } from "../../music/groove.js";
import { MEANS, performed } from "../../music/play.js";
import { random } from "../../music/random.js";
import { perform, song, write } from "../../music/song.js";
import { asks } from "../../players/dsp.js";
import * as PLAYERS from "../../players/index.js";
import { SONGS } from "../../songs/index.js";

const { violin } = PLAYERS, untaught = PLAYERS.player(() => ({ note() {}, run() {} }));

/** One of each family that says what it can do. */
const TAUGHT = Object.fromEntries(Object.entries(PLAYERS).filter(([name]) => !["player", "Poly"].includes(name)).map(([name, make]) => [name, name === "guitar" ? make("lead") : make()]).concat([["a riff's guitar", PLAYERS.guitar("black")]])
  .filter(([, { can }], i, all) => can && all.findIndex(([, other]) => other.can === can) === i));
const GENRES = SONGS.map((x) => x.file);
const one = (x, line, more = {}) => perform(song({ bpm: 120, players: { x } }, function* () { yield { bars: 2, x: line, ...more }; }));
/** What goes from -1 to 1 and is nothing at nought. (A rate is in turns a beat, and a kind is one of some: they have laws of their own, in long.test.js.) */
const gestures = ({ can }) => Object.keys(can).filter((name) => !["tone", "rate", "ratio", "into"].includes(name));

test("nobody is asked for what he does not say he can do", () => {
  assert.throws(() => one(violin(), notes`1:4`.how({ open: [1] })), /x cannot be asked for "open" \(there is force, bright, rock\)/);
  assert.throws(() => one(untaught, notes`1:4`.how({ rock: [1] })), /no gestures/);
  assert.throws(() => one(violin(), notes`1:4@squeal`), /"@squeal"/);
  assert.throws(() => one(violin(), notes`1:4`.means("cheese")), /there is sings/);
  one(violin(), notes`1:4@pizz | 2:4`.how({ rock: [0, 1] }));
});

test("a gesture goes with its line through every edit", () => {
  const rand = random("edits"), line = notes`1:1 2:1/2 3:3/2 5:1 | 4:4 | 3:3/2 2:1/2 1:2`.how({ rock: [-1, 0.2, 1, -0.3, 0.8] });
  /** What is asked for at a beat of a line, or nothing where nobody plays. */
  const at = (p, beat) => { const e = p.events.find((e) => e.at <= beat && beat < e.at.plus(e.dur)); return e ? asks(e.how.rock, (beat - e.at) / e.dur) : null; };
  // Each edit, and which beat of the line before is heard at a beat of the line after.
  const EDITS = [
    () => { const n = rand.int(1, 5); return [(p) => p.skip(n), (t) => t + n]; },
    (len) => { const n = rand.int(3, len); return [(p) => p.take(n), (t) => t]; },
    () => [(p) => p.fast(2), (t) => 2 * t],
    (len) => [(p) => p.reverse(), (t) => len - t],
    (len) => [(p) => p.loop(2 * len), (t) => t % len],
    (len) => { const n = rand.int(1, len - 1); return [(p) => join(p.skip(n), p.take(n)), (t) => (t + n) % len]; },
    () => [(p) => p.up(2).octave(1).mirror(4).loud(0.5), (t) => t],
    () => [(p) => stack(p), (t) => t],
  ];
  for (let k = 0; k < 200; k++) {
    let [now, where] = [line, (t) => t];
    for (let i = 0; i < 4; i++) {
      const len = Number(now.len);
      if (len < 4) break;
      const [edit, from] = rand.pick(EDITS)(len), before = where;
      now = edit(now); where = (t) => before(from(t));
    }
    for (let i = 0; i < 20; i++) {
      const t = rand() * Number(now.len) * 0.999, [a, b] = [at(now, t), at(line, where(t))];
      if (a !== null && b !== null) assert.ok(Math.abs(a - b) < 1e-6, `${a} and ${b}`);
    }
  }
});

test("a note cut off by the end of its section is played as its beginning would have been", () => {
  const [e] = one(violin(), notes`1:8`.how({ rock: [0, 1] }), { gap: 4 }).events;
  assert.ok(Math.abs(asks(e.how.rock, 1) - 0.5) < 1e-9);
});

test("a gesture of nothing is no gesture, and one is heard", () => {
  const heard = (x, how) => {
    const inst = x.make({ rate: 48000, bpm: 140 }), e = { f: 0, n: 60000, p: 0, midi: 57, hit: "hat", vel: 0.8, heat: 0.8, wob: 2, how }, L = new Float32Array(128), out = [];
    inst.ready?.([e]); inst.note(e);
    for (let i = 0; i < 600; i++) { L.fill(0); inst.run(L, new Float32Array(128), 0, 128); out.push(...L); }
    return out;
  };
  for (const [name, x] of Object.entries(TAUGHT)) {
    const all = (v) => Object.fromEntries(gestures(x).map((g) => [g, { points: [v, v], from: 0, to: 1 }])), plain = heard(x);
    assert.deepEqual(heard(x, all(0)), plain, name);
    for (const g of gestures(x)) for (const v of [-1, 1]) {
      const it = heard(x, { [g]: all(v)[g] });
      assert.ok(it.every(Number.isFinite) && Math.max(...it.map(Math.abs)) < 4, `${name} ${g} ${v}`);
      if (v > 0) assert.ok(it.some((y, i) => Math.abs(y - plain[i]) > 1e-3), `${name} ${g}`);
    }
  }
});

test("who performs keeps the notes, asks only for what can be done, and leaves alone what was drawn by hand", () => {
  const line = notes`5:3/2 6:1/2 8:2 | 7:1 6:1 5:2`, over = chords`i | iv`;
  for (const word of Object.keys(MEANS)) for (const x of [...Object.values(TAUGHT), untaught]) {
    const it = performed(line.means(word), { can: x.can, over });
    assert.deepEqual(it.events.map((e) => [Number(e.at), Number(e.dur), e.degree]), line.events.map((e) => [Number(e.at), Number(e.dur), e.degree]));
    for (const e of it.events) for (const [name, { points }] of Object.entries(e.how)) assert.ok(name in (x.can ?? {}) && points.every((p) => p >= -1 && p <= 1), `${word} ${name}`);
    // (He takes his time, and nobody is overtaken.)
    const begins = it.events.map((e) => 0.5 * e.at + e.late), ends = it.events.map((e) => 0.5 * (e.at.plus(e.dur)) + e.ends);
    begins.forEach((t, i) => assert.ok(t < ends[i] && (i === 0 || t > begins[i - 1] + 0.05), `${word}: ${begins}`));
  }
  // What rubs against its chord is leant on: the same line, the same note on its way up, another chord under it.
  const leant = (way) => performed(notes`1:1 2:1 6:2 | 1:4`.means("aches"), { can: violin().can, over: way }).events[1].how.force.points;
  assert.ok(Math.max(...leant(chords`i | i`)) > Math.max(...leant(chords`v | i`)) + 0.02, "what hurts is leant on");
  // Turned round, it is played from its beginning all the same.
  const back = performed(line.reverse().means("aches"), { can: violin().can, over });
  assert.ok(back.events.every((e) => [e.late, e.ends, e.vel].every(Number.isFinite)));
  const mine = line.how({ rock: [-1] }).means("aches"), { events } = performed(mine, { can: violin().can });
  assert.ok(events.every((e) => e.how.rock.points[0] === -1 && e.how.force));
});

test("there is no gesture that no song asks for, and no meaning that nobody means", async () => {
  const asked = new Map(Object.keys(TAUGHT).map((name) => [name, new Set()])), meant = new Set();
  for (const genre of GENRES) {
    const { default: exported } = await import(`../../songs/${genre}.js`);
    for (let n = 1; n <= 60; n++) {
      const made = write(exported, `${genre}/${n}`);
      for (const scene of made.form({ rand: random("x") })) for (const line of Object.values(scene)) for (const e of line?.events ?? []) if (e.means || e.chord) meant.add(e.means ?? "breathes");
      const { events, players } = perform(made);
      for (const e of events) for (const [name, { can }] of Object.entries(TAUGHT)) if (made.players[players[e.p]].can === can) for (const g of Object.keys(e.how ?? {})) if (e.how[g].points.some((p) => Math.abs(p) > 0.3)) asked.get(name).add(g);
    }
  }
  // (All of them told at once.)
  const never = Object.entries(TAUGHT).map(([name, x]) => [name, gestures(x).filter((g) => !asked.get(name).has(g))]).filter(([, all]) => all.length);
  assert.deepEqual(Object.fromEntries(never), {}, never.map(([name, all]) => `${name}: ${all.join(", ")}`).join("; "));
  assert.deepEqual([...meant].sort(), Object.keys({ ...MEANS, ...BEATS }).sort());
});

test("a note that a rule has pressed to nothing is not played, and hurts nobody", () => {
  const line = notes`5:1 6:1 1:2`.means("sings"), pressed = line.map((e) => (e.degree === 6 ? { ...e, dur: e.dur.times(0) } : e));
  const { events } = perform({ ...song({ players: { x: violin() } }, function* () { yield { bars: 1, x: pressed }; }), seed: "x/1" });
  assert.equal(events.length, 2);
  for (const e of events) for (const { from, to } of Object.values(e.how)) assert.ok(from >= 0 && to <= 1);
  assert.equal(notes`5:4`.slice(2, 2).events.length, 0);
});

test("who plays over drums keeps to them, and who plays alone may wait", async () => {
  const { perform, song } = await import("../../music/song.js"), { hits, notes } = await import("../../music/phrase.js"), { drums, violin } = await import("../../players/index.js");
  const line = notes`5:1 6:1 8:1 7:1 | 6:2 3:2 | 4:1 5:1 9:1 8:1 | 7:3 -:1`.means("aches");
  const late = (beat) => Math.max(...Array.from({ length: 12 }, (_, n) => {
    const score = perform({ ...song({ bpm: 100, players: { solo: violin(), kit: drums("machine") } }, function* () { yield { bars: 4, solo: line, ...(beat && { kit: hits({ kick: "x---" }) }) }; }), seed: `behind/${n}` });
    return score.events.filter((e) => score.players[e.p] === "solo").map((e, i) => (e.f - Number(line.events[i].at) * score.perBeat) / 48000);
  }).flat());
  assert.ok(late(true) <= 0.0255, `${late(true)} s behind the drums`);
  assert.ok(late(false) > 0.06, `${late(false)} s alone`);
});
