// What centuries do to a tune: each telling follows from the one before, the last is far from the first, and the two can be sung together.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hits, inBars, random, spelled, unlike } from "../../music/index.js";
import { air, ground } from "../../music/old.js";
import { MOVES, RULES, centuries, strayed, agrees, filled, halted, kept, led, met, passing, placed, planned, road, saysWord, story, unfolded, wed, wordOf } from "../../music/dungeon-synth.js";
import { rewritten } from "../../music/grow.js";
import { TASTES, travelled } from "../../music/harmony.js";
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
  const wrong = [];
  for (let n = 1; n <= 100; n++) {
    const made = write(dungeonSynth, `dungeon-synth/${n}`), last = [...made.form({ rand: random("x") })].at(-1), beats = made.meter * last.bars;
    if (soundsAt(last.over, mod(beats - 1, last.over.len)).chord[0] !== 1) wrong.push(`${n}: ${last.name}`);
  }
  assert.deepEqual(wrong, []);
});

// ---- What it all goes to ----

/** Who says the tune as it was at the greatest place, and from which bar; who is over everybody in its second half; where the tune is lost. */
const CROWN = {
  procession: { who: "first", from: 0, top: "first", lost: /^a page in|^for those who/ }, crypt: { who: "monks", from: 8, top: "breath", lost: /^water|^something below/ }, hearth: { who: "voice", from: 0, top: "pipe", lost: /^embers|^the wind/ },
  quest: { who: "high", from: 0, top: "high", lost: /^the climb|^the storm|^the breach/ }, vigil: { who: "lead", from: 0, top: "lead", lost: /^under other|^under the floor/ },
};
const songs = Array.from({ length: 100 }, (_, i) => {
  const made = write(dungeonSynth, `dungeon-synth/${i + 1}`), sections = [...made.form()], { kind, meter } = made, own = CROWN[kind], crown = sections.findIndex((s) => s.heat === 1);
  const lost = sections.findIndex((s, i) => i > (sections[0].name === "snow" ? 1 : 0) && own.lost.test(s.name)), word = wordOf(sections[crown][own.who].skip(own.from * meter), meter);
  return { n: i + 1, made, sections, kind, meter, own, crown, lost, word };
});
const lines = (section) => Object.entries(section).filter(([who, x]) => who !== "over" && x?.events?.length), sung = ([, x]) => x.events.some((e) => ["sings", "shines"].includes(e.means));
/** The scenes where somebody who has a tune says a word whole. */
const saying = (sections, word, meter) => sections.filter((s) => lines(s).filter(sung).some(([, x]) => x.bars(meter).some((bar) => saysWord(bar, word))));

test("the word of a tune is heard early, is broken off when it is lost, is once whole low down, and is whole again at the greatest place", () => {
  const wrong = [];
  let told = 0;
  for (const { n, sections, meter, crown, lost, word, kind } of songs) {
    assert.ok(saying(sections.slice(0, Math.max(3, lost)), word, meter).length, `${n}, ${kind}: it is not the tune one knows`);
    // (Where a guest has the scene in which it is lost, it is not known where that was.)
    if (lost < 0) continue;
    told++;
    const between = sections.slice(lost, crown), found = saying(between, word, meter);
    if (found.length !== 1) wrong.push(`${n}, ${kind}: ${found.map((s) => s.name).join("; ") || "nowhere"}`);
    // Planted: one who remembers too soon is noticed.
    assert.equal(saying([...between, { tune: word.head }], word, meter).length, found.length + 1);
  }
  assert.deepEqual(wrong, []);
  assert.ok(told > 80, `${told}`);
});

/** What each kind keeps back. */
const both = (a, b) => { let n = 0; for (let at = 0; a && b && at < Math.min(a.len, b.len); at++) if (soundsAt(a, at) && soundsAt(b, at)) n++; return a && b ? n / Math.min(a.len, b.len) : 0; };
const high = (x) => x?.events.some((e) => e.oct >= 1);
/** Whether more than two sing one line, note for note, for the last eight bars of it. */
const same = (s, meter) => { const all = lines(s).filter(sung).map(([, x]) => x.skip(Math.max(0, x.len - 8 * meter)).events.map((e) => `${e.at} ${e.degree}`).join()); return all.some((x) => all.filter((y) => y === x).length > 2); };
const KEPT = {
  procession: (s) => !!s.choir || both(s.first, s.second) > 0.1,
  crypt: (s, meter) => !s.drone || same(s, meter),
  hearth: (s) => !!s.low || !!s.drum?.events.some((e) => e.hit === "claps") || (!!s.drum && s.voice?.events.length > 4),
  quest: (s) => !!s.choir || !!s.bells || high(s.high),
  vigil: (s) => !!s.choir || !!s.bell || high(s.lead) || (!!s.lead && lines(s).length === 1),
};
test("nothing before the greatest place has what its kind keeps back for it", () => {
  const wrong = [];
  for (const { n, sections, kind, meter, crown } of songs) {
    for (const s of sections.slice(0, crown)) if (KEPT[kind](s, meter)) wrong.push(`${n}, ${kind}: "${s.name}" gives it away`);
    // Planted: that place itself does.
    assert.ok(KEPT[kind](sections[crown], meter), `${n}, ${kind}: it never comes`);
  }
  assert.deepEqual(wrong, []);
});

