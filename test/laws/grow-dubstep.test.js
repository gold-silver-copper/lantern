// A growl that learns to talk: each sentence comes from the one before, the last is far from the first, and the critic hears nonsense.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, join, notes, rest } from "../../music/phrase.js";
import { spelled, unlike } from "../../music/grow.js";
import { perform, readKey, write } from "../../music/song.js";
import { random } from "../../music/random.js";
import { SENTENCE, SPEECH, TALK, TREAD, argued, behind, misheard, nods, rootless, saying, shared, sunk, telling, torn, tread, turnedAbout, word } from "../../music/dubstep.js";
import dubstep, { material } from "../../songs/dubstep.js";

const MANY = Array.from({ length: 100 }, (_, i) => i + 1), LIVES = MANY.map((n) => material(random(`dubstep/${n}`)));
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
/** Steps of a life within each half; the turn between them is no step, nor is the way home. */
const within = (all, turn) => all.filter((_, k) => k && k !== turn && k < all.length - 1);
/** One line at a time: nobody begins before the last has done. */
const single = (x) => x.events.every((e, i, all) => !i || e.at >= all[i - 1].at.plus(all[i - 1].dur));

test("a word is two beats, begins at once, and is read as it is written", () => {
  for (const n of MANY) for (const says of [{}, { teeth: 0.1, air: 0.25 }, { teeth: 0.8, air: 0.3 }, { threes: 1, flat: true }]) {
    const w = notes(word(random(n), says));
    assert.ok(w.len.is(2) && w.events[0].at.is(0) && w.events[0].degree === 1, word(random(n), says));
  }
  assert.ok(new Set(MANY.map((n) => word(random(n), {}))).size > 80);
});

test("whatever is done to a sentence it is one: as long, and one mouth at a time", () => {
  for (const { talk, low } of LIVES) for (const [k, { line, term }] of talk.entries()) {
    assert.ok(line.len.is(SENTENCE) && low[k].len.is(SENTENCE) && single(line) && single(low[k]), spelled(term));
    for (const e of line.events) assert.ok(e.dur > 0 && Number.isInteger(e.degree) && [0, 1, 2].includes(e.m) && !(e.wob > 12), spelled(term));
  }
});

test("each step can be followed, and the end is far from the beginning", () => {
  for (const { talk, feet, turn } of LIVES) {
    for (const x of within(talk, turn)) assert.ok(x.step <= 0.5 + 1e-9, spelled(x.term));
    for (const x of within(feet, turn)) assert.ok(x.step <= 0.45 + 1e-9, spelled(x.term));
  }
  const far = LIVES.map(({ talk, home }) => misheard(talk[0].line, talk[home - 1].line));
  assert.ok(mean(far) > 0.5, `on the mean ${mean(far)} from home`);
  assert.ok(mean(LIVES.map(({ talk, turn }) => within(talk, turn).filter((x) => !x.by).length)) < 0.6, "it stands still");
});

test("a hundred songs end in a hundred places, by rules that were not there", () => {
  assert.ok(new Set(LIVES.map(({ text, talk }) => `${text} ${spelled(talk.at(-1).term)}`)).size === MANY.length);
  assert.ok(new Set(LIVES.map(({ talk }) => spelled(talk.at(-1).term))).size > 90);
  assert.ok(new Set(LIVES.flatMap(({ born }) => born)).size > 60, `${new Set(LIVES.flatMap(({ born }) => born)).size} rules born`);
  assert.ok(mean(LIVES.map(({ born }) => born.length)) > 1, `${mean(LIVES.map(({ born }) => born.length))} a song`);
  const idle = TALK.map((r) => r.name).filter((name) => !LIVES.some(({ talk }) => talk.some((x) => x.by?.includes(name))));
  assert.ok(idle.length <= 2, `nobody ever ${idle.join(", ")}`);
});

test("the second drop is the first one's program, every question an answer", () => {
  assert.deepEqual(turnedAbout(["ends", "say", ["mouth", ["ask", "say", 5]], 8]), ["ends", "unsaid", ["mouth", ["tell", "unsaid", -5]], 8]);
  for (const { talk, turn } of LIVES) assert.deepEqual(talk[turn].term, turnedAbout(talk[turn - 1].term));
});

