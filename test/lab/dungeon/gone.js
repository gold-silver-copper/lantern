// node test/lab/dungeon/gone.js ROOT GENRE FROM TO: where a place gone to is not as loud as when it is played to, and whose fault it is.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [root = ".", genre = "dungeon-synth", from = "1", to = "6"] = process.argv.slice(2), load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`));
const [{ Renderer }, { perform, write }, { default: exported }] = await Promise.all([load("engine/render.js"), load("music/song.js"), load(`songs/${genre}.js`)]);
const LONG = 96000, heard = (player) => { const L = new Float32Array(LONG); player.fill(L, new Float32Array(LONG)); return Math.sqrt(L.reduce((s, x) => s + x * x, 0) / LONG); };
/** At each place how many dB louder it is gone to than played to; nothing where neither is heard. */
function differ(made, score, places) {
  const through = new Renderer(score, made);
  let at = 0;
  return places.map((f) => {
    const n = f - at; through.fill(new Float32Array(n), new Float32Array(n)); at = f + LONG;
    const [played, gone] = [heard(through), heard(new Renderer(score, made, f))];
    return Math.max(played, gone) < 1e-3 ? 0 : 20 * Math.log10((gone + 1e-6) / (played + 1e-6));
  });
}
for (let n = Number(from); n <= Number(to); n++) {
  const made = write(exported, `${genre}/${n}`), score = perform(made), places = score.sections.slice(1).map((s) => s.f), all = differ(made, score, places);
  console.log(`${genre} ${n} (${made.kind}): ${all.map((x) => x.toFixed(1)).join(" ")}`);
  const wrong = all.flatMap((x, i) => (Math.abs(x) >= 0.8 ? [i] : []));
  if (!wrong.length) continue;
  for (const [p, name] of score.players.entries()) {
    const own = differ(made, { ...score, events: score.events.filter((e) => e.p === p) }, wrong.map((i) => places[i]));
    if (own.some((x) => Math.abs(x) >= 0.5)) console.log(`   ${name.padEnd(9)} ${wrong.map((i, k) => `${score.sections[i + 1].name.split(":")[0]} ${own[k].toFixed(1)}`).join("; ")}`);
  }
}
