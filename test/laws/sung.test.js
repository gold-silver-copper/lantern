// What has to be true of those who sing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { notes } from "../../music/phrase.js";
import { perform, song } from "../../music/song.js";
import { Svf, filters, pass } from "../../players/dsp.js";
import { SHAPES, choir, monks, pulses, saw, says, scream, shout, singer, talkbox, theremin, voice, witch } from "../../players/sung.js";
import { iaccHi, partialSpread } from "../lab/ensemble.js";

const RATE = 48000;
/** `events` of `[seconds, seconds long, midi, more]`, played dry. */
function plays(of, events, seconds) {
  const inst = of.make({ rate: RATE, bpm: 120 });
  const all = events.map(([at, long, midi, more]) => ({ f: Math.round(at * RATE), n: Math.round(long * RATE), midi, vel: 0.75, heat: 0.7, ...more }));
  inst.ready?.(all);
  const n = Math.round(seconds * RATE), L = new Float32Array(n), R = new Float32Array(n);
  let next = 0;
  for (let i = 0; i < n;) {
    while (next < all.length && all[next].f <= i) inst.note(all[next++]);
    const to = Math.min(n, (Math.floor(i / 128) + 1) * 128, all[next]?.f ?? n);
    inst.run(L, R, i, to);
    i = to;
  }
  return [L, R];
}
const rms = (x, a, b) => { let s = 0; for (let i = Math.round(a * RATE); i < Math.round(b * RATE); i++) s += x[i] * x[i]; return Math.sqrt(s / ((b - a) * RATE)); };
/** Cents off a pitch, by the strongest of sines near it. */
function cents(x, midi, a, b, far = 60) {
  const want = 440 * 2 ** ((midi - 69) / 12), from = Math.round(a * RATE), n = Math.round((b - a) * RATE);
  let [best, at] = [0, 0];
  for (let c = -far; c <= far; c += 2) {
    const w = (2 * Math.PI * want * 2 ** (c / 1200)) / RATE;
    let [p, q] = [0, 0];
    for (let i = 0; i < n; i++) { const h = x[from + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)); p += h * Math.cos(w * i); q += h * Math.sin(w * i); }
    if (p * p + q * q > best) [best, at] = [p * p + q * q, c];
  }
  assert.ok(best > 0, `nothing sounds on ${midi}`);
  return at;
}
const ALL = {
  soprano: [singer("soprano"), 72], alto: [singer("alto"), 62], tenor: [singer("tenor"), 60], bass: [singer("bass"), 45], treble: [singer("treble"), 74], choir: [choir(), 60], monks: [monks(), 41], witch: [witch(), 64],
  shriek: [scream("shriek"), 76], fry: [scream("fry"), 69], howl: [scream("howl"), 62], growl: [scream("growl"), 55], shout: [shout("hey"), 52], voice: [voice("ah"), 64], "small choir": [voice("oo", { choir: true }), 64], talkbox: [talkbox(), 52], theremin: [theremin(), 69], saw: [saw(), 76],
};

test("everyone is heard, is a number, is not too loud, and is silent when done", () => {
  for (const [name, [of, midi]] of Object.entries(ALL)) {
    const [L, R] = plays(of, [[0, 0.8, midi], [0.8, 0.5, midi + 2], [1.6, 0.1, midi - 3, { vel: 1 }]], 5);
    for (let i = 0; i < L.length; i++) if (!(Math.abs(L[i]) < 6 && Math.abs(R[i]) < 6)) assert.fail(`${name}: ${L[i]}, ${R[i]} at ${i}`);
    assert.ok(rms(L, 0.3, 0.8) > 0.01, `${name} is not heard`);
    assert.equal(rms(L, 4.9, 5), 0, `${name} still sounds`);
  }
});

test("the same notes are the same sound, and the same note again is not", () => {
  for (const [name, [of, midi]] of Object.entries(ALL)) {
    const score = [[0, 0.4, midi], [1.5, 0.4, midi]];
    const [[a], [b]] = [plays(of, score, 2.4), plays(of, score, 2.4)];
    assert.deepEqual(a, b, name);
    if (name === "theremin") continue;
    let far = 0;
    for (let i = 0; i < 0.4 * RATE; i++) far += (a[i] - a[i + 1.5 * RATE]) ** 2;
    assert.ok(Math.sqrt(far / (0.4 * RATE)) > 0.05 * rms(a, 0, 0.4), `${name} sings a note twice the same`);
  }
});

