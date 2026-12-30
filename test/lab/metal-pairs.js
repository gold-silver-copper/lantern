// node test/lab/metal-pairs.js NAME OLD NEW: pairs for ears in out/NAME, with ffmpeg installed: the loudest twenty seconds of
// five songs as two checkouts play them, equally loud. (The songs and the places are those of the pairs of guitar-hands.)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { laid } from "../pairs.js";

const RATE = 48000, LONG = 20 * RATE, [name, ...roots] = process.argv.slice(2), stereo = (n) => [new Float32Array(n), new Float32Array(n)];
const sides = await Promise.all(roots.map(async (root) => {
  const load = (path) => import(pathToFileURL(resolve(root, path))), [{ perform, write }, { Renderer }] = await Promise.all([load("music/song.js"), load("engine/render.js")]);
  return async (genre, n) => { const made = write((await load(`songs/${genre}.js`)).default, `${genre}/${n}`), score = perform(made); return { score, from: (at) => new Renderer(score, made, at) }; };
}));
const power = (x) => x.reduce((s, v) => s + v * v, 0) / x.length, pairs = [];
for (const [genre, n] of [["black-metal", 1], ["black-metal", 4], ["black-metal", 7], ["thall", 1], ["thall", 5]]) {
  const [old, now] = await Promise.all(sides.map((side) => side(genre, n))), all = old.from(0), { sections, sounding } = old.score;
  // (The form is to be the same: else the two would not be heard at one place.)
  if (sections.some((s, i) => s.f !== now.score.sections[i]?.f || s.name !== now.score.sections[i].name)) throw new Error(`${genre} ${n} has another form`);
  const loud = sections.map((s) => { const both = stereo(s.n); all.fill(...both); return { s, power: power(both[0]) + power(both[1]) }; }).reduce((a, b) => (b.power > a.power ? b : a)).s;
  const at = Math.max(0, Math.min(loud.f, sounding - LONG)), [other, sought] = [old, now].map((side) => { const [L, R] = stereo(LONG); side.from(at).fill(L, R); return { L, R }; });
  pairs.push({ what: `${genre}/${n}: ${loud.name}`, ask: `${genre}/${n}: ${loud.name}`, sought, other });
}
laid(name, pairs, { title: "One song, two ways", says: "Which would you keep?", choice: "sounds better" });
