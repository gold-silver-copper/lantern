// A baroque idea and its life: what may happen to it, what is thrown out, and what goes with what.
import { test } from "node:test";
import assert from "node:assert/strict";
import { notes, random } from "../../music/index.js";
import { DIMINUTIONS, FIGURES, TRANSFORMATIONS, TURNED, aged, apart, lineage, sayable } from "../../music/baroque.js";
import { around, ends, friction, lined, meeting, mended, parallels, phrased, sounding, spelt, subject } from "../../music/counterpoint.js";
import { made, spelled } from "../../music/grow.js";
import { perform, write } from "../../music/song.js";
import baroque from "../../songs/baroque.js";

const idea = notes`1:1 5:1 3:3/2 2:1/2 | 4:1/2 3:1/2 2:1/2 4:1/2 3:2`;
const lives = Array.from({ length: 100 }, (_, n) => { const rand = random(`life/${n}`), threes = n % 5 === 0; return lineage(rand, subject(rand, { threes }), { threes }); });

test("a diminution keeps the notes there were, and puts more between them", () => {
  for (const figure of Object.keys(FIGURES).filter((f) => f !== "snaps")) for (const least of [2, 1, 1 / 2]) {
    const line = made(["divide", "idea", figure, least], { env: { idea }, moves: TURNED });
    assert.ok(line.events.length >= idea.events.length && line.len.is(idea.len));
    for (const e of idea.events) assert.ok(line.events.some((x) => x.at.is(e.at) && x.degree === e.degree), figure);
    assert.ok(line.events.every((x) => x.dur >= 1 / 4));
  }
  assert.deepEqual(lined(phrased(spelt("5:1/3 6#:2/3 1:1"), 2)), spelt("5:1/3 6#:2/3 1:1"));
});

test("an idea can be followed through its life, and ends far from where it began", () => {
  let still = 0;
  for (const life of lives) {
    life.slice(1).forEach((x, i) => { if (!x.by) still++; assert.ok(apart(phrased(x.line, 8), phrased(life[i].line, 8)) <= 0.5 + 1e-9, spelled(x.term)); });
    for (const { line } of life) assert.ok(ends(line) <= 8 + 1e-6);
  }
  const mean = (f) => lives.reduce((s, l) => s + f(l), 0) / lives.length;
  assert.ok(mean((l) => l.at(-1).far) > 0.4, `${mean((l) => l.at(-1).far)} from the first`);
  assert.ok(still < 60, `it stands still ${still} times of 700`);
  assert.ok(new Set(lives.map((l) => l.at(-1).line.map((n) => `${n.degree}:${n.long}`).join(" "))).size > 97);
  const named = new Set([...DIMINUTIONS, ...TRANSFORMATIONS].map((r) => r.name)), born = new Set(lives.flatMap((l) => l.map((x) => x.by)).filter((name) => name && !named.has(name)));
  assert.ok(born.size > 30, `${born.size} rules were born`);
  assert.equal(aged(lives[0], 0), lives[0][0].line);
  // No rule is what all of them do; and nothing limps.
  const used = new Map(), all = lives.flatMap((l) => l.map((x) => x.by)).filter(Boolean);
  for (const name of all) { const own = name.replace(", its own way", ""); used.set(own, (used.get(own) ?? 0) + 1); }
  for (const [name, n] of used) assert.ok(n < all.length / 4, `${name}: ${n} of ${all.length}`);
  for (const [n, life] of lives.entries()) for (const { line, term } of life.filter((_, i) => i)) for (const x of line) assert.ok([3, 4, 12].some((fine) => (n % 5 ? fine === 4 : true) && Math.abs(x.long * fine - Math.round(x.long * fine)) < 1e-6), `${x.long}: ${spelled(term)}`);
});

