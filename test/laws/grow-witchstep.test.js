// A lament in half time, however many times the feet, the way and the voices have turned.
import { test } from "node:test";
import assert from "node:assert/strict";
import { random } from "../../music/random.js";
import { perform, write } from "../../music/song.js";
import { asked } from "../../players/dsp.js";
import { KITS } from "../../players/drums-kits.js";
import { Renderer } from "../../engine/render.js";
import { returns } from "./space.js";
import { spans } from "../lab/spans.js";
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

function missing({ at, events, players, bars }) {
  const faults = Array.from({ length: Math.min(16, bars) }, (_, i) => {
    const bar = at[i + 1] - at[i], now = events.filter((e) => e.f >= at[i] - bar / 32 && e.f < at[i + 1] - bar / 32);
    const absent = [
      !now.some((e) => e.hit === "snare" && Math.abs(e.f - at[i] - bar / 2) <= bar / 32) && "snare on three",
      ...["kick", "hat"].filter((hit) => !now.some((e) => e.hit === hit)),
      ...["hook", "low", "bed"].filter((who) => !now.some((e) => players[e.p] === who)),
    ].filter(Boolean);
    return absent.length ? `bar ${i + 1}: no ${absent.join(", ")}` : null;
  });
  return faults.some((_, i) => i + 8 <= faults.length && !faults.slice(i, i + 8).some(Boolean)) ? [] : faults.filter(Boolean);
}

