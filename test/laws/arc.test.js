// A song of arcs: nobody waits for a scene to begin, and nothing is cut where a signpost stands.
import { test } from "node:test";
import assert from "node:assert/strict";
import { along, arc, echo, hits, inBars, mood, notes, room, sail, shade, song } from "../../music/index.js";
import { perform, write } from "../../music/song.js";
import { written } from "../../music/written.js";
import { Renderer } from "../../engine/render.js";
import { Desk } from "../../engine/desk.js";
import { drums, organ, pad, violin, wobble } from "../../players/index.js";
import { differ, read } from "../written.js";

const RATE = 48000, BEAT = RATE / 2, LEVEL = [[0, 0.5]];
const of = (players, how, more = {}) => song({ bpm: 120, key: "e minor", seed: 5, players, ...more }, () => sail({ heat: LEVEL, ...how }));
/** When somebody begins and for how long he goes on, in beats. */
const heard = (made, who) => { const s = perform(made); return s.events.filter((e) => s.players[e.p] === who).map((e) => [e.f / BEAT, e.n / BEAT]); };

test("an arc begins where it is said, between two bars, late, and after a mark that knew nothing of it", () => {
  const told = [], made = of({ low: organ("flute"), x: organ("flute") }, {
    bars: 13, marks: [[0, "a"], [4, "b"], [8, "c"], [11, "d"]],
    lanes: { low: arc(0, 13, notes`1:52`), x: [arc(9.5, 12, notes`1:10`), arc(12.25, 13, (beats) => { told.push(beats); return notes`3:1`; })] },
  });
  // (He is named at the first mark and at neither of those where he is silent: his time is the song's all the same.)
  assert.deepEqual([...made.form()].map((s) => "x" in s), [true, false, true, true]);
  assert.deepEqual(heard(made, "x"), [[38, 10], [49, 1]]);
  assert.equal(told[0], 3);
  // In bars of three it is three beats to a bar.
  assert.deepEqual(heard(of({ x: organ("flute") }, { bars: 7, meter: 3, lanes: { x: arc(2.5, 5, notes`1:2`) } }, { meter: 3 }), "x").map(([at]) => at), [7.5, 9.5, 11.5, 13.5]);
});

test("a line goes round at its own length for as long as its arc, and what is held goes over every mark unstruck", () => {
  const made = of({ x: organ("flute") }, { bars: 9, marks: [[0, "a"], [3, "b"], [5, "c"], [7, "d"]], lanes: { x: [arc(1, 6, notes`1:13`), arc(6, 9, notes`5:5`)] } });
  assert.deepEqual(heard(made, "x"), [[4, 13], [17, 7], [24, 5], [29, 5], [34, 2]]);
  const { events, sections } = perform(made), over = events.filter((e) => sections.some((s) => s.f > e.f && s.f < e.f + e.n));
  assert.ok(over.length === 3 && over.every((e) => e.through), `${over.length} go over a mark`);
});

test("a curve goes through its points, no further, and is level before the first and after the last", () => {
  const points = [[2, -30], [10, -8], [11, -8], [40, -20]];
  for (const [bar, x] of [[0, -30], [2, -30], [10, -8], [10.5, -8], [40, -20], [99, -20], [6, -19]]) assert.ok(Math.abs(along(points, bar) - x) < 1e-9, `${bar}: ${along(points, bar)}`);
  for (let bar = 2; bar < 10; bar += 0.1) assert.ok(along(points, bar + 0.1) >= along(points, bar) && along(points, bar) <= -8);
});

test("faders and lids go on over a mark as if there were none, and stay where they were left", () => {
  const level = [[0, -30], [11, -4], [23, -18]], lid = [[0, 0.1], [9, 0.9], [23, 0.3]], bars = 23;
  const with_ = (marks) => of({ x: organ("flute", { duck: 0 }) }, { bars, marks, lanes: { x: arc(0, bars, notes`1:92`) }, moves: { x: { level } }, sweeps: { x: lid } });
  for (const marks of [[[0, "all"]], [[0, "a"], [5, "b"], [6, "c"], [17, "d"]]]) {
    const made = with_(marks), score = perform(made), it = new Renderer(score, made), [fader] = [new Desk(score, {}, 0, 128).faders("x", made.players.x).level], bar = 4 * BEAT, L = new Float32Array(128), R = new Float32Array(128);
    const { sections } = score, wrong = [];
    sections.slice(1).forEach((s, i) => { for (const all of ["sweep", "move"]) { const [a, b] = [sections[i], s].map((x) => (all === "move" ? x.move.x.level : x.sweep.x)); assert.ok(Math.abs(a.at(-1) - b[0]) < 1e-9, `${all} at ${s.name}`); } });
    let was = null;
    while (it.position < score.sounding + RATE) {
      const at = Math.min(bars, it.position / bar);
      it.fill(L, R);
      const open = it.strips[0].lid;
      if (Math.abs(open - along(lid, at)) > 0.03) wrong.push(`a lid of ${open.toFixed(2)}, not ${along(lid, at).toFixed(2)}, in bar ${at.toFixed(2)}`);
      if (was !== null && Math.abs(open - was) > 0.004) wrong.push(`it jumps from ${was.toFixed(3)} to ${open.toFixed(3)} in bar ${at.toFixed(2)}`);
      if (Math.abs(fader.at(it.position) - along(level, Math.min(bars, it.position / bar))) > 0.6) wrong.push(`a fader at ${fader.at(it.position).toFixed(1)} in bar ${at.toFixed(2)}`);
      was = open;
    }
    assert.deepEqual(wrong.slice(0, 5), [], `${marks.length} marks`);
  }
});

