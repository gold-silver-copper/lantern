// node test/lab/words/say.js DIR [other]: every word by whom it is for, where he shall say it: ten times each, no two
// alike, as WAV files in DIR with a list of them; and the same without their consonants.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { wav } from "../../../engine/wav.js";
import { other } from "./other.js";

const RATE = 48000, [dir, which] = process.argv.slice(2);
if (which) writeFileSync("players/sung-other.js", other());
const { choir, scream, shout, singer, talkbox, witch } = await import(pathToFileURL(resolve(`players/sung${which ? "-other" : ""}.js`)));

/** Words without their consonants. */
const BARE = { stay: "ay", sleep: "ee", no: "oh", down: "ow", three: "ee", two: "oo", who: "oo", me: "ee", remember: "eheh", yes: "eh", amen: "aheh", come: "uh", one: "uh", go: "oh", bass: "ay", on: "oh", what: "uh", fire: "ai", drop: "ah", low: "oh" };
/** Who says what in which place: `[word, place, player, pitch, seconds, more]`; several pitches are a chord. */
const PLACES = [
  ["stay", "witch house, all of them", (words) => choir({ octave: 4, words }), [62], 3], ["stay", "witch house, a chord", (words) => choir({ octave: 4, words }), [57, 60, 64], 3],
  ["sleep", "dungeon synth, alto", (words) => singer("alto", { words, vowel: "u" }), [60], 2.5], ["sleep", "dungeon synth, tenor", (words) => singer("tenor", { words }), [53], 2.5], ["sleep", "dungeon synth, bass", (words) => singer("bass", { words }), [46], 2.5],
  ["no", "black metal, whispered", (words) => scream("shriek", { words }), [62], 1.5, { tone: "whisper" }], ["down", "thall, growled", (words) => scream("growl", { words }), [44], 1.2],
  ["three", "dubstep, shouted", (words) => shout(words), [52], 0.6], ["two", "dubstep, shouted", (words) => shout(words), [52], 0.6], ["one", "dubstep, shouted", (words) => shout(words), [52], 0.6],
  ["who", "trap, talkbox", (words) => talkbox({ words }), [60], 1], ["me", "trap, shouted", (words) => shout(words), [52], 0.8],
  ["remember", "breakcore, alto", (words) => singer("alto", { words }), [60], 1.4], ["yes", "living, the jury", (words) => choir({ singers: 1, words }), [57, 60, 64], 1.8], ["no", "living, one of them", (words) => choir({ singers: 1, words }), [57], 1.8],
  ["amen", "baroque, soprano", (words) => singer("soprano", { words }), [69], 4], ["amen", "baroque, tenor", (words) => singer("tenor", { words }), [57], 4], ["amen", "baroque, bass", (words) => singer("bass", { words }), [45], 4],
  ...["come", "sleep", "no", "down", "one"].map((word) => [word, "witch house, the witch", (words) => witch({ words }), [62], 1.3]),
  ...["go", "bass", "come", "on", "what", "fire", "drop", "low"].map((word) => [word, "dubstep, shouted", (words) => shout(words), [52], 0.6]),
];
mkdirSync(dir, { recursive: true });
const list = [];
let state = 1;
const chance = () => (state = (state * 48271) % 2147483647) / 2147483647;
for (const [word, place, make, midis, seconds, more] of PLACES) for (const bare of [false, true]) for (let k = 0; k < 10; k++) {
  const inst = make([bare ? BARE[word] : word]).make({ rate: RATE, bpm: 120 });
  // (He has sung before, once or more, and it is not heard: so no two are alike.)
  const up = Math.round(chance() * 5) - 2, long = seconds * (0.85 + 0.3 * chance()), vel = 0.65 + 0.3 * chance(), told = 4 * RATE * (1 + (k % 3));
  const before = Array.from({ length: 1 + (k % 3) }, (_, i) => ({ f: i * 4 * RATE, n: 0.4 * RATE, midi: midis[0] - 3 + i, vel: 0.6, heat: 0.8 }));
  const events = [...before, ...midis.map((midi) => ({ f: told, n: Math.round(long * RATE), midi: midi + up, vel, heat: 0.8, ...more }))];
  inst.ready(events, 0);
  const n = told + Math.ceil((long + 0.7) * RATE), L = new Float32Array(n), R = new Float32Array(n);
  let next = 0;
  for (let at = 0; at < n;) {
    while (events[next]?.f <= at) inst.note(events[next++]);
    const to = Math.min(n, (Math.floor(at / 128) + 1) * 128, events[next]?.f ?? n);
    inst.run(L, R, at, to);
    at = to;
  }
  const [l, r] = [L, R].map((x) => x.slice(told - RATE / 2)), top = Math.max(...[l, r].map((x) => x.reduce((a, v) => Math.max(a, Math.abs(v)), 0)));
  const file = `${dir}/${list.length}.wav`;
  writeFileSync(file, new Uint8Array(wav([[l, r].map((x) => x.map((v) => (0.6 * v) / top))], RATE)));
  list.push({ file, word, place, bare });
}
writeFileSync(`${dir}/list.json`, JSON.stringify(list));
console.log(`${list.length} sounds in ${dir}`);
