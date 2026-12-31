// Tapes that are copied from their copies, what is born of the last, and spells that grow.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hits, join, notes, random, rest, tape, unlike } from "../../music/index.js";
import { made } from "../../music/grow.js";
import { ground, omen } from "../../music/old.js";
import { WEAR, backwards, blows, born, chanted, copied, follows, haunts, heals, inGaps, kinship, lost, roomFor, rubs, scar, silences, spell, splicer, stands, stuckness, words } from "../../music/witch-house.js";
import { perform, pitch, readKey, write } from "../../music/song.js";
import { asked } from "../../players/dsp.js";
import { heard, rms } from "./heard.js";
import { returns } from "./space.js";
import { spans } from "../lab/spans.js";
import witchHouse, { character } from "../../songs/witch-house.js";

const seed = notes`1:1 2:1 1:2 | 2:1 3:1 5:2 | 1:1 2:1 1:2 | 1:3 -:1`, wear = (term) => made(term, { env: { tune: seed }, moves: WEAR });
const LIVES = Array.from({ length: 60 }, (_, i) => {
  const rand = random(`tape/${i}`), all = omen(rand), tune = join(all.take(12), all.skip(28)), under = (x) => ground(x, "phrygian", 4), learnt = [];
  const worn = copied(rand, tune, under(tune), { learnt }), end = worn.at(-1);
  return { tune, worn, learnt, clean: born(rand, end, { tune }, { seed: tune, way: under(end.line), learnt }) };
});
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;

test("every damage leaves a line as long as it was, and does what it says", () => {
  const at = (line) => line.events.map((e) => `${e.at}:${e.degree}`).join(" ");
  for (const term of [["hole", "tune", 14, 4], ["stuck", "tune", 2, 1, 2], ["sinks", "tune", 0, 1], ["drags", "tune"], ["wrong", "tune", 1], ["skips", "tune", 3, 1], ["prints", "tune", 1], ["rings", "tune"], ["climbs", "tune"]]) {
    const line = wear(term);
    assert.ok(line.len.is(16), term[0]);
    for (const e of line.events) assert.ok(e.at >= 0 && e.at.plus(e.dur) <= 16 && e.dur > 0, term[0]);
  }
  assert.ok(wear(["hole", "tune", 4, 4]).events.every((e) => e.at < 4 || e.at >= 8));
  assert.equal(at(wear(["stuck", "tune", 1, 2, 1])), "0:1 1:2 2:1 4:2 5:3 6:2 7:3 8:1 9:2 10:1 12:1");
  assert.deepEqual(wear(["sinks", "tune", 0, 3]).events.slice(0, 3).map((e) => e.degree), [1, 2, -2]);
  assert.deepEqual(silences(wear(["rings", ["hole", "tune", 4, 2]])), []);
});

test("each copy can be followed from the one before, and the last is far from the first", () => {
  for (const { worn, clean } of LIVES) {
    worn.slice(1).forEach((x, i) => assert.ok(x.step <= 0.4 + 1e-9 && unlike(x.line, worn[i].line) <= 0.55, x.by));
    clean.slice(1).forEach((x) => assert.ok(x.step <= 0.5 + 1e-9, x.by));
    for (const { line } of [...worn, ...clean]) for (const e of line.events) assert.ok(e.degree >= -2 && e.degree <= 12);
  }
  const far = (f) => mean(LIVES.map(f));
  assert.ok(far(({ tune, worn }) => unlike(worn.at(-1).line, tune)) > 0.5);
  assert.ok(far(({ tune, clean }) => unlike(clean.at(-1).line, tune)) > 0.5);
  assert.ok(new Set(LIVES.map(({ clean }) => clean.at(-1).line.events.map((e) => `${e.at}:${e.degree}`).join())).size === 60);
  assert.ok(mean(LIVES.map((l) => l.worn.slice(1).filter((x) => !x.by).length)) < 0.5, "copies stand still");
});

test("what is born is cleaner than the tape, and goes with the seed", () => {
  const dark = (line) => silences(line).reduce((a, b) => a + b, 0) / 16;
  assert.ok(mean(LIVES.map((l) => dark(l.worn.at(-1).line))) > 0.2, "there is dark in a worn tape");
  assert.ok(mean(LIVES.map((l) => dark(l.clean.at(-1).line))) < 0.15, "and none in what is born");
  assert.ok(mean(LIVES.map((l) => rubs(l.clean.at(-1).line, l.tune))) < 0.2);
});