test("they are in tune over their range", () => {
  for (const [type, notes] of Object.entries({ soprano: [60, 70, 81], alto: [55, 65, 76], tenor: [48, 58, 69], bass: [38, 48, 62], treble: [60, 72, 81] })) for (const midi of notes) {
    const [x] = plays(singer(type, { vibrato: 0 }), [[0, 2.2, midi]], 2.2);
    const off = cents(x, midi, 0.7, 2.1);
    assert.ok(Math.abs(off) <= 6, `${type} is ${off} cents off on ${midi}`);
  }
});

test("harder is louder, and rings more: of the whole, more lies at 2.4 to 4.5 kHz", () => {
  // (From pp to forte, of real singers: men 2.8 to 13.8 dB, half of them over 6; women 6 low down and 1 to 2 high up.)
  const ring = (x) => { const [h, l] = [new Svf(RATE), new Svf(RATE)]; h.set(2400); l.set(4500); let [s, d] = [0, 0]; for (let i = 0; i < x.length; i++) { h.run(x[i]); l.run(h.high); if (i > 0.5 * RATE) { s += x[i] ** 2; d += l.low ** 2; } } return 10 * Math.log10(d / s); };
  for (const [type, midi, more] of [["soprano", 67, 1], ["soprano", 77, 1], ["alto", 60, 4], ["tenor", 60, 2.8], ["bass", 48, 2.8]]) {
    const [soft, hard] = [0.25, 0.9].map((vel) => plays(singer(type), [[0, 1.5, midi, { vel }]], 1.5)[0]);
    assert.ok(rms(hard, 0.5, 1.4) > 2.5 * rms(soft, 0.5, 1.4), `${type}: louder`);
    assert.ok(ring(hard) > ring(soft) + more, `${type} on ${midi}: ${ring(soft)} to ${ring(hard)} dB`);
  }
});

test("a line in one breath has no hole in it, and one with rests has", () => {
  const x = plays(singer("soprano"), [[0, 0.5, 69], [0.5, 0.5, 71], [1, 0.8, 72]], 2)[0];
  for (const at of [0.5, 1]) for (let d = -0.06; d < 0.1; d += 0.02) assert.ok(rms(x, at + d, at + d + 0.02) > 0.25 * rms(x, 0.2, 1.6), `a hole at ${at + d}`);
  const y = plays(singer("soprano"), [[0, 0.5, 69], [1.1, 0.5, 71]], 2)[0];
  assert.ok(rms(y, 1, 1.1) < 0.01 * rms(y, 0.2, 0.5));
});

test("nothing clicks: no step stands out of what is round it", () => {
  // (What lies over 12 kHz, a millisecond at a time, against its neighbours.)
  for (const name of ["soprano", "bass", "choir", "theremin", "saw", "talkbox"]) {
    const [of, midi] = ALL[name];
    const [x] = plays(of, [[0, 0.7, midi], [0.7, 0.6, midi + 4], [1.3, 0.5, midi - 1]], 2.6);
    let worst = 0;
    for (let i = 2; i < x.length; i++) worst = Math.max(worst, Math.abs(x[i] - 2 * x[i - 1] + x[i - 2]));
    const starts = [0, 0.7, 1.3, 1.8].map((s) => { let m = 0; for (let i = Math.max(2, (s - 0.004) * RATE | 0); i < (s + 0.004) * RATE; i++) m = Math.max(m, Math.abs(x[i] - 2 * x[i - 1] + x[i - 2])); return m; });
    assert.ok(Math.max(...starts) <= worst * 1.0001 && starts[0] < worst * 0.5, `${name}: ${starts} of ${worst}`);
  }
});

