// What centuries do to a tune: each telling follows from the one before, the last is far from the first, and the two can be sung together.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hits, inBars, random, spelled, unlike } from "../../music/index.js";
import { air, ground } from "../../music/old.js";
import { MOVES, RULES, centuries, strayed, agrees, kept, met, passing, placed, planned, road, story, unfolded, wed } from "../../music/dungeon-synth.js";
import { rewritten } from "../../music/grow.js";
import { soundsAt } from "../../music/phrase.js";
import { perform, write } from "../../music/song.js";
import dungeonSynth from "../../songs/dungeon-synth.js";

const mod = (x, n) => ((x % n) + n) % n;
const MANY = 9, plan = Array.from({ length: MANY }, (_, k) => ({ name: "x", bars: 8, k, steps: k ? 1 : 0 }));
const rules = { first: "twice lifted close mended worn graced settled", then: "upbeat sequence dance hymn landini water late five" };
const lives = (many) => Array.from({ length: many }, (_, i) => {
  const rand = random(`dungeon/${i}`), meter = i % 2 ? 3 : 4, tune = air(rand, { meter });
  const beat = hits({ bass: meter === 3 ? "X-----x-x---" : "X-----x-X---x---", snare: meter === 3 ? "----x---x-x-" : "----x-ooX---x-xo" });
  return { meter, tune, life: story(rand, { plan, tune, meter, key: "d minor", to: "major", ages: ["fifths", "drone", "sixths", "full"], rules, beat, low: inBars(meter).notes(meter === 3 ? "1:2 3:1" : "1:2 3:1 4:1"), hand: inBars(meter).notes("1:1/2 2:1/2 3:1/2 4:1/2 3:1/2 2:1/2" + (meter === 4 ? " 3:1/2 2:1/2" : "")) }) };
});
const all = lives(60), mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

test("whatever the rules make of a tune or a beat is as long, keeps to its bars, and is whole", () => {
  const rand = random("trees");
  for (const { meter, tune, life } of all) for (const [start, name] of [[tune, "tune"], [life[0].beat, "beat"]]) {
    let term = name, line = start;
    for (let k = 0; k < 8; k++) term = rewritten(rand, term, rand.pick(Object.values(RULES)), MOVES[meter]) ?? term;
    const build = (t) => (typeof t === "string" ? start : MOVES[meter][t[0]].make(null, build(t[1]), ...t.slice(2)));
    line = build(term);
    assert.ok(line.len.is(start.len), spelled(term));
    for (const e of line.events) {
      assert.ok(e.at >= 0 && e.dur > 0 && e.at < line.len, spelled(term));
      if (!e.hit) assert.ok(Number.isInteger(e.degree) && Number(e.at.plus(e.dur)) <= meter * (Math.floor(e.at / meter) + 1) + 1e-9, `${spelled(term)}: a note over the bar at ${e.at}`);
    }
  }
});

test("each telling can be followed from the last, and the newest is far from the oldest", () => {
  for (const { life } of all) life.slice(1).forEach((t, i) => assert.ok(unlike(t.tune, life[i].tune) <= 0.45 + 1e-9, `${t.by}: ${spelled(t.term)}`));
  const far = all.map(({ tune, life }) => unlike(life.at(-1).tune, tune));
  assert.ok(mean(far) > 0.45 && far.filter((x) => x > 0.25).length > 54, `${far.map((x) => x.toFixed(2))}`);
  assert.ok(mean(all.map(({ life }) => life.slice(1).filter((t) => !t.by).length)) < 1, "it stands still");
});

test("nobody leaves his range, and all come home", () => {
  for (const { life } of all) for (const { tune, term } of life) {
    const d = tune.events.map((e) => e.degree);
    assert.ok(Math.min(...d) >= -5 && Math.max(...d) <= 13, `${spelled(term)}: ${Math.min(...d)} to ${Math.max(...d)}`);
    assert.equal(mod(d.at(-1) - 1, 7), 0, spelled(term));
  }
});

test("who judges throws out what nobody could remember", () => {
  const rand = random("planted");
  /** What a bad singer, or none, would make of a tune. */
  const BAD = {
    "strays": (x) => x.map((e) => ({ ...e, degree: rand.int(-3, 11) })),
    "leaps": (x) => x.map((e, i, a) => ({ ...e, degree: e.degree + (i < a.length - 1 && i % 2 ? 7 : 0) })),
    "drones": (x) => x.map((e) => ({ ...e, degree: 1 })),
    "is not at home": (x) => x.map((e, i, a) => (i === a.length - 1 ? { ...e, degree: 4 } : e)),
    "is out of reach": (x) => x.up(7),
    "chatters": (x) => x.fast(4).loop(x.len),
  };
  for (const [name, spoil] of Object.entries(BAD)) {
    const beaten = all.filter(({ tune, meter }) => { const good = kept({ tune, meter, mode: "minor" }); return good(tune) > good(spoil(tune)) + 0.5; }).length;
    assert.ok(beaten >= 57, `${name}: thrown out ${beaten} times of 60`);
  }
});

