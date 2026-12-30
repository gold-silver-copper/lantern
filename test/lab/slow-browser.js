// node test/lab/slow-browser.js SLOWER GENRE FROM TO: songs in a real Chrome whose song worker is braked to so many times as slow, begun by a click and
// heard for a while: by the rule there was for when a song may be heard and by the one there is, in turn. The sound card's own thread counts what is missing.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const [slower, genre, from, to] = process.argv.slice(2), SECONDS = 14, KINDS = { ".js": "text/javascript", ".html": "text/html", ".css": "text/css" };
const put = (text, a, b) => { if (text.split(a).length !== 2) throw new Error(`not once in the worker: ${a}`); return text.replace(a, () => b); };
const server = createServer(async (ask, answer) => {
  const [, rule, path] = /^\/(old|new)\/([^?]*)/.exec(ask.url) ?? [], file = path || "index.html";
  try {
    let body = await readFile(file);
    if (file === "engine/worker.js") {
      let text = put(String(body), "try { render(); } catch (e) { fault(e); }", `const t0 = performance.now(); try { render(); } catch (e) { fault(e); } const long = (performance.now() - t0) * ${Number(slower)}; while (performance.now() - t0 < long);`);
      if (rule === "old") text = put(text, "owed >= RATE * Math.min(MOST, Math.max(READY, (performance.now() - began) / 1000))", "owed >= READY * RATE");
      body = text;
    }
    answer.writeHead(200, { "content-type": KINDS[/\.\w+$/.exec(file)?.[0]] ?? "application/octet-stream", "cache-control": "no-store" }).end(body);
  } catch { answer.writeHead(404).end(); }
}).listen(0, "127.0.0.1");
await new Promise((go) => server.on("listening", go));
const browser = await chromium.launch({ channel: "chrome", args: ["--autoplay-policy=no-user-gesture-required"] }), all = { old: [], new: [] };
for (let n = Number(from); n <= Number(to); n++) {
  const said = [];
  for (const rule of n % 2 ? ["old", "new"] : ["new", "old"]) {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.log(`${rule} ${n}: ${e.message}`));
    await page.goto(`http://127.0.0.1:${server.address().port}/${rule}/#${genre}/${n}`);
    await page.waitForFunction(() => window.lantern?.score, undefined, { timeout: 60000 });
    const it = await page.evaluate(async (seconds) => {
      const { host } = window.lantern, wait = (ms) => new Promise((go) => setTimeout(go, ms)), t = performance.now();
      document.getElementById("play").click();
      while (!(host.status.frame > 0)) { if (performance.now() - t > 60000) return null; await wait(20); }
      const heard = (performance.now() - t) / 1000, clock = host.context.currentTime;
      let least = 9;
      while (host.context.currentTime - clock < seconds) { await wait(50); if (host.context.currentTime - clock > 1) least = Math.min(least, host.status.have / 48000); }
      return { heard, gaps: host.status.gaps, lost: host.status.lost / 48, frame: host.status.frame / 48000, least };
    }, SECONDS);
    await page.close();
    if (!it) { said.push([rule, "never heard"]); continue; }
    all[rule].push(it);
    said.push([rule, `heard after ${it.heard.toFixed(1)} s, ${it.gaps} gaps, ${it.lost.toFixed(0)} ms lost, least ${it.least.toFixed(1)} s in hand`]);
  }
  console.log(`${genre} ${n}: ${said.sort().reverse().map((x) => x.join(": ")).join(" | ")}`);
}
const median = (x) => x.toSorted((a, b) => a - b)[x.length >> 1];
for (const [rule, its] of Object.entries(all)) console.log(`== ${genre}, ${slower} times slower, ${rule} rule: gaps in ${its.filter((x) => x.gaps).length} of ${its.length}, ${its.reduce((a, x) => a + x.lost, 0).toFixed(0)} ms lost, heard after ${median(its.map((x) => x.heard)).toFixed(1)} s (at most ${Math.max(...its.map((x) => x.heard)).toFixed(1)})`);
await browser.close(); server.close();
