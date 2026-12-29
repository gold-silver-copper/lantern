// node test/blind.js [FROM]: pairs for ears (out/blind/index.html), out of songs from that number on. Each pair is one passage twice,
// the same notes under the same bows, equally loud: once flat, once performed. Which is which
// is drawn by lot and stands in out/answers.txt alone; the page does not know it.

import { randomInt } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { wav } from "../engine/wav.js";
import { RATE, passages, render } from "./passages.js";

const LOUD = -18, out = "out/blind";
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const ffmpeg = (...all) => { const r = spawnSync("ffmpeg", ["-y", "-hide_banner", ...all]); if (r.status) throw new Error(String(r.stderr)); return String(r.stderr); };
/** How loud a file is to ears (LUFS, EBU R 128). */
const loudness = (file) => Number(ffmpeg("-i", file, "-af", "ebur128", "-f", "null", "-").match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)[1]);

const pairs = [];
for (const [i, p] of (await passages(Number(process.argv[2]) || 1)).entries()) {
  const number = String(i + 1).padStart(2, "0"), first = randomInt(2) === 1, two = [first, !first].map((performed) => render(p, { flat: !performed }));
  const files = two.map((s, k) => { const file = `out/raw-${k}.wav`; writeFileSync(file, new Uint8Array(wav([[s.L, s.R]], RATE))); return file; });
  // (Both alike in what they may still be raised: a peak that would not fit lowers the two of them.)
  const gains = files.map((file) => LOUD - loudness(file)), peaks = two.map(({ L, R }) => L.reduce((a, x, n) => Math.max(a, Math.abs(x), Math.abs(R[n])), 0));
  const over = Math.max(0, ...gains.map((g, k) => g + 20 * Math.log10(peaks[k]) + 1)), long = p.long / RATE;
  files.forEach((file, k) => ffmpeg("-i", file, "-af", `volume=${gains[k] - over}dB,afade=t=in:d=0.02,afade=t=out:st=${long - 0.4}:d=0.4`, "-c:a", "flac", `${out}/${number}-${"AB"[k]}.flac`));
  pairs.push({ number, answer: first ? "A" : "B", what: `${p.genre} ${p.n}, "${p.scene}", from ${(p.start / RATE).toFixed(0)} s: ${p.name}` });
}
rmSync("out/raw-0.wav", { force: true }); rmSync("out/raw-1.wav", { force: true });
writeFileSync("out/answers.txt", `Which one was performed.\n\n${pairs.map((p) => `${p.number}  ${p.answer}   ${p.what}`).join("\n")}\n`);
const NAMES = { violin: "violin", wobble: "wobble bass", guitar: "guitar" }, who = (what) => NAMES[what.split(": ").at(-1)];
writeFileSync(`${out}/index.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Which one was played?</title>
<style>body{font:17px/1.5 system-ui,sans-serif;max-width:44rem;margin:0 auto;padding:1.5rem 1.5rem 4rem;background:#111016;color:#eee8f2}h1{font-size:1.5rem;margin:0}fieldset{border:1px solid #433c50;margin:1.1rem 0;padding:.8rem 1rem}legend{font-weight:600;padding:0 .4rem}div{display:flex;gap:.7rem;align-items:center;margin:.4rem 0}audio{flex:1;height:2.4rem}label{margin-right:1.2rem}output{display:block;font:1.1rem ui-monospace,monospace;white-space:pre-wrap;border-top:1px solid #433c50;padding-top:1rem}</style>
<h1>Which one was played by somebody who means it?</h1><p>The same notes, equally loud. Listen for the player named. Guess when you do not know: a guess counts too.</p><form>
${pairs.map(({ number, what }) => `<fieldset><legend>${number}. The ${who(what)}</legend>${["A", "B"].map((x) => `<div>${x}<audio controls preload="none" src="${number}-${x}.flac"></audio></div>`).join("")}<label><input type="radio" name="p${number}" value="A"> A was performed</label><label><input type="radio" name="p${number}" value="B"> B was performed</label></fieldset>`).join("\n")}
</form><output>Your answers stand here.</output>
<script>const f=document.querySelector("form"),o=document.querySelector("output"),all=${JSON.stringify(pairs.map((p) => p.number))};
f.addEventListener("play",e=>{for(const a of document.querySelectorAll("audio"))if(a!==e.target)a.pause()},true);
f.onchange=()=>{o.textContent="Your answers:\\n"+all.map(n=>n+"  "+(f.elements["p"+n].value||"?")).join("\\n")}</script></html>`);
console.log(`${pairs.length} pairs in ${out}/index.html; the answers are in out/answers.txt and nowhere else`);
