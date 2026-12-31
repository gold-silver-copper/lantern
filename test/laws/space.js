// A knock at a player's sends, with the faders where that scene has them. Energy returned against dry, in dB.
import { Desk, gain } from "../../engine/desk.js";

export function returns(score, players, who, section, seconds = 1, fraction = 0.5) {
  const start = section.f + Math.floor(section.n * fraction), desk = new Desk(score, {}, start, 128);
  const [l, r, sl, sr] = Array.from({ length: 4 }, () => new Float32Array(128));
  for (const { to, much, lane } of desk.sends(who, players[who])) to.l[0] = to.r[0] = 0.1 * (lane ? gain(lane.at(start)) : much);
  let sum = 0;
  for (let i = 0; i < seconds * score.rate; i += 128) {
    l.fill(0); r.fill(0);
    desk.run(l, r, sl, sr, start + i);
    for (let k = 0; k < 128; k++) sum += l[k] ** 2 + r[k] ** 2;
    desk.clear();
  }
  return 10 * Math.log10(sum / 0.02 + 1e-16);
}
