// Three wheels, with no reset at the ends of groups of four bars.
import { test } from "node:test";
import assert from "node:assert/strict";
import { perform, write } from "../../music/song.js";
import { asked } from "../../players/dsp.js";
import { spans } from "../lab/spans.js";
import riddim from "../../songs/riddim.js";

const songs = Array.from({ length: 36 }, (_, i) => write(riddim, `riddim/${i + 1}`));

test("three takes of each of twelve calls change feet, lengths and throat", () => {
  const people = Map.groupBy(songs, (s) => s.kind);
  assert.equal(people.size, 12);
  for (const [name, takes] of people) {
    assert.equal(takes.length, 3, name);
    for (const part of ["drums", "tune"]) assert.equal(new Set(takes.map((s) => asked.get(s.players[part].make).given[0])).size, 3, name);
    assert.equal(new Set(takes.map((s) => [...s.form()].map((p) => p.bars).join())).size, 3, name);
  }
});

test("one turn of 24 bars, three shorter turns and no unchanged bar or pair in a drop", () => {
  for (const made of songs) {
    const { previous, alternate, phrases, sections } = spans(made);
    const { events, players, perBeat } = perform(made, 48000, { flat: true, still: true });
    const held = events.filter((e) => players[e.p] === "tune").map((e) => Math.round(96 * e.n / perBeat) / 384);
    assert.ok(held.includes(24), `${made.kind}: no 24-bar note in ${held}`);
    assert.ok(held.filter((bars) => bars >= 5 && bars <= 12).length >= 3, `${made.kind}: missing short turns in ${held}`);
    assert.ok(previous.total >= 23 && alternate.total >= 22, made.kind);
    assert.equal(previous.same + alternate.same, 0, made.kind);
    assert.ok(phrases.off4 && sections.off4, made.kind);
  }
});

test("the three, five and seven bar wheels keep their place across both borders", () => {
  for (const made of songs) {
    const { sections, events, players, perBeat } = perform(made, 48000, { flat: true, still: true });
    const end = 24 * 12, start = sections.find((s) => s.name === "the long turn").f;
    for (const [part, bars] of [["jaw", 3], ["call", 5], ["low", 7]]) {
      const cycle = 12 * bars;
      const notes = events.filter((e) => players[e.p] === part && e.f >= start).map((e) => [Math.round(3 * (e.f - start) / perBeat), e.midi]);
      // Count from the first attack: a delayed pickup can put the last tooth over the bar.
      assert.ok(notes.length && notes[0][0] < cycle, `${made.kind}: no ${part} in first cycle`);
      const origin = notes[0][0];
      const first = notes.filter(([t]) => t < origin + cycle);
      for (let at = cycle; at + origin < end; at += cycle) {
        const next = notes.filter(([t]) => t >= at + origin && t < Math.min(at + origin + cycle, end));
        assert.deepEqual(next, first.map(([t, midi]) => [at + t, midi]).filter(([t]) => t < end), `${made.kind} ${part} at ${at}`);
      }
    }
  }
});
