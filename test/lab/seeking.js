// node test/lab/seeking.js FROM-TO GENRE... [CHECKOUT...]: how far a place that is gone to is from the same place played to: two seconds from where each
// section but the first begins, dB, left/right. Under each checkout the root of the mean square of all places and both sides, how many are 1.5 dB off or
// more, and the furthest; and `law`, what the law in music.test.js sees: the left of the third, fourth and fifth section, the middle one.
// One place is a throw of dice (its strings beat from another point): only many say something. Checkouts are paths with a slash in them.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const RATE = 48000, [range = "1-12", ...said] = process.argv.slice(2), [from, to] = range.split("-").map(Number), roots = said.filter((x) => x.includes("/")), genres = said.filter((x) => !x.includes("/"));
const rms = (x) => Math.sqrt(x.reduce((e, v) => e + v * v, 0) / x.length), root2 = (all) => Math.sqrt(all.reduce((e, v) => e + v * v, 0) / all.length);
const summed = (all) => `${root2(all).toFixed(2)} dB in the mean of ${all.length}, ${all.filter((x) => Math.abs(x) >= 1.5).length} of them 1.5 or more, the furthest ${Math.max(...all.map(Math.abs)).toFixed(2)}`;
for (const root of roots.length ? roots : ["./"]) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), [{ Renderer }, { perform, write }] = await Promise.all([load("engine/render.js"), load("music/song.js")]);
  for (const genre of genres.length ? genres : ["baroque"]) {
    const { default: exported } = await load(`songs/${genre}.js`), every = [];
    for (let n = from; n <= to; n++) {
      const made = write(exported, `${genre}/${n}`), score = perform(made), through = new Renderer(score, made), off = [];
      let at = 0;
      for (const { f, n: long } of score.sections.slice(1)) {
        const many = Math.min(long, 2 * RATE), pair = () => [new Float32Array(many), new Float32Array(many)], [here, there] = [pair(), pair()];
        through.fill(new Float32Array(f - at), new Float32Array(f - at)); through.fill(...here); at = f + many;
        new Renderer(score, made, f).fill(...there);
        // (What is as good as silent on a side says nothing.)
        off.push(here.map((x, side) => (rms(x) > 1e-4 && rms(there[side]) > 1e-4 ? 20 * Math.log10(rms(there[side]) / rms(x)) : null)));
      }
      const all = off.flat().filter((x) => x !== null), law = off.slice(1, 4).map(([left]) => Math.abs(left ?? 0)).sort((a, b) => a - b)[1];
      every.push(...all);
      console.log(`${root} ${genre} ${n}, ${made.kind || made.title}: ${off.map((sides) => sides.map((x) => x?.toFixed(2) ?? "-").join("/")).join(" ")}; ${summed(all)}; law ${law?.toFixed(2)}`);
    }
    console.log(`${root} ${genre} ${from}-${to}: ${summed(every)}`);
  }
}
