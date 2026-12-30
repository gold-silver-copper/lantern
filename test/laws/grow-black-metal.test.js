// The life of a black metal tune: each step can be followed, it wears and grows back as another, and the two belong together.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, notes, random, soundsAt, unlike } from "../../music/index.js";
import { FOLLOWED, GROWS, WEARS, aching, concord, drummed, footing, groundMoves, life, lost, missed, moves, pounding, spelt } from "../../music/black-metal.js";
import { hits, inBars } from "../../music/phrase.js";
import { perform, pitch, readKey, write } from "../../music/song.js";
import blackMetal from "../../songs/black-metal.js";

const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;
const LIVES = Array.from({ length: 200 }, (_, i) => life(random(`black-metal/${i + 1}`)));
const of = (it, ...acts) => it.scenes.filter((s) => acts.includes(s.act)).flatMap((s) => s.passes);
const text = (line) => line.events.map((e) => `${e.at}:${e.degree}/${e.dur}`).join(" ");

test("a tune is eight whole bars whatever is done to it, and no note lies over a bar line", () => {
  for (const meter of [3, 4]) {
    const it = moves(meter), rand = random(`moves/${meter}`), way = inBars(meter).chords("i | VI | iv | v | i | III | VII | i");
    let line = inBars(meter).notes(meter === 3 ? "5:2 6:1 | 8:3 | 7:1 6:1 5:1 | 4:3/2 5:1/2 6:1 | 5:2 6:1 | 9:3 | 8:1 7:2 | 2:1 1:2" : "5:3 6:1 | 8:4 | 7:1 6:1 5:2 | 4:3/2 5:1/2 6:2 | 5:3 6:1 | 9:4 | 8:2 7:2 | 2:1 1:3");
    const first = line;
    for (let i = 0; i < 600; i++) {
      const [name, { terms, make }] = rand.pick(Object.entries(it)), k = rand.int(0, 7);
      line = terms === 2 ? make({ way }, line, first, k) : make({ way }, line, k, name === "takes" ? rand.pick(1, 2, 4) : rand.pick(-2, -1, 1, 2));
      assert.ok(line.len.is(8 * meter), name);
      line.events.forEach((e, j, all) => {
        assert.ok(e.dur > 0 && Number.isInteger(e.degree) && Math.floor(e.at / meter) === Math.ceil((e.at + e.dur) / meter) - 1, `${name}: ${text(line)}`);
        if (j) assert.ok(e.at >= all[j - 1].at + all[j - 1].dur, `${name} says two at once: ${text(line)}`);
      });
      assert.equal(text(spelt(line, meter)), text(line), "written down it is the same");
    }
  }
});

test("each step can be followed, and the last is far from the first", () => {
  const steps = [];
  for (const it of LIVES) {
    const all = [{ tune: it.first }, ...of(it, "WEAR"), of(it, "RUIN")[0], ...of(it, "GROW")];
    all.slice(1).forEach((p, i) => { const step = unlike(p.tune, all[i].tune); steps.push(step); assert.ok(step <= FOLLOWED, `${it.kind}: a step of ${step}, by ${p.by}`); });
    // (A slow tune has a note or two to a bar, and both have one where the bar begins: that much they share, however far they are apart.)
    assert.ok(unlike(it.first, it.last) > 0.35, `${it.kind} ends ${unlike(it.first, it.last)} from its beginning`);
  }
  assert.ok(mean(LIVES.map((it) => unlike(it.first, it.last))) > 0.5, `they end ${mean(LIVES.map((it) => unlike(it.first, it.last)))} from their beginnings`);
  assert.ok(mean(steps) > 0.12 && mean(steps) < 0.42, `steps of ${mean(steps)}`);
  assert.ok(steps.filter((s) => s === 0).length < steps.length / 25, "it does not stand still");
});

test("it wears to a ruin, others have what it lost, and it grows back", () => {
  for (const it of LIVES) {
    const full = it.first.events.length, [ruin] = of(it, "RUIN");
    // (Of its own notes, that is: a tune that had one or two to a bar has as many still, but they are others.)
    const stand = full - ruin.lost.events.length;
    assert.ok(stand <= 0.6 * full, `${it.kind}: ${stand} of ${full} notes stand`);
    assert.ok(ruin.tune.events.length < full, `${it.kind}: ${ruin.tune.events.length} notes, and it had ${full}`);
    assert.ok(it.last.events.length > ruin.tune.events.length + 3, `${it.kind}: ${it.last.events.length} after ${ruin.tune.events.length}`);
    assert.ok(ruin.lost.events.length >= 6);
    // (What stands and what is lost are all of it, and nothing is in both.)
    for (const p of of(it, "WEAR")) for (const e of it.first.events) assert.equal(p.tune.events.some((n) => n.at.is(e.at) && n.degree === e.degree), !p.lost.events.includes(e));
  }
});

