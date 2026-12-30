// node test/preview.js: the picture that stands beside a link to lantern, 1200 by 630: a loud scene of a song, as the
// page's own stage draws it when the most is lit. It is left in out/preview.png; the one that is shown is preview.png.
import { mkdirSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import { serve } from "../serve.js";
import { firefox } from "./firefox.js";

const [WIDTH, HEIGHT] = [1200, 630], COLOURS = 256;
/** Songs to look in, the first with a scene that is short enough to be read small. */
const SONGS = [["trap", 7], ["breakcore", 3], ["trap", 31], ["thall", 7], ["black-metal", 3], ["dubstep", 4], ["trap", 12], ["breakcore", 8]];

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
  await f.viewport(WIDTH / 1.5, HEIGHT / 1.5, 1.5);
  await f.go(`http://localhost:${server.address().port}/`);
  const shot = await f.run(async (songs, width, height) => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (test) => { for (let i = 0; i < 400 && !test(); i++) await wait(50); };
    document.head.append(Object.assign(document.createElement("style"), { textContent: "header, #form, main, footer { display: none !important; } body { grid-template-rows: 1fr !important; } .room { grid-template: 1fr / 1fr !important; } #stage { border: 0 !important; }" }));
    await until(() => globalThis.lantern?.score);
    document.getElementById("play").click();
    await until(() => lantern.host.playing);
    for (const [name, number] of songs) {
      lantern.go(name, number);
      await until(() => lantern.host.now?.score?.title === lantern.score?.title && document.getElementById("code").value.includes(`seed: "${name}/${number}"`));
      const { score, stage } = lantern, fits = score.sections.map((s, i) => ({ i, heat: s.heat, lines: stage.page(i).lines.length })).filter((x) => x.heat >= 0.85 && x.lines >= 10 && x.lines <= 17).sort((a, b) => b.lines - a.lines);
      if (!fits.length) continue;
      const before = lantern.host.now;
      document.getElementById("form").children[fits[0].i].click();
      await until(() => lantern.host.now && lantern.host.now !== before);
      const canvas = document.getElementById("now"), copy = Object.assign(document.createElement("canvas"), { width, height }), pen = copy.getContext("2d");
      let most = 0;
      for (const end = performance.now() + 7000; performance.now() < end;) {
        await new Promise(requestAnimationFrame);
        const { frame } = lantern.host, lit = [...stage.on.values()].filter((s) => frame >= s.f && frame < s.f + Math.max(s.n, 6000)).length;
        if (stage.at !== fits[0].i || lit <= most) continue;
        most = lit;
        pen.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--ground"); pen.fillRect(0, 0, width, height);
        pen.drawImage(canvas, 0, 0, width, height);
      }
      const { data } = pen.getImageData(0, 0, width, height);
      let text = "";
      for (let i = 0; i < data.length; i += 30000) text += String.fromCharCode(...data.subarray(i, i + 30000));
      return { data: btoa(text), of: `${name} ${number}, ${score.sections[fits[0].i].name}, ${fits[0].lines} lines, ${most} lit, canvas ${canvas.width} by ${canvas.height}` };
    }
    return null;
  }, SONGS, WIDTH, HEIGHT);
  if (!shot) throw new Error("no song had a scene that is short enough");
  const file = png(Buffer.from(shot.data, "base64"));
  mkdirSync("out", { recursive: true });
  writeFileSync("out/preview.png", file);
  console.log(`${shot.of}; ${(file.length / 1024).toFixed(0)} KB`);
  if (file.length > 60 * 1024) process.exitCode = 1;
} catch (e) { console.log(e.stack, f.log.slice(-5).join("\n")); process.exitCode = 1; }
await f.close();
server.close();
