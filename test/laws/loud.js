// One song played to its end: every sample is one, and it is as loud as it should be where it is loudest. (See loud.test.js.)
import { Renderer } from "../../engine/render.js";
import { perform } from "../../music/song.js";
import { filters, pass } from "../../players/dsp.js";
import { genre as kind, of } from "../songs.js";

const RATE = 48000;
/** What an ear makes of two sides (ITU-R BS.1770: a shelf for the head, no weight on what lies under 38 Hz), one stretch after another: LUFS, nothing left out. */
export function ear() {
  const sides = [0, 1].map(() => filters(RATE, ["shelf", 1682, 0.707, 4], ["high", 38.1, 0.5]));
  return (both) => -0.691 + 10 * Math.log10(both.reduce((sum, x, side) => { const y = Float64Array.from(x); pass(sides[side], y, y.length); return sum + y.reduce((s, v) => s + v * v, 0) / y.length; }, 0) + 1e-12);
}
/** Between what the loudest section lies (LUFS), how far it stands over the quietest at least (dB), and under what a section is silence. */
const [LEAST, MOST, OVER, SILENCE] = [-11, -7.5, 5, -50];

/** Throws what is wrong with it. `n` is its number. */
export async function work([genre, n]) {
  // (A song without end may be meant to be softer.)
  const { many, endless } = await kind(genre), [least, most] = (n > many && endless?.write(n - many - 1).about.peak) || [LEAST, MOST];
  const made = await of(genre, n), score = perform(made), player = new Renderer(score, made), hears = ear(), levels = [];
  const wrong = (what) => { throw new Error(`${genre} ${n}: ${what} (${levels.map(([name, x]) => `${name || "·"} ${x.toFixed(1)}`).join(", ")})`); };
  const play = (long) => {
    const from = player.position, both = [new Float32Array(long), new Float32Array(long)];
    player.fill(...both);
    for (const x of both) { const i = x.findIndex((v) => !(Math.abs(v) <= 1)); if (i >= 0) wrong(`at ${((from + i) / RATE).toFixed(2)} s a sample of ${x[i]}`); }
    return both;
  };
  for (const s of score.sections) levels.push([s.name, hears(play(s.n))]);
  while (!player.over) play(RATE);
  const heard = levels.map(([, x]) => x).filter((x) => x > SILENCE), [low, high] = [Math.min(...heard), Math.max(...heard)];
  if (!(high >= least && high <= most)) wrong(`where it is loudest it is at ${high.toFixed(1)} LUFS, not between ${least} and ${most}`);
  if (heard.length > 1 && !(high - low >= OVER)) wrong(`its loudest stands only ${(high - low).toFixed(1)} dB over its quietest`);
}
