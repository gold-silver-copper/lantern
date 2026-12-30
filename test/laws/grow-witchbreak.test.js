// What survives the copies of a witchbreak tape.
import { test } from "node:test";
import assert from "node:assert/strict";
import { random } from "../../music/random.js";
import { perform, write } from "../../music/song.js";
import { struck } from "../../music/breakcore.js";
import witchbreak, { character } from "../../songs/witchbreak.js";

const songs = Array.from({ length: 108 }, (_, i) => {
  const seed = `witchbreak/${i + 1}`, band = character(random(seed)), made = write(witchbreak, seed);
  const scenes = [...made.form()], home = scenes.find((s) => s.name === band.name);
  return { seed, band, score: perform(made), home, scenes };
});

test("a slow cut break, sub, tune and chords within ten seconds, then eight whole bars together by bar nine", () => {
  for (const { seed, score, home } of songs) {
    const { bpm, rate, events, players, sections, at } = score;
    assert.ok(bpm >= 78 && bpm <= 100, seed);
    const start = events.filter((e) => e.f < 10 * rate), cuts = start.filter((e) => e.tape);
    assert.ok(cuts.some((e) => e.rev) && cuts.every((e) => e.tape.worn > 0 && e.tape.bpm > bpm), seed);
    assert.ok(cuts.some((e) => e.n < score.perBeat / 2), `${seed}: no catch`);
    const first = sections.find((s) => s.name === home.name);
    assert.ok(first.bar <= 8 && first.bars >= 8, seed);
    for (const who of ["drums", "low", "tune", "bed"]) {
      const plays = (e) => players[e.p] === who && (who === "drums" ? e.tape : e.midi !== undefined);
      assert.ok(start.some(plays), `${seed}: ${who} comes late`);
      for (let i = first.bar; i < first.bar + 8; i++) {
        assert.ok(events.some((e) => e.f >= at[i] && e.f < at[i + 1] && plays(e)), `${seed}: no ${who} in bar ${i + 1}`);
      }
    }
  }
});

test("double time and back, the tune alone, and the break wearing with the copies", () => {
  for (const { seed, scenes } of songs) {
    const flight = scenes.find((s) => s.name.endsWith("running")).drums;
    assert.ok(flight.slice(8, 12).events.some((e) => e.rate === 2), seed);
    assert.ok(flight.skip(12).events.some((e) => e.rate === 1), seed);
    const solo = scenes.find((s) => s.name === "no footsteps") ?? scenes.find((s) => s.name === "only the scar");
    assert.ok(solo.tune.events.some((e) => !solo.drums || !solo.drums.events.some((d) => Math.floor(d.at / 8) === Math.floor(e.at / 8))), seed);
    const copies = scenes.filter((s) => s.bars === 8 && s.drums.events.some((e) => e.crush));
    assert.ok(copies.length >= 2, seed);
    for (const s of copies.slice(0, 2)) assert.ok(s.drums.events[0].crush < s.drums.events.at(-1).crush, seed);
  }
});

test("nothing under 41 Hz, no two lows, no two players a semitone apart for a beat", () => {
  const faults = [];
  for (const { seed, score: { events, players, perBeat } } of songs) {
    const notes = events.filter((e) => e.midi !== undefined);
    for (const [i, a] of notes.entries()) {
      if (a.midi < 28) faults.push(`${seed}: ${players[a.p]} ${a.midi} at ${a.f}`);
      for (let j = i + 1; j < notes.length && notes[j].f < a.f + a.n; j++) {
        const b = notes[j], span = Math.min(a.f + a.n, b.f + b.n) - b.f;
        const low = a.midi < 44 && b.midi < 44;
        const rub = a.p !== b.p && span >= perBeat && [1, 11].includes(Math.abs(a.midi - b.midi) % 12);
        if (low || rub) faults.push(`${seed}: ${players[a.p]} ${a.midi} and ${players[b.p]} ${b.midi} at ${b.f} for ${span} frames`);
      }
    }
  }
  assert.equal(faults.length, 0, faults.join("\n"));
});

test("the three takes never repeat a break and chord rhythm, and the parts turn separately", () => {
  const heard = new Map();
  assert.equal(new Set(songs.slice(0, 12).map(({ band }) => band.name)).size, 12);
  for (const { seed, home } of songs.slice(0, 36)) {
    const face = JSON.stringify([struck(home.drums.take(8)), home.bed.take(8).events.map((e) => Number(e.at))]);
    assert.ok(!heard.has(face), `${seed} repeats ${heard.get(face)}`);
    heard.set(face, seed);
  }
  for (const [i, { band: a, seed }] of songs.entries()) for (let j = i + 12; j < songs.length; j += 12) {
    const { band: b } = songs[j];
    assert.equal(a.name, b.name);
    const same = [a.knife === b.knife && a.pulse === b.pulse, a.route === b.route, a.bed === b.bed && a.strikes === b.strikes];
    if (j < 36) assert.ok(!same[0] || a.route.split(" ")[0] !== b.route.split(" ")[0], seed);
    assert.ok(same.filter(Boolean).length <= (j - i === 36 ? 1 : 2), `${seed} and ${songs[j].seed}: ${same}`);
  }
});