test("at the end it is known again: the word it began with, in the sentence it has learnt to make", () => {
  const beats = (w) => w.events.map((e) => Math.round(12 * e.at)).sort((x, y) => x - y).join(), known = ({ line }, word) => mean(line.bars(2).map((w) => Number(beats(w) === beats(word))));
  const share = (k) => mean(LIVES.map((x) => known(x.talk[k(x)], x.talk[0].line.take(2))));
  const [turned, last] = [share((x) => x.turn), share((x) => x.home)];
  assert.ok(last > 0.35 && last > turned + 0.25, `${last} of its words, and ${turned} after the turn`);
  for (const { talk, home } of LIVES) assert.ok(!/"(unsaid|thin)"/.test(JSON.stringify(talk[home].term)), spelled(talk[home].term));
});

test("what the mouth got used to the feet take up", () => {
  const share = LIVES.map(({ talk, feet }) => { const said = new Set(talk.map((x) => x.by)), did = feet.map((x) => x.by).filter(Boolean), could = TREAD.filter((r) => said.has(r.name)).length / TREAD.length; return [did.filter((by) => said.has(by)).length / (did.length || 1), could]; });
  assert.ok(mean(share.map(([did]) => did)) > 1.3 * mean(share.map(([, could]) => could)), `${mean(share.map(([did]) => did))} against ${mean(share.map(([, could]) => could))} by chance`);
});

test("who learns to talk has more to say at the end than at the beginning, and his feet still stand", () => {
  const ways = ({ line }) => new Set(line.events.map((e) => `${e.tone}${e.wob}${e.dur}${Math.sign(e.bend ?? 0)}${e.m}`)).size;
  const [first, last] = [(x) => x[0], (x) => x.at(-1)].map((which) => [ways, ({ line }) => line.events.length].map((f) => mean(LIVES.map(({ talk }) => f(which(talk))))));
  // (No more than a little: it is one word still, and who says it in too many ways has lost it.)
  assert.ok(last[0] > 1.1 * first[0], `${first[0]} ways at first, ${last[0]} at last`);
  assert.ok(last[1] >= 0.9 * first[1], `${first[1]} notes at first, ${last[1]} at last`);
  for (const [i, { feet }] of LIVES.entries()) for (const { line, term } of feet) for (const b of line.bars()) assert.ok(b.events.some((e) => e.hit === "snare"), `song ${i + 1}: ${spelled(term)}`);
});

test("the critics throw out what is planted", () => {
  const babble = (rand) => join(Array.from({ length: 16 }, () => { const n = rand.pick(1, 2, 4); return notes(Array.from({ length: n }, () => `${rand.int(-5, 12)}:1/${n}`).join(" ")).with({ m: rand.int(0, 2) }); }));
  const chatter = notes("1:1/4@bite").loop(16).with({ m: 0 }), mumble = notes("1:4*2").loop(16).with({ m: 0 }), silence = join(notes("1:1").with({ m: 1 }), rest(15));
  for (const [i, { talk, feet }] of LIVES.entries()) {
    const worst = Math.min(...talk.map((x) => telling(x.line)));
    for (const [name, bad] of Object.entries({ chatter, mumble, silence, babble: babble(random(i)) })) assert.ok(telling(bad) < worst, `song ${i + 1}: ${name} ${telling(bad)}, its own worst ${worst}`);
    const lost = Math.min(...feet.map((x) => nods(x.line)));
    for (const bad of [hits({ hat: "x-x-x-x-x-x-x-x-" }).loop(16), hits({ kick: "-x-x--x---x--x--", snare: "-----X-----X----" }).loop(16)]) assert.ok(nods(bad) < lost, `song ${i + 1}: ${lost}`);
  }
});

test("what a scene does with a sentence", () => {
  const said = (x) => x.events.map((e) => `${e.at}=${e.degree}`).join(" "), four = notes("1:1 2:1 3:1 4:1").with({ m: 0 }).loop(16);
  assert.equal(said(behind(four, 1).take(8)), "1=1 2=2 3=3 5=1 6=2 7=3");
  assert.equal(said(torn({ a: four }, 5).a), "0=1 1=2 2=3 8=1 9=2 10=3");
  assert.deepEqual(rootless(chords`i9 | VI7 | iv7 | II`).events.map((e) => e.chord), [[5, 7, 9], [8, 10, 12], [6, 8, 10], [2, 4, 6]]);
  assert.deepEqual([shared(four, four), shared(four, SPEECH.mouth.make({}, four)), shared(four, SPEECH.swap.make({}, notes("1:1 2:1 5:1 4:1").with({ m: 0 }).loop(16)))], [1, 0, 0.75]);
  assert.equal(new Set(argued(four).events.map((e) => e.m)).size, 2);
  assert.equal(said(sunk(notes("-1:1 5:3"))), "0=6 1=12");
  assert.deepEqual(saying(notes("1:1/4 3:3/4 5:3").loop(16)).events.map((e) => e.m), [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]);
  assert.ok(tread(random("tread"), {}).len.is(SENTENCE) && SPEECH.threes.make({}, four).len.is(16));
});

