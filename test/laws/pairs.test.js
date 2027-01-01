// What has to be true of songs without end in which two live: the model in which they were tried out (ghost/endless/trap-pairs.js) plays what their program plays, and something comes of them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { lived, pair } from "../../ghost/endless/pair.js";
import { genre } from "../songs.js";

test("two who live in an endless song of trap play what they were chosen for, note for note", async () => {
  const { endless } = await genre("trap"), wrong = [];
  let many = 0;
  for (let n = 0; n < 120 && many < 16; n++) {
    const { title, code, commits, about: { duet } } = endless.write(n);
    if (!duet) continue;
    many++;
    const past = lived(commits.map((c) => ({ ...c, text: c.text ?? code }))), whole = duet.parts.reduce((b, c) => b + c.bars, 0), notes = (all) => all.filter((e) => e.is !== null && e.from < 4 * whole).map((e) => `${e.from}:${e.is}`);
    for (const who of ["her", "him"]) { const is = notes(past[duet[who]]), was = notes(duet.played[who]), k = is.findIndex((x, i) => x !== was[i]); if (k >= 0 || is.length !== was.length) wrong.push(`${n} "${title}", ${who}: ${is.length} notes and not ${was.length}; the ${k}th is ${is[k]} and not ${was[k]}`); }
    // (As pair.js counts it, by the same bars.)
    let at = 0;
    for (const { bars, as, scene } of duet.parts) { if (as === "lets" && scene === "goes") { const { steps } = pair(past[duet.her], past[duet.him], { from: at + bars - 1, to: at + bars }); if (at + bars === whole && steps < 1) wrong.push(`${n} "${title}": she lets him, and he has ${steps} of her`); } at += bars; }
  }
  assert.ok(many === 16, `${many} songs of two`);
  assert.ok(!wrong.length, `\n${wrong.join("\n")}`);
});
