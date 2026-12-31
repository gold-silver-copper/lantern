// node test/preview.js [SONG [SECONDS]]: the picture that stands beside a link, 1200 by 630: the page itself, so many seconds into a song. It is left in
// out/preview.png; the one that is shown is preview.png.
import { mkdirSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import { serve } from "../serve.js";
import { firefox } from "./firefox.js";

const [WIDTH, HEIGHT] = [1200, 630], COLOURS = 256, [SONG = "breakcore/1", SECONDS = "14.2"] = process.argv.slice(2);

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

const server = await serve(0), f = await firefox();
try {
  await f.viewport(WIDTH, HEIGHT, 1);
  mkdirSync("out", { recursive: true });
  await f.go(`http://localhost:${server.address().port}/?mute=0#${SONG}`);
  for (let i = 0; i < 300 && !await f.run(() => !!globalThis.ghost?.at.score); i++) await new Promise((r) => setTimeout(r, 100));
  // (It is let run up to that place, so that all is where it would be.)
  await f.run(async (seconds) => { globalThis.ghost.still(seconds - 2); for (let i = 0; i <= 40; i++) { globalThis.ghost.still(seconds - 2 + i / 20); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); } }, Number(SECONDS));
  const seen = await f.run(async (shot, width, height) => {
    const picture = new Image();
    picture.src = `data:image/png;base64,${shot}`;
    await picture.decode();
    const pen = Object.assign(document.createElement("canvas"), { width, height }).getContext("2d");
    pen.drawImage(picture, 0, 0, width, height);
    const { data } = pen.getImageData(0, 0, width, height);
    let text = "";
    for (let i = 0; i < data.length; i += 30000) text += String.fromCharCode(...data.subarray(i, i + 30000));
    return btoa(text);
  }, await f.shot(), WIDTH, HEIGHT);
  const file = png(Buffer.from(seen, "base64"));
  writeFileSync("out/preview.png", file);
  console.log(`${SONG}, ${SECONDS} s in; ${(file.length / 1024).toFixed(0)} KB`);
  // (Who shows a link will not wait for more.)
  if (file.length > 300 * 1024) process.exitCode = 1;
} catch (e) { console.log(e.stack, f.log.slice(-5).join("\n")); process.exitCode = 1; }
await f.close();
server.close();
