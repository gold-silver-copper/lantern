// node test/remix.js [song|drift|waltz] [seed]: a known song through all five bands.
import assert from "node:assert/strict";
import { remix } from "../remix.js";
import { song, waltz } from "./remix-tracks.js";
import { learn } from "../remix/ear.js";
import { write, perform } from "../music/song.js";
import { concert } from "../remix/reel.js";

const [, , which = "song", seed = "1"] = process.argv;
const track = which === "waltz" ? waltz() : song(which === "drift" ? { bpm: 110, to: 132 } : {});
const memories = [...learn(track)], earlier = track.l.slice();
console.log(which, track.bpm, memories.map(({ marks, key, hook }) => [Math.round(marks[0]/48), key, hook]));
for (const genre of ["trap", "witch-house", "dubstep", "black-metal", "breakcore"]) {
  try {
    const start = performance.now(), { l, r, notes, program } = await remix(track, { genre, seed: Number(seed) });
    const cost = (performance.now() - start)/1000;
    const score = perform(write(concert({ track, memories }, program), `${genre}/${seed}`));
    let peak = 0, edge = 0;
    for (const channel of [l,r]) for (let i = 1; i < l.length; i++) { peak = Math.max(peak, Math.abs(channel[i])); edge = Math.max(edge, Math.abs(channel[i]-channel[i-1])); }
    const levels = score.sections.map(({ f, n }) => { let e = 0; for (let i=f; i<f+n; i++) e += l[i]**2 + r[i]**2; return Math.round(10*Math.log10(e/(2*n))); });
    console.log(genre, notes, { seconds: l.length/48000, cost, peak, edge, levels });
    assert(peak > 0.1 && peak < 1 && l.length === r.length);
    assert(l.length >= 60*48000 && l.length <= 240*48000 && cost < track.l.length/48000);
    assert.deepEqual(track.l, earlier);
    assert(JSON.parse(score.light).at.every((a) => a.length));
  } catch (e) { console.error(genre, e); process.exitCode = 1; }
}
