// What must reach the listener, wherever playback starts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Renderer } from "../../engine/render.js";
import { perform, song } from "../../music/song.js";
import { hits, join, notes, rest, stack, tape } from "../../music/phrase.js";
import { echo, room } from "../../music/desk.js";
import { written } from "../../music/written.js";
import { Dub } from "../../engine/desk.js";
import { differ, read } from "../written.js";
import { Clock, Poly, player } from "../../players/dsp.js";
import { reese, wobble } from "../../players/bass.js";
import { cello, choir, drums, sweeps } from "../../players/index.js";

const rate = 48000;
const one = (x, line, section = {}) => song({ players: { x } }, function* () { yield { bars: 1, x: line, ...section }; });
const desk = (made, start = 0) => new Renderer(perform(made), made, start);
const plays = (sample, strip) => player(() => {
  let t = 0;
  return { note() { t = 0; }, run(L, R, from, to) { for (let i = from; i < to; i++) L[i] += sample(t++); } };
}, strip);
const peak = (x) => x.reduce((m, y) => Math.max(m, Math.abs(y)), 0);

test("only the repeats of an echo send reach the room", () => {
  const d = desk(one(plays((t) => +(t === 0), { echo: 0 }), notes`1:4`));
  d.block();
  const { room, echo } = d.desk.by;
  assert.equal(peak(room.l), 0);
  while (d.at <= echo.unit.l.length) d.block();
  assert.ok(peak(room.l) > 0.01);
});

test("a hard left tone never comes out over 4 dB louder on the right", () => {
  const made = one(plays(() => 0), notes`1:4`), settle = rate / 10;
  const energy = (x) => x.subarray(settle).reduce((s, y) => s + y * y, 0);
  for (let hz = 30; hz <= 1000; hz++) {
    const { master } = desk(made), n = settle + Math.round(5 * rate / hz);
    const L = new Float32Array(n), R = new Float32Array(n);
    for (let i = 0; i < n; i++) L[i] = 0.05 * Math.sin(2 * Math.PI * hz * i / rate);
    master.run(L, R, n);
    const reversal = 10 * Math.log10(energy(R) / energy(L));
    assert.ok(reversal <= 4, `${hz} Hz: ${reversal} dB`);
    if (hz === 110) {
      const side = energy(L.map((x, i) => x - R[i])), mid = energy(L.map((x, i) => x + R[i]));
      assert.ok(Math.abs(side / mid - 0.5) < 0.01, `side power at 110 Hz: ${side / mid}`);
    }
  }
});

test("narrowing the side does not move a centred attack", () => {
  const play = (bypass) => {
    const { master } = desk(one(plays(() => 0), notes`1:4`));
    if (bypass) master.floor = { run: (x) => x };
    const L = Float32Array.from({ length: 4096 }, (_, i) => i === 0 ? 0.6 : 0.25 * Math.sin(2 * Math.PI * 80 * i / rate));
    const R = L.slice();
    master.run(L, R, L.length);
    return [L, R];
  };
  const plain = play(true);
  play(false).forEach((side, k) => {
    assert.ok(peak(side) > 0.1);
    assert.ok(peak(side.map((y, i) => y - plain[k][i])) < 1e-7);
  });
});

/** What a strip that sounds a sine and gives way by `duck` puts into the mix, beside a drummer nobody hears. */
function beside(duck, hz) {
  const x = plays((t) => 0.1 * Math.sin(2 * Math.PI * hz * t / rate), { duck }), feet = { ...plays(() => 0), drums: true };
  const made = song({ players: { x, feet } }, function* () { yield { bars: 1, heat: 1, x: notes`1:4`, feet: hits({ snare: "X---", kick: "--X-" }, 1) }; }), d = desk(made), out = new Float32Array(2 * rate);
  d.master = { run() {} };
  for (let at = d.at; at + 128 <= out.length; at = d.at) { d.block(); out.set(d.L, at); }
  return { out, at: (hit) => d.score.events.find((e) => e.hit === hit).f };
}

