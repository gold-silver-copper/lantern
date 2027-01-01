// A clock gains or loses time inside two bars, never at their ends. The throat feels how close the notes have come.
import { lived } from "./pair.js";

export function tide(s, rand, spans, lead, breath) {
  const { meter, clock } = s.cards, period = meter * 2, beats = spans.reduce((a, b) => a + b) * meter;
  const voice = s.get("lead").name, steps = s.motif.calls.flatMap((args) => s.motif.notes(...args)).filter(([n]) => n !== null);
  const tune = Array.from({ length: period }, (_, i) => 1 + (steps[i % steps.length][0] + 69) % 7);
  const swing = { run: "t * (1 - t)", turn: "Math.min(t, 1-t)", sway: "Math.sin(t*6.283) / 6.284", catch: "t * (1-t) * (2*t-1)" }[clock];
  const drift = rand.pick([0, 4, 8, -6], [0, -5, -8, 7], [0, 7, -7, 0]);
  const count = rand.pick(2 * period - 1, 2 * period + 1, 2 * period - 3);
  const line = `const wave = t => ${swing}
const clock = x => {
  const d = wave(x / ${period}) * ${period} * drift / 10
  return x + Math.round(16*d) / 16
}
const steps = [${tune.join(",")}]
const rings = steps.map(n => [n, 1])
const ${voice} = ${lead.make.replace(/octave: [56]/, "octave: 4")}
  .play(timed(rings, clock)).level(-7)
${breath.fn()}
function* chase(x = 1/8, t = 0) {
  for (;;) {
    for (const [n,b] of ${voice}.tune) {
      t += b / ${beats}
      const rush = speed(t) / (b*b)
      const y = Math.max(1/16, Math.min(8, rush))
      yield show(n, [1, b, slide, {rate:[x,y]}])
      x = y
    }
  }
}`;
  s.tide = { start: s.commits.length, beats, period };
  return (k) => ({
    fn: () => `const drift = ${drift[k]}\n${line}`,
    rows: breath.rows, tail: breath.tail, hats: `  .hat([[1, ${period}/${count}]]).clap([8])`,
  });
}

export function adrift(s) {
  const { start, beats, period } = s.tide, jaw = s.get("throat").name, notes = lived(s.commits.slice(start, start + 4))[jaw];
  const on = notes.filter((e) => !(e.from % period));
  return on.length !== beats / period || notes.length !== beats || notes.every((e) => Number.isInteger(e.from));
}
