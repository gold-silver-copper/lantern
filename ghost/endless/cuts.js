// A break and the knife: two bars that somebody played, the ways a song has of cutting them, and bars put together by what stands where.
import { WIDE, some, weighed, wrapped } from "./deal.js";

export const KITS = ["break", "studio", "heavy", "wood", "press", "steel", "machine", "room", "hall", "blast", "metal"];

/** Two bars of a break in a metre: where its kicks, its snares and its ghosts stand, in sixteenths, and what goes over them. */
export function played(rand, meter, kit) {
  const bar = 4 * meter, back = meter === 3 ? rand.pick([4, 8], [4], [8]) : meter === 5 ? rand.pick([4, 12, 16], [4, 12], [8, 16]) : [4, 12], snare = new Set(back);
  for (const b of back) snare.add(bar + b);
  // (The second bar's last one comes late, or twice: that is how one knows a break again.)
  const last = bar + back.at(-1);
  if (rand.chance(0.45)) { snare.delete(last); snare.add(last + 2); } else if (rand.chance(0.6)) snare.add(last + 2);
  const free = Array.from({ length: 2 * bar }, (_, i) => i).filter((i) => !snare.has(i) && i % bar), kick = new Set([0]);
  if (rand.chance(0.7)) kick.add(bar);
  const likes = (i) => { const p = i % bar; return p % 4 === 2 ? 3 : p % 4 === 3 ? 1.6 : p % 4 === 1 ? 0.5 : 1.2; };
  for (const end = kick.size + rand.int(4, 7); kick.size < end;) kick.add(weighed(rand, free.map((i) => [likes(i) * (kick.has(i - 1) ? 0.6 : 1), i])));
  const sorted = (x) => [...x].sort((a, b) => a - b), quiet = free.filter((i) => i % 2 && !kick.has(i));
  const tops = weighed(rand, [
    [3, [["hat", "n => n % 2 === 0"]]], [2, [["ride", "n => n % 2 === 0"]]], [1.5, [["ride", "n => n % 4 === 0"], ["hat", "n => n % 4 === 2"]]], [1.5, [["hat", "n => n % 4 !== 3"]]],
    [1, [["hat", "n => n % 2 === 0 && n !== 14"], ["open", "[14]"]]], [1, [["bell", "n => n % 4 === 0"], ["hat", "n => n % 2 === 0"]]], [0.8, [["hat", "(n, bar) => n % (2 + bar % 2) === 0"]]],
  ]);
  return { kit, bar, kick: sorted(kick), snare: sorted(snare), ghost: rand.chance(0.6) ? sorted(some(rand, quiet, rand.int(3, 5))) : null, tops, at: rand.int(124, 148), meter };
}
/** Its rows, as few as will do. */
export function recorded(b, name) {
  const all = [...b.tops.map(([hit, rule]) => `.${hit}(${rule})`), `.kick([${b.kick.join(", ")}])`, `.snare([${b.snare.join(", ")}])`, ...(b.ghost ? [`.ghost([${b.ghost.join(", ")}])`] : []), `.record(${b.at})`], rows = [`const ${name} = drums("${b.kit}")`];
  for (const x of all) { if (rows.at(-1).length + x.length <= WIDE) rows[rows.length - 1] += x; else rows.push(...wrapped("  ", [x.replace(/, /g, ",\u0001")]).replaceAll("\u0001", " ").split("\n")); }
  return rows.join("\n");
}

