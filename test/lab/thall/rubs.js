// node test/lab/thall/rubs.js ROOT...: who rubs against whom, a semitone and that and an octave, for a quarter of a second and more: by kind, scene and pair, in hundredths of what sounds.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const RATE = 48000, songs = [...Array.from({ length: 60 }, (_, i) => i + 1), 101, 102, 103, 104, 105, 106, 107, 108];
for (const root of process.argv.slice(2)) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), [{ write, perform }, file] = await Promise.all([load("music/song.js"), load("songs/thall.js")]), kinds = new Map();
  for (const n of songs) {
    const made = write(file.default, `thall/${n}`), score = perform(made), notes = score.events.filter((e) => e.midi !== undefined && e.n > RATE / 20), it = kinds.get(made.kind) ?? { all: 0, songs: 0, pairs: new Map() };
    kinds.set(made.kind, it); it.songs++; it.all += notes.reduce((s, e) => s + e.n, 0);
    notes.forEach((a, i) => { for (let k = i + 1; k < notes.length && notes[k].f < a.f + a.n; k++) {
      const b = notes[k], both = Math.min(a.f + a.n, b.f + b.n) - b.f;
      if (both <= RATE / 4 || ![1, 11, 13].includes(Math.round(Math.abs(a.midi - b.midi)))) continue;
      const { name } = score.sections.findLast((s) => s.f <= b.f + 1000), key = `${name.startsWith("it ") && !/will not|goes on without|holds|was home/.test(name) ? "it (rewritten)" : name}: ${[a, b].map((e) => score.players[e.p]).sort().join(" and ")}`;
      it.pairs.set(key, (it.pairs.get(key) ?? 0) + both);
    } });
  }
  for (const [kind, { all, songs, pairs }] of kinds) {
    console.log(`\n${root} ${kind}, ${songs} songs: ${((100 * [...pairs.values()].reduce((a, b) => a + b, 0)) / all).toFixed(1)}`);
    for (const [key, x] of [...pairs].sort((a, b) => b[1] - a[1]).slice(0, 14)) console.log(`   ${((100 * x) / all).toFixed(2).padStart(6)}  ${key}`);
  }
}