test("a word is read, or refused", () => {
  assert.deepEqual(says("ma"), [{ on: ["m"], vowels: ["a"], off: [] }]);
  assert.equal(says("rewind").length, 2);
  assert.equal(says("sha")[0].on[0], "S");
  assert.deepEqual(["who", "two", "low", "stay", "down"].map((word) => says(word)[0].vowels.join("")), ["u", "u", "ou", "ei", "au"]);
  assert.equal(says("q"), null);
  assert.throws(() => singer("tenor", { words: ["q"] }).make({ rate: RATE, bpm: 120 }), /sing "q"/);
  assert.throws(() => singer("baritone"), /no singer "baritone"/);
  assert.throws(() => scream("moan"), /no scream "moan"/);
  assert.throws(() => voice("uh"), /no vowel "uh"/);
});

test("words go round note by note, a slide keeps its syllable, a chord says one", () => {
  const inst = singer("alto", { words: ["ma", "ri", "a"] }).make({ rate: RATE, bpm: 120 });
  const e = [0, 1, 2, 3].map((k) => ({ f: k * 4800, n: 4800, midi: 60 + k, vel: 0.7, slide: k === 0 }));
  inst.ready([...e, { ...e[3], midi: 67 }]);
  assert.deepEqual(e.map((x) => inst.score.get(`${x.f + x.n} ${x.midi}`).said[0].vowels[0]), ["a", "a", "i", "a"]);
});

test("over notes slid into one another a syllable begins once and ends once, and each syllable is sung", () => {
  // (An s lies nearly all over 6 kHz. How much of it there is: against the same notes sung on a vowel alone.)
  const over = (words, ...more) => {
    const [x, plain] = [words, ["a"]].map((words) => plays(singer("alto", { words }), more, 2)[0]);
    const high = (y, a, b) => { const f = new Svf(RATE, 6000); return rms(Float32Array.from(y, (v) => { f.run(v); return f.high; }), a, b); };
    return { x, plain, s: (a, b) => high(x, a, b) / high(plain, a, b) };
  };
  const once = over(["sas"], [0, 0.5, 62, { slide: true }], [0.5, 0.5, 64, { slide: true }], [1, 0.6, 65]);
  const [begins, first, second, ends] = [[0, 0.1], [0.38, 0.62], [0.88, 1.12], [1.5, 1.6]].map((at) => once.s(...at));
  const what = `an s against none: ${[begins, first, second, ends].map((v) => v.toFixed(1))}`;
  assert.ok(begins > 2 && ends > 2 && first < 1.5 && second < 1.5, what);
  const two = over(["ma", "sa"], [0, 0.5, 62], [0.5, 0.5, 64, { slide: true }], [1, 0.5, 65]);
  assert.ok(two.s(0.4, 0.5) > 2, "the second syllable is not begun");
  assert.ok(rms(two.x, 0.65, 0.95) > 0.6 * rms(two.plain, 0.65, 0.95), "the second syllable stays on its consonant");
});

test("who jumps into a held chord hears the word it was on, and all of it on the same", () => {
  const inst = choir({ words: ["mo", "ri", "sa"] }).make({ rate: RATE, bpm: 120 }), at = 2 * RATE, said = [];
  const chord = (f, n, ...midis) => midis.map((midi) => ({ f, n, midi, vel: 0.7 })), held = chord(RATE, 2 * RATE, 62, 69);
  inst.ready([...chord(0, RATE, 60, 67), ...held, ...chord(3 * RATE, RATE, 60)]);
  for (const who of inst.people) who.sing = (_, syllables) => said.push(syllables.map(({ on, vowels }) => [...on, ...vowels].join("")).join());
  for (const e of held) inst.note({ ...e, f: at, n: e.f + e.n - at });
  assert.deepEqual(said, new Array(6).fill("i"));
});


test("a double vowel is held on its first half and turns at the end, however long the note", () => {
  // (From o to u a mouth shuts: what lies over 600 Hz goes.)
  const x = plays(singer("tenor", { words: ["go"], vibrato: 0 }), [[0, 3, 50]], 3)[0], s = new Svf(RATE, 600), y = Float32Array.from(x, (v) => { s.run(v); return s.high; });
  const [early, late, end] = [[0.6, 0.9], [2, 2.4], [2.93, 2.99]].map(([a, b]) => rms(y, a, b) / rms(x, a, b));
  assert.ok(Math.abs(late / early - 1) < 0.25 && end < 0.8 * late, `${early}, ${late}, ${end}`);
});

