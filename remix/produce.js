// Unified entry point for all five remix grammars: takes analyzed `heard` + `songInfo`,
// produces an honest Muzyka commit program `{ title, producer, genre, bpm, each, up, key, commits, notes, songInfo }`.

import { composeBlackMetal } from "./genres/black-metal.js";
import { composeBreakcore } from "./genres/breakcore.js";
import { composeDubstep } from "./genres/dubstep.js";
import { composeTrap } from "./genres/trap.js";
import { composeWitchHouse } from "./genres/witch-house.js";
import { GENRES, HOUSE } from "./common.js";

const COMPOSERS = {
  breakcore: composeBreakcore,
  trap: composeTrap,
  "witch-house": composeWitchHouse,
  dubstep: composeDubstep,
  "black-metal": composeBlackMetal,
};

export { GENRES, HOUSE };

/** Compose a full remix program in `genre` (`trap`, `witch-house`, `dubstep`, `black-metal`, `breakcore`) for `heard`. */
export function compose(heard, songInfo, { genre = "breakcore", seed = 1 } = {}) {
  const g = COMPOSERS[genre] ? genre : "breakcore";
  const built = COMPOSERS[g](heard, seed);
  // Ensure duration stays comfortably within 68..220 s (e.g. fast 3/4 waltzes get longer drops)
  const meter = heard.meter === 3 ? 3 : 4, barSec = (meter * 60) / built.bpm;
  const dur = () => built.commits.reduce((n, c) => n + c.bars * barSec, 0);
  if (dur() < 68) {
    for (const c of built.commits) if (c.drop || c.bars >= 8) { c.bars += 4; if (dur() >= 74) break; }
  }
  while (dur() > 220) {
    const big = built.commits.find((c) => c.bars > 4 && !c.drop);
    if (!big) break;
    big.bars -= 4;
  }
  // Compute running bar offsets for every commit (matching ghost/song.js told() format!)
  let bar = 0;
  const commits = built.commits.map((c) => {
    const out = { ...c, bar };
    bar += c.bars;
    return out;
  });
  return {
    ...built,
    commits,
    songInfo: { ...songInfo, each: built.each },
  };
}
