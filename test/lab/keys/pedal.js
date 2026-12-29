// node test/lab/keys/pedal.js OTHER: the pedal as a gesture against the option it was in another checkout: the same samples,
// and how long each takes, by turns; and a piano that is never asked for it.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { RINGS, heard } from "../../laws/heard.js";

const [now, was] = await Promise.all([process.cwd(), resolve(process.argv[2])].map((root) => import(pathToFileURL(`${root}/players/index.js`))));
const line = (how) => Array.from({ length: 24 }, (_, i) => [0, 4, 7].map((d) => ({ midi: 45 + d + ((i * 5) % 24), at: i / 3, n: 12000, vel: 0.4 + 0.02 * i, how }))).flat();
for (const [name, one, other, how] of [
  ["piano, down", now.piano(), was.piano({ pedal: true }), RINGS], ["worn, down", now.piano({ worn: 0.6 }), was.piano({ worn: 0.6, pedal: true }), RINGS],
  ["epiano, down", now.epiano(), was.epiano({ pedal: true }), RINGS], ["piano, up", now.piano(), was.piano(), undefined], ["vibraphone, up", now.vibraphone(), was.vibraphone(), undefined],
]) {
  const spent = [0, 0], out = [];
  for (let k = 0; k < 12; k++) for (const i of k & 1 ? [1, 0] : [0, 1]) { const began = performance.now(); out[i] = heard([one, other][i], line(how), 9); if (k > 1) spent[i] += performance.now() - began; }
  const at = out[0][0].findIndex((x, i) => x !== out[1][0][i]);
  console.log(`${name.padEnd(16)} ${at < 0 ? "same" : `differs from sample ${at}`}   ${(spent[0] / 90).toFixed(1)} ms/s, ${(spent[0] / spent[1]).toFixed(2)} times as long`);
}
