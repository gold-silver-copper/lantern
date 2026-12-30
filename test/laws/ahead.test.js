// What is made ahead, a little at a time, is what would have been made at once; and a place is gone to quickly.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Renderer } from "../../engine/render.js";
import { perform, write } from "../../music/song.js";
import { SONGS } from "../../songs/index.js";

const RATE = 48000, CHUNK = 2400;
const of = async (genre, n) => write((await import(`../../songs/${genre}.js`)).default, `${genre}/${n}`);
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
  for (const [genre, n] of [["breakcore", 1], ["witch-house", 2], ["trap", 1], ["thall", 1]]) {
    const made = await of(genre, n), score = perform(made);
    for (const start of [0, score.sections[2].f + 777]) {
      const [a, b] = [heard(new Renderer(score, made, start), 3), inPieces(new Renderer(score, made, start), 3)];
      const differ = a.reduce((k, x, i) => k + (x === b[i] ? 0 : 1), 0);
      assert.equal(differ, 0, `${genre} ${n} from ${start}: ${differ} samples are others`);
    }
  }
});

test("on a slow machine, with one second unheard before it, a place is as loud as with three", async () => {
  for (const { file: genre } of SONGS.filter((s) => s.numbered)) {
    const made = await of(genre, 3), score = perform(made), rms = (x) => Math.sqrt(x.reduce((s, y) => s + y * y, 0) / x.length);
    const off = score.sections.slice(2, 5).map(({ f }) => Math.abs(20 * Math.log10(rms(heard(new Renderer(score, made, f, null, 1), 2)) / rms(heard(new Renderer(score, made, f), 2)))));
    assert.ok(off.sort((a, b) => a - b)[1] < 1.5, `${genre}: ${off.map((x) => x.toFixed(1)).join(", ")} dB`);
  }
});

test("it says that it is at it, at every player of every scene", async () => {
  const made = await of("trap", 1);
  let words = 0;
  const { sections, players } = perform(made, RATE, { on: () => { words++; } });
  assert.equal(words, sections.length * players.length);
});
