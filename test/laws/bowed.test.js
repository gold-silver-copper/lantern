// What has to be true of whoever has a bow.
import { test } from "node:test";
import assert from "node:assert/strict";
import { bowings, cello, contrabass, erhu, strings, viola, violin } from "../../players/bowed.js";

const RATE = 48000;
const ONE = { violin: [violin, 55, 96], viola: [viola, 48, 86], cello: [cello, 36, 79], contrabass: [contrabass, 28, 62], erhu: [erhu, 62, 93] };
const ALL = { ...ONE, violins: [() => strings("violin"), 55, 93], cellos: [() => strings("cello"), 36, 76] };
/** What a player makes of some events: `[seconds, seconds held, midi, more]`. */
function plays(of, line, seconds, block = 128) {
  const inst = of.make({ rate: RATE, bpm: 120 }), n = Math.round(seconds * RATE), [L, R] = [new Float32Array(n), new Float32Array(n)];
  const events = line.map(([at, held, midi, more]) => ({ f: Math.round(at * RATE), n: Math.round(held * RATE), midi, vel: 0.75, heat: 0.7, ...more }));
  inst.ready(events);
  for (let i = 0, k = 0; i < n;) {
    while (k < events.length && events[k].f <= i) inst.note(events[k++]);
    const to = Math.min(n, i + block, events[k]?.f ?? n);
    inst.run(L, R, i, to); i = to;
  }
  return [L, R];
}
const rms = (x, a, b) => { let s = 0; for (let i = Math.round(a * RATE); i < b * RATE; i++) s += x[i] ** 2; return Math.sqrt(s / ((b - a) * RATE)); };
/** Cents from `midi`, in the mean (a rocking finger is as often over a note as under it): by how the strongest of its first partials turns,
 * one moment as good as another, or of a note that `dies` each as much as is left of it. */
function off(x, midi, a, b, dies = false) {
  const f = 440 * 2 ** ((midi - 69) / 12), hop = Math.round(0.02 * RATE), from = Math.round(a * RATE), wide = Math.max(3 * hop, Math.round((12 * RATE) / f)), many = Math.floor(((b - a) * RATE - wide) / hop);
  let [best, cents] = [0, 0];
  for (const k of [1, 2, 3, 4]) {
    const w = (2 * Math.PI * k * f) / RATE;
    let [power, turned, weight, past] = [0, 0, 0, null];
    for (let j = 0; j < many; j++) {
      let [p, q] = [0, 0];
      for (let i = 0; i < wide; i++) { const at = from + j * hop + i, h = (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / wide)) * x[at]; p += h * Math.cos(w * at); q -= h * Math.sin(w * at); }
      const now = Math.atan2(q, p), e = p * p + q * q;
      if (past !== null) { let d = now - past; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); const much = dies ? e : 1; turned += d * much; weight += much; }
      past = now; power += e;
    }
    if (power > best) [best, cents] = [power, 1200 * Math.log2(1 + turned / weight / (hop * w))];
  }
  return cents;
}
/** How bright: the mean step from one sample to the next over the level. */
const bright = (x, a, b) => { let [d, s] = [0, 0]; for (let i = Math.round(a * RATE); i < b * RATE; i++) { d += (x[i] - x[i - 1]) ** 2; s += x[i] ** 2; } return Math.sqrt(d / s); };

test("they are in tune over their range, plucked too", () => {
  for (const [name, [make, low, high]] of Object.entries(ONE)) for (let midi = low; midi <= high; midi += 5) {
    const [L] = plays(make({ seed: 3 }), [[0, 2, midi]], 2);
    assert.ok(Math.abs(off(L, midi, 0.5, 1.9)) <= 6, `${name} plays ${midi} ${off(L, midi, 0.5, 1.9)} cents off`);
    // (After the stroke: until then the box rings at pitches of its own, and pulls a first partial that lies beside one.)
    const [P] = plays(make(), [[0, 1, midi, { tone: "pizz" }]], 1.2);
    assert.ok(Math.abs(off(P, midi, 0.15, 0.9, true)) <= 6, `${name} plucks ${midi} ${off(P, midi, 0.15, 0.9, true)} cents off`);
  }
});