test("ten seconds: a slow throat, chords, a lament, triplets and three; eight bars together by bar nine", () => {
  const wrong = [];
  for (const { seed, made, score } of SONGS) {
    const { events, rate, players, perBeat } = score, first = events.filter((e) => e.f < 10 * rate);
    assert.ok(made.bpm >= 132 && made.bpm <= 142, seed);
    assert.equal(asked.get(made.players.low.make).name, "wobble", seed);
    assert.ok(["choir", "organ", "supersaw", "haze"].includes(asked.get(made.players.bed.make).name), seed);
    for (const who of ["bed", "hook", "low"]) assert.ok(first.some((e) => players[e.p] === who && (who !== "low" || (e.wob > 0 && e.wob <= 1.5))), `${seed}: no ${who}`);
    assert.ok(first.some((e) => e.hit === "snare" && Math.abs((e.f / perBeat) % 4 - 2) <= 1 / 8), `${seed}: no three`);
    assert.ok(first.some((e) => e.hit === "hat" && [1 / 3, 2 / 3].some((x) => Math.abs((e.f / perBeat) % 1 - x) < 0.075)), `${seed}: no triplet hats`);
    for (const fault of missing(score)) wrong.push(`${seed}: ${fault}`);
  }
  assert.equal(wrong.length, 0, wrong.join("\n"));
  const [{ score }] = SONGS;
  assert.ok(missing({ ...score, events: score.events.map((e) => e.hit === "snare" ? { ...e, f: e.f + score.perBeat / 4 } : e) }).length);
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

test("the room pumps and cuts out; on the drop a repeated growl answers the voice", () => {
  for (const { seed, made, score, c } of SONGS) {
    const { low, hum, hiss } = made.players, [mouth, strip] = asked.get(low.make).given;
    assert.ok(["growl", "tear", "grind", "bark", "talk"].includes(mouth) && strip.sub > 0, seed);
    assert.ok(hum.duck && hiss.duck && !hiss.drums, `${seed}: the noise does not yield to the kick`);
    const sections = [...made.form()], drops = score.sections.filter((s) => s.heat === 1);
    assert.ok(drops.length >= 2, `${seed}: no second drop`);
    for (const drop of drops) {
      const i = score.sections.indexOf(drop), before = sections[i - 1], here = sections[i], where = `${seed}: ${drop.name}`;
      assert.ok(before.gap >= 1, `${where}: no hole`);
      for (const who of ["hiss", "hum"]) {
        const events = score.events.filter((e) => score.players[e.p] === who);
        const cut = events.findLast((e) => e.f < drop.f);
        assert.ok(Math.abs(cut.f + cut.n - drop.f + 2 * score.perBeat) <= 1, `${where}: ${who} did not stop before the band`);
        const bed = events.filter((e) => e.f >= drop.f && e.f < drop.f + drop.n);
        assert.ok(bed.reduce((n, e) => n + e.n, 0) >= drop.n - 2 * score.perBeat - 1, `${where}: no bed of ${who}`);
      }
      assert.ok(here.hiss.events.every((e) => e.tape?.worn === 1 && e.crush), `${where}: clean tape`);
      assert.equal(Boolean(here.dead?.events.length), c.dark.dead != null, `${where}: wrong choir`);
      if (here.dead) assert.equal(made.players.dead.duck, 1, `${where}: choir does not yield`);
      assert.ok(here.screw.events.some((e) => e.bend < 0), `${where}: missing voice`);
      const strokes = score.events.filter((e) => e.f >= drop.f && e.f < drop.f + drop.n);
      const wubs = strokes.filter((e) => score.players[e.p] === "low" && e.wob > 0);
      assert.ok(wubs.length >= 2 * drop.bars && new Set(wubs.map((e) => e.wob)).size >= 2, `${where}: no change of pulse`);
      assert.ok(strokes.filter((e) => e.hit === "snare" && e.rate < 1).length >= drop.bars, `${where}: thin snare`);
      const calls = here.low.bars(8).map((pair) => pair.slice(2, 4).events.map((e) => `${e.at}:${e.dur}:${e.tone}`).join(" "));
      assert.ok(calls.length >= 2 && calls[0] && new Set(calls).size === 1, `${where}: lost the call`);
    }
  }
});

test("even the nave goes dead for the last beat before each drop", (t) => {
  const voices = new Set(), gaps = [];
  for (const [i, { made, score, seed }] of SONGS.entries()) {
    const { sections, perBeat } = score;
    for (const [k, s] of sections.entries()) {
      if (s.heat !== 1) continue;
      for (const name of Object.keys(score.desk)) {
        const level = sections[k - 1].move[name].level;
        assert.ok(level[0] === 0 && level.slice(-3).every((x) => x === -60), `${seed}: ${name}`);
      }
    }
    if (i >= 12) continue;
    const [start, drop] = sections, hole = 1 - 0.95 * perBeat / start.n;
    const open = returns(score, made.players, "bed", start, 0.35);
    assert.ok(Number.isFinite(open) && open > -60 && returns(score, made.players, "bed", start, 0.35, hole) < -100, seed);
    voices.add(open.toFixed(1));
    const n = Math.floor(perBeat), l = new Float32Array(2 * n), r = new Float32Array(l.length);
    new Renderer(score, made, drop.f - n).fill(l, r);
    const energy = (at) => {
      let sum = 0;
      for (let f = at + Math.floor(n / 4); f < at + 3 * n / 4; f++) sum += l[f] ** 2 + r[f] ** 2;
      return sum;
    };
    const down = 10 * Math.log10(energy(n) / (energy(0) + 1e-12));
    assert.ok(down > 10, `${seed}: only ${down.toFixed(1)} dB between the hole and the drop`);
    gaps.push(down);
  }
  assert.ok(voices.size >= 6);
  t.diagnostic(`${voices.size} distinct early returns; the drop is at least ${Math.min(...gaps).toFixed(1)} dB above the hole`);
});

test("the hum spreads through the first drop and closes up at home", () => {
  for (const { seed, made } of SONGS.slice(0, 36)) {
    const { spans: gestures } = spans(made, ["hum"]);
    const arcs = gestures.filter((g) => g.bars >= 12);
    assert.equal(arcs.length, 2, seed);
    assert.ok(arcs.every((g) => g.bars <= 40), seed);
    const scenes = [...made.form()];
    assert.equal(scenes[0].hum, scenes[1].hum, seed);
    assert.equal(scenes.at(-2).hum, scenes.at(-1).hum, seed);
  }
});
