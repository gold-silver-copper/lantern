// node test/lab/seeking.js FROM-TO GENRE... [CHECKOUT...]: how far a place that is gone to is from the same place played to: two seconds from where the third,
// fourth and fifth section begin, dB, as the law in music.test.js has it; and what that is without its middle one. Checkouts are paths with a slash in them.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const RATE = 48000, [range = "1-12", ...said] = process.argv.slice(2), [from, to] = range.split("-").map(Number), roots = said.filter((x) => x.includes("/")), genres = said.filter((x) => !x.includes("/"));
const rms = (x) => Math.sqrt(x.reduce((e, v) => e + v * v, 0) / x.length);
for (const root of roots.length ? roots : ["./"]) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), [{ Renderer }, { perform, write }] = await Promise.all([load("engine/render.js"), load("music/song.js")]);
  for (const genre of genres.length ? genres : ["baroque"]) {
    const { default: exported } = await load(`songs/${genre}.js`), middle = [];
    for (let n = from; n <= to; n++) {
      const made = write(exported, `${genre}/${n}`), score = perform(made), through = new Renderer(score, made), off = [];
      let at = 0;
      for (const { f, n: long } of score.sections.slice(2, 5)) {
        const many = Math.min(long, 2 * RATE), [L, there] = [new Float32Array(many), new Float32Array(many)];
        through.fill(new Float32Array(f - at), new Float32Array(f - at)); through.fill(L, new Float32Array(many)); at = f + many;
        new Renderer(score, made, f).fill(there, new Float32Array(many));
        off.push(20 * Math.log10(rms(there) / rms(L)));
      }
      const size = off.map(Math.abs).sort((a, b) => a - b)[1];
      middle.push(size);
      console.log(`${root} ${genre} ${n}, ${made.kind || made.title}: ${off.map((x) => x.toFixed(2)).join(", ")}${size >= 1.5 ? "   <- the law would be red" : ""}`);
    }
    console.log(`${root} ${genre}: in the mean ${(middle.reduce((a, b) => a + b, 0) / middle.length).toFixed(2)} dB, at most ${Math.max(...middle).toFixed(2)}`);
  }
}