test("every way of playing is heard, holds, and is silent when it is done", () => {
  for (const [name, [make, low, high]] of Object.entries(ALL)) for (const tone of [undefined, "pizz", "trem", "spic"]) for (const vel of [0.1, 1]) for (const midi of [low, high]) {
    const [L, R] = plays(make(), [[0, 0.8, midi, { tone, vel }]], 7);
    const what = `${name} ${tone ?? "long"} ${midi} at ${vel}`;
    assert.ok(L.every(Number.isFinite) && R.every(Number.isFinite), `${what} is no number`);
    assert.ok(rms(L, 0, 0.6) > 1e-4, `${what} is not heard`);
    assert.ok(rms(L, 6, 7) < 1e-5, `${what} still sounds: ${rms(L, 6, 7)}`);
  }
});

test("harder is louder, brighter and sooner", () => {
  for (const [name, [make, low, high]] of Object.entries(ALL)) for (const midi of [low + 3, (low + high) >> 1]) {
    const [soft] = plays(make(), [[0, 2, midi, { vel: 0.3 }]], 2), [hard] = plays(make(), [[0, 2, midi, { vel: 0.95 }]], 2);
    assert.ok(rms(hard, 0.5, 1.8) > 3 * rms(soft, 0.5, 1.8), `${name} ${midi}: louder`);
    assert.ok(bright(hard, 0.5, 1.8) > 1.12 * bright(soft, 0.5, 1.8), `${name} ${midi}: ${bright(hard, 0.5, 1.8)} is no brighter than ${bright(soft, 0.5, 1.8)}`);
    const speaks = (x) => { const top = rms(x, 1, 1.8); let i = 0; while (rms(x, i, i + 0.02) < 0.5 * top) i += 0.005; return i; };
    assert.ok(speaks(hard) < speaks(soft), `${name} ${midi}: speaks at ${speaks(hard)} and ${speaks(soft)}`);
  }
});

test("notes that touch are one line: no hole and no click between them", () => {
  for (const [name, [make, low]] of Object.entries(ALL)) {
    const line = [0, 2, 4, 5, 7, 5, 4, 2].map((d, i) => [i * 0.25, 0.25, low + 12 + d]);
    const [L] = plays(make(), line, 2.4), whole = rms(L, 0.3, 1.9);
    for (let t = 0.3; t < 1.9; t += 0.01) assert.ok(rms(L, t, t + 0.03) > 0.12 * whole, `${name}: a hole at ${t.toFixed(2)}`);
    let most = 0, usual = 0;
    for (let i = 0.3 * RATE; i < 1.9 * RATE; i++) { const d = Math.abs(L[i] - L[i - 1]); usual += d * d; if (d > most) most = d; }
    assert.ok(most < 14 * Math.sqrt(usual / (1.6 * RATE)), `${name}: a click of ${most / Math.sqrt(usual / (1.6 * RATE))}`);
  }
});

