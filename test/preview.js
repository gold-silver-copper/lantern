// node test/preview.js [SONG [HOW-FAR]]: the picture that stands beside a link to lantern, 1200 by 630: its name over the landscape of a song, lit as far
// as it would have been heard (0 to 1). It is left in out/preview.png; the one that is shown is preview.png.
import { mkdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { crc32, deflateSync } from "node:zlib";
import { view } from "../engine/view.js";
import { firefox } from "./firefox.js";
import { of } from "./songs.js";
import { perform } from "../music/song.js";
import { look } from "../studio/land.js";

const [WIDTH, HEIGHT] = [1200, 630], COLOURS = 256, [SONG = "undertow/1", FAR = "0.62"] = process.argv.slice(2);

/** The page the picture is taken of, in pixels of which each is two dots. */
const PAGE = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><style>
  body { display: block; height: 315px; overflow: hidden; transition: none; position: relative; }
  canvas { position: absolute; inset: 0; width: 600px; height: 315px; }
  h1 { position: absolute; left: 24px; top: 14px; font-size: 64px; } p { position: absolute; left: 27px; top: 86px; font-size: 19px; color: var(--ink); text-shadow: 0 0 1rem var(--ground); }
</style><canvas></canvas><h1>lantern</h1><p>Endless songs, written and played by mathematics.</p>
<script type="module">import { Land } from "/studio/land.js"; globalThis.Land = Land;</script>`;

/** A picture of few colours as a PNG: the commonest there are, and for each other the nearest of those. */
function png(rgba) {
  const at = (i) => (rgba[i] >> 3 << 10) | (rgba[i + 1] >> 3 << 5) | (rgba[i + 2] >> 3), many = new Map(), sums = new Map();
  for (let i = 0; i < rgba.length; i += 4) { const c = at(i), s = sums.get(c) ?? sums.set(c, [0, 0, 0]).get(c); many.set(c, (many.get(c) ?? 0) + 1); for (let k = 0; k < 3; k++) s[k] += rgba[i + k]; }
  const palette = [...many].sort((a, b) => b[1] - a[1]).slice(0, COLOURS).map(([c, n]) => sums.get(c).map((x) => Math.round(x / n)));
  const nearest = new Map([...many].map(([c, n]) => { const own = sums.get(c).map((x) => x / n), far = palette.map((p) => p.reduce((d, x, k) => d + (x - own[k]) ** 2, 0)); return [c, far.indexOf(Math.min(...far))]; }));
  const rows = Buffer.alloc(HEIGHT * (WIDTH + 1));
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) rows[y * (WIDTH + 1) + 1 + x] = nearest.get(at(4 * (y * WIDTH + x)));
  const chunk = (name, data) => { const body = Buffer.concat([Buffer.from(name), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4); return out; };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(WIDTH, 0); head.writeUInt32BE(HEIGHT, 4); head.set([8, 3, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("PLTE", Buffer.from(palette.flat())), chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

const [genre, number] = SONG.split("/"), score = view(perform(await of(genre, number))), { ground, glow, inks } = look(genre);

const server = createServer(async ({ url }, response) => {
  if (url === "/") { response.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(PAGE); return; }
  if (!/^\/(style\.css|studio\/\w+\.js)$/.test(url)) { response.writeHead(404).end(); return; }
  response.writeHead(200, { "content-type": url.endsWith(".css") ? "text/css" : "text/javascript" }).end(await readFile(new URL(`..${url}`, import.meta.url)));
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const f = await firefox();
try {
  await f.viewport(WIDTH / 2, HEIGHT / 2, 2);
  mkdirSync("out", { recursive: true });
  await f.go(`http://127.0.0.1:${server.address().port}/`);
  await f.run(async (score, name, far, colours) => {
    for (let i = 0; i < 200 && !globalThis.Land; i++) await new Promise((r) => setTimeout(r, 50));
    await document.fonts.ready;
    for (const [name, x] of Object.entries(colours)) document.documentElement.style.setProperty(name, x);
    const land = new Land(document.querySelector("canvas"));
    land.open(score, name);
    await new Promise(requestAnimationFrame);
    land.draw(far * score.at.at(-1), true);
    await new Promise(requestAnimationFrame);
  }, { at: score.at, notes: score.notes, sections: score.sections }, genre, Number(FAR), { "--ground": ground, "--glow": glow, "--hot": inks[0] });
  const seen = await f.run(async (shot, width, height) => {
    const picture = new Image();
    picture.src = `data:image/png;base64,${shot}`;
    await picture.decode();
    const pen = Object.assign(document.createElement("canvas"), { width, height }).getContext("2d");
    pen.drawImage(picture, 0, 0, width, height);
    const { data } = pen.getImageData(0, 0, width, height);
    let text = "";
    for (let i = 0; i < data.length; i += 30000) text += String.fromCharCode(...data.subarray(i, i + 30000));
    return { data: btoa(text), size: `${picture.width} by ${picture.height}` };
  }, await f.shot(), WIDTH, HEIGHT);
  const file = png(Buffer.from(seen.data, "base64"));
  writeFileSync("out/preview.png", file);
  console.log(`${SONG}, ${score.title}, ${FAR} of the way, taken at ${seen.size}; ${(file.length / 1024).toFixed(0)} KB`);
  // (Who shows a link will not wait for more.)
  if (file.length > 300 * 1024) process.exitCode = 1;
} catch (e) { console.log(e.stack, f.log.slice(-5).join("\n")); process.exitCode = 1; }
await f.close();
server.close();
