// node test/lab/text/why.js BASE GENRE:NUMBER:hot|calm ...: what it is that makes a song sound otherwise here
// than there: the score of BASE with one thing at a time as it is here, and how far that is from BASE.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { unlike } from "../../passages.js";

const [base, ...asked] = process.argv.slice(2), LONG = 12 * 48000;
const trees = [".", base].map((root) => (path) => import(pathToFileURL(`${resolve(root)}/${path}`)));
for (const spec of asked) {
  const [genre, n, which] = spec.split(":");
  const [now, then] = await Promise.all(trees.map(async (load) => {
    const [{ write, perform }, { Renderer }, song] = await Promise.all([load("music/song.js"), load("engine/render.js"), load(`songs/${genre}.js`)]);
    const made = write(song.default, `${genre}/${n}`), score = perform(made), hot = which === "hot";
    return { made, score, Renderer, at: score.sections.reduce((a, b) => ((hot ? b.heat > a.heat : b.heat < a.heat) ? b : a)) };
  }));
  const render = (side, events) => { const L = new Float32Array(LONG), R = new Float32Array(LONG); new side.Renderer({ ...side.score, events }, side.made, then.at.f).fill(L, R); return { L, R }; };
  // Each event there with the one here that is the same: of one player, by what it is, in the order of time.
  const what = (e) => `${e.p} ${e.hit ?? ""} ${e.midi ?? ""} ${e.tape ? "tape" : ""}`, by = (events) => Map.groupBy([...events].sort((a, b) => a.f - b.f), what), here = by(now.score.events), pair = new Map();
  for (const [key, all] of by(then.score.events)) all.forEach((e, i) => pair.set(e, here.get(key)?.[i]));
  const near = [...pair].filter(([e]) => e.f + e.n > then.at.f - 3 * 48000 && e.f < then.at.f + LONG), differs = new Map();
  for (const [e, o] of near) for (const k of ["f", "n", "vel", "heat", "rate", "from", "slide", "how"]) if (!o || JSON.stringify(e[k]) !== JSON.stringify(o[k])) {
    const key = `${then.score.players[e.p]} ${k}`, d = differs.get(key) ?? { many: 0, most: 0 };
    d.many++; if (typeof e[k] === "number" && o) d.most = Math.max(d.most, Math.abs(e[k] - o[k]));
    differs.set(key, d);
  }
  console.log(`\n${spec}, "${then.at.name}", ${near.length} events, heat ${then.at.heat} there and ${now.at.heat} here`);
  for (const [key, { many, most }] of differs) console.log(`   ${key.padEnd(16)} ${many} differ, by ${most.toPrecision(3)} at most`);
  const old = render(then, then.score.events), say = (name, x) => console.log(`   ${name.padEnd(34)} ${unlike(old, x).mean.toFixed(3)} dB`);
  say("all as it is here", render(now, now.score.events));
  say("the score of here, played there", render(then, now.score.events));
  say("the score of there, played here", render(now, then.score.events));
  for (const k of ["f", "n", "vel", "heat", "rate", "from", "how"]) say(`only ${k}`, render(then, then.score.events.map((e) => { const o = pair.get(e); return o && k in o ? { ...e, [k]: o[k] } : e; }).sort((a, b) => a.f - b.f || a.p - b.p)));
}