// (A howl is torn, and still has a note.)
test("a whisper has no pitch, whoever whispers", () => {
  for (const of of [singer("alto"), choir(), scream("howl")]) {
    const peak = (more) => { const [x] = plays(of, [[0, 1.2, 60, { vel: 0.8, ...more }]], 1.2); let best = 0; for (let lag = 150; lag < 220; lag++) { let [s, a] = [0, 0]; for (let i = 24000; i < 48000; i++) { s += x[i] * x[i + lag]; a += x[i] ** 2; } best = Math.max(best, s / a); } return best; };
    const [whispered, sung] = [peak({ tone: "whisper" }), peak({})];
    assert.ok(whispered < 0.6 && sung > 0.65, `it repeats itself: whispered ${whispered}, sung ${sung}`);
  }
});

test("a long scream lives: it is never the same for long, and is spent at its end", () => {
  for (const [kind, midi] of [["shriek", 76], ["fry", 69], ["howl", 64], ["growl", 60]]) {
    const [x] = plays(scream(kind), [[0, 5, midi]], 5.5);
    const level = Array.from({ length: 20 }, (_, i) => rms(x, 0.25 * i, 0.25 * (i + 1)));
    const top = Math.max(...level);
    assert.ok(level.indexOf(top) > 2 && level.indexOf(top) < 17, `${kind} is loudest at ${level.indexOf(top) / 4} s`);
    assert.ok(level[19] < 0.8 * top && level[19] > 0.05 * top, `${kind} ends at ${level[19] / top}`);
  }
});

test("no two screams are alike by seed, and each kind has a throat of its own", () => {
  for (const [kind, midi] of [["shriek", 76], ["fry", 69], ["howl", 62], ["growl", 43]]) {
    const [a] = plays(scream(kind, { seed: 11 }), [[0, 1.2, midi]], 1.4);
    const [b] = plays(scream(kind, { seed: 29 }), [[0, 1.2, midi]], 1.4);
    let far = 0;
    for (let i = Math.round(0.2 * RATE); i < Math.round(1.1 * RATE); i++) far += (a[i] - b[i]) ** 2;
    assert.ok(Math.sqrt(far / (0.9 * RATE)) > 0.25 * rms(a, 0.2, 1.1), `${kind} does not vary by seed`);
  }
  const tilt = (kind, midi) => {
    const [x] = plays(scream(kind), [[0, 1.2, midi]], 1.4), [lo, hi] = [new Svf(RATE, 700), new Svf(RATE, 2000)];
    let [l, h] = [0, 0];
    for (let i = Math.round(0.3 * RATE); i < Math.round(1.1 * RATE); i++) { lo.run(x[i]); hi.run(x[i]); l += lo.low ** 2; h += hi.high ** 2; }
    return 10 * Math.log10((h + 1e-12) / (l + 1e-12));
  };
  const [shriek, fry, growl] = [tilt("shriek", 76), tilt("fry", 69), tilt("growl", 43)];
  assert.ok(shriek > growl + 6 && fry > growl + 4, `throats too close: shriek ${shriek.toFixed(1)}, fry ${fry.toFixed(1)}, growl ${growl.toFixed(1)} dB`);
});

test("a scream shapes its vowels and keeps its consonants clear", () => {
  const mid = (vowel) => {
    const [x] = plays(scream("fry", { vowel }), [[0, 1.2, 64]], 1.4), [h, l] = [new Svf(RATE, 1400), new Svf(RATE, 3000)];
    let [all, band] = [0, 0];
    for (let i = Math.round(0.3 * RATE); i < Math.round(1.1 * RATE); i++) { h.run(x[i]); l.run(h.high); all += x[i] ** 2; band += l.low ** 2; }
    return Math.sqrt(band / (all + 1e-12));
  };
  assert.ok(mid("i") > mid("u") * 1.3, `vowels flattened: i ${mid("i").toFixed(3)}, u ${mid("u").toFixed(3)}`);
  const high = (of) => { const [x] = plays(of, [[0, 0.8, 48]], 1), f = new Svf(RATE, 5500); return rms(Float32Array.from(x, (v) => { f.run(v); return f.high; }), 0.01, 0.09); };
  const [withS, plain] = [high(scream("growl", { words: ["sas"] })), high(scream("growl", { vowel: "a" }))];
  assert.ok(withS > plain * 1.5, `consonant s lost in growl: ${withS.toFixed(4)} vs ${plain.toFixed(4)}`);
});