/** The ways of cutting. `long`: how many eighths each takes; `has` what its inputs may be, the first usual. */
export const KNIVES = {
  chop: { names: ["chop", "snip", "hack", "nick", "peck", "click"], code: (n) => `const ${n} = (at, times = 4) =>\n  slice(at, { times })`, long: 1, usual: [4] },
  flip: { names: ["flip", "back", "undo", "inside"], code: (n) => `const ${n} = at => slice(at, { back: true })`, long: 1, usual: [] },
  climb: { names: ["climb", "stairs", "spiral", "hoist"], code: (n) => `const ${n} = (at, high = 12) =>\n  slice(at, { times: 8, climb: high, long: 2 })`, long: 2, usual: [12] },
  half: { names: ["half", "mud", "drag", "syrup"], code: (n) => `const ${n} = at => slice(at, { slow: 2, long: 2 })`, long: 2, usual: [] },
  tuned: { names: ["sing", "note", "pitch", "tuned"], code: (n) => `const ${n} = (at, by) =>\n  slice(at, { up: by })`, long: 1, usual: [] },
  three: { names: ["three", "trip", "limp"], code: (n) => `const ${n} = at =>\n  slice(at, { times: 3, long: 2 })`, long: 2, usual: [] },
  duck: { names: ["duck", "hide", "far"], code: (n) => `const ${n} = at => slice(at, { loud: 0.45 })`, long: 1, usual: [] },
};
/** One piece: an eighth of the tape, or `{ knife, args }`. */
const spelt = (x, names) => (x === null ? "null" : typeof x === "number" ? String(x) : `${names[x.knife]}(${x.args.join(", ")})`);
const long = (x) => (x && typeof x === "object" ? KNIVES[x.knife].long : 1);
const cut = (knife, ...args) => ({ knife, args: KNIVES[knife].usual.length && args.length > 1 && args.at(-1) === KNIVES[knife].usual[0] ? args.slice(0, -1) : args });

