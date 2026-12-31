// A growl that learns to talk: each sentence comes from the one before, the last is far from the first, and the critic hears nonsense.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, join, notes, rest } from "../../music/phrase.js";
import { spelled, unlike } from "../../music/grow.js";
import { SCALES, perform, readKey, write } from "../../music/song.js";
import { random } from "../../music/random.js";
import { SENTENCE, SPEECH, TALK, TREAD, clear, misheard, muddy, nods, notUnder, rootless, stamped, sunk, telling, turnedAbout, upright, walking, word } from "../../music/dubstep.js";
import dubstep, { CHARACTERS, material } from "../../songs/dubstep.js";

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
  assert.deepEqual(rootless(chords`i9 | VI7 | iv7 | II`, SCALES.minor).events.map((e) => e.chord), [[5, 7, 9], [8, 10, 12], [6, 8, 10], [2, 4, 6]]);
  assert.equal(said(sunk(notes("-1:1 5:3"))), "0=6 1=12");
  assert.ok(SPEECH.threes.make({}, four).len.is(16));
  assert.deepEqual(stamped(hits({ kick: "X-----x---------" }), true).events.map((e) => [Number(e.at), Number(e.dur), e.over]), [[0, 1.5, undefined], [1.5, 2, undefined]]);
});

test("chords stand in their mode, a sub walks down, and what would fall under the floor stays on its root", () => {
  const roots = (way, mode, tune = "1:4 5:4 1:4 5:4") => upright(way, notes(tune), SCALES[mode]).events.map((e) => e.chord[0]);
  assert.deepEqual(roots(chords`i | VI | III | VII`, "harmonic"), [1, 6, 1, 5]);
  assert.deepEqual(roots(chords`i | VI | III | VII`, "minor"), [1, 6, 3, 7]);
  assert.deepEqual(upright(chords`i9`, notes("1:4"), SCALES.phrygian).events[0].chord, [1, 3, 5, 7]);
  for (const { way, mode } of LIVES) for (const { chord } of way.events) { const semis = (d) => SCALES[mode][(d - 1) % 7] + 12 * Math.floor((d - 1) / 7); assert.equal(semis(chord[0] + 4) - semis(chord[0]), 7, `${mode} ${chord}`); }
  const where = { key: "a minor", way: chords`i` }, low = walking(where.way, where.key);
  assert.deepEqual(low.events.map((e) => [Number(e.dur), e.degree]), [[3, 1], [1, 0]]);
  assert.deepEqual(notUnder(notes("^1:1 ^7,:1 ^5:1 ^1:1"), 33, where).events.map((e) => [e.degree, e.oct ?? 0]), [[1, 0], [1, 0], [5, 0], [1, 0]]);
  // (Over a sub that has been put up an octave a mouth stays on the root; as high as the sub is high enough.)
  assert.deepEqual(notUnder(notes("^1:1 ^7,:1 ^5:2"), 33, { ...where, above: notes("^1':4") }).events.map((e) => [e.degree, e.oct ?? 0]), [[1, 1], [1, 1], [5, 1]]);
  // (A second held over the root is mud; bitten it is none.)
  const bad = notes("^2:3/2 ^2:1/2 ^5:2");
  assert.equal(muddy(bad, notes("^1:4"), { key: "a phrygian", way: chords`i` }).length, 1);
  assert.deepEqual(clear(bad, notes("^1:4"), 0, { key: "a phrygian", way: chords`i` }).events.map((e) => e.degree), [1, 2, 5]);
  // (What stays on its root because there is no room under it may be mud only then.)
  const major = { key: "a major", way: chords`I` }, falls = notes("^7,:2"), sub = notes("^7:2");
  assert.equal(muddy(notUnder(falls, 33, major), sub, major).length, 1);
  assert.equal(muddy(clear(falls, sub, 33, major), sub, major).length, 0);
});

