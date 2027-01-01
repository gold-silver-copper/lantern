// node test/speed.js [DIR...]: how long a song without end takes from its number to its score, in a real Firefox, of each genre; here, and in other versions of this repository beside it. Without a sound: after that
// come some hundred ms until the first of it is rendered. (A phone is about five times as slow as a runner.)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { firefox } from "./firefox.js";

const MANY = 12, middle = (x) => [...x].sort((a, b) => a - b)[x.length >> 1];
for (const dir of [...process.argv.slice(2), "."]) {
  const { serve } = await import(pathToFileURL(resolve(dir, "serve.js"))), server = await serve(0), f = await firefox();
  await f.go(`http://localhost:${server.address().port}/?mute=0#trap/1`);
  for (let i = 0; i < 300 && !(await f.run(() => !!globalThis.ghost?.at.score)); i++) await new Promise((r) => setTimeout(r, 100));
  for (const genre of ["trap", "witch-house", "dubstep", "black-metal", "breakcore"]) {
    const all = await f.run(async (genre, many) => {
      const { at } = globalThis.ghost, { default: song } = await import(`./songs/${genre}.js`), out = [];
      for (let i = 0; i < many; i++) {
        const n = song.many + 501 + i * 7919, t = performance.now();
        location.hash = `#${genre}/${n}`;
        while (!(at.genre === genre && at.n === n && at.score)) { if (performance.now() - t > 30000) throw new Error(`${genre}/${n} does not come`); await new Promise((r) => setTimeout(r, 2)); }
        out.push(performance.now() - t);
      }
      return out;
    }, genre, MANY);
    console.log(`${dir.padEnd(12)} ${genre.padEnd(12)} ${middle(all).toFixed(0)} ms, the slowest ${Math.max(...all).toFixed(0)}`);
  }
  await f.close(); server.close();
}
