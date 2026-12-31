// node test/lab/cuts.js [--matched] OTHER FROM TO GENRE...: the attacks of cuts here against another checkout: energy of the first 3 ms and
// of the first 30, and the peak in those, in dB. Every tape of a song is played dry, cut after cut, with nobody else there.
// It fails where the middle one of the cuts on a stroke has lost more than half a dB of its first 3 ms.
// --matched compares only the same tape and stroke at the same frame of the same section, even when other cuts have changed.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const matched = process.argv[2] === "--matched";
const RATE = 48000, SHORT = 0.003 * RATE, LONG = 0.03 * RATE, [other, from, to, ...genres] = process.argv.slice(matched ? 3 : 2);
const trees = [".", other].map((root) => (path) => import(pathToFileURL(`${resolve(root)}/${path}`)));

/** Each cut of a song in order: what kind it is, the energy of its beginnings and its peak. */
async function attacks(load, genre, n) {
  const [{ perform, write }, { default: exported }] = await Promise.all([load("music/song.js"), load(`songs/${genre}.js`)]), made = write(exported, `${genre}/${n}`), score = perform(made), out = [];
  score.players.forEach((who, p) => {
    const events = score.events.filter((e) => e.p === p && e.tape);
    if (!events.length) return;
    const inst = made.players[who].make(score), L = new Float32Array(128), R = new Float32Array(128);
    for (const job of inst.ready(events, 0)) while (job.make());
    let at = events[0].f;
    const run = (till, cut) => {
      while (at < till) {
        const many = Math.min(128, till - at);
        L.fill(0); R.fill(0); inst.run(L, R, 0, many);
        if (cut) for (let i = 0; i < many; i++) { const e = L[i] ** 2 + R[i] ** 2; cut.long += e; if (cut.gone++ < SHORT) cut.short += e; cut.peak = Math.max(cut.peak, Math.abs(L[i]), Math.abs(R[i])); }
        at += many;
      }
    };
    events.forEach((e, i) => {
      run(e.f);
      inst.note(e);
      const next = events[i + 1]?.f ?? Infinity, struck = e.tape.beat.events.some((x) => Math.abs(x.at - e.from) < 1 / 480), way = e.rev ? "turned round" : (e.slow ?? 1) !== 1 ? "drawn out" : `${e.crush > 1 ? "crushed" : "as it is"}, ${struck ? "on a stroke" : "between strokes"}`;
      const cut = { kind: Math.min(next - e.f, e.n) < LONG ? null : way, short: 0, long: 0, peak: 0, gone: 0 };
      if (matched) {
        const section = score.sections.findLastIndex((s) => s.f <= e.f), s = score.sections[section];
        cut.key = JSON.stringify([who, section, s.name, e.f - s.f, e.tape.print, e.from, e.rate, e.rev, e.slow, e.crush, e.grain]);
      }
      run(Math.min(next, e.f + LONG), cut);
      out.push(cut);
    });
  });
  return out;
}

for (const genre of genres) {
  const told = new Map();
  let paired = 0, added = 0, removed = 0, skipped = 0;
  for (let n = Number(from); n <= to; n++) {
    const [here, there] = [await attacks(trees[0], genre, n), await attacks(trees[1], genre, n)];
    if (!matched && here.length !== there.length) throw new Error(`${genre} ${n}: ${here.length} cuts here and ${there.length} there`);
    const byStroke = matched && Map.groupBy(there, (cut) => cut.key);
    let found = 0;
    // (What is as good as silent there has no attack to lose.)
    here.forEach((cut, i) => {
      const was = matched ? byStroke.get(cut.key)?.shift() : there[i];
      if (!was) return;
      found++;
      if (!cut.kind || (matched && !was.kind) || was.short < 1e-3) { skipped++; return; }
      if (!told.has(cut.kind)) told.set(cut.kind, []);
      told.get(cut.kind).push([10 * Math.log10(cut.short / was.short + 1e-12), 10 * Math.log10(cut.long / was.long + 1e-12), 20 * Math.log10(cut.peak / was.peak + 1e-12)]);
    });
    paired += found;
    added += here.length - found;
    removed += there.length - found;
  }
  if (matched) {
    console.log(`${genre}: ${paired} paired, ${added} unmatched here, ${removed} unmatched there; ${skipped} pairs too short or silent there, ${paired - skipped} measured`);
    if (!told.size) throw new Error(`${genre}: no comparable attacks`);
  }
  console.log(`\n${genre} ${from} to ${to}, dB against ${other}: a tenth of the cuts are under, the middle, a tenth over\n${"".padEnd(39)}${["first 3 ms", "first 30 ms", "peak"].map((x) => x.padEnd(24)).join("")}`);
  for (const [kind, all] of [...told].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const sorted = [0, 1, 2].map((k) => all.map((v) => v[k]).sort((a, b) => a - b)), row = sorted.map((x) => [0.1, 0.5, 0.9].map((p) => x[Math.floor(p * (x.length - 1))].toFixed(1).padStart(6)).join(""));
    console.log(`${kind.padEnd(28)} ${String(all.length).padStart(6)}    ${row.map((x) => x.padEnd(24)).join("")}`);
    if (kind.endsWith("on a stroke") && sorted[0][(sorted[0].length - 1) >> 1] < -0.5) process.exitCode = 1;
  }
}
