// What has to be true of every kit, whatever it sounds like.
import { test } from "node:test";
import assert from "node:assert/strict";
import { drums, sweeps } from "../../players/index.js";
import { overheads } from "../../players/drums-ring.js";
import { Band } from "../../players/drums.js";
import { KITS } from "../../players/drums-kits.js";
import { hits, tape } from "../../music/phrase.js";
import { KITS as HEAVY, apart, standsOut, stroke } from "../lab/heavy-sounds.js";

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
  ...Object.fromEntries(["tight-heavy", "dub", "steel"].map((kit) => [kit, [...ROCK, "clap"]])), ...Object.fromEntries(["tight", "dusty", "wide"].map((kit) => [kit, [...ROCK, "clap", "snap", "perc", "cow"]])),
  march: ["bass", "snare", "roll", "timpani", "cymbal", "suspended", "swell", "tambourine", "triangle", "tamtam"], hand: ["frame", "davul", "darbuka", "conga", "claps", "shaker"],
};
for (const kit of HEAVY.now) WHOLE[kit] = ROCK;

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

test("the heavy kits are as loud as each other, stroke for stroke", () => {
  const not = [];
  for (const hit of ROCK) {
    const old = HEAVY.old.map((kit) => stroke(kit, hit).loud);
    for (const kit of HEAVY.now) { const { loud, peak: top } = stroke(kit, hit); if (!(loud > Math.min(...old) - 4 && loud < Math.max(...old) + 4 && top < 1)) not.push(`${kit} ${hit}: ${loud.toFixed(1)} dB, peak ${top.toFixed(2)}, against ${old.map((v) => v.toFixed(1)).join(" and ")}`); }
  }
  assert.deepEqual(not, []);
});

test("no two heavy kits have one kick or one snare", () => {
  const not = [], all = [...HEAVY.old, ...HEAVY.now];
  for (const hit of ["kick", "snare"]) {
    const each = all.map((kit) => stroke(kit, hit));
    for (let i = HEAVY.old.length; i < all.length; i++) for (let k = 0; k < i; k++) { const { spectrum, decay } = apart(each[i], each[k]); if (spectrum < 3 && decay < 1.5) not.push(`${hit}: ${all[i]} and ${all[k]}, ${spectrum.toFixed(1)} dB and ${decay.toFixed(2)} times as long`); }
  }
  assert.deepEqual(not, []);
});

test("a hall rings long after one stroke and does not bury a blast; one microphone has no sides", () => {
  const late = (kit) => { const [L, R] = played(drums(kit), [{ hit: "snare", vel: 0.8 }], 2); return 10 * Math.log10((energy(L, 0.7 * RATE, 1.1 * RATE) + energy(R, 0.7 * RATE, 1.1 * RATE)) / (energy(L) + energy(R)) + 1e-12); };
  const [hall, ...others] = ["hall", "metal", "blast"].map(late);
  for (const other of others) assert.ok(hall > other + 6, `the hall is at ${hall.toFixed(1)} dB, others at ${others.map((v) => v.toFixed(1))}`);
  assert.ok(standsOut("hall") > standsOut("blast") - 1, `a snare stands ${standsOut("hall").toFixed(1)} dB out of its blast, the old one ${standsOut("blast").toFixed(1)}`);
  const [L, R] = played(drums("cellar"), ["snare", "crash", "tom"].map((hit, i) => ({ hit, f: i * 0.3 })), 2);
  assert.ok(peak(L.map((v, i) => v - R[i])) < 1e-6);
});

test("harder is louder", () => {
  for (const [kit, hit] of [["studio", "snare"], ["studio", "kick"], ["studio", "tom"], ["metal", "crash"], ["march", "bass"], ["march", "suspended"], ["hand", "conga"], ["march", "timpani"]]) {
    const at = [0.24, 0.66, 1].map((vel) => energy(played(drums(kit), [{ hit, vel }], 1.5)[0]));
    for (let i = 1; i < 3; i++) assert.ok(at[i] > 2 * at[i - 1], `${kit} ${hit}: ${at}`);
  }
});