test("where nobody has set a mark one stands where somebody begins, but not twice within six bars", () => {
  const made = of({ low: organ("flute"), tune: organ("flute"), bed: organ("flute") }, { bars: 30, lanes: { low: arc(0, 30, notes`1:8`), tune: [arc(9.5, 14, notes`3:4`), arc(20, 28, notes`5:4`)], bed: arc(11, 29, notes`1:4`) } });
  assert.deepEqual(perform(made).sections.map((s) => [s.bar, s.name]), [[0, ""], [10, "tune"], [20, "tune"]]);
});

test("what cannot be is said, and by whom", () => {
  const x = { x: organ("flute") }, line = notes`1:4`, wrong = (how) => () => perform(of(x, { bars: 8, ...how }));
  for (const [from, to] of [[4, 4], [5, 2], [-1, 3], [NaN, 3]]) assert.throws(() => arc(from, to, line), /goes from a bar to a later one/);
  assert.throws(wrong({ lanes: { x: arc(2, 9, line) } }), /x goes on to bar 9, and the song has 8/);
  assert.throws(wrong({ lanes: { x: arc(2, 4, () => "1:4") } }), /x, from bar 2: an arc wants a phrase/);
  assert.throws(wrong({ lanes: { x: arc(0, 8, line) }, marks: [[1, "late"]] }), /first mark stands at bar 0/);
  assert.throws(wrong({ lanes: { x: arc(0, 8, line) }, marks: [[0, "a"], [2.5, "b"]] }), /"a" stands at bar 0|"b" stands at bar 2.5/);
  assert.throws(wrong({ lanes: { y: arc(0, 8, line) } }), /nobody is called "y"/);
});

test("a mood stands behind the number and is no part of the seed: the same song and the same chance, set otherwise", () => {
  const asked = [], draws = [];
  const genre = (rand, m) => {
    asked.push(m); draws.push(rand());
    const bars = Math.round(shade(m.long, 5, 15)), degree = rand.int(1, 5);
    return song({ bpm: rand.int(80, 160), players: { x: organ("flute") } }, () => sail({ bars, heat: LEVEL, lanes: { x: arc(0, bars, notes(`${degree}:4 ${degree + 1}:3`)) } }));
  };
  const [usual, same, other] = ["", "~d50l50w50", "~d80l100w0"].map((said) => write(genre, `small/12${said}`));
  assert.deepEqual(asked, [{ dark: 0.5, long: 0.5, wild: 0.5 }, { dark: 0.5, long: 0.5, wild: 0.5 }, { dark: 0.8, long: 1, wild: 0 }]);
  assert.ok(draws.every((x) => x === draws[0]) && [usual, same, other].every((x) => x.seed === "small/12" && x.bpm === usual.bpm));
  assert.equal(differ(perform(usual), perform(same)), "");
  // As far as the shorter goes they are note for note alike.
  const [a, b] = [usual, other].map((x) => perform(x)), first = (s) => s.events.slice(0, 8).map((e) => [e.f, e.n, e.midi]);
  assert.ok(b.sounding > a.sounding); assert.deepEqual(first(a), first(b));
  assert.deepEqual([mood("d200"), mood("w7l0")], [{ dark: 1, long: 0.5, wild: 0.5 }, { dark: 0.5, long: 0, wild: 0.07 }]);
});

test("a song of arcs written out is that song when it is read, in fours and in threes", async () => {
  for (const meter of [4, 3]) {
    const bar = inBars(meter), bars = 19, tune = meter === 4 ? notes`5:3/2 6:1/2 8:2 | 7:1 5:3` : bar.notes`5:3/2 6:1/2 8:1 | 7:1 5:2`, way = meter === 4 ? bar.chords`i | VI | iv v | i | VII` : bar.chords`i | VI | iv | v:2 i:1 | VII`;
    const made = song({ title: "arcs", bpm: 96, meter, key: "d dorian", seed: "arcs/1", desk: { room: room({ seconds: 4 }), echo: echo({ beats: 3 / 2, into: "room" }) }, players: {
      low: wobble("deep", { into: ["yoi"], level: -6 }), bed: pad({ level: -12 }), tune: violin({ room: -9 }), feet: drums("dub"),
    } }, () => sail({
      bars, meter, over: way, heat: [[0, 0.2], [9, 0.95], [bars, 0.3]],
      lanes: {
        low: [arc(0, 7, (beats) => notes(`1:${beats - 5}~ 5:5`).curve({ rate: [1 / 8, 2, 1], open: [-0.6, 0.7, -0.2], into: [0, 1, 0.4] })), arc(7.5, bars, notes`1:7 3:4`)],
        bed: arc(2.5, 17, way.curve({ bright: [-0.8, 0.6, -0.4] })),
        tune: [arc(4.25, 11, tune.means("sings")), arc(12, 18.5, tune.up(2).curve({ force: [-0.6, 0.4, -0.8] }))],
        feet: [arc(5, 11.5, hits({ kick: "X---x-----x-", snare: "----X---" })), arc(13, bars, hits({ kick: "X-------" }))],
      },
      moves: { tune: { level: [[0, -14], [9, -3], [bars, -12]] }, echo: { again: [[0, 0.2], [12, 0.7], [bars, 0.3]] } }, sweeps: { bed: [[0, 0.3], [10, 1], [bars, 0.4]] },
      marks: [[0, "far off"], [7, "it is here"], [12, "and once more"]],
    }));
    const text = written(made);
    assert.equal(differ(perform(made), perform(await read(text))), "", text);
  }
});
