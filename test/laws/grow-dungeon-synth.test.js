// What centuries do to a tune: each telling follows from the one before, the last is far from the first, and the two can be sung together.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hits, inBars, random, spelled, unlike } from "../../music/index.js";
import { air, ground } from "../../music/old.js";
import { HELD, MOVES, REACH, RULES, bearing, centuries, strayed, agrees, housed, kept, leaning, met, passing, placed, planned, road, story, struck, unfolded, wed } from "../../music/dungeon-synth.js";
import { rewritten } from "../../music/grow.js";
import { soundsAt } from "../../music/phrase.js";
import { notebook } from "../../music/rules.js";
import { perform, pitch, readKey, write } from "../../music/song.js";
import { asked } from "../../players/dsp.js";
import { returns } from "./space.js";
import { spans } from "../lab/spans.js";
import { recorder, haze, cello } from "../../players/index.js";
import dungeonSynth, { CHARACTERS, character, composed } from "../../songs/dungeon-synth.js";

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

test("bars of five, six and seven keep to themselves too, and a tune in them comes home", () => {
  const rand = random("odd trees");
  for (const c of CHARACTERS) for (let i = 0; i < 6; i++) {
    const { meter } = c, { rhythms, ...goes } = c.sung, tune = air(rand, { meter, rhythm: rhythms[i % rhythms.length], ...goes });
    assert.ok(tune.len.is(8 * meter), c.name);
    for (const start of [tune, c.beat?.loop(4 * meter), c.low?.loop(4 * meter), c.hand?.loop(4 * meter)].filter(Boolean)) {
      let term = "it";
      for (let k = 0; k < 6; k++) term = rewritten(rand, term, rand.pick(Object.values(RULES)), MOVES[meter]) ?? term;
      const build = (t) => (typeof t === "string" ? start : MOVES[meter][t[0]].make(null, build(t[1]), ...t.slice(2))), line = build(term);
      assert.ok(line.len.is(start.len) && line.events.every((e) => e.at >= 0 && e.dur > 0 && e.at < line.len), `${c.name}: ${spelled(term)}`);
      for (const e of line.events) if (!e.hit) assert.ok(Number(e.at.plus(e.dur)) <= meter * (Math.floor(e.at / meter) + 1) + 1e-9, `${c.name}, ${spelled(term)}: over the bar at ${e.at}`);
    }
    const life = story(random(`${c.name}/${i}`), { plan, lost: ["lost"], tune, meter, key: "d minor", to: "dorian", ages: c.ages, rules: c.rules, low: c.low, hand: c.hand, beat: c.beat, deep: c.deep, high: c.high });
    for (const t of life) { assert.equal(mod(t.tune.events.at(-1).degree - 1, 7), 0, c.name); assert.ok(t.way.len.is(8 * meter), c.name); }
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

const SONGS = Array.from({ length: 108 }, (_, i) => { const n = i + 1, made = write(dungeonSynth, `dungeon-synth/${n}`); return { n, c: character(random(`dungeon-synth/${n}`)), made, sections: [...made.form()], score: perform(made), scenes: composed(random(`dungeon-synth/${n}`, notebook())).scenes }; });

test("a song's character goes by its number: all are reached, and neighbours never share one", () => {
  for (const [i, { c, made }] of SONGS.entries()) {
    assert.equal(c.name, CHARACTERS[i % CHARACTERS.length].name);
    if (i) assert.notEqual(c.name, SONGS[i - 1].c.name);
    assert.deepEqual([made.kind, made.meter, made.players.low], [c.kind, c.meter, c.players.low], c.name);
    assert.ok(made.bpm >= c.bpm[0] && made.bpm <= c.bpm[1], c.name);
  }
  assert.equal(new Set(SONGS.map((s) => s.c.name)).size, CHARACTERS.length);
  assert.equal(new Set(SONGS.map((s) => s.c.kind)).size, 5);
});

test("no two characters share a beat, a floor, a hand, or a way to say a chord under them", () => {
  const text = (line) => line && `${line.len}: ${line.events.map((e) => `${e.at}+${e.dur} ${e.hit ?? e.degree ?? e.chord}`).join(" ")}`;
  for (const what of ["beat", "low", "hand"]) { const all = CHARACTERS.map((c) => text(c[what])).filter(Boolean); assert.equal(new Set(all).size, all.length, what); }
  const under = CHARACTERS.map((c) => { const way = inBars(c.meter).chords`i | iv`; return [text(c.beat), text(c.low), text(c.hand), text(c.bed?.(way))].join(" / "); });
  assert.equal(new Set(under).size, CHARACTERS.length);
});

/** What somebody does who strikes or holds, as one hears its rhythm; and a character's own parts: what is struck and goes round, how it begins and goes on, who plays and how the chords are said. */
const rhythm = (line) => line && `${line.len}: ${line.events.map((e) => `${e.at}+${e.dur} ${e.hit ?? e.degree ?? ""}`).join(" ")}`;
const said = (c) => { const way = inBars(c.meter).chords`i | iv`; return [c.bed, c.wind].map((f) => rhythm(f?.(way)?.map(({ chord, ...e }) => e))).join(" / "); };
const PARTS = { beat: (c) => [c.beat, c.low, c.hand].map(rhythm).join(" / "), way: (c) => JSON.stringify(c.forms), voice: (c) => Object.values(c.players).map((x) => { const { name, given } = asked.get(x.make); return `${name} ${JSON.stringify(given)}`; }).join(", ") };

test("each character has three takes, and they share neither beat, nor form, nor opening, nor band", () => {
  for (let i = 0; i < CHARACTERS.length; i++) {
    const takes = [0, 12, 24].map((more) => SONGS[i + more]);
    for (const [part, is] of Object.entries(PARTS)) assert.equal(new Set(takes.map(({ c }) => is(c))).size, 3, `${takes[0].c.name}: ${part}`);
    assert.equal(new Set(takes.map(({ sections }) => sections[0].name)).size, 3, `${takes[0].c.name}: openings`);
    // Whatever is mixed later has everybody it needs.
    assert.equal(new Set(takes.map(({ c }) => ["beat", "low", "hand", "bed", "wind"].filter((what) => c[what] || (what === "low" && c.players.low)).join())).size, 1, takes[0].c.name);
    assert.equal(new Set(takes.map(({ c }) => Object.keys(c.players).sort().join())).size, 1, takes[0].c.name);
  }
});

test("no two songs of 36 have the same beat and the same chord rhythm, and no two of 108 are one song again", () => {
  const first = SONGS.slice(0, 36).map(({ c }) => `${PARTS.beat(c)} // ${said(c)}`);
  assert.equal(new Set(first).size, 36);
  const all = SONGS.map(({ c }) => Object.values(PARTS).map((is) => is(c)));
  assert.equal(new Set(all.map(String)).size, 108);
  all.forEach((x, i) => { if (all[i + 36]) assert.ok(x.filter((part, k) => part === all[i + 36][k]).length <= 1, `${i + 1} and ${i + 37}`); });
});

test("a hand that yields is under the tune, or an octave over it", () => {
  const wrong = [];
  let hands = 0;
  for (const { n, c, made: { key, players }, scenes } of SONGS) if (c.yields) for (const { tells, scene } of scenes) {
    if (!scene.hand || !scene[tells]) continue;
    hands++;
    const own = readKey(scene.key ?? key), midi = (who, e) => pitch(own, e.degree, players[who].octave + (e.oct ?? 0));
    for (const h of scene.hand.events) for (const e of scene[tells].events) {
      const up = midi("hand", h) - midi(tells, e);
      if (up > 0 && up < 12 && Math.min(h.at.plus(h.dur), e.at.plus(e.dur)) > Math.max(h.at, e.at)) wrong.push(`${n}, ${c.name}, ${scene.name}: ${up} over it at ${h.at}`);
    }
  }
  assert.ok(hands > 50);
  assert.deepEqual(wrong, []);
});

test("a hundred songs end in a hundred places, and none is too long or too short", () => {
  const ends = new Set(), wrong = [];
  for (const { n, c, sections, score } of SONGS) {
    const last = sections.findLast((s) => s.heat === 1), says = [last.first, last.second].map((x) => x.events.map((e) => `${e.at}:${e.degree}`).join(" ")), seconds = score.sounding / 48000;
    if (says[0] === says[1]) wrong.push(`${n}, ${c.name}: the oldest and the newest are the same`);
    ends.add(says.join("|"));
    if (!(seconds > 75 && seconds < 250)) wrong.push(`${n}, ${c.name}: ${seconds.toFixed(0)} s`);
  }
  assert.deepEqual(wrong, []);
  assert.equal(ends.size, SONGS.length);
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

test("a song ends as it was learnt: its key, its chord, and the second half of its tune, note for note", () => {
  // (Who begins may already have the steps that lead into the tune: that is not yet the tune.)
  for (const { n, made, sections } of SONGS) {
    const { meter } = made, last = sections.at(-1), beats = meter * last.bars, learnt = sections.find((s) => s.bars >= 8 && s.first && s.low).first.take(8 * meter), degrees = (line) => line.events.map((e) => `${e.at}:${e.degree}`);
    assert.equal(soundsAt(last.over, mod(beats - 1, last.over.len)).chord[0], 1, `${n}: ${last.name}`);
    assert.equal(last.key, made.key, `${n}: it comes home as it was learnt`);
    assert.deepEqual(degrees(last.first ?? last.second), degrees(learnt.skip(4 * meter)), `${n}: ${last.name}`);
    assert.ok(sections.every((s) => (s.over?.events ?? []).every((c) => !c.turns)), `${n}: a chord turns a note of the tune`);
  }
});

test("chords make room for a tune, and never the tune for a chord", () => {
  const { notes, chords } = inBars(4), players = { first: recorder({ octave: 4 }), second: recorder({ octave: 4 }), bed: haze("warm", { octave: 3 }), low: cello({ octave: 2 }) };
  const scene = { bars: 2, over: chords`i | iv`, tells: "first", first: notes`2:4 | 5:2 6:2`, second: notes`-:1 3:3 | 3:4`, bed: chords`i | iv`, low: notes`1:4 | 4:4` }, sat = housed(scene, { key: "c minor", meter: 4, players });
  const degrees = (line) => line.events.map((e) => e.degree);
  assert.deepEqual(degrees(sat.first), [2, 5, 6]);
  // The second voice held a semitone over the first: there it is silent.
  assert.deepEqual(sat.second.events.map((e) => [Number(e.at), e.degree]), [[4, 3]]);
  const { events, players: who } = perform({ seed: "x/1", bpm: 80, key: "c minor", swing: 0.5, meter: 4, players, form: function* () { yield sat; } });
  for (const a of events) for (const b of events) if (Math.min(a.f + a.n, b.f + b.n) - Math.max(a.f, b.f) > 36000) assert.ok(![1, 13].includes(Math.abs(a.midi - b.midi)), `${who[a.p]} ${a.midi}, ${who[b.p]} ${b.midi}`);
  // All of a chord that can stay does.
  assert.ok(sat.bed.events.filter((e) => e.at < 4).length >= 2 && sat.bed.events.filter((e) => e.at >= 4).length >= 2);
  assert.ok(struck(scene.over, "X---x---", 0.5).events.every((e) => e.dur.is(1 / 2)));
  assert.deepEqual(leaning(scene.over).events.map((e) => e.chord.join()), ["1,3,5", "1,4,5", "4,6,8", "4,7,8"]);
});

test("no character is faster than its genre, as one counts it", () => {
  for (const { name, bpm: [slow, fast], felt = 1 } of CHARACTERS) assert.ok(slow / felt >= 50 && fast / felt <= 96, `${name}: ${slow / felt} to ${fast / felt}`);
});

/** What an old keyboard has in it, an organ or a throat. */
const OLD = new Set(["lead", "pad", "haze", "organ", "harpsichord", "musicbox", "bell", "choir", "monks", "singer"]);
test("somebody is at an old keyboard, at an organ or sings: within ten seconds, and in every full scene", () => {
  const wrong = [];
  for (const { n, c, made, sections, score } of SONGS) {
    const old = (who) => OLD.has(asked.get(made.players[who].make).name);
    if (!score.events.some((e) => e.f < 10 * 48000 && old(score.players[e.p]))) wrong.push(`${n}, ${c.name}: nobody in ten seconds`);
    for (const s of sections) if (s.low && (s.bed || s.hand) && !["first", "second", "bed", "hand", "wind"].some((who) => s[who]?.events.length && old(who))) wrong.push(`${n}, ${c.name}: ${s.name}`);
  }
  assert.deepEqual(wrong, []);
});

test("what a tune holds is of the chord under it, and the tune is as it was", () => {
  const { notes, chords } = inBars(4), way = chords`i | i | iv`, says = (x) => x.events.map((e) => `${e.at}: ${e.chord[0]}`);
  assert.deepEqual(says(bearing(way, notes`1:4 | 7:3 1:1 | 4:4`, "minor", 4)).filter((x, i) => i !== 1), ["0: 1", "8: 4"]);
  assert.ok([3, 5, 7].includes(bearing(way, notes`1:4 | 7:3 1:1 | 4:4`, "minor", 4).events[1].chord[0]));
  // No chord has a second and its neighbour: each gets its own.
  assert.equal(bearing(way, notes`1:4 | 6:2 7:2 | 4:4`, "minor", 4).events.length, 4);
  const wrong = [];
  for (const { n, c, made: { meter }, scenes } of SONGS) for (const { tells, scene } of scenes) {
    if (!scene[tells]) continue;
    // (Where two are told at once the chords are those of the older.)
    const beats = meter * (scene.heat === 1 ? 8 : scene.bars), way = scene.over.loop(beats);
    for (const e of scene[tells].events) if (e.dur >= HELD(meter) && e.at < beats) for (const x of way.events) {
      if (Math.min(e.at.plus(e.dur), x.at.plus(x.dur)) - Math.max(e.at, x.at) >= 1 && x.chord.some((d) => [1, 6].includes(mod(e.degree - d, 7)))) wrong.push(`${n}, ${c.name}, ${scene.name}: ${e.degree} for ${e.dur} at ${e.at} over ${x.chord}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test("who has the tune is on top, or alone in his octave", () => {
  const wrong = [];
  for (const { n, c, made: { key, players }, scenes } of SONGS) for (const { tells, scene } of scenes) {
    if (!scene[tells]) continue;
    // (In a maqam a fifth over a step between two keys is a quarter tone narrow: it is judged as it was written, on the keys.)
    const [tonic, mode] = (scene.key ?? key).split(" "), own = readKey(`${tonic} ${Object.entries(c.maqam ?? {}).find(([, sung]) => sung === mode)?.[0] ?? mode}`), midi = (who, e) => pitch(own, e.degree, players[who].octave + (e.oct ?? 0)), line = scene[tells].events, long = line.reduce((x, e) => x + Number(e.dur), 0);
    let over = 0;
    for (const who of ["first", "second"]) if (who !== tells && scene[who]) for (const o of scene[who].events) for (const e of line) {
      const both = Math.min(e.at.plus(e.dur), o.at.plus(o.dur)) - Math.max(e.at, o.at), up = midi(who, o) - midi(tells, e);
      if (both >= 1 / 2 && up > 0 && up < 7) over += both;
    }
    // (Two tunes at once go their own way: there they may cross, and mostly do not.)
    if (over > (scene.heat === 1 ? 0.25 * long : 0)) wrong.push(`${n}, ${c.name}, ${scene.name}: ${over.toFixed(1)} of ${long} beats`);
  }
  assert.deepEqual(wrong, []);
});

/** By bars, whether tune, chords and floor are heard in each, and the beat of a character that has one. */
const together = ({ c, score: { at, events, players, bars } }) => Array.from({ length: bars }, (_, b) => {
  const there = new Set(events.filter((e) => e.f < at[b + 1] - 2400 && e.f + e.n > at[b] + 2400).map((e) => players[e.p])), some = (...who) => who.some((x) => there.has(x));
  return some("guest", "first", "second") && some("bed", "hand") && some("low") && (!c.beat || some("drum"));
});
/** Where that begins too late, breaks off too soon, or is too seldom. (A scene without the drum counts, if the others are there.) */
function withheld(song) {
  const all = together(song), from = all.findIndex((_, i) => i + 8 <= all.length && all.slice(i, i + 8).every(Boolean)), under = together({ ...song, c: {} }), share = under.filter(Boolean).length / under.length;
  return [(from < 0 || from > 8) && `together ${from < 0 ? "never" : `from bar ${from + 1}`}`, share < 0.6 && `for ${Math.round(100 * share)} of a hundred bars`].filter(Boolean).map((what) => `${song.n}, ${song.c.name}: ${what}`);
}
test("tune, chords and floor are together by bar nine, for eight bars on end, and for most of a song", () => {
  assert.deepEqual(SONGS.flatMap(withheld), []);
  for (const song of SONGS.slice(0, CHARACTERS.length)) {
    const but = (...gone) => ({ ...song, score: { ...song.score, events: song.score.events.filter((e) => !gone.includes(song.score.players[e.p])) } });
    for (const gone of [["low"], ["bed", "hand"], ["first", "second", "guest"], ...(song.c.beat ? [["drum"]] : [])]) assert.ok(withheld(but(...gone)).length, `${song.c.name}: nobody misses ${gone}`);
    assert.ok(withheld({ ...song, score: { ...song.score, events: song.score.events.filter((e) => e.f >= song.score.at[9]) } }).length, `${song.c.name}: nobody till bar ten`);
  }
});

/** Notes held a semitone apart, or an octave and one, for a beat or longer, whoever holds them. */
function clashes({ n, c, score: { at, events, players, sections, meter } }) {
  const held = events.filter((e) => e.midi !== undefined && !e.hit), wrong = [];
  held.forEach((a, i) => {
    for (let j = i + 1; j < held.length && held[j].f < a.f + a.n; j++) {
      const b = held[j];
      if (![1, 13].includes(Math.abs(a.midi - b.midi))) continue;
      const bar = at.findLastIndex((f) => f <= b.f), beat = (at[bar + 1] - at[bar]) / meter, long = (Math.min(a.f + a.n, b.f + b.n) - b.f) / beat;
      if (long > 0.99) wrong.push(`${n}, ${c.name}, ${sections.findLast((x) => x.f <= b.f).name}, bar ${bar + 1} beat ${(1 + (b.f - at[bar]) / beat).toFixed(2)}: ${players[a.p]} ${a.midi}, ${players[b.p]} ${b.midi}, ${long.toFixed(2)} beats`);
    }
  });
  return wrong;
}
test("nobody holds a note a semitone from another's for a beat", () => {
  const wrong = SONGS.flatMap(clashes);
  assert.equal(wrong.length, 0, `${wrong.length}:\n${wrong.join("\n")}`);
  const [song] = SONGS, { score } = song, one = score.events.find((e) => score.players[e.p] === "bed");
  assert.ok(clashes({ ...song, score: { ...score, events: [one, { ...one, midi: one.midi + 1 }] } }).length, "planted");
});

test("everybody is in his reach, one alone is low, and nobody under 41 Hz", () => {
  const wrong = new Set();
  for (const { n, c, score: { events, players } } of SONGS) for (const e of events) {
    if (e.midi === undefined || e.hit) continue;
    const who = players[e.p], [low, high] = who === "guest" ? [48, 86] : { ...REACH, ...c.reach }[who];
    // (A step between two keys was written on one of them.)
    if (Math.round(e.midi) < low || Math.round(e.midi) > high) wrong.add(`${n}, ${c.name}: ${who} at ${e.midi}`);
    if (e.midi < 28 || (who !== "low" && e.midi < 48)) wrong.add(`${n}, ${c.name}: ${who} is down there, at ${e.midi}`);
  }
  assert.deepEqual([...wrong], []);
});

test("who comes from the south sings between the keys, and what is held under him has no fifth that is not one", () => {
  const own = SONGS.filter(({ c }) => c.maqam), wrong = [];
  assert.equal(own.length, 9);
  assert.deepEqual(readKey("d bayati").scale.slice(0, 3), [0, 1.5, 3]);
  for (const { n, made, score, scenes } of own) {
    assert.match(made.key, / bayati$/, `${n}`);
    // Who has the tune comes to the step between the keys, and more than once.
    const steps = scenes.flatMap(({ tells, scene }) => (scene[tells]?.events ?? []).filter((e) => mod(e.degree - 1, 7) === 1)).length;
    if (steps < 4) wrong.push(`${n}: the tune comes to its second step ${steps} times`);
    const held = score.events.filter((e) => ["bed", "low"].includes(score.players[e.p]));
    for (const a of held) for (const b of held) if (a.p === b.p && a.f === b.f && b.midi > a.midi && mod(b.midi - a.midi, 12) > 5 && mod(b.midi - a.midi, 12) < 7 && !Number.isInteger(b.midi - a.midi)) wrong.push(`${n}: ${a.midi} and ${b.midi} held together`);
  }
  for (const { n, c, score } of SONGS) if (!c.maqam && !score.events.every((e) => e.midi === undefined || Number.isInteger(e.midi))) wrong.push(`${n}: between the keys, and from nowhere`);
  assert.deepEqual(wrong, []);
});

test("stone carries farther than the fireside, and the last telling changes distance", (t) => {
  const halls = new Set(), moves = [], near = [], far = [];
  for (const { n, made: { players }, score } of SONGS) {
    const end = score.sections.at(-1), [who] = Object.keys(end.move);
    assert.ok(["first", "second"].includes(who));
    assert.ok(score.sections.filter((s) => s.move).length <= 2);
    if (n > 12) continue;
    const full = score.sections.find((s) => s.heat === 1);
    halls.add(returns(score, { first: { room: 0, echo: -60 } }, "first", full).toFixed(1));
    for (const [name, p] of Object.entries(players)) {
      const kind = asked.get(p.make).name;
      if (["lute", "nylon"].includes(kind)) near.push(returns(score, players, name, full));
      if (["trumpet", "horn"].includes(kind)) far.push(returns(score, players, name, full));
    }
    const at = (fraction) => returns(score, players, who, end, 0.28, fraction);
    const change = at(0.9) - at(0.1);
    assert.ok(Math.abs(change) > 6, `${n}: ${change} dB at the end`);
    moves.push(change);
  }
  const distance = Math.min(...far) - Math.max(...near);
  assert.ok(near.length && far.length && distance > 6, `brass ${far}; strings ${near}`);
  assert.ok(halls.size >= 8 && Math.min(...moves) < 0 && Math.max(...moves) > 0);
  t.diagnostic(`${halls.size} different hall returns to 0.1 dB; brass returns at least ${distance.toFixed(1)} dB above the plucked strings`);
});

test("the pedal approaches home through the last change of scene", () => {
  for (const { n, made, sections } of SONGS.slice(0, 36)) {
    const home = sections.at(-2), before = sections.at(-3);
    assert.ok(home.low.runs && home.low === before.low, `${n}: the pedal starts over`);
    const { spans: gestures } = spans(made, ["low"]);
    assert.ok(gestures.some((g) => g.what === "force" && g.bars >= 12 && g.bars <= 40), `${n}: the swell is lost`);
  }
});
