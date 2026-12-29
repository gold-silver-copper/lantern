// node test/listen.js A.wav=B.flac ...: a page for ears (out/listen/index.html).
//
// Each pair is two songs of one kind by two makers. They are cut to their
// loudest minute, made equally loud and shown without names, the sides drawn by
// lot; who made what is told only when every pair has been judged.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomInt } from "node:crypto";
import { decode } from "./measure.js";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "out", "listen");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const SECONDS = 75, RATE = 48000;

/** The stretch of a song where most happens, from a second in which it begins anew. */
function best([L, R]) {
  const each = [];
  for (let i = 0; i + RATE <= L.length; i += RATE) { let e = 0; for (let k = i; k < i + RATE; k += 4) e += L[k] ** 2 + R[k] ** 2; each.push(e); }
  let [at, high] = [0, -1];
  for (let i = 0; i + SECONDS <= each.length; i++) { const e = each.slice(i, i + SECONDS).reduce((a, b) => a + b); if (e > high) [at, high] = [i, e]; }
  return Math.max(0, at - 6);
}
const pairs = [];
const cut = (file, to) => {
  const from = best(decode(file));
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(from), "-t", String(SECONDS), "-i", file, "-af", `loudnorm=I=-16:TP=-1.5:LRA=20,afade=t=in:d=0.3,afade=t=out:st=${SECONDS - 2}:d=2`, "-ar", String(RATE), "-c:a", "flac", to]);
  if (r.status) throw new Error(String(r.stderr));
};
process.argv.slice(2).forEach((said, i) => {
  const [a, b] = said.split("=");
  const turn = randomInt(2) === 1;
  const [x, y] = turn ? [b, a] : [a, b];
  cut(x, join(out, `${i}-1.flac`)); cut(y, join(out, `${i}-2.flac`));
  pairs.push({ kind: basename(a).replace(/-\d+\.\w+$/, "").replaceAll("-", " "), who: [x, y].map((f) => (f === a ? "lantern" : "vau")) });
});
const key = Buffer.from(JSON.stringify(pairs)).toString("base64");
writeFileSync(join(out, "index.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Which one?</title>
<style>body{font:17px/1.5 system-ui,sans-serif;max-width:46rem;margin:0 auto;padding:1.5rem;background:#111016;color:#eee8f2}h1{font-size:1.5rem;margin:0}fieldset{border:1px solid #433c50;margin:1.2rem 0;padding:1rem}legend{font-weight:600;padding:0 .4rem}audio{width:100%}label{margin-right:1.2rem;white-space:nowrap}button{font:inherit;padding:.5rem 1rem;background:#ff8c55;border:0;color:#160b06;cursor:pointer}output{display:block;margin-top:1rem;white-space:pre-wrap}</style>
<h1>Which one would you rather hear?</h1><p>Two songs of a kind, equally loud. Say which you prefer; who made them is told at the end.</p><form></form><button type="button">Tell me</button><output></output>
<script>const all=JSON.parse(atob("${key}")),f=document.querySelector("form");
all.forEach((p,i)=>{f.insertAdjacentHTML("beforeend",\`<fieldset><legend>\${i+1}. \${p.kind}</legend><p>First</p><audio controls preload="none" src="\${i}-1.flac"></audio><p>Second</p><audio controls preload="none" src="\${i}-2.flac"></audio><p>\${["First","Second","Neither"].map((t,k)=>\`<label><input type="radio" name="p\${i}" value="\${k}"> \${t}</label>\`).join("")}</p></fieldset>\`)});
f.addEventListener("play",(e)=>{for(const a of document.querySelectorAll("audio"))if(a!==e.target)a.pause()},true);
document.querySelector("button").onclick=()=>{const n={lantern:0,vau:0,neither:0};const said=all.map((p,i)=>{const v=f.elements["p"+i].value;if(v==="")return null;const w=v==="2"?"neither":p.who[v];n[w]++;return \`\${i+1}. \${p.kind}: \${w}\`});const o=document.querySelector("output");if(said.includes(null)){o.textContent="Not all of them are judged yet.";return}o.textContent=\`lantern \${n.lantern}, vau \${n.vau}, neither \${n.neither}\\n\\n\${said.join("\\n")}\`};</script></html>`);
console.log(join(out, "index.html"));