test("while one guitar finds something new the other finds the old again", () => {
  for (const it of LIVES) {
    const far = of(it, "GROW").map((p) => unlike(p.second, it.first));
    far.slice(1).forEach((x, i) => assert.ok(x <= far[i] + 1e-9, `${it.kind}: ${far}`));
    assert.ok(far.at(-1) < 0.25, `${it.kind}: it comes home ${far.at(-1)} from the first tune`);
  }
});

/** The songs of these lives as they are performed, each with the scenes that are heard. */
const SONGS = LIVES.map((it, i) => ({ it, n: i + 1, s: perform(write(blackMetal, `black-metal/${i + 1}`)), heard: it.scenes.filter((x) => !x.silent) }));
/** Of chords in a key: their roots and thirds, in semitones over home and over the root; those on home; those with a great third; and the dominants. */
const overHome = (k, way) => way.events.map(({ chord: [root, third], turns }) => { const [a, b] = [root, third].map((d) => pitch(k, d, 4, turns) - pitch(k, 1, 4)); return { root: (a + 24) % 12, third: b - a }; });
const homes = (k, way) => overHome(k, way).filter((c) => c.root === 0), great = (all) => all.filter((c) => c.third === 4), dominants = (k, way) => great(overHome(k, way)).filter((c) => c.root === 7);
const none = (bad, what) => assert.ok(!bad.length, `${what}, ${bad.length} times:\n${bad.slice(0, 40).join("\n")}`);

test("where they march and in the one storm somebody has the first tune, always", () => {
  const shares = [], bad = [];
  for (const { it, n, s, heard: scenes } of SONGS) {
    if (!["pagan", "atmospheric"].includes(it.kind)) continue;
    const k = readKey(it.key), who = ["left", "right", "solo", "clean", "bass"].map((w) => s.players.indexOf(w)), events = s.events.filter((e) => who.includes(e.p));
    scenes.forEach(({ word, act, passes }, i) => passes.forEach(({ way }, j) => {
      const x = s.sections[i];
      if (["ring", "cut", "hymn"].includes(word)) return;
      // (Asked as the song asks it of itself, but of what is played: in beats, and by what sounds. A chord may have turned a step of it.)
      const bars = Math.min(8, x.bars - 8 * j), notes = it.first.events.filter((e) => e.at < bars * it.meter);
      const first = x.bar + 8 * j, beat = (f) => { const b = Math.max(0, s.at.findLastIndex((at) => at <= f)); return it.meter * (b - first + (f - s.at[b]) / ((s.at[b + 1] ?? s.at[b] + 1) - s.at[b])); };
      const played = events.filter((o) => o.f + o.n > s.at[first] && o.f < (s.at[first + bars] ?? Infinity)).map((o) => ({ from: beat(o.f), to: beat(o.f + o.n), tone: o.midi % 12 }));
      const heard = 1 - missed(notes.map((e) => ({ from: Number(e.at), to: e.at + e.dur, tone: pitch(k, e.degree, 4, soundsAt(way, e.at)?.turns) % 12 })), played).length / notes.length;
      shares.push(heard);
      if (heard < (act === "RUIN" ? 0.6 : 0.3)) bad.push(`song ${n}, ${it.kind}, ${act} ${word}: ${heard} of it`);
    }));
  }
  none(bad, "too little of it");
  assert.ok(mean(shares) > 0.6, `${mean(shares)} of it on the whole`);
});

test("each kind keeps something back, and nobody has it before the greatest scene", () => {
  const bad = [];
  for (const { it, n, s, heard } of SONGS) {
    const top = heard.findIndex((x) => x.act === "HOME"), { f, n: long } = s.sections[top], of = (...who) => s.events.filter((e) => who.some((w) => s.players.indexOf(w) === e.p));
    const kept = (...who) => { const all = of(...who); if (all.some((e) => e.f < f - 4800)) bad.push(`song ${n}, ${it.kind}: ${who} before it`); if (!all.some((e) => e.f >= f && e.f < f + long)) bad.push(`song ${n}, ${it.kind}: no ${who} in it`); };
    if (Math.max(...s.sections.filter((_, i) => i !== top).map((x) => x.heat)) >= s.sections[top].heat) bad.push(`song ${n}: another is as great`);
    if (it.kind === "raw") { kept("bass"); kept("chords"); }
    if (it.kind === "pagan") { kept("folk"); kept("oath"); }
    // (What is in the storm from its first bar is alone when that stops, and in its own voice for the first time.)
    if (it.kind === "depressive") {
      const alone = heard.findIndex((x) => x.word === "alone"), storm = heard.find((x) => x.word === "storm");
      if (of("solo").some((e) => e.f < s.sections[alone].f - 4800)) bad.push(`song ${n}: it is heard before it is alone`);
      if (text(heard[alone].passes[0].tune) !== text(it.last) || storm.passes.some((p) => text(p.second) !== text(it.last))) bad.push(`song ${n}: another tune was in the storm`);
    }
    if (it.kind === "atmospheric") heard.forEach(({ act, word, passes }, i) => {
      const home = passes.flatMap((p) => homes(readKey(it.key), p.way)), light = great(home).length;
      if (act === "HOME" ? light < home.length || !home.length : light) bad.push(`song ${n}, ${act} ${word}: ${light} of ${home.length} home chords are great`);
    });
  }
  none(bad, "it is not kept back");
});