test("every character is somebody's, and has a groove: the kick on the one, the snare on three, and hats", (t) => {
  for (const [name, c] of Object.entries(CHARACTERS)) {
    const bars = c.beat.bars(), on = (b, hit, at) => b.events.some((e) => e.hit === hit && e.at.is(at));
    assert.ok(bars.length === 2 && bars.every((b) => on(b, "kick", 0) && on(b, "snare", 2) && b.events.some((e) => /hat|open|ride|foot/.test(e.hit))), name);
    t.diagnostic(`${name}: ${LIVES.flatMap((x, i) => (x.c === c ? [i + 1] : [])).join(" ")}`);
    assert.ok(LIVES.some((x) => x.c === c), name);
  }
  assert.deepEqual(LIVES.flatMap(({ c }, i) => (i && c === LIVES[i - 1].c ? [i + 1] : [])), [], "a song with the character of the one before");
  // (These two somebody knows.)
  assert.ok(LIVES[1].c === CHARACTERS.smoke && LIVES[3].c === CHARACTERS["the usual"]);
});

test("no two songs have one tune", () => {
  const same = LIVES.flatMap(({ tune }, i) => LIVES.slice(0, i).flatMap((other, j) => { const apart = unlike(tune, other.tune); return apart < 0.1 ? [`${j + 1} and ${i + 1}: ${apart.toFixed(2)}`] : []; }));
  assert.equal(same.length, 0, `${same.length}: ${same.join("; ")}`);
  assert.equal(unlike(LIVES[0].tune, LIVES[0].tune), 0);
});

test("few songs say one sentence, and who does is told", (t) => {
  // (All that is heard of it: when, how long, how high, out of which mouth and in what way; and `misheard` for those that are nearly one. It is no fault: a held wobble is not cut to be another.)
  const heard = (x) => x.events.map((e) => [e.at, e.dur, e.m, e.degree, e.oct ?? 0, Boolean(e.over), e.tone, e.wob, e.bend, e.means].join()).join(" "), first = LIVES.map(({ talk }) => talk[0].line);
  t.diagnostic(`${new Set(LIVES.map((x) => x.text)).size} words, ${new Set(first.map(heard)).size} sentences of ${MANY.length}`);
  first.forEach((a, i) => first.slice(0, i).forEach((b, j) => { if (misheard(a, b) < 0.1) t.diagnostic(`${LIVES[j].kind} ${j + 1} and ${LIVES[i].kind} ${i + 1}, ${heard(a) === heard(b) ? "the same" : misheard(a, b).toFixed(2)}: ${LIVES[j].text} | ${LIVES[i].text}`); }));
});

