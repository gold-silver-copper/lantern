// node test/lab/heavy/scores.js OTHER [N]: whether another checkout writes the same scores, texts and all.
import { resolve } from "node:path";

const [other, many = "300"] = process.argv.slice(2);
const score = async (root, genre, n) => {
  const [{ perform, write }, song] = await Promise.all([import(resolve(root, "music/song.js")), import(resolve(root, `songs/${genre}.js`))]);
  const { events, players, title, kind, bpm, key, at, sections } = perform(write(song.default, `${genre}/${n}`));
  return JSON.stringify([players, title, kind, bpm, key, at, sections, events]);
};
for (const genre of ["thall", "black-metal"]) {
  const wrong = [];
  for (let n = 1; n <= Number(many); n++) if (await score(".", genre, n) !== await score(other, genre, n)) wrong.push(n);
  console.log(`${genre}: ${wrong.length} of ${many} differ ${wrong.slice(0, 20)}`);
  if (wrong.length) process.exitCode = 1;
}
