// node test/same.js OTHER [GENRE:NUMBER | @PLAYER | @PLAYER:KIND ...]: whether this
// checkout and another write the same scores and the same samples. What a change that means to
// change nothing has to pass; and how long each takes, by turns.

import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [other, ...asked] = process.argv.slice(2);
const trees = [process.cwd(), resolve(other)].map((root) => (path) => import(pathToFileURL(`${root}/${path}`)));
// (Which songs there are is asked only of who names none: where there is no menu, players can be told apart all the same.)
const specs = asked.length ? asked : (await import("./songs.js")).WRITTEN.flatMap((file) => [1, 2].map((n) => `${file}:${n}`));
const SECONDS = 5, spent = [0, 0];
const plain = (events) => events.map(({ tape, src, ...e }) => JSON.stringify({ ...e, src: src && [src.text, src.from, src.to], tape: tape && [tape.kit, tape.bpm, tape.worn, tape.room, tape.beat.events.length] }));
let failed = 0;

/** A short line with all in it that a note may ask for. */
const LINE = [{ midi: 40, n: 20000 }, { midi: 52, n: 9000, slide: true }, { midi: 47, n: 12000, hard: true }, { midi: 59, n: 24000, bend: -12 }, { midi: 64, n: 30000, wob: 3 }, { midi: 71, n: 15000, vel: 0.3, mute: true }];

/** Both sides at the same work by turns, each first as often as the other; what each gave. */
let turn = 0;
function both(work) {
  const out = [];
  for (const i of turn++ & 1 ? [1, 0] : [0, 1]) { const began = performance.now(); out[i] = work(i); spent[i] += performance.now() - began; }
  return out;
}

/** How a player of each side sounds, dry: where they first differ, if they do. */
async function player(name, kind) {
  const makers = await Promise.all(trees.map(async (load) => (await load("players/index.js"))[name](...(kind ? [kind] : []))));
  const events = LINE.map((e, k) => ({ f: k * 20000 + 50, p: 0, vel: 0.9, heat: 0.8, hit: kind, ...e }));
  const play = (i) => {
    const inst = makers[i].make({ rate: 48000, bpm: 140 }), l = new Float32Array(128), r = new Float32Array(128), out = [];
    for (const job of inst.ready?.(events, 0) ?? []) { if (typeof job === "function") job(); else while (job.make()); }
    for (let at = 0, k = 0; at < 200000; at += 128) {
      l.fill(0); r.fill(0);
      while (events[k]?.f < at + 128) inst.note(events[k++]);
      inst.run(l, r, 0, 128); out.push(...l, ...r);
    }
    return out;
  };
  const [a, b] = both(play), i = a.findIndex((x, k) => x !== b[k]);
  for (let again = 0; again < 7; again++) both(play);
  if (makers.map(({ make, can, ...strip }) => JSON.stringify(strip)).reduce((x, y) => x !== y)) return "the strips differ";
  return i >= 0 ? `number ${i}: ${a[i]} and ${b[i]}` : a.every((x) => x === 0) ? "both are silent" : "";
}

/** Says how one of them went, and how long it took here against there. */
function told(spec, wrong, before) {
  if (wrong) failed++;
  console.log(`${wrong ? "DIFFERS" : "same   "} ${spec.padEnd(18)} ${((spent[0] - before[0]) / (spent[1] - before[1])).toFixed(2)} ${wrong}`);
}

for (const spec of specs) {
  const before = [...spent];
  if (spec[0] === "@") { told(spec, await player(...spec.slice(1).split(":")), before); continue; }
  const [genre, number] = spec.split(":");
  const sides = await Promise.all(trees.map(async (load) => {
    const [{ write, perform }, { Renderer }, song] = await Promise.all([load("music/song.js"), load("engine/render.js"), load(`songs/${genre}.js`)]);
    const made = write(song.default, `${genre}/${number}`), score = perform(made);
    // From its beginning, and as if one had jumped into its middle.
    return { score, renderers: [0, score.sections[score.sections.length >> 1].f + 777].map((start) => new Renderer(score, made, start)) };
  }));
  const [a, b] = sides.map((s) => plain(s.score.events));
  let wrong = a.length !== b.length ? `${a.length} and ${b.length} events` : a.findIndex((e, i) => e !== b[i]) >= 0 ? `event ${a.findIndex((e, i) => e !== b[i])} differs` : "";
  if (!wrong && sides[0].score.at.join() !== sides[1].score.at.join()) wrong = "the bars differ";
  for (let k = 0; k < 2 && !wrong; k++) for (let t = 0; !wrong && !sides[0].renderers[k].over && (k === 0 || t < 20); t += SECONDS) {
    const n = SECONDS * 48000 + 37;
    const heard = both((i) => { const L = new Float32Array(n), R = new Float32Array(n); sides[i].renderers[k].fill(L, R); return [L, R]; });
    for (let i = 0; i < n; i++) if (heard[0][0][i] !== heard[1][0][i] || heard[0][1][i] !== heard[1][1][i]) { wrong = `sample ${i} after ${t} s ${k ? "from the middle" : ""}: ${heard[0][0][i]} and ${heard[1][0][i]}`; break; }
  }
  told(spec, wrong, before);
}
console.log(`time here against there: ${(spent[0] / spent[1]).toFixed(2)}`);
process.exitCode = failed ? 1 : 0;
