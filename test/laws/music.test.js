// What has to be true of every song and player, whatever it sounds like.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { q } from "../../music/time.js";
import { chords, hits, inBars, join, notes, rest, stack, tape } from "../../music/phrase.js";
import { perform, song, write } from "../../music/song.js";
import { random } from "../../music/random.js";
import { SONGS } from "../../songs/index.js";
import { parallels, sounding } from "../../music/counterpoint.js";
import { bass, clean, drums, epiano, gaida, guitar, lead, pad, pluck, reese, sub808, voice, wobble } from "../../players/index.js";
import { Renderer } from "../../engine/render.js";
import { sources } from "../../studio/host.js";
import { view } from "../../engine/view.js";

const GENRES = SONGS.filter((s) => s.numbered).map((s) => s.file);
const RATE = 48000;
const of = async (genre, n) => write((await import(`../../songs/${genre}.js`)).default, `${genre}/${n}`);
const played = (made, seconds, start = 0, score = perform(made)) => {
  const [L, R] = [new Float32Array(seconds * RATE), new Float32Array(seconds * RATE)];
  new Renderer(score, made, start).fill(L, R);
  return [L, R];
};
const rms = (x, a = 0, b = x.length) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / (b - a)); };

test("time is exact, or refused", () => {
  assert.equal(String(q(1 / 3).plus(1 / 6)), "1/2");
  assert.equal(String(q("3/4").times(q(2 / 3))), "1/2");
  let t = q(0);
  for (let i = 0; i < 30000; i++) t = t.plus(1 / 12);
  assert.ok(t.is(2500));
  for (const bad of [NaN, Infinity, Math.PI, "x", ""]) assert.throws(() => q(bad));
});

test("notation says where it is wrong", () => {
  assert.throws(() => notes`1:3 2:2 | 3`, /bar line at beat 5/);
  assert.throws(() => notes`1 h:2`, /"h:2"/);
  assert.throws(() => hits({ kick: "x-q-" }), /"q"/);
  assert.throws(() => chords`i | viii`, /"viii"/);
});

test("cutting a phrase and joining it again is that phrase", () => {
  const p = hits({ kick: "x---x-x-x---x---", hat: "x-3-x-x-x-x-6-x-" });
  const seen = (x) => x.events.map((e) => `${e.at} ${e.dur} ${e.hit}`).sort();
  assert.deepEqual(seen(join(p.slices(4))), seen(p));
  const t = tape(p, "break");
  for (const e of join(t.slices(8)).events) assert.ok(Math.abs(e.from - Number(e.at)) < 1e-9);
  // Turned round twice it is as it was, a cut out of the turned one too.
  assert.deepEqual(t.slice(1, 2).reverse().reverse().events[0], t.slice(1, 2).events[0]);
  assert.equal(t.reverse().slice(0, 1).events[0].from, 3);
  assert.equal(t.slice(1, 2).again(4).events.length, 4);
});

test("no edit changes how long a phrase is, but those that say so", () => {
  const p = notes`1:3/2 3:1/2 5:2 | 6:1 -:1 2:2`;
  for (const x of [p.reverse(), p.mirror(3), p.up(2), p.octave(1), p.again(3), p.short(1 / 2), p.loop(8), p.loud(0.5)]) assert.ok(x.len.is(8));
  assert.ok(p.fast(2).len.is(4));
  assert.ok(stack(p, rest(12)).len.is(12));
});

test("the same seed is the same song, and another is another", async () => {
  for (const g of GENRES) {
    const [a, b, c] = [perform(await of(g, 5)), perform(await of(g, 5)), perform(await of(g, 6))];
    assert.deepEqual(view(a), view(b));
    const once = await of(g, 5);
    assert.deepEqual(view(perform(once)), view(perform(once)), `${g} is the same song when it is told again`);
    assert.notDeepEqual(view(a).lit, view(c).lit);
    const made = await of(g, 5);
    const [x, y] = [played(made, 3, a.sections[2].f), played(made, 3, a.sections[2].f)];
    // (Counted, not compared whole: to print how two long sounds differ takes all the memory there is.)
    const differ = x.reduce((n, side, k) => n + side.reduce((m, v, i) => m + (v === y[k][i] ? 0 : 1), 0), 0);
    assert.equal(differ, 0, `${g}: ${differ} samples are not the same the second time`);
  }
});