test("a gesture leaves a voice in tune, but for the one that is there to take it off", () => {
  const of = singer("alto", { vibrato: 0 }), sung = (name, v) => plays(of, [[0, 2.2, 64, { how: { [name]: { points: [v], from: 0, to: 1 } } }]], 2.2)[0];
  for (const name of ["force", "bright", "open", "air", "grit"]) for (const v of [-1, 1]) {
    const off = cents(sung(name, v), 64, 0.7, 2.1);
    assert.ok(Math.abs(off) <= 6, `${name} ${v}: ${off} cents`);
  }
  for (const v of [-1, 1]) assert.ok(Math.abs(cents(sung("pitch", v), 64 + 2 * v, 0.7, 2.1)) <= 6);
});

test("a jaw that shuts hums, breath takes the tone's place, and one who is not to rock does not", () => {
  const sung = (how, own = {}) => plays(singer("soprano", own), [[0, 2.4, 67, { how: Object.fromEntries(Object.entries(how).map(([name, v]) => [name, { points: [v], from: 0, to: 1 }])) }]], 2.4)[0];
  const over = (x, f) => { const s = new Svf(RATE, f); return rms(Float32Array.from(x, (v) => { s.run(v); return s.high; }), 1, 2.2) / rms(x, 1, 2.2); };
  const plain = sung({});
  const [shut, open] = [over(sung({ open: -1 }), 1500), over(plain, 1500)];
  assert.ok(shut < 0.5 * open, `over 1500 Hz: ${shut} shut, ${open} open`);
  // (Breath does not repeat itself: how much of what lies over 2.5 kHz is not there again a period later, twentieth by twentieth of a second.)
  const breath = (how) => {
    const s = new Svf(RATE, 2500), x = Float32Array.from(sung(how, { vibrato: 0 }), (v) => { s.run(v); return s.high; }), n = RATE / 20, period = RATE / (440 * 2 ** (-2 / 12));
    const again = (from, lag) => { let [ab, aa, bb] = [0, 0, 0]; for (let i = from; i < from + n; i++) { ab += x[i] * x[i + lag]; aa += x[i] ** 2; bb += x[i + lag] ** 2; } return ab / Math.sqrt(aa * bb); };
    const all = Array.from({ length: 20 }, (_, k) => 1 - Math.max(...[-2, -1, 0, 1, 2, 3].map((d) => again(RATE + k * n, Math.floor(period) + d))));
    return all.reduce((a, b) => a + b, 0) / all.length;
  };
  const [pressed, usual, airy] = [-1, 0, 1].map((air) => breath({ air }));
  assert.ok(airy > 3 * usual && pressed < airy / 5, `of the top is breath: ${pressed}, ${usual}, ${airy}`);
  // (A voice that swings is seldom on its note: the strongest sine at one pitch is much less than all of it.)
  const still = (x) => { let [p, q] = [0, 0]; const w = (2 * Math.PI * 440 * 2 ** (-2 / 12)) / RATE; for (let i = RATE; i < 2 * RATE; i++) { p += x[i] * Math.cos(w * i); q += x[i] * Math.sin(w * i); } return Math.hypot(p, q) / RATE / rms(x, 1, 2); };
  assert.ok(still(sung({ rock: -1 })) > 1.3 * still(plain));
});

