// node test/lab/club/scores.js OTHER HOW-MANY: whether another checkout writes the same trap and dubstep, note for note.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const [other, many] = process.argv.slice(2);
const trees = [".", other].map((root) => (path) => import(pathToFileURL(`${resolve(root)}/${path}`)));
let wrong = 0;
for (const genre of ["trap", "dubstep"]) {
  const [a, b] = await Promise.all(trees.map(async (load) => {
    const [{ write, perform }, song] = await Promise.all([load("music/song.js"), load(`songs/${genre}.js`)]);
    return (n) => { const made = write(song.default, `${genre}/${n}`), { events, sections, at, title, key, bpm } = perform(made); return { events: events.map(({ tape, ...e }) => ({ ...e, tape: tape?.kit })), sections, at, title, key, bpm, strips: Object.entries(made.players), master: made.master }; };
  }));
  for (let n = 1; n <= many; n++) {
    const [x, y] = [a(n), b(n)], not = Object.keys(x).filter((k) => JSON.stringify(x[k]) !== JSON.stringify(y[k]));
    if (not.length) { wrong++; console.log(`${genre} ${n}: ${not.join(", ")} differ`); }
  }
}
console.log(`${wrong} of ${2 * many} songs differ`);
process.exitCode = wrong ? 1 : 0;