test("what a tape has been through makes rules that no other has", () => {
  assert.ok(mean(LIVES.map((l) => l.learnt.length)) > 2, "it learns from what it did");
  const scars = LIVES.map((l) => scar(l.worn.at(-1).term));
  assert.ok(new Set(scars.map((r) => JSON.stringify(r.to))).size > 55);
  assert.deepEqual(scar(["hole", ["sinks", "tune", 1, 3], 5, 2]).to, ["then", "?x", ["up", ["hole", ["sinks", "?x", 1, 3], 5, 2], 2]]);
  assert.ok(LIVES.filter((l) => l.clean.some((x) => x.by?.includes("scar"))).length > 10, "and sings them");
  // What has begun goes on: that is more of a tape's life than one hole after another.
  const by = LIVES.flatMap((l) => l.worn.map((x) => x.by)).filter(Boolean), share = (what) => by.filter((x) => what.test(x)).length / by.length;
  for (const name of new Set(by)) assert.ok(by.filter((x) => x === name).length < 0.3 * by.length, `${name}, over and over`);
  assert.ok(share(/widens|swallows|closer|stays|further/) > 0.2, `${share(/widens|swallows|closer|stays|further/)} go on from another`);
});

test("no bar is spared: not even the first", () => {
  const first = (line, tune) => unlike(line.take(4), tune.take(4));
  assert.ok(LIVES.filter((l) => first(l.worn.at(-1).line, l.tune) > 0.05).length > 25, "in the last copy");
  assert.ok(LIVES.filter((l) => first(l.clean.at(-1).line, l.tune) > 0.2).length > 45, "in what is born");
});

test("what is born is the child of the seed and of the last copy, but not stuck as that was", () => {
  const all = LIVES.map((l) => ({ line: l.clean.at(-1).line, seed: l.tune, parent: l.worn.at(-1).line }));
  assert.equal(kinship(seed.up(3), seed), 1);
  assert.ok(kinship(notes`1:1/2 5:1/2 -:3`.loop(16), notes`5:2 1:2`.loop(16)) < 0.3);
  const strange = mean(all.map(({ line }, i) => kinship(line, all[(i + 1) % all.length].seed)));
  assert.ok(mean(all.map((x) => kinship(x.line, x.seed))) > strange + 0.15, "it is nearer to its own seed than to another's");
  assert.ok(mean(all.map((x) => kinship(x.line, x.parent))) > 0.6);
  assert.equal(stuckness(notes`1:1 2:1`.loop(16)), 7);
  assert.ok(all.filter((x) => stuckness(x.line) > 3).length <= 3, `${all.filter((x) => stuckness(x.line) > 3).length} of 60 are stuck`);
  assert.ok(mean(all.map((x) => mean(x.line.events.map((e) => e.degree)))) < 8, "it does not only go up");
});

test("the critics throw out what is planted", () => {
  const known = haunts(seed), worn = wear(["sinks", ["hole", "tune", 5, 3], 2, 3]);
  for (const [what, bad] of [["nothing", rest(16)], ["one bar and then nothing", seed.take(4).lasting(16)], ["one note over and over", notes`1:1/2`.loop(16)], ["a drill", notes`1:1/4 2:1/4 5:1/4 6:1/4`.loop(16)], ["it begins too late", rest(6).lasting(16).and(seed.filter((e) => e.at >= 6))]]) assert.ok(known(bad) < known(worn) - 0.5, `${what}: ${known(bad)} against ${known(worn)}`);
  const sung = notes`5:2 6:2 | 7:2 8:2 | 9:1 8:1 7:2 | 6:1 5:1 5:2`, clean = heals(seed);
  for (const [what, bad] of [["the seed itself", seed], ["leaps", notes`1:1 9:1 0:1 10:1`.loop(16)], ["one note", notes`5:1`.loop(16)], ["it is stuck", notes`5:3/2 6:1/2`.loop(16)], ["holes", sung.filter((e) => e.at % 4 === 0)], ["a step beside the seed", seed.up(1)]]) assert.ok(clean(bad) < clean(sung) - 0.3, `${what}: ${clean(bad)} against ${clean(sung)}`);
  const beat = hits({ kick: "X-----x---X-----", hat: "x-x-x-x-x-x-x-x-" }).loop(16);
  assert.ok(stands(beat, beat));
  for (const bad of [rest(16), beat.filter((e) => e.at >= 1), beat.take(4).lasting(16), beat.fast(2).loop(16)]) assert.ok(!stands(beat, bad));
});

