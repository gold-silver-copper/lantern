// node test/brought.js [net]: a song of one's own in a real Firefox. It is chosen, learnt and heard; another remix and another genre take it along; somebody types into it; it is saved; it is taken away. With `net` the net
// takes it apart, else nobody waits for that. Pictures into out/.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { wav } from "../engine/wav.js";
import { serve } from "../serve.js";
import { firefox } from "./firefox.js";
import { song } from "./tracks.js";

const byNet = process.argv.includes("net"), server = await serve(0), wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (what, holds, seen = "") => { if (!holds) failed++; console.log(`${holds ? "holds" : "FAILS"}  ${what}${seen === "" ? "" : `  (${seen})`}`); };
mkdirSync("out", { recursive: true });
const own = song({ bpm: 124, bars: 24 }); writeFileSync("out/her song.wav", new Uint8Array(wav([[own.l, own.r]], 48000))); writeFileSync("out/no song.wav", "this is no song");
const f = await firefox(), press = (id) => f.run((id) => { document.getElementById(id).click(); }, id);
const state = () => f.run(() => { const { host, at, brought, saved } = globalThis.ghost ?? {}; return { ...host?.status, context: host?.context?.state, now: host?.now?.song.id ?? 0, genre: at?.genre, n: at?.n, title: at?.title, his: !!at?.his, sung: brought?.now?.how, took: brought?.now?.took, working: !document.getElementById("work").hidden, why: document.getElementById("why").textContent, text: at?.commits?.[0]?.text, saved, wide: document.documentElement.scrollWidth - innerWidth }; });
const until = async (test, ms = 30000) => { let s; for (const end = Date.now() + ms; Date.now() < end; await wait(100)) { s = await state(); if (test(s)) return s; } console.log("       ", JSON.stringify({ ...s, text: undefined })); return null; };
try {
  await f.go(`http://localhost:${server.address().port}/`);
  await until((s) => s.title); await wait(1500);
  let t = Date.now();
  await f.files("#file", [resolve("out/her song.wav")]);
  await until((s) => s.working, 5000); await wait(1500); await f.picture("out/brought-working.png");
  if (!byNet) await press("hurry");
  check("a song that is chosen is learnt", await until((s) => s.his && !s.working, byNet ? 900000 : 60000), `${((Date.now() - t) / 1000).toFixed(1)} s`);
  await press("run");
  let a = await until((s) => s.now && s.frame > 48000);
  check("its remix is heard, and is a program with the song in it", a && /tape\("all"\)/.test(a.text), `${a?.title}; ${a?.sung}, ${a?.took} s`);
  await f.picture("out/brought.png");
  await press("next");
  let b = await until((s) => s.now > a.now && s.frame > 24000);
  check("no sound is lost on the way to it", b && b.gaps === a.gaps, `${b?.lost - a.lost} lost`);
  check("next is another remix of it", b && b.his && b.n !== a.n && b.text !== a.text, b?.title);
  for (const genre of ["witch-house", "dubstep", "black-metal", "breakcore"]) {
    a = await state(); const was = a; await f.run((g) => { document.querySelector(`#files a[data-genre=${g}]`).click(); }, genre);
    b = await until((s) => s.now > a.now && s.genre === genre && s.frame > 24000);
    check(`${genre} takes the song along`, b?.his && /tape\("all"\)/.test(b.text), b?.title);
    a = await state(); const k = await f.run(() => { const k = globalThis.ghost.at.commits.findIndex((c) => c.drop); document.querySelectorAll("#log button")[k].click(); return k; });
    check(`${genre}: its first blow is gone to`, await until((s) => s.now > a.now && s.frame > 0), `commit ${k + 1}`); await wait(2500);
    await f.picture(`out/brought-${genre}.png`); b = await state(); check(`${genre}: no sound is lost`, b.bad === 0 && b.gaps === was.gaps, `${b.lost - was.lost} lost, ${b.gaps - was.gaps} gaps`);
  }
  a = await state(); await f.run(() => { globalThis.ghost.enter(); });
  await until((s) => s.now > a.now); a = await state();
  await f.run(() => { const { typed } = globalThis.ghost; typed.value = typed.value.replace(/const heat = .*/, "const heat = 0.9") + '\nconst mine = tape("voice").play(run(bar(3), 32))\n'; typed.dispatchEvent(new Event("input", { bubbles: true })); });
  check("what somebody types with her voice in it is heard", await until((s) => s.now > a.now)); await f.run(() => { globalThis.ghost.release(); });
  t = Date.now(); await press("save"); b = await until((s) => s.saved, 240000);
  check("it is saved as a file", b?.saved.bytes > 60 * 192000, b && `${b.saved.name}, ${(b.saved.bytes / 192000).toFixed(0)} s in ${((Date.now() - t) / 1000).toFixed(0)}`);
  await f.files("#file", [resolve("out/no song.wav")]);
  b = await until((s) => s.why.startsWith("no song"), 10000); check("of a file that is no song it is said so, and the other goes on", b?.his, b?.why);
  await f.viewport(375, 720); await wait(500); b = await state(); await f.picture("out/brought-narrow.png", 375, 720); check("nothing is wider than a telephone", b.wide <= 0, `${b.wide} over`);
  await f.run(() => { globalThis.ghost.brought.close(globalThis.ghost.brought.now); });
  check("taken away, the app is as it was", await until((s) => !s.his && s.frame > 24000));
} catch (e) { failed++; console.log(`FAILS  ${e.stack}`); } finally { const bad = f.log.filter((x) => /^error/.test(x)); if (bad.length) console.log(bad.slice(0, 8).join("\n")); await f.close(); server.close(); }
process.exit(failed ? 1 : 0);
