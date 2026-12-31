// The dearest law there is, on all cores.
import { test } from "node:test";
import { spread } from "../cores.js";
import { WRITTEN, genre } from "../songs.js";

test("every program plays to its end, no sample over one, loud where it is loudest and softer elsewhere", async () => {
  const all = [];
  for (const file of WRITTEN) for (let n = 1; n <= (await genre(file)).many; n++) all.push([file, n]);
  await spread(new URL("./loud.js", import.meta.url), all);
});
