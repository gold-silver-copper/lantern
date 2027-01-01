// node judge/serve.js [PORT]: the blind hearing, on this machine alone (127.0.0.1). `/in/NAME/` is the worktree ../one-NAME, whichever there are, and `/in/amenable/` the champion with its net.
import { createServer } from "node:http";
import { existsSync, readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL("..", import.meta.url)), side = resolve(here, ".."), CHAMPION = process.env.AMENABLE ?? resolve(side, "../lantern-breakcore-bakeoff/judge"), TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".wasm": "application/wasm", ".css": "text/css" };
const entries = () => readdirSync(side).filter((x) => x.startsWith("one-") && x !== "one-judge" && existsSync(join(side, x, "remix.js"))).map((x) => x.slice(4));
createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname)), own = { "cross-origin-opener-policy": "same-origin", "cross-origin-embedder-policy": "require-corp", "cache-control": "no-store" };
  try {
    if (path === "/entries") { response.writeHead(200, { ...own, "content-type": "application/json" }).end(JSON.stringify([...entries(), "amenable"])); return; }
    const [, name, rest] = /^\/in\/([a-z]+)\/(.+)$/.exec(path) ?? [], file = name ? join(name === "amenable" ? CHAMPION : join(side, `one-${name}`), rest) : join(here, "judge", path === "/" ? "blind.html" : path);
    if (path.includes("..") || /(^|\/)\./.test(path)) throw new Error("not here");
    const body = await readFile(file); response.writeHead(200, { ...own, "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch { response.writeHead(404, own).end("not here"); }
}).listen(Number(process.argv[2]) || 8160, "127.0.0.1", function () { console.log(`http://localhost:${this.address().port}/  (${[...entries(), "amenable"].join(", ")})`); });
