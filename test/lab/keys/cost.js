// node test/lab/keys/cost.js [WHICH]: what each (or those whose name has WHICH in it) costs against `evening`, by turns; and, of all, how loud each is (wanted: -17).
import { heard } from "../../laws/heard.js";
import { level } from "../../level.js";
import { players } from "./sets.js";

const which = process.argv[2];
const versions = { evening: await players("evening"), now: await players("now") }, six = [36, 48, 55, 60, 64, 72];
const what = {
  "piano C1": [(o) => o.piano(), [24]], "piano C2": [(o) => o.piano(), [36]], "piano C4": [(o) => o.piano(), [60]], "piano 6": [(o) => o.piano(), six], "piano pedal 6": [(o) => o.piano({ pedal: true }), six], "piano worn 6": [(o) => o.piano({ worn: 0.3 }), six],
  "harpsichord back C2": [(o) => o.harpsichord(), [36]], "harpsichord back 6": [(o) => o.harpsichord(), six], "harpsichord full 6": [(o) => o.harpsichord({ stop: "full" }), six],
  "epiano 6": [(o) => o.epiano(), six], "clavinet 6": [(o) => o.clavinet(), six], "organ full 6": [(o) => o.organ("full"), six], "organ principal 1": [(o) => o.organ(), [60]], "tonewheels 6": [(o) => o.tonewheels(), six], "accordion 6": [(o) => o.accordion(), six],
  marimba: [(o) => o.marimba(), [60]], vibraphone: [(o) => o.vibraphone(), [60]], churchbell: [(o) => o.churchbell(), [60]], bonang: [(o) => o.bonang(), [72]], saron: [(o) => o.saron(), [72]], tamtam: [(o) => o.tamtam(), [38]], gong: [(o) => o.gong(), [40]], "gong high": [(o) => o.gong(), [60]],
};
for (const [name, [make, notes]] of Object.entries(what).filter(([name]) => !which || name.includes(which))) {
  const took = { evening: [], now: [] }, events = notes.map((midi) => ({ midi, n: 96000, vel: 0.85 }));
  for (let turn = 0; turn < 13; turn++) for (const v of turn & 1 ? ["now", "evening"] : ["evening", "now"]) { const t = performance.now(); heard(make(versions[v]), events, 2); if (turn > 2) took[v].push((performance.now() - t) / 2); }
  const mid = (x) => x.sort((a, b) => a - b)[x.length >> 1], [a, b] = [mid(took.evening), mid(took.now)];
  console.log(`${name.padEnd(22)} evening ${a.toFixed(1)}  now ${b.toFixed(1)} ms/s  times ${(b / a).toFixed(2)}`);
}
if (which) process.exit();
const o = versions.now, all = { piano: o.piano(), "piano worn": o.piano({ worn: 0.5 }), "piano pedal": o.piano({ pedal: true }), clavinet: o.clavinet(), epiano: o.epiano(), tonewheels: o.tonewheels(), accordion: o.accordion(), bandoneon: o.bandoneon() };
for (const s of ["front", "back", "both", "full", "lute"]) all[`harpsichord ${s}`] = o.harpsichord({ stop: s });
for (const s of ["principal", "flute", "reed", "full", "pedal"]) all[`organ ${s}`] = o.organ(s);
for (const k of ["marimba", "vibraphone", "glockenspiel", "xylophone", "balafon", "musicbox", "steelpan", "tubular", "churchbell", "templebell", "bowl", "saron", "bonang", "kempul", "tamtam", "gong"]) all[k] = o[k]();
for (const [name, p] of Object.entries(all)) { const l = level(p); console.log(`level ${name.padEnd(20)} ${l.toFixed(1)}${Math.abs(l + 17) > 0.7 ? `   its trim: ${(p.trim - 17 - l).toFixed(1)}` : ""}`); }