test("no two songs have one tune", () => {
  const same = LIVES.flatMap(({ tune }, i) => LIVES.slice(0, i).flatMap((other, j) => { const apart = unlike(tune, other.tune); return apart < 0.1 ? [`${j + 1} and ${i + 1}: ${apart.toFixed(2)}`] : []; }));
  assert.equal(same.length, 0, `${same.length}: ${same.join("; ")}`);
  assert.equal(unlike(LIVES[0].tune, LIVES[0].tune), 0);
});

test("no two songs say one sentence", (t) => {
  // (All that is heard of it: when, how long, how high, out of which mouth and in what way; and `misheard` for those that are nearly one: in one kind that is a fault, in two they have other mouths and another pace.)
  const heard = (x) => x.events.map((e) => [e.at, e.dur, e.m, e.degree, e.oct ?? 0, Boolean(e.over), e.tone, e.wob, e.bend, e.means].join()).join(" "), first = LIVES.map(({ talk }) => talk[0].line);
  for (const kind of new Set(LIVES.map((x) => x.kind))) { const own = LIVES.filter((x) => x.kind === kind); t.diagnostic(`${kind}: ${own.length} songs, ${new Set(own.map((x) => x.text)).size} words, ${new Set(own.map((x) => heard(x.talk[0].line))).size} sentences`); }
  t.diagnostic(`all: ${new Set(LIVES.map((x) => x.text)).size} words, ${new Set(first.map(heard)).size} sentences of ${MANY.length}`);
  const alike = (a, b) => heard(a) === heard(b) || misheard(a, b) < 0.1;
  const near = first.flatMap((a, i) => first.slice(0, i).flatMap((b, j) => (alike(a, b) ? [{ fault: heard(a) === heard(b) || LIVES[i].kind === LIVES[j].kind, says: `${LIVES[j].kind} ${j + 1} and ${LIVES[i].kind} ${i + 1}, ${misheard(a, b).toFixed(2)}: ${LIVES[j].text} | ${LIVES[i].text}` }] : []))), same = near.filter((x) => x.fault).map((x) => x.says);
  for (const x of near.filter((x) => !x.fault)) t.diagnostic(`near, in two kinds: ${x.says}`);
  assert.equal(same.length, 0, `${same.length}: ${same.join("; ")}`);
  assert.ok(alike(first[0], first[0].loud(0.9)) && !alike(first[0], SPEECH.mouth.make({}, first[0])));
});

// ---- A promise, and how it is kept ----
const SONGS = MANY.map((n) => {
  const song = write(dubstep, `dubstep/${n}`), score = perform(song), form = [...song.form()], mouths = score.players.filter((x) => song.players[x].duck === 0.55);
  const scenes = score.sections.map((x, i) => ({ ...x, key: form[i].key ?? score.key, events: score.events.filter((e) => e.f >= x.f && e.f < x.f + x.n).map((e) => ({ ...e, who: score.players[e.p], beat: ((e.f - x.f) * 4 * x.bars) / x.n })) }));
  const at = scenes.findIndex((x) => x.name === "all of it");
  return { n, kind: score.kind, score, scenes, mouths, at, great: scenes[at], before: scenes.slice(0, at) };
});
/** How much of the time notes are held against others a semitone away, or that and an octave, among some players. */
const rubs = (all) => { let [bad, sum] = [0, 0]; all.forEach((a, i) => { sum += a.n; for (let k = i + 1; k < all.length && all[k].f < a.f + a.n; k++) if ([1, 11, 13].includes(Math.abs(a.midi - all[k].midi))) bad += Math.min(a.f + a.n, all[k].f + all[k].n) - all[k].f; }); return sum ? bad / sum : 0; };
/** Nothing is wrong, or all that is. */
const none = (faults) => assert.equal(faults.length, 0, `${faults.length}: ${faults.slice(0, 40).join("; ")}`);
const by = (x, ...who) => x.events.filter((e) => who.includes(e.who)), named = (all, name) => all.filter((x) => name.test(x.name));
const said = (all) => all.map((e) => `${e.who} ${e.midi} ${Math.round(12 * e.beat)}`);
/** In how many of its beats nobody begins or holds anything. (A stroke is over at once, however long its letter is.) */
const silent = (x) => { const beats = (e) => (e.hit && !/rise|fall/.test(e.hit) ? 0.1 : (e.n * 4 * x.bars) / x.n - 0.1); return Array.from({ length: 4 * x.bars }, (_, b) => b).filter((b) => !x.events.some((e) => e.beat < b + 0.95 && e.beat + beats(e) > b)).length / (4 * x.bars); };

