// What must reach the listener, wherever playback starts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Renderer } from "../../engine/render.js";
import { perform, song } from "../../music/song.js";
import { notes, stack } from "../../music/phrase.js";
import { player } from "../../players/dsp.js";
import { reese, wobble } from "../../players/bass.js";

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

test("a hard left tone narrows towards the bass without crossing the middle", () => {
  const energy = (x) => x.subarray(rate / 4).reduce((s, y) => s + y * y, 0);
  for (const hz of [40, 60, 80, 100, 110, 120, 150, 170, 220, 350, 500, 1000]) {
    const d = desk(one(plays((t) => 0.05 * Math.sin(2 * Math.PI * hz * t / rate)), notes`1:4`));
    const L = new Float32Array(rate / 2), R = new Float32Array(L.length);
    d.fill(L, R);
    assert.ok(energy(L) > energy(R), `${hz} Hz`);
    if (hz === 40) assert.ok(energy(R) > 0.9 * energy(L));
    if (hz === 1000) assert.ok(energy(R) < 0.001 * energy(L));
  }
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