/** How strong it is at each Hz from `low` to `high`, over a second from `at`. */
const lines = (x, low, high, at) => Array.from({ length: Math.ceil(high - low) }, (_, k) => { let [p, q] = [0, 0]; const w = (2 * Math.PI * (low + k)) / RATE; for (let i = 0; i < RATE; i++) { const h = x[Math.round(at * RATE) + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / RATE)); p += h * Math.cos(w * i); q += h * Math.sin(w * i); } return p * p + q * q; });
const sum = (all) => all.reduce((a, b) => a + b, 0);
const asked = (name, v) => ({ how: { [name]: { points: [v], from: 0, to: 1 } } });

test("those who sing together come closer than people do, or go apart into a cloud", () => {
  // (How much of what lies within four semitones of the note lies within a third of one.)
  const f = 440 * 2 ** (-5 / 12), close = (v) => { const [x] = plays(choir({ parts: ["alto"], singers: 6 }), [[0, 3, 64, asked("apart", v)]], 3); return sum(lines(x, f / 1.02, f * 1.02, 1.6)) / sum(lines(x, f / 1.26, f * 1.26, 1.6)); };
  const [cloud, people, one] = [close(1), close(0), close(-1)];
  assert.ok(cloud < 0.5 * people && people < one, `${cloud}, ${people}, ${one}`);
});

test("a voice asked to breaks upward once, and is back", () => {
  // (Ten semitones up is where a held note has nothing: between its first partial and its second.)
  const f = 440 * 2 ** (-5 / 12), up = f * 2 ** (10 / 12);
  const there = (v, at) => { const [x] = plays(singer("alto", { vibrato: 0 }), [[0, 2.6, 64, asked("cracks", v)]], 2.6); return sum(lines(x, up - 25, up + 25, at)) / sum(lines(x, f - 25, f + 25, at)); };
  assert.ok(there(1, 0) > 10 * there(-1, 0), "it does not break");
  assert.ok(there(1, 1.2) < 3 * there(-1, 1.2), "it does not come back");
});

test("whoever sings softly is still heard when asked for less, of one thing or of all at once", () => {
  const loud = (of, midi, how) => 20 * Math.log10(rms(plays(of, [[0, 1.4, midi, { vel: 0.4, how: Object.fromEntries(Object.entries(how).map(([name, v]) => [name, { points: [v], from: 0, to: 1 }])) }]], 1.5)[0], 0.4, 1.3));
  // (All that a calm note may be asked for by one who aches.)
  const calm = { force: -0.5, rock: -1, bright: -0.6, air: 0.6, open: -0.7 }, told = [];
  for (const [name, [of, midi]] of Object.entries(ALL)) {
    const plain = loud(of, midi, {}), can = Object.keys(of.can);
    for (const g of can) { const less = plain - loud(of, midi, { [g]: -0.5 }); if (less > 8) told.push(`${name}, ${g}: ${less.toFixed(1)} dB`); }
    const less = plain - loud(of, midi, Object.fromEntries(Object.entries(calm).filter(([g]) => can.includes(g))));
    if (less > 14) told.push(`${name}, all at once: ${less.toFixed(1)} dB`);
  }
  assert.deepEqual(told, []);
});

test("the folds' pulse has the slope it is said to have", () => {
  // (The first partial over the second is 11.1 Rd - 7.6 dB: said to be Fant's, 1995, which we could not open.)
  pulses().forEach((tables, k) => {
    const x = tables.at(-1), at = (h) => { let [a, b] = [0, 0]; for (let i = 0; i < 2048; i++) { a += x[i] * Math.cos((2 * Math.PI * h * i) / 2048); b += x[i] * Math.sin((2 * Math.PI * h * i) / 2048); } return Math.hypot(a, b); };
    if (SHAPES[k] <= 1.8) assert.ok(Math.abs(20 * Math.log10(at(1) / at(2)) - (11.1 * SHAPES[k] - 7.6)) < 1.2);
  });
});

