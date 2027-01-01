// node --test test/deep.js (or with GENRE=trap): every song without end stands on two powers of the language at least, that need each other. (It stands apart from test/laws until all genres are so; then it goes there.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { WRITTEN, genre } from "./songs.js";
import { deep, used } from "./use.js";

const only = process.env.GENRE?.split(",");
// (The technical songs may each stand on one power alone: there it is the song.)
for (const file of WRITTEN.filter((x) => x !== "technical" && (!only || only.includes(x)))) test(`${file}: no song is plain`, async () => {
  const song = await genre(file), plain = [];
  for (let n = 1; n <= song.many; n++) { const x = used(song, file, n); if (!deep(x)) plain.push(`${n}, written (${[...x.powers].join(", ") || "nothing"})`); }
  if (song.endless) for (let i = 0; i < 120; i++) { const n = song.many + 1 + i * (i < 60 ? 1 : 7919), x = used(song, file, n); if (!deep(x)) plain.push(`${n} (${[...x.powers].join(", ") || "nothing"}; ${[...x.bonds].join(", ") || "nothing between them"})`); }
  assert.ok(!plain.length, `${plain.length} are plain:\n${plain.slice(0, 30).join("\n")}`);
});
