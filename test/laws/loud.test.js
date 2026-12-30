// The dearest law there is, on all cores.
import { test } from "node:test";
import { SONGS } from "../../songs/index.js";
import { spread } from "../cores.js";

test("songs are sound, loud enough and not too loud, and every section is heard", () =>
  spread(new URL("./loud.js", import.meta.url), SONGS.filter((s) => s.numbered).flatMap(({ file }) => [1, 2, 3, 4].map((n) => [file, n]))));