test("a bow takes what a player would put under it", () => {
  // `beats` of the notes one after the other, and an `s` for each that goes on under the bow of the one before.
  const bows = (beats, more = () => ({})) => {
    let at = 0;
    const events = beats.map((b, i) => { const e = { f: Math.round(at * 24000), n: Math.round(b * 24000), midi: 60 + (i % 5), vel: 0.7, heat: 0.6, ...more(i) }; at += b; return e; });
    const ways = bowings(events, { rate: RATE, bpm: 120 });
    return events.map((e) => (ways.get(e).slur ? "s" : "-")).join("");
  };
  assert.equal(bows(Array(8).fill(0.25)), "-sss-sss");
  assert.equal(bows(Array(8).fill(0.5)), "-s-s-s-s");
  assert.equal(bows(Array(8).fill(0.25), () => ({ heat: 1 })), "--------");
  assert.equal(bows([1, 1, 1, 1, 4]), "-s-s-");
  assert.equal(bows([1, 1, 1], () => ({ midi: 64 })), "---");
  assert.equal(bows([1, 1, 1], (i) => ({ hard: i === 1 })), "--s");
  assert.equal(bows([2, 2, 2], () => ({ slide: true })), "-ss");
  // Two that sound at once are on two strings, and each goes on as its own line.
  const four = [[0, 72], [0, 60], [24000, 74], [24000, 59]].map(([f, midi]) => ({ f, n: 24000, midi, vel: 0.7, heat: 0.6 })), ways = bowings(four, { rate: RATE, bpm: 120 });
  assert.equal(ways.get(four[0]).line, ways.get(four[2]).line);
  assert.equal(ways.get(four[1]).line, ways.get(four[3]).line);
  assert.notEqual(ways.get(four[0]).line, ways.get(four[1]).line);
});

test("a note is held as long as it is written, under a slur or a slide too", () => {
  for (const [name, [make, low]] of Object.entries(ALL)) for (const slide of [true, false]) {
    const [L] = plays(make(), [[0, 0.3, low + 10, { slide }], [0.3, 0.2, low + 12, { slide }], [0.5, 2, low + 14]], 3.5);
    assert.ok(rms(L, 2.2, 2.45) > 0.4 * rms(L, 0.8, 1.6), `${name}: ${rms(L, 2.2, 2.45)} at its end, ${rms(L, 0.8, 1.6)} before`);
    assert.ok(rms(L, 3.2, 3.5) < 0.15 * rms(L, 0.8, 1.6), `${name} goes on after its end`);
  }
});

test("a string that is plucked is no longer bowed", () => {
  for (const [name, [make, low]] of Object.entries(ALL)) {
    const [bow] = plays(make(), [[0, 2, low + 12]], 2), [both] = plays(make(), [[0, 2, low + 12], [2, 2, low + 14, { tone: "pizz" }]], 4), [finger] = plays(make(), [[2, 2, low + 14, { tone: "pizz" }]], 4);
    assert.ok(rms(both, 3.2, 3.9) < rms(finger, 3.2, 3.9) + 0.03 * rms(bow, 1, 1.9), `${name}: ${rms(both, 3.2, 3.9)}, plucked alone ${rms(finger, 3.2, 3.9)}, bowed ${rms(bow, 1, 1.9)}`);
  }
});

test("a note said again is not the same note, and the same song is", () => {
  const line = Array.from({ length: 4 }, (_, i) => [i * 0.4, 0.3, 64]);
  for (const make of [() => violin(), () => strings("violin"), () => violin({ seed: 2 })]) {
    const [L] = plays(make(), line, 2), [again] = plays(make(), line, 2);
    assert.deepEqual(L, again);
    const spread = [0, 1, 2, 3].map((i) => bright(L, i * 0.4 + 0.03, i * 0.4 + 0.28));
    assert.ok(new Set(spread.map((x) => x.toFixed(4))).size === 4, `${spread}`);
  }
});

test("a held note rocks late, and the rocking moves its partials unlike each other", () => {
  const [L] = plays(violin(), [[0, 3, 69]], 3);
  // How much partial k swings, in dB, once the finger rocks.
  const swing = (k, a, b) => {
    const all = [];
    for (let t = a; t < b; t += 0.02) { let [p, q] = [0, 0]; const w = (2 * Math.PI * 440 * k) / RATE, from = Math.round(t * RATE); for (let i = 0; i < 2400; i++) { const h = (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 2400)) * L[from + i]; p += h * Math.cos(w * i); q += h * Math.sin(w * i); } all.push(10 * Math.log10(p * p + q * q)); }
    const mean = all.reduce((x, y) => x + y) / all.length;
    return Math.sqrt(all.reduce((x, y) => x + (y - mean) ** 2, 0) / all.length);
  };
  const late = [2, 3, 4, 5, 6, 7, 8].map((k) => swing(k, 1, 2.8));
  assert.ok(Math.max(...late) > 1.5 && Math.max(...late) > 1.8 * Math.min(...late), late.map((x) => x.toFixed(1)).join(" "));
});

