// node test/level.js [NAME]: how loud each player is when all are asked for the
// same. A player's `trim` is right when it is within 1.5 dB of -17 here.
import { notes } from "../music/index.js";
import { perform, song } from "../music/song.js";
import * as players from "../players/index.js";
import { Renderer } from "../engine/render.js";

const line = notes`5:3/2 6:1/2 5:1 3:1 | 1':2 7:1 5:1 | 4:1 3:1 5:2 | 2:1 1:3`;
/** A player's level in dB on that line: its lows count less, as they do to an ear. */
export function level(player) {
  const made = song({ bpm: 120, key: "e minor", players: { x: { ...player, level: -20, room: -60, echo: -60, duck: 0 } } }, function* () { yield { bars: 4, heat: 0.8, x: line }; });
  const score = perform(made), n = score.sounding, [L, R] = [new Float32Array(n), new Float32Array(n)];
  new Renderer(score, made).fill(L, R);
  let [e, low] = [0, 0];
  for (let i = 0; i < n; i++) { const x = (L[i] + R[i]) / 2; low += (x - low) * 0.02; e += (x - low * 0.6) ** 2 + ((L[i] - R[i]) / 2) ** 2; }
  return 10 * Math.log10(e / n) + 20;
}
if (process.argv[1]?.endsWith("level.js")) {
  const not = new Set(["drums", "deck", "sweeps", "player", "Poly"]);
  for (const [name, make] of Object.entries(players)) {
    if (not.has(name) || (process.argv[2] && name !== process.argv[2])) continue;
    try { console.log(name.padEnd(16), level(make()).toFixed(1)); } catch (e) { console.log(name.padEnd(16), e.message); }
  }
}