/** What each kind promises, as what is wrong with a song of it. */
const PROMISES = {
  brostep: ({ before, great, mouths }) => {
    const sides = [/one side/, /other side/].map((x) => said(by(named(before, x)[0], ...mouths))), both = said(by(great, ...mouths)), out = [];
    if (sides.some((x) => !x.length || x.length > 0.85 * both.length)) out.push(`sides of ${sides[0].length} and ${sides[1].length} notes, of ${both.length}`);
    if (sides[0].some((x) => sides[1].includes(x)) || [...sides[0], ...sides[1]].sort().join() !== both.sort().join()) out.push("the two sides are not the quarrel");
    return out;
  },
  riddim: ({ before, great, mouths }) => {
    const low = [...mouths, "low"], out = named(before, /late/).flatMap((x, i) => by(x, ...low).filter((e) => e.beat % 4 < [0.49, 0.99, 1.49][i]).map((e) => `${e.who} at beat ${e.beat.toFixed(2)} of "${x.name}"`));
    if (named(before, /late/).length !== 3) out.push("it is not late three times");
    if (!["low", "drums"].every((who) => by(great, who).some((e) => e.beat < 0.05)) || !by(great, ...mouths).some((e) => e.beat < 0.05)) out.push("nobody is there on the one");
    return out;
  },
  deep: ({ scenes, before, great, mouths }) => {
    const out = [], tune = (x) => said(by(x, "low")), snares = (x) => by(x, "drums").filter((e) => e.hit === "snare" && e.beat < 28).length / 7;
    if (tune(scenes.find((x) => x.name === "under the floor")).join() !== tune(great).join()) out.push("the sub does not go on as it began");
    for (const x of named(before, /no bass/)) if (by(x, ...mouths, "low").length) out.push("there is a bass in it");
    for (const x of before) if (snares(x) > 1.01) out.push(`${snares(x)} snares a bar in "${x.name}"`);
    if (snares(great) < 1.9) out.push(`${snares(great)} snares a bar in the greatest`);
    return out;
  },
  tearout: ({ before, great }) => {
    const holes = named(before, /hole|hardly/).map(silent), out = [], small = named(before, /this is it/)[0], many = (x) => (x.events.length / x.n);
    if (holes.some((x, i) => i && x < holes[i - 1] + 0.1) || !(silent(great) < holes[0])) out.push(`holes of ${[...holes, silent(great)].map((x) => x.toFixed(2))}`);
    for (const x of before) if (!["nothing", small.name].includes(x.name) && many(x) <= many(small)) out.push(`"${x.name}" is smaller than the smallest`);
    return out;
  },
  colour: ({ scenes, before, great }) => {
    const out = [], away = named(scenes, /wrong key/);
    if (!away.length || away.some((x) => x.key === great.key) || before.some((x) => !/wrong key/.test(x.name) && x.key !== great.key)) out.push("it is not away, or not home again");
    for (const x of named(before, /without it/)) if (by(x, "tune").length) out.push("there is a tune in it");
    return out;
  },
};

test("each kind breaks its promise in its own way, and keeps it in the greatest place", () => {
  const faults = [];
  for (const song of SONGS) faults.push(...PROMISES[song.kind](song).map((x) => `${song.kind} ${song.n}: ${x}`));
  none(faults);
  assert.deepEqual([...new Set(SONGS.map((x) => x.kind))].sort(), Object.keys(PROMISES).sort());
});

test("and a promise that is kept too soon is heard", () => {
  const faults = [];
  for (const song of SONGS) {
    const { kind, n, before, great } = song, spoilt = { brostep: /one side/, riddim: /late/, deep: /no bass/, tearout: /hole/, colour: /wrong key/ }[kind];
    // (The first scene that breaks it is the greatest already.)
    const i = before.findIndex((x) => spoilt.test(x.name)), now = before.map((x, j) => (j === i ? { ...great, name: x.name } : x));
    if (!PROMISES[kind]({ ...song, before: now, scenes: [...now, ...song.scenes.slice(song.at)] }).length) faults.push(`${kind} ${n}`);
  }
  none(faults);
});

