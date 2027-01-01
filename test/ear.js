// node test/ear.js [genre|all] [song|waltz|weather] [seed]
import assert from "node:assert/strict";
import { remix } from "../remix.js";
import { filters, pass } from "../players/dsp.js";
import * as tracks from "./ear-tracks.js";

const [only = "all", track = "song", take = "1"] = process.argv.slice(2), source = tracks[track]();
const original = [source.l.slice(), source.r.slice()];
let bad = 0;
for (const genre of only === "all" ? ["trap", "witch-house", "dubstep", "black-metal", "breakcore"] : [only]) try {
  const then = performance.now();
  const { l, r, notes, program } = await remix(source, { genre, seed: Number(take) });
  const cost = (performance.now() - then) / 1000, seconds = l.length / 48000;
  console.log(genre, notes, seconds.toFixed(1), "s; made in", cost.toFixed(2), "s");
  assert.equal(l.length, r.length); assert.ok(seconds >= 60 && seconds <= 240);
  for (const side of [l, r]) assert.equal(side.findIndex(x => !(Math.abs(x) < 1)), -1);
  assert.deepEqual([source.l, source.r], original);
  const per = 48000 * 60 * Number(/meter = (\d+)/.exec(program.commits[0].text)[1]) / Number(/bpm = (\d+)/.exec(program.commits[0].text)[1]);
  const levels = program.commits.map(({ bar, bars, drop }) => {
    let sum = 0;
    for (const side of [l, r]) {
      const part = side.slice(Math.round(bar * per), Math.round((bar + bars) * per));
      pass(filters(48000, ["shelf", 1682, 0.707, 4], ["high", 38.1, 0.5]), part, part.length);
      sum += part.reduce((s, v) => s + v * v, 0) / part.length;
    }
    return (drop ? "*" : "") + (-0.691 + 10 * Math.log10(sum)).toFixed(1);
  });
  console.log("LUFS", levels.join(" "));
  console.log(program.commits[5].text);
} catch (e) { console.error(genre, e.stack); bad++; }
if (bad) process.exitCode = 1;
