// What must reach the listener, wherever playback starts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Renderer } from "../../engine/render.js";
import { perform, song } from "../../music/song.js";
import { hits, notes, stack, tape } from "../../music/phrase.js";
import { Poly, player } from "../../players/dsp.js";
import { reese, wobble } from "../../players/bass.js";
import { drums, sweeps } from "../../players/index.js";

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
  assert.equal(peak(d.rl), 0);
  while (d.at <= d.echoes.l.length) d.block();
  assert.ok(peak(d.rl) > 0.01);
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