test("a strip that gives way under a corner does so to the kick alone, and only there", () => {
  const power = (x, at) => 10 * Math.log10(x.subarray(at, at + 0.04 * rate).reduce((s, y) => s + y * y, 0));
  const falls = (hz, hit, late = 0) => { const [free, gives] = [0, 0.6].map((much) => beside({ by: "kick", under: 120, much }, hz)), at = free.at(hit) + late; return power(gives.out, at) - power(free.out, at); };
  assert.ok(falls(50, "kick") < -3.5 && falls(50, "kick") > -7, `at 50 Hz it gives ${falls(50, "kick")} dB`);
  for (const hz of [500, 1000, 3000]) assert.ok(Math.abs(falls(hz, "kick")) < 0.5, `at ${hz} Hz it gives ${falls(hz, "kick")} dB`);
  for (const hz of [50, 1000]) assert.equal(falls(hz, "snare"), 0, `to a snare at ${hz} Hz`);
  assert.ok(Math.abs(falls(50, "kick", 0.25 * rate)) < 0.1, "and it is back at once");
});

test("a strip that gives way in a way there is not is told so", () => {
  for (const duck of [{}, { by: "kick" }, { by: "kick", under: 5, much: 0.5 }, { by: "kick", under: 120, much: 2 }, "much"]) assert.throws(() => player(() => ({}), { duck }), RangeError);
});

test("three turns per beat stay three under a change of pace", () => {
  for (const pace of [0.5, [1, 0.5], [0.5, 1]]) {
    const d = desk(one(wobble(), notes`1:4*3`, { pace }));
    let open = false, turns = 0;
    while (d.at < d.score.sounding) {
      d.block();
      const { mouth } = d.strips[0].inst.seen;
      if (!open && mouth > 0.7) { open = true; turns++; }
      if (mouth < 0.3) open = false;
    }
    assert.equal(turns, 12, `pace ${pace}`);
  }
});

test("a long held note can return after a silence and a shorter note", () => {
  const x = player(() => {
    let t = 0;
    return {
      note() {},
      run(L, R, from, to) {
        for (let i = from; i < to; i++, t++) if (t < 200 || t > 1.5 * rate) L[i] += Math.sin(t / 10) * 0.1;
      },
    };
  });
  const d = desk(one(x, stack(notes`1:4`, notes`-:1/4 3:1/4`))), L = new Float32Array(2 * rate);
  d.fill(L, new Float32Array(L.length));
  assert.ok(peak(L.subarray(1.6 * rate)) > 0.01);
});

test("a reese slides between touching notes but not across a rest", () => {
  const take = (slide, gap) => {
    const x = reese().make({ rate }), L = new Float32Array(4096), R = new Float32Array(L.length);
    const note = { n: 2048, vel: 0.8, heat: 0.7 };
    x.note({ ...note, f: 0, midi: 36, slide });
    x.run(L, R, 0, note.n + gap);
    x.note({ ...note, f: note.n + gap, midi: 48 });
    x.run(L, R, note.n + gap, L.length);
    return L;
  };
  const difference = (gap) => { const a = take(true, gap), b = take(false, gap); return peak(a.map((y, i) => y - b[i])); };
  assert.ok(difference(0) > 0.01);
  assert.equal(difference(480), 0);
});

test("stolen voices taper together, even across a block boundary", () => {
  const x = new Poly((level) => ({ run(L, R, from, to) {
    for (let i = from; i < to; i++) { L[i] += level; R[i] -= level; }
    return true;
  } }), 2);
  const L = new Float32Array(256), R = new Float32Array(L.length);
  x.note(1); x.note(2); x.run(L, R, 0, 63);
  x.note(0); x.note(0); x.run(L, R, 63, 128); x.run(L, R, 128, L.length);
  assert.equal(x.voices.length, 2);
  assert.ok(L[64] > 2.9 && L.at(-1) === 0);
  for (let i = 1; i < L.length; i++) {
    assert.ok(Math.abs(L[i] - L[i - 1]) < 0.04);
    assert.ok(R[i] === -L[i]);
  }
});

test("a jump into a rise or tape hears its middle, not its attack", () => {
  const beat = hits({ kick: "---x-----x--" }, 1), reel = tape(beat, "break", { worn: 0, room: 0 });
  for (const [x, line] of [[drums(), reel], [drums(), reel.reverse()], [sweeps(), hits({ rise: "x" }, 12)]]) {
    const made = one({ ...x, room: -60 }, line, { bars: 3 }), start = 4 * rate;
    const full = desk(made), jump = desk(made, start), skip = new Float32Array(start);
    full.fill(skip, new Float32Array(start));
    const a = new Float32Array(rate), b = new Float32Array(rate);
    full.fill(a, new Float32Array(rate)); jump.fill(b, new Float32Array(rate));
    assert.ok(peak(a) > 0.001);
    assert.ok(peak(a.map((y, i) => y - b[i])) < 0.001);
  }
});