test("before the greatest place nobody makes a sound for a second and more", () => {
  const faults = [];
  for (const { n, kind, score, great } of SONGS) {
    let [end, most] = [0, 0];
    for (const e of [...score.events, { f: great.f, n: 0 }]) if (e.f <= great.f) { if (e.f > great.f - 5 * score.rate) most = Math.max(most, e.f - end); end = Math.max(end, e.f + e.n); }
    if (most < 1.6 * score.rate) faults.push(`${kind} ${n}: ${(most / score.rate).toFixed(2)} s`);
  }
  none(faults);
});

test("the greatest place is greater than all before it by what is written, and is not told again", () => {
  const faults = [], voices = ({ mouths }, x) => new Set(x.events.map((e) => (mouths.includes(e.who) ? "mouth" : e.who))).size, many = (x) => (x.events.length * 48000) / x.n;
  for (const song of SONGS) {
    const { n, kind, scenes, before, great, at } = song, all = voices(song, great);
    for (const x of before) {
      if (voices(song, x) >= all) faults.push(`${kind} ${n}: ${voices(song, x)} voices in "${x.name}", ${all} in the greatest`);
      if (many(x) >= many(great)) faults.push(`${kind} ${n}: ${many(x).toFixed(1)} notes a second in "${x.name}", ${many(great).toFixed(1)} in the greatest`);
    }
    for (const x of scenes.slice(at + 1)) if (voices(song, x) >= all && many(x) >= many(great)) faults.push(`${kind} ${n}: "${x.name}" is as great`);
    const told = scenes.map((x) => said(x.events.filter((e) => e.who !== "air")).join());
    told.forEach((x, i) => { if (x && told.indexOf(x) < i) faults.push(`${kind} ${n}: "${scenes[i].name}" is told twice`); });
    // (Other feet under the same words are the same scene: what the mouths say has to be another.)
    const words = scenes.map((x) => said(by(x, ...song.mouths)));
    words.slice(1).forEach((x, i) => { const same = x.filter((e) => words[i].includes(e)).length / Math.max(x.length, words[i].length, 1); if (same > 0.7 || scenes[i].name === scenes[i + 1].name) faults.push(`${kind} ${n}: "${scenes[i + 1].name}" stands still after "${scenes[i].name}", ${same.toFixed(2)}`); });
  }
  none(faults);
});

test("the tune is heard whole in the first half minute, and songs last two to three minutes", () => {
  const faults = [], long = SONGS.map(({ score }) => score.sounding / score.rate);
  for (const { n, kind, scenes, score } of SONGS) { const x = scenes.find((x) => new Set(by(x, "tune", "low").map((e) => e.midi)).size > 2 && x.bars === 8); if ((x.f + x.n) / score.rate > 30) faults.push(`${kind} ${n}: at ${((x.f + x.n) / score.rate).toFixed(0)} s`); }
  long.forEach((s, i) => { if (s < 110 || s > 190) faults.push(`${SONGS[i].kind} ${i + 1}: ${s.toFixed(0)} s`); });
  none(faults);
});

test("the pad under a deep song is sweet", () => {
  const faults = [];
  for (const { n, kind, scenes } of SONGS.filter((x) => x.kind === "deep")) for (const x of scenes) { const bad = rubs(by(x, "bed")); if (bad > 0) faults.push(`${kind} ${n}, "${x.name}": ${bad.toFixed(2)}`); }
  none(faults);
  assert.ok(rubs([60, 61].map((midi) => ({ f: 0, n: 100, midi }))) > 0);
});

test("nobody leaves his range", () => {
  const faults = [];
  for (const { n, kind, scenes, mouths } of SONGS) for (const x of scenes) for (const e of x.events) {
    const lowest = mouths.includes(e.who) ? 24 + readKey(x.key).tonic : e.who === "low" ? 28 : 16;
    if (e.midi !== undefined && !(e.midi + Math.min(0, e.bend ?? 0) >= lowest && e.midi <= 108)) faults.push(`${kind} ${n}, "${x.name}", ${e.who}: ${e.midi} bent by ${e.bend}, not under ${lowest}`);
  }
  none(faults);
});