test("nothing is lost: somebody else has it", () => {
  for (const { tune, worn } of LIVES) for (const { line } of worn) {
    const gone = lost(tune, line);
    assert.ok(tune.events.every((e) => [...gone.events, ...line.events].some((o) => o.at.is(e.at))));
    assert.ok(gone.events.every((e) => !line.events.some((o) => o.at.is(e.at))));
    const { struck, low } = blows(tune, [line], hits({ kick: "X-----x--------- X---------X-----" }).loop(16));
    assert.equal(struck.events.length, low.events.length);
    assert.deepEqual(silences(low), []);
    assert.ok(inGaps(line, tune).events.every((e) => !line.events.some((o) => o.at < e.at.plus(e.dur) && o.at.plus(o.dur) > e.at)));
  }
});

test("the drums wear as the tune did, and still can be walked to", () => {
  const beat = hits({ kick: "X-----x---X-----", snare: "--------X-------", hat: "x-x-x-x-x-x-x-x-" }).loop(16);
  const after = LIVES.map(({ worn }) => follows(worn, 5, beat));
  for (const x of after) assert.ok(x === beat || stands(beat, x));
  assert.ok(after.filter((x) => unlike(x, beat) > 0.1).length > 40);
});

test("each word of a spell begins with the whole word before it, and is longer", () => {
  assert.deepEqual(words({ a: "ab", b: "a" }, 5), ["a", "ab", "aba", "abaab", "abaababa"]);
  const spells = Array.from({ length: 100 }, (_, i) => spell(random(`spell/${i}`)));
  for (const { rules, letters } of spells) {
    const all = words(rules, 7);
    all.slice(1).forEach((w, i) => assert.ok(w.startsWith(all[i]) && w.length > all[i].length, all.join(" ")));
    assert.ok(all[6].length >= 8 && all[6].length <= 40, all[6]);
    for (const w of all) for (const said of [w, backwards(w)]) { const line = chanted(said, letters); assert.ok(line.len.is(16) && line.events.every((e) => e.at.plus(e.dur) <= 16)); }
  }
  assert.ok(new Set(spells.map((s) => JSON.stringify(s))).size > 85);
});

const SONGS = Array.from({ length: 100 }, (_, i) => { const made = write(witchHouse, `witch-house/${i + 1}`); return { n: i + 1, players: made.players, sections: [...made.form()], score: perform(made) }; });

test("a clash counts only on a beat under both notes, including a held upbeat", () => {
  const a = notes("-:1/2 2:3/2 5:2"), b = notes("1:4");
  assert.equal(rubs(a, b), 1 / 3);
  assert.equal(rubs(b, a), 1 / 3);
});

test("the wounds cut the sound that was there, down to a note halfway through a splice", () => {
  const print = tape(seed, SONGS[0].players.hook), cut = splicer(print, readKey("d minor"));
  const bar = (term) => cut(term).slice(4, 8).events;
  assert.deepEqual(bar(["hole", "tune", 4, 4]), []);
  assert.deepEqual(bar(["stuck", "tune", 1, 2, 1]).map((e) => e.from), [4, 5, 4, 5]);
  assert.deepEqual(bar(["wrong", "tune", 1]).map((e) => [e.from, e.rev]), [[6, true], [5, true], [4, true]]);
  assert.equal(bar(["skips", "tune", 6, 1]).at(-1).from, 8);
  assert.equal(cut(["skips", "tune", 6, 1]).events.find((e) => e.at.is(6)).from, 7);
  assert.ok(bar(["sinks", "tune", 1, 1]).at(-1).rate < 1);
  assert.deepEqual(cut(["drags", "tune"]).skip(8).events.map((e) => [e.from, e.slow]), [[8, 2], [9, 2], [10, 2]]);
});

const original = (reel) => reel?.copy ? original(reel.events[0].tape) : reel;

