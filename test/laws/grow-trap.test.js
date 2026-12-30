// What has to be true of trap's songs that rewrite themselves.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hits, notes } from "../../music/phrase.js";
import { made, spelled, unlike } from "../../music/grow.js";
import { random } from "../../music/random.js";
import { perform, readKey, write } from "../../music/song.js";
import { JUDGES, RULES, TRAP, carried, crossed, dissolved, filled, gathered, quoting, rubs, together } from "../../music/trap.js";
import trap, { arc, life } from "../../songs/trap.js";

const LIVES = Array.from({ length: 100 }, (_, i) => life(random(`trap/${i + 1}`).fork("life")));
const WHO = ["tune", "low", "hats", "talk", "way"], { scale } = readKey("c minor");
/** What a voice was, one after another. */
const became = ({ ages }, who) => ages.flat().map((x) => x[who]).filter((x, i, all) => x !== all[i - 1]);
const switched = ({ by }) => /something else|does what the/.test(by ?? "");
const homed = ({ by }) => /home again/.test(by ?? "");
/** How it was at the end of the other side: as far as it goes. */
const wild = ({ ages, order }) => ages[order.findLastIndex((x) => x.startsWith("other"))].at(-1);
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;

test("a hook is three notes, said in one bar", () => {
  for (const [i, { hum }] of LIVES.entries()) {
    const bar = hum.take(4);
    assert.equal(new Set(bar.events.map((e) => e.degree)).size, 3, `song ${i + 1}`);
    assert.ok(bar.events.length <= 5 && bar.events.at(-1).at.plus(bar.events.at(-1).dur) <= 3.5, `song ${i + 1}`);
  }
});

test("the same chance is the same life, whoever was told of in between", () => {
  const said = (n) => { const { ages, order } = life(random(`trap/${n}`).fork("life")); return JSON.stringify([order, ages.map((all) => all.map((x) => WHO.map((who) => x[who].term)))]); };
  const five = said(5);
  assert.notEqual(said(6), five);
  assert.equal(said(5), five);
});

test("a scene is the one before it, rewritten: each step can be followed, but for the switch and the way home, and there is one of each", () => {
  for (const [i, song] of LIVES.entries()) {
    for (const who of WHO) {
      const all = became(song, who);
      all.slice(1).forEach((x, k) => {
        assert.ok(x.line.len.is(16), `song ${i + 1}, ${who}: ${spelled(x.term)}`);
        if (!switched(x) && !homed(x)) assert.ok(unlike(x.line, all[k].line) <= 0.45 + 1e-9, `song ${i + 1}, ${who}: ${spelled(x.term)}`);
      });
      assert.equal(all.filter(switched).length, 1, `song ${i + 1}, ${who}`);
      assert.equal(all.filter(homed).length, /hats|talk/.test(who) ? 0 : 1, `song ${i + 1}, ${who}`);
    }
  }
});

test("it goes far, comes home with what it has learnt, and a hundred songs end in a hundred places", () => {
  const ends = LIVES.map((x) => became(x, "tune").at(-1));
  const [out, end] = [LIVES.map((x) => wild(x).tune.far), ends.map((x) => x.far)].map(mean);
  assert.ok(out > 0.55, `${out} from the first on the other side`);
  assert.ok(end > 0.2 && end < 0.6 && end < out - 0.1, `${end} from the first at the end`);
  const learnt = LIVES.filter((x) => became(x, "tune").find(homed).far > 0.2).length;
  assert.ok(learnt >= 90, `${learnt} of a hundred come home with something to tell`);
  for (const [i, x] of LIVES.entries()) {
    const all = became(x, "tune"), said = (line) => line.take(8).events.map((e) => `${e.at}:${e.degree}`).join();
    assert.equal(said(all.find(homed).line), said(all[0].line), `song ${i + 1} is home, and says so`);
  }
  assert.equal(new Set(ends.map((x) => spelled(x.term))).size, LIVES.length);
  const lines = new Set(ends.map((x) => x.line.events.map((e) => `${e.at}:${e.degree}`).join()));
  assert.equal(lines.size, LIVES.length);
});