test("a hundred songs of each genre are written, and lit where they were", async () => {
  for (const g of GENRES) {
    const names = new Set();
    for (let n = 1; n <= 100; n++) {
      const s = perform(await of(g, n));
      const v = view(s);
      names.add(v.title + v.key + v.bpm);
      const seconds = s.sounding / RATE;
      assert.ok(seconds > 60 && seconds < 290, `${g} ${n} lasts ${seconds} s`);
      for (const { f, n: len, midi } of s.events) {
        assert.ok(Number.isInteger(f) && len > 0 && f < s.frames);
        if (midi !== undefined) assert.ok(midi >= 16 && midi <= 108, `${g} ${n}: note ${midi}`);
      }
      for (const [, , t, a, b] of v.lit) assert.ok(v.texts[t].slice(a, b).trim().length > 0);
    }
    assert.ok(names.size > 95, `${g}: ${names.size} of 100 differ in name, key and pace`);
  }
});

test("songs are sound, loud enough and not too loud, and every section is heard", async () => {
  for (const g of GENRES) for (const n of [1, 2, 3, 4]) {
    const made = await of(g, n);
    const score = perform(made);
    const player = new Renderer(score, made);
    const levels = [];
    for (const s of score.sections) {
      const [L, R] = [new Float32Array(s.n), new Float32Array(s.n)];
      player.fill(L, R);
      for (let i = 0; i < s.n; i++) if (!(Math.abs(L[i]) <= 0.9 && Math.abs(R[i]) <= 0.9)) assert.fail(`${g} ${n}, ${s.name}: a sample of ${L[i]}, ${R[i]}`);
      levels.push([s.heat, 20 * Math.log10(Math.max(rms(L), rms(R)))]);
    }
    const what = `${g} ${n}: ${levels.map(([h, l]) => `${h}: ${l.toFixed(1)}`).join(", ")}`;
    for (const [, l] of levels) assert.ok(l > -38 && l < -6, what);
    const mean = (all) => all.reduce((a, [, l]) => a + l, 0) / all.length;
    assert.ok(mean(levels.filter(([h]) => h >= 0.9)) > mean(levels.filter(([h]) => h <= 0.4)) + 4, `the hot is louder than the cool. ${what}`);
  }
});

test("a tune comes home, has one highest place and leans on its chords", async () => {
  const { tune } = await import("../../music/compose.js");
  const way = chords`i VI | III VII`;
  let leans = 0, all = 0;
  for (let n = 1; n <= 200; n++) {
    const t = tune(random(n), way);
    assert.ok(t.len.is(32), `tune ${n} lasts ${t.len}`);
    const d = t.events.map((e) => e.degree);
    assert.equal((((d.at(-1) - 1) % 7) + 7) % 7, 0, `tune ${n} ends on ${d.at(-1)}`);
    assert.ok(Math.max(...d) - Math.min(...d) <= 12, `tune ${n} goes from ${Math.min(...d)} to ${Math.max(...d)}`);
    for (const e of t.events.slice(0, -1)) if (e.at.d === 1 && e.at.n % 2 === 0) {
      all++;
      const c = way.loop(32).events.find((c) => c.at <= e.at && e.at < c.at.plus(c.dur)).chord;
      if (c.some((x) => (x - e.degree) % 7 === 0)) leans++;
    }
  }
  assert.ok(leans / all > 0.95, `${leans} of ${all} strong notes are of their chord`);
});

test("thall's guitars, bass and feet are one", async () => {
  for (let n = 1; n <= 20; n++) {
    const s = perform(await of("thall", n));
    const [riff, low, feet] = ["riff", "bass", "drums"].map((x) => s.players.indexOf(x));
    const x = s.sections[1];
    const at = (p, test) => new Set(s.events.filter((e) => e.p === p && e.f >= x.f && e.f < x.f + x.n - 4 * s.perBeat && test(e)).map((e) => e.f));
    const [a, b, c] = [at(riff, () => true), at(low, () => true), at(feet, (e) => e.hit === "kick")];
    assert.deepEqual([...a], [...b]);
    for (const f of a) assert.ok(c.has(f) || s.events.some((e) => e.f === f && e.p === riff && e.midi > 40), `song ${n} at ${f}`);
  }
});