test("one print of the opening, less top each pass, then a living voice", () => {
  for (const { n, sections, score, players } of SONGS) {
    const copies = sections.filter((s) => s.tune), cuts = score.events.filter((e) => score.players[e.p] === "tune");
    assert.ok(copies.length >= 3 && cuts.length, `song ${n}: no copies`);
    const reel = original(cuts[0].tape);
    assert.ok(cuts.every((e) => original(e.tape) === reel), `song ${n}: another print`);
    assert.equal(reel.player, players.hook);
    assert.deepEqual(reel.beat, sections[0].hook.plain());
    const rolls = new Map();
    const count = (t) => {
      if (!t || rolls.has(t.print)) return;
      rolls.set(t.print, t.beat.len * 60 / t.bpm);
      if (t.copy) for (const cut of t.events) count(cut.tape);
    };
    for (const e of score.events) count(e.tape);
    const seconds = [...rolls.values()].reduce((a, b) => a + b, 0);
    assert.ok(Math.max(...rolls.values()) <= 60 && seconds < 240 && seconds * score.rate * 8 <= 64e6, `song ${n}: ${seconds} seconds of tape`);
    const holes = sections[0].name === "vespers";
    let top = 1, age = 0, previous;
    for (const s of copies) {
      const [a, b] = s.sweep.tune;
      assert.ok(a <= top && b < a && b > 0, `song ${n}, ${s.name}: ${a} to ${b}`);
      top = b;
      for (const part of s.tune.bars(16)) {
        age++;
        if (!part.events.length) continue;
        const roll = part.events[0].tape;
        assert.ok(part.events.every((e) => e.tape === roll));
        if (holes) {
          assert.ok(!roll.copy && part.events.every((e) => e.crush === 2 + age));
          continue;
        }
        assert.equal(roll.copy, Math.min(age, 6), `song ${n}: wrong generation`);
        assert.ok(roll.worn > 0 && part.events.every((e) => !e.crush));
        if (age > 1 && age <= 6 && previous?.copy === age - 1) assert.equal(roll.beat.events[0].tape, previous);
        previous = roll;
      }
      if (s.name === "it stops") assert.ok(s.gap >= 2 && !s.bed);
    }
    const child = sections.find((s) => s.heat === 0.9 || s.heat === 0.88);
    assert.ok(child && !child.tune && (child.born ?? child.guest).events.every((e) => !e.tape && e.degree !== undefined), `song ${n}: not born live`);
    const home = sections.findLast((s) => s.heat === 1), voice = home.born ?? home.she ?? home.all;
    assert.ok(!home.tune && voice.events.some((e) => e.degree !== undefined && !e.tape), `song ${n}: no live return`);
  }
});

test("each character gets a turn, never twice running", () => {
  const seen = new Set();
  let last;
  for (const { n, players, score } of SONGS) {
    const c = character(random(`witch-house/${n}`));
    assert.equal(players.hook, c.hook);
    assert.equal(score.kind, c.kind);
    assert.notEqual(c.name, last);
    seen.add(c.name);
    last = c.name;
    if (n % 12 === 0) { assert.equal(seen.size, 12); seen.clear(); }
  }
});

test("a throat stays in speaking range, on the reel and off it", () => {
  const voices = new Map();
  for (const { n, players, score } of SONGS) {
    for (const e of score.events) {
      const who = score.players[e.p], reel = original(e.tape), player = reel?.player ?? players[who], { name, given } = asked.get(player.make);
      if (!["voice", "witch"].includes(name) && !(name === "strange" && given[0].on === "throat")) continue;
      const note = reel?.beat.events.findLast((x) => x.at <= e.from);
      const midi = note ? pitch(readKey(score.key), note.degree, player.octave + (note.oct ?? 0)) + 12 * Math.log2(e.rate) : e.midi;
      assert.ok(midi >= 50 - 1e-6 && midi <= 71 + 1e-6, `song ${n}, ${who}: ${midi}`);
      if (note) assert.ok(reel.events.every((x) => x.midi >= 50 && x.midi <= 71));
      voices.set(`${name}/${JSON.stringify(given)}`, player);
    }
  }
  assert.ok(voices.size > 1);
  for (const [name, player] of voices) {
    // A plucked string rings in its box. It is not the singers whose vowels must stay level.
    const limit = asked.get(player.make).name === "strange" ? 9 : 6;
    const levels = Array.from({ length: 22 }, (_, i) => {
      const [x] = heard(player, [{ midi: 50 + i }], 0.8);
      return 20 * Math.log10(rms(x, 0.1, 0.8));
    });
    for (const [i, level] of levels.entries()) {
      const near = levels.filter((_, j) => j !== i && Math.abs(j - i) <= 3);
      assert.ok(level - mean(near) <= limit, `${name} at ${50 + i}: ${(level - mean(near)).toFixed(1)} dB above its neighbours`);
    }
  }
});

