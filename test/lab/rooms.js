// node --expose-gc test/lab/rooms.js: what each room and echo that a song names costs: milliseconds for a second of music, and memory; at rest too. And
// a whole song with as many as there may be, each fed by somebody.
import { Dub } from "../../engine/desk.js";
import { Renderer } from "../../engine/render.js";
import { echo, room } from "../../music/desk.js";
import { notes } from "../../music/phrase.js";
import { perform, song } from "../../music/song.js";
import { Noise, Room } from "../../players/dsp.js";
import { epiano } from "../../players/index.js";

const RATE = 48000, SECONDS = 20, noise = new Noise(3), kept = () => { globalThis.gc?.(); return process.memoryUsage().arrayBuffers / 2 ** 20; };
const input = Float32Array.from({ length: 128 }, () => 0.1 * noise.next()), L = new Float32Array(128), R = new Float32Array(128);
function cost(name, make, run) {
  const began = kept(), unit = make(), memory = kept() - began;
  let best = Infinity;
  for (let k = 0; k < 4; k++) { const t = performance.now(); for (let at = 0; at < SECONDS * RATE; at += 128) { L.fill(0); R.fill(0); run(unit, at); } best = Math.min(best, (performance.now() - t) / SECONDS); }
  console.log(`${name.padEnd(28)} ${best.toFixed(2)} ms a second, ${memory.toFixed(2)} MB`);
}
for (const size of [0.2, 1.1, 2.5]) cost(`a room of size ${size}`, () => new Room(RATE, 4, 0.4, size), (it) => it.run(input, input, L, R, 0, 128));
for (const beats of [3 / 4, 8]) cost(`an echo of ${beats} beats`, () => new Dub({ rate: RATE, bpm: 120 }, { beats, dark: 0.6 }), (it, at) => it.run(input, input, L, R, 128, at, 0.6, 0));
const slow = [{ beat: 0, beats: 400, f: 0, from: 1, to: 0.5 }];
cost("an echo while it slows down", () => new Dub({ rate: RATE, bpm: 120, clock: slow }, { beats: 3 / 4, dark: 0.6 }), (it, at) => it.run(input, input, L, R, 128, at, 0.6, 0));

const names = "abcdefgh".split(""), players = (x) => ({ x: epiano(Object.fromEntries(names.map((name) => [name, x]))) }), form = function* () { yield { bars: 16, x: notes`1+3+5:2 4+6+8:2` }; };
const desks = { "today's desk": null, "eight that rest": Object.fromEntries(names.map((name, i) => [name, i % 2 ? echo({ beats: 3 / 4 }) : room({ seconds: 4, size: 2.5 })])) };
desks["eight that sound"] = desks["eight that rest"];
for (const [name, desk] of Object.entries(desks)) {
  const made = song({ players: players(name.endsWith("rest") ? -60 : -20), desk }, form), began = kept(), it = new Renderer(perform(made), made), l = new Float32Array(SECONDS * RATE), r = new Float32Array(l.length);
  it.fill(l.subarray(0, 5 * RATE), r.subarray(0, 5 * RATE));
  const t = performance.now(); it.fill(l, r);
  console.log(`${name.padEnd(28)} ${((performance.now() - t) / SECONDS).toFixed(1)} ms a second for the whole song, ${(kept() - began - (8 * l.length) / 2 ** 20).toFixed(1)} MB`);
}
