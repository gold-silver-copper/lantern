// node test/whole.js GENRE FROM TO: songs played from end to end, and who writes a sound that is none, or falls over.
import { perform, write } from "../music/song.js";
import { Renderer } from "../engine/render.js";

const [genre, from, to] = process.argv.slice(2), { default: exported } = await import(`../songs/${genre}.js`);
let bad = 0;
for (let n = Number(from); n <= Number(to); n++) {
  let at = 0;
  try {
    const made = write(exported, `${genre}/${n}`), score = perform(made), it = new Renderer(score, made), L = new Float32Array(24000), R = new Float32Array(24000);
    for (; !it.over; at += 0.5) {
      it.fill(L, R);
      if (![...L, ...R].every((x) => Math.abs(x) <= 1)) throw new Error("a sample over one, or no number");
    }
  } catch (e) { bad++; console.log(`${genre} ${n}, at ${at} s: ${e.stack.split("\n").slice(0, 3).join(" ")}`); }
}
console.log(`${genre} ${from} to ${to}: ${bad} fall over`);
process.exit(bad ? 1 : 0);