// ---- A drop, and enough of it ----
const SONGS = MANY.map((n) => {
  const song = write(dubstep, `dubstep/${n}`), score = perform(song), mouths = score.players.filter((x) => song.players[x].duck === 0.55);
  const scenes = score.sections.map((x) => ({ ...x, events: score.events.filter((e) => e.f >= x.f && e.f < x.f + x.n).map((e) => ({ ...e, who: score.players[e.p], beat: ((e.f - x.f) * 4 * x.bars) / x.n })) }));
  return { n, kind: score.kind, score, scenes, mouths, great: scenes.find((x) => x.name === "all of it") };
});
/** How much of the time notes are held against others a semitone away, or that and an octave, among some players. */
const rubs = (all) => { let [bad, sum] = [0, 0]; all.forEach((a, i) => { sum += a.n; for (let k = i + 1; k < all.length && all[k].f < a.f + a.n; k++) if ([1, 11, 13].includes(Math.abs(a.midi - all[k].midi))) bad += Math.min(a.f + a.n, all[k].f + all[k].n) - all[k].f; }); return sum ? bad / sum : 0; };
/** Nothing is wrong, or all that is. */
const none = (faults) => assert.equal(faults.length, 0, `${faults.length}: ${faults.slice(0, 40).join("; ")}`);
const by = (x, ...who) => x.events.filter((e) => who.includes(e.who));
/** Whether a scene is a whole drop: eight bars with kick, snare and hats, the sub, and two mouths and more. */
const whole = (x, mouths) => x.bars === 8 && [/kick/, /snare/, /hat|open|ride|foot/].every((hit) => by(x, "drums", "hands").some((e) => hit.test(e.hit))) && by(x, "low").length > 0 && new Set(by(x, ...mouths).map((e) => e.who)).size > 1;
/** What is wrong with how much of a song is drop. (A hundred songs of 2ec0c75 had 40 to 56 bars of it, from 0.58 of a song in brostep to 0.65 in deep on the mean.) */
function lacks({ kind, scenes, score, mouths }) {
  const out = [], drops = scenes.filter((x) => whole(x, mouths)), [first] = drops, bars = 8 * drops.length;
  if (bars < 56 || bars / score.bars < (kind === "deep" ? 0.73 : 0.59)) out.push(`${bars} of ${score.bars} bars are whole drop`);
  if (!first) return out;
  if (![8, 12, 16].includes(first.bar)) out.push(`the first is at bar ${first.bar + 1}`);
  if (!["low", "drums"].every((who) => by(first, who).some((e) => e.beat < 0.05)) || !by(first, ...mouths).some((e) => e.beat < 0.05)) out.push("somebody is not there on the first one");
  for (let b = 0; b < 8; b++) { const has = (who, f = () => true) => by(first, ...who).some((e) => e.beat >= 4 * b - 0.05 && e.beat < 4 * b + 3.95 && f(e)); if (!has(["drums"], (e) => e.hit === "kick") || (b < 7 && !has(["hands"], (e) => e.hit === "snare")) || !has([...mouths, "low"])) out.push(`bar ${b + 1} of the first is broken`); }
  if (!drops.slice(1, 3).some((x) => by(x, "tune").length)) out.push("there is no tune over the second or the third");
  for (const x of drops) {
    const own = score.events.filter((e) => !/rise|fall|boom/.test(e.hit ?? "") && e.f < x.f - 10), end = Math.max(...own.map((e) => Math.min(x.f, e.f + (e.hit ? score.perBeat / 4 : e.n)))), gap = (x.f - end) / score.perBeat;
    if (gap > 1.05) out.push(`${gap.toFixed(1)} beats of nothing before "${x.name}"`);
  }
  return out;
}

test("most of a song is whole drop, from bar 9, 13 or 17 on, and before it is no more than a breath", (t) => {
  const faults = SONGS.flatMap((song) => lacks(song).map((x) => `${song.kind} ${song.n}: ${x}`)), bars = SONGS.map(({ scenes, mouths, score }) => [8 * scenes.filter((x) => whole(x, mouths)).length, score.bars]);
  t.diagnostic(`whole drop: ${Math.min(...bars.map(([x]) => x))} to ${Math.max(...bars.map(([x]) => x))} bars, ${Math.min(...bars.map(([x, all]) => x / all)).toFixed(2)} to ${Math.max(...bars.map(([x, all]) => x / all)).toFixed(2)} of a song`);
  none(faults);
  // (Without its sub, or with its first drop a scene later, a song is found out.)
  const [song] = SONGS, first = song.scenes.findIndex((x) => whole(x, song.mouths)), but = (f) => ({ ...song, scenes: song.scenes.map((x, i) => (i === first ? { ...x, events: x.events.filter(f) } : x)) });
  assert.ok(lacks(but((e) => e.who !== "low")).length && lacks(but((e) => e.beat >= 1)).length);
});

test("other colours are other chords, and the tune keeps its notes over them", (t) => {
  const faults = [], songs = SONGS.filter((x) => x.kind === "colour"), told = songs.flatMap((song) => song.scenes.filter((x) => x.name === "in other colours").map((x) => ({ ...song, x })));
  const chords = (x) => Array.from({ length: 8 }, (_, b) => [...new Set(by(x, "bed").filter((e) => e.beat < 4 * b + 3 && e.beat + (e.n * 32) / x.n > 4 * b + 0.5).map((e) => e.midi % 12))].sort().join()), tune = (x) => by(x, "tune").map((e) => e.midi % 12).join();
  t.diagnostic(`${told.length} of ${songs.length} have them`);
  for (const { n, x, great } of told) { const [a, b] = [x, great].map(chords), other = a.filter((c, i) => c !== b[i]).length; if (other < 4) faults.push(`colour ${n}: ${other} of 8 bars have another chord`); if (tune(x) !== tune(great)) faults.push(`colour ${n}: the tune is another`); }
  none(faults);
});

