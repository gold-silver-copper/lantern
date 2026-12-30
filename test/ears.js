// node test/ears.js OTHER GENRE:N...: the first minute of songs as another checkout writes them and as this
// one does, in pairs, for ears (out/ears/index.html). Whether music is good is asked nowhere else.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { laid } from "./pairs.js";

const RATE = 48000, SECONDS = 60, [other, ...asked] = process.argv.slice(2), pairs = [];
const heard = async (root, genre, n) => {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), [{ write, perform }, { Renderer }, file] = await Promise.all([load("music/song.js"), load("engine/render.js"), load(`songs/${genre}.js`)]);
  const made = write(file.default, `${genre}/${n}`), score = perform(made), long = Math.min(score.sounding, SECONDS * RATE), L = new Float32Array(long), R = new Float32Array(long);
  new Renderer(score, made).fill(L, R);
  return { L, R };
};
for (const [genre, n] of asked.map((x) => x.split(":"))) pairs.push({ ask: genre.replace("-", " "), what: `${genre} ${n}`, sought: await heard(".", genre, n), other: await heard(other, genre, n) });
laid("ears", pairs, { title: "Which one would you go on listening to?", says: "Each pair is the first minute of one song, written in two ways, equally loud.", choice: "is the one" });
