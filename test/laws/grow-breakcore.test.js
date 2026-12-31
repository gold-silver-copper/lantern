// Breakcore that rewrites itself: a break out of a grammar, a knife with habits, and lives that can be followed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hits, notes, phrase, tape } from "../../music/phrase.js";
import { made, rewritten, spelled, unlike } from "../../music/grow.js";
import { random } from "../../music/random.js";
import { perform, pitch, readKey, write } from "../../music/song.js";
import { q } from "../../music/time.js";
import { DRUMMER, KITS, MADMAN, breakbeat, cutWell, danced, deck, differ, footed, funky, handsOf, hummed, knifeMoves, timed, whole } from "../../music/breakcore.js";
import { KITS as DRUMS } from "../../players/drums-kits.js";
import breakcore, { CHARACTERS, decided, lives } from "../../songs/breakcore.js";

const pieces = (...hit) => phrase(hit.map((h, i) => ({ at: q(i / 2), dur: q(1 / 2), hit: h, vel: 1 })), hit.length / 2).loop(16);

test("a grammar writes breaks nobody has cut, that a kit can play", () => {
  for (const kit of Object.keys(KITS)) for (let n = 0; n < 60; n++) {
    const b = breakbeat(random(`${kit}${n}`), kit);
    assert.ok(b.len.is(8));
    for (const e of b.events) assert.ok(e.hit in DRUMS[kit].hits, `${kit} has no ${e.hit}`);
    assert.ok(b.events.some((e) => e.at.is(0) && /kick|bass/.test(e.hit)), "the foot begins it");
    assert.ok(handsOf(b).length > 0, "the knife finds a hand");
  }
});

test("the critic of breaks throws out what is planted", () => {
  const good = { kick: [0, 3, 10, 16, 19, 26, 30], snare: [4, 12, 20, 28], ghost: [7, 9, 23, 25, 31] };
  const bad = {
    "a march on the spot": { ...good, kick: [0, 4, 8, 12, 16, 20, 24, 28] }, "nobody's foot on the one": { ...good, kick: [3, 10, 19, 26, 30] },
    "a hole of a bar": { kick: [0, 3], snare: [4, 12], ghost: [7] }, "the same bar twice": { kick: [0, 3, 10, 16, 19, 26], snare: [4, 12, 20, 28], ghost: [7, 9, 23, 25] },
    "feet that run": { ...good, kick: [0, 1, 2, 3, 16, 17, 18, 19] },
  };
  for (const [name, x] of Object.entries(bad)) assert.ok(funky(x) < funky(good) - 1, `${name}: ${funky(x)} and ${funky(good)}`);
});

test("the critic of cuts throws out a machine gun, a hole, one word on and on, and a break without its hands", () => {
  const well = cutWell({ meter: 4, snares: ["c", "g"] }), good = (x) => well(x, 0.3), plain = whole(4);
  const cut = pieces(..."abcdefgh".split(""), "a", "b", "c4", "d", "e", "f", "g<", "h", ..."abcdefgh".split(""), "a", "a", "c", "c", "a", "a", "g6", "h");
  assert.ok(good(cut) > good(plain), "to be cut is better than not");
  const bad = { gun: pieces("c8", "c8", "g8", "g8"), hole: phrase(plain.events.filter((e) => e.at % 4 < 1), 16), "on and on": pieces("a", "b"), "no hands": pieces("a", "b", "e", "f", "i", "j", "m", "n") };
  for (const [name, x] of Object.entries(bad)) assert.ok(good(x) < good(plain) - 0.5, `${name}: ${good(x)} and ${good(plain)}`);
});

test("the critic of tunes throws out nagging and shrieking, and that of basses one that is never there", () => {
  const seed = notes`5:3/2 6:1/2 8:2 | 7:1 6:1 5:2 | 5:3/2 6:1/2 9:2 | 8:3 -:1`, good = hummed(seed, 4), way = {};
  assert.ok(good(notes`5:1/2 5:1/2 5:1/2 5:1/2 5:1/2 5:1/2 5:1 | 5:1 5:1 5:2 | 5:1 5:1 5:2 | 5:4`, way) < good(seed, way) - 1);
  assert.ok(good(notes`1:1 14:1 -3:1 12:1 | 1:1 15:1 -2:1 13:1 | 1:1 14:1 -3:1 12:1 | 1:4`, way) < good(seed, way) - 1);
  const once = notes`5:3/2 6:1/2 8:2 | 7:1 6:1 5:2 | 5:1 5:1 5:1 5:1 | 8:3 -:1`;
  assert.ok(good(once, way) < good(seed, way) - 0.5, "one note four times");
  const under = footed(4), bass = notes`^1:3/2 ^1:1/2 ^5,:2 | ^1:1 ^1:3`;
  assert.ok(under(notes`-:7 ^1:1`) < under(bass) - 1);
});

