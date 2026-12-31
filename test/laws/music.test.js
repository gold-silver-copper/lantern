// What has to be true of every song and player, whatever it sounds like.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { q } from "../../music/time.js";
import { chords, hits, inBars, join, notes, rest, stack, tape, through } from "../../music/phrase.js";
import { perform, song, write } from "../../music/song.js";
import { random } from "../../music/random.js";
import { SONGS } from "../../songs/index.js";
import { parallels, sounding } from "../../music/counterpoint.js";
import { bass, clean, drums, epiano, gaida, guitar, lead, organ, pad, pluck, reese, strings, sub808, voice, wobble } from "../../players/index.js";
import { Renderer } from "../../engine/render.js";
import { sources } from "../../studio/host.js";
import { view } from "../../engine/view.js";

const GENRES = SONGS.map((s) => s.file);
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
    const lines = s.players.map((_, p) => s.events.filter((e) => e.p === p).map((e) => ({ at: beat(e.f), long: beat(e.f + e.n) - beat(e.f), midi: Math.round(e.midi) })));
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
    // Clipping mixes the stiff string’s partials into the fundamental. Fit the next two together instead.
    const want = 440 * 2 ** (p.octave - 4), torn = name === "riff" || name === "guitar lead", partials = torn ? [2, 3] : [1];
    let [best, at] = [0, 0];
    for (let c = -60; c <= 60; c += 2) {
      let power = 0;
      for (const k of partials) {
        const w = (2 * Math.PI * k * want * 2 ** (c / 1200)) / RATE;
        let [a, b] = [0, 0];
        for (let i = 12000; i < 84000; i++) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - 12000)) / 72000); a += L[i] * Math.cos(w * i) * h; b += L[i] * Math.sin(w * i) * h; }
        power += a * a + b * b;
      }
      if (power > best) [best, at] = [power, c];
    }
    assert.ok(Math.abs(at) <= (torn ? 6 : 10), `${name} is ${at} cents off`);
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

