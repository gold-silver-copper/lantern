// node test/marks.js GENRE [DIR [MANY]]: marks of some songs without end, for test/laws/marks.json. With DIR, another version of this repository: of its songs, and whether those
// that are written here are the same, letter for letter, in the first MANY.
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mark } from "../music/random.js";
import { genre } from "./songs.js";

/** The songs that are marked. */
export const MARKED = Array.from({ length: 40 }, (_, i) => (i < 20 ? i : i * 7919));
export const marked = ({ title, code, commits }) => mark(JSON.stringify([title, code, commits]));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, dir, many = 500] = process.argv.slice(2), { write } = (await genre(file)).endless;
  let was = write, other = 0;
  if (dir) {
    // (Before it was split a generator was a function called `endless`.)
    const { default: it, endless } = await import(pathToFileURL(resolve(dir, "ghost/endless", `${file}.js`)));
    was = it?.write ?? endless;
    for (const n of new Set([...MARKED, ...Array.from({ length: Number(many) }, (_, i) => i)])) {
      const [a, b] = [was(n), write(n)];
      if (marked(a) === marked(b)) continue;
      if (++other > 5) continue;
      const k = a.commits.findIndex((c, i) => JSON.stringify(c) !== JSON.stringify(b.commits[i])), rows = (c) => (c?.text ?? "").split("\n"), [x, y] = [rows(a.commits[k]), rows(b.commits[k])], row = x.findIndex((r, i) => r !== y[i]);
      console.log(`OTHER ${n}: "${a.title}" and "${b.title}", ${a.commits.length} and ${b.commits.length} commits; commit ${k}, "${a.commits[k]?.why}" and "${b.commits[k]?.why}", row ${row + 1}: ${x[row]} | ${y[row]}`);
    }
    console.log(`${other} songs are other than they were`);
  }
  console.log(`MARKS ${JSON.stringify({ [file]: MARKED.map((n) => marked(was(n))) })}`);
  process.exitCode = other ? 1 : 0;
}