/** How much brighter (log) a full stroke is than a soft one, and how sure that is: means of many takes each (32; of a plate, which is slow to make, 12), since one real stroke differs from the next by as much as force does. */
function brightens(drum) {
  const many = drum.d?.direct ? 12 : 32;
  const [soft, hard] = [0.24, 1].map((vel) => {
    const all = Array.from({ length: many }, (_, k) => { const [L, R] = drum.make(RATE, drum.d, vel, 1 + k * 13 + Math.round(vel * 50) * 101, drum.pitch); return Math.log(bright(L.map((x, i) => x + R[i]).subarray(0, RATE))); });
    const mean = all.reduce((a, b) => a + b) / many;
    return { mean, error: all.reduce((a, b) => a + (b - mean) ** 2, 0) / (many - 1) / many };
  });
  return { by: hard.mean - soft.mean, error: Math.sqrt(soft.error + hard.error) };
}
// Where real ones show no trend none is asked for, only that hard is no duller. A conga (VSCO 2, two takes each at three
// strengths) is at 8.9 and 5.5, 9.3 and 8.6, 7.4 and 9.6 e-4; a darbuka's rim strokes (VCSL, four of them) change by -0.2 (log), +0.3, -1.1 and +0.1;
// rides (three DrumGizmo kits, Iowa's 21 inch) by +0.3, 0, +0.1 and -0.1.
const LEVEL = new Set(["conga", "tek", "ka", "ride"]);
const clearly = ({ by, error }, level = false) => (level ? by > -2 * error : by > 0.05 && by > 3 * error);

test("a harder stroke is a brighter one, on every skin and all metal", () => {
  const not = [];
  for (const kit of ["studio", "metal", "break", "blast", "heavy", ...HEAVY.now, "march", "hand"]) for (const [hit, drum] of Object.entries(KITS[kit].hits)) {
    // (What is no skin or plate: rolls are of others, claps are hands and a circuit, a shaker is seeds.)
    if (drum.roll || ["claps", "clap", "shaker"].includes(hit)) continue;
    const b = brightens({ ...drum, d: { ...drum.d, lasts: 1 } });
    if (!clearly(b, LEVEL.has(hit))) not.push(`${kit} ${hit}: ${b.by.toFixed(3)} +- ${b.error.toFixed(3)}`);
  }
  assert.deepEqual(not, []);
});

test("and that law hears a drum whose sound does not change with force", () => {
  for (const [kit, hit] of [["studio", "snare"], ["studio", "tom"], ["metal", "crash"]]) {
    const drum = { ...KITS[kit].hits[hit], d: { ...KITS[kit].hits[hit].d, lasts: 1 } };
    assert.ok(!clearly(brightens({ make: (rate, _, vel, seed) => drum.make(rate, drum.d, 0.66, seed) })), `${kit} ${hit}`);
  }
  // (Nor does one that grows duller pass where only "no duller" is asked.)
  const conga = KITS.hand.hits.conga;
  assert.ok(!clearly(brightens({ make: (rate, _, vel, seed) => conga.make(rate, conga.d, 1.24 - vel, seed) }), true));
});

test("no stroke is the one before it again", () => {
  for (const [kit, hit] of [["blast", "snare"], ["blast", "kick"], ["hall", "snare"], ["cellar", "snare"], ["wood", "snare"], ["press", "snare"], ["room", "kick"], ["break", "snare"], ["metal", "hat"], ["march", "snare"], ["studio", "ghost"], ["hand", "darbuka"], ["hand", "claps"]]) {
    const gap = 60 / 220 / 4 + 0.25, [L] = played(drums(kit), Array.from({ length: 16 }, (_, i) => ({ hit, f: i * gap, vel: 0.72 })), 16 * gap);
    const each = Array.from({ length: 16 }, (_, i) => L.slice(Math.round(i * gap * RATE), Math.round(i * gap * RATE) + 9000));
    for (let i = 1; i < 16; i++) assert.ok(alike(each[i], each[i - 1]) < 0.995, `${kit} ${hit}: stroke ${i} is ${alike(each[i], each[i - 1]).toFixed(4)} of the last`);
    const loud = each.map((x) => 10 * Math.log10(energy(x)));
    assert.ok(Math.max(...loud) - Math.min(...loud) < 5, `${kit} ${hit}: strokes asked for alike are ${(Math.max(...loud) - Math.min(...loud)).toFixed(1)} dB apart`);
  }
});

test("the same two takes cannot go backwards and forwards through a blast", () => {
  for (const hit of ["snare", "kick", "crash", "china"]) {
    const band = new Band("blast", RATE), [l, r] = [new Float32Array(3600), new Float32Array(3600)], takes = [];
    for (let i = 0; i < 20; i++) {
      band.note({ hit, vel: 0.82, f: i * l.length, n: l.length });
      takes.push(band.playing.at(-1).l);
      if (i >= 3) assert.ok(new Set(takes.slice(-4)).size >= 3, `${hit} stroke ${i}`);
      band.run(l, r, 0, l.length);
    }
  }
});

