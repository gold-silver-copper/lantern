// node test/lab/text/unheard.js BASE: that nobody hears that a score is no finer than it can be written
// down: the hottest and the calmest twelve seconds of songs of every genre, before and after, beside half
// a decibel of treble; and whether any drum of any kit sounds otherwise when its stroke is longer.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { SONGS } from "../../../songs/index.js";
import { KITS } from "../../../players/drums-kits.js";
import { Biquad } from "../../../players/dsp.js";
import { drums } from "../../../players/drums.js";
import { unlike } from "../../passages.js";

const trees = [".", process.argv[2]].map((root) => (path) => import(pathToFileURL(`${resolve(root)}/${path}`))), LONG = 12 * 48000;
const shelf = (s) => Object.fromEntries(["L", "R"].map((k) => { const q = new Biquad(48000, "shelf", 2000, 0.6, 0.5); return [k, s[k].map((x) => q.run(x))]; }));
const seen = [];
for (const { file, numbered } of SONGS) for (const n of numbered ? [1, 2, 3] : [1]) for (const hot of [true, false]) {
  const [now, then] = await Promise.all(trees.map(async (load) => {
    const [{ write, perform }, { Renderer }, song] = await Promise.all([load("music/song.js"), load("engine/render.js"), load(`songs/${file}.js`)]);
    const made = write(song.default, `${file}/${n}`), score = perform(made), at = score.sections.reduce((a, b) => ((hot ? b.heat > a.heat : b.heat < a.heat) ? b : a)).f;
    const L = new Float32Array(LONG), R = new Float32Array(LONG);
    new Renderer(score, made, at).fill(L, R);
    return { L, R, events: score.events.length };
  }));
  const x = unlike(then, now), known = unlike(then, shelf(then));
  seen.push(x.mean);
  console.log(`${file} ${n} ${hot ? "hot " : "calm"}  ${x.mean.toFixed(3)} dB a band (the most tenth ${x.most.toFixed(2)}), ${x.cents.toFixed(1)} cents; half a decibel of treble is ${known.mean.toFixed(3)}; ${then.events} and ${now.events} events`);
}
seen.sort((a, b) => a - b);
console.log(`median ${seen[seen.length >> 1].toFixed(4)}, most ${seen.at(-1).toFixed(4)}`);

const longer = [];
let struck = 0;
for (const [kit, { hits }] of Object.entries(KITS)) for (const hit of Object.keys(hits)) {
  const [a, b] = [12000, 90000].map((long) => {
    const one = drums(kit).make({ rate: 48000, bpm: 120 }), e = { f: 0, n: long, p: 0, hit, vel: 0.9, heat: 0.7 }, out = [];
    try { for (const job of one.ready([e], 0)) job(); one.note(e); } catch (why) { return why.message; }
    for (let at = 0; at < 96000; at += 128) { const L = new Float32Array(128), R = new Float32Array(128); one.run(L, R, 0, 128); out.push(...L, ...R); }
    return out;
  });
  struck++;
  if (typeof a === "string" || a.some((x, i) => x !== b[i])) longer.push(`${kit} ${hit}${typeof a === "string" ? `: ${a}` : ""}`);
}
console.log(`of ${struck} drums these sound otherwise when the stroke lasts 1.9 s and not 0.25: ${longer.join(", ") || "none"}`);
