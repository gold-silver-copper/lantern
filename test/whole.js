// node test/whole.js GENRE FROM TO [MOOD]: songs played from end to end, and who writes a sound that is none, or falls over.
import { isMainThread } from "node:worker_threads";
import { Renderer } from "../engine/render.js";
import { perform, write } from "../music/song.js";
import { spread } from "./cores.js";

/** What is wrong with one, or nothing. */
export async function work([genre, n]) {
  let at = 0;
  try {
    const made = write((await import(`../songs/${genre}.js`)).default, `${genre}/${n}`), score = perform(made), it = new Renderer(score, made), L = new Float32Array(24000), R = new Float32Array(24000);
    for (; !it.over; at += 0.5) {
      it.fill(L, R);
      if (![L, R].every((x) => x.every((v) => Math.abs(v) <= 1))) throw new Error("a sample over one, or no number");
    }
  } catch (e) { return `${genre} ${n}, at ${at} s: ${e.stack.split("\n").slice(0, 3).join(" ")}`; }
}

if (isMainThread) {
  const [genre, from, to, mood = ""] = process.argv.slice(2), bad = (await spread(import.meta.url, Array.from({ length: to - from + 1 }, (_, i) => [genre, `${Number(from) + i}${mood && `~${mood}`}`]))).filter(Boolean);
  for (const what of bad) console.log(what);
  console.log(`${genre} ${from} to ${to}${mood && `, ${mood}`}: ${bad.length} fall over`);
  process.exit(bad.length ? 1 : 0);
}