test("there the tune as it was is over everybody", () => {
  let good = 0;
  for (const { made, own, crown } of songs) {
    const score = perform(made), bar = score.sections[crown].bar + 8, now = score.events.filter((e) => e.midi !== undefined && !e.hit && e.f >= score.at[bar] - 2000 && e.f < score.at[bar + 1] - 2000), top = Math.max(...now.map((e) => e.midi));
    if (now.some((e) => e.midi === top && score.players[e.p] === own.top)) good++;
  }
  assert.ok(good >= 95, `${good} of 100`);
});

test("what comes at last is a crowd in the open, one voice under stone, and one hand in the cold", () => {
  const crowd = (s, meter, from = 0) => { const all = lines(s).flatMap(([, x]) => x.loop(s.bars * meter).skip(from).events); return all.length / (s.bars * meter - from); };
  for (const { n, made, sections, kind, meter, crown } of songs) {
    const at = sections[crown];
    if (["procession", "hearth", "quest"].includes(kind)) {
      const before = sections.slice(0, crown).map((s) => crowd(s, meter));
      assert.ok(crowd(at, meter, 8 * meter) > 1.25 * Math.max(...before), `${n}, ${kind}: ${crowd(at, meter, 8 * meter)} after ${before.map((x) => x.toFixed(1))}`);
    }
    if (kind === "crypt") {
      const all = ["monks", "song", "above", "breath"].map((who) => at[who].skip(32).events.map((e) => `${e.at} ${e.dur} ${e.degree}`).join("; "));
      assert.equal(new Set(all).size, 1, `${n}`);
      assert.deepEqual(["pipes", "bell", "drum"].filter((who) => at[who].skip(32).events.length), []);
      assert.equal(at.drone.skip(26).take(34).events.length, 0, `${n}: the pipe goes on`);
      // More than a bar where nobody does anything.
      assert.deepEqual(lines(at).filter(([, x]) => x.skip(27).take(5).events.length).map(([who]) => who), [], `${n}`);
    }
    if (kind === "vigil") assert.deepEqual(lines(at).filter(([, x]) => x.take(7 * meter).events.length).map(([who]) => who).filter((who) => who !== "turn"), ["lead"], `${n}`);
    if (["vigil", "hearth"].includes(kind)) {
      // (Counted in what is written for each: who plucks does not heed a gap.)
      const beats = Math.floor((3.9 * made.bpm) / 60), loud = (s) => lines(s).filter(([, x]) => { const whole = x.loop(s.bars * meter); return whole.skip(whole.len - beats).events.length; }).map(([who]) => who);
      assert.deepEqual(loud(sections[crown - 1]), [], `${n}, ${kind}: not ${beats} beats of silence`);
      assert.ok(loud(sections[crown - 2]).length, "planted: a scene that goes on is heard to");
    }
  }
});

test("a word breaks off before its leap, or where it has none before its last note; and then something of it is missing", () => {
  const { notes } = inBars(4), word = (line) => { const { index, edge } = wordOf(line, 4); return [index, Number(edge)]; };
  assert.deepEqual(word(notes`1:1 5:3/2 4:1/2 5:1 | 1:4`), [1, 1]);
  assert.deepEqual(word(notes`3:3/2 2:1/2 3:2 | 1:4`), [2, 2]);
  for (const { tune, meter } of all) { const { head, index } = wordOf(tune, meter), short = halted(tune, wordOf(tune, meter), meter).take(meter); assert.equal(short.events.length, index); assert.ok(index > 0 && index < head.events.length); }
});

test("the leap nobody dared is stopped before, and at last walked through step by step", () => {
  for (const { tune, meter } of all) {
    const word = wordOf(tune, meter), short = halted(tune, word, meter), walk = filled(tune, word, meter), goes = walk.events.map((e) => e.degree), [a, b] = [word.index - 1, word.index].map((i) => tune.bars(meter)[2].events[i].degree);
    assert.ok(tune.bars(meter).some((bar) => saysWord(bar, word)) && !short.bars(meter).some((bar) => saysWord(bar, word)));
    assert.ok(short.len.is(tune.len) && walk.len.is(tune.len));
    assert.deepEqual([...goes].sort((x, y) => x - y), Math.abs(b - a) < 2 ? [] : Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => Math.min(a, b) + i));
    for (const e of walk.events) assert.ok(e.at >= 3 * meter && e.at.plus(e.dur) <= 4 * meter, "in the bar where the tune hangs open");
  }
});

/** Notes that are held into a chord they are not of, and then go down a step into it. */
function leans(bed, way) {
  return way.events.filter((c, i) => i && bed.events.some((e) => e.degree !== undefined && e.at < c.at && e.at.plus(e.dur) > c.at && !c.chord.some((d) => mod(d - e.degree, 7) === 0)
    && bed.events.some((o) => o.at.is(e.at.plus(e.dur)) && o.degree === e.degree - 1 && c.chord.some((d) => mod(d - o.degree, 7) === 0)))).length;
}
test("chords that are led go their own ways, a voice each, and lean where a line closes; blocks do not", () => {
  const found = [];
  for (const [i, { tune, meter }] of all.entries()) {
    const way = travelled(random(`bed/${i}`), tune, { mode: "minor", meter, taste: TASTES.court, half: "open" }), bed = led(way, meter, { tune });
    assert.ok(bed.len.is(way.len));
    for (let at = 0; at < way.len; at++) assert.equal(bed.events.filter((e) => e.at <= at && e.at.plus(e.dur) > at).length, 3, `${i}: three voices at beat ${at}`);
    found.push(leans(bed, way));
    // Planted: the same chords as blocks.
    assert.equal(leans(way, way), 0);
  }
  assert.ok(mean(found) >= 1 && found.filter((n) => !n).length <= 15, `${found}`);
});
