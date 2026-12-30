// What must reach the listener, wherever playback starts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Renderer } from "../../engine/render.js";
import { perform, song } from "../../music/song.js";
import { notes } from "../../music/phrase.js";
import { player } from "../../players/dsp.js";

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