test("a held wobble keeps its place in the turn after a jump", () => {
  const made = one(wobble(), notes`1:4*1`, { pace: 0.5 });
  const d = new Renderer(perform(made), made, rate / 2, null, 0);
  for (let i = 0; i < 8; i++) d.block();
  assert.ok(d.strips[0].inst.seen.mouth > 0.9);
});

test("silence during a held note does not swallow its release", () => {
  const x = plays((t) => t < 2 * rate ? 0 : 0.1 * Math.sin(t / 10));
  const d = desk(one(x, notes`1:4`)), L = new Float32Array(2 * rate + 512);
  d.fill(L, new Float32Array(L.length));
  assert.ok(peak(L.subarray(2 * rate)) > 0.01);
});

test("a jump keeps pitched drums in stroke order and never strikes a rise late", () => {
  const heard = [], x = player(() => ({ note(e) { heard.push(e.hit ?? "pitched"); }, run() {} }), { drums: true });
  const line = stack(hits({ rise: "x" }, 80), notes`1:8`.late(66), hits({ timpani: "x" }, 4).late(68));
  const made = one(x, line, { bars: 20 });
  new Renderer(perform(made), made, 35 * rate, null, 0).block();
  assert.deepEqual(heard, ["pitched", "timpani"]);
});

// ---- A desk of a song's own ----

/** What a desk gives with no master after it, `from` a frame on. */
const bare = (made, from = 0, frames = null) => {
  const d = desk(made, from), n = frames ?? d.score.sounding - from, L = new Float32Array(n), R = new Float32Array(n);
  d.master = { run() {} };
  d.fill(L, R);
  return [L, R];
};
/** One who sounds on both sides, and not before he is struck. (`plays` stands on the left alone, and begins with the block that his note is in.) */
const struck = (sample, strip) => player(() => {
  let t = -1;
  return { note() { t = 0; }, run(L, R, from, to) { if (t < 0) return; for (let i = from; i < to; i++) { const x = sample(t++); L[i] += x; R[i] += x; } } };
}, strip);
/** (With no master to look ahead, all of it comes so many frames sooner than it is said to.) */
const AHEAD = Math.round(0.003 * rate);
const sine = (hz, by = 0.1) => (t) => by * Math.sin((2 * Math.PI * hz * t) / rate), on = (players, sections, more) => song({ players, ...more }, function* () { yield* sections; });

test("who sends by a name is heard there, and in no other place", () => {
  const players = { x: plays((t) => +(t < 20), { hall: 0 }), y: { ...cello({ dub: -6 }), hall: -12 }, z: choir({ hall: -3, room: -4 }) };
  const made = on(players, [{ bars: 1, x: notes`1:4` }], { desk: { hall: room({ seconds: 1 }), dub: echo(), empty: room() } }), d = desk(made);
  assert.deepEqual(d.strips.map((s) => s.sends.map(({ to, much }) => [to.name, Math.round(20 * Math.log10(much))])), [[["hall", 0]], [["dub", -6], ["hall", -12]], [["hall", -3]]].map((all) => all.sort(([a], [b]) => Object.keys(made.desk).indexOf(a) - Object.keys(made.desk).indexOf(b))));
  let [hall, empty] = [0, 0];
  for (let i = 0; i < 60; i++) { d.block(); hall = Math.max(hall, peak(d.desk.by.hall.l)); empty = Math.max(empty, peak(d.desk.by.empty.l)); }
  assert.ok(hall > 0.9 && empty === 0);
});

test("a room that hears only what lies over one corner and under another keeps the rest out", () => {
  const wet = (hz, said) => {
    const d = desk(on({ x: struck(sine(hz), { hall: 0 }) }, [{ bars: 1, x: notes`1:4` }], { desk: { hall: room({ seconds: 1, dark: 0, ...said }) } }));
    let power = 0;
    d.master = { run() {} };
    while (d.at < 2 * rate) { d.block(); if (d.at > rate / 2) power += d.desk.by.hall.l.reduce((s, x) => s + x * x, 0); }
    return 10 * Math.log10(power);
  };
  const cut = { over: 500, under: 3000 };
  for (const [hz, least, most] of [[100, -40, -20], [1200, -2, 0.5], [9000, -40, -14]]) { const is = wet(hz, cut) - wet(hz); assert.ok(is > least && is < most, `${hz} Hz: ${is} dB`); }
  for (const said of [{ over: 5 }, { over: 800, under: 900 }, { under: 100 }]) assert.throws(() => room(said), RangeError);
});