test("the next stick bounces higher off a hard stroke, but only while the hand is moving fast", () => {
  const second = (hit, gap, vel) => {
    const band = new Band("break", RATE), n = Math.round(gap * RATE);
    band.note({ hit, vel, f: 0, n });
    band.run(new Float32Array(n), new Float32Array(n), 0, n);
    band.note({ hit, vel: 0.72, f: n, n });
    return band.playing.at(-1).gl;
  };
  for (const hit of ["snare", "kick"]) {
    assert.ok(second(hit, 0.075, 1) > second(hit, 0.075, 0.3));
    assert.equal(second(hit, 0.3, 1), second(hit, 0.3, 0.3));
  }
});

test("the point of a hard stroke is bright and brief; the wires come after it", () => {
  for (const kit of ["metal", "break", "blast", "heavy"]) for (const hit of ["kick", "snare"]) {
    const { make, d } = KITS[kit].hits[hit], strike = (more) => make(RATE, { ...d, ...more }, 1, 17)[0];
    const full = strike(), plain = strike({ point: 0 }), tip = full.map((v, i) => v - plain[i]);
    const first = RATE * 0.005;
    assert.ok(energy(tip, 0, first) > 0.02 * energy(plain, 0, first), `${kit} ${hit} lacks impact`);
    assert.ok(bright(tip) > 0.1 && energy(tip, 6 * first) < 1e-6 * energy(tip));
    if (hit !== "snare") continue;
    const bare = strike({ wires: null, point: 0 }), rattle = plain.map((v, i) => v - bare[i]);
    assert.equal(energy(rattle, 0, Math.round(d.wires.lift * RATE)), 0);
    assert.ok(energy(rattle, first, 20 * first) > 0);
    const wood = strike({ shell: false, wires: null, point: 0 });
    assert.ok(energy(bare.map((v, i) => v - wood[i])) > 0);
  }
});

test("the high modes of the plate emerge as the crash or hat dies", () => {
  for (const hit of ["crash", "hat"]) {
    const { make, d } = KITS.metal.hits[hit];
    // Listen only to the plate above the low modes. Hold the blow and phases fixed.
    const plate = (wild) => make(RATE, { ...d, low: 1000, stick: [0, 150, 9000, 0.01], touching: null, chaos: [wild, d.chaos[1]] }, 1, 303)[0];
    const still = plate(0), struck = plate(d.chaos[0]);
    const lines = (from, to) => alike(...[still, struck].map((x) => x.subarray(Math.round(from * RATE), Math.round(to * RATE))));
    const early = lines(0.012, 0.045), late = hit === "hat" ? lines(0.16, 0.25) : lines(1.5, 2.5);
    assert.ok(late > 0.8 && late > early + 0.15, `${hit}: ${early} to ${late}`);
  }
});

test("a skin reaches the next spot before the overheads and the nearer overhead first", () => {
  const strike = new Float32Array(512); strike[0] = 1;
  for (const hit of ["snare", "tom", "floor"]) {
    const { d } = KITS.studio.hits[hit], [l, r] = overheads(strike, RATE, d);
    const spill = l.findIndex((v, i) => i && v !== 0), first = l.findIndex((v, i) => v !== r[i]);
    const [x, y, z] = d.position, arrival = Math.hypot(Math.abs(x) - 0.45, y - 0.56, z - 1.67);
    assert.equal(first, Math.round((arrival - 0.08) * RATE / 343));
    assert.ok(spill > 0 && spill < first && l[spill] === r[spill]);
    assert.equal(r[first] > l[first], x > 0);
  }
  assert.ok(!KITS.cellar.hits.snare.d.position);
});

test("the pedal shuts what is open, and without a click", () => {
  for (const kit of ["studio", "machine"]) {
    const [open] = played(drums(kit), [{ hit: "open" }], 1), [shut] = played(drums(kit), [{ hit: "open" }, { hit: "foot", f: 0.3, vel: 0.1 }], 1);
    assert.ok(energy(shut, 0.45 * RATE) < 0.12 * energy(open, 0.45 * RATE), `${kit}: the open hat rings on`);
  }
});

test("the foot parts the hats, and a gesture of nothing is none", () => {
  const hat = (how) => played(drums("studio"), [{ hit: "hat", how }], 1.5)[0], open = (x) => hat({ open: { points: [x], from: 0, to: 1 } });
  // (How long it rings: what is left after a tenth of a second, against all of it.)
  const left = [-1, 0, 0.3, 1].map((x) => { const it = open(x); return energy(it, 0.1 * RATE) / energy(it); });
  for (let i = 1; i < 4; i++) assert.ok(left[i] > 1.3 * left[i - 1], `the hats open: ${left}`);
  assert.deepEqual(open(0), hat());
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