test("a song grows and does not wear away, and no bar of it is left as it was", () => {
  const bar = (line, b) => line.slice(4 * b, 4 * b + 4).events.map((e) => `${e.at}:${e.degree}`).join(), ends = LIVES.map((x) => became(x, "tune"));
  const bare = ends.map((all) => [0, 1, 2, 3].filter((b) => all.at(-1).line.events.filter((e) => e.at >= 4 * b && e.at < 4 * b + 4).length < 2).length);
  assert.ok(mean(bare) < 0.4, `${mean(bare)} bars of four with nothing left in them`);
  for (const b of [0, 1, 2, 3]) {
    // (Before the switch, which changes them all.)
    const touched = ends.map((all) => all.slice(0, all.findIndex(switched)).some((x) => bar(x.line, b) !== bar(all[0].line, b)) ? 1 : 0);
    assert.ok(mean(touched) > 0.35, `bar ${b + 1} is rewritten in ${mean(touched)} of the songs`);
  }
});

test("notes stand in the order they are heard", () => {
  for (const [i, song] of LIVES.entries()) for (const who of WHO) for (const { line, term } of became(song, who)) line.events.forEach((e, k, all) => assert.ok(!k || e.at >= all[k - 1].at, `song ${i + 1}, ${who}: ${spelled(term)}`));
});

test("nobody leaves his range", () => {
  for (const [i, song] of LIVES.entries()) for (const [who, least, most] of [["tune", -4, 14], ["low", -7, 16]])
    for (const { line, term } of became(song, who)) for (const e of line.events) assert.ok(e.degree >= least && e.degree <= most, `song ${i + 1}, ${who}, ${e.degree}: ${spelled(term)}`);
});

test("rules are born, and at the switch what was done most is over", () => {
  const born = LIVES.map((x) => WHO.flatMap((who) => became(x, who)).filter(({ by }) => /, and |, undone|had learnt/.test(by ?? "")).length);
  assert.ok(mean(born) > 1, `${mean(born)} a song`);
  const used = new Set(LIVES.flatMap((x) => WHO.flatMap((who) => became(x, who).map(({ by }) => by))));
  for (const { name } of RULES) assert.ok(used.has(name), `nobody ever ${name}`);
});

