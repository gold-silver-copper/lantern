// node test/remix.js [song|drift|waltz] [seed]: a known song through all five bands.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { wav } from "../engine/wav.js";
import { Renderer } from "../engine/render.js";
import { ear } from "./laws/loud.js";
import { remix } from "../remix.js";
import { song, waltz } from "./remix-tracks.js";
import { learn } from "../remix/ear.js";
import { write, perform } from "../music/song.js";
import { concert } from "../remix/reel.js";

const [, , which = "song", seed = "1"] = process.argv;
const track = which === "waltz" ? waltz() : song(which === "drift" ? { bpm: 110, to: 132 } : {});
const memories = [...learn(track)], earlier = track.l.slice();

// Play the tape alone up to a suspect edge. Compare the step with the steps in each overlapping source grain.
function trace(made, score, frame) {
  const event = score.events.find((e) => score.players[e.p] === "band" && frame >= e.f && frame < e.f + e.n);
  if (!event) return "no tape";
  const head = made.players.band.make().note(event), offset = frame - event.f;
  const a = new Float32Array(128), b = new Float32Array(128);
  while (head.i < offset - 8 && head.run(a, b, 0, Math.min(128, offset - 8 - head.i))) {}
  let jump = -1, best = "", last = [0,0];
  for (let k = 0; k < 16; k++) {
    a.fill(0); b.fill(0);
    if (!head.run(a, b, 0, 1)) break;
    const d = Math.max(Math.abs(a[0]-last[0]), Math.abs(b[0]-last[1]));
    if (k && d > jump) {
      jump = d;
      const frames = head.way ? [head.now, head.last].filter((x) => x >= 0).map((x) => x+head.age-1) : [head.place(head.i-1)];
      const raw = frames.map((x) => {
        const i = Math.round(x), step = Math.max(...[track.l, track.r].map((ch) => Math.abs(ch[i] - ch[i-1])));
        return `${(x/48000).toFixed(4)}s:${step.toFixed(3)}`;
      });
      best = `age ${head.age} tape ${d.toFixed(3)} raw ${raw.join("+")}`;
    }
    last = [a[0],b[0]];
  }
  return best;
}
for (const genre of ["trap", "witch-house", "dubstep", "black-metal", "breakcore"]) {
  try {
    const start = performance.now(), { l, r, program } = await remix(track, { genre, seed: Number(seed) });
    const cost = (performance.now() - start)/1000;
    const made = write(concert({ track, memories }, program), `${genre}/${seed}`), score = perform(made), hear = ear();
    let peak = 0, edge = 0, where = 0, side;
    for (const channel of [l,r]) for (let i = 1; i < l.length; i++) {
      peak = Math.max(peak, Math.abs(channel[i]));
      const jump = Math.abs(channel[i]-channel[i-1]);
      if (jump > edge) { edge = jump; where = i; side = channel; }
    }
    const levels = score.sections.map(({ f, n }) => Math.round(hear([l.subarray(f,f+n), r.subarray(f,f+n)])));
    const whole = score.sections.reduce((s, x, k) => s + (program.commits[k].text.includes("splice()") ? 0 : x.n), 0);
    const hooks = program.commits.flatMap((c,k) => c.drop ? [`${k+1}:${c.why.split(" ").at(-1)}`] : []);
    const begin = Math.max(0, where-4800), len = where-begin+6, owners = [];
    for (const [p, name] of score.players.entries()) {
      const solo = new Renderer({ ...score, events: score.events.filter((e) => e.p === p) }, made, begin);
      const a = new Float32Array(len), b = new Float32Array(len); solo.fill(a,b);
      const x = side === l ? a : b, d = Math.abs(x[len-6]-x[len-7]);
      if (d > 0.01) owners.push(`${name}:${d.toFixed(2)}`);
    }
    if (genre === "dubstep" && which === "song") owners.push(`old 66.173s ${trace(made, score, Math.round(66.173*48000))}`);
    console.log(`${which} ${genre} ${memories[0].bpm.toFixed(1)}>${score.bpm} in ${score.meter} ${Math.round(l.length/48000)}s cost ${cost.toFixed(2)}s LUFS ${levels.join(" ")} peak ${peak.toFixed(3)} edge ${edge.toFixed(3)}@${(where/48000).toFixed(4)}s ${owners.join(",")} whole ${Math.round(whole/48000)}s hook ${hooks.join(",")}`);
    if (process.argv.includes("mp3")) execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", "pipe:0", "-b:a", "192k", `out/${which}-${genre}.mp3`], { input: Buffer.from(wav([[l,r]], 48000)) });
    assert(peak > 0.1 && peak < 1 && l.length === r.length);
    assert(l.length >= 60*48000 && l.length <= 240*48000 && cost < track.l.length/48000);
    assert.deepEqual(track.l, earlier);
    assert(JSON.parse(score.light).at.every((a) => a.length));
  } catch (e) { console.error(genre, e); process.exitCode = 1; }
}
