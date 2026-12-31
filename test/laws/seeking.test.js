// Many who play or sing together, gone to in the middle of a chord they hold: as many are on each of its notes as when it is played to.
import { test } from "node:test";
import assert from "node:assert/strict";
import { notes, song } from "../../music/index.js";
import { perform } from "../../music/song.js";
import { Renderer } from "../../engine/render.js";
import { choir, flute, horn, monks, strings } from "../../players/index.js";

const RATE = 48000, DRY = { room: -60, echo: -60, duck: 0 };
const MANY = {
  "three contrabasses": strings("contrabass", { players: 3, ...DRY }), "five violins": strings("violin", { players: 5, ...DRY }), "eight cellos": strings("cello", DRY),
  "a choir": choir({ parts: ["alto", "tenor"], ...DRY }), monks: monks(DRY), "four horns": horn({ ensemble: true, ...DRY }), "four flutes": flute({ ensemble: true, ...DRY }),
};
/** A line played in beats of a second, and how loud it is (dB) for two seconds from each of some places: played to, and gone to; how far these are apart. */
function apart(player, line, bars, places) {
  const made = song({ bpm: 60, key: "e minor", seed: 1, players: { x: player } }, function* () { yield { bars, heat: 0.7, x: line }; }), score = perform(made), long = 2 * RATE;
  const heard = (start, n) => { const d = new Renderer(score, made, start), sides = [new Float32Array(n), new Float32Array(n)]; d.master = { run() {} }; d.fill(...sides); return sides; };
  const loud = (sides, from) => { let e = 0; for (const x of sides) for (let i = from; i < from + long; i++) e += x[i] ** 2; return 10 * Math.log10(e / long + 1e-12); };
  const all = heard(0, Math.ceil(Math.max(...places) * RATE) + long);
  return places.map((s) => { const f = Math.round(s * RATE); return loud(heard(f, long), 0) - loud(all, f); });
}
const told = (all) => all.map((x) => x.toFixed(2)).join(", ");

test("into a chord held for long one comes as loud as it is, but for how its players beat against each other", () => {
  const wrong = [];
  // Struck again three seconds before one hears it, its strings swing against each other from another place than when they have swung since
  // it began: that cannot be mended without playing all of it. So the middle of eight places has to be right, and none far off.
  for (const [name, player] of Object.entries(MANY)) {
    const off = apart(player, notes`1+3+5+8:16`, 4, [4, 5, 6, 7, 8, 9, 10, 11]), sorted = off.map(Math.abs).sort((a, b) => a - b);
    if (!((sorted[3] + sorted[4]) / 2 < 1.5 && sorted[7] < 4)) wrong.push(`${name}: ${told(off)} dB`);
  }
  assert.deepEqual(wrong, []);
});
