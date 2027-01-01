// A local file in Firefox: a voice taken apart or guessed, the same record in another genre, an edit, a WAV.
import assert from "node:assert/strict";
import { serve } from "../serve.js";
import { firefox } from "./firefox.js";

const net = process.argv.includes("net"), server = await serve(0), site = `http://localhost:${server.address().port}/`;
const [serveFile] = server.listeners("request"), requested = [];
server.off("request", serveFile);
server.on("request", (req, res) => {
  if (/^\/(models|vendor)\//.test(req.url)) { requested.push(req.url); if (!net) { res.writeHead(404); res.end(); return; } }
  serveFile(req, res);
});
const f = await firefox();
const state = () => f.run(() => {
  const { host, at } = globalThis.ghost ?? {};
  const text = id => document.getElementById(id)?.textContent;
  return { genre: at?.genre, n: at?.n, name: at?.title, id: host?.now?.song.id, guess: host?.record?.guess, ready: !!at?.score, words: text("progress"), why: text("why"), bar: at?.shown, bad: host?.status.bad, frame: host?.status.frame, peak: host?.status.peak, saved: globalThis.saved?.size, typing: document.body.classList.contains("mine"), work: at?.commits.some(c => c.work) };
});
async function until(what, test, ms = 30000) {
  const end = Date.now() + ms;
  for (;;) {
    const seen = await state();
    if (test(seen)) { console.log(what, seen); return seen; }
    if (Date.now() > end) throw new Error(`${what}: ${JSON.stringify(seen)}`);
    await new Promise(done => setTimeout(done, 250));
  }
}
const press = id => f.run(id => document.getElementById(id).click(), id);
try {
  await f.go(`${site}#trap/1`);
  await until("open", s => s.genre);
  await press("run"); await until("playing", s => s.frame > 0);
  assert.deepEqual(requested, []);
  await f.run(async () => {
    const { wav } = await import("/engine/wav.js");
    const side = Float32Array.from({ length: 48000 * 16 }, (_, i) => {
      const t = i / 48000;
      return 0.24 * Math.sin(2 * Math.PI * 220 * t) + 0.45 * Math.sin(2 * Math.PI * 50 * t) * Math.exp(-28 * (t % 0.5));
    });
    const file = new File([wav([[side, side]], 48000)], "local.wav"), dataTransfer = new DataTransfer();
    dataTransfer.items.add(file); dataTransfer.items.add(new File([file], "two.wav"));
    dispatchEvent(new DragEvent("drop", { dataTransfer }));
    const make = URL.createObjectURL;
    URL.createObjectURL = b => { if (b.type === "audio/wav") globalThis.saved = b; return make(b); };
    HTMLAnchorElement.prototype.click = function () { globalThis.as = this.download; };
  });
  const first = await until("record", s => s.name?.startsWith("local") && s.ready && s.frame > 1000, 150000);
  assert.equal(first.guess, !net, JSON.stringify(requested));
  assert.ok(first.peak > 0 && first.bad === 0);
  await f.picture("out/record.png", 375, 740);
  assert.ok(await f.run(() => document.documentElement.scrollWidth <= 375));
  await press("next"); const next = await until("next", s => s.n === 2 && s.ready && s.id !== first.id);
  await f.run(() => { location.hash = "#witch-house/1"; });
  const other = await until("other", s => s.genre === "witch-house" && s.id !== next.id && s.ready);
  const blow = await f.run(() => globalThis.ghost.at.commits.findIndex(c => c.drop));
  await f.run(k => globalThis.ghost.seek(k), blow);
  await until("seek", s => s.id !== other.id && s.bar === blow);
  await press("edit"); await until("edit", s => s.typing);
  await f.run(() => { const { typed } = globalThis.ghost; typed.value = typed.value.replace("const heat = 1", "const heat = 0.85"); typed.dispatchEvent(new Event("input")); });
  await until("heard", s => s.work);
  await press("edit"); await until("returned", s => !s.typing && s.ready && s.work);
  await press("save"); const saved = await until("saved", s => s.saved > 0, 180000);
  assert.ok(saved.saved > 192000 * 60);
  assert.equal(await f.run(async () => (await globalThis.saved.slice(0, 4).text())), "RIFF");
  await press("eject"); await until("back", s => !s.name?.startsWith("local") && s.ready);
} finally {
  console.log(requested, f.log.slice(-10)); await f.close(); server.close();
}
