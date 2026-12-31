// node test/lab/mouths.js OTHER [HERE]: a mouth's changing spectrum, without its sub, over four turns after the first.
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { RATE, heard, rms } from "../laws/heard.js";
import { spectrum } from "../like.js";

const names = "deep wub yoi growl bark talk horn hollow metal radio water grind pluck colour tear".split(" ");
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const distance = (a, b) => mean(a.map((x, i) => Math.abs(x - b[i])));
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

/** Take out one shared curve in time, allowing each band its own depth and sign. What remains: RMS dB and fraction of variance. */
function apart(bands) {
  const centred = bands.map((band) => { const mid = mean(band); return band.map((x) => x - mid); });
  const cov = centred.map((a) => centred.map((b) => dot(a, b) / a.length));
  const total = cov.reduce((s, row, i) => s + row[i], 0);
  if (total < 1e-12) return { db: 0, fraction: 0 };
  // Power iteration from each column: no single start is safe when bands move in opposite directions.
  let shared = 0;
  for (let v of cov) for (let i = 0; i < 24; i++) {
    const norm = Math.sqrt(dot(v, v));
    if (!norm) break;
    const u = v.map((x) => x / norm);
    v = cov.map((row) => dot(row, u));
    shared = Math.max(shared, dot(v, u));
  }
  const left = Math.max(0, total - shared);
  return { db: Math.sqrt(left / bands.length), fraction: left / total };
}

/** Planted band levels: a low pass sweeping two octaves, two peaks travelling in opposite directions, and two copies of one pulse. */
function planted() {
  const draw = (f) => Array.from({ length: 15 }, (_, k) => Array.from({ length: 24 }, (_, i) => f(k, Math.PI * i / 12)));
  const peak = (x) => 20 * Math.exp(-0.5 * x * x);
  const low = apart(draw((k, t) => -10 * Math.log10(1 + 2 ** (8 * ((k - 7) / 4 - Math.cos(t))))));
  const pair = draw((k, t) => peak(k - 3 - 2 * Math.cos(t)) + peak(k - 11 + 2 * Math.cos(t)));
  const two = apart(pair), louder = apart(pair.map((a) => a.map((v) => v + 12)));
  const same = apart(draw((k, t) => k * Math.sin(t))), shifted = apart(draw((k, t) => k * Math.sin(t + (k < 9 ? 0 : Math.PI / 2))));
  console.log({ low, two, louder, same, shifted });
  assert.ok(low.fraction < 0.15 && two.fraction > 0.25 && two.db > low.db);
  assert.ok(Math.abs(two.db - louder.db) < 1e-8 && Math.abs(two.fraction - louder.fraction) < 1e-8);
  assert.ok(same.fraction < 1e-8 && shifted.fraction > 0.15);
}

function turn(player, midi, grit, wob) {
  const seconds = 0.5 / wob, end = 5 * seconds;
  const [l, r] = heard(player, [{ midi, wob, heat: 1, n: (end + 1) * RATE, how: { grit: { points: [grit], from: 0, to: 1 } } }], end + 0.1);
  const x = l.map((v, i) => (v + r[i]) / 2);
  // Average equal phases to count what comes round with the mouth rather than the beating of the oscillators.
  const frames = Array.from({ length: 24 }, (_, i) => {
    const turns = [1, 2, 3, 4].map((k) => spectrum(x, seconds * (k + i / 24)).slice(12, 27));
    return turns[0].map((_, k) => mean(turns.map((s) => s[k])));
  });
  const peak = Math.max(...frames.map((b) => Math.max(...b)));
  const bands = Array.from(frames[0], (_, k) => frames.map((b) => Math.max(-55, b[k] - peak)));
  const swing = mean(bands.map((band) => { const a = band.toSorted((a, b) => a - b); return a[21] - a[2]; }));
  return { level: 20 * Math.log10(rms(x, seconds, end)), swing, ...apart(bands), shape: bands.flat() };
}
async function mouths(root) {
  const { wobble } = await import(pathToFileURL(resolve(root, "players/bass.js")));
  return names.map((name) => {
    const player = wobble(name, { sub: 0 });
    const turns = [29, 36, 43].flatMap((midi) => [0, 1].flatMap((grit) => [0.5, 2].map((wob) => turn(player, midi, grit, wob))));
    const avg = (key) => mean(turns.map((x) => x[key]));
    return { name, db: avg("db"), fraction: avg("fraction"), swing: avg("swing"), level: avg("level") + player.trim, shape: turns.flatMap((x) => x.shape) };
  });
}
planted();
const old = await mouths(process.argv[2]), now = process.argv[3] ? await mouths(process.argv[3]) : old;
for (const [i, b] of now.entries()) {
  const a = old[i], closest = old.map((x) => [x.name, distance(x.shape, b.shape)]).sort((u, v) => u[1] - v[1]);
  const both = (key) => `${a[key].toFixed(3)} to ${b[key].toFixed(3)}`;
  console.log(`${b.name.padEnd(7)} apart ${both("db")} dB, fraction ${both("fraction")}, swing ${both("swing")}, level change ${(b.level - a.level).toFixed(2)} dB, nearest ${closest.slice(0, 2).map(([name, d]) => `${name} ${d.toFixed(2)}`).join(", ")}`);
}
