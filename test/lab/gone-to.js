// node test/lab/gone-to.js CHECKOUT...: how far a song that is gone to is from the same played through, and what of it that is. The song is that of the
// law in desk.test.js; each row leaves one thing out of it, or plays more of it unheard. `at` is where the two are furthest apart,
// `else` how far they are but for the 20 ms after a section begins, where faders go over from one section's to the next's.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const RATE = 48000, FROM = 158400;
for (const root of process.argv.slice(2)) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`));
  const [{ Renderer }, { perform, song }, { notes }, { echo, room }, { player }] = await Promise.all(["engine/render.js", "music/song.js", "music/phrase.js", "music/desk.js", "players/dsp.js"].map(load));
  const struck = (sample, strip) => player(() => {
    let t = -1;
    return { note() { t = 0; }, run(L, R, from, to) { if (t < 0) return; for (let i = from; i < to; i++) { const x = sample(t++); L[i] += x; R[i] += x; } } };
  }, strip);
  const made = ({ hall = true, dub = true, again = [0.6, 1.3], out = [0, -6], cut = true, level = [-30, 0, -12], pace = [1, 0.7] } = {}) => {
    const word = struck((t) => (t < 4800 ? 0.2 * Math.sin((2 * Math.PI * 400 * t) / RATE) : 0), dub ? { dub: 0 } : {}), x = struck(() => 0.1, hall ? { hall: -60 } : {});
    const moves = { ...(level && { x: { level } }), ...(dub && (again || out) && { dub: { ...(again && { again }), ...(out && { level: out }) } }) };
    return song({ players: { x, word }, desk: { ...(dub && { dub: echo() }), ...(hall && { hall: room() }) } }, function* () {
      yield { bars: 1, x: notes`1:4` };
      yield { bars: 4, pace, x: notes`1:16`, word: notes`1:1 -:15`, move: moves };
      yield { bars: 2, x: notes`1:8`, ...(dub && cut && { move: { dub: { level: -60 } } }) };
    });
  };
  const heard = (it, score, start, before) => {
    const d = new Renderer(score, it, start, null, before), L = new Float32Array(score.sounding - start), R = new Float32Array(L.length);
    d.master = { run() {} }; d.fill(L, R);
    return { sides: [L, R], begins: d.at };
  };
  console.log(`\n${root}`);
  const row = (name, how, start = FROM, before = 3) => {
    const it = made(how), score = perform(it), all = heard(it, score, 0).sides, some = heard(it, score, start, before).sides;
    const over = score.sections.map((s) => s.f), near = (f) => over.some((x) => f >= x && f < x + 0.02 * RATE);
    let [most, at, other, top] = [0, 0, 0, 0];
    some.forEach((x, side) => x.forEach((y, i) => {
      const off = Math.abs(y - all[side][start + i]), f = start + i + Math.round(0.003 * RATE);
      top = Math.max(top, Math.abs(all[side][start + i]));
      if (off > most) [most, at] = [off, f];
      if (off > other && !near(f)) other = off;
    }));
    const k = score.sections.findLastIndex((s) => s.f <= at);
    console.log(`${name.padEnd(34)} ${most.toExponential(2)} (${(20 * Math.log10(most / top + 1e-12)).toFixed(0)} dB on the peak) at ${at}, ${((1000 * (at - over[k])) / RATE).toFixed(1)} ms into section ${k + 1}; else ${other.toExponential(2)}`);
  };
  row("as in the law");
  row("no room", { hall: false }); row("no echo", { dub: false }); row("`again` stands still", { again: null }); row("the echo's level stands still", { out: null, cut: false }); row("his level stands still", { level: null }); row("an even pace", { pace: 1 });
  row("nothing moves", { again: null, out: null, cut: false, level: null, pace: 1 });
  for (const before of [6, 12, 60]) row(`${before} s played unheard`, {}, FROM, before);
  for (const start of [FROM + 64, 300000, 384100, 500000]) row(`from ${start}`, {}, start);
}