test("whoever breathes or whispers keeps an even level over midi 48 to 76", () => {
  const sweep = (of, more = {}) => {
    const levels = [];
    for (let midi = 48; midi <= 76; midi += 2) {
      const [x] = plays(of, [[0, 1, midi, { vel: 0.75, ...more }]], 1.1);
      levels.push(20 * Math.log10(rms(x, 0.3, 0.95) + 1e-12));
    }
    return levels;
  };
  for (const [name, of, more] of [
    ["witch", witch(), {}],
    ["witch i", witch({ vowel: "i" }), {}],
    ["witch voiced", witch({ voiced: 0.6 }), {}],
    ["alto air", singer("alto", { vibrato: 0 }), asked("air", 1)],
    ["alto whisper", singer("alto", { vibrato: 0 }), { tone: "whisper" }],
  ]) {
    const dbs = sweep(of, more);
    for (let i = 1; i < dbs.length; i++) assert.ok(Math.abs(dbs[i] - dbs[i - 1]) <= 6, `${name}: jump ${(dbs[i] - dbs[i - 1]).toFixed(1)} dB into midi ${48 + 2 * i}`);
    assert.ok(Math.max(...dbs) - Math.min(...dbs) <= 8, `${name}: spread ${(Math.max(...dbs) - Math.min(...dbs)).toFixed(1)} dB`);
  }
});

test("nobody gets louder for being sent over his range: a cut voice is as loud on each vowel from midi 48 to 108, slid there or struck", () => {
  // (An "ah" two octaves over A5 stood at -6 dB in a breakcore, where drums and bass had -13.)
  const db = (x) => 20 * Math.log10(x + 1e-12), wrong = [];
  for (const vowel of ["ah", "eh", "ee", "oh", "oo"]) {
    const of = voice(vowel), gain = 10 ** ((of.level + of.trim) / 20);
    const heard = (midi, more) => { const [L, R] = plays(of, [[0, 1, midi, more]], 1); return { level: db(Math.hypot(rms(L, 0.4, 0.95), rms(R, 0.4, 0.95))), peak: gain * Math.max(...L.map(Math.abs), ...R.map(Math.abs)) }; };
    const all = Array.from({ length: 21 }, (_, i) => ({ midi: 48 + 3 * i, ...heard(48 + 3 * i) })), middle = all.map((x) => x.level).toSorted((a, b) => a - b)[10];
    // (And one that is bent up out of its range: it is reckoned where it is, not where it began.)
    all.push({ midi: "81 to 93", ...heard(81, { bend: 12 }) }, { midi: "96 at full strength", peak: heard(96, { vel: 1 }).peak, level: middle });
    for (const { midi, level, peak } of all) if (!(Math.abs(level - middle) <= 6 && peak < 1)) wrong.push(`${vowel} ${midi}: ${(level - middle).toFixed(1)} dB, peak ${peak.toFixed(2)}`);
  }
  assert.deepEqual(wrong, []);
});

test("who is asked for all his breath, or for hardly any, stays within some 4 dB of himself, and within 9.5 from the calmest of a line to its height", () => {
  const steady = (all) => Object.fromEntries(Object.entries(all).map(([name, v]) => [name, { points: [v], from: 0, to: 1 }])), wrong = [];
  for (const [name, of, midi] of [["voice", voice("eh"), 68], ["soprano", singer("soprano"), 72], ["treble", singer("treble"), 74], ["tenor", singer("tenor"), 60], ["witch", witch(), 64]]) {
    /** (As an ear weighs it, EBU R 128: a pressed voice has less weight than a plain one and more edge, and is the louder.) */
    const loud = (vel, how, leans) => { const [L, R] = plays(of, [[0, 1.6, midi, { vel, how: steady(how), ...(leans && { leans }) }]], 1.6).map((x) => { const y = Float64Array.from(x); pass(filters(RATE, ["shelf", 1682, 0.707, 4], ["high", 38.1, 0.5]), y, y.length); return y; }); return 20 * Math.log10(Math.hypot(rms(L, 0.5, 1.5), rms(R, 0.5, 1.5))); };
    const plain = loud(0.6, {}), [less, more] = [-1, 1].map((force) => loud(0.6, { force }) - plain);
    if (!(more > -0.5 && more < 4.5 && less < -0.5 && less > -5.5)) wrong.push(`${name}: ${less.toFixed(1)} dB with hardly any breath, ${more.toFixed(1)} with all of it`);
    // (What a line that `sings` asks at its calmest and at its highest: play.js.)
    const calm = loud(0.6 * 0.8, { force: -0.35, bright: -0.35, open: -0.3, air: 0.35 }, 0.8), high = loud(0.6 * 1.2, { force: 1, bright: 0.6, open: 0.6, air: -0.5 }, 1.2);
    console.log(`# ${name}: hardly any breath ${less.toFixed(1)} dB, all of it ${more.toFixed(1)}; a line that sings, from calm to its height ${(high - calm).toFixed(1)}`);
    if (!(high - calm > 1 && high - calm < 9.5)) wrong.push(`${name}, from calm to its height: ${(high - calm).toFixed(1)} dB`);
  }
  assert.deepEqual(wrong, []);
  // (A song says how much of a note's strength was meant, and of a line that means nothing it says nothing.)
  const told = (line) => perform(song({ players: { x: voice("eh") } }, function* () { yield { bars: 1, heat: 1, x: line }; })).events, line = notes`1:1 3:1 5:2`;
  assert.ok(told(line.means("sings")).every((e) => Math.abs(e.vel / e.leans - 0.75) < 0.01) && told(line).every((e) => e.leans === undefined));
});