test("a tape that was cut is cut again, and heard as what it is", () => {
  const loop = tape(hits({ kick: "x-------x-------", snare: "----x-------x---" }).loop(8), "break", { bpm: 140 }), one = deck([loop, loop], 4), turned = pieces("a", "a", "c4", "d", "c", "f", "g4", "h");
  const two = deck([one.sound(turned).take(8), loop], 4);
  // Nothing done to the second tape: it is the first as it was cut.
  assert.ok(differ(two.hear(whole(4)), one.hear(turned)) < 0.01);
  assert.ok(differ(two.hear(turned), one.hear(whole(4))) > differ(one.hear(turned), one.hear(whole(4))), "what is done twice is done more");
  assert.equal(one.hear(turned).size > one.hear(whole(4)).size, true, "a roll is heard as many strokes");
});

/** Whether no piece begins before the one before it is over. */
const apart = (line) => line.events.every((e, i, all) => !all[i + 1] || all[i + 1].at >= e.at.plus(e.dur) - 1e-9);
test("what is drawn out on a tape that was cut before is one piece after another, and all of it twice as slow", () => {
  const loop = tape(hits({ kick: "x-------x-------", snare: "----x-------x---" }).loop(8), "break", { bpm: 140 }), one = deck([loop, loop], 4), two = deck([one.sound(pieces("a", "c8", "e", "g6")).take(8), loop], 4);
  for (const mark of ["~", "~<", "4~", "~^"]) {
    const line = two.sound(pieces(`a${mark}`, `c${mark}`, `d${mark}`, `h${mark}`));
    assert.ok(line.len.is(16) && apart(line), mark);
  }
  // One roll of eight in half a beat: drawn out only its first half is heard, over all of it.
  assert.equal(two.sound(pieces("b~", "e", "e", "e")).take(1 / 2).events.length, 4);
});

test("whatever a knife does to whatever it is given, it is still pieces of tape", () => {
  const rand = random("knives"), env = { knife: whole(7), other: timed(notes`-:3 5:1/2 4:4 1:1/2`.loop(28), whole(7).len) }, moves = knifeMoves(7);
  for (let i = 0; i < 300; i++) {
    let term = "knife";
    for (let k = 0; k < 6; k++) term = rewritten(rand, term, rand.pick([...DRUMMER, ...MADMAN]), moves) ?? term;
    const line = made(term, { env, moves });
    for (const e of line.events) assert.match(e.hit, /^[a-pA-P]/, spelled(term));
  }
});

const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
const SONGS = Array.from({ length: 100 }, (_, i) => {
  const seed = `breakcore/${i + 1}`, made = write(breakcore, seed), rand = random(seed), about = decided(rand);
  const form = [...made.form()], home = form.find((s) => s.name === about.k.name);
  return { seed, name: about.k.name, rhythm: home.bed.events.map((e) => e.at).join(), ...lives(rand.fork("lives"), about), score: perform(made), ways: form.map((s) => s.over) };
});

test("every step can be followed", () => {
  const faults = [];
  for (const song of SONGS) for (const who of ["knives", "tunes", "lows"]) {
    const life = song[who];
    life.slice(1).forEach((x, i) => {
      const step = who === "knives" ? differ(x.heard, life[i].heard) : unlike(x.line, life[i].line);
      // Only the knife changes tape at the turn.
      const limit = who === "knives" && i === song.early ? 0.8 : 0.45;
      if (!(step <= limit)) faults.push(`${song.seed} ${song.name} ${who} ${i + 1}, ${step} exceeds ${limit}: ${spelled(x.term)}`);
    });
  }
  assert.equal(faults.length, 0, faults.join("\n"));
});

