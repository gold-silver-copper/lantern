// Pairs for ears: two sounds of one thing, equally loud, and nothing on the page says which is which.
import { randomInt } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { wav } from "../engine/wav.js";

const LOUD = -18, RATE = 48000;
const ffmpeg = (...all) => { const r = spawnSync("ffmpeg", ["-y", "-hide_banner", ...all]); if (r.status) throw new Error(String(r.stderr)); return String(r.stderr); };
/** How loud a file is to ears (LUFS, EBU R 128). */
const loudness = (file) => Number(ffmpeg("-i", file, "-af", "ebur128", "-f", "null", "-").match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)[1]);

/** Lays out `pairs`, each `{ ask, what, sought, other }` with two sounds `{ L, R }`, in out/NAME; which is which is drawn by lot and stands in out/NAME-answers.txt alone. `ask` is read on the page, `what` only there. */
export function laid(name, pairs, { title, says, choice }) {
  const out = `out/${name}`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const answers = pairs.map(({ what, sought, other }, i) => {
    const number = String(i + 1).padStart(2, "0"), first = randomInt(2) === 1, two = first ? [sought, other] : [other, sought];
    const files = two.map((s, k) => { const file = `${out}/raw-${k}.wav`; writeFileSync(file, new Uint8Array(wav([[s.L, s.R]], RATE))); return file; });
    // (Both alike in what they may still be raised: a peak that would not fit lowers the two of them.)
    const gains = files.map((file) => LOUD - loudness(file)), peaks = two.map(({ L, R }) => L.reduce((a, x, n) => Math.max(a, Math.abs(x), Math.abs(R[n])), 0));
    const over = Math.max(0, ...gains.map((g, k) => g + 20 * Math.log10(peaks[k]) + 1));
    files.forEach((file, k) => { ffmpeg("-i", file, "-af", `volume=${gains[k] - over}dB,afade=t=in:d=0.05,afade=t=out:st=${two[k].L.length / RATE - 1}:d=1`, "-c:a", "libopus", "-b:a", "192k", `${out}/${number}-${"AB"[k]}.ogg`); rmSync(file); });
    return `${number}  ${first ? "A" : "B"}   ${what}`;
  });
  writeFileSync(`${out}-answers.txt`, `${answers.join("\n")}\n`);
  writeFileSync(`${out}/index.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<style>body{font:17px/1.5 system-ui,sans-serif;max-width:44rem;margin:0 auto;padding:1.5rem 1.5rem 4rem;background:#111016;color:#eee8f2}h1{font-size:1.5rem;margin:0}fieldset{border:1px solid #433c50;margin:1.1rem 0;padding:.8rem 1rem}legend{font-weight:600;padding:0 .4rem}div{display:flex;gap:.7rem;align-items:center;margin:.4rem 0}audio{flex:1;height:2.4rem}label{margin-right:1.2rem}output{display:block;font:1.1rem ui-monospace,monospace;white-space:pre-wrap;border-top:1px solid #433c50;padding-top:1rem}</style>
<h1>${title}</h1><p>${says}</p><form>
${pairs.map(({ ask }, i) => { const n = String(i + 1).padStart(2, "0"); return `<fieldset><legend>${i + 1}. ${ask}</legend>${["A", "B"].map((x) => `<div>${x}<audio controls preload="none" src="${n}-${x}.ogg"></audio></div>`).join("")}${["A", "B"].map((x) => `<label><input type="radio" name="p${n}" value="${x}"> ${x} ${choice}</label>`).join("")}</fieldset>`; }).join("\n")}
</form><output>Your answers stand here.</output>
<script>const f=document.querySelector("form"),o=document.querySelector("output"),all=${JSON.stringify(pairs.map((_, i) => String(i + 1).padStart(2, "0")))};
f.addEventListener("play",e=>{for(const a of document.querySelectorAll("audio"))if(a!==e.target)a.pause()},true);
f.onchange=()=>{o.textContent="Your answers:\\n"+all.map(n=>n+"  "+(f.elements["p"+n].value||"?")).join("\\n")}</script></html>`);
  console.log(`${pairs.length} pairs in ${out}/index.html; the answers are in ${out}-answers.txt and nowhere else`);
}
