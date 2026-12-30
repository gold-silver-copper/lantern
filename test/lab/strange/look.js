// node test/lab/strange/look.js: which draw makes an invented instrument too loud. The loudest of the law's, with what was
// drawn for it, and the same with each draw set back to the usual one; then every bell with every wind and ring. And where a
// visitor comes: the song, his name, the second.
import { invented } from "../../../music/invented.js";
import { random } from "../../../music/random.js";
import { perform, write } from "../../../music/song.js";
import { asked } from "../../../players/dsp.js";
import { strange } from "../../../players/index.js";
import { RATE, heard, rms } from "../../laws/heard.js";
import { level } from "../../level.js";

const MIDIS = [45, 58, 71], dB = (x) => 20 * Math.log10(x);
/** As the law has it, trim and all; the same without what lies under 200 Hz and is hardly heard; and as test/level.js has it. */
function loud(p, midi) {
  const [L, R] = heard(p, [{ midi, n: 2 * RATE }], 2), x = L.map((v, i) => (v + R[i]) / 2), y = Float32Array.from(x);
  let [low, was] = [0, 0];
  for (let i = 0; i < x.length; i++) { was = x[i]; low += (was - low) * 0.026; y[i] = was - low; }
  return `${(dB(rms(x, 0.2, 1.9)) + p.trim).toFixed(1)} (over 200 Hz ${(dB(rms(y, 0.2, 1.9)) + p.trim).toFixed(1)}), in a line ${level(p).toFixed(1)}`;
}
for (let i = 0; i < 32; i++) {
  const { name, player } = invented(random(`song/${i}`)), midi = MIDIS[i % 3], [L, R] = heard(player, [{ midi, n: 2 * RATE }], 2);
  const l = dB(rms(L.map((v, k) => (v + R[k]) / 2), 0.2, 1.9)) + player.trim;
  if (l < -10) continue;
  const [drawn] = asked.get(player.make).given;
  console.log(`${name}, at ${midi}: ${loud(player, midi)}\n  ${JSON.stringify(drawn)}`);
  for (const key of Object.keys(drawn).filter((k) => !["by", "on"].includes(k))) { const { [key]: _, ...rest } = drawn; console.log(`  ${key.padEnd(7)} as usual: ${loud(strange(rest), midi)}`); }
  for (const other of MIDIS) console.log(`  at ${other}: ${loud(player, other)}`);
}
console.log("");
for (const of of ["templebell", "bowl", "saron", "bonang"]) for (const wind of [0.4, 1, 2.5]) for (const ring of [0.7, 1, 1.5]) console.log(`${of} wind ${wind} ring ${ring}: ${MIDIS.map((m) => { let s = 0; for (const seed of [1, 2, 3, 4]) { const [L, R] = heard(strange({ by: "breath", on: "bell", of, wind, ring, seed }), [{ midi: m, n: 2 * RATE }], 2); s += rms(L.map((v, k) => (v + R[k]) / 2), 0.2, 1.9) ** 2 / 4; } return `${m} ${(dB(Math.sqrt(s)) + 8.5).toFixed(1)}`; }).join(", ")}`);
console.log("");
for (const genre of ["living", "witch-house", "dungeon-synth"]) {
  const { default: exported } = await import(`../../../songs/${genre}.js`);
  for (let n = 1; n <= 40; n++) { const made = write(exported, `${genre}/${n}`), s = perform(made), x = s.sections.find(({ name }) => /^somebody brings the /.test(name)); if (x) console.log(`${genre} ${n}, "${made.title}": ${x.name}, at ${Math.floor(x.f / RATE)} s, by ${asked.get(made.players.guest.make).given[0].by} on ${asked.get(made.players.guest.make).given[0].on}`); }
}
