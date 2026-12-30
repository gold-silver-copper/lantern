// A lament in half time, however many times the feet, the way and the voices have turned.
import { test } from "node:test";
import assert from "node:assert/strict";
import { random } from "../../music/random.js";
import { perform, write } from "../../music/song.js";
import { asked } from "../../players/dsp.js";
import { KITS } from "../../players/drums-kits.js";
import witchstep, { character } from "../../songs/witchstep.js";

const SONGS = Array.from({ length: 108 }, (_, i) => {
  const seed = `witchstep/${i + 1}`, made = write(witchstep, seed);
  return { seed, made, c: character(random(seed)), score: perform(made) };
});

test("every stroke belongs to the kit", () => {
  for (const { seed, made, score } of SONGS) {
    const [kit] = asked.get(made.players.drums.make).given;
    for (const e of score.events) if (e.hit) assert.ok(KITS[kit].hits[e.hit], `${seed}: ${kit} has no ${e.hit}`);
  }
});

test("three takes, then the beat, way and voice turn separately", () => {
  const seen = [], pairs = new Set();
  for (const [i, { c, seed }] of SONGS.entries()) {
    const beat = `${c.kick}/${c.hat}`, way = `${c.wait}/${c.route}`, voice = c.keys;
    if (i < 36) {
      assert.ok(!pairs.has(`${beat}/${voice}`), `${seed}: same drums and chord rhythm`);
      pairs.add(`${beat}/${voice}`);
    }
    for (const x of seen.filter((x) => x.name === c.name)) {
      const same = Number(beat === x.beat) + Number(way === x.way) + Number(voice === x.voice);
      assert.ok(same < 3 && (i - x.i !== 36 || same <= 1), `${x.seed} and ${seed} share ${same} parts`);
    }
    seen.push({ name: c.name, seed, i, beat, way, voice });
  }
});

function together({ at, events, players, bars }) {
  const full = Array.from({ length: bars }, (_, i) => {
    const bar = at[i + 1] - at[i], now = events.filter((e) => e.f >= at[i] - bar / 32 && e.f < at[i + 1] - bar / 32);
    return now.some((e) => e.hit === "snare" && Math.abs(e.f - at[i] - bar / 2) <= bar / 32)
      && ["kick", "hat"].every((hit) => now.some((e) => e.hit === hit))
      && ["hook", "low", "bed"].every((who) => now.some((e) => players[e.p] === who));
  });
  return full.some((_, i) => i <= 8 && i + 8 <= bars && full.slice(i, i + 8).every(Boolean));
}

test("ten seconds: a slow throat, chords, a lament, triplets and three; eight bars together by bar nine", () => {
  for (const { seed, made, score } of SONGS) {
    const { events, rate, players, perBeat } = score, first = events.filter((e) => e.f < 10 * rate);
    assert.ok(made.bpm >= 132 && made.bpm <= 142, seed);
    assert.equal(asked.get(made.players.low.make).name, "wobble", seed);
    assert.ok(["choir", "organ", "supersaw", "haze"].includes(asked.get(made.players.bed.make).name), seed);
    for (const who of ["bed", "hook", "low"]) assert.ok(first.some((e) => players[e.p] === who && (who !== "low" || (e.wob > 0 && e.wob <= 1.5))), `${seed}: no ${who}`);
    assert.ok(first.some((e) => e.hit === "snare" && Math.abs((e.f / perBeat) % 4 - 2) <= 1 / 8), `${seed}: no three`);
    assert.ok(first.some((e) => e.hit === "hat" && [1 / 3, 2 / 3].some((x) => Math.abs((e.f / perBeat) % 1 - x) < 0.075)), `${seed}: no triplet hats`);
    assert.ok(together(score), `${seed}: not together`);
  }
  const [{ score }] = SONGS;
  assert.ok(!together({ ...score, events: score.events.map((e) => e.hit === "snare" ? { ...e, f: e.f + score.perBeat / 4 } : e) }));
});

test("no note below 41 Hz, no second low voice, no held semitone between players", () => {
  const wrong = [];
  for (const { seed, score: { events, players, perBeat } } of SONGS) {
    const notes = events.filter((e) => e.midi !== undefined);
    for (const [i, a] of notes.entries()) {
      if (a.midi + Math.min(0, a.bend ?? 0) < 28 || (a.midi < 44 && players[a.p] !== "low")) wrong.push(`${seed}: ${players[a.p]} at ${a.midi}`);
      for (let j = i + 1; j < notes.length && notes[j].f < a.f + a.n; j++) {
        const b = notes[j];
        if (a.p === b.p || ![1, 13].includes(Math.abs(a.midi - b.midi))) continue;
        if (Math.min(a.f + a.n, b.f + b.n) - b.f >= Math.floor(perBeat)) wrong.push(`${seed}: ${players[a.p]} ${a.midi} against ${players[b.p]} ${b.midi} at beat ${Math.round(b.f / perBeat)}`);
      }
    }
  }
  assert.equal(wrong.length, 0, wrong.join("\n"));
});
