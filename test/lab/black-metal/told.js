// node test/lab/black-metal/told.js OTHER: how each song goes, whether its tune is still the one it had in another checkout, how long it is and takes.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { life } from "../../../music/black-metal.js";
import { random } from "../../../music/random.js";
import { perform, write } from "../../../music/song.js";
import blackMetal from "../../../songs/black-metal.js";

const old = await import(pathToFileURL(`${resolve(process.argv[2])}/music/black-metal.js`)), text = (x) => x.events.map((e) => `${e.at}:${e.degree}`).join(" ");
const kinds = {}, other = [], spent = [];
for (let n = 1; n <= 200; n++) {
  const seed = `black-metal/${n}`, a = life(random(seed)), b = old.life(random(seed)), t = performance.now(), made = write(blackMetal, seed);
  spent.push(performance.now() - t);
  if (text(a.first) !== text(b.first) || a.key !== b.key || a.kind !== b.kind) other.push(n);
  const s = perform(made), at = (f) => (f / s.rate).toFixed(0);
  (kinds[a.kind] ??= []).push(s.sounding / s.rate);
  if (n <= 24) console.log(`${n} ${a.kind}, ${a.key}, ${a.meter}/4, ${a.bpm}: ${s.sections.map((x) => `${at(x.f)} ${x.name}`).join(", ")}, ${at(s.sounding)} it is over`);
}
console.log(`another tune, key or kind than it had: ${other.length} of 200: ${other.join(" ")}`);
for (const [kind, all] of Object.entries(kinds)) { all.sort((x, y) => x - y); console.log(`${kind}: ${all.length} songs, ${all[0].toFixed(0)} to ${all.at(-1).toFixed(0)} s, middle ${all[all.length >> 1].toFixed(0)}`); }
const worst = spent.indexOf(Math.max(...spent)) + 1;
spent.sort((x, y) => x - y);
console.log(`written in ${spent[100].toFixed(0)} ms, at most ${spent[199].toFixed(0)} (song ${worst})`);
