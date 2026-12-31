// One song played to its end: every sample is one, and it is loud enough. (See loud.test.js.)
import { Renderer } from "../../engine/render.js";
import { perform } from "../../music/song.js";
import { of } from "../songs.js";

/** Throws what is wrong with it. `n` is a number, or one with a mood. */
export async function work([genre, n]) {
  const made = await of(genre, n), score = perform(made), player = new Renderer(score, made), wrong = (what) => { throw new Error(`${genre} ${n}: ${what}`); };
  let [sum, heard] = [0, 0];
  while (!player.over) {
    const from = player.position, [L, R] = [new Float32Array(48000), new Float32Array(48000)];
    player.fill(L, R);
    for (let i = 0; i < L.length; i++) {
      if (!(Math.abs(L[i]) <= 1 && Math.abs(R[i]) <= 1)) wrong(`at ${((from + i) / 48000).toFixed(2)} s a sample of ${L[i]}, ${R[i]}`);
      if (from + i < score.sounding) { sum += (L[i] ** 2 + R[i] ** 2) / 2; heard++; }
    }
  }
  const level = 10 * Math.log10(sum / heard + 1e-12);
  if (!(level > -27 && level < -8)) wrong(`the whole of it is at ${level.toFixed(1)} dB`);
}
