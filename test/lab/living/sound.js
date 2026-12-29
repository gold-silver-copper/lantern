// node test/lab/living/sound.js FROM TO [STEP]: living, every song played through, and who in it first writes what is no number, after which notes.
import { perform, write } from "../../../music/song.js";
import { Renderer } from "../../../engine/render.js";
import { asked } from "../../../players/dsp.js";
import living from "../../../songs/living.js";

const [from, to, step = 1] = process.argv.slice(2).map(Number), L = new Float32Array(48000), R = new Float32Array(48000);
/** A player who is listened to: `heard` is told the first time he goes wrong, with the last notes he was given. */
const watched = (who, player, heard) => ({ ...player, make: (desk) => {
  const inst = player.make(desk), notes = [];
  let [blocks, wrong] = [0, false];
  return { ...inst,
    note(e) { notes.push(e); if (notes.length > 8) notes.shift(); inst.note(e); },
    run(l, r, a, b) {
      inst.run(l, r, a, b); blocks++;
      let all = 0;
      for (let i = a; i < b; i++) all += Math.abs(l[i]) + Math.abs(r[i]);
      if (!(all < 1e6) && !wrong) { wrong = true; heard(`${who}, ${JSON.stringify(asked.get(player.make)?.name)} ${JSON.stringify(asked.get(player.make)?.given)}: ${all} in his block ${blocks}, after\n${notes.map((e) => `   ${JSON.stringify({ ...e, src: undefined, tape: undefined })}`).join("\n")}`); }
    },
  };
} });
let bad = 0;
for (let n = from; n <= to; n += step) {
  const made = write(living, `living/${n}`), score = perform(made), said = [];
  for (const e of score.events) for (const [k, x] of Object.entries(e)) if (typeof x === "number" && !Number.isFinite(x)) said.push(`${score.players[e.p]} is given ${k} ${x}`);
  for (const e of score.events) for (const [k, { points, from: a, to: b }] of Object.entries(e.how ?? {})) if (![...points, a, b].every(Number.isFinite)) said.push(`${score.players[e.p]} is given ${k} ${points} from ${a} to ${b}`);
  const players = Object.fromEntries(Object.entries(made.players).map(([who, x]) => [who, watched(who, x, (what) => said.push(what))]));
  try { const all = new Renderer(score, { ...made, players }); while (!all.over) all.fill(L, R); } catch (e) { said.push(e.message); }
  if (said.length) { bad++; console.log(`living ${n}, ${made.kind}, ${made.bpm} bpm: ${[...new Set(said)].slice(0, 6).join("\n")}`); }
}
console.log(`${from} to ${to} by ${step}: ${bad} go wrong`);
