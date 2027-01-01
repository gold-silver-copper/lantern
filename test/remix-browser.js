// node test/remix-browser.js [net]: a private drop on a telephone, a change of band, an edit and a WAV.
import assert from "node:assert/strict";
import { serve } from "../serve.js";
import { firefox } from "./firefox.js";

const server = await serve(0), f = await firefox(), net = process.argv.includes("net");
const state = () => f.run(() => {
  const { host, at } = globalThis.ghost ?? {}, by = (id) => document.getElementById(id);
  return { name: at?.title, id: host?.now?.song.id, waiting: !!host?.coming, ...host?.status, playing: host?.playing, genre: at?.genre, seed: at?.n, ready: !!host?.files, commits: at?.commits.length, status: by("progress").textContent, why: by("why").textContent, width: document.body.scrollWidth, saved: window.bytes, edited: at?.commits.some((c) => c.by) };
});
async function until(done, ms = 30000) {
  for (const end = Date.now() + ms; Date.now() < end;) {
    const s = await state(); if (done(s)) { console.log(s); return s; }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw Error(JSON.stringify(await state()));
}
const press = (id) => f.run((id) => document.getElementById(id).click(), id);
try {
  await f.viewport(375, 812);
  await f.go(`http://localhost:${server.address().port}/#dubstep/1`);
  await until((s) => s.ready);
  assert(await f.run(() => !performance.getEntriesByType("resource").some((e) => /remix|onnx|vendor/.test(e.name))));
  const t = Date.now();
  await f.run(async (net) => {
    if (!net) window.Worker = class extends Worker { constructor(path, ...args) { super(String(path).includes("separate.js") ? URL.createObjectURL(new Blob(["onmessage=()=>postMessage({offline:true})"])) : path, ...args); } };
    const { wav } = await import("/engine/wav.js"), data = new DataTransfer();
    const x = Float32Array.from({ length: 48000 * 22 }, (_, i) => (0.15 + 0.35 * Math.exp(-(i%24000)/2000)) * Math.sin(i*2*Math.PI*220/48000));
    for (const name of ["first.wav", "second.wav"]) data.items.add(new File([wav([[x,x]], 48000)], name));
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = async function () {
      if (!this.download) return click.call(this);
      window.bytes = (await (await fetch(this.href)).blob()).size;
    };
    window.dispatchEvent(new DragEvent("drop", { dataTransfer: data, cancelable: true }));
  }, net);
  const first = await until((s) => s.name === "first.wav" && s.playing && s.frame > 2400);
  console.log(`first sound ${Date.now()-t} ms`); assert(first.width <= 375);
  if (net) await until((s) => s.status === "voice and band" && !s.waiting && s.peak > 0.01, 120000);
  const a = await until((s) => !s.waiting && s.commits > 2);
  await f.run(() => document.querySelector('[data-genre="breakcore"]').click());
  const b = await until((s) => s.genre === "breakcore" && s.id > a.id && !s.waiting && s.peak > 0.01);
  assert(b.frame > 0 && b.bad === 0);
  await f.picture("out/remix.png", 375, 812);
  await press("play"); await until((s) => !s.playing); await press("play");
  await f.run(() => document.querySelectorAll("#log button")[3].click());
  await until((s) => s.frame > 480000 && !s.waiting);
  await press("edit");
  await f.run(() => { const text = ghost.typed; text.value = text.value.replace(/const heat = .*/, "const heat = 0.44"); text.dispatchEvent(new Event("input")); });
  await until((s) => s.edited && !s.waiting);
  await press("edit"); await until((s) => !s.waiting);
  await press("save"); await until((s) => s.saved > 48000*60*4, 120000);
  await press("next"); await until((s) => s.seed === 2 && !s.waiting);
  await f.run(() => { const el = document.getElementById("record"); el.selectedIndex = 1; el.dispatchEvent(new Event("change")); });
  await until((s) => s.name === "second.wav" && s.playing);
  await press("eject"); await until((s) => !s.name.endsWith("wav") && !s.waiting);
} finally { console.log(f.log.slice(-12)); await f.close(); server.close(); }
