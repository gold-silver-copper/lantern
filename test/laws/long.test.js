// What is longer than a bar, and than a section: lines that run through, and one wobble that breathes for twenty bars.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, notes, rest, song, through } from "../../music/index.js";
import { perform } from "../../music/song.js";
import { written } from "../../music/written.js";
import { Renderer } from "../../engine/render.js";
import { view } from "../../engine/view.js";
import { page } from "../../studio/page.js";
import { acid, drums, organ, reese, wobble } from "../../players/index.js";
import { asks } from "../../players/dsp.js";
import { differ, read } from "../written.js";

const RATE = 48000, BEAT = RATE / 2;
const of = (players, sections, more = {}) => song({ bpm: 120, key: "e minor", players, seed: 5, ...more }, function* () { yield* sections; });
const line = (s, who) => s.events.filter((e) => s.players[e.p] === who);
const mix = (made, seconds, start = 0, score = perform(made)) => { const [L, R] = [0, 1].map(() => new Float32Array(Math.round(seconds * RATE))); new Renderer(score, made, start).fill(L, R); return [L, R]; };
const rms = (x, a, b) => { let e = 0; for (let i = Math.round(a); i < b; i++) e += x[i] ** 2; return Math.sqrt(e / (b - a)); };

test("a note goes whole through sections, and the line goes round at its own length", () => {
  const low = through(notes`1:20 5:10`), s = perform(of({ low: wobble("deep") }, [3, 2, 5, 4].map((bars) => ({ bars, low }))));
  assert.deepEqual(line(s, "low").map((e) => [e.f / BEAT, e.n / BEAT]), [[0, 20], [20, 10], [30, 20], [50, 6]]);
  // As it was: a line that is not said to run is each section's own.
  const own = perform(of({ low: wobble("deep") }, [3, 2].map((bars) => ({ bars, low: notes`1:20` }))));
  assert.deepEqual(line(own, "low").map((e) => [e.f / BEAT, e.n / BEAT]), [[0, 12], [12, 8]]);
});

test("it goes by the song's beat where a section leaves it out, and one like it is another", () => {
  const low = through(notes`1:3 2:3 3:3`), like = through(notes`1:3 2:3 3:3`);
  const s = perform(of({ low: wobble("deep"), d: drums() }, [{ bars: 1, d: hits({ kick: "X---" }) }, { bars: 1, low }, { bars: 1 }, { bars: 2, low }, { bars: 1, low: like }]));
  // (It begins at beat 4; at 12 it is in its third note, that began at 10, and that is struck again there.)
  assert.deepEqual(line(s, "low").map((e) => [e.f / BEAT, e.n / BEAT, e.midi % 12]), [[4, 3, 4], [7, 1, 6], [12, 1, 7], [13, 3, 4], [16, 3, 6], [19, 1, 7], [20, 3, 4], [23, 1, 6]]);
});

test("chords and keys change under it: a note in the air keeps its pitch, the next has theirs", () => {
  const low = through(notes`^1:6`), s = perform(of({ low: wobble("deep") }, [{ bars: 1, over: chords`i`, low }, { bars: 1, over: chords`iv`, low }, { bars: 1, key: "f minor", over: chords`i`, low }]));
  assert.deepEqual(line(s, "low").map((e) => [e.f / BEAT, e.midi % 12]), [[0, 4], [6, 9]]);
  // And chords may run too: five bars of them under sections of two.
  const over = through(chords`i | iv | v | VI | VII`), t = perform(of({ low: wobble("deep") }, [{ bars: 2, over, low: notes`^1:4` }, { bars: 2, over, low: notes`^1:4` }, { bars: 2, over, low: notes`^1:4` }]));
  assert.deepEqual(line(t, "low").map((e) => e.midi % 12), [4, 9, 11, 0, 2, 4]);
});

test("what is held goes with the heat of the sections, without a step, and is still in a gap", () => {
  const low = through(notes`1:32`), players = { low: organ("flute", { room: -60, echo: -60, duck: 0 }) }, plain = { loud: -12 };
  const [L] = mix(of(players, [{ bars: 2, heat: 0.2, low }, { bars: 2, heat: 1, low, gap: 1 }, { bars: 4, heat: 1, low }], { master: plain }), 12);
  const at = (beat, long = 0.5) => rms(L, beat * BEAT, (beat + long) * BEAT);
  assert.ok(at(10) > 1.4 * at(6), `${at(6)} and ${at(10)}`);
  // (Over a beat, and nowhere twice as loud a twentieth of a second on.)
  for (let b = 6; b < 10; b += 0.1) assert.ok(at(b + 0.1, 0.1) < 1.3 * at(b, 0.1), `a step at beat ${b}`);
  assert.ok(at(15.3) < 0.02 * at(13), `${at(15.3)} in the gap`);
  assert.ok(at(17) > 0.7 * at(13), "and it is there again after it");
  const [e] = line(perform(of(players, [{ bars: 2, heat: 0.2, low }, { bars: 2, heat: 1, low }])), "low");
  assert.equal(e.n, 16 * BEAT);
});