test("one bass from E1 up, and every voice in its reach", () => {
  const reach = { low: [28, 40], hook: [46, 84], other: [46, 78], born: [60, 84], hum: [48, 81], she: [60, 84], all: [45, 84], doors: [48, 84], guest: [36, 86] };
  for (const { n, players, score } of SONGS) {
    let until = 0;
    assert.ok(players.low.duck > 0, `song ${n}: nobody gives way to the kick`);
    for (const e of score.events) {
      if (e.hit || e.tape) continue;
      const who = score.players[e.p], [low, high] = reach[who] ?? [36, 100];
      assert.ok(e.midi >= low && e.midi <= high, `song ${n}: ${who} at ${e.midi}`);
      if (who === "low") {
        assert.ok(e.f >= until, `song ${n}: two bass notes together`);
        until = e.f + e.n;
      }
    }
  }
});

/** The blow on three, whatever the hats are doing. A tune can leave holes in the beat. */
function groove({ n, score: { at, events, players, bars } }) {
  const who = (e) => players[e.p], all = Array.from({ length: bars }, (_, b) => {
    const now = events.filter((e) => e.f >= at[b] && e.f < at[b + 1]), drum = (...which) => now.some((e) => who(e) === "drums" && which.includes(e.hit));
    const bar = at[b + 1] - at[b], three = at[b] + bar / 2;
    // A hand can stray a little either way. A sixteenth late is another beat.
    const blow = now.some((e) => who(e) === "drums" && ["snare", "clap"].includes(e.hit) && Math.abs(e.f - three) <= bar / 32);
    return drum("kick") && blow && drum("hat", "ride", "open") && ["bed", "low"].every((p) => now.some((e) => who(e) === p));
  });
  const start = all.findIndex((_, i) => i + 8 <= bars && all.slice(i, i + 8).every(Boolean));
  return [
    (start < 0 || start > 8) && `no eight bars together by bar nine`,
    !events.some((e) => who(e) === "hook" && e.f < at[9]) && "no tune by bar nine",
    all.filter(Boolean).length < 0.6 * bars && "the band is too seldom there",
    new Set(events.filter((e) => e.hit === "kick").map((e) => e.p)).size > 1 && "two who kick",
  ].filter(Boolean).map((what) => `song ${n}: ${what}`);
}

test("the whole beat with bass and chords by bar nine, for eight bars on end", () => {
  const wrong = SONGS.flatMap(groove);
  assert.equal(wrong.length, 0, wrong.join("\n"));
  const [x] = SONGS, only = (f) => ({ ...x, score: { ...x.score, events: x.score.events.filter(f) } }), { at, players } = x.score;
  const late = x.score.events.map((e) => (["snare", "clap"].includes(e.hit) ? { ...e, f: e.f + Math.round(x.score.perBeat / 4) } : e));
  assert.ok(groove({ ...x, score: { ...x.score, events: late } }).length, "a sixteenth after three");
  for (const [what, bad] of [["no snare", only((e) => !["snare", "clap"].includes(e.hit))], ["no bass", only((e) => players[e.p] !== "low")], ["nobody till bar ten", only((e) => e.f >= at[9])], ["no bed", only((e) => players[e.p] !== "bed")], ["every sixth bar is empty", only((e) => at.findLastIndex((f) => f <= e.f) % 6)]]) assert.ok(groove(bad).length, what);
});

test("no chord turns a note, and the four bars come home as they were learnt", () => {
  const wrong = [];
  for (const { n, sections } of SONGS) {
    const learnt = sections.find((s) => !s.sign), home = sections.findLast((s) => s.heat === 1), says = (line) => line.events.map((e) => `${e.at}:${e.degree}`).join(" "), chords = (line) => line.events.map((e) => `${e.chord}`).join(" ");
    if (sections.some((s) => s.over?.events.some((e) => e.turns))) wrong.push(`song ${n}: a chord out of the key`);
    if (learnt.name === "one letter") continue;
    const tune = learnt.hook, [own, way] = [home.hook, home.over.loop(32)];
    const same = home.all ? says(own.take(8)) === says(tune.take(8)) && says(own.skip(24)) === says(tune.skip(8)) && chords(way.take(8)) === chords(learnt.over.take(8)) : says(own.skip(16)) === says(tune) && chords(way.skip(16)) === chords(learnt.over);
    if (!same) wrong.push(`song ${n}: it comes home as another`);
  }
  assert.deepEqual(wrong, []);
});

