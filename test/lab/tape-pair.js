// node test/lab/tape-pair.js [NUMBER] [SECONDS]: a pair for ears, out/tape/A.wav and B.wav, equally loud. A is a witch house
// song as it is, from where its tune is first copied: whoever has the tune plays the notes that are left of it. In B
// his first four bars are taped once, and every copy is cut from that one tape: each is lower and more worn than the last.
import { mkdirSync, writeFileSync } from "node:fs";
import { Renderer } from "../../engine/render.js";
import { wav } from "../../engine/wav.js";
import { join, tape } from "../../music/phrase.js";
import { perform, write } from "../../music/song.js";
import witchHouse from "../../songs/witch-house.js";
import { Biquad, db } from "../../players/dsp.js";
import { deck } from "../../players/index.js";

const RATE = 48000, [number = 3, seconds = 40] = process.argv.slice(2).map(Number), a = write(witchHouse, `witch-house/${number}`);
const form = [...a.form()], first = form.findIndex((s) => s.hook && s.bars === 4), begin = form.findIndex((s, i) => i > first && s.hook && s.bars === 8);
/** The tune on tape, two beats at a time so that it keeps to the song; the `k`th copy a quarter of a semitone lower each time and through fewer numbers. */
const print = tape(form[first].hook.loop(16), a.players.hook, { over: form[first].over?.loop(16), worn: 0.8, room: 0.4 });
const copy = (k) => join(print.slices(8).map((piece) => piece.pitch(-k / 4).crush(2 + 2 * k)));
let copies = 0;
const cutUp = form.map((s, i) => (i < begin || !s.hook ? s : { ...s, hook: null, reel: join(Array.from({ length: Math.ceil(s.bars / 4) }, () => copy(++copies))).take(4 * s.bars) }));
const { hook } = a.players, other = (level) => ({ ...a, players: { ...a.players, reel: deck({ level, room: hook.room, echo: hook.echo, duck: hook.duck }) }, *form() { yield* cutUp; } });

/** So many seconds from there; of one player alone if he is named. */
function heard(made, who) {
  const score = perform(made), [L, R] = [0, 1].map(() => new Float32Array(seconds * RATE));
  if (who) score.events = score.events.filter((e) => score.players[e.p] === who);
  new Renderer(score, made, score.sections[begin].f).fill(L, R);
  return [L, R];
}
/** How loud that is to an ear, in dB: as EBU R 128 weighs it, but for its gate. */
function loudness(sides) {
  let sum = 0;
  for (const x of sides) { const [top, low] = [new Biquad(RATE, "shelf", 1682, 0.707, 4), new Biquad(RATE, "high", 38, 0.5)]; for (const v of x) sum += low.run(top.run(v)) ** 2; }
  return 10 * Math.log10(sum / sides[0].length + 1e-12);
}
// (The tape is as loud in the band as he was who is on it.)
const level = hook.level + loudness(heard(a, "hook")) - loudness(heard(other(hook.level), "reel"));
const both = [a, other(level)].map((made) => heard(made)), loud = both.map(loudness), goal = Math.min(...loud);
mkdirSync("out/tape", { recursive: true });
both.forEach((sides, i) => {
  const by = db(goal - loud[i]), file = `out/tape/${"AB"[i]}.wav`;
  writeFileSync(file, new Uint8Array(wav([sides.map((x) => x.map((v) => v * by))], RATE)));
  console.log(`${file}: ${loud[i].toFixed(1)} dB, set to ${goal.toFixed(1)}`);
});
console.log(`${a.title}, from "${form[begin].name}", bar ${form.slice(0, begin).reduce((n, s) => n + s.bars, 0) + 1}; the deck at ${level.toFixed(1)}`);
