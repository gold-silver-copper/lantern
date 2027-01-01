// node test/remix-browser.js [net]: a private drop on a telephone, a change of band, an edit and a WAV.
import assert from "node:assert/strict";
import { serve } from "../serve.js";
import { firefox } from "./firefox.js";

const server = await serve(0), f = await firefox(), net = process.argv.includes("net");
const state = () => f.run(() => {
  const { host, at } = globalThis.ghost ?? {}, by = (id) => document.getElementById(id);
  return { name: at?.title, id: host?.now?.song.id, waiting: !!host?.coming, ...host?.status, playing: host?.playing, genre: at?.genre, seed: at?.n, ready: !!host?.files, commits: at?.commits.length, status: by("progress").textContent, why: by("why").textContent, width: document.body.scrollWidth, saved: window.bytes, hashes: window.hashes, known: at?.song?.active?.input.parts?.known, typing: !by("hand").hidden, staged: at?.song?.latest?.parts.known, written: at?.commits.some((c) => c.by && c.text.endsWith(" //ab")), changed: at?.commits.some((c) => c.by && c.text.includes("const heat = 0.44")), edited: at?.commits.some((c) => c.by) };
});
async function until(done, ms = 30000) {
  for (const end = Date.now() + ms; Date.now() < end;) {
    const s = await state(); if (done(s)) { console.log(s); return s; }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw Error(JSON.stringify(await state()));
}
const press = (id) => f.run((id) => document.getElementById(id).click(), id);
const choose = (index) => f.run((i) => { const el = document.getElementById("record"); el.selectedIndex = i; el.dispatchEvent(new Event("change")); }, index);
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
    const click = HTMLAnchorElement.prototype.click; window.hashes = [];
    HTMLAnchorElement.prototype.click = async function () {
      if (!this.download) return click.call(this);
      const data = await (await fetch(this.href)).arrayBuffer();
      window.bytes = data.byteLength;
      window.hashes.push(Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", data))).join("."));
    };
    window.dispatchEvent(new DragEvent("drop", { dataTransfer: data, cancelable: true }));
  }, net);
  const first = await until((s) => s.name === "first.wav" && s.playing && s.frame > 2400);
  console.log(`first sound ${Date.now()-t} ms`); assert(first.width <= 375);
  const a = await until((s) => !s.waiting && s.commits > 2);
  await f.run(() => document.querySelector('[data-genre="breakcore"]').click());
  const b = await until((s) => s.genre === "breakcore" && s.id > a.id && !s.waiting && s.peak > 0.01);
  assert(b.frame > 0 && b.bad === 0);
  if (net) {
    await choose(1);
    const second = await until((s) => s.name === "second.wav" && s.id > b.id && !s.waiting && s.commits > 2);
    await choose(0);
    await until((s) => s.name === "first.wav" && s.id > second.id && !s.waiting && s.commits > 2);
    await press("edit"); await until((s) => s.typing);
    await f.run(() => { const text = ghost.typed; text.focus(); text.setSelectionRange(text.value.length, text.value.length); });
    for (const key of " //a") await f.key(key);
    await until((s) => s.typing && s.edited && !s.waiting);
    await until((s) => s.staged > 0 && s.typing, 120000);
    await f.key("b");
    await until((s) => s.typing && !s.waiting && s.written);
    assert(await f.run(() => ghost.typed.value.endsWith(" //ab")));
    await press("edit");
    const partial = await until((s) => s.known > 0 && s.peak > 0.01, 120000);
    assert(partial.blends > 0 && partial.edited);
    const done = await until((s) => s.status === "voice and band" && !s.waiting && s.peak > 0.01, 120000);
    assert(done.step < 0.25 && done.known >= partial.known);
  }
  await f.picture("out/remix.png", 375, 812);
  await press("play"); await until((s) => !s.playing); await press("play");
  const before = await until((s) => s.playing && !s.waiting);
  await f.run(() => document.querySelectorAll("#log button")[3].click());
  await until((s) => s.id > before.id && s.frame > 480000 && !s.waiting);
  await press("edit"); await until((s) => s.typing);
  await f.run(() => { const text = ghost.typed; text.value = text.value.replace(/const heat = .*/, "const heat = 0.44"); text.dispatchEvent(new Event("input")); });
  await until((s) => s.changed && !s.waiting);
  await press("edit"); await until((s) => !s.waiting);
  await press("play"); await until((s) => !s.playing);
  await press("save"); await until((s) => s.hashes.length === 1 && s.saved > 48000*60*4, 120000);
  await press("save"); const saved = await until((s) => s.hashes.length === 2, 120000);
  assert.equal(saved.hashes[0], saved.hashes[1]);
  assert.equal(saved.gaps + saved.lost + saved.late + saved.bad, 0);
  await press("play");
  await press("next"); await until((s) => s.seed === 2 && !s.waiting);
  await choose(1);
  await until((s) => s.name === "second.wav" && s.playing);
  await press("eject"); await until((s) => !s.name.endsWith("wav") && !s.waiting);
} finally { console.log(f.log.slice(-12)); await f.close(); server.close(); }
