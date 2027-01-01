// A file in, the ghost's program and its performance out. The browser runs this same program in its sandbox.
import { Renderer } from "./engine/render.js";
import { perform, write } from "./music/song.js";
import { learn } from "./ear/learn.js";
import { arrange } from "./ear/write.js";
import { band } from "./ear/record.js";

const known = new WeakMap();
export async function remix(song, { parts = null, genre = "breakcore", seed = 1 } = {}) {
  let last = known.get(song);
  if (!last || last.parts !== parts) { last = { parts, record: learn(song, parts) }; known.set(song, last); }
  const program = arrange(last.record, genre, seed);
  const made = write(() => band(last.record, program), `${genre}/${seed}`), score = perform(made);
  const l = new Float32Array(score.frames), r = new Float32Array(score.frames);
  new Renderer(score, made).fill(l, r);
  return { l, r, notes: program.notes, program };
}