test("muted is darker, and a section is wide and still whole in one channel", () => {
  const [open] = plays(violin(), [[0, 1.5, 62]], 1.5), [muted] = plays(violin({ mute: true }), [[0, 1.5, 62]], 1.5), [said] = plays(violin(), [[0, 1.5, 62, { mute: true }]], 1.5);
  assert.ok(bright(muted, 0.3, 1.4) < 0.75 * bright(open, 0.3, 1.4));
  assert.ok(bright(said, 0.3, 1.4) < 0.75 * bright(open, 0.3, 1.4));
  const [L, R] = plays(strings("violin"), [[0, 2, 67]], 2);
  const side = L.map((x, i) => (x - R[i]) / 2), mid = L.map((x, i) => (x + R[i]) / 2), wide = rms(side, 0.4, 1.8) / rms(mid, 0.4, 1.8);
  assert.ok(wide > 0.25 && wide < 1, `side over mid is ${wide}`);
});

test("it does not matter in what pieces they are asked", () => {
  const line = [[0, 0.5, 60], [0.5, 0.5, 64], [1.2, 0.3, 67, { tone: "pizz" }]];
  const [a] = plays(violin(), line, 2, 128), [b] = plays(violin(), line, 2, 512);
  assert.deepEqual(a, b);
});

test("a string section spreads its partials and decorrelates its highs between sides", () => {
  const spread = (x, midi, a, b) => {
    const f0 = 440 * 2 ** ((midi - 69) / 12), from = Math.round(a * RATE), n = Math.round((b - a) * RATE);
    let [wSum, m1, m2] = [0, 0, 0];
    for (const k of [2, 3, 4]) for (let c = -56; c <= 56; c += 4) {
      const w = (2 * Math.PI * k * f0 * 2 ** (c / 1200)) / RATE;
      let [p, q] = [0, 0];
      for (let i = 0; i < n; i++) { const h = x[from + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)); p += h * Math.cos(w * i); q += h * Math.sin(w * i); }
      const e = p * p + q * q; wSum += e; m1 += e * c; m2 += e * c * c;
    }
    return Math.sqrt(Math.max(0, m2 / wSum - (m1 / wSum) ** 2));
  };
  const still = { how: { rock: { points: [-1], from: 0, to: 1 } } };
  const [sL, sR] = plays(strings("violin"), [[0, 1.8, 67, still]], 1.9);
  const [oL] = plays(violin(), [[0, 1.8, 67, still]], 1.9);
  const sM = Float32Array.from(sL, (v, i) => 0.5 * (v + sR[i]));
  const [sec, one] = [spread(sM, 67, 0.5, 1.5), spread(oL, 67, 0.5, 1.5)];
  assert.ok(sec > 7 && sec > one * 1.4, `section spread ${sec.toFixed(1)} c vs solo ${one.toFixed(1)} c`);
  const a = 1 - Math.exp((-2 * Math.PI * 1000) / RATE);
  let [lpL, lpR, xy, xx, yy] = [0, 0, 0, 0, 0];
  for (let i = Math.round(0.4 * RATE); i < Math.round(1.6 * RATE); i++) {
    lpL += (sL[i] - lpL) * a; lpR += (sR[i] - lpR) * a;
    const hL = sL[i] - lpL, hR = sR[i] - lpR; xy += hL * hR; xx += hL * hL; yy += hR * hR;
  }
  const corr = Math.abs(xy / Math.sqrt(xx * yy));
  assert.ok(corr < 0.65, `section high-frequency side correlation is ${corr.toFixed(2)}`);
});
