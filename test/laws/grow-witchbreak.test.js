// What survives the copies of a witchbreak tape.
import { test } from "node:test";
import assert from "node:assert/strict";
import { random } from "../../music/random.js";
import { perform, write } from "../../music/song.js";
import { struck } from "../../music/breakcore.js";
import { asked } from "../../players/dsp.js";
import witchbreak, { character } from "../../songs/witchbreak.js";

const songs = Array.from({ length: 108 }, (_, i) => {
  const seed = `witchbreak/${i + 1}`, band = character(random(seed)), made = write(witchbreak, seed);
  const scenes = [...made.form()], home = scenes.find((s) => s.name === band.name);
  return { seed, band, score: perform(made), home, scenes };
});

test("a slow cut break, sub, tune and chords within ten seconds, then eight whole bars together by bar nine", () => {
  for (const { seed, score, home } of songs) {
    const { bpm, rate, events, players, sections, at } = score;
    assert.ok(bpm >= 78 && bpm <= 88, seed);
    const start = events.filter((e) => e.f < 10 * rate), cuts = start.filter((e) => e.tape);
    assert.ok(cuts.some((e) => e.rev) && cuts.every((e) => e.tape.worn >= 0.9 && e.tape.bpm === 2 * bpm), seed);
    assert.ok(cuts.some((e) => e.n < score.perBeat / 2), `${seed}: no catch`);
    const first = sections.find((s) => s.name === home.name);
    assert.ok(first.bar <= 8 && first.bars >= 8, seed);
    for (const who of ["drums", "low", "tune", "bed", "hum", "hiss"]) {
      const plays = (e) => players[e.p] === who && (who === "drums" ? e.tape : e.midi !== undefined);
      assert.ok(start.some(plays), `${seed}: ${who} comes late`);
      for (let i = first.bar; i < first.bar + 8; i++) {
        assert.ok(events.some((e) => e.f >= at[i] && e.f < at[i + 1] && plays(e)), `${seed}: no ${who} in bar ${i + 1}`);
      }
    }
  }
});

test("the break leaving the tune, and the break wearing with the copies", () => {
  for (const { seed, scenes } of songs) {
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

test("the room hums and hisses throughout, with no undertone below 80 Hz", () => {
  for (const { seed, score } of songs) {
    for (const who of ["hum", "hiss"]) {
      const sound = score.events.filter((e) => score.players[e.p] === who);
      let end = 0;
      for (const e of sound) {
        assert.ok(e.vel > 0 && Math.abs(e.f - end) <= 1, `${seed}: gap in ${who} at ${end}`);
        end = e.f + e.n;
      }
      assert.equal(end, score.sounding, `${seed}: ${who} stops early`);
      if (who === "hum") assert.ok(sound.some((e) => e.through), `${seed}: motor resets at each border`);
    }
    for (const e of score.events) if (score.players[e.p] === "hum") assert.ok(e.midi - 12 >= 40, `${seed}: ${e.midi} has a low undertone`);
  }
});

test("the same knife cuts the break and a player, deeper each time; the crawl is live", () => {
  const blade = ({ at, dur, from, rate, slow, grain, crush, rev }) => [at, dur, from, rate, slow, grain, crush, rev];
  for (const { seed, band, scenes, score } of songs) {
    const reels = new Set(), fits = [];
    let bars = 0, depth = 0;
    for (const [index, s] of scenes.entries()) {
      const where = `${seed}: ${s.name}`, cuts = s.hook ?? s.chops;
      if (!s.drums?.events.some((e) => e.rate >= 2)) {
        assert.ok(!Object.values(s).some((line) => line?.events?.some((e) => e.tape?.player)), `${where}: taped in the crawl`);
        if (bars) {
          const fall = scenes[index - 1].pace;
          assert.ok(fall?.[0] > fall?.[1], `${where}: no fall`);
          assert.ok(s[band.torn]?.events.length && s.drums.events.some((e) => e.rate === 1), `${where}: no live return`);
          fits.push({ bars, depth });
          bars = depth = 0;
        }
        continue;
      }
      assert.ok(cuts && !s[band.torn], `${where}: no handover`);
      assert.deepEqual(cuts.events.map(blade), s.drums.events.map(blade), where);
      for (const e of cuts.events) {
        assert.equal(e.tape.player, band[band.torn], where);
        reels.add(e.tape);
      }
      for (const { events } of cuts.bars()) {
        bars++;
        assert.ok(events.length >= 12 && events.some((e) => e.rev) && events.some((e) => e.dur <= 1 / 8), `${where}: bar ${bars}, ${events.length} cuts`);
        assert.ok(events.some((e) => e.slow === 2 && e.grain > 0), `${where}: nothing sticks`);
        assert.ok(events.some((e, j) => j && e.rate > 2 && e.rate > events[j - 1].rate && e.from === events[j - 1].from), `${where}: no climb`);
        const repeats = events.filter((e) => e.at >= 0.5 && e.at < 1);
        assert.ok(repeats.length >= 2 && repeats.every((e) => e.from === repeats[0].from), `${where}: no stutter`);
        depth = depth ? Math.min(depth, repeats.length) : repeats.length;
      }
      for (const { events } of s.drums.bars()) assert.ok(events.some((e) => e.at.is(0.5) && e.rate === 2 && e.tape.beat.events.some((x) => x.at.is(e.from) && x.hit === "snare")), `${where}: lost backbeat`);
      if (s.pace) {
        for (const line of [s.tune, s.bed, s.low, s.drums, cuts].filter(Boolean)) assert.ok(line.events.every((e) => e.at.plus(e.dur) <= 3.5), `${where}: runs through stop`);
      }
    }
    assert.ok(fits.length >= 2 && !bars, seed);
    for (const [i, fit] of fits.entries()) if (i) assert.ok(fit.bars > fits[i - 1].bars && fit.depth > fits[i - 1].depth, seed);
    const seconds = [...reels].map((r) => 60 * r.beat.len / (r.bpm ?? score.bpm));
    assert.ok(seconds.every((n) => n <= 60) && seconds.reduce((a, b) => a + b, 0) <= 240, seed);
  }
});

test("throats stay between 50 and 71; only a short roll lifts the recording", () => {
  const throat = (player) => ["witch", "voice"].includes(asked.get(player?.make)?.name);
  for (const { seed, band, score } of songs) {
    const check = (e) => assert.ok(e.midi >= 50 && e.midi <= 71, `${seed}: ${e.midi} at ${e.f}`);
    const seen = new Set();
    for (const e of score.events) {
      const who = score.players[e.p];
      if (["tune", "bed"].includes(who) && throat(band[who])) check(e);
      if (!throat(e.tape?.player)) continue;
      if (!seen.has(e.tape)) { e.tape.events.forEach(check); seen.add(e.tape); }
      if (e.rate > 2) assert.ok(e.n <= 0.125 * score.perBeat + 1, `${seed}: high cut at ${e.f}`);
    }
  }
});
