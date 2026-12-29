// node test/lab/keys/apart.js OTHER: how far each keyboard and struck thing here is from the same in another checkout.
// `same` is to the last bit. Else: the difference against the sound (dB), how unlike the two are by the yardstick
// of test/like.js (two takes of one instrument are some 3 apart), how much louder it has become (dB); and the time it takes against there.
import { resolve } from "node:path";
import { distance, unfolds } from "../../like.js";
import { RATE, heard, rms } from "../../laws/heard.js";
import { HOME } from "./sets.js";

const [here, there] = await Promise.all([HOME, resolve(process.argv[2])].map(async (root) => Object.assign({}, ...await Promise.all(["keys", "organs", "struck"].map((x) => import(`${root}/players/${x}.js`))))));
const all = {
  piano: [(o) => o.piano(), 48], "piano pedal": [(o) => o.piano({ pedal: true }), 43], "piano worn": [(o) => o.piano({ worn: 0.4 }), 55], "piano top": [(o) => o.piano(), 88],
  clavinet: [(o) => o.clavinet(), 45], epiano: [(o) => o.epiano(), 52], "epiano pedal": [(o) => o.epiano({ pedal: true }), 57],
  tonewheels: [(o) => o.tonewheels(), 60], "tonewheels all": [(o) => o.tonewheels({ bars: "868654321", spin: 1, drive: 0.8 }), 55], accordion: [(o) => o.accordion(), 60], bandoneon: [(o) => o.bandoneon({ shake: 0.5 }), 57],
  "vibraphone still": [(o) => o.vibraphone({ motor: 0, pedal: true }), 65], gong: [(o) => o.gong(), 56], "gong great": [(o) => o.gong({ ring: 0.8 }), 36], tamtam: [(o) => o.tamtam(), 38],
};
for (const stop of ["front", "back", "both", "full", "lute"]) all[`harpsichord ${stop}`] = [(o) => o.harpsichord({ stop }), 52];
for (const stop of ["principal", "flute", "reed", "full", "pedal"]) all[`organ ${stop}`] = [(o) => o.organ(stop, { tremulant: 0.2 }), stop === "pedal" ? 36 : 55];
for (const [name, midi] of Object.entries({ marimba: 55, vibraphone: 65, glockenspiel: 84, xylophone: 74, balafon: 57, musicbox: 82, steelpan: 66, tubular: 67, churchbell: 52, templebell: 48, bowl: 60, saron: 72, bonang: 72, kempul: 48 })) all[name] = [(o) => o[name](), midi];

// A chord, the same key fast, a tune that lets go, and a long note at the end; soft and hard.
const phrase = (m) => [...[0, 4, 7].map((d) => ({ midi: m + d, n: 0.5 * RATE, vel: 0.6 })), ...[0, 1, 2, 3].map((k) => ({ midi: m, at: 0.6 + 0.1 * k, n: 0.08 * RATE, vel: 0.4 + 0.15 * k })),
  ...[2, 5, 9].map((d, k) => ({ midi: m + d, at: 1.1 + 0.25 * k, n: 0.3 * RATE, vel: 0.9 - 0.3 * k })), { midi: m - 5, at: 2, n: RATE, vel: 1 }];
for (const [name, [make, m]] of Object.entries(all)) {
  const took = [[], []], sound = [];
  for (let turn = 0; turn < 9; turn++) for (const k of turn & 1 ? [1, 0] : [0, 1]) { const t = performance.now(); sound[k] = heard(make([here, there][k]), phrase(m), 4); if (turn > 1) took[k].push(performance.now() - t); }
  const mid = (x) => x.sort((a, b) => a - b)[x.length >> 1], times = `times ${(mid(took[0]) / mid(took[1])).toFixed(2)}`;
  const [[L, R], [l, r]] = sound, loud = (a, b) => Math.hypot(rms(a, 0, 4), rms(b, 0, 4));
  if (L.every((v, i) => v === l[i] && R[i] === r[i])) { console.log(`${name.padEnd(20)} same                                   ${times}`); continue; }
  const db = (x) => (20 * Math.log10(x)).toFixed(1).padStart(6), off = loud(L.map((v, i) => v - l[i]), R.map((v, i) => v - r[i])), [a, b] = [[L, R], [l, r]].map(([x, y]) => unfolds(x.map((v, i) => v + y[i])));
  console.log(`${name.padEnd(20)} off by ${db(off / loud(l, r))} dB, unlike ${distance(a, b).toFixed(2)}, louder ${db(loud(L, R) / loud(l, r))}   ${times}`);
}