test("a hundred songs end in a hundred places, and none is too long or too short", () => {
  const ends = new Set();
  for (const { n, sections, score } of SONGS) {
    const seconds = score.sounding / 48000, top = sections.findLast((s) => s.heat === 1);
    assert.ok(seconds >= 80 && seconds <= 240, `song ${n} lasts ${seconds} s`);
    ends.add((top.she ?? top.all ?? top.born).events.map((e) => `${e.at}:${e.degree}`).join() + score.key + score.bpm);
  }
  assert.ok(ends.size >= 98, `${ends.size} ends`);
});

test("no two players hold a semitone or minor ninth, and the viola keeps clear of the tune", () => {
  const wrong = [];
  const pennants = write(witchHouse, "witch-house/212");
  for (const { n, sections: parts, score: { sections, players, events, at, key } } of [...SONGS, { n: 212, sections: [...pennants.form()], score: perform(pennants) }]) {
    const { scale } = readKey(key);
    for (const s of parts) {
      const tune = s.hook ?? s.doors ?? s.guest;
      if (!tune || !s.other) continue;
      const step = (d) => scale[((d - 1) % 7 + 7) % 7];
      for (const a of tune.loop(4 * s.bars).events) for (const b of s.other.events) {
        const from = Math.max(a.at, b.at), to = Math.min(a.at + a.dur, b.at + b.dur);
        if (to - from < 1 || Math.abs(step(a.degree) - step(b.degree)) !== 6) continue;
        for (const c of s.over.events) {
          if (Math.min(to, c.at + c.dur) <= Math.max(from, c.at)) continue;
          if (![a, b].every((e) => c.chord.some((d) => step(d) === step(e.degree)))) wrong.push(`song ${n}, ${key}, ${s.name}, beat ${from + 1}: ${a.degree} against other ${b.degree} over ${c.chord.join("+")}`);
        }
      }
    }
    const held = events.filter((e) => e.midi !== undefined);
    for (const [i, a] of held.entries()) {
      for (let j = i + 1; j < held.length && held[j].f < a.f + a.n; j++) {
        const b = held[j], pair = [players[a.p], players[b.p]], distance = Math.abs(a.midi - b.midi);
        if (a.p === b.p || !(distance === 1 || distance === 13 || (distance === 2 && pair.includes("hook") && pair.includes("other")))) continue;
        const bar = at.findLastIndex((f) => f <= b.f), beat = (at[bar + 1] - at[bar]) / 4;
        const frames = Math.min(a.f + a.n, b.f + b.n) - b.f;
        if (frames < Math.floor(beat)) continue;
        const section = sections.findLast((x) => x.f <= b.f);
        wrong.push(`song ${n}, ${section.name}, bar ${bar + 1} beat ${(1 + (b.f - at[bar]) / beat).toFixed(2)}: ${pair[0]} ${a.midi} against ${pair[1]} ${b.midi} for ${(frames / beat).toFixed(2)} beats`);
      }
    }
  }
  assert.equal(wrong.length, 0, wrong.join("\n"));
});

test("a note held for two beats belongs to its chord or is its sixth, seventh or ninth", () => {
  const wrong = [];
  for (const { n, sections, score } of SONGS) {
    const { scale } = readKey(score.key), step = (d) => scale[((d - 1) % 7 + 7) % 7];
    for (const s of sections) {
      if (!s.over) continue;
      for (const who of ["hook", "other", "born", "hum", "she", "all", "doors", "guest"]) {
        if (!s[who]) continue;
        const line = s[who], start = line.runs ? sections.slice(0, sections.indexOf(s)).filter((part) => part[who] === line).reduce((n, part) => n + 4 * part.bars, 0) : 0;
        for (const e of line.loop(start + s.bars * 4).skip(start).events.filter((x) => x.dur >= 2)) {
          for (const c of s.over.events) {
            if (Math.min(c.at + c.dur, e.at + e.dur) - Math.max(c.at, e.at) < 2) continue;
            const interval = (step(e.degree) - step(c.chord[0]) + 12) % 12;
            if (interval !== 6 && (c.chord.some((d) => step(d) === step(e.degree)) || [2, 8, 9, 10, 11].includes(interval))) continue;
            wrong.push(`song ${n}, ${score.key}, ${s.name}, beat ${Math.max(c.at, e.at) + 1}: ${who} ${e.degree} over ${c.chord.join("+")} (${interval} semitones)`);
          }
        }
      }
    }
  }
  assert.equal(wrong.length, 0, wrong.join("\n"));
});

