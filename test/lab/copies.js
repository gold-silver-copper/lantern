// node --expose-gc test/lab/copies.js [COPIES]: what a copy of a copy costs, so many times over: milliseconds to make them all before the first is heard, the
// longest that a worker has no word meanwhile, milliseconds for a second of playing, and how much sound is kept. (Four bars at 70 bpm: 13.7 s a tape.)
import { Renderer } from "../../engine/render.js";
import { notes, tape } from "../../music/phrase.js";
import { cut } from "../../music/cut.js";
import { perform, song } from "../../music/song.js";
import { cello, deck } from "../../players/index.js";

const many = Number(process.argv[2] ?? 8), kept = () => { globalThis.gc?.(); return process.memoryUsage().arrayBuffers / 2 ** 20; }, began = kept();
let most = began;
for (let n = 0; n <= many; n += many > 1 ? many / 2 : 1) {
  let line = tape(notes`5:3/2 6:1/2 8:2 | 7:1/2 6:1/2 5:1 3:2 | 4:1 5:1 6:2 | 5:4`, cello());
  for (let i = 0; i < n; i++) line = tape(cut(line, "a_ bc d_ .e i_ j_ kl m_ a:4 c:4").lasting(16), deck(), { worn: 0.6 + i / 100, room: 0.1 + n / 100 });
  const made = song({ bpm: 70, players: { reel: deck() } }, function* () { yield { bars: 16, reel: line }; }), score = perform(made), it = new Renderer(score, made);
  let [t, jobs, longest] = [performance.now(), 0, 0];
  for (let going = true; going; jobs++) { const from = performance.now(); going = it.prepare(true); longest = Math.max(longest, performance.now() - from); most = Math.max(most, process.memoryUsage().arrayBuffers / 2 ** 20); }
  const making = performance.now() - t, seconds = 20, L = new Float32Array(seconds * 48000), R = new Float32Array(L.length);
  t = performance.now(); it.fill(L, R);
  console.log(`${n} copies deep: ${making.toFixed(0)} ms to make in ${jobs} steps, the longest ${longest.toFixed(0)}; ${((performance.now() - t) / seconds).toFixed(1)} ms for a second of it; ${(kept() - began).toFixed(0)} MB kept`);
}
console.log(`at most ${(most - began).toFixed(0)} MB at once`);
