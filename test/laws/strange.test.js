// What has to be true of instruments nobody can build.
import { test } from "node:test";
import assert from "node:assert/strict";
import { strange } from "../../players/index.js";
import { invented } from "../../music/invented.js";
import { perform, write } from "../../music/song.js";
import { SONGS } from "../../songs/index.js";
import { random } from "../../music/random.js";
import { RATE, bright, heard, off, rms } from "./heard.js";

const hz = (m) => 440 * 2 ** ((m - 69) / 12), mono = ([L, R]) => L.map((v, i) => (v + R[i]) / 2);
/** Each pair, and the notes it is asked for. */
const ALL = [["bow", "strings", 40, 84], ["pluck", "throat", 36, 72], ["breath", "bell", 43, 84], ["breath", "strings", 40, 80]].map(([by, on, low, high]) => ({ name: `${by} on ${on}`, low, high, of: (more) => strange({ by, on, ...more }) }));

test("only the pairs worth having are there", () => {
  for (const { of } of ALL) of();
  assert.throws(() => strange({ by: "bow", on: "throat" }), /no instrument "bow on throat" \(there are bow on strings/);
  assert.throws(() => strange({ says: "uq" }), /says "uq"/);
  assert.throws(() => strange({ of: "churchbell" }), /no bell "churchbell"/);
  assert.throws(() => strange({ body: "tin" }), /no body "tin"/);
});

test("they are in tune within five cents", () => {
  for (const { name, low, high, of } of ALL) for (let midi = low; midi <= high; midi += 11) {
    const x = mono(heard(of(), [{ midi, n: 2 * RATE }], 2)), c = off(x, hz(midi), 0.5, 1.9);
    assert.ok(Math.abs(c) <= 5, `${name} ${midi} is ${c} cents off`);
  }
});

test("each note is as loud as its neighbours, over all of them", () => {
  for (const { name, low, high, of } of ALL) {
    const all = [];
    for (let midi = low; midi <= high; midi += 4) all.push(20 * Math.log10(rms(mono(heard(of(), [{ midi, n: RATE }], 1)), 0.1, 0.9) + 1e-9));
    const mean = all.reduce((a, b) => a + b) / all.length;
    for (const l of all) assert.ok(Math.abs(l - mean) < 7, `${name}: ${all.map((x) => x.toFixed(1)).join(" ")}`);
  }
});

test("harder is louder and brighter", () => {
  for (const { name, low, of } of ALL) {
    const [soft, hard] = [0.3, 0.95].map((vel) => mono(heard(of(), [{ midi: low + 14, vel, n: RATE }], 1)));
    assert.ok(rms(hard, 0.1, 0.9) > 2.2 * rms(soft, 0.1, 0.9), `${name}: louder`);
    assert.ok(bright(hard, 0.1, 0.9) > 1.05 * bright(soft, 0.1, 0.9), `${name}: ${bright(hard, 0.1, 0.9)} after ${bright(soft, 0.1, 0.9)}`);
  }
});

test("they are silent when they are done, do not click as they are let go of, and stay within bounds", () => {
  for (const { name, low, of } of ALL) for (const more of [{}, { mute: true }, { bend: -5 }]) {
    const events = [0, 7, 12].flatMap((d) => [0, 0.3, 0.6].map((at) => ({ midi: low + 12 + d, at, n: 0.28 * RATE, vel: 0.9, ...more }))), x = mono(heard(of(), events, 7));
    for (const v of x) if (!(Math.abs(v) < 3)) assert.fail(`${name}: ${v}`);
    assert.ok(rms(x, 0.1, 0.8) > 0.02, `${name} is heard`);
    assert.ok(rms(x, 6, 7) < 1e-4, `${name} still sounds: ${rms(x, 6, 7)}`);
    let [held, after] = [0, 0];
    const edge = (i) => Math.abs(x[i] - 2 * x[i - 1] + x[i - 2]);
    for (let i = 0.7 * RATE; i < 0.85 * RATE; i++) held = Math.max(held, edge(i | 0));
    for (let i = 0.87 * RATE; i < RATE; i++) after = Math.max(after, edge(i | 0));
    assert.ok(after < 1.6 * held + 0.002, `${name}: ${after} after ${held}`);
  }
});

test("no note is said twice alike, and the same song is the same twice", () => {
  for (const { name, of } of ALL) {
    const one = (at) => heard(of(), [{ midi: 60, at, n: RATE / 2 }], at + 0.5)[0].slice(at * RATE), [a, b, again] = [one(0.5), one(0.75), one(0.5)];
    assert.deepEqual(a, again);
    assert.ok(a.some((v, i) => Math.abs(v - b[i]) > 1e-3), name);
  }
});

test("a song's own instrument is the same for its seed, another for others, and can be played whatever it is", () => {
  const one = (i) => invented(random(`song/${i}`)), midis = [45, 58, 71], names = new Set(), wrong = [];
  for (let i = 0; i < 32; i++) {
    const { name, by, player } = one(i), midi = midis[i % 3], x = mono(heard(player, [{ midi, n: 2 * RATE }], 8.5)), low = mono(heard(player, [{ midi: 48, n: 2 * RATE }], 2));
    // (What is plucked is loud at once and then dies away; what is blown or bowed has to come first.)
    const [from, to] = by === "pluck" ? [0, 0.6] : [0.2, 1.9], cents = off(x, hz(midi), 0.5, 1.9), under = off(low, hz(48), 0.5, 1.9), l = 20 * Math.log10(rms(x, from, to)) + player.trim, after = rms(x, 7.5, 8.5);
    const no = (fails, what) => fails && wrong.push(`${name} (song/${i}, by ${by}) ${what}`);
    names.add(name);
    no(!(Math.abs(cents) <= 5), `is ${cents} cents off at ${midi}`);
    no(!(Math.abs(under) <= 5), `is ${under} cents off at 48`);
    no(!(l > -24 && l < -8), `is at ${l.toFixed(1)} dB at ${midi}`);
    no(!(after < 1e-4), `still sounds: ${after}`);
    if (i < 3) { const again = one(i); assert.equal(again.name, name); assert.deepEqual(mono(heard(again.player, [{ midi: 57 }], 1)), mono(heard(player, [{ midi: 57 }], 1))); }
  }
  // (All of them told at once.)
  assert.deepEqual(wrong, [], wrong.join("; "));
  assert.ok(names.size > 22, [...names].join(", "));
  // Who asks for one draws nothing else differently.
  const [a, b] = [random("x"), random("x")];
  invented(a);
  assert.equal(a(), b());
});

test("in about one song of three somebody brings one, once, and one hears first what it is", async () => {
  for (const { file } of SONGS.filter((s) => ["living", "witch-house", "dungeon-synth"].includes(s.file))) {
    const { default: exported } = await import(`../../songs/${file}.js`);
    let came = 0;
    for (let n = 1; n <= 60; n++) {
      const made = write(exported, `${file}/${n}`), s = perform(made), guest = s.players.indexOf("guest");
      if (guest < 0) continue;
      const own = s.events.filter((e) => e.p === guest), where = s.sections.filter((x) => /^somebody brings the /.test(x.name));
      if (!own.length && !where.length) continue;
      came++;
      assert.equal(where.length, 1, `${file} ${n}: ${where.map((x) => x.name)}`);
      const [x] = where, first = s.events.filter((e) => e.f >= x.f && e.f < x.f + (3 * x.n) / x.bars);
      assert.ok(own.every((e) => e.f >= x.f && e.f < x.f + x.n && e.midi >= 33 && e.midi <= 90), `${file} ${n}: ${own.map((e) => e.midi)}`);
      // (A drone may go on under him, a bar and longer to each note: that hides nobody.)
      assert.ok(first.some((e) => e.p === guest) && first.every((e) => e.p === guest || e.n > (0.8 * x.n) / x.bars), `${file} ${n}: he is not alone at first`);
      assert.ok(s.events.some((e) => e.p !== guest && e.f > x.f + x.n / 2 && e.f < x.f + x.n), `${file} ${n}: nobody joins him`);
    }
    assert.ok(came >= 10 && came <= 32, `${file}: in ${came} of 60`);
  }
});