/** What of the tape is a snare, a kick, and neither, by eighths; and where in a bar the backbeats are. */
export function parts(b) {
  const many = b.bar / 2, eighth = (all) => [...new Set(all.filter((x) => x % 2 === 0).map((x) => x / 2))], snares = eighth(b.snare), kicks = eighth(b.kick);
  return { many, snares, kicks, loose: Array.from({ length: 2 * many }, (_, i) => i).filter((i) => !snares.includes(i)), backs: [...new Set(snares.filter((i) => i < many))] };
}
/** A bar put together: on its one a kick, on its backbeats a snare however it is cut, between them whatever `wild` (0 to 1) lets in; with `fill` its end runs on. */
export function bar(rand, p, knives, { wild = 0.3, fill = false } = {}) {
  const out = [], has = (k) => knives.includes(k), { many, snares, kicks, loose, backs } = p;
  const end = fill ? many - 2 : many;
  for (let i = 0; i < end;) {
    const room = Math.min(end, backs.find((b) => b > i) ?? end) - i, second = rand.chance(0.3) ? many : 0;
    if (backs.includes(i)) { const s = rand.pick(snares); out.push(has("chop") && rand.chance(0.25 + 0.5 * wild) ? cut("chop", s, rand.pick(wild > 0.6 ? [3, 4, 6, 8] : [2, 3, 4])) : has("tuned") && rand.chance(0.3 * wild) ? cut("tuned", s, rand.pick(3, 5, 7, -5)) : s); i++; continue; }
    if (i === 0) { out.push(rand.pick(kicks.filter((k) => k % many === 0).concat(0))); i++; continue; }
    if (!rand.chance(wild)) { const at = i + second; out.push(loose.includes(at) ? at : i); i++; continue; }
    const ways = [[1.5, () => (typeof out.at(-1) === "number" ? out.at(-1) : 0)], [1.5, () => rand.pick(loose)], [1, () => rand.pick(kicks)], ...(has("flip") ? [[1.4, () => cut("flip", rand.pick(rand.pick([snares, loose])))]] : []), ...(has("chop") ? [[1.2, () => cut("chop", rand.pick(loose), rand.pick(2, 2, 3))]] : []), ...(has("duck") ? [[1, () => cut("duck", rand.pick(snares))]] : []), ...(has("climb") && room >= 2 ? [[0.5, () => cut("climb", rand.pick(snares), rand.pick(12, 7, -12))]] : []), ...(has("three") && room >= 2 ? [[1, () => cut("three", rand.pick(loose))]] : []), ...(wild > 0.7 ? [[0.5, () => null]] : [])];
    const x = weighed(rand, ways)();
    out.push(x); i += long(x);
  }
  if (fill) { const s = rand.pick(snares); out.push(...(has("climb") && rand.chance(0.6) ? [cut("climb", s, rand.pick(12, 12, 7, 19))] : has("three") && rand.chance(0.5) ? [cut("three", s)] : has("chop") ? [cut("chop", s, rand.pick(3, 4, 6)), cut("chop", s, rand.pick(6, 8))] : [s, s])); }
  return out;
}
/** Bars after one another as one remembers them: the first again and again, another between, and the last runs on. */
export function phrase(rand, p, knives, wild, many = 4) {
  const a = bar(rand, p, knives, { wild: wild * 0.7 }), b = bar(rand, p, knives, { wild }), end = bar(rand, p, knives, { wild, fill: true });
  return many === 2 ? [a, end] : rand.pick([a, b, a, end], [a, a, b, end], [a, b, bar(rand, p, knives, { wild }), end], [a, end]);
}
/** What leads up to a blow: one piece that repeats itself more and more, in as many eighths as a bar has. */
export function roll(rand, p, knives) {
  const s = rand.pick(p.snares), { many } = p, grows = rand.pick([2, 2, 3, 3, 4, 4, 6, 8], [4, 4, 6, 6, 8, 8, 12, 16], [2, 3, 4, 5, 6, 8, 10, 12], [3, 3, 3, 4, 4, 6, 6, 12]);
  const own = Array.from({ length: many }, (_, i) => grows[Math.min(7, Math.floor((i * 8) / many))]);
  if (knives.includes("tuned") && rand.chance(0.5)) return { code: (n) => wrapped("  [", Array.from({ length: many }, (_, i) => String(Math.round((i * 12) / (many - 1)))), `].map(by => ${n.tuned}(${s}, by)),`, 3), uses: ["tuned"] };
  if (knives.includes("chop")) return { code: (n) => wrapped("  [", own.map(String), `].map(x => ${n.chop}(${s}, x)),`, 3), uses: ["chop"] };
  return { code: () => wrapped("  [", Array.from({ length: many }, (_, i) => (i < many / 2 ? (i % 2 ? s : 0) : s)).map(String), "],", 3), uses: [] };
}
/** Bars as rows, and the knives they ask for. */
export const rowed = (bars) => ({ code: (names) => bars.map((b) => wrapped("  [", b.map((x) => spelt(x, names)), "],", 3)).join("\n"), uses: [...new Set(bars.flat().filter((x) => x && typeof x === "object").map((x) => x.knife))] });
/** The break as it was played; or read by a rule that lands on its backbeats all the same: `(i, bar) => (i * 3 + bar) % 8`. */
export function straight(p) { return { code: () => `  (i, bar) => i + ${p.many} * (bar % 2),`, uses: [] }; }
export function ruled(rand, p) {
  const { many, snares, backs } = p, good = [];
  for (let k = 1; k < 2 * many; k++) for (let add = 0; add < 4; add++) { const at = (i, b) => (i * k + b * add) % (2 * many); let hits = 0; for (let b = 0; b < 4; b++) for (const x of backs) if (snares.includes(at(x, b))) hits++; if (k > 1 && hits >= 4 * backs.length * 0.6 && new Set(Array.from({ length: many }, (_, i) => at(i, 0))).size > many / 2) good.push([k, add]); }
  if (!good.length) return null;
  const [k, add] = rand.pick(good);
  return { code: () => `  ${add ? "(i, bar)" : "i"} => (i * ${k}${add ? ` + bar${add > 1 ? ` * ${add}` : ""}` : ""}) % ${2 * many},`, uses: [] };
}
