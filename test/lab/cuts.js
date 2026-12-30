// node test/lab/cuts.js OTHER FROM TO GENRE...: the attacks of cuts: how much energy the first 3 ms of each have here against
// another checkout, in dB. Every tape of a song is played dry, cut after cut, with nobody else there.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const RATE = 48000, FIRST = 0.003 * RATE, [other, from, to, ...genres] = process.argv.slice(2);
const trees = [".", other].map((root) => (path) => import(pathToFileURL(`${resolve(root)}/${path}`)));
/** The energy of the first 3 ms of each cut of a song, in order, and what kind of cut it is. */
async function attacks(load, genre, n) {
  const [{ perform, write }, { default: exported }] = await Promise.all([load("music/song.js"), load(`songs/${genre}.js`)]), made = write(exported, `${genre}/${n}`), score = perform(made), out = [];
  score.players.forEach((who, p) => {
    const events = score.events.filter((e) => e.p === p && e.tape);
    if (!events.length) return;
    const inst = made.players[who].make(score), L = new Float32Array(128), R = new Float32Array(128);
    for (const job of inst.ready(events, 0)) while (job.make());
    let at = events[0].f;
    const run = (till, heard) => { for (; at < till;) { const n = Math.min(128, till - at); L.fill(0); R.fill(0); inst.run(L, R, 0, n); if (heard) for (let i = 0; i < n; i++) heard.energy += L[i] ** 2 + R[i] ** 2; at += n; } };
    events.forEach((e, i) => {
      run(e.f);
      inst.note(e);
      const next = events[i + 1]?.f ?? Infinity, cut = { kind: e.rev ? "turned round" : (e.slow ?? 1) !== 1 ? "drawn out" : e.rate !== 1 ? "at another pitch" : "as it is", energy: 0 };
      if (next < e.f + FIRST || e.n < FIRST) cut.kind = null;
      run(Math.min(next, e.f + FIRST), cut);
      out.push(cut);
    });
  });
  return out;
}
for (const genre of genres) {
  const kinds = new Map();
  for (let n = Number(from); n <= to; n++) {
    const [here, there] = [await attacks(trees[0], genre, n), await attacks(trees[1], genre, n)];
    if (here.length !== there.length) throw new Error(`${genre} ${n}: ${here.length} cuts here and ${there.length} there`);
    // (What is as good as silent there has no attack to lose.)
    here.forEach(({ kind, energy }, i) => { if (kind && there[i].energy > 1e-3) kinds.set(kind, [...(kinds.get(kind) ?? []), 10 * Math.log10(energy / there[i].energy + 1e-12)]); });
  }
  for (const [kind, all] of kinds) { all.sort((a, b) => a - b); const at = (p) => all[Math.floor(p * (all.length - 1))].toFixed(2).padStart(7); console.log(`${genre.padEnd(11)} ${kind.padEnd(17)} ${String(all.length).padStart(6)} cuts: a tenth under ${at(0.1)} dB, middle ${at(0.5)}, a tenth over ${at(0.9)}`); }
}
