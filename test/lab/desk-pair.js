// node test/lab/desk-pair.js [SECONDS]: a pair for ears, out/desk/A.wav and B.wav, equally loud: a dubstep song with people singing in it, from a climb on.
// In both somebody says "rewind" half way up. A has the desk every song had. B has one of its own: the snare stands in a closet, those who sing in a
// cathedral, and the word goes into an echo that says it again louder and louder and is cut dead as the floor comes down.
import { mkdirSync, writeFileSync } from "node:fs";
import { Renderer } from "../../engine/render.js";
import { wav } from "../../engine/wav.js";
import { echo, room } from "../../music/desk.js";
import { join, notes, rest } from "../../music/phrase.js";
import { perform, song, write } from "../../music/song.js";
import { written } from "../../music/written.js";
import dubstep from "../../songs/dubstep.js";
import { Biquad, asked, db } from "../../players/dsp.js";

const RATE = 48000, seconds = Number(process.argv[2] ?? 40), HANDS = ["snare", "clap", "ghost", "rim"];
let n = 0, made, form, climb;
do {
  made = write(dubstep, `dubstep/${++n}`); form = [...made.form()]; climb = form.findIndex((s, i) => s.name === "climb" && form[i + 1]?.heat === 1);
} while (n < 100 && !(climb >= 0 && asked.get(made.players.bed.make)?.given.at(-1)?.choir));
if (climb < 0) throw new Error("nobody sings in a hundred songs");

const { title, kind, bpm, key, swing, meter, seed, players, master } = made, about = { title, kind, bpm, key, swing, meter, seed }, up = 4 * form[climb].bars;
/** The song from there on, with the word in it. */
const said = form.slice(climb).map((s, i) => (i ? s : { ...s, word: join(rest(up - 9), notes`1:1@rewind`, rest(8)) }));
const old = song({ ...about, players, master }, function* () { yield* said; });

const { loud = 0, top = -1, ...air } = master, own = song({
  ...about, master: { loud, top },
  desk: {
    room: room({ seconds: air.room, dark: air.dark, size: air.size }), echo: echo({ beats: air.echo, again: air.again ?? 0.42, into: "room" }),
    closet: room({ seconds: 0.28, size: 0.22, dark: 0.15 }), cathedral: room({ seconds: 8, size: 2.4, dark: 0.45 }), dub: echo({ beats: 3 / 4, again: 0.6, dark: 0.5, into: { cathedral: -12 } }),
  },
  players: { ...players, hands: { ...players.drums, room: -60, closet: -5 }, bed: { ...players.bed, room: -60, cathedral: -5 }, word: { ...players.word, room: -60, dub: -3 } },
}, function* () {
  for (const [i, s] of said.entries()) {
    const hands = s.drums?.only(...HANDS), move = i === 0 ? { dub: { again: [0.6, 0.8, 1.15, 1.35] } } : i === 1 ? { dub: { level: -60 } } : null;
    yield { ...s, ...(hands?.events.length && { drums: s.drums.without(...HANDS), hands }), ...(move && { move }) };
  }
});

function heard(it) {
  const score = perform(it), L = new Float32Array(seconds * RATE), R = new Float32Array(L.length);
  new Renderer(score, it).fill(L, R);
  return [L, R];
}
/** How loud that is to an ear, in dB: as EBU R 128 weighs it, but for its gate. */
function loudness(sides) {
  let sum = 0;
  for (const x of sides) { const [shelf, low] = [new Biquad(RATE, "shelf", 1682, 0.707, 4), new Biquad(RATE, "high", 38, 0.5)]; for (const v of x) sum += low.run(shelf.run(v)) ** 2; }
  return 10 * Math.log10(sum / sides[0].length + 1e-12);
}
const both = [old, own].map(heard), loudest = both.map(loudness), goal = Math.min(...loudest);
mkdirSync("out/desk", { recursive: true });
both.forEach((sides, i) => {
  const by = db(goal - loudest[i]), file = `out/desk/${"AB"[i]}.wav`;
  writeFileSync(file, new Uint8Array(wav([sides.map((x) => x.map((v) => v * by))], RATE)));
  console.log(`${file}: ${loudest[i].toFixed(1)} dB, set to ${goal.toFixed(1)}`);
});
writeFileSync("out/desk/B.js", written(own));
const falls = perform(own).sections[1].f / RATE;
console.log(`dubstep/${n}, "${title}": the word at ${(((up - 9) * 60) / bpm).toFixed(1)} s, the floor comes down at ${falls.toFixed(1)} s. B is written out in out/desk/B.js`);
