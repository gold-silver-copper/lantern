// node test/scores.js OTHER HOW-MANY [GENRE...]: whether another checkout writes the same songs, note for note and player for player.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { SONGS } from "../songs/index.js";

const [other, many, ...asked] = process.argv.slice(2), genres = asked.length ? asked : SONGS.filter((s) => s.numbered).map((s) => s.file);
const trees = [".", other].map((root) => (path) => import(pathToFileURL(`${resolve(root)}/${path}`)));
let wrong = 0;
for (const genre of genres) {
  const [a, b] = await Promise.all(trees.map(async (load) => {
    const [{ write, perform }, song] = await Promise.all([load("music/song.js"), load(`songs/${genre}.js`)]);
    return (n) => { const made = write(song.default, `${genre}/${n}`), { events, sections, at, title, key, bpm } = perform(made); return { events: events.map(({ tape, ...e }) => ({ ...e, tape: tape?.kit })), sections: sections.map(({ ride, ...s }) => (ride?.some((x) => x) ? { ...s, ride } : s)), at, title, key, bpm, strips: Object.entries(made.players).map(([who, { can, ...strip }]) => [who, strip]), master: made.master }; };
  }));
  for (let n = 1; n <= many; n++) {
    const [x, y] = [a(n), b(n)], not = Object.keys(x).filter((k) => JSON.stringify(x[k]) !== JSON.stringify(y[k]));
    if (not.length) { wrong++; console.log(`${genre} ${n}: ${not.join(", ")} differ`); }
  }
}
console.log(`${wrong} of ${genres.length * many} songs differ`);
process.exitCode = wrong ? 1 : 0;
