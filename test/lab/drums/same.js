// node test/lab/drums/same.js OTHER: every drum of every kit, here and in another
// checkout, sample by sample: soft to hard, pitched, turned round, choked, rolled
// and by each word; and tapes cut, crushed, slowed and turned. How long each took, by turns.

import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { hits, tape } from "../../../music/phrase.js";
import { KITS } from "../../../players/drums-kits.js";

/** How far under a stroke two ways to reckon the same may differ, dB. */
const ROUNDING = -90;
const RATE = 48000, roots = [process.cwd(), resolve(process.argv[2])];
const sides = await Promise.all(roots.map((root) => import(pathToFileURL(`${root}/players/drums.js`))));
const spent = [0, 0], first = [0, 0];

/** What a kit makes of events, their `f` and `n` in seconds. */
function played({ drums }, kit, events, seconds) {
  const all = events.map((e) => ({ vel: 0.72, heat: 0.8, ...e, f: Math.round(e.f * RATE), n: Math.round((e.n ?? 0.2) * RATE) }));
  const [L, R] = [new Float32Array(seconds * RATE), new Float32Array(seconds * RATE)], began = performance.now(), inst = drums(kit).make({ rate: RATE, bpm: 137 });
  for (const job of inst.ready(all, 0)) job();
  const ready = performance.now();
  let k = 0;
  for (let i = 0; i < L.length; i += 128) {
    let from = i;
    for (; k < all.length && all[k].f < i + 128; k++) { inst.run(L, R, from, all[k].f); from = all[k].f; inst.note(all[k]); }
    inst.run(L, R, from, Math.min(L.length, i + 128));
  }
  return { L, R, ready: ready - began, play: performance.now() - ready };
}

let failed = 0;
function same(what, kit, events, seconds) {
  const order = failed + what.length & 1 ? [0, 1] : [1, 0], out = [];
  for (const i of order) { out[i] = played(sides[i], kit, events, seconds); first[i] += out[i].ready; spent[i] += out[i].play; }
  const [a, b] = out;
  let [differ, most, top] = [0, 0, 0];
  for (let i = 0; i < a.L.length; i++) for (const s of ["L", "R"]) { const d = Math.abs(a[s][i] - b[s][i]); top = Math.max(top, Math.abs(b[s][i])); if (d || Number.isNaN(d)) { differ++; most = Math.max(most, d); } }
  const by = 20 * Math.log10(most / top), wrong = !top || !(by < ROUNDING);
  if (wrong) failed++;
  if (wrong || by > -Infinity) console.log(`${!top ? "SILENT " : wrong ? "DIFFERS" : "rounded"} ${kit} ${what}: ${differ} samples, by ${by.toFixed(0)} dB at most`);
}

for (const [kit, { hits: drumsOf }] of Object.entries(KITS)) {
  for (const hit of Object.keys(drumsOf)) {
    same(hit, kit, [0.12, 0.24, 0.36, 0.5, 0.66, 0.82, 1, 0.7, 0.7, 0.7, 0.7, 0.7].map((vel, i) => ({ hit, vel, f: 0.03 + i * 0.21, n: 0.3 })), 6);
    if (!drumsOf[hit].roll) same(`${hit}, played with`, kit, [{ f: 0 }, { f: 0.4, rate: 1.31 }, { f: 0.9, rev: true, n: 0.5 }, { f: 1.5, tone: "choke", n: 0.15 }, { f: 1.9, tone: "roll", n: 0.9 }, { f: 3, rate: 0.7, rev: true, n: 0.4 }].map((e) => ({ hit, ...e })), 5);
  }
  const rock = drumsOf.hat ? hits({ kick: "x--x--x---x--x--", snare: "----X--o-o--X--4", hat: "x-x-x-x-x-x-x---", open: "--------------x-", crash: "X---------------" }) : null;
  if (!rock) continue;
  same("all at once", kit, rock.loop(8).events.map((e) => ({ ...e, f: Number(e.at) * 0.44, n: Number(e.dur) * 0.44 })), 5);
  const reels = [tape(rock, kit), tape(rock, kit, { bpm: 170, worn: 0.8, room: 0.6 })].map((t) => t.events[0]);
  same("tapes", kit, [{}, { from: 1 }, { from: 2, rate: 1.4 }, { from: 1, rev: true }, { from: 3, crush: 6 }, { from: 0.5, slow: 2, grain: 0.04 }, { from: 2, rate: 0.6, rev: true }, { from: 3.7 }].flatMap((e, i) => reels.map((r, k) => ({ ...r, ...e, vel: 1, f: 0.4 * (2 * i + k), n: 0.36 }))), 7);
}
for (const midi of [33, 41.3, 48, 52.5, 60]) same(`timpani on ${midi}`, "march", [{ midi, f: 0.01 }, { midi, f: 0.7, vel: 1 }], 4);
console.log(`${failed} differ or are silent; here against there: made in ${(first[0] / first[1]).toFixed(2)} of the time, played in ${(spent[0] / spent[1]).toFixed(2)}`);
process.exitCode = failed ? 1 : 0;
