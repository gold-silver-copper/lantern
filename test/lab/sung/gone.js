// node test/lab/sung/gone.js GENRE:N ...: who sounds otherwise when a place is gone to than when it is
// played to: each player alone, at the place the law of test/laws/music.test.js goes to.
import { Renderer } from "../../../engine/render.js";
import { perform, write } from "../../../music/song.js";

const RATE = 48000, level = (x) => 10 * Math.log10(x.reduce((s, v) => s + v * v, 0) / x.length + 1e-12);
for (const said of process.argv.slice(2)) {
  const [genre, n] = said.split(":"), made = write((await import(`../../../songs/${genre}.js`)).default, `${genre}/${n}`), all = perform(made), at = all.sections[3].f;
  for (const [p, name] of [[-1, "all of them"], ...all.players.map((name, p) => [p, name])]) {
    const score = p < 0 ? all : { ...all, events: all.events.filter((e) => e.p === p) };
    const two = () => [new Float32Array(2 * RATE), new Float32Array(2 * RATE)], [jumped, played] = [two(), two()];
    new Renderer(score, made, at).fill(...jumped);
    const through = new Renderer(score, made);
    through.fill(new Float32Array(at), new Float32Array(at)); through.fill(...played);
    const [a, b] = [level(jumped[0]), level(played[0])];
    if (Math.max(a, b) > -70) console.log(`${said} ${name.padEnd(14)} gone to ${a.toFixed(1)}, played to ${b.toFixed(1)}  ${Math.abs(a - b) > 1 ? "<<<" : ""}`);
  }
}
