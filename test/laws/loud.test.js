// The dearest law there is, on all cores.
import { test } from "node:test";
import { spread } from "../cores.js";
import { ALONE, WRITTEN, genre } from "../songs.js";

test("every program plays to its end, no sample over one, loud where it is loudest and softer elsewhere", async () => {
  const all = [];
  for (const file of [...WRITTEN, ...ALONE]) { const { many, endless } = await genre(file); for (let n = 1; n <= many; n++) all.push([file, n]); if (endless) for (let i = 0; i < 6; i++) all.push([file, many + 301 + 7919 * i]); }
  await spread(new URL("./loud.js", import.meta.url), all);
});