test("the oldest and the newest never rub on a beat, and stand on one chord", () => {
  const stand = [];
  for (const { tune, meter, life } of all) {
    const { old, young, way } = met(tune, life.at(-1).tune, "minor", meter);
    let [leans, beats] = [0, 0];
    for (let at = 0; at < old.len; at++) {
      const [a, b] = [old, young].map((x) => soundsAt(x, at));
      if (a && b) assert.ok(![1, 6].includes(mod(a.degree - b.degree, 7)), `beat ${at}: ${a.degree} and ${b.degree}`);
      if (at % meter === 0 && a) { beats++; if (soundsAt(way, at).chord.some((c) => mod(c - a.degree, 7) === 0)) leans++; }
    }
    assert.ok(young.len.is(old.len));
    stand.push(leans / beats);
    // It is still the newest telling: most of it is as it was.
    assert.ok(unlike(young, life.at(-1).tune) < 0.45);
    assert.ok(agrees(young, old) > 0.55);
  }
  assert.ok(mean(stand) > 0.8 && Math.min(...stand) >= 0.5, `${mean(stand)}, at least ${Math.min(...stand)}`);
});

test("one note of the scale turns at a time, and a figure follows its chords", () => {
  assert.deepEqual(road("minor", "major"), ["minor", "dorian", "mixolydian", "major"]);
  assert.deepEqual(road("harmonic", "phrygian"), ["harmonic", "minor", "phrygian"]);
  const way = ground(all[1].tune, "minor", 3), low = placed(inBars(3).notes`1:2 3:1`, way, { low: true });
  assert.ok(low.len.is(way.len));
  low.events.filter((e) => e.at % 3 === 0).forEach((e, i) => assert.equal(mod(e.degree - way.events[i].chord[0], 7), 0));
});

test("years that go by are eight bars, and end as the last of them does", () => {
  for (const { meter, life } of all.slice(0, 10)) {
    const t = passing(life.slice(2, 6), meter);
    for (const x of [t.tune, t.way, t.beat, t.low, t.hand]) assert.ok(x.len.is(8 * meter));
    assert.deepEqual(t.tune.skip(6 * meter).events.map((e) => e.degree), life[5].tune.skip(6 * meter).events.map((e) => e.degree));
  }
});

test("a form is unfolded into scenes, and goes on by as many tellings as it says", () => {
  const forms = { song: "in years+3 =out.4", in: "a b | b a" };
  assert.equal(unfolded(random(1), forms).length, 4);
  assert.deepEqual(planned(random(1), forms, { meter: 4, bpm: 80 }).map(({ k, bars, steps }) => [k, bars, steps]), [[0, 8, 0], [1, 8, 1], [4, 8, 3], [4, 4, 0]]);
});

test("a hundred songs end in a hundred places, and not all by one way", () => {
  const ends = new Set(), forms = new Set(), kinds = new Set();
  for (let n = 1; n <= 100; n++) {
    const made = write(dungeonSynth, `dungeon-synth/${n}`), score = perform(made), sections = [...made.form({ rand: random("x") })], last = sections.findLast((s) => s.heat === 1);
    const says = Object.values(last).filter((x) => x?.events?.some((e) => ["sings", "shines"].includes(e.means))).map((x) => x.events.map((e) => `${e.at}:${e.degree}`).join(" "));
    assert.ok(says.length >= 2, `${n}: the oldest and the newest are both there`);
    ends.add(says.join("|")); forms.add(score.sections.map((s) => s.name.split(":")[0]).join()); kinds.add(score.kind);
    assert.ok(score.sounding / 48000 > 75 && score.sounding / 48000 < 250, `${n}: ${score.sounding / 48000} s`);
  }
  assert.equal(ends.size, 100); assert.equal(kinds.size, 5);
  assert.ok(forms.size > 60, `${forms.size} forms`);
});

test("a tune gives way to another where it rubs, and only there", () => {
  const { notes } = inBars(4), old = notes`1:2 5:2`;
  // (It went up, and still goes up.)
  assert.deepEqual(wed(notes`2:1 3:1 4:2`, old).events.map((e) => e.degree), [1, 3, 5]);
  assert.deepEqual(wed(notes`3:4`, old).events.map((e) => e.degree), [3]);
});

