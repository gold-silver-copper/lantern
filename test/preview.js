// node test/preview.js [HOW-MANY]: the picture that stands beside a link to lantern, 1200 by 630: its name, and a short
// scene of a song as the page's own stage draws it, at the moment when the most is lit. A message shows it 320 wide, so
// its letters are as large as can be. The best scene of each genre is looked for; out/preview-1.png is the best of all.
import { mkdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { crc32, deflateSync } from "node:zlib";
import { view } from "../engine/view.js";
import { perform, write } from "../music/song.js";
import { SONGS } from "../songs/index.js";
import { page } from "../studio/page.js";
import { gone, look } from "../studio/stage.js";
import { firefox } from "./firefox.js";

const [WIDTH, HEIGHT] = [1200, 630], COLOURS = 256;
/** The room the stage has, in the page's own pixels, of which each is two dots; and how many songs of a genre are looked through. */
const [WIDE, HIGH, MANY] = [598, 205, 24];

/** The page the picture is taken of. */
const PAGE = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><style>
  body { display: block; height: 315px; overflow: hidden; transition: none; }
  h1 { font-size: 56px; line-height: 1.1; padding: 12px 10px 0; } p { font-size: 23px; line-height: 1.3; padding: 0 12px; color: var(--ink); }
  canvas { position: absolute; left: 1px; bottom: 0; width: ${WIDE}px; height: ${HIGH}px; }
</style><h1>lantern</h1><p>songs that change their own rules</p><canvas></canvas>
<script type="module">import { Stage } from "/studio/stage.js"; globalThis.Stage = Stage;</script>`;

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

/** How large the letters of a page can be on the stage. */
const large = ({ wide, lines }) => Math.min(21, (WIDE - 20) / (wide + 1) / 0.6, (HIGH - 20) / lines.length / 1.5);
/** The best scene there is in a genre's first songs, and its best moment: `{ worth, name, number, i, frame, score, ... }`. */
async function best(name) {
  const exported = (await import(`../songs/${name}.js`)).default;
  let found = null;
  for (let number = 1; number <= MANY; number++) {
    const score = view(perform(write(exported, `${name}/${number}`)));
    for (let i = 0; i < score.sections.length; i++) {
      const own = [66, 50, 38].map((wide) => page(score, i, wide)).sort((a, b) => large(b) - large(a))[0], { bar, bars } = score.sections[i], [from, to] = [score.at[bar], score.at[bar + bars]];
      if (own.lines.length < 6 || own.lines.length > 9) continue;
      const lit = score.lit.filter(([f]) => f >= from - 480 && f < to - 480);
      for (const [f] of lit) {
        const frame = f + 1000, on = new Set(), who = new Set();
        if (f < from + 24000 || frame >= to) continue;
        for (const [f, n, t, a, , p, what] of lit) {
          if (f > frame || gone({ f, n }, frame) > 0) continue;
          for (const x of own.places.get(`${p}/${what}/${t}`) ?? []) if (x.name || (x.from <= a && a < x.to)) { on.add(`${x.line} ${x.col + (x.name ? 0 : a)}`); who.add(p); }
        }
        const worth = large(own) * (1 + 0.12 * Math.min(6, on.size) + 0.12 * Math.min(3, who.size));
        if (on.size >= 2 && worth > (found?.worth ?? 0)) found = { worth, name, number, i, frame, lit: on.size, lines: own.lines.length, letters: large(own), score: { ...score, lit } };
      }
    }
  }
  return found;
}

const many = Number(process.argv[2]) || 1, all = [];
for (const { file } of SONGS.filter((s) => s.numbered)) { const x = await best(file); if (x) all.push(x); }
all.sort((a, b) => b.worth - a.worth);
if (!all.length) throw new Error("no song has a scene that is short enough");

const server = createServer(async ({ url }, response) => {
  if (url === "/") { response.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(PAGE); return; }
  if (!/^\/(style\.css|(engine|studio)\/\w+\.js)$/.test(url)) { response.writeHead(404).end(); return; }
  response.writeHead(200, { "content-type": url.endsWith(".css") ? "text/css" : "text/javascript" }).end(await readFile(new URL(`..${url}`, import.meta.url)));
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const f = await firefox();
try {
  await f.viewport(WIDTH / 2, HEIGHT / 2, 2);
  mkdirSync("out", { recursive: true });
  for (const [k, x] of all.slice(0, many).entries()) {
    await f.go(`http://127.0.0.1:${server.address().port}/`);
    await f.run(async (score, name, frame, ground) => {
      for (let i = 0; i < 200 && !globalThis.Stage; i++) await new Promise((r) => setTimeout(r, 50));
      await document.fonts.ready;
      document.documentElement.style.setProperty("--ground", ground);
      const stage = new Stage(document.querySelector("canvas"));
      stage.open(score, name);
      // (As if it had been playing: what was struck just before still glows.)
      for (let back = 12; back >= 0; back--) { await new Promise(requestAnimationFrame); const now = frame - 800 * back; stage.hear(now); stage.draw(now, null, true); }
    }, x.score, x.name, x.frame, look(x.name).ground[0]);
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
    writeFileSync(`out/preview-${k + 1}.png`, file);
    console.log(`${k + 1}: ${x.name} ${x.number}, ${x.score.sections[x.i].name}, ${x.lines} lines, ${x.lit} lit, letters of ${(2 * x.letters).toFixed(0)} dots, taken at ${seen.size}; ${(file.length / 1024).toFixed(0)} KB`);
    if (file.length > 60 * 1024) process.exitCode = 1;
  }
} catch (e) { console.log(e.stack, f.log.slice(-5).join("\n")); process.exitCode = 1; }
await f.close();
server.close();
