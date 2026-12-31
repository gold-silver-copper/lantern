// What is made ahead, a little at a time, is what would have been made at once; and a place is gone to quickly.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Renderer } from "../../engine/render.js";
import { notes } from "../../music/phrase.js";
import { perform, song } from "../../music/song.js";
import { drums, piano } from "../../players/index.js";
import { WRITTEN, of } from "../songs.js";

const RATE = 48000, CHUNK = 2400;
const heard = (player, seconds) => { const L = new Float32Array(seconds * RATE); player.fill(L, new Float32Array(L.length)); return L; };
/** The same as a worker does it: what cannot wait, what is not heard, a chunk, and now and then something for later. */
function inPieces(player, seconds) {
  const L = new Float32Array(seconds * RATE);
  for (let at = 0, k = 0; at < L.length; at += CHUNK, k++) {
    while (player.due(CHUNK) ? player.prepare(true) : player.warm());
    assert.ok(!player.due(CHUNK));
    player.fill(L.subarray(at, at + CHUNK), new Float32Array(CHUNK));
    if (k % 3 === 0) player.prepare();
  }
  return L;
}

test("what is made ahead changes no sample, from the beginning and from a place gone to", async () => {
  for (const genre of WRITTEN) {
    const n = 1, made = await of(genre, n), score = perform(made);
    for (const start of [0, score.sections[score.sections.length >> 1].f + 777]) {
      const [a, b] = [heard(new Renderer(score, made, start), 3), inPieces(new Renderer(score, made, start), 3)];
      const differ = a.reduce((k, x, i) => k + (x === b[i] ? 0 : 1), 0);
      assert.equal(differ, 0, `${genre} ${n} from ${start}: ${differ} samples are others`);
    }
  }
});

test("on a slow machine, with one second unheard before it, a place is as loud as with three", async () => {
  for (const genre of WRITTEN) {
    const made = await of(genre, 3), score = perform(made), rms = (x) => Math.sqrt(x.reduce((s, y) => s + y * y, 0) / x.length);
    // (Where it is as good as silent both ways that says nothing.)
    const off = score.sections.slice(1).map(({ f }) => [1, 3].map((before) => Math.max(1e-6, rms(heard(new Renderer(score, made, f, null, before), 2))))).filter((both) => Math.max(...both) > 1e-4).map(([a, b]) => Math.abs(20 * Math.log10(a / b)));
    assert.ok(off.sort((a, b) => a - b)[off.length >> 1] < 1.5, `${genre}: ${off.map((x) => x.toFixed(1)).join(", ")} dB`);
  }
});

test("it says that it is at it, at every player of every scene", () => {
  const made = song({ players: { x: piano(), y: piano(), d: drums() } }, function* () { for (let i = 0; i < 5; i++) yield { bars: 1, x: notes`1:4` }; });
  let words = 0;
  perform(made, RATE, { on: () => { words++; } });
  assert.equal(words, 5 * 3);
});
