// The dearest law there is, on all cores.
import { test } from "node:test";
import { spread } from "../cores.js";
import { ENDS, WRITTEN } from "../songs.js";

test("songs play to their end, no sample over one, loud where they are loudest and softer elsewhere, at the ends of their moods too", () =>
  spread(new URL("./loud.js", import.meta.url), WRITTEN.flatMap((file) => ["1", "2", ...ENDS.map((mood, i) => `${i + 3}${mood}`)].map((n) => [file, n]))));
