// node test/lab/trap/numbers.js OTHER [HOW-MANY]: trap's songs here and in another checkout, in numbers.
// Everything is read off the score, so that both are measured alike.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { unlike } from "../../../music/grow.js";
import { random } from "../../../music/random.js";

const [other, many = "100"] = process.argv.slice(2), N = Number(many);
const mean = (all) => all.reduce((a, b) => a + b, 0) / (all.length || 1), at = (all, p) => [...all].sort((a, b) => a - b)[Math.floor(p * (all.length - 1))];
const show = (all) => `mean ${mean(all).toFixed(3)}  tenth ${at(all, 0.1)?.toFixed(3)}  most tenth ${at(all, 0.9)?.toFixed(3)}  (${all.length})`;
/** The first four bars somebody plays in a scene, as `unlike` reads a line. */
const line = (score, x, who, test = () => true) => {
  const p = score.players.indexOf(who), events = score.events.filter((e) => e.p === p && e.f >= x.f && e.f < x.f + x.n && test(e)).map((e) => ({ at: (4 * x.bars * (e.f - x.f)) / x.n, degree: e.midi, hit: e.hit })).filter((e) => e.at < 16);
  return { len: 16, events };
};
const level = (x) => { const low = Math.min(...x.events.map((e) => e.degree)); return { ...x, events: x.events.map((e) => ({ ...e, degree: e.degree - low })) }; };
const beats = (x) => ({ ...x, events: x.events.map((e) => ({ at: e.at, hit: "x" })) });

for (const [name, root] of [["now", "."], ["before", other]]) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`));
  const [{ write, perform }, { default: song }] = [await load("music/song.js"), await load("songs/trap.js")];
  const out = { near: { hook: [], low: [], hats: [] }, far: { hook: [], low: [], hats: [] } }, jumps = new Map(), times = [], long = [], first = [], final = [], forms = [], kinds = [];
  for (let n = 0; n <= N; n++) {
    const t = performance.now(), made = write(song, `trap/${n}`), score = perform(made), ms = performance.now() - t;
    if (!n) continue;
    times.push(ms); long.push(score.sounding / score.rate); kinds.push(made.kind); forms.push(score.sections.map((x) => x.name + x.bars).join(" "));
    for (const [who, player, test] of [["hook", "hook"], ["low", "low"], ["hats", "drums", (e) => e.hit === "hat" || e.hit === "open"]]) {
      const lines = score.sections.map((x) => line(score, x, player, test)).filter((x) => x.events.length > 5);
      for (let i = 1; i < lines.length; i++) out.near[who].push(unlike(lines[i], lines[i - 1]));
      if (who === "hook") score.sections.map((x) => [x.name, line(score, x, player)]).filter(([, x]) => x.events.length > 5).forEach(([to, x], i, all) => { if (i) { const key = `${all[i - 1][0]} > ${to}`; jumps.set(key, [...(jumps.get(key) ?? []), unlike(x, all[i - 1][1])]); } });
      if (lines.length > 1) out.far[who].push(unlike(lines.at(-1), lines[0]));
      if (who === "hook") { first.push(level(lines[0])); final.push(level(lines.at(-1))); }
    }
  }
  console.log(`\n== ${name}: ${N} songs`);
  for (const what of ["near", "far"]) for (const who of ["hook", "low", "hats"]) console.log(`${what === "near" ? "a scene and the next" : "the first and the last"}, ${who}: ${show(out[what][who])}`);
  const pairs = (all, f) => { const x = []; for (let i = 0; i < all.length; i++) for (let k = i + 1; k < all.length; k++) x.push(f(all[i], all[k])); return x; };
  for (const [what, all] of [["first", first], ["last", final]]) console.log(`two songs' ${what} tunes, unlike: ${show(pairs(all, unlike))}; their rhythms: ${show(pairs(all.map(beats), unlike))}`);
  console.log(`the hook, by what follows what: ${[...jumps].filter(([, x]) => x.length > 9).sort((a, b) => mean(b[1]) - mean(a[1])).map(([key, x]) => `${key} ${mean(x).toFixed(2)} (${x.length})`).join("; ")}`);
  console.log(`forms: ${new Set(forms).size} of ${N}; kinds: ${[...new Set(kinds)].map((k) => `${k} ${kinds.filter((x) => x === k).length}`).join(", ")}`);
  console.log(`seconds: ${show(long)}, ${Math.min(...long).toFixed(0)} to ${Math.max(...long).toFixed(0)}`);
  console.log(`written in ms: ${show(times)}, worst ${Math.max(...times).toFixed(0)}`);
}

// What only the new ones have: rules, and what they did.
const { life } = await import("../../../songs/trap.js");
const WHO = ["tune", "low", "hats", "talk", "way"], used = new Map(), born = [], stood = Object.fromEntries(WHO.map((w) => [w, []])), moved = Object.fromEntries(WHO.map((w) => [w, []])), ends = new Set(), most = [], last = [];
for (let n = 1; n <= N; n++) {
  const { ages } = life(random(`trap/${n}`).fork("life")), all = ages.flat(), mine = new Set();
  for (const w of WHO) {
    const steps = all.map((x) => x[w]).filter((x, i, l) => x !== l[i - 1]).slice(1);
    for (const { by } of steps) { if (by) used.set(`${w}: ${by}`, (used.get(`${w}: ${by}`) ?? 0) + 1); if (by && /, and |, undone|had learnt/.test(by)) mine.add(`${w}: ${by}`); }
    moved[w].push(...steps.filter((x) => !/something else|does what the|home again/.test(x.by ?? "")).map((x) => x.step));
    stood[w].push(steps.filter((x) => !x.by).length / (steps.length || 1));
  }
  born.push(mine.size); most.push(Math.max(...all.map((x) => x.tune.far))); last.push(all.at(-1).tune.far); ends.add(JSON.stringify(all.at(-1).tune.term));
}
console.log(`\nborn rules that were used, a song: ${show(born)}; ends: ${ends.size} of ${N}`);
console.log(`the tune, as far from the first as it ever gets: ${show(most)}; at the end: ${show(last)}`);
for (const w of WHO) console.log(`${w}, from one age to the next: ${show(moved[w])}; stood still: ${mean(stood[w]).toFixed(3)}`);
console.log([...used].sort((a, b) => b[1] - a[1]).slice(0, 90).map(([x, n]) => `${String(n).padStart(4)} ${x}`).join("\n"));