test("the one storm only ever comes nearer, on one beat, and knows no dominant", () => {
  const bad = [];
  for (const { it, n, s, heard } of SONGS) {
    if (it.kind !== "atmospheric") continue;
    const storm = heard.flatMap((x, i) => (["WEAR", "RUIN", "GROW", "BACK"].includes(x.act) ? [i] : [])), far = storm.flatMap((i) => s.sections[i].sweep.left), k = readKey(it.key);
    if (far.some((x, i) => x < far[i - 1] - 1e-9)) bad.push(`song ${n}: ${far.map((x) => x.toFixed(2))}`);
    if (new Set(heard.filter((x) => x.word === "storm").flatMap((x) => x.passes.map((p) => p.beat))).size > 1) bad.push(`song ${n}: more than one beat`);
    for (const i of storm) for (const { way } of heard[i].passes) if (dominants(k, way).length) bad.push(`song ${n}, ${heard[i].act}: a dominant`);
  }
  none(bad, "it is another storm");
});

test("a dominant and a great third on home are heard where they are planted", () => {
  const k = readKey("d minor"), way = chords`i | V(#7) | iv | I(#3)`, plain = chords`i | v | VI | i`;
  assert.deepEqual([dominants(k, way).length, great(homes(k, way)).length], [1, 1]);
  assert.deepEqual([dominants(k, plain).length, great(homes(k, plain)).length], [0, 0]);
});

test("when they stop, they stop", () => {
  const bad = [];
  for (const { n, s, heard } of SONGS) heard.forEach(({ word }, i) => {
    if (word !== "stop") return;
    const x = s.sections[i], late = s.events.filter((e) => e.f > x.f + 0.3 * s.rate && e.f < x.f + x.n - 0.1 * s.rate && s.players[e.p] !== "whisper");
    if (late.length || x.n < 2.5 * s.rate) bad.push(`song ${n}: ${late.length} play into ${(x.n / s.rate).toFixed(1)} s`);
  });
  none(bad, "somebody goes on");
});

test("they meet on the home chord, and end there", () => {
  for (const it of LIVES) assert.deepEqual([0, 7].map((b) => it.home.events[b].chord[0]), [1, 1]);
});

test("what it became belongs to what it was, as no other song's does", () => {
  const own = LIVES.map((it) => concord(it.last, it.first, it.meter)), others = LIVES.flatMap((it, i) => LIVES.filter((o, j) => j !== i && o.meter === it.meter).slice(0, 8).map((o) => concord(o.last, it.first, it.meter)));
  assert.ok(mean(own) > mean(others) + 0.25, `${mean(own)} against ${mean(others)}`);
  assert.ok(own.filter((x) => x > 0.2).length >= 0.9 * own.length, `${own.filter((x) => x <= 0.2).length} songs end in a quarrel`);
});

test("no two songs end in one place, by rules of their own", () => {
  assert.equal(new Set(LIVES.map((it) => text(it.last))).size, LIVES.length);
  const far = LIVES.flatMap((it, i) => LIVES.slice(i + 1, i + 12).filter((o) => o.meter === it.meter).map((o) => unlike(it.last, o.last)));
  assert.ok(mean(far) > 0.6, `ends are ${mean(far)} apart`);
  assert.ok(new Set(LIVES.flatMap((it) => Object.values(it.learnt).flat().map((r) => r.name))).size > 60);
  const used = new Set(LIVES.flatMap((it) => it.scenes.flatMap((s) => s.passes.flatMap((p) => p.by))));
  for (const { name } of [...WEARS, ...GROWS]) assert.ok(used.has(name), name);
  assert.ok([...used].some((name) => /remembered, and /.test(name)), "what was born at the turn is used");
});