test("baroque's voices go their own ways", async () => {
  const seen = { songs: 0, parallels: 0, beats: 0, clashes: 0 };
  for (let n = 1; n <= 40; n++) {
    const s = perform(await of("baroque", n));
    if (s.kind === "concerto") continue;
    const beat = (f) => { let b = 0; while (b + 1 < s.at.length - 1 && s.at[b + 1] <= f + 400) b++; return Math.round(12 * s.meter * (b + (f - s.at[b]) / (s.at[b + 1] - s.at[b]))) / 12; };
    const lines = s.players.map((_, p) => s.events.filter((e) => e.p === p).map((e) => ({ at: beat(e.f), long: beat(e.f + e.n) - beat(e.f), midi: e.midi })));
    seen.songs++;
    for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
      seen.parallels += parallels(lines[i], lines[j]).length;
      for (let t = 0; t < s.meter * s.bars; t++) {
        const [a, b] = [sounding(lines[i], t), sounding(lines[j], t)];
        if (!a || !b) continue;
        seen.beats++;
        if ([1, 2, 6, 10, 11].includes((((a.midi - b.midi) % 12) + 12) % 12)) seen.clashes++;
      }
    }
  }
  assert.ok(seen.parallels / seen.songs < 2, `${seen.parallels} parallels in ${seen.songs} songs`);
  assert.ok(seen.clashes / seen.beats < 0.07, `${seen.clashes} of ${seen.beats} beats clash`);
});

test("dubstep's voices never sound together", async () => {
  for (let n = 1; n <= 40; n++) {
    const s = perform(await of("dubstep", n));
    const p = ["deep", "wub", "yoi", "growl", "bark", "tear"].map((x) => s.players.indexOf(x)).filter((x) => x >= 0);
    const all = s.events.filter((e) => p.includes(e.p));
    for (let i = 1; i < all.length; i++) if (all[i].p !== all[i - 1].p) assert.ok(all[i].f >= all[i - 1].f + all[i - 1].n - 2, `song ${n} at ${all[i].f}`);
  }
});

test("breakcore keeps its first and third beat however wild it is cut", async () => {
  for (let n = 1; n <= 20; n++) {
    const s = perform(await of("breakcore", n));
    const drums = s.players.indexOf("drums");
    const worst = s.sections.find((x) => x.name === "worse");
    const starts = new Set(s.events.filter((e) => e.p === drums).map((e) => e.f));
    for (let b = 0; b < worst.bars - 1; b++) for (const beat of [0, 1]) {
      const at = worst.f + (4 * b + beat) * s.perBeat;
      assert.ok([-1, 0, 1].some((d) => starts.has(Math.round(at) + d)), `song ${n}, bar ${b}, beat ${beat + 1}`);
    }
  }
});

test("pitched players are in tune", () => {
  const all = { sub808: sub808({ drive: 0.5, octave: 3 }), reese: reese({ detune: 0, octave: 3, open: 8000 }), bell: epiano(), lead: lead({ detune: 0, echo: -60 }), pad: pad({ detune: 0 }), pluck: pluck({ octave: 3 }), voice: voice("ah", { octave: 3 }), wobble: wobble("deep", { octave: 3 }),
    "guitar lead": guitar("lead"), clean: clean({ octave: 3 }), bass: bass({ octave: 2 }), riff: guitar("thall", { octave: 2 }) };
  for (const [name, p] of Object.entries(all)) {
    const strip = { ...p, duck: 0, room: -60, echo: -60 };
    const made = song({ bpm: 60, key: "a minor", players: { x: strip } }, function* () { yield { bars: 1, heat: 0.7, x: notes`1:4` }; });
    const [L] = played(made, 2);
    // The fundamental, by the strongest of sines a few cents apart.
    const want = 440 * 2 ** (p.octave - 4);
    let [best, at] = [0, 0];
    for (let c = -60; c <= 60; c += 2) {
      const w = (2 * Math.PI * want * 2 ** (c / 1200)) / RATE;
      let [a, b] = [0, 0];
      for (let i = 12000; i < 84000; i++) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - 12000)) / 72000); a += L[i] * Math.cos(w * i) * h; b += L[i] * Math.sin(w * i) * h; }
      if (a * a + b * b > best) [best, at] = [a * a + b * b, c];
    }
    assert.ok(Math.abs(at) <= 10, `${name} is ${at} cents off`);
  }
});