test("the tune is heard whole in the first fifty seconds, and songs last two to three minutes", () => {
  const faults = [], long = SONGS.map(({ score }) => score.sounding / score.rate);
  for (const { n, kind, scenes, score } of SONGS) { const x = scenes.find((x) => by(x, "tune").length && x.bars === 8 && x.name !== "climb"); if ((x.f + x.n) / score.rate > 50) faults.push(`${kind} ${n}: at ${((x.f + x.n) / score.rate).toFixed(0)} s`); }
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
  for (const { n, kind, score, scenes, mouths } of SONGS) for (const x of scenes) for (const e of x.events) {
    const lowest = mouths.includes(e.who) ? 24 + readKey(score.key).tonic : e.who === "low" ? 28 : 16;
    if (e.midi !== undefined && !(e.midi + Math.min(0, e.bend ?? 0) >= lowest && e.midi <= 108)) faults.push(`${kind} ${n}, "${x.name}", ${e.who}: ${e.midi} bent by ${e.bend}, not under ${lowest}`);
  }
  none(faults);
});

test("no mouth stays a beat where the sub makes mud of it, and a sub that walks is low and never over a mouth", () => {
  const faults = [];
  MANY.forEach((n, i) => {
    const song = write(dubstep, `dubstep/${n}`), mouths = Object.keys(song.players).filter((x) => song.players[x].duck === 0.55);
    for (const x of song.form()) if (x.low) for (const who of mouths) if (x[who]) for (const e of muddy(x[who], x.low, { key: song.key, way: x.over })) faults.push(`${LIVES[i].kind} ${n}, "${x.name}", ${who} at beat ${e.at}`);
    if (LIVES[i].c.low === "walks") for (const x of SONGS[i].scenes.filter((x) => x.heat === 1)) for (const e of by(x, "low")) if (e.midi > 39 || by(x, ...mouths).some((m) => Math.min(m.f + m.n, e.f + e.n) - Math.max(m.f, e.f) > 0.1 * SONGS[i].score.perBeat && m.midi < e.midi - 0.5)) faults.push(`${LIVES[i].kind} ${n}, "${x.name}": the sub is at ${e.midi} at beat ${e.beat.toFixed(1)}`);
  });
  none(faults);
});

test("every character has a space of its own, and the desk is played two or three times a song: the walls go away as it climbs, and are gone as it falls", () => {
  const spaces = Object.values(CHARACTERS).map(({ space: { room, wall, dub } }) => [room, wall, dub]);
  for (const k of [0, 1]) assert.equal(new Set(spaces.map((x) => x[k].slice(0, 3).join())).size, spaces.length, "two stand in one place");
  const faults = [];
  for (const { n, kind, score, scenes } of SONGS) {
    const moved = scenes.filter((x) => x.move), falls = moved.filter((x) => x.move.wall), first = scenes.find((x) => x.heat === 1 && x.bars === 8);
    const no = (what) => faults.push(`${kind} ${n}: ${what}`);
    if (Object.keys(score.desk).sort().join() !== "dub,echo,room,wall") no("another desk");
    if (moved.length < 2 || moved.length > 5 || !falls.length || !falls.includes(first)) no(`it is played in ${moved.map((x) => x.name)}`);
    for (const x of falls) {
      const up = scenes[scenes.indexOf(x) - 1];
      if (up.name !== "climb" || !(up.move?.dub.again.at(-1) > 1) || !Object.values(up.move).some((m) => m.dub?.some((dB) => dB > -20))) no(`nothing is thrown before bar ${x.bar + 1}`);
      if (!["room", "wall", "echo", "dub"].every((who) => x.move[who].level[0] === -60)) no(`something rings on in bar ${x.bar + 1}`);
    }
  }
  none(faults);
});