test("the same held note is as loud each time it is sung", () => {
  // (No breath is as the last: within 4 dB.)
  // (What may differ by more is what a song asks of it: `force`, and a line that means something.)
  const wrong = [];
  for (const vowel of ["ah", "eh", "ee", "oh", "oo"]) for (const midi of [61, 68, 73, 80]) {
    const [L, R] = plays(voice(vowel), Array.from({ length: 10 }, (_, i) => [i * 1.6, 1.4, midi]), 16);
    const all = Array.from({ length: 10 }, (_, i) => 20 * Math.log10(Math.hypot(rms(L, i * 1.6 + 0.3, i * 1.6 + 1.3), rms(R, i * 1.6 + 0.3, i * 1.6 + 1.3))));
    if (Math.max(...all) - Math.min(...all) > 4) wrong.push(`${vowel} ${midi}: ${all.map((x) => x.toFixed(1)).join(" ")}`);
  }
  assert.deepEqual(wrong, []);
});

test("a choir spreads its partials and staggers note transitions across singers", () => {
  const band = (x, f, a, b) => {
    const from = Math.round(a * RATE), n = Math.round((b - a) * RATE), w = (2 * Math.PI * f) / RATE;
    let [p, q] = [0, 0];
    for (let i = 0; i < n; i++) { const h = x[from + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)); p += h * Math.cos(w * i); q += h * Math.sin(w * i); }
    return p * p + q * q;
  };
  const f0 = 440 * 2 ** ((62 - 69) / 12);
  const [cL, cR] = plays(choir({ parts: ["alto"], singers: 3 }), [[0, 1.8, 62]], 1.9);
  const [sL] = plays(singer("alto"), [[0, 1.8, 62]], 1.9);
  const cM = Float32Array.from(cL, (v, i) => 0.5 * (v + cR[i]));
  const [cSpread, sSpread] = [partialSpread(cM, f0, Math.round(0.6 * RATE), RATE, RATE), partialSpread(sL, f0, Math.round(0.6 * RATE), RATE, RATE)];
  assert.ok(cSpread > 10 && cSpread > sSpread * 2.5, `choir spread ${cSpread.toFixed(1)} c vs solo ${sSpread.toFixed(1)} c`);
  assert.ok(iaccHi(cL, cR, Math.round(0.6 * RATE), RATE, RATE) < 0.78, `choir iacc ${iaccHi(cL, cR, Math.round(0.6 * RATE), RATE, RATE).toFixed(2)}`);
  const hold = (more) => {
    const [x] = plays(choir({ parts: ["alto"], singers: 3 }), [[0, 0.7, 60, more], [0.7, 0.9, 67, more]], 1.6);
    return band(x, 261.63, 0.705, 0.755) / (band(x, 392, 0.705, 0.755) + 1e-12);
  };
  assert.ok(hold({}) > hold(asked("apart", -1)) * 1.3, `transition not staggered: ${hold({}).toFixed(2)} vs ${hold(asked("apart", -1)).toFixed(2)}`);
});