test("what a desk cannot be is told", () => {
  const with_ = (all, more) => () => on({ x: cello() }, [], { desk: all, ...more });
  assert.throws(with_({ a: room({ into: "b" }), b: echo({ into: "a" }) }), /a and b go into each other/);
  assert.throws(with_({ a: echo({ into: "a" }) }), /a go into each other/);
  assert.throws(with_({ a: echo({ into: "b" }) }), /goes into "b", which is not there/);
  assert.throws(with_({ x: room() }), /somebody else's word/);
  assert.throws(with_({ ring: room() }), /somebody else's word/);
  assert.throws(with_({ a: 3 }), /neither a room/);
  assert.throws(with_({ a: room() }, { master: { room: 3 } }), /the master says room too/);
  assert.throws(with_(Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`a${i}`, room()]))), /8 are the most/);
  assert.throws(() => echo({ again: 2 }), /from 0 to 1.5/);
  assert.throws(() => perform(on({ x: cello() }, [{ bars: 1, pace: 0.25 }], { bpm: 60, desk: { a: echo({ beats: 8 }) } })), /12 are the most/);
  const moves = (move) => () => perform(on({ x: cello() }, [{ bars: 1, move }], { desk: { a: room(), b: echo({ into: "a" }) } }));
  moves({ x: { level: [-60, 0], pan: 0.3, a: -9, b: [-60, -3, -60] }, b: { again: [0, 1.2], level: 0, a: -6 }, a: { level: -3 } })();
  assert.throws(moves({ y: { level: 0 } }), /nobody called "y"/);
  assert.throws(moves({ x: { again: 1 } }), /x has no "again" to move/);
  assert.throws(moves({ a: { b: 0 } }), /a has no "b" to move/);
  assert.throws(moves({ x: { level: 40 } }), /from -60 to 12/);
});

test("an echo that says all of it again, and more, swells and never runs away; one that says less dies", () => {
  const goes = (again) => {
    const it = new Dub({ rate, bpm: 120 }, { beats: 3 / 8, again, dark: 0.5 }), l = new Float32Array(128), L = new Float32Array(128), R = new Float32Array(128), loud = [];
    for (let at = 0; at < 90 * rate; at += 128) {
      for (let i = 0; i < 128; i++) l[i] = at + i < 0.2 * rate ? 0.05 * Math.sin((2 * Math.PI * 500 * (at + i)) / rate) : 0;
      L.fill(0); R.fill(0); it.run(l, l, L, R, 128, at, again, 0);
      const most = Math.max(peak(L), peak(R));
      assert.ok(most < 1.5, `again ${again}: ${most} after ${at / rate} s`);
      loud[Math.floor(at / rate)] = Math.max(loud[Math.floor(at / rate)] ?? 0, most);
    }
    return loud;
  };
  for (const again of [1.3, 1.5]) { const loud = goes(again); assert.ok(loud[20] > 2 * loud[1], `again ${again}: ${loud[1]}, then ${loud[20]}`); assert.ok(Math.abs(loud[88] / loud[60] - 1) < 0.35, `again ${again} settles: ${loud[60]}, ${loud[88]}`); }
  for (const again of [0.4, 1]) { const loud = goes(again); assert.ok(loud[88] < 0.01 * loud[1], `again ${again}: ${loud[88]} is left`); }
});

test("an echo keeps the beat however the pace goes", () => {
  for (const pace of [1, 0.6, [1, 0.5], [0.5, 1.4]]) {
    const made = on({ x: plays((t) => (t < 48 ? 0.2 * Math.sin((Math.PI * t) / 48) : 0), { dub: 0 }) }, [{ bars: 1, pace, x: notes`1:1 -:3` }], { desk: { dub: echo({ beats: 3 / 4, again: 0 }) } });
    const [L, R] = bare(made), clock = new Clock(perform(made)), most = (x, from) => { let k = from; for (let i = from; i < x.length; i++) if (Math.abs(x[i]) > Math.abs(x[k])) k = i; return clock.at(k + AHEAD).beat; };
    for (const [side, beat] of [[L, 0.75], [R, 1.5]]) { const is = most(side, 4000); assert.ok(Math.abs(is - beat) < 0.02, `pace ${pace}: on beat ${is}, not ${beat}`); }
  }
});

