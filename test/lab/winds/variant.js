// The winds and brass as they would be with some of their text changed: for trying numbers.
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** `changes`: `[what stands in players/winds.js, what is to stand there]`; each has to stand there once. */
export async function variant(changes = []) {
  const dir = mkdtempSync(join(tmpdir(), "winds-")), file = join(dir, "players", "winds.js");
  cpSync("players", join(dir, "players"), { recursive: true }); cpSync("package.json", join(dir, "package.json"));
  let text = readFileSync(file, "utf8");
  for (const [from, to] of changes) {
    if (text.split(from).length !== 2) throw new Error(`"${from}" does not stand in winds.js once`);
    text = text.replace(from, () => to);
  }
  writeFileSync(file, text);
  const [winds, brass] = await Promise.all(["winds", "brass"].map((name) => import(pathToFileURL(join(dir, "players", `${name}.js`)))));
  return { ...winds, ...brass };
}
