// node test/lab/club/gone.js GENRE N...: how far a section gone to is from the same played to, in dB, for each section.
import { perform, write } from "../../../music/song.js";
import { Renderer } from "../../../engine/render.js";
const [genre, ...ns] = process.argv.slice(2), { default: made } = await import(`../../../songs/${genre}.js`), LONG = 96000;
const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
for (const n of ns) {
  const song = write(made, `${genre}/${n}`), score = perform(song), through = new Renderer(score, song), out = [];
  const [L, R] = [new Float32Array(score.sounding), new Float32Array(score.sounding)];
  through.fill(L, R);
  for (const s of score.sections.slice(1)) {
    const [a, b] = [new Float32Array(LONG), new Float32Array(LONG)];
    new Renderer(score, song, s.f).fill(a, b);
    out.push([20 * Math.log10(rms(a) / rms(L.subarray(s.f, s.f + LONG))), s.name]);
  }
  console.log(`${genre} ${n} ${song.kind}: the third ${out[2][0].toFixed(2)} | ${out.map(([x, w]) => `${w.slice(0, 6)} ${x.toFixed(2)}`).join("  ")}`);
}