test("a fader goes where it is told without a step, and is shut at once where one section shuts it", () => {
  const x = struck(sine(100), { hall: -60 }), own = { desk: { hall: room({ seconds: 0.3, size: 0.3 }) } };
  const sections = [{ bars: 1, x: notes`1:4`, move: { x: { level: [-40, 0], pan: [-1, 1] } } }, { bars: 1, x: notes`1:4`, move: { x: { level: -60 } } }, { bars: 1, x: notes`1:4`, move: { x: { hall: [-60, 0, -60] } } }];
  const [L, R] = bare(on({ x }, sections, own));
  for (const side of [L, R]) { let step = 0; for (let i = 1; i < side.length; i++) step = Math.max(step, Math.abs(side[i] - side[i - 1])); assert.ok(step < 0.006, `a step of ${step}`); }
  const second = 2 * rate - AHEAD;
  assert.ok(peak(R.subarray(second - 4800, second)) > 0.09 && peak(L.subarray(second - 4800, second)) < 0.02, "it has come over to the right");
  // (But for what keeps a room's filters from standing still.)
  assert.ok(peak(L.subarray(second + 0.015 * rate, second + 1.9 * rate)) < 1e-9);
  // (And whoever says nothing of it has it back.)
  assert.ok(peak(L.subarray(2 * second + AHEAD + rate / 10)) > 0.09);
});

test("gone to in the middle of a move it is where it would be", () => {
  const players = { x: struck(() => 0.1, { hall: -60 }), word: struck((t) => (t < 4800 ? sine(400, 0.2)(t) : 0), { dub: 0 }) };
  const made = on(players, [{ bars: 1, x: notes`1:4` }, { bars: 4, pace: [1, 0.7], x: notes`1:16`, word: notes`1:1 -:15`, move: { x: { level: [-30, 0, -12] }, dub: { again: [0.6, 1.3], level: [0, -6] } } }, { bars: 2, x: notes`1:8`, move: { dub: { level: -60 } } }], { desk: { dub: echo(), hall: room() } });
  const all = bare(made), { sections } = perform(made);
  for (const from of [sections[1].f + 1.3 * rate, sections[1].f + 6 * rate, sections[2].f - 100].map(Math.round)) {
    const some = bare(made, from);
    for (const side of [0, 1]) { const off = peak(some[side].map((y, i) => y - all[side][from + i])); assert.ok(off < 1e-3, `from ${from}: ${off} off`); }
  }
});

test("a song with a desk is written out, and read again it is the same", async () => {
  const made = on({ tune: cello({ hall: -9, room: -60 }), beat: { ...drums("break"), closet: -4 } }, [
    { bars: 2, tune: notes`5:3 4:1 | 3:4`, beat: hits({ snare: "----X---" }), move: { tune: { level: [-12, 0], dub: [-40, -6] }, dub: { again: [0.4, 0.9], hall: -20 }, hall: { level: -3 } } },
    { bars: 1, pace: [1, 0.8], tune: notes`1:4`, move: { dub: { level: -60 } } },
  ], { desk: { hall: room({ seconds: 5 }), dub: echo({ beats: 3 / 4, again: 0.6, into: "hall" }), closet: room({ seconds: 0.3, size: 0.25, into: { hall: -20 } }), plain: echo() }, master: { loud: 1 } });
  const text = written(made), back = await read(text);
  assert.equal(differ(perform(made), perform(back)), "", text);
  const [a, b] = [made, back].map((x) => bare(x)[0]);
  assert.ok(peak(a.map((y, i) => y - b[i])) === 0, text);
  // Today's desk can be moved too, and is written with nothing more.
  const old = on({ tune: cello({ echo: -12 }) }, [{ bars: 1, tune: join(notes`1:1`, rest(3)), move: { tune: { room: [-60, -6] }, echo: { again: [0.4, 1.1] } } }]);
  assert.equal(differ(perform(old), perform(await read(written(old)))), "");
  assert.ok(peak(bare(old)[0]) > 0.01);
});