test("drums in loops of their own meet the bars elsewhere each time", () => {
  const d = through(hits({ kick: "X----", rim: "--x--" })), s = perform(of({ d: drums() }, [{ bars: 1, d }, { bars: 2, d }]), RATE, { still: true });
  assert.deepEqual(line(s, "d").filter((e) => e.hit === "kick").map((e) => (4 * e.f) / BEAT), Array.from({ length: 10 }, (_, i) => 5 * i));
});

const breath = () => through(notes`1:80`.how({ rate: [4, 1 / 16, 4], glide: [0, -12, 0], open: [-0.3, 0.6] }).curve({ grit: [-0.5, 0.8, 0] }));
const long = (low = breath()) => of({ low: wobble("deep", { room: -60, echo: -60, duck: 0 }) }, [8, 5, 7].map((bars) => ({ bars, heat: 0.8, low })), { bpm: 160 });

/** How far its mouth is open, every 128 frames, from a frame on: as the player says it. */
function mouths(made, seconds, start = 0) {
  const score = perform(made), out = [], it = new Renderer(score, made, start);
  const [L, R] = [new Float32Array(128), new Float32Array(128)];
  for (let i = 0; i < (seconds * RATE) / 128; i++) { it.fill(L, R); out.push(it.strips[0].inst.seen.mouth); }
  return out;
}

test("a wobble's rate goes from four turns a beat to one in sixteen beats and back, in one note", () => {
  const all = mouths(long(), 30), beat = (i) => (i * 128 * 160) / 60 / RATE, tops = [];
  for (let i = 2; i < all.length - 2; i++) if (all[i] > all[i - 1] && all[i] >= all[i + 1] && all[i] > 0.3) tops.push(beat(i));
  // As the curve has it: evenly by octaves, six of them in forty beats; so many turns by a beat.
  const turns = (b) => { const r = Math.log(1 / 64) / 40, half = (4 * (Math.exp(r * 40) - 1)) / r; return b <= 40 ? (4 * (Math.exp(r * b) - 1)) / r : 2 * half - (4 * (Math.exp(r * (80 - b)) - 1)) / r; };
  assert.ok(Math.abs(tops.length - turns(80)) <= 2, `${tops.length} turns, and ${turns(80).toFixed(1)} were asked for`);
  for (const b of tops) if (b > 1 && b < 79) assert.ok(Math.abs(turns(b) % 1 - 0.5) < 0.12, `a mouth is widest at beat ${b.toFixed(2)}, ${turns(b).toFixed(2)} turns on`);
});

test("who comes in the middle of it finds it as it is: the same mouth, and as loud", () => {
  const made = long(), from = Math.round(13.5 * 4 * (60 / 160) * RATE), whole = mouths(made, 26).slice(Math.round(from / 128) + 40), here = mouths(made, 5, from).slice(40);
  for (let i = 0; i < 1500; i += 10) assert.ok(Math.abs(whole[i] - here[i]) < 0.03, `${whole[i]} and ${here[i]}, ${(i * 128) / RATE} s on`);
  const [a] = mix(made, 24), [b] = mix(made, 3, from);
// (Its saws beat against each other from another place: over two seconds that is as good as nothing.)
  const [x, y] = [rms(a, from + RATE / 2, from + 2.5 * RATE), rms(b, RATE / 2, 2.5 * RATE)];
  assert.ok(x / y < 1.4 && y / x < 1.4, `${x} and ${y}`);
});

test("a note slid into goes on with the mouth of the one before, and a ratio stands on each of its rates", () => {
  const two = (rate, more) => mouths(of({ low: wobble("deep", { room: -60, echo: -60 }) }, [{ bars: 4, low: notes(rate).how(more) }]), 7.5);
  const [one, tied] = [two("1:16", { rate: [1.3, 0.4] }), two("1:7~ 1:9", { rate: [1.3, 0.4] })];
  assert.ok(one.every((x, i) => Math.abs(x - tied[i]) < 0.02), "two notes and one breath");
  const stands = two("1:16", { ratio: [2, 1, 1 / 2, 3] }), count = (a, b) => { let n = 0; for (let i = Math.round((a * BEAT) / 128); i < (b * BEAT) / 128 - 1; i++) if (stands[i] > stands[i - 1] && stands[i] >= stands[i + 1] && stands[i] > 0.3) n++; return n; };
  assert.deepEqual([count(0.1, 3.9), count(4.1, 7.9), count(8.1, 11.9)], [8, 4, 2]);
});

