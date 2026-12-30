// What has to be true of a tune that is thought about: its rules, those who judge it, and what comes of it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, join, notes, rest } from "../../music/phrase.js";
import { rewritten, spelled } from "../../music/grow.js";
import { SCALES, perform, write } from "../../music/song.js";
import { random } from "../../music/random.js";
import { MOVES, STROKES, THOUGHTS, agrees, apart, askew, bears, beside, born, door, drives, ideas, judged, leadsHome, opposite, putsIn, seated, stepped, struck, turnedRound, unlearned, unsaid, whole } from "../../music/living.js";
import living, { begun } from "../../songs/living.js";

const tune = notes`5:3/2 6:1/2 8:2 | 7:1 6:1 5:2 | 4:1 5:1/2 6:1/2 9:2 | 8:3 -:1 | 5:3/2 6:1/2 8:2 | 7:1 6:1 5:2 | 10:3/2 9:1/2 8:2 | 7:1 8:3`, way = chords`i | VI | iv | v`;
const beat = hits({ kick: "X-----x-X-------", snare: "----X-------X--o", hat: "x-x-x-x-x-x-x-x-" }).loop(16);
const low = notes`^1:4 | ^1:3 ^5:1 | ^1:4 | ^1:3/2 ^1:5/2`;
const MANY = Array.from({ length: 60 }, (_, i) => begun(random(`living/${i + 1}`))).map((song) => ({ ...song, told: song.think() }));
/** Songs as they are written and as they are played; and what is wrong with any of them. */
const SONGS = Array.from({ length: 60 }, (_, i) => { const made = write(living, `living/${i + 1}`), sections = [...made.form()]; return { n: i + 1, kind: made.kind, sections, score: perform(made), theme: MANY[i].theme }; });
const none = (faults) => assert.deepEqual(faults.slice(0, 12), [], `${faults.length} faults`);
const at = (song, name) => song.sections.findIndex((x) => x.name.startsWith(name));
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
  for (const [name, line] of Object.entries(bad)) assert.ok(drives(line, beat) < drives(beat, beat) - 0.5, name);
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
    for (const { word, was, now } of told) if (["kept", "turned", "born", "quick"].includes(word)) {
      assert.ok(now.step <= 0.6 && Math.abs(apart(now.line, was.line) - now.step) < 1e-9, `${title}: ${now.name} ${now.step}`);
      // (Two others may want it: what he who sings it cannot bear does not come to pass.)
      assert.ok(!now.step || bears(now.line), `${title}: ${now.name}`);
      for (const [who, { line }] of Object.entries(now.voices)) assert.ok(apart(line, was.voices[who].line) <= 0.55 + 1e-9, `${title}: ${who}`);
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

test("in every song something is asked, something refused, the rules are turned and the tune is two", () => {
  for (const { told, words, title } of MANY) {
    for (const word of ["yes", "turned", "parted", "met", "all", "hush", "home", "crown"]) assert.ok(words.includes(word), `${title}: ${word}`);
    assert.ok(words.some((w) => w === "no" || w === "regret"), title);
    for (const { word, may } of told) {
      if (word === "yes") assert.ok(may.ayes >= 2, `${title}: ${may.by.name}`);
      if (word === "no" || word === "regret") assert.ok(may.ayes < 2, `${title}: ${may.by.name}`);
    }
  }
});

test("nobody leaves his range, and a song is told in its time", () => {
  assert.deepEqual(seated(notes`1:1 30:1 -20:1`, "c minor", { octave: 4 }, [55, 98]).events.map((e) => e.oct), [0, -1, 3]);
  const faults = new Set();
  for (let n = 1; n <= 100; n++) {
    const s = perform(write(living, `living/${n}`)), seconds = s.sounding / s.rate;
    if (!(seconds >= 80 && seconds <= 240)) faults.add(`song ${n} lasts ${seconds}`);
    const at = (who, low, high) => s.events.filter((e) => e.p === s.players.indexOf(who)).forEach((e) => (e.midi >= low && e.midi <= high) || faults.add(`song ${n}: ${who} is asked for ${e.midi}`));
    const hums = s.events.filter((e) => e.p === s.players.indexOf("jury") && e.how.open.points.length === 5);
    if (!hums.length) faults.add(`song ${n}: the jury has nothing to say`);
    at("tune", 36, 100); at("other", 36, 100); at("second", 50, 98);
  }
  assert.deepEqual([...faults], []);
});

test("the seed is sung without its last note, and nobody before home says how it ends or plays the chord that leads there", () => {
  const tells = ({ over, tune, other }) => [...(over?.events.some(leadsHome) ? ["the chord that leads home"] : []), ...[tune ?? other].filter((x) => x?.len.is(32) && unsaid(x).events.length < x.events.length).map(() => "an end")];
  const faults = [];
  for (const song of SONGS) {
    const { n, sections, theme } = song, till = at(song, "one by one"), first = sections[0].tune ?? sections[0].other;
    assert.ok(till > 5, `song ${n}`);
    if (first.events.length >= theme.events.length || first.events.at(-1).at >= theme.events.at(-1).at) faults.push(`${n}: it begins with its end`);
    for (const x of sections.slice(1, till)) for (const what of tells(x)) faults.push(`${n}, "${x.name}": ${what}`);
    for (const name of ["one by one", "home, and what it became"]) {
      const { over, tune, other } = sections[at(song, name)], lead = over.events.find(leadsHome), lands = theme.events.at(-1);
      if (!lead || !lead.at.plus(lead.dur).is(lands.at)) faults.push(`${n}, "${name}": nobody is led home`);
      if (![tune, other].some((x) => x.events.some((e) => e.at.is(lands.at)))) faults.push(`${n}, "${name}": it does not end`);
    }
    assert.ok(tells(sections[till]).length, `song ${n}: a home before its time would not be noticed`);
  }
  none(faults);
});

test("a refusal is left at somebody else's door, in every mode", () => {
  for (const mode of ["minor", "dorian", "phrygian", "mixolydian"]) for (let i = 0; i < 30; i++) {
    const [{ chord, turns }] = door(random(`${mode}/${i}`), tune.take(4), mode).events, of = (d) => SCALES[mode][(d - 1) % 7] + (turns?.[((d - 1) % 7) + 1] ?? 0);
    assert.deepEqual(chord.slice(1).map((d) => (of(d) - of(chord[0]) + 24) % 12), [4, 7, 10], `${mode}: ${chord}`);
    assert.notEqual((of(chord[0]) + 24) % 12, 7, mode);
  }
  const faults = [];
  for (const { n, sections } of SONGS) for (const x of sections) if (/^no: |\? no$/.test(x.name)) { const last = x.over.take(4 * x.bars).events.at(-1); if (last.chord.length !== 4 || leadsHome(last)) faults.push(`${n}, "${x.name}": ${last.chord}`); }
  none(faults);
});

test("who is not for it does not play it, and till the rules are turned they are few", () => {
  let seen = 0;
  const faults = [], who = (x, names) => names.filter((name) => x[name]?.events?.length);
  for (const song of SONGS) {
    const { n, sections } = song, { told } = MANY[n - 1], till = at(song, "the other way round");
    for (const { word, now } of told) if (word === "kept" && !now.round) {
      // (Later on, where they are all there or run, something may be called the same; and a scene may be a visitor's.)
      const [x, more] = sections.slice(0, till).filter((s) => s.name === now.name);
      if (!x || more) continue;
      seen++;
      for (const name of ["low", "second"]) if (!!x[name]?.events.length !== now.won.includes(name)) faults.push(`${n}, "${x.name}": ${name}`);
    }
    for (const x of sections.slice(0, till)) if (who(x, Object.keys(x)).filter((name) => !["over", "air", "beat"].includes(name)).length > 5) faults.push(`${n}, "${x.name}": ${who(x, Object.keys(x))}`);
  }
  none(faults);
  assert.ok(seen > 40, `${seen}`);
});

test("nobody says anything for a while, they come back one by one, and only at home are all of them there", () => {
  const faults = [];
  for (const song of SONGS) {
    const { n, score } = song, { sections, events, perBeat } = score, voices = (x) => new Set(events.filter((e) => e.f >= x.f - 2 && e.f < x.f + x.n - 2).map((e) => e.p)).size;
    const crown = sections[at(song, "home, and")], still = sections[at(song, "nobody")], back = sections[at(song, "one by one")];
    if (events.some((e) => e.f >= still.f && e.f < still.f + still.n - 1.2 * perBeat)) faults.push(`${n}: somebody speaks`);
    if ((still.n - perBeat) / score.rate < 1.5) faults.push(`${n}: ${(still.n - perBeat) / score.rate} s are no silence`);
    for (const x of sections) if (x !== crown && x !== back && voices(x) > voices(crown) - 2) faults.push(`${n}: ${voices(x)} in "${x.name}", ${voices(crown)} at home`);
    const comes = [0, 8, 16, 24].map((beat) => voices({ f: back.f + beat * perBeat, n: 8 * perBeat }));
    if (comes[0] > 2 || comes[3] < comes[1] + 2) faults.push(`${n}: ${comes}`);
  }
  none(faults);
});

test("each kind has a metre of its own once, against everybody's, and is where they are at the end", () => {
  // (What each is to be known by: in which scene, who, and how many beats his own bar has till when.)
  const OWN = { tide: ["the other way", (x) => x.beat.only("frame"), 7 / 2, 28], iron: ["the other way", (x) => x.beat.only("kick"), 7 / 4, 28], night: ["the other way", (x) => x.beat.only("kick"), 3, 24],  razor: ["it ", (x) => x.other, 3, 24] };
  /** Whether a line is the same so many beats later. */
  const round = (line, long, till) => { const all = new Set(line.events.map((e) => String(e.at))), from = line.events.filter((e) => e.at.plus(long) < till); return from.length > 2 && from.every((e) => all.has(String(e.at.plus(long)))); };
  const faults = [], seen = {};
  for (const song of SONGS) {
    if (song.kind === "clock") { const { twin, mallets } = song.sections[at(song, "the other way")], off = (from) => twin.slice(from, from + 1).events.filter((e, i) => e.degree !== mallets.slice(from, from + 1).events[i].degree).length; seen.clock = 1; if (off(30) || off(31) || ![4, 9, 14, 19, 24].some(off)) faults.push(`${song.n}, clock`); continue; }
    const [name, who, long, till] = OWN[song.kind], x = song.sections.find((s) => (name === "it " ? /^it .*; it /.test(s.name) : s.name.startsWith(name)));
    seen[song.kind] = (seen[song.kind] ?? 0) + 1;
    if (!round(who(x), long, till)) faults.push(`${song.n}, ${song.kind}`);
  }
  none(faults);
  assert.equal(Object.keys(seen).length, 5);
  assert.ok(!round(notes`1:1 2:3 | 3:2 4:2`.loop(32), 3, 24));
  assert.deepEqual(askew(notes`1:2 2:1`, 6, notes`5:4`).events.slice(0, 5).map((e) => [Number(e.at), e.degree]), [[0, 1], [2, 2], [3, 1], [5, 2], [6, 5]]);
});

test("a drummer puts in a word where the tune leaves him room, and a seed is made whole", () => {
  const said = putsIn(beat, notes`5:1 6:1 -:2 | 5:1 6:1 7:1 8:1`.loop(32)).take(8).events.map((e) => Number(e.at));
  assert.ok(said.some((t) => t >= 2 && t < 4) && !said.some((t) => t >= 5) && said.includes(4));
  const all = whole(tune, way, "minor"), lead = all.events.find(leadsHome);
  assert.ok(all.len.is(32) && lead.at.plus(lead.dur).is(29) && all.events.at(-1).chord[0] === 1);
  assert.deepEqual(unsaid(tune).events.at(-1).degree, 7);
  assert.equal(unsaid(tune.up(1)).events.length, tune.events.length);
});

test("a second line keeps out of the way of the first and of the chords, and a low one goes with them", () => {
  const over = chords`V7(#7) | i`, moved = beside(notes`8:4 | 4:4`, notes`5:4 | 1:4`, over, "minor").events.map((e) => e.degree);
  // (The first step lies a semitone over what the chord has raised; the fourth beside nobody.)
  assert.deepEqual(moved, [7, 4]);
  assert.deepEqual(stepped(notes`^1:4`, chords`i VI`).take(4).events.map((e) => [Number(e.at), Number(e.dur)]), [[0, 2], [2, 2]]);
  assert.ok(!leadsHome(chords`v(#5#7)`.events[0]) && leadsHome(chords`V7(#7)`.events[0]));
});
