// node test/lab/meant.js SONG SEED PLAYER: how loud one player is by himself in each section of a song (LUFS), as he plays it and `flat`: the same notes, nothing meant by
// them. What differs from one time to the next only in the first is how he means it, and no fault of his voice.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Renderer } from "../../engine/render.js";
import { perform, write } from "../../music/song.js";
import { filters, pass } from "../../players/dsp.js";

const RATE = 48000, [file, seed, who] = process.argv.slice(2), { default: exported } = await import(pathToFileURL(resolve(file)));
const told = [false, true].map((flat) => {
  const made = write(exported, seed), score = perform(made, RATE, { flat }), p = score.players.indexOf(who);
  if (p < 0) throw new Error(`no ${who} in ${seed}: there are ${score.players.join(", ")}`);
  const own = score.events.filter((e) => e.p === p), it = new Renderer({ ...score, events: own }, made), ears = [0, 1].map(() => filters(RATE, ["shelf", 1682, 0.707, 4], ["high", 38.1, 0.5]));
  return score.sections.map((s) => {
    const both = [0, 1].map(() => new Float32Array(s.n));
    it.fill(...both);
    const power = both.reduce((sum, x, i) => { const y = Float64Array.from(x); pass(ears[i], y, y.length); return sum + y.reduce((a, v) => a + v * v, 0) / y.length; }, 0), notes = own.filter((e) => e.f >= s.f && e.f < s.f + s.n);
    return { name: s.name, notes: notes.length, loud: -0.691 + 10 * Math.log10(power + 1e-12), force: Math.max(-1, ...notes.flatMap((e) => e.how?.force?.points ?? [])), vel: Math.max(0, ...notes.map((e) => e.vel)) };
  });
});
told[0].forEach((a, i) => { if (a.notes) console.log(`${a.name.padEnd(26)} ${String(a.notes).padStart(3)} notes   as he means it ${a.loud.toFixed(1)} (force to ${a.force.toFixed(2)}, vel to ${a.vel.toFixed(2)})   flat ${told[1][i].loud.toFixed(1)}`); });