test("the judges throw out what is planted", () => {
  const way = notes`1:4 | 1:4 | 6:4 | 5:4`, hum = notes`5:3/2 6:1/2 3:1 -:1`.loop(16), sour = rubs(way, scale), kind = { much: 0.8, air: 0.3, middle: 5, ticks: 2.2, counts: 0.7, low: { busy: 0.4, slide: 0.15, leaves: 0.6 } };
  const low = notes`^1:5/2! ^1:1/2! ^8:1 | ^1:3/2! ^1:3/2! ^5:1`.loop(16), hats = hits({ hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-x-x-33" }).loop(16), talk = hits({ rim: "------x--------- ---x------x-----" }).loop(16);
  const good = { tune: made(["ends", ["ends", "hum", 24, 5], 4, 1], { env: { hum }, moves: TRAP }), low, hats, talk, way };
  const PLANTED = {
    tune: { "one note for ever": notes`5:1/2`.loop(16), "a crowd": notes`5:1/4 6:1/4 3:1/4 8:1/4`.loop(16), "all over the place": notes`1:1 12:1 -2:1 9:1`.loop(16), "beside its chords": notes`2:3/2 6:1/2 2:1 -:1`.loop(16), "nothing": notes`5:1 -:3 | -:4 | -:4 | -:4`, "worn away": notes`5:3/2 6:1/2 3:1 -:1 | 5:1/2 -:7/2 | 5:3/2 6:1/2 3:1 -:1 | -:4`, "one word hammered": notes`5:3/2 6:1/2 3:1 -:1 | 5:3/2 6:1/2 3:1 -:1 | 5:3/2 6:1/2 3:1 -:1 | 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3` },
    low: { "on the clap": notes`^1:2 ^1:2!`.loop(16), "never on the one": notes`-:1 ^1:1! ^5:2`.loop(16), "a sewing machine": notes`^1:1/4!`.loop(16), "one long note": notes`^1:4! | -:4 | -:4 | -:4` },
    hats: { "a machine gun": hits({ hat: "8" }).loop(16), "asleep": hits({ hat: "x---------------" }).loop(16) },
    talk: { "on every clap": hits({ rim: "--------x-------" }).loop(16), "never still": hits({ rim: "x" }).loop(16) },
    way: { "a chord without its fifth": notes`2:4 | 2:4 | 2:4 | 2:4` },
  };
  for (const [who, bad] of Object.entries(PLANTED)) for (const [what, line] of Object.entries(bad)) {
    const [a, b] = [good[who], line].map((x) => JUDGES[who](x, { ...good, hum, sour, scale, kind }));
    assert.ok(a > b + 0.5, `${who}, ${what}: ${b.toFixed(2)} against ${a.toFixed(2)}`);
  }
});

test("who quotes does it in a hole, and says what was said", () => {
  for (const [i, song] of LIVES.entries()) {
    const [first, ...all] = became(song, "tune").map((x) => x.line);
    for (const line of all) for (const from of [0, 1]) for (const e of quoting(line, [first], { from }).events) {
      assert.ok(!line.events.some((x) => x.at < e.at.plus(e.dur) && e.at < x.at.plus(x.dur)), `song ${i + 1} at ${e.at}`);
      assert.ok(first.events.some((x) => x.degree === e.degree), `song ${i + 1} at ${e.at}`);
    }
  }
});

test("the tune and what it was on the other side are heard together, and it is music", () => {
  const semis = (d) => scale[(((d - 1) % 7) + 7) % 7] + 12 * Math.floor((d - 1) / 7);
  const clash = LIVES.map((song) => {
    const all = became(song, "tune"), now = all.at(-1).line, over = together(now, wild(song).tune.line, scale);
    assert.ok(over.events.length > 1);
    let [bad, both] = [0, 0];
    for (let t = 0; t < 16; t += 0.25) {
      const [a, b] = [now, over].map((x) => x.events.find((e) => e.at <= t && t < e.at.plus(e.dur)));
      if (a && b) { both++; if ([1, 11].includes((((semis(a.degree) - semis(b.degree)) % 12) + 12) % 12)) bad++; }
    }
    return both ? bad / both : 0;
  });
  assert.ok(mean(clash) < 0.01, `${mean(clash)}`);
});

// ---- What is kept back, and given ----
const SONGS = LIVES.map(({ k, kind, bpm }, i) => {
  const n = i + 1, score = perform(write(trap, `trap/${n}`)), great = score.sections.find((x) => x.name === "all of it");
  return { n, kind, score, great, tonic: readKey(score.key).tonic, ...arc(random(`trap/${n}`).fork("arc"), k, bpm) };
});
const by = (score, who) => score.events.filter((e) => e.p === score.players.indexOf(who));
const inside = (x, all) => all.filter((e) => e.f >= x.f && e.f < x.f + x.n);
/** The beat of its section an event is at. */
const beat = (x, e) => ((e.f - x.f) * 4 * x.bars) / x.n;
/** How each line of four bars of the tune ends, if anything is said in its last bar. */
const endings = (score, sections) => sections.flatMap((x) => Array.from({ length: Math.floor(x.bars / 4) }, (_, i) => inside(x, by(score, "hook")).filter((e) => beat(x, e) >= 16 * i + 11.9 && beat(x, e) < 16 * i + 15.9).at(-1)).filter(Boolean));
/** Where one hears what a song keeps back, by what that is, in some of its sections. */
const HEARD = {
  sub: (score, sections) => sections.flatMap((x) => [...inside(x, by(score, "low")).filter((e) => e.midi + Math.min(0, e.bend ?? 0) < 36), ...inside(x, by(score, "drums")).filter((e) => e.hit === "kick" && (e.rate ?? 1) < 1.5), ...inside(x, by(score, "air")).filter((e) => e.hit === "boom")]),
  hats: (score, sections) => sections.flatMap((x) => inside(x, by(score, "drums")).filter((e) => ["hat", "open"].includes(e.hit))),
  clap: (score, sections) => sections.flatMap((x) => inside(x, by(score, "drums")).filter((e) => e.hit === "clap")),
  // (On the other side home is elsewhere.)
  last: (score, sections, tonic) => endings(score, sections.filter((x) => x.name !== "other side")).filter((e) => (e.midi - tonic) % 12 === 0),
};

/** Nothing is wrong, or all that is. */
const none = (faults) => assert.equal(faults.length, 0, `${faults.length}: ${faults.slice(0, 40).join("; ")}`);

test("what a song keeps back is not there before its greatest place, and is there from its first bar on", () => {
  const kept = new Set(), faults = [];
  for (const { n, kind, keeps, score, great, tonic } of SONGS) for (const what of keeps) {
    kept.add(what);
    const before = score.sections.filter((x) => x.f < great.f), given = HEARD[what](score, [great], tonic);
    for (const x of before) { const early = HEARD[what](score, [x], tonic); if (early.length) faults.push(`${kind} ${n}: ${what} ${early.length} times in "${x.name}", first at beat ${beat(x, early[0]).toFixed(1)}`); }
    if (!(given.length && given[0].f < great.f + (what === "last" ? 0.5 : 0.13) * great.n)) { faults.push(`${kind} ${n}: ${what} is not given`); continue; }
    // (Let one of them slip, and the law hears it.)
    const slip = what === "last" ? { ...score, events: score.events.map((e) => (e.p === score.players.indexOf("hook") ? { ...e, midi: tonic + 60 } : e)) } : { ...score, events: [...score.events, { ...given[0], f: before[1].f + 100 }] };
    if (!HEARD[what](slip, before, tonic).length) faults.push(`${kind} ${n}: ${what} slips by`);
  }
  none(faults);
  assert.deepEqual([...kept].sort(), Object.keys(HEARD).sort());
});

test("the greatest place is greater than all before it by what is written, and nothing is its equal for sixteen bars", () => {
  const faults = [];
  for (const { n, kind, score, great } of SONGS) {
    const at = score.sections.indexOf(great), voices = (x) => new Set(inside(x, score.events).map((e) => e.p)).size, notes = (x) => (inside(x, score.events).length * score.rate) / x.n;
    for (const x of score.sections.slice(0, at)) {
      if (voices(x) > voices(great) - 1) faults.push(`${kind} ${n}: ${voices(x)} voices in "${x.name}", ${voices(great)} in the greatest`);
      if (notes(x) > 0.8 * notes(great)) faults.push(`${kind} ${n}: ${notes(x).toFixed(1)} notes a second in "${x.name}", ${notes(great).toFixed(1)} in the greatest`);
    }
    let bars = 0;
    for (const x of score.sections.slice(at + 1)) { if (bars < 16 && voices(x) >= voices(great) - 1 && notes(x) > 0.8 * notes(great)) faults.push(`${kind} ${n}: "${x.name}" is as great ${bars} bars after it`); if (bars < 16 && /both sides|other way about|as it was/.test(x.name)) faults.push(`${kind} ${n}: "${x.name}" ${bars} bars after it`); bars += x.bars; }
  }
  none(faults);
});

test("nothing is told twice alike after the greatest place", () => {
  const faults = [];
  for (const { n, kind, score, great } of SONGS) {
    const names = score.sections.slice(score.sections.indexOf(great)).map((x) => x.name);
    for (const name of new Set(names)) if (names.filter((x) => x === name).length > 1) faults.push(`${kind} ${n}: "${name}"`);
  }
  none(faults);
});

test("the tune has one highest place, in the second half of the greatest scene", () => {
  for (const { n, score, great } of SONGS) {
    const top = (x) => Math.max(0, ...inside(x, by(score, "hook")).map((e) => e.midi)), high = top(great), first = inside(great, by(score, "hook")).find((e) => e.midi === high);
    for (const x of score.sections.filter((x) => x.f < great.f)) assert.ok(top(x) < high, `song ${n}: "${x.name}" is as high`);
    assert.ok(beat(great, first) > 15.9, `song ${n}: at beat ${beat(great, first)}`);
  }
});

test("before it there are two bars in which nobody begins anything but for the last beat", () => {
  for (const { n, score, great } of SONGS) {
    const still = score.sections[score.sections.indexOf(great) - 1];
    assert.deepEqual(inside(still, score.events).filter((e) => beat(still, e) < 6.9).map((e) => score.players[e.p]), [], `song ${n}`);
    assert.ok(still.n / score.rate > 2.8, `song ${n}`);
  }
});

test("the three notes are heard whole in the first twenty seconds, alone or nearly", () => {
  for (const { n, score } of SONGS) {
    const [first] = score.sections, who = new Set(inside(first, score.events).map((e) => score.players[e.p]));
    assert.ok((first.f + first.n) / score.rate < 20, `song ${n}`);
    assert.ok(new Set(inside(first, by(score, "hook")).map((e) => e.midi)).size >= 3, `song ${n}`);
    for (const x of who) assert.ok(["hook", "bed", "tape"].includes(x), `song ${n}: ${x}`);
  }
});

test("all of them never play for more than sixteen bars, and a verse is bare", () => {
  for (const { n, score, great } of SONGS) {
    let bars = 0;
    for (const x of score.sections) {
      const all = ["hook", "low", "bed"].every((who) => inside(x, by(score, who)).length) && ["hat", "clap"].every((hit) => inside(x, by(score, "drums")).some((e) => e.hit === hit)) && inside(x, by(score, "low")).some((e) => e.midi < 36);
      bars = all ? bars + x.bars : 0;
      assert.ok(bars <= 16, `song ${n}: ${bars} bars by "${x.name}"`);
      const many = (y) => inside(y, score.events).filter((e) => score.players[e.p] !== "tape").length / y.bars;
      if (x.name === "verse") assert.ok(many(x) < 0.7 * many(great), `song ${n}: ${many(x)} a bar in a verse, ${many(great)} in the greatest scene`);
    }
  }
});

test("there is one place where the beat is another: the triplets become its sixteenths, or it is twice as long", () => {
  for (const { n, score } of SONGS) {
    const at = score.sections.findIndex((x) => x.name === "other side" || x.name === "half as fast"), x = score.sections[at], drums = by(score, "drums");
    assert.ok(at > 0, `song ${n}`);
    if (x.name === "half as fast") { assert.deepEqual(inside(x, drums).filter((e) => e.hit === "clap").map((e) => Math.round(beat(x, e))), [4, 12, 20, 28], `song ${n}`); continue; }
    if (write(trap, `trap/${n}`).swing > 0.5) continue;
    const hats = drums.filter((e) => e.hit === "hat"), i = hats.findIndex((e) => e.f >= x.f), gaps = hats.slice(i - 6, i + 7).map((e, k, all) => (k ? e.f - all[k - 1].f : 0)).slice(1);
    for (const gap of gaps) assert.ok(Math.abs(gap - gaps[0]) < 4, `song ${n}: ${gaps}`);
  }
});

test("at the end the tune goes from hand to hand, one note at a time, and the 808 has the last", () => {
  for (const { n, score, tonic } of SONGS) {
    const x = score.sections.at(-1), all = inside(x, score.events).filter((e) => ["hook", "other", "far", "low"].includes(score.players[e.p]));
    assert.equal(new Set(all.map((e) => e.p)).size, 4, `song ${n}`);
    assert.equal(score.players[all.at(-1).p], "low", `song ${n}`);
    assert.equal((all.at(-1).midi - tonic) % 12, 0, `song ${n}`);
    all.slice(1).forEach((e, i) => assert.ok(beat(x, e) - beat(x, all[i]) > 0.1, `song ${n}: two at beat ${beat(x, e)}`));
  }
});

test("a leap is filled, a line is taken apart, hats cross the bar and come home, an 808 thinks in twos", () => {
  const said = (x) => x.events.map((e) => `${e.at}=${e.degree ?? e.hit}`).join(" ");
  assert.equal(said(filled(notes`1:1 5:1 4:2`, 3)), "0=1 1/2=2 2/3=3 5/6=4 1=5 2=4");
  assert.equal(said(filled(notes`1:1 -:1 5:2`, 3)), "0=1 2=5");
  assert.equal(said(dissolved(notes`1:1 2:1 3:2`.loop(16), 16)), "0=1 1=2 2=3 4=1 5=2 8=1");
  assert.equal(said(gathered(notes`1:1 2:1 3:2`.loop(16), 16)), "0=1 4=1 5=2 8=1 9=2 10=3 12=1 13=2 14=3");
  const hats = crossed(hits({ hat: "x-x-x-x-" }).loop(16));
  assert.deepEqual(hats.take(12).events.map((e) => Number(e.at)), Array.from({ length: 8 }, (_, i) => [1.5 * i, 1.5 * i + 0.5]).flat());
  assert.deepEqual(hats.skip(12).events.map((e) => Number(e.at)), [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]);
  const low = carried(notes`1:3! 1:1 | 1:2! 5:2 | 1:4! | 1:4!`);
  assert.deepEqual(low.events.map((e) => [Number(e.at), Number(e.dur)]), [[0, 3], [3, 3], [6, 2], [8, 8]]);
});

test("songs last two to three minutes, wait at different places, and no greater scene is told twice alike", () => {
  const when = SONGS.map(({ score, great }) => great.f / score.sounding), long = SONGS.map(({ score }) => score.sounding / score.rate);
  assert.ok(Math.min(...long) > 118 && Math.max(...long) < 190 && mean(long) > 130, `${Math.min(...long)} to ${Math.max(...long)}, ${mean(long)} in the mean`);
  assert.ok(Math.max(...when) - Math.min(...when) > 0.2, `the greatest place is at ${Math.min(...when)} to ${Math.max(...when)} of them`);
  for (const { n, score } of SONGS) {
    const told = score.sections.filter((x) => /all of it|both sides|other way about|as it was/.test(x.name)).map((x) => inside(x, by(score, "hook")).map((e) => `${Math.round(8 * beat(x, e))}:${e.midi}`).join());
    assert.equal(new Set(told).size, told.length, `song ${n}`);
  }
});
