// node test/lab/desk-edit.js with origin/main at ../was. Change the riser level in Chrome and try to take
// over at bar three of a four-bar climb. Report the worker's own preparation and warm-up separately from
// elapsed time: the host may have to try a later bar even when the advance work alone fits.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { perform, write } from "../../music/song.js";
import dubstep from "../../songs/dubstep.js";

let seed, bar;
for (let n = 1; n <= 12 && bar === undefined; n++) {
  seed = `dubstep/${n}`;
  const score = perform(write(dubstep, seed));
  bar = score.sections.find((s) => s.name === "climb" && s.bars === 4 && score.at[s.bar + 2] - s.f > 3 * score.rate)?.bar;
}
if (bar === undefined) throw new Error("no climb4 with more than three seconds to its middle");
const put = (text, a, b) => { if (text.split(a).length !== 2) throw new Error(`not once in worker: ${a}`); return text.replace(a, () => b); };
function timed(text) {
  text = put(text, "function render() {", `let prep, warm, steps;
function cost(prepare) {
  const t = performance.now(), more = prepare ? player.prepare(true) : player.warm();
  if (prepare) prep += performance.now() - t;
  else { warm += performance.now() - t; if (more) steps++; }
  return more;
}
function render() {`);
  text = put(text, "began = performance.now();", "began = performance.now(); prep = warm = steps = 0;");
  text = put(text, "player.due(n) ? player.prepare(true) : player.warm()", "cost(player.due(n))");
  return put(text, "{ ready: true }", "{ ready: true, prep, warm, steps, elapsed: performance.now() - began }");
}
const server = createServer(async (ask, answer) => {
  const [, version, file] = /^\/(old|new)\/([\w./-]*)$/.exec(ask.url) ?? [];
  if (!version || file.includes("..")) return answer.writeHead(404).end();
  try {
    let body = file ? await readFile(`${version === "old" ? "../was" : "."}/${file}`, "utf8") : "<!doctype html><body>";
    if (file === "engine/worker.js") body = timed(body);
    answer.writeHead(200, { "content-type": file.endsWith(".js") ? "text/javascript" : "text/html" }).end(body);
  } catch (e) { console.error(e); answer.writeHead(404).end(); }
});
const browser = await chromium.launch({ channel: "chrome", args: ["--autoplay-policy=no-user-gesture-required"] });
try {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  for (const before of [3, 1]) for (const version of ["old", "new", "new", "old"]) {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/${version}/`);
    const report = await page.evaluate(async ({ seed, bar, before }) => {
      const { Host } = await import(new URL("studio/host.js", location.href).href), code = await (await fetch("songs/dubstep.js")).text();
      let fault;
      const host = new Host((m) => { if (m.fault) fault = m.fault; });
      const wait = async (until) => {
        const end = performance.now() + 30000;
        while (!until()) {
          if (fault || performance.now() > end) throw new Error(fault ?? "edit timeout");
          await new Promise((done) => setTimeout(done, 10));
        }
      };
      await host.start(); await host.sound(); await host.resume();
      const first = host.open("dubstep", code, seed, { bar });
      await wait(() => host.now === first);
      const target = first.score.at[bar + 2], attempts = [], heard = host.heard.bind(host);
      const changed = code.replace("air: sweeps({ level: -5 })", "air: sweeps({ level: -6 })");
      if (changed === code) throw new Error("no riser to edit");
      await wait(() => host.status.frame >= target - 1.3 * 48000);
      const start = performance.now();
      host.heard = (v, m) => {
        if (m.ready) attempts.push({ bar: v.bar + 1, readyMs: performance.now() - start, workerMs: m.elapsed, prepMs: m.prep, unheardMs: m.warm, steps: m.steps, spareMs: (v.at - host.status.frame) / 48 });
        if (m.score || m.ready) host.cost = before === 3 ? 0 : 500;
        heard(v, m);
      };
      const edit = host.open("dubstep", changed, seed, { keep: true });
      await wait(() => host.now === edit);
      return { target: bar + 3, landed: edit.bar + 1, barsLate: edit.bar - bar - 2, gaps: host.status.gaps, attempts };
    }, { seed, bar, before });
    console.log(`${version} ${seed} climb4, ${before}s preroll: ${JSON.stringify(report)}`);
    await page.close();
  }
} finally { await browser.close(); server.close(); }
