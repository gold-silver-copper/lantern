// What has to be true of every kit, whatever it sounds like.
import { test } from "node:test";
import assert from "node:assert/strict";
import { drums, sweeps } from "../../players/drums.js";
import { KITS } from "../../players/drums-kits.js";
import { hits, tape } from "../../music/phrase.js";

const RATE = 48000, BLOCK = 128;
/** What a player makes of these events (`f`, `n` in seconds), and nothing else. */
function played(of, events, seconds) {
  const inst = of.make({ rate: RATE, bpm: 120 }), n = Math.round(seconds * RATE), [L, R] = [new Float32Array(n), new Float32Array(n)];
  const all = events.map((e) => ({ heat: 0.8, vel: 0.72, ...e, f: Math.round((e.f ?? 0) * RATE), n: Math.round((e.n ?? 0.25) * RATE) }));
  inst.ready?.(all);
  let next = 0;
  for (let i = 0; i < n; i += BLOCK) {
    let from = i;
    const end = Math.min(n, i + BLOCK);
    while (next < all.length && all[next].f < end) { const e = all[next++]; if (e.f > from) { inst.run(L, R, from, e.f); from = e.f; } inst.note(e); }
    if (from < end) inst.run(L, R, from, end);
  }
  return [L, R];
}
const energy = (x, a = 0, b = x.length) => { let e = 0; for (let i = Math.max(0, Math.round(a)); i < Math.min(x.length, b); i++) e += x[i] ** 2; return e; };
const peak = (x) => x.reduce((p, v) => Math.max(p, Math.abs(v)), 0);
/** How much of it lies high: the energy of its changes against its own. */
const bright = (x) => { let d = 0; for (let i = 1; i < x.length; i++) d += (x[i] - x[i - 1]) ** 2; return d / energy(x); };
const alike = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s / Math.sqrt(energy(a) * energy(b)); };

const ROCK = ["kick", "snare", "ghost", "rim", "hat", "open", "foot", "ride", "bell", "crash", "china", "tom", "floor"];
const WHOLE = {
  break: ROCK, studio: ROCK, metal: ROCK, blast: ROCK, heavy: [...ROCK, "clap"], gabber: [...ROCK, "clap"], machine: [...ROCK, "clap", "snap", "perc", "cow"],
  march: ["bass", "snare", "roll", "timpani", "cymbal", "suspended", "swell", "tambourine", "triangle", "tamtam"], hand: ["frame", "davul", "darbuka", "conga", "claps", "shaker"],
};

test("every kit has its drums, and says what it has not", () => {
  for (const [kit, all] of Object.entries(WHOLE)) for (const hit of all) assert.ok(KITS[kit].hits[hit], `${kit} has no ${hit}`);
  assert.throws(() => played(drums("tin"), [{ hit: "kick" }], 0.1), /no kit "tin" \(there are/);
  assert.throws(() => played(drums("metal"), [{ hit: "cow" }], 0.1), /the metal kit has no "cow" \(it has kick/);
});

for (const kit of Object.keys(WHOLE)) test(`${kit}: every drum is heard, alone and soon, without a number gone wrong, and is over in time`, () => {
  for (const hit of WHOLE[kit]) for (const vel of hit === "tamtam" ? [0.8] : [0.2, 1]) {
    const long = ["roll", "swell"].includes(hit), [L, R] = played(drums(kit), [{ hit, vel, n: long ? 1 : 0.25 }], 12);
    const top = Math.max(peak(L), peak(R)), what = `${hit} at ${vel}`;
    assert.ok(top > 0.004 && top < 1.7, `${what} peaks at ${top}`);
    let first = 0;
    while (Math.abs(L[first]) + Math.abs(R[first]) < top * 0.05) first++;
    assert.ok(first < RATE * (hit === "shaker" ? 0.09 : 0.03) || long, `${what} begins after ${first / RATE} s`);
    if (hit !== "tamtam") assert.ok(energy(L, 11.5 * RATE) < 1e-7 * energy(L), `${what} is still heard after 11.5 s`);
    assert.ok(Math.abs(L[0]) < 0.2 * top, `${what} begins with a step`);
  }
});

test("harder is louder, and on skins and metal brighter too", () => {
  for (const [kit, hit] of [["studio", "snare"], ["studio", "kick"], ["studio", "tom"], ["metal", "crash"], ["march", "bass"], ["march", "suspended"], ["hand", "conga"], ["march", "timpani"]]) {
    const at = [0.24, 0.66, 1].map((vel) => played(drums(kit), [{ hit, vel }], 1.5)[0]);
    for (let i = 1; i < 3; i++) assert.ok(energy(at[i]) > 2 * energy(at[i - 1]), `${kit} ${hit}: louder`);
    assert.ok(bright(at[2]) > bright(at[0]) * 1.05, `${kit} ${hit}: ${bright(at[0])}, then ${bright(at[2])}`);
  }
});

test("no stroke is the one before it again", () => {
  for (const [kit, hit] of [["blast", "snare"], ["blast", "kick"], ["break", "snare"], ["metal", "hat"], ["march", "snare"], ["studio", "ghost"], ["hand", "darbuka"], ["hand", "claps"]]) {
    const gap = 60 / 220 / 4 + 0.25, [L] = played(drums(kit), Array.from({ length: 16 }, (_, i) => ({ hit, f: i * gap, vel: 0.72 })), 16 * gap);
    const each = Array.from({ length: 16 }, (_, i) => L.slice(Math.round(i * gap * RATE), Math.round(i * gap * RATE) + 9000));
    for (let i = 1; i < 16; i++) assert.ok(alike(each[i], each[i - 1]) < 0.995, `${kit} ${hit}: stroke ${i} is ${alike(each[i], each[i - 1]).toFixed(4)} of the last`);
    const loud = each.map((x) => 10 * Math.log10(energy(x)));
    assert.ok(Math.max(...loud) - Math.min(...loud) < 5, `${kit} ${hit}: strokes asked for alike are ${(Math.max(...loud) - Math.min(...loud)).toFixed(1)} dB apart`);
  }
});

test("the pedal shuts what is open, and without a click", () => {
  for (const kit of ["studio", "machine"]) {
    const [open] = played(drums(kit), [{ hit: "open" }], 1), [shut] = played(drums(kit), [{ hit: "open" }, { hit: "foot", f: 0.3, vel: 0.1 }], 1);
    assert.ok(energy(shut, 0.45 * RATE) < 0.12 * energy(open, 0.45 * RATE), `${kit}: the open hat rings on`);
  }
});

test("kettles are in tune, asked for or not", () => {
  for (const midi of [41, 45.5, 50, 55]) {
    const [L] = played(drums("march"), [{ midi, vel: 0.6 }], 2.2), want = 440 * 2 ** ((midi - 69) / 12);
    let [best, at] = [0, 0];
    for (let c = -40; c <= 40; c++) {
      const w = (2 * Math.PI * want * 2 ** (c / 1200)) / RATE;
      let [a, b] = [0, 0];
      for (let i = 14400; i < 100800; i++) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - 14400)) / 86400); a += L[i] * h * Math.cos(w * i); b += L[i] * h * Math.sin(w * i); }
      if (a * a + b * b > best) [best, at] = [a * a + b * b, c];
    }
    assert.ok(Math.abs(at) <= 10, `${midi} is ${at} cents off`);
  }
  assert.ok(peak(played(drums("march"), [{ hit: "timpani" }], 0.5)[0]) > 0.01);
});