test("a string is in tune down to the lowest a riff has", async () => {
  const { String_ } = await import("../../players/guitar.js");
  for (const midi of [26, 30, 35, 40, 52, 64, 76]) for (const palm of [0, 0.75]) {
    const f = 440 * 2 ** ((midi - 69) / 12), s = new String_(RATE, 3), n = palm ? 24000 : 96000;
    s.pluck({ f, vel: 0.8, palm, ring: 6, bright: 0.6 });
    const x = Float64Array.from({ length: n }, () => s.run());
    let [best, at] = [0, 0];
    for (let c = -80; c <= 80; c += 2) {
      let power = 0;
      for (const k of [1, 2, 3]) {
        const w = (2 * Math.PI * k * f * 2 ** (c / 1200)) / RATE;
        let [a, b] = [0, 0];
        for (let i = 0; i < n; i++) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n); a += x[i] * h * Math.cos(w * i); b += x[i] * h * Math.sin(w * i); }
        power += a * a + b * b;
      }
      if (power > best) [best, at] = [power, c];
    }
    assert.ok(Math.abs(at) <= 6, `note ${midi}${palm ? ", muted," : ""} is ${at} cents off`);
  }
});

test("a wobble's mouth turns as often as it is asked", () => {
  for (const turns of [1, 2, 3, 4]) {
    const made = song({ bpm: 120, key: "e minor", players: { x: wobble("deep", { sub: 0 }) } }, function* () { yield { bars: 1, x: notes(`1:4*${turns}`) }; });
    const [L] = played(made, 2);
    // Brightness, a hundred times a second, and how often it swells the most (two beats a second).
    const bright = Array.from({ length: 190 }, (_, k) => { let s = 0; for (let i = k * 480 + 1; i < k * 480 + 960; i++) s += (L[i] - L[i - 1]) ** 2; return Math.sqrt(s); });
    const mean = bright.reduce((a, b) => a + b) / bright.length;
    const swell = (f) => Math.hypot(...[Math.cos, Math.sin].map((g) => bright.reduce((s, b, k) => s + (b - mean) * g(2 * Math.PI * f * k / 100), 0)));
    const often = Array.from({ length: 80 }, (_, i) => 1 + i / 4).sort((a, b) => swell(b) - swell(a))[0];
    assert.ok(Math.abs(often - 2 * turns) <= 0.25, `asked for ${2 * turns} a second, it swells ${often} times`);
  }
});

test("the page has every file a song imports", async () => {
  const read = (path) => readFile(new URL(`../../${path}`, import.meta.url), "utf8"), files = await sources(read);
  for (const { file } of SONGS) for (const [, path] of (await read(`songs/${file}.js`)).matchAll(/\bfrom\s*["']\.\.\/([^"']+)["']/g)) assert.ok(path in files, `${file} imports ${path}`);
});

test("a place gone to sounds as when it is played to", async () => {
  for (const g of GENRES) {
    const made = await of(g, 3);
    const score = perform(made);
    const at = score.sections[3].f;
    const [a] = played(made, 2, at, score);
    const through = new Renderer(score, made);
    through.fill(new Float32Array(at), new Float32Array(at));
    const [L, R] = [new Float32Array(2 * RATE), new Float32Array(2 * RATE)];
    through.fill(L, R);
    assert.ok(Math.abs(20 * Math.log10(rms(a) / rms(L))) < 1, `${g}: ${rms(a)} and ${rms(L)}`);
  }
});

