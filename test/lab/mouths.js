// node test/lab/mouths.js OTHER: one turn at a time, without the sub. Can each mouth still be recognised by its changing spectrum?
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { RATE, heard, rms } from "../laws/heard.js";
import { spectrum } from "../like.js";

const names = "deep wub yoi growl bark talk horn hollow metal radio water grind pluck colour tear".split(" ");
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const distance = (a, b) => mean(a.map((x, i) => Math.abs(x - b[i])));
/** A band has to move within a turn, not merely from one note to another. Count nothing 55 dB below the strongest band. */
function turn(player, midi, grit, wob) {
  const seconds = 0.5 / wob;
  const [l, r] = heard(player, [{ midi, wob, heat: 1, n: 3 * RATE, how: { grit: { points: [grit], from: 0, to: 1 } } }], 2 * seconds + 0.1);
  const x = l.map((v, i) => (v + r[i]) / 2);
  const frames = Array.from({ length: 24 }, (_, i) => spectrum(x, seconds * (1 + i / 24)).slice(12, 27));
  const peak = Math.max(...frames.map((b) => Math.max(...b)));
  const bands = Array.from(frames[0], (_, k) => frames.map((b) => Math.max(-55, b[k] - peak)));
  const motion = mean(bands.map((band) => { const a = band.toSorted((a, b) => a - b); return a[21] - a[2]; }));
  return { level: 20 * Math.log10(rms(x, seconds, 2 * seconds)), motion, shape: bands.flat() };
}
async function mouths(root) {
  const { wobble } = await import(pathToFileURL(resolve(root, "players/bass.js")));
  return names.map((name) => {
    const player = wobble(name, { sub: 0 });
    const turns = [29, 36, 43].flatMap((midi) => [0, 1].flatMap((grit) => [0.5, 2].map((wob) => turn(player, midi, grit, wob))));
    return { name, motion: mean(turns.map((x) => x.motion)), level: mean(turns.map((x) => x.level)) + player.trim, shape: turns.flatMap((x) => x.shape) };
  });
}
const old = await mouths(process.argv[2]), now = await mouths(".");
for (const [i, b] of now.entries()) {
  const a = old[i], closest = old.map((x) => [x.name, distance(x.shape, b.shape)]).sort((u, v) => u[1] - v[1]);
  console.log(`${b.name.padEnd(7)} swing ${a.motion.toFixed(2)} to ${b.motion.toFixed(2)} dB, level change ${(b.level - a.level).toFixed(2)} dB, nearest ${closest.slice(0, 2).map(([name, d]) => `${name} ${d.toFixed(2)}`).join(", ")}`);
}