test("it ends far from where it began", () => {
  const knife = mean(SONGS.map(({ knives }) => differ(knives.at(-1).heard, knives[0].heard)));
  const tune = mean(SONGS.map(({ tunes }) => unlike(tunes.at(-1).line, tunes[0].line)));
  // (Some come home on purpose: a chorus, a last tram.)
  assert.ok(knife > 0.6 && tune > 0.45, `the knife gets ${knife} far, the tune ${tune}`);
});

test("a hundred songs end in a hundred places", () => {
  assert.equal(new Set(SONGS.map((s) => JSON.stringify(s.knives.at(-1).line.events.map((e) => [e.at, e.hit])) + s.beats[0].beat.events.map((e) => `${e.at}${e.hit}`))).size, 100);
});

test("however far it goes, it can be danced to", () => {
  assert.ok(danced(new Map([[0, new Set(["kick"])]]), 4) < -3, "one foot in four bars is thrown out");
  const last = SONGS.map(({ knives, M }) => danced(knives.at(-1).heard, M)), lame = last.filter((x) => x < -1).length;
  assert.ok(lame < 12, `${lame} of a hundred end without hands, or in holes`);
});

test("a foot finds the floor, whatever is done to the tape", () => {
  for (const song of SONGS) {
    for (const { line, tape: t } of song.knives) {
      assert.ok(t.len.is(line.len));
      for (let b = 0; b < t.len; b++) if (b % song.M < 2) assert.ok(t.events.some((e) => e.at.is(b)), `beat ${b}`);
      assert.ok(apart(t), "one piece at a time");
    }
  }
});

test("a song lasts 80 to 240 seconds", () => {
  const faults = [];
  for (const { seed, name, score } of SONGS) {
    const seconds = score.sounding / score.rate;
    if (!(seconds >= 80 && seconds <= 240)) faults.push(`${seed} ${name} lasts ${seconds} s`);
  }
  assert.equal(faults.length, 0, faults.join("\n"));
});

test("every band plays, and neighbours have different bands", () => {
  assert.deepEqual(new Set(SONGS.map((x) => x.name)), new Set(CHARACTERS.map((x) => x.name)));
  for (let i = 1; i < SONGS.length; i++) assert.notEqual(SONGS[i].name, SONGS[i - 1].name);
});

test("by bar nine, eight bars of break, bass, chords and tune", () => {
  const faults = [];
  for (const { seed, name, score: { at, players, events, perBeat } } of SONGS) {
    const whole = at.slice(0, 16).map((from, b) => {
      const now = events.filter((e) => e.f < at[b + 1] - 99 && e.f + e.n > from + 99);
      const pieces = now.filter((e) => e.tape), bed = now.filter((e) => players[e.p] === "bed");
      const hand = pieces.some((e) => e.tape.beat.events.some((h) => h.hit === "snare" && h.vel > 0.5 && h.at >= e.from && h.at - e.from < e.n * e.rate / (e.slow ?? 1) / perBeat - 0.001));
      return hand && pieces.length >= 4 && bed.some((a) => bed.some((b) => b.f === a.f && a.midi !== b.midi)) && ["low", "tune"].every((who) => now.some((e) => players[e.p] === who));
    });
    if (!whole.map(Number).join("").includes("11111111")) faults.push(`${seed} ${name}: ${whole.map(Number).join("")}`);
  }
  assert.equal(faults.length, 0, faults.join("\n"));
});

test("one bass above 41 Hz, and everybody in reach", () => {
  for (const { seed, score: { players, events } } of SONGS) {
    let end = 0;
    for (const e of events) if (e.midi !== undefined) {
      const who = players[e.p], bass = ["low", "oom", "oompah"].includes(who);
      assert.ok(bass ? e.midi >= 28 && e.midi <= 50 : e.midi >= 44 && e.midi <= 106, `${seed}: ${who} at ${e.midi}`);
      if (bass) {
        assert.ok(e.f >= end - 1, `${seed}: two bass notes at ${e.f}`);
        end = e.f + e.n;
      }
    }
  }
});

