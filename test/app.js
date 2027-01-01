// node test/app.js [GENRE | all] [FROM TO]: songs, each played to its end. For each: how long, LUFS of every section, what lies where in its loudest one,
// the share of drums, and what it costs. Whoever falls over is named with the line.
import { readdirSync } from "node:fs";
import { Renderer } from "../engine/render.js";
import { perform, write } from "../music/song.js";
import { filters, pass } from "../players/dsp.js";

const RATE = 48000, [which = "all", from = 1, to = 8] = process.argv.slice(2).filter((x) => x !== "ghost");

const ear = () => { const sides = [0, 1].map(() => filters(RATE, ["shelf", 1682, 0.707, 4], ["high", 38.1, 0.5])); return (both) => -0.691 + 10 * Math.log10(both.reduce((sum, x, i) => { const y = Float64Array.from(x); pass(sides[i], y, y.length); return sum + y.reduce((s, v) => s + v * v, 0) / y.length; }, 0) + 1e-12); };
const BANDS = [["sub", 25, 60], ["bass", 60, 150], ["low mid", 150, 500], ["mid", 500, 2000], ["high mid", 2000, 6000], ["air", 6000, 16000]];
const level = (x) => 10 * Math.log10(x.reduce((s, v) => s + v * v, 0) / x.length + 1e-12);
let bad = 0;
for (const file of readdirSync(new URL("../songs/", import.meta.url)).filter((f) => f.endsWith(".js") && (which === "all" || f === `${which}.js`))) {
  const genre = file.slice(0, -3), { default: song } = await import(`../songs/${file}`);
  for (let n = Number(from); n <= Number(to); n++) {
    let at = 0;
    try {
      const made = write(song, `${genre}/${n}`), score = perform(made), it = new Renderer(score, made), hears = ear(), levels = [], began = performance.now();
      let loud = null;
      const blows = [];
      const lies = (x) => { const all = level(x); return BANDS.map(([name, a, b]) => { const y = Float64Array.from(x); pass(filters(RATE, ["high", a, 0.707], ["high", a, 0.707], ["low", b, 0.707], ["low", b, 0.707]), y, y.length); return [name, level(y) - all]; }); };
      const drops = new Set(song.story?.(`${genre}/${n}`).commits.map((c, i) => (c.drop ? i : -1)) ?? []);
      for (const [k, s] of score.sections.entries()) {
        const both = [new Float32Array(s.n), new Float32Array(s.n)];
        it.fill(...both); at += s.n / RATE;
        if (both.some((x) => x.some((v) => !(Math.abs(v) <= 1)))) throw new Error("a sample over one, or no number");
        const l = hears(both); levels.push(`${s.name || "·"} ${l.toFixed(1)}`);
        if (drops.has(k)) blows.push(`${l.toFixed(1)}: ${lies(both[0].map((v, i) => (v + both[1][i]) / 2)).slice(0, 3).map(([name, x]) => `${name} ${x.toFixed(0)}`).join(", ")}`);
        if (!loud || l > loud.l) loud = { l, name: s.name, mid: both[0].map((v, i) => (v + both[1][i]) / 2), side: both[0].map((v, i) => (v - both[1][i]) / 2) };
      }
      while (!it.over) { it.fill(new Float32Array(24000), new Float32Array(24000)); at += 0.5; }
      const all = level(loud.mid), bands = lies(loud.mid).map(([name, x]) => `${name} ${x.toFixed(0)}`);
      console.log(`${genre} ${n} "${score.title}" ${Math.round(at)} s, ${score.bpm} bpm, ${score.key}, ${((performance.now() - began) / at).toFixed(0)} ms/s\n   LUFS ${levels.join(" | ")}\n   loudest "${loud.name}": ${bands.join(", ")}; width ${(level(loud.side) - all).toFixed(0)}${blows.length ? `\n   blows ${blows.join(" | ")}` : ""}`);
    } catch (e) { bad++; console.log(`FALLS ${genre} ${n} at ${at.toFixed(1)} s: ${e.stack.split("\n").slice(0, 5).join(" | ")}`); }
  }
}
process.exitCode = bad ? 1 : 0;