test("who judges throws out what nobody would sing", () => {
  const good = sayable(), fair = good(idea);
  const planted = { "one note": notes`1:1 1:1 1:1 1:1 | 1:1 1:1 1:1 1:1`, wild: notes`1:1 9:1 0:1 10:1 | -1:1 11:1 2:1 1:1`, tritones: notes`4:1 7:1 4:1 7:1 | 4:1 7:1 4:1 1:1`, climbing: notes`1:1 5:1 8:1 12:1 | 9:1 13:1 10:1 1:1`, "a scale": notes`1:1/2 2:1/2 3:1/2 4:1/2 5:1/2 6:1/2 7:1/2 8:1/2 | 9:1/2 10:1/2 11:1/2 12:1/2 13:1/2 14:1/2 15:1`, "no end": notes`1:1 5:1 3:3/2 2:1/2 | 4:1/2 3:1/2 2:1/2 4:1/2 3:7/4 4:1/4` };
  for (const [name, line] of Object.entries(planted)) assert.ok(good(line) < fair - 1, `${name}: ${good(line)} beside ${fair}`);
});

test("where two lines meet is where they rub least, and what rubs is put right", () => {
  const k = around("c minor"), put = (l) => l.map((n) => ({ ...n, midi: k.midi(n.degree, 4) }));
  let [before, after] = [0, 0];
  for (const life of lives.slice(0, 40)) {
    const there = [put(life[0].line)], at = { beats: 12, lates: [1, 2, 4], put }, found = meeting(there, [life.at(-1).line], at), plain = meeting(there, [life.at(-1).line], { ...at, lates: [2], steps: [0] });
    assert.ok(found.cost <= plain.cost);
    const mend = mended(plain.line, there, { scale: k.all, rests: () => k.chord(1), low: 48, high: 90 });
    assert.deepEqual(mend.map((n) => [n.at, n.long]), plain.line.map((n) => [n.at, n.long]));
    before += friction(plain.line, there); after += friction(mend, there);
  }
  assert.ok(after < before / 2, `${before} before, ${after} after`);
  // A fourth held over that falls is no fault; one that is struck, a second off, is.
  const low = [{ at: 0, long: 1, midi: 45 }, { at: 1, long: 2, midi: 43 }], held = [{ at: 0, long: 3 / 2, midi: 60 }, { at: 3 / 2, long: 3 / 2, midi: 59 }];
  assert.deepEqual(mended(held, [low], { scale: k.all, rests: () => k.chord(5), low: 40, high: 80 }).map((n) => n.midi), [60, 59]);
});

test("a hundred songs end in a hundred places, clean, and are written soon", () => {
  const seen = { clashes: 0, beats: 0, parallels: 0, songs: 0 }, ways = new Set(), times = [];
  for (let n = 1; n <= 100; n++) {
    const from = performance.now(), s = perform(write(baroque, `baroque/${n}`));
    times.push(performance.now() - from);
    const last = s.sections.findLast((x) => x.heat === 1 && x.name !== "close") ?? s.sections.at(-2), own = s.events.filter((e) => e.f >= last.f && e.f < last.f + last.n);
    ways.add(own.map((e) => `${e.p}:${e.midi}`).join(" "));
    if (s.kind === "concerto") continue;
    const beat = (f) => { let b = 0; while (b + 1 < s.at.length - 1 && s.at[b + 1] <= f + 400) b++; return Math.round(12 * s.meter * (b + (f - s.at[b]) / (s.at[b + 1] - s.at[b]))) / 12; };
    const lines = s.players.map((_, p) => s.events.filter((e) => e.p === p).map((e) => ({ at: beat(e.f), long: beat(e.f + e.n) - beat(e.f), midi: e.midi })));
    seen.songs++;
    lines.forEach((a, i) => lines.slice(i + 1).forEach((b) => {
      seen.parallels += parallels(a, b).length;
      for (let t = 0; t < s.meter * s.bars; t++) {
        const [x, y] = [sounding(a, t), sounding(b, t)];
        if (x && y) { seen.beats++; if ([1, 2, 6, 10, 11].includes((((x.midi - y.midi) % 12) + 12) % 12)) seen.clashes++; }
      }
    }));
  }
  times.sort((a, b) => a - b);
  assert.equal(ways.size, 100);
  assert.ok(seen.clashes / seen.beats < 0.055, `${((100 * seen.clashes) / seen.beats).toFixed(1)}% of beats clash`);
  assert.ok(seen.parallels / seen.songs < 1.5, `${seen.parallels} parallels in ${seen.songs} songs`);
  // (On a machine that others work on too: what is caught is one who has lost his way.)
  assert.ok(times[95] < 1500, `${times[50].toFixed(0)} ms to write one, ${times[95].toFixed(0)} for the slow ones`);
});
