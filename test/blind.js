// node test/blind.js [FROM]: pairs for ears (out/blind/index.html), out of songs from that number on. Each pair is one passage twice,
// the same notes under the same bows, equally loud: once flat, once performed.
import { laid } from "./pairs.js";
import { RATE, passages, render } from "./passages.js";

const NAMES = { violin: "violin", wobble: "wobble bass", guitar: "guitar", riff: "guitar" };
laid("blind", (await passages(Number(process.argv[2]) || 1)).map((p) => ({
  ask: `The ${NAMES[p.name]}`, what: `${p.genre} ${p.n}, "${p.scene}", from ${(p.start / RATE).toFixed(0)} s: ${p.name}`, sought: render(p), other: render(p, { flat: true }),
})), { title: "Which one was played by somebody who means it?", says: "The same notes, equally loud. Listen for the player named. Guess when you do not know: a guess counts too.", choice: "was performed" });