test("what a song says wrong is said back", () => {
  const with_ = (section, players = { drums: drums() }) => () => perform(song({ players }, function* () { yield section; }));
  assert.throws(with_({ bars: 4, drum: rest(4) }), /nobody is called "drum" \(there are drums\)/);
  assert.throws(with_({ bars: 1.5 }), /1.5 bars/);
  assert.throws(with_({ bars: 1, drums: "x---" }), /drums is given string/);
  assert.throws(() => perform(song({ players: {} }, function* () { for (;;) yield { bars: 4 }; })), /more than/);
  assert.throws(() => song({ key: "h minor" }, function* () {}), /no key "h minor"/);
  assert.equal(random("a")(), random("a")());
});

test("a song may have three beats to a bar, and slow down", () => {
  const { notes: three } = inBars(3);
  assert.throws(() => three`1:1 2:1 | 3:3`, /bar line at beat 2/);
  const made = song({ bpm: 120, meter: 3, players: { x: epiano() } }, function* () {
    yield { bars: 2, x: three`1:1 2:1 3:1 | 5:3` };
    yield { bars: 2, pace: [1, 0.5], x: three`1:1 2:1 3:1 | 5:3` };
  });
  const s = perform(made);
  assert.deepEqual(s.at.slice(0, 3), [0, 72000, 144000]);
  // From one pace to half of it, evenly: half as long again over the whole.
  assert.ok(Math.abs(s.at[4] - s.at[2] - 144000 * 1.5) < 3);
  assert.ok(s.at[4] - s.at[3] > s.at[3] - s.at[2]);
  const f = s.events.map((e) => e.f);
  for (const [e, bar] of [[4, 2], [7, 3]]) assert.ok(Math.abs(f[e] - s.at[bar]) < 0.02 * 48000);
});

test("who takes his time to begin after a silence is waited for", () => {
  const slow = { ...epiano(), make: ({ rate }) => { let t = Infinity; return { note() { t = 0; }, run(L, R, from, to) { for (let i = from; i < to; i++, t++) if (t > 0.6 * rate && t < 0.9 * rate) L[i] += 0.3 * Math.sin(i * 0.1); } }; } };
  const made = song({ bpm: 60, players: { x: slow } }, function* () { yield { bars: 2, x: notes`-:4 | 1:4` }; });
  const [L] = played(made, 8);
  assert.ok(rms(L, 223200, 232800) > 0.01);
});

test("a note held where one goes to is heard at once, and the next goes on from it", () => {
  for (const [name, x] of Object.entries({ pad: pad(), gaida: gaida() })) {
    const made = song({ bpm: 60, players: { x } }, function* () { yield { bars: 4, x: notes`1:12 | 2:4` }; });
    const [through, [L]] = [played(made, 14)[0], played(made, 4, 10 * RATE)];
    assert.ok(rms(L, 0, RATE) > 0.7 * rms(through, 10 * RATE, 11 * RATE), name);
  }
});

test("every player can play what its songs ask of it", async () => {
  const L = new Float32Array(128), R = new Float32Array(128);
  const wrong = [];
  for (const { file, numbered } of SONGS) for (let n = 1; n <= (numbered ? 40 : 1); n++) {
    const made = await of(file, n), score = perform(made);
    score.players.forEach((name, p) => {
      // One of each thing it is ever asked for; of a tape, the strokes that are on it.
      const asked = new Map();
      for (const e of score.events) if (e.p === p) {
        if (e.tape) for (const s of e.tape.beat.events) asked.set(`${e.tape.kit} ${s.hit}`, { kit: e.tape.kit, e: { ...e, tape: undefined, hit: s.hit, vel: s.vel, f: 0, n: 4800 } });
        else { const key = `${e.hit ?? ""} ${e.tone ?? ""}`; if (!asked.has(key)) asked.set(key, { e: { ...e, f: 0 } }); }
      }
      for (const [key, { kit, e }] of asked) try {
        const inst = (kit ? drums(kit) : made.players[name]).make({ rate: RATE, bpm: score.bpm });
        inst.ready?.([e]); inst.note(e); inst.run(L, R, 0, 128);
      } catch (why) { wrong.push(`${file} ${n}, ${name}, ${key}: ${why.message}`); }
    });
  }
  assert.deepEqual(wrong, []);
});