test("a roll lasts as long as it is asked to; a swell grows into its end", () => {
  const [roll] = played(drums("march"), [{ hit: "roll", n: 2 }], 4), part = (x, a, b) => energy(x, a * RATE, b * RATE) / (b - a);
  assert.ok(part(roll, 0.2, 0.5) > 0.2 * part(roll, 1.5, 1.9), "it is there from the start");
  assert.ok(part(roll, 2.6, 3.2) < 0.02 * part(roll, 1.5, 1.9), "and gone after its end");
  // (No hole in it: twenty strokes a second are one sound.)
  const steps = Array.from({ length: 60 }, (_, i) => part(roll, 0.4 + i * 0.025, 0.425 + i * 0.025));
  assert.ok(Math.min(...steps) > 0.03 * Math.max(...steps));
  const [swell] = played(drums("march"), [{ hit: "swell", n: 3 }], 5);
  const loud = [0.6, 1.4, 2.2, 2.9].map((t) => part(swell, t - 0.2, t + 0.1));
  for (let i = 1; i < 4; i++) assert.ok(loud[i] > 1.3 * loud[i - 1], `it swells: ${loud}`);
});

test("turned round, a stroke ends where it was struck", () => {
  const [L] = played(drums("metal"), [{ hit: "crash", rev: true, n: 1 }], 1.6);
  assert.ok(energy(L, 0.6 * RATE, 1.02 * RATE) > 3 * energy(L, 0, 0.4 * RATE));
});

test("a grabbed cymbal stops", () => {
  const [L] = played(drums("metal"), [{ hit: "crash", tone: "choke", n: 0.4 }], 2);
  assert.ok(energy(L, RATE) < 1e-3 * energy(L, 0, 0.4 * RATE));
});

test("a tape is that beat, the same each time, and goes round without a seam", () => {
  const beat = hits({ kick: "--x-x-x-x---x---", snare: "----X--o-o--X--o", hat: "-x-x-x-x-x-x-x-x" }), reel = tape(beat, "break").events[0];
  const e = { ...reel, f: 0, n: 2 }, [a, b] = [0, 1].map(() => played(drums("break"), [e], 2.2)[0]);
  assert.deepEqual(a, b);
  const [two] = played(drums("break"), [e, { ...e, f: 2 }], 4);
  let step = 0;
  for (let i = 2 * RATE - 40; i < 2 * RATE + 40; i++) step = Math.max(step, Math.abs(two[i] - two[i - 1]));
  assert.ok(step < 0.5 * peak(two));
});

test("what rises rises, what falls falls", () => {
  for (const hit of ["rise", "fall", "boom"]) { const [L] = played(sweeps(), [{ hit, n: 1 }], 6); assert.ok(peak(L) > 0.02 && peak(L) < 1); assert.ok(energy(L, 5 * RATE) === 0); }
});
