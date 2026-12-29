// node test/same.js OTHER [GENRE:NUMBER | @PLAYER | @PLAYER:KIND ...]: whether this
// checkout and another write the same scores and the same samples. What a change that means to
// change nothing has to pass; and how long each takes, by turns.

import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { SONGS } from "../songs/index.js";

const [other, ...asked] = process.argv.slice(2);
const trees = [process.cwd(), resolve(other)].map((root) => (path) => import(pathToFileURL(`${root}/${path}`)));
const specs = asked.length ? asked : SONGS.flatMap(({ file, numbered }) => (numbered ? [1, 2] : [1]).map((n) => `${file}:${n}`));
const SECONDS = 5, spent = [0, 0];
const plain = (events) => events.map(({ tape, src, ...e }) => JSON.stringify({ ...e, src: src && [src.text, src.from, src.to], tape: tape && [tape.kit, tape.bpm, tape.worn, tape.room, tape.beat.events.length] }));
let failed = 0;

/** A short line with all in it that a note may ask for. */
const LINE = [{ midi: 40, n: 20000 }, { midi: 52, n: 9000, slide: true }, { midi: 47, n: 12000, hard: true }, { midi: 59, n: 24000, bend: -12 }, { midi: 64, n: 30000, wob: 3 }, { midi: 71, n: 15000, vel: 0.3, mute: true }];

/** How a player of each side sounds, dry: where they first differ, if they do. */
async function player(name, kind) {
  const [a, b] = await Promise.all(trees.map(async (load, i) => {
    const made = (await load("players/index.js"))[name](...(kind ? [kind] : [])), { make, ...strip } = made, inst = make({ rate: 48000, bpm: 140 });
    const events = LINE.map((e, k) => ({ f: k * 20000 + 50, p: 0, vel: 0.9, heat: 0.8, hit: kind, ...e })), L = new Float32Array(200064), R = new Float32Array(200064), began = performance.now();
    for (const job of inst.ready?.(events, 0) ?? []) job();
    for (let at = 0, k = 0; at < L.length; at += 128) { while (events[k]?.f < at + 128) inst.note(events[k++]); inst.run(L, R, at, at + 128); }
    spent[i] += performance.now() - began;
    return { L, R, strip: JSON.stringify(strip) };
  }));
  const i = a.L.findIndex((x, k) => x !== b.L[k] || a.R[k] !== b.R[k]);
  return a.strip !== b.strip ? "the strips differ" : i >= 0 ? `sample ${i}: ${a.L[i]} and ${b.L[i]}` : a.L.every((x) => x === 0) ? "both are silent" : "";
}

for (const spec of specs) {
  if (spec[0] === "@") {
    const wrong = await player(...spec.slice(1).split(":"));
    if (wrong) failed++;
    console.log(`${wrong ? "DIFFERS" : "same   "} ${spec} ${wrong}`);
    continue;
  }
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
    const heard = sides.map((s, i) => { const L = new Float32Array(n), R = new Float32Array(n), began = performance.now(); s.renderers[k].fill(L, R); spent[i] += performance.now() - began; return [L, R]; });
    for (let i = 0; i < n; i++) if (heard[0][0][i] !== heard[1][0][i] || heard[0][1][i] !== heard[1][1][i]) { wrong = `sample ${i} after ${t} s ${k ? "from the middle" : ""}: ${heard[0][0][i]} and ${heard[1][0][i]}`; break; }
  }
  if (wrong) failed++;
  console.log(`${wrong ? "DIFFERS" : "same   "} ${spec} ${wrong}`);
}
console.log(`time here against there: ${(spent[0] / spent[1]).toFixed(2)}`);
process.exitCode = failed ? 1 : 0;