test("the critic throws out what is planted", () => {
  const way = chords`i | i | VI | VII | i | i | VI | VII`, it = { way, meter: 4, wants: 2.3 };
  const tune = notes`5:3 4:1 | 3:2 1:2 | 6:3 5:1 | 4:2 2:2 | 5:3 6:1 | 8:2 10:2 | 8:3 6:1 | 2:1 1:3`, good = aching(tune, it);
  const bad = {
    "one note": tune.map((e) => ({ ...e, degree: 5 })), "wild leaps": tune.map((e, i) => ({ ...e, degree: e.degree + (i % 2 ? 7 : -2) })), "off its ground": tune.up(-1), "too high": tune.up(9),
    crowded: tune.map((e) => ({ ...e, dur: e.dur.over(2) })).and(tune.events.map((e) => ({ ...e, at: e.at.plus(e.dur.over(2)), dur: e.dur.over(2) }))), "hardly there": tune.filter((_, i) => i % 5 === 0),
  };
  for (const [what, line] of Object.entries(bad)) assert.ok(aching(line, it) < good - 1, `${what}: ${aching(line, it)} against ${good}`);
  const roots = (text) => inBars(4).notes(text), on = roots("1:4 | 1:4 | 6:4 | 7:4 | 1:4 | 6:4 | 4:4 | 7:4");
  for (const worse of ["1:4 | 1:4 | 1:4 | 1:4 | 1:4 | 1:4 | 1:4 | 1:4", "2:4 | 3:4 | 2:4 | 5:4 | 7:4 | 5:4 | 2:4 | 2:4"]) assert.ok(footing(roots(worse), tune, 4) < footing(on, tune, 4), worse);
  const storm = hits({ kick: "x-x-x-x-x-x-x-x-", snare: "-x-x-x-x-x-x-x-x", ride: "x---x---x---x---" }).loop(8);
  for (const [what, line] of Object.entries({ "nobody on the snare": storm.without("snare"), "three hands": storm.and(hits({ tom: "xxxxxxxxxxxxxxxx", floor: "xxxxxxxxxxxxxxxx" }).loop(8)), "half of it": storm.filter((_, i) => i % 2) })) assert.ok(pounding(line, 5) < pounding(storm, 5) - 1, what);
  assert.ok(concord(tune.up(-2), tune, 4) > concord(tune.up(-1), tune, 4) + 1);
});

test("nobody leaves his range, no hand lies on a sour chord, and the drummer has two hands", () => {
  for (const it of LIVES) for (const { passes } of it.scenes) for (const p of passes) {
    for (const e of p.tune.events) assert.ok(e.degree >= 0 && e.degree <= 16, `${it.kind}: ${e.degree}`);
    for (const e of p.second.events) assert.ok(e.degree >= -6 && e.degree <= 16, `${it.kind}, the second: ${e.degree}`);
    const all = drummed(p.beat, p.tune, it.meter, 2), at = new Map();
    assert.ok(all.len.is(8 * it.meter));
    for (const e of all.events) if (e.hit !== "kick") at.set(String(e.at), (at.get(String(e.at)) ?? 0) + 1);
    assert.ok(Math.max(...at.values()) <= 2, `${it.kind}: ${Math.max(...at.values())} hands`);
  }
  for (const wrong of [[2], [5], [6], [2, 3, 7]]) for (const [name, { terms, make }] of Object.entries(groundMoves(wrong))) for (let k = 1; k < 7; k++) {
    const x = notes`1:4 | 4:4 | 1:4 | 4:4 | 1:4 | 4:4 | 1:4 | 4:4`;
    for (const n of [-2, -1, 1, 2]) for (const e of (terms === 2 ? make(null, x, x, k) : make(null, x, k, n)).events) assert.ok(!wrong.includes(e.degree) && e.degree >= 1 && e.degree <= 7, `${name}: ${e.degree}`);
  }
});

test("the feet learn the tune", () => {
  let [own, other] = [0, 0];
  LIVES.forEach((it, i) => {
    const p = of(it, "WEAR").at(-1), o = of(LIVES[(i + 1) % LIVES.length], "WEAR").at(-1), feet = p.beat.events.filter((e) => e.hit === "kick").map((e) => Number(e.at));
    const share = (tune) => { const on = tune.events.filter((e) => e.at < 2 * it.meter); return on.filter((e) => feet.includes(Number(e.at))).length / on.length; };
    own += share(p.tune) / LIVES.length; other += share(o.tune) / LIVES.length;
  });
  assert.ok(own > 0.6, `${own} of the tune's notes have a foot under them (${other} of another's)`);
});
