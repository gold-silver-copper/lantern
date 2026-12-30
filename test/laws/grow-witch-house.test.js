// Tapes that are copied from their copies, what is born of the last, and spells that grow.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, join, notes, random, rest, unlike } from "../../music/index.js";
import { made } from "../../music/grow.js";
import { ground, omen } from "../../music/old.js";
import { WEAR, backwards, blows, born, bright, chanted, chorded, copied, follows, haunts, heals, hollow, inGaps, kinship, lost, opened, rubs, scar, silences, spell, stands, stuckness, words } from "../../music/witch-house.js";
import { perform, write } from "../../music/song.js";
import witchHouse from "../../songs/witch-house.js";

const seed = notes`1:1 2:1 1:2 | 2:1 3:1 5:2 | 1:1 2:1 1:2 | 1:3 -:1`, wear = (term) => made(term, { env: { tune: seed }, moves: WEAR });
const LIVES = Array.from({ length: 60 }, (_, i) => {
  const rand = random(`tape/${i}`), all = omen(rand), tune = join(all.take(12), all.skip(28)), under = (x) => ground(x, "phrygian", 4), learnt = [];
  const worn = copied(rand, tune, { learnt }), end = worn.at(-1);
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
    const { struck, low } = blows(tune, [line]);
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

// ---- Whole songs ----

/** Songs as they are written: their sections, `crown` and `hush` the greatest of them and the one before it, `seconds` how long each lasts. */
const SONGS = Array.from({ length: 100 }, (_, i) => {
  const made = write(witchHouse, `witch-house/${i + 1}`), sections = [...made.form()], score = perform(made), at = sections.findIndex((s) => s.heat === 1);
  return { n: i + 1, kind: made.kind, key: made.key, mode: made.key.split(" ")[1], sections, score, at };
});
const crown = (x) => x.sections[x.at], before = (x) => x.sections.slice(0, x.at), named = (x, name) => x.sections.find((s) => s.name === name), plays = (s, who) => (s?.[who]?.events ?? []).length > 0;
const degrees = (line) => line.events.map((e) => e.degree + 7 * (e.oct ?? 0)), falls = (d) => d.slice(1).map((v, i) => v - d[i]).join(), lids = (s) => s.sweep?.feet ?? [1, 1];
const paces = (s) => [s.pace ?? 1].flat(), tonic = (key) => "c c# d eb e f f# g ab a bb b".split(" ").indexOf(key.split(" ")[0]);

/** What each kind keeps back until its greatest scene, and what has to be there then: what is wrong with a song. */
const KEPT = {
  chapel(x) {
    const shines = (s) => (s.over?.events ?? []).some((e) => bright(e, x.mode)), ends = crown(x).over.events.at(-1);
    return [before(x).some((s) => plays(s, "all")) && "many sing too soon", !plays(crown(x), "all") && "nobody sings", x.sections.some((s) => s !== crown(x) && shines(s)) && "a great third too soon", !(bright(ends, x.mode) && ends.chord[0] === 1) && "it does not end in the light", !(crown(x).all.take(32).events.length > 2 * named(x, "four bars of a hymn").hook.events.length) && "there is no more of it than one knew"];
  },
  drag(x) {
    const reels = before(x).filter((s) => s.key), low = reels.map((s) => tonic(s.key)), speed = reels.map((s) => paces(s)[0]);
    const says = x.sections.flatMap((s) => (s.she?.events ?? []).filter((e) => e.tone === "stay"));
    return [
      x.sections.some((s) => s !== crown(x) && plays(s, "she")) && "she is heard twice", !plays(crown(x), "she") && "she is not there", says.length !== 1 && `"stay" is said ${says.length} times`, says[0] !== crown(x).she?.events.at(-1) && "it is not her last word",
      low.some((t, i) => i && t >= low[i - 1]) && "the reel does not sink", speed.some((v, i) => i && v >= speed[i - 1]) && "the reel is no slower", (crown(x).key || crown(x).pace) && "it is not as it was recorded", reels.some((s) => Math.abs(12 * Math.log2(paces(s)[0]) + tonic(x.key) - tonic(s.key)) > 0.05) && "as slow as it is, it would be another height",
    ];
  },
  static(x) {
    const tune = named(x, "a tape").hook, own = crown(x).low.take(16), moves = before(x).filter((s) => s.low).some((s) => s.low.events.some((e) => !e.over || e.degree !== 1));
    return [moves && "the bass sings too soon", crown(x).low.events.some((e) => e.over) && "the bass has only roots", falls(degrees(own)) !== falls(degrees(tune)) && !own.events.every((e, i) => (e.degree - tune.events[i].degree) % 7 === 0) && "the blows have another tune", ["hook", "born", "haze"].some((who) => plays(crown(x), who) && crown(x)[who].events.some((e) => e.at < 16)) && "somebody helps them"];
  },
  rave(x) {
    const slow = named(x, "somebody goes home, humming").chop.take(12), quick = crown(x).hook?.take(6).fast(1 / 2), same = quick && String(slow.events.map((e) => [e.at, e.degree])) === String(quick.events.map((e) => [e.at, e.degree]));
    return [before(x).some((s) => plays(s, "hook")) && "the party has its tune too soon", before(x).some((s) => plays(s, "low")) && "a floor in the street", !same && "it is not his tune", before(x).some((s) => plays(s, "feet") && Math.max(...lids(s)) > 0.6) && "there is no wall", crown(x).sweep && "the doors are shut", crown(x).drums.events.some((e) => e.at < 32) && "he walks too soon", falls(degrees(named(x, "now he has it right").chop.take(12))) !== falls(degrees(slow)) && "he has it wrong"];
  },
  hex(x) {
    const names = (s) => new Set((s.over?.events ?? []).map((e) => `${e.chord} ${JSON.stringify(e.turns)}`));
    return [before(x).some((s) => [...names(s)].some((c) => !c.startsWith("1,5,8 "))) && "a door too soon", names(crown(x)).size !== 3 && `${names(crown(x)).size} doors for three letters`, !plays(crown(x), "called") && "nobody says it", crown(x).hook.events.some((e) => { const [c] = crown(x).over.loop(64).events.filter((o) => o.at <= e.at && e.at < o.at.plus(o.dur)); return c && !c.chord.some((d) => (d - e.degree) % 7 === 0); }) && "a letter beside its own chord"];
  },
};
/** Whether there is a silence before the greatest scene: five seconds, a thing put down, and nobody. */
const silent = (x) => {
  const hush = x.score.sections[x.at - 1], f = hush.f + 0.3 * x.score.rate, own = x.score.events.filter((e) => e.f >= hush.f && e.f < hush.f + hush.n), late = x.score.events.filter((e) => e.f < hush.f && !e.hit && e.f + e.n > f);
  return [!(Math.abs(hush.n / x.score.rate - 5) < 0.1) && `it is silent for ${(hush.n / x.score.rate).toFixed(1)} s`, (own.some((e) => e.f > f) || own.length !== 1) && "somebody plays in it", late.length && "somebody holds on into it"];
};
/** Whether the greatest scene is the only one, and no scene is heard twice. */
const once = (x) => {
  const heard = x.score.sections.map((s) => x.score.events.filter((e) => e.f >= s.f && e.f < s.f + s.n).map((e) => `${e.p} ${Math.round((e.f - s.f) / 2400)} ${e.midi ?? e.hit ?? e.tape?.kit}`).join()), twice = heard.findIndex((h, i) => x.score.sections[i].bars > 2 && heard.indexOf(h) !== i);
  return [x.sections.filter((s) => s.heat === 1).length !== 1 && "there is not one greatest scene", x.sections.some((s) => s !== crown(x) && s.heat > 0.9) && "another is as hot", twice >= 0 && `${x.score.sections[twice].name} is heard twice`];
};
/** Whether every verse of a chapel has a floor in each bar, and somebody besides him and the organ (under a guest they come later); and a word is begun again within a bar of its end. */
const full = (x) => (x.kind === "hex" ? before(x).filter((s) => plays(s, "hook")).map((s) => Math.max(0, ...silences(s.hook)) > 4 && `${s.name}: nobody for ${Math.max(...silences(s.hook))} beats`) : x.kind !== "chapel" ? [] : x.sections.filter((s) => s.drums && s.low && s !== crown(x)).flatMap((s) => { const bare = s.low.loop(4 * s.bars).bars().findIndex((b, i) => !b.events.length && !(s.guest && i < 4)); return [bare >= 0 && `${s.name}: no ground in bar ${bare + 1}`, !plays(s, "hum") && !plays(s, "other") && `${s.name}: he is alone with the organ`]; }));

const faults = (law, songs = SONGS) => songs.flatMap((x) => law(x).filter(Boolean).map((what) => `${x.kind} ${x.n}: ${what}`)), none = (law) => { const all = faults(law); assert.equal(all.length, 0, `${all.length}:\n${all.join("\n")}`); };
const keeps = (x) => KEPT[x.kind](x);

test("each kind keeps something back, and then it is there", () => none(keeps));
test("before it there is a silence", () => none(silent));
test("what is greatest is so once, and nothing is told twice", () => none(once));
test("a chapel has a floor, and somebody in it; and a word goes round", () => none(full));

test("what is planted in a good song is found", () => {
  const good = (kind) => SONGS.find((x) => x.kind === kind && !faults(keeps, [x]).length), change = (x, at, f) => ({ ...x, sections: x.sections.map((s, i) => (i === at ? { ...s, ...f(s) } : s)) }), top = (x, f) => change(x, x.at, f), first = (x, who, f) => change(x, x.sections.findIndex((s) => plays(s, who)), f);
  const [chapel, drag, still, rave, hex] = ["chapel", "drag", "static", "rave", "hex"].map(good), line = notes`1:4`, major = chords`i | I(#3)`;
  for (const [what, law, x] of [
    ["they all sing at once", keeps, first(chapel, "low", () => ({ all: line }))], ["it is bright from the beginning", keeps, first(chapel, "pipes", () => ({ over: major }))], ["it ends as it began", keeps, top(chapel, () => ({ over: chords`i` }))], ["only what they knew", keeps, top(chapel, () => ({ all: line }))],
    ["she sings on the reel", keeps, first(drag, "low", () => ({ she: line }))], ["she says nothing", keeps, top(drag, (s) => ({ she: s.she.map(({ tone, ...e }) => e) }))], ["the reel is as fast as ever", keeps, first(drag, "low", () => ({ pace: 1 }))], ["she is slow too", keeps, top(drag, () => ({ pace: 0.8 }))],
    ["the bass sings on the tape", keeps, first(still, "low", () => ({ low: line }))], ["the blows have only roots", keeps, top(still, (s) => ({ low: s.low.with({ degree: 1, over: true }) }))], ["the tune is there above them", keeps, top(still, () => ({ hook: line }))],
    ["the party has another tune", keeps, top(rave, (s) => ({ hook: s.hook.mirror(3) }))], ["he has a floor", keeps, first(rave, "drums", () => ({ low: line }))], ["there is no wall", keeps, first(rave, "drums", () => ({ sweep: { feet: [1, 1] } }))], ["the doors stay shut", keeps, top(rave, () => ({ sweep: { feet: [0.3, 0.3] } }))],
    ["a door before its time", keeps, first(hex, "hook", () => ({ over: chords`i | VI` }))], ["only home", keeps, top(hex, () => ({ over: chords`i` }))], ["the word is beside its doors", keeps, top(hex, (s) => ({ hook: s.hook.up(1) }))],
    ["two greatest scenes", once, change(drag, 1, () => ({ heat: 1 }))], ["no ground", full, first(chapel, "low", () => ({ low: line.lasting(32) }))], ["nobody holds", full, first(chapel, "low", () => ({ hum: null }))], ["a word, and then nothing", full, first(hex, "hook", () => ({ hook: line.lasting(16) }))], ["he walks from the first", keeps, top(rave, (s) => ({ drums: s.drums.skip(32).loop(48) }))],
    ["somebody plays on", silent, { ...drag, score: { ...drag.score, events: [...drag.score.events, { p: 0, f: drag.score.sections[drag.at - 1].f + 48000, n: 9600, midi: 50 }] } }], ["it is over at once", silent, { ...rave, score: { ...rave.score, sections: rave.score.sections.map((s, i) => (i === rave.at - 1 ? { ...s, n: 48000 } : s)) } }],
    ["a scene twice", once, { ...hex, score: { ...hex.score, sections: hex.score.sections.map((s, i, all) => (i === hex.at + 1 ? all[hex.at] : s)) } }],
  ]) assert.ok(faults(law, [x]).length, `${what} is not found in ${x.kind} ${x.n}`);
});

test("a chord is bright where its third is great, and hollow it is not", () => {
  const way = chords`i | II | III | V(#7) | I(#3) | VII`;
  assert.deepEqual(way.events.map((e) => bright(e, "phrygian")), [false, true, true, true, true, false]);
  assert.ok(hollow(way, "phrygian").events.every((e) => !bright(e, "phrygian")));
});

test("each letter of a spell opens a door of its own, and most of what it says is behind it", () => {
  let on = 0;
  for (let i = 0; i < 60; i++) for (const mode of ["phrygian", "hijaz", "harmonic"]) {
    const one = spell(random(`spell/${i}`)), all = opened(random(`doors/${i}`), one, mode);
    assert.equal(new Set(Object.values(all).map((x) => JSON.stringify(x))).size, 3, `spell ${i}, ${mode}`);
    on += ["b", "c"].filter((x) => all[x].chord.some((d) => (d - one.letters[x].says[0]) % 7 === 0)).length / 360;
  }
  assert.ok(on > 0.7, `${on} of the letters`);
  const word = chanted("abca", { a: { long: 1, says: [1] }, b: { long: 2, says: [2] }, c: { long: 1, says: [3] } }), x = chorded(word, { a: { chord: [1, 3, 5] }, b: { chord: [2, 4, 6] }, c: { chord: [3, 5, 7] } });
  assert.deepEqual(x.events.map((e) => [Number(e.at), Number(e.dur), e.chord[0]]), [[0, 1, 1], [1, 2, 2], [3, 1, 3], [4, 12, 1]]);
});

test("a hundred songs end in a hundred places, and none is too long or too short", () => {
  const said = ({ sections, at }) => Object.entries(sections[at]).filter(([, line]) => line?.events).map(([who, line]) => `${who} ${line.events.map((e) => `${e.at}:${e.hit ?? e.degree ?? e.chord}`)}`).join("|"), wrong = [];
  for (const { n, kind, score } of SONGS) { const seconds = score.sounding / score.rate; if (seconds < 90 || seconds > 240) wrong.push(`${kind} ${n} lasts ${seconds.toFixed(0)} s`); }
  assert.deepEqual(wrong, []);
  assert.equal(new Set(SONGS.map(said)).size, 100);
  assert.ok(new Set(SONGS.map((x) => x.sections.map((s) => s.name).join())).size > 85);
});
