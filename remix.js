// The same performance as the page, from the first four bars to the last fade.
import { write, perform } from "./music/song.js";
import { Renderer } from "./engine/render.js";
import { learn } from "./remix/ear.js";
import { concert } from "./remix/reel.js";
import { arrange } from "./remix/write.js";

export async function remix(song, { parts = null, genre = "breakcore", seed = 1 } = {}) {
  const memories = [...learn(song, parts)], program = arrange(memories, genre, seed);
  const made = write(concert({ track: song, parts, memories }, program), `${genre}/${seed}`), score = perform(made), player = new Renderer(score, made);
  const l = new Float32Array(score.frames), r = new Float32Array(score.frames);
  player.fill(l, r);
  const notes = `${memories[0].bpm.toFixed(1)} bpm in ${memories[0].meter}, ${memories.length} phrases.\n${program.commits[0].text.split("\n")[1]}. ${program.commits.filter((c) => c.drop).map((c) => c.why).join("; ")}.`;
  return { l, r, notes, program };
}