test("a song makes rules of its own and goes by them, and two songs have not the same", () => {
  const given = new Set(Object.values(RULES).map((r) => r.name)), own = [], books = new Set();
  for (const [i, { tune, meter }] of all.entries()) {
    const learnt = [], life = centuries(random(`own/${i}`), { tune, meter, mode: "minor", rules, many: MANY, turn: 4, learnt }), used = life.map((x) => x.by).filter((by) => by && !given.has(by));
    own.push(used.length); books.add(learnt.map((r) => r.name).sort().join("; "));
  }
  assert.ok(mean(own) >= 2, `${mean(own)} steps a song by rules of its own`);
  assert.ok(own.filter((n) => n === 0).length <= 5, `${own}`);
  assert.ok(books.size > 50, `${books.size} books`);
  // Nobody does what the last two did.
  for (const { life } of all) life.forEach((t, i) => assert.ok(!t.by || (t.by !== life[i - 1]?.by && t.by !== life[i - 2]?.by), `${life.map((x) => x.by)}`));
  const far = strayed(RULES.lifted);
  assert.match(far.name, /elsewhere and further/);
  assert.deepEqual(far.to[3], ["one of", 3, -2]);
  assert.equal(strayed(RULES.trades), null);
});

test("a song ends on the chord its tune ends on", () => {
  for (let n = 1; n <= 60; n++) {
    const made = write(dungeonSynth, `dungeon-synth/${n}`), last = [...made.form({ rand: random("x") })].at(-1), beats = made.meter * last.bars;
    assert.equal(soundsAt(last.over, mod(beats - 1, last.over.len)).chord[0], 1, `${n}: ${last.name}`);
    assert.equal(last.key, made.key, `${n}: it comes home as it was learnt`);
  }
});

/** What a kind cannot do without: of each of these somebody. (Whoever is a guest begins alone.) */
const WHOLE = {
  procession: ["march", "low", "first second", "pipes harp choir"], crypt: ["drone", "bell", "monks song above hand"], hearth: ["drum", "low", "voice pipe reed fiddle", "lute harp"],
  quest: ["drums", "low", "horns high trumpets pipe", "mid harp choir"], vigil: ["kettle", "low", "lead brass box", "pad turn"],
};
/** For how much of a song they are all there at the least: as in the version that was liked (2ec0c75). */
const LEAST = { procession: 0.53, crypt: 0.45, hearth: 0.3, quest: 0.47, vigil: 0.27 };
/** (Who only leads into the next scene, in the last bar, is not there yet.) */
const whole = (kind, section, meter) => WHOLE[kind].every((all) => all.split(" ").some((who) => section[who]?.events.some((e) => e.at < meter * (section.bars - 1))));
test("drums, bass, tune and chords are all there by bar 17, for eight bars that nobody breaks, and for as much of the song as they were", () => {
  const wrong = [];
  for (let n = 1; n <= 100; n++) {
    const { kind, meter, form } = write(dungeonSynth, `dungeon-synth/${n}`), sections = [...form()], bars = (all) => all.reduce((sum, s) => sum + s.bars, 0);
    const at = sections.findIndex((s) => whole(kind, s, meter)), first = sections[at], share = bars(sections.filter((s) => whole(kind, s, meter))) / bars(sections);
    if (!first || bars(sections.slice(0, at)) > 16 || first.bars < 8 || first.gap || share < LEAST[kind]) wrong.push(`${n}, ${kind}: "${first?.name}" from bar ${bars(sections.slice(0, at)) + 1}, ${Math.round(100 * share)} of a hundred bars`);
    for (const who of WHOLE[kind]) assert.ok(!whole(kind, { ...first, ...Object.fromEntries(who.split(" ").map((x) => [x, null])) }, meter), "planted: one is missing");
    // The tune's notes are the key's: no chord turns any.
    assert.ok(sections.every((s) => (s.over?.events ?? []).every((c) => !c.turns)), `${n}`);
  }
  // Planted: a scene whose tune is only the steps into the next.
  const { notes } = inBars(4), line = notes`1:4 | 3:4 | 2:4 | 1:4`, scene = { bars: 4, drone: line, bell: line, monks: line };
  assert.ok(whole("crypt", scene, 4) && !whole("crypt", { ...scene, monks: notes`-:4 | -:4 | -:4 | -:3 5:1/2 6:1/2` }, 4));
  assert.deepEqual(wrong, []);
});
