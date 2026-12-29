// node test/lab/drums/fit.js KIT HIT MINUTES SEED held|free ROWS HELD: a drum's
// numbers fitted to real ones (ROWS of test/like/drums.js, commas between), then
// scored by the player itself on those and on strokes it never saw (HELD).
// `held`: how a head slackens is as Torin measured it (7% at full force, over
// with the drum's own energy) and only the rest is fitted. `free`: that too, for
// to know what a second fit alone would have gained.

import { Room } from "../../../players/dsp.js";
import { KITS } from "../../../players/drums-kits.js";
import { dice, near } from "../../../players/drums-ring.js";
import { compare, distance, onset, real, unfolds } from "../../like.js";
import fitted from "../../like/drums.js";
import held from "../../like/drums-held.js";

const [kit, hit, minutes, seed, how, names, unseen] = process.argv.slice(2), RATE = 48000, drum = KITS[kit].hits[hit], { room } = KITS[kit];
const rowsOf = (all, said) => said.split(",").map((name) => all.find((r) => r.name === name));
const refs = [];
for (const r of rowsOf(fitted, names).flatMap((q) => q.refs)) refs.push({ ...r, seen: unfolds(await real(r.path)) });

/** What may move, and between what: `*` by times, `+` by steps. */
const { hz, ring } = drum.d;
const MOVES = {
  hz: ["*", hz * 0.75, hz * 1.35], ring: ["*", ring * 0.3, ring * 3], damp: ["+", 0, 1.8], air: ["+", 0, 0.4], at: ["+", 0.02, 0.88], touch: ["*", 0.0002, 0.012], tilt: ["+", -9, 9], split: ["*", 0.0005, 0.03], more: ["*", 0.02, 5], send: ["*", 0.03, 2],
  "stick.0": ["*", 0.003, 5], "stick.1": ["*", 150, 6000], "stick.2": ["*", 800, 16000], "stick.3": ["*", 0.003, 0.15], "chest.0": ["*", 0.003, 3], "chest.1": ["*", 60, 900], "chest.2": ["*", 250, 6000], "chest.3": ["*", 0.02, 0.8],
  "wires.loud": ["*", 0.05, 80], "wires.slack": ["*", 0.0004, 0.1], "wires.spring": ["*", 60, 900], "wires.keeps": ["+", 0.05, 0.75], "wires.even": ["+", 0.4, 0.95], "wires.high": ["*", 3000, 14000], "wires.lift": ["*", 0.0005, 0.009], "wires.tune": ["*", 150, 1500],
  "ears.0": ["*", 15, 160], "ears.1": ["+", -8, 8], "ears.2": ["+", -12, 9], "ears.3": ["+", -9, 9], "ears.4": ["+", -12, 9],
  ...(how === "free" && { bend: ["+", 0, 0.5], settle: ["*", 0.01, 0.3] }),
};
const keys = Object.keys(MOVES), get = (d, key) => key.split(".").reduce((o, k) => o[k], d);
const start = { settle: 0.04, ...drum.d };
const where = keys.map((key) => { const [by, low, high] = MOVES[key], v = get(start, key); return by === "*" ? Math.log(v / low) / Math.log(high / low) : (v - low) / (high - low); });
function made(at) {
  const d = structuredClone(start);
  keys.forEach((key, i) => {
    const [by, low, high] = MOVES[key], path = key.split("."), last = path.pop(), v = by === "*" ? low * (high / low) ** at[i] : low + (high - low) * at[i];
    path.reduce((o, k) => o[k], d)[last] = Number(v.toPrecision(3));
  });
  return how === "free" ? d : { ...d, bend: 0.07, settle: Number((d.ring / 13.8).toPrecision(3)) };
}
/** A stroke in its room, in one channel. */
function heard(d, vel, take) {
  const [L, R] = drum.make(RATE, d, vel, 1 + take * 13 + Math.round(vel * 50) * 101), n = L.length, [a, b] = [new Float32Array(n), new Float32Array(n)];
  new Room(RATE, room.seconds, room.dark, room.size).run(L, R, a, b, 0, n);
  return onset(L.map((v, i) => (v + R[i] + (a[i] + b[i]) * d.send * room.much) / 2));
}
const score = (at) => { const d = made(at); let sum = 0; for (const r of refs) for (const take of [0, 1]) sum += distance(r.seen, unfolds(heard(d, r.vel, take))); return sum / refs.length / 2; };

// A few numbers at a time are moved a little; what is nearer is kept, and the steps grow while that goes well.
const die = dice(Number(seed)), until = performance.now() + minutes * 60000;
let [best, step, tried] = [score(where), 0.12, 1], here = where;
const first = best;
while (performance.now() < until) {
  const next = [...here];
  for (let k = 1 + Math.floor(die() * 5); k > 0; k--) { const i = Math.floor(die() * keys.length); next[i] = Math.min(1, Math.max(0, next[i] + near(die) * step * (die() < 0.1 ? 4 : 1))); }
  const now = score(next);
  tried++;
  if (now < best) { best = now; here = next; step = Math.min(0.3, step * 1.3); } else step = Math.max(0.01, step * 0.985);
}

const d = drum.d = made(here), told = [];
for (const r of [...rowsOf(fitted, names), ...rowsOf(held, unseen).map((q) => ({ ...q, name: `${q.name} HELD BACK` }))]) { const { name, mine, missing } = await compare(r); told.push(`${name} ${missing ? "left out" : mine.toFixed(2)}`); }
console.log(`${kit} ${hit} ${how} ${seed}: ${first.toFixed(2)} to ${best.toFixed(2)} in ${tried}; as played: ${told.join(", ")}\n  ${JSON.stringify(d)}`);
