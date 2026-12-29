// node test/lab/cut/scores.js OTHER [MANY]: whether this checkout and another write the same
// songs, to the last mark on the last note: far more of them than test/same.js has time to play.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const [other, many = "400"] = process.argv.slice(2), roots = [process.cwd(), resolve(other)];
const parts = async (root, genre, n) => {
  const { write, perform } = await import(`${root}/music/song.js`), made = write((await import(`${root}/songs/${genre}.js`)).default, `${genre}/${n}`), { events, ...about } = perform(made);
  return [about, made.players, made.master, made.swing, ...events].map((x) => JSON.stringify(x));
};
let failed = 0;
for (const genre of ["breakcore", "living", "salt-lantern"]) {
  let same = 0;
  for (let n = 1; n <= (genre === "salt-lantern" ? 1 : +many); n++) {
    const [a, b] = await Promise.all(roots.map((root) => parts(root, genre, n))), at = a.findIndex((x, i) => x !== b[i]);
    if (at < 0 && a.length === b.length) { same++; continue; }
    if (failed++ < 12) console.log(`DIFFERS ${genre} ${n} at ${at} of ${a.length} and ${b.length}\n  here  ${a[at]?.slice(0, 900)}\n  there ${b[at]?.slice(0, 900)}`);
  }
  console.log(`${genre}: ${same} songs are the same`);
}
// (Roughly as a parser has it: comments are none, a text is one.)
const tokens = (file) => readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "").match(/"(?:\\.|[^"\\])*"|`[^`]*`|[\w$.]+|=>|\.\.\.|\S/g).length;
for (const file of ["music/cut.js", "songs/breakcore.js", "songs/living.js", "songs/salt-lantern.js"]) console.log(`${file}: ${roots.map((root) => tokens(`${root}/${file}`)).join(" tokens here, ")} there`);
process.exitCode = failed ? 1 : 0;
