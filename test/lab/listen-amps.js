// node test/lab/listen-amps.js [SONG/NUMBER...]: the loudest scene of songs, twice: with the amps there were and those there are. The hands and the box are the same, all is equally loud, and nothing on the page (out/amps) says which is which.
import { perform, write } from "../../music/song.js";
import { Renderer } from "../../engine/render.js";
import { laid } from "../pairs.js";
import { before } from "./amp.js";

const RATE = 48000, LONG = 20 * RATE;
/** A song from its first frame to `until` (its end), by one version's writer and players. */
async function whole(load, { Renderer: Plays }, { perform: performed, write: written }, [genre, number], until = Infinity) {
  const made = written((await load(`songs/${genre}.js`)).default, `${genre}/${number}`), score = performed(made), player = new Plays(score, made), n = Math.min(until, score.frames), [L, R] = [new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < n; i += RATE) player.fill(L.subarray(i, Math.min(n, i + RATE)), R.subarray(i, Math.min(n, i + RATE)));
  return { L, R, score };
}
const was = [before, await before("engine/render.js"), await before("music/song.js")], is = [(path) => import(`../../${path}`), { Renderer }, { perform, write }], pairs = [];
const asked = process.argv.slice(2);
for (const name of asked.length ? asked : ["black-metal/1", "black-metal/4", "thall/1", "thall/5"]) {
  const song = name.split("/"), old = await whole(...was, song);
  const loud = ({ f, n }) => { let e = 0; const to = Math.min(f + n, f + LONG, old.L.length); for (let i = f; i < to; i++) e += old.L[i] ** 2 + old.R[i] ** 2; return e / (to - f); };
  const { sections } = old.score, long = sections.filter((s) => s.n >= LONG / 2), scene = (long.length ? long : sections).reduce((a, b) => (loud(b) > loud(a) ? b : a));
  const from = Math.max(0, Math.min(scene.f, old.L.length - LONG)), to = Math.min(old.L.length, from + LONG), now = await whole(...is, song, to), cut = ({ L, R }) => ({ L: L.slice(from, to), R: R.slice(from, to) });
  pairs.push({ ask: `${name}, ${scene.name}`, what: `${name}, ${scene.name}: that is the new amp`, sought: cut(now), other: cut(old) });
}
laid("amps", pairs, { title: "Two amps", says: "The same hands, strings and box in each pair; only the amps are others. Which would you rather hear?", choice: "is better" });