test("no semitone held against another note for a beat", () => {
  const faults = [];
  for (const { seed, score: { players, events, sections, at, meter } } of SONGS) {
    const notes = events.filter((e) => e.midi !== undefined);
    for (const [i, a] of notes.entries()) for (let j = i + 1; j < notes.length && notes[j].f < a.f + a.n; j++) {
      const b = notes[j];
      if (![1, 11].includes(Math.abs(a.midi - b.midi) % 12)) continue;
      const bar = at.findLastIndex((f) => f <= b.f), beat = (at[bar + 1] - at[bar]) / meter, frames = Math.min(a.f + a.n, b.f + b.n) - b.f;
      if (frames < Math.floor(beat)) continue;
      const section = sections.findLast((x) => x.f <= b.f);
      faults.push(`${seed} ${section.name} bar ${bar + 1} beat ${(1 + (b.f - at[bar]) / beat).toFixed(2)}: ${players[a.p]} ${a.midi} against ${players[b.p]} ${b.midi} for ${(frames / beat).toFixed(2)} beats`);
    }
  }
  assert.equal(faults.length, 0, faults.join("\n"));
});

test("the bass never spends half a beat a semitone from the root", () => {
  const faults = [];
  for (const { seed, ways, score: { players, events, sections, meter, key, perBeat } } of SONGS) {
    const bass = events.filter((e) => ["low", "oom", "oompah"].includes(players[e.p])), scale = readKey(key);
    for (const [i, s] of sections.entries()) {
      const here = bass.filter((e) => e.f >= s.f && e.f < s.f + s.n);
      for (const c of ways[i].loop(s.bars * meter).events) {
        const root = pitch(scale, c.chord[0], 4), start = s.f + c.at * perBeat, end = start + c.dur * perBeat;
        for (const e of here) {
          const from = Math.max(start, e.f), frames = Math.min(end, e.f + e.n) - from;
          if (frames < perBeat / 2 - 1 || ![1, 11].includes(Math.abs(e.midi - root) % 12)) continue;
          const at = (from - s.f) / perBeat;
          faults.push(`${seed} ${s.name} bar ${s.bar + Math.floor(at / meter) + 1} beat ${(1 + at % meter).toFixed(2)}: ${players[e.p]} ${e.midi} against root ${root} for ${(frames / perBeat).toFixed(2)} beats`);
        }
      }
    }
  }
  assert.equal(faults.length, 0, faults.join("\n"));
});

test("a band does not repeat a take, and 36 songs apart only one part can be the same", () => {
  const all = Array.from({ length: 108 }, (_, i) => decided(random(`breakcore/${i + 1}`)).k);
  const beat = (k) => JSON.stringify([k.splice, k.kick, k.feet?.events.map((e) => [e.at, e.dur, e.degree, e.oct])]);
  for (const [i, a] of all.entries()) for (let j = i + 1; j < all.length; j++) {
    const b = all[j];
    if (a.name !== b.name) continue;
    const same = [beat(a) === beat(b), a.route === b.route, a.tune === b.tune && a.bed === b.bed && a.other === b.other && a.guests.join() === b.guests.join()];
    if (j < 36) assert.ok(!same[0] || a.route.split(" |")[0] !== b.route.split(" |")[0], `${a.name} repeats its opening and beat`);
    assert.ok(same.filter(Boolean).length <= (j - i === 36 ? 1 : 2), `${a.name} ${i + 1} and ${j + 1}: beat, route, voices: ${same}`);
  }
});

test("in the first 36, no two breaks have the same strokes and chord rhythm", () => {
  const seen = new Map();
  for (const { seed, knives, rhythm } of SONGS.slice(0, 36)) {
    const strokes = [...knives[0].heard].map(([at, what]) => `${at}:${[...what].sort()}`), key = `${strokes}/${rhythm}`;
    assert.ok(!seen.has(key), `${seed} repeats ${seen.get(key)}`);
    seen.set(key, seed);
  }
});

test("the break comes in within ten seconds", () => {
  for (const { seed, score } of SONGS) assert.ok(score.events.some((e) => e.tape && e.f < 10 * score.rate), seed);
});

test("one rising and falling pad sails over the change of tape", () => {
  for (const { seed, score } of SONGS) {
    const pad = score.events.filter((e) => score.players[e.p] === "sail");
    assert.ok(pad[0].through && pad[0].how.bright.from === 0 && pad.at(-1).how.bright.to === 1, seed);
    assert.ok(pad.every((e, i) => !i || e.f === pad[i - 1].f + pad[i - 1].n), seed);
    assert.ok(!score.at.includes(pad[0].f), seed);
  }
});