test("it glides as far as it is asked, its sub too", () => {
  const made = of({ low: wobble("deep", { room: -60, echo: -60 }) }, [{ bars: 4, low: notes`1':16`.how({ rate: [1], glide: [0, 0, -12, -12] }) }], { master: { loud: -10 } }), [L] = mix(made, 8);
  const [{ midi }] = perform(made).events, f = 440 * 2 ** ((midi - 69) / 12);
  const sine = (hertz, a, b) => { let [c, s] = [0, 0]; for (let i = a; i < b; i++) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - a)) / (b - a)), w = (2 * Math.PI * hertz * i) / RATE; c += L[i] * h * Math.cos(w); s += L[i] * h * Math.sin(w); } return Math.hypot(c, s); };
  const [a, b, c, d] = [RATE, 2.4 * RATE, 5.8 * RATE, 7.2 * RATE];
  assert.ok(sine(f, a, b) > 10 * sine(f / 2, a, b), "it begins where it is written");
  assert.ok(sine(f / 2, c, d) > 3 * sine(0.53 * f, c, d) && sine(f / 2, c, d) > 3 * sine(f, c, d), "and ends an octave under it");
});

test("a reese and an acid line glide too, and come where they are sent", () => {
  for (const [name, who] of Object.entries({ reese: reese({ room: -60, echo: -60, detune: 0 }), acid: acid({ room: -60, echo: -60 }) })) {
    const made = of({ low: who }, [{ bars: 4, low: notes`1:16`.how({ glide: [0, 0, 12, 12] }) }], { master: { loud: -10 } }), [L] = mix(made, 8), [{ midi }] = perform(made).events, f = 440 * 2 ** ((midi - 69) / 12);
    const sine = (hertz, a, b) => { let [c, s] = [0, 0]; for (let i = a * RATE; i < b * RATE; i++) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i / RATE - a)) / (b - a)), w = (2 * Math.PI * hertz * i) / RATE; c += L[i] * h * Math.cos(w); s += L[i] * h * Math.sin(w); } return Math.hypot(c, s); };
    assert.ok(sine(f, 1, 2) > 10 * sine(f * 1.06, 1, 2) && sine(2 * f, 6, 7) > 10 * sine(f, 6, 7), name);
  }
});

test("a curve goes through its points without a corner, and never past them", () => {
  const points = [-0.8, 0.2, 0.9, 0.9, -0.4, 0], g = { points, from: 0, to: 1, smooth: true }, at = (x) => asks(g, x);
  points.forEach((y, i) => assert.ok(Math.abs(at(i / 5) - y) < 1e-9));
  for (let i = 0; i < 1000; i++) { const x = i / 1000, k = Math.min(4, Math.floor(5 * x)), [low, high] = [points[k], points[k + 1]].sort((a, b) => a - b); assert.ok(at(x) >= low - 1e-9 && at(x) <= high + 1e-9, `${x}`); }
  // (As steep on one side of a point as on the other.)
  for (let i = 1; i < 5; i++) { const x = i / 5, d = 1e-5; assert.ok(Math.abs((at(x + d) - at(x)) - (at(x) - at(x - d))) < 1e-7, `a corner at point ${i + 1}`); }
});

test("one kind turns into others, and at each it is that kind", () => {
  const strip = { room: -60, echo: -60, sub: 0 }, say = (player, how) => mix(of({ low: player }, [{ bars: 2, low: notes`1:8*1`.how(how) }], { master: { loud: -10 } }), 3.5)[0];
  const plain = say(wobble("deep", strip), {}), first = say(wobble("deep", { ...strip, into: ["yoi", "tear"] }), { into: [0] });
  assert.ok(plain.every((x, i) => Math.abs(x - first[i]) < 1e-6), "nought is the first");
  const edge = (x) => { let [d, s] = [0, 0]; for (let i = RATE; i < 3 * RATE; i++) { d += (x[i] - x[i - 1]) ** 2; s += x[i] ** 2; } return Math.sqrt(d / s); };
  const last = say(wobble("deep", { ...strip, into: ["yoi", "tear"] }), { into: [2] });
  assert.ok(edge(last) > 2 * edge(plain), `${edge(plain)} and ${edge(last)}`);
  for (const bad of [{ rate: [0] }, { rate: [13] }, { glide: [-30] }, { into: [1] }]) assert.throws(() => say(wobble("deep", strip), bad), /a wobble's/);
});

test("it is lit as long as it sounds, on every page it is held into", () => {
  const score = view(perform(long()));
  for (const i of [0, 1, 2]) assert.match(page(score, i).lines.map((l) => l.map((x) => x.text).join("")).join("\n"), /1:80/, `page ${i + 1}`);
  const end = score.at.at(-1);
  for (const [f, n] of score.lit) assert.ok(Math.abs(f + n - end) < 2);
});

test("written out and read again it is the same song, and runs on", async () => {
  const low = breath(), d = through(hits({ kick: "X----", rim: "--x--" })), over = through(chords`i | iv | v`);
  const made = of({ low: wobble("deep", { into: "yoi" }), x: organ("flute"), d: drums() }, [{ bars: 8, low, over, x: over }, { bars: 5, low, d, over, heat: 1 }, { bars: 1 }, { bars: 7, low, d, x: rest(4) }]);
  const text = written(made);
  assert.match(text, /const low = through\(notes`1:80`/);
  assert.equal(differ(perform(made), perform(await read(text))), "", text);
});