test("vespers: move the A chord, never the D sharp held above it", () => {
  const { scale } = readKey("g# phrygian"), line = notes("2:1 5:3"), way = roomFor(notes("2+4+6:4"), [line], scale);
  assert.equal(line.events.at(-1).degree, 5);
  assert.ok(way.events.every((e) => e.chord[0] !== 2));
});

// Give every hand the same two chords: a new key or a hole in the tape cannot disguise a repeated take.
test("three nights of each band, then the feet, route and voices turn separately", () => {
  const chords = notes("1+3+5:4 4+6+8:4"), seen = [], pairs = new Map();
  const rhythm = (line) => line?.events.map((e) => `${e.at}:${e.dur}`).join(" ");
  for (let n = 1; n <= 108; n++) {
    const c = character(random(`witch-house/${n}`)), bed = c.play ? c.play(chords) : chords;
    assert.ok(c.feet.len.is(8) && c.top.len.is(8), `song ${n}: not two bars`);
    const drums = [...c.feet.events, ...c.top.events].map((e) => `${e.hit}:${e.at}`).sort().join(" ");
    const way = `${c.route}/${c.wait?.drums ?? 0}/${c.wait?.low ?? 0}`, voices = `${rhythm(bed)}/${rhythm(c.pulse)}`;
    if (n <= 36) {
      const pair = `${drums}/${rhythm(bed)}`;
      assert.ok(!pairs.has(pair), `songs ${pairs.get(pair)} and ${n} share drums and chord rhythm`);
      pairs.set(pair, n);
    }
    for (const x of seen.filter((x) => x.name === c.name)) {
      const same = Number(x.drums === drums) + Number(x.way === way) + Number(x.voices === voices);
      assert.ok(same < 3 && (n - x.n !== 36 || same <= 1), `${c.name} ${x.n} and ${n} share ${same} parts`);
    }
    seen.push({ n, name: c.name, drums, way, voices });
  }
});

test("tape recedes into the cathedral, the new voice is close and the drums have a cellar", (t) => {
  const cellars = new Set(), contrasts = [];
  for (const { n, players, score } of SONGS) {
    const copies = score.sections.filter((s) => s.move?.tune), child = score.sections.find((s) => s.move?.born || s.move?.guest);
    assert.equal(score.desk.room.seconds, 8);
    assert.ok(child && copies.length >= 3, `song ${n}`);
    let last = -Infinity;
    for (const s of copies) {
      const [a, b] = s.move.tune.room;
      assert.ok(last <= a && a < b && s.sweep.tune[1] < s.sweep.tune[0], `song ${n}: ${s.name}`);
      last = b;
    }
    if (n > 12) continue;
    const knock = (who, s) => returns(score, players, who, s, 0.32);
    const near = knock("tune", copies[0]), far = knock("tune", copies.at(-1)), live = knock(child.move.born ? "born" : "guest", child);
    assert.ok(far > near + 3 && near > live + 8, `song ${n}: ${near}, ${far}, ${live}`);
    contrasts.push(far - live);
    cellars.add(returns(score, players, "drums", copies[0]).toFixed(1));
  }
  assert.ok(cellars.size >= 6);
  t.diagnostic(`${cellars.size} drum returns to 0.1 dB; last tape returns at least ${Math.min(...contrasts).toFixed(1)} dB above the live birth`);
});

test("the choir breathes across the copies before it sings alone", () => {
  for (let i = 1; i <= 36; i++) {
    const seed = `witch-house/${i}`, made = write(witchHouse, seed), [first, copy] = made.form();
    assert.ok(first.hum.runs && first.hum === copy.hum, seed);
    const { spans: heard, phrases } = spans(made, ["hum"]);
    assert.ok(heard.some((g) => g.bars >= 11 && g.bars <= 32), seed);
    assert.ok(phrases.off4, seed);
  }
});