test("no file needs itself by way of others: the page makes each from those it needs, and would never begin", async () => {
  const files = await sources((path) => readFile(new URL(`../../${path}`, import.meta.url), "utf8")), done = new Set();
  const made = (path, way = []) => {
    assert.ok(!way.includes(path), [...way, path].join(" needs "));
    if (done.has(path)) return;
    for (const [, to] of files[path].matchAll(/^\s*(?:import|export)\b[^"';]*?\bfrom\s*["'](\.[^"']+)["']/gm)) made(new URL(to, `http://x/${path}`).pathname.slice(1), [...way, path]);
    done.add(path);
  };
  for (const path of Object.keys(files)) made(path);
});

/**
 * How far each section but the first is, gone to, from the same played to: two seconds from where it begins, dB, on both sides, the nearest first. (One place says
 * little: who holds a note together beats from another point. The middle of them all does.) `before`: how many seconds are played unheard; `gone` is the song as it is gone to.
 */
function astray(made, { score = perform(made), before, gone = made } = {}) {
  const played = new Renderer(score, made), off = [];
  let at = 0;
  for (const { f, n } of score.sections.slice(1)) {
    const long = Math.min(n, 2 * RATE), [here, there] = [0, 1].map(() => [new Float32Array(long), new Float32Array(long)]);
    played.fill(new Float32Array(f - at), new Float32Array(f - at)); played.fill(...here); at = f + long;
    new Renderer(score, gone, f, null, before).fill(...there);
    // (What is silent both ways says nothing.)
    here.forEach((x, side) => { const [a, b] = [rms(x), rms(there[side])]; if (Math.max(a, b) > 1e-4) off.push(Math.abs(20 * Math.log10(Math.max(b, 1e-6) / Math.max(a, 1e-6)))); });
  }
  return off.sort((a, b) => a - b);
}
const NEAR = 1, middle = (off) => off[off.length >> 1];

test("a place gone to sounds as when it is played to", () => Promise.all(GENRES.map(async (g) => {
  const off = astray(await of(g, 3));
  assert.ok(middle(off) < NEAR, `${g}: ${off.map((x) => x.toFixed(1)).join(", ")} dB`);
})));

test("and it would be found if it did not: a room that is not carried over, a chord that everybody plays", () => {
  // Each section begins with nothing but what the room still has of the one before.
  const hall = song({ bpm: 60, seed: 1, players: { x: organ("flute", { room: -3 }) }, master: { room: 5, size: 1.5 } }, function* () { for (let i = 0; i < 5; i++) yield { bars: 1, x: notes`-:3 1+3+5:1` }; });
  assert.ok(middle(astray(hall)) < NEAR, `${astray(hall)}`);
  assert.ok(middle(astray(hall, { before: 0 })) > NEAR, `without the room: ${astray(hall, { before: 0 })}`);
  // Who comes into a held chord and does not know that it is one: five play each of its four notes, where they shared them.
  const held = through(notes`1+3+5+8:16`), all = song({ bpm: 60, seed: 1, players: { x: strings("violin", { players: 5, room: -60, echo: -60 }) } }, function* () { for (let i = 0; i < 4; i++) yield { bars: 1, x: held }; }), { x } = all.players;
  const forgets = { ...all, players: { x: { ...x, make: (time) => { const it = x.make(time); return { ready: (events, from) => it.ready(events, from), note: (e) => it.note(e.whole ? { ...e, whole: undefined } : e), run: (L, R, from, to) => it.run(L, R, from, to) }; } } } };
  assert.ok(middle(astray(all, { gone: forgets })) > NEAR, `all of them on each note: ${astray(all, { gone: forgets })}`);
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
  for (const { file } of SONGS) for (let n = 1; n <= 40; n++) {
    const made = await of(file, n), score = perform(made);
    score.players.forEach((name, p) => {
      // One of each thing it is ever asked for; of a tape, what is on it, and of a copy what is on the tape it is made from.
      const asked = new Map(), known = new Set();
      const hear = (e, who, whose) => {
        const { tape } = e;
        if (!tape) { const key = `${whose}${e.hit ?? ""} ${e.tone ?? ""}`; if (!asked.has(key)) asked.set(key, { who, e: { ...e, f: 0, ...(whose && { n: 4800 }) } }); return; }
        if (known.has(tape)) return;
        known.add(tape);
        if (tape.kit) for (const s of tape.beat.events) hear({ ...e, tape: undefined, hit: s.hit, vel: s.vel }, drums(tape.kit), `${tape.kit} `);
        else for (const s of tape.events) hear(s, tape.player, `on tape ${known.size}: `);
      };
      for (const e of score.events) if (e.p === p) hear(e, made.players[name], "");
      for (const [key, { who, e }] of asked) try {
        const inst = who.make({ rate: RATE, bpm: score.bpm });
        inst.ready?.([e]); inst.note(e); inst.run(L, R, 0, 128);
      } catch (why) { wrong.push(`${file} ${n}, ${name}, ${key}: ${why.message}`); }
    });
  }
  assert.deepEqual(wrong, []);
});

test("a bass slides into the next note and does not strike it again, unless there is a hole between", () => {
  // How much there is over 900 Hz just as the second note begins: the click and the drop in pitch of a stroke.
  const struck = (slide, hole = 0) => {
    const inst = sub808().make({ rate: 48000, bpm: 140 }), L = new Float32Array(48000), R = new Float32Array(48000), at = 19200;
    inst.note({ midi: 33, n: at, vel: 0.9, heat: 0.8, slide }); inst.run(L, R, 0, at + hole);
    inst.note({ midi: 40, n: 20000, vel: 0.9, heat: 0.8 }); inst.run(L, R, at + hole, 48000);
    let turns = 0;
    for (let i = at + hole + 1; i < at + hole + 960; i++) if (L[i - 1] < 0 && L[i] >= 0) turns++;
    return turns;
  };
  // (Sixty-odd turns a second are one in twenty milliseconds; a stroke begins more than an octave higher.)
  assert.ok(struck(true) <= 2, `${struck(true)} turns in what should be a slide`);
  assert.ok(Math.abs(struck(true, 2400) - struck(false, 2400)) < 1, "after a hole it is a stroke like any other");
});
