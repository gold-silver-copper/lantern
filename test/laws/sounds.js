// One page of sounds played to its end: each is heard, and nothing else with it. (See sounds.test.js.)
import { Renderer } from "../../engine/render.js";
import { perform, write } from "../../music/song.js";
import sounds from "../../songs/sounds.js";

const db = (x) => 20 * Math.log10(x + 1e-9);
/** The loudest tenth of a second from one frame to another, dB. */
function loudest([L, R], from, to) {
  let top = 0;
  for (let a = Math.round(from); a < to; a += 4800) { const end = Math.min(to, a + 4800); let e = 0; for (let i = a; i < end; i++) e += Math.max(L[i] ** 2, R[i] ** 2); top = Math.max(top, e / 4800); }
  return db(Math.sqrt(top));
}

/** What is wrong with it, a line each. */
export function work(n) {
  const made = write(sounds, `sounds/${n}`), score = perform(made), it = new Renderer(score, made), wrong = [];
  for (const { name, f, n: long } of score.sections) {
    const both = [new Float32Array(long), new Float32Array(long)];
    it.fill(...both);
    if (!both.every((x) => x.every((v) => Math.abs(v) <= 0.78))) wrong.push(`${n}, ${name}: over the ceiling, or no number`);
    // (Who was heard before has a quarter of a second to be gone; then it is still until this one begins.)
    const begins = score.events.find((e) => e.f >= f).f - f, own = loudest(both, begins, long), before = loudest(both, 12000, begins - 960);
    if (!(own > -45)) wrong.push(`${n}, ${name}: at ${own.toFixed(1)} dB it is not heard`);
    if (!(before < own - 10)) wrong.push(`${n}, ${name}: at ${own.toFixed(1)} dB, and before it something at ${before.toFixed(1)}`);
  }
  return wrong;
}
