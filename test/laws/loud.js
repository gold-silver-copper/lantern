// One song played to its end: every sample is one, every section is heard, and the hot is louder than the cool. (See loud.test.js.)
import { Renderer } from "../../engine/render.js";
import { perform, write } from "../../music/song.js";

const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length), mean = (all) => all.reduce((a, [, l]) => a + l, 0) / all.length;

/** Throws what is wrong with it. */
export async function work([genre, n]) {
  const made = write((await import(`../../songs/${genre}.js`)).default, `${genre}/${n}`), score = perform(made), player = new Renderer(score, made), levels = [];
  const wrong = (what) => { throw new Error(`${genre} ${n}: ${what} (${levels.map(([h, l]) => `${h}: ${l.toFixed(1)}`).join(", ")})`); };
  for (const s of score.sections) {
    const [L, R] = [new Float32Array(s.n), new Float32Array(s.n)];
    player.fill(L, R);
    for (let i = 0; i < s.n; i++) if (!(Math.abs(L[i]) <= 0.9 && Math.abs(R[i]) <= 0.9)) wrong(`in ${s.name} a sample of ${L[i]}, ${R[i]}`);
    const level = 20 * Math.log10(Math.max(rms(L), rms(R)));
    // (Where nobody is asked for a note after the first moment, nothing is to be heard but what rings on: that is no cool scene either.)
    const still = !score.events.some((e) => e.f >= s.f + 0.05 * s.n && e.f < s.f + s.n);
    levels.push([still ? NaN : s.heat, level]);
    if (!((level > -38 || still) && level < -6)) wrong(`${s.name} is at ${level.toFixed(1)} dB`);
  }
  // (A song that never cools has nothing to compare.)
  const [hot, cool] = [levels.filter(([h]) => h >= 0.9), levels.filter(([h]) => h <= 0.4)];
  if (!hot.length) wrong("nothing in it is hot");
  if (cool.length && !(mean(hot) > mean(cool) + 4)) wrong("the hot is not louder than the cool");
}
