// Compare clocks against written beats. For a live take move events and the truth together, before rendering.
// Run with db3aba6 in ../scores and 03eb1ae in ../before. Pass names, or "held" once after development.
import { Renderer } from "../../scores/engine/render.js";
import { perform, write } from "../../scores/music/song.js";
import * as before from "../../before/ear/listen.js";
import * as now from "../ear/listen.js";
import { evened } from "../ear/guest.js";
import { songOf, RATE } from "./by-ear.js";

const held = {
  tide: ["black-metal/29", 184, 0.05], run: ["breakcore/24", 193, "steps"], weight: ["thall/31", 173, 0.02], straight: ["dubstep/32", 166],
  walk: ["trap/27", 72], moon: ["witch-house/25", 68, 0.03], round: ["dungeon-synth/17", 91, "steps"], rush: ["breakcore/33", 201],
};
const training = {
  iron: ["black-metal/7", 182, 0.05], race: ["breakcore/8", 191, "steps"], low: ["thall/4", 175, 0.02], engine: ["dubstep/6", 168],
  steps: ["trap/3", 74], far: ["witch-house/8", 69, 0.03], turn: ["dungeon-synth/5", 93, "steps"], loud: ["breakcore/12", 199],
};
async function live([seed, bpm, curve]) {
  const { default: make } = await import(`../../scores/songs/${seed.split("/")[0]}.js`);
  const own = write(make, seed), made = { ...own, bpm, *form(...args) { for (const section of own.form(...args)) yield { ...section, pace: 1 }; } };
  const score = perform(made), { meter, perBeat } = score, n = score.bars * meter;
  const offsets = [0], clock = [], steps = [0, 0.018, 0.03, 0.012, -0.012, -0.025, -0.008, 0.005];
  for (let b = 0; b < n; b++) {
    const change = curve === "steps" ? steps[Math.floor(b / (3 * meter)) % steps.length] : (curve ?? 0) * Math.sin(2 * Math.PI * b / (13 * meter));
    clock.push({ f: offsets[b], beat: b, beats: 1, from: 1 + change, to: 1 + change });
    offsets.push(offsets[b] + perBeat / (1 + change));
  }
  const frame = (f) => { const x = f / perBeat, b = Math.max(0, Math.min(n - 1, Math.floor(x))); return Math.round(offsets[b] + (x - b) * (offsets[b + 1] - offsets[b])); };
  const move = (e) => ({ ...e, f: frame(e.f), n: Math.max(1, frame(e.f + e.n) - frame(e.f)) });
  const bent = { ...score, clock, sections: score.sections.map(move), events: score.events.map(move), at: score.at.map(frame), sounding: frame(score.sounding), frames: frame(score.frames) };
  const it = new Renderer(bent, made), l = new Float32Array(bent.sounding + 2 * RATE), r = new Float32Array(l.length);
  for (let i = 0; i < l.length; i += RATE) it.fill(l.subarray(i, i + RATE), r.subarray(i, i + RATE));
  return { song: { l, r }, truth: { beats: offsets.slice(0, n).map((t) => t / RATE), bpm, meter } };
}
const through = (work) => { for (;;) { const result = work.next(); if (result.done) return result.value; } };
const quantile = (row, p) => [...row].sort((a, b) => a - b)[Math.floor(p * (row.length - 1))];
const which = process.argv.slice(2), testing = which[0] === "held", group = testing ? held : training;
for (const name of testing ? which.slice(1) : which) {
  const { song, truth } = group[name] ? await live(group[name]) : await songOf("../scores", name);
  const clean = through(now.cleaned(song)), off = clean.l.byteOffset / 4;
  for (const [who, reader] of [["before", before], ["now", now]]) {
    const start = performance.now(), grid = through(reader.listen(clean)); grid.beats = evened(grid.beats);
    const { meter, bars } = grid, at = (i) => off + grid.at(i * 4 / meter);
    const pace = 60 * RATE / quantile(Array.from({ length: bars * meter }, (_, i) => at(i + 1) - at(i)), 0.5);
    const errors = (step) => {
      const found = Array.from({ length: bars * meter / step + 1 }, (_, i) => at(i * step));
      const expected = truth.beats.filter((_, i) => !(i % (step === 1 ? 1 : truth.meter)));
      const error = expected.map((t) => Math.min(...found.map((x) => Math.abs(x - t * RATE))) / 48);
      const matches = error.filter((ms) => ms <= 50).length;
      return [0.5, 0.9].map((p) => Math.round(quantile(error, p))).join("/") + ` F1@50 ${(2 * matches / (expected.length + found.length)).toFixed(2)}`;
    };
    console.log(`${name} ${who} bpm ${pace.toFixed(1)}/${truth.bpm} meter ${meter}/${truth.meter} beats ${errors(1)} bars ${errors(meter)} ms cost ${((performance.now() - start) / 1000).toFixed(2)}s`);
  }
}
