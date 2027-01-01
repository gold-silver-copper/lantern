// node test/ear.js [genre|all] [song|waltz|weather] [seed]
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { wav } from "../engine/wav.js";
import { writeFileSync } from "node:fs";
import { remix } from "../remix.js";
import { filters, pass } from "../players/dsp.js";
import * as tracks from "./ear-tracks.js";

const [only = "all", track = "song", take = "1"] = process.argv.slice(2), source = tracks[track]();
const original = [source.l.slice(), source.r.slice()];
let bad = 0;
for (const genre of only === "all" ? ["trap", "witch-house", "dubstep", "black-metal", "breakcore"] : [only]) try {
  const then = performance.now();
  const { l, r, notes, program } = await remix(source, { genre, parts: source.parts, seed: Number(take) });
  const cost = (performance.now() - then) / 1000, seconds = l.length / 48000;
  let peak = 0;
  assert.equal(l.length, r.length); assert.ok(seconds >= 60 && seconds <= 240);
  for (const side of [l, r]) for (const x of side) peak = Math.max(peak, Math.abs(x));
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
  const whole = program.commits.filter(c => c.text.includes(".play(song.whole())") && !c.text.includes("hush(")).reduce((s, c) => s + c.bars, 0);
  const hooks = program.commits.filter(c => c.text.startsWith("// hook ")).map(c => (c.bar * per / 48000).toFixed(1));
  console.log(`${genre} ${track}/${take} ${seconds.toFixed(1)}s ${notes} LUFS ${levels.join(" ")} peak ${(20 * Math.log10(peak)).toFixed(1)} dBFS; made in ${cost.toFixed(2)}s; uncut record ${(whole * per / 48000).toFixed(1)}s; hook passages at ${hooks.join(",")}s`);
  assert.ok(peak > 0 && peak < 1);
  if (process.argv.includes("mp3")) {
    const base = `out/${genre}-${track}-${take}`;
    execFileSync("ffmpeg", ["-loglevel", "error", "-i", "pipe:0", "-b:a", "128k", "-y", `${base}.mp3`], { input: Buffer.from(wav([[l, r]], 48000)) });
    writeFileSync(`${base}.txt`, program.commits.map(c => `${c.bar}: ${c.why}\n${c.text}`).join("\n\n"));
  }
} catch (e) { console.error(genre, e.stack); bad++; }
if (bad) process.exitCode = 1;
