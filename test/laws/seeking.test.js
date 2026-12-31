// Many who play or sing together, gone to: what each does to a note is his and the note's, wherever one has come from.
import { test } from "node:test";
import assert from "node:assert/strict";
import { notes, song } from "../../music/index.js";
import { perform } from "../../music/song.js";
import { Renderer } from "../../engine/render.js";
import { Noise, Wander, sown } from "../../players/dsp.js";
import { choir, flute, horn, monks, strings } from "../../players/index.js";

const RATE = 48000, DRY = { room: -60, echo: -60, duck: 0 };
const MANY = {
  "three contrabasses": strings("contrabass", { players: 3, ...DRY }), "five violins": strings("violin", { players: 5, ...DRY }), "eight cellos": strings("cello", DRY),
  "a choir": choir({ parts: ["alto", "tenor"], ...DRY }), monks: monks(DRY), "four horns": horn({ ensemble: true, ...DRY }), "four flutes": flute({ ensemble: true, ...DRY }),
};
/** A line played in beats of a second, and how loud it is (dB) for two seconds from each of some places: played to, and gone to; how far these are apart. */
function apart(player, line, bars, places) {
  const made = song({ bpm: 60, key: "e minor", seed: 1, players: { x: player } }, function* () { yield { bars, heat: 0.7, x: line }; }), score = perform(made), long = 2 * RATE;
  const heard = (start, n) => { const d = new Renderer(score, made, start), sides = [new Float32Array(n), new Float32Array(n)]; d.master = { run() {} }; d.fill(...sides); return sides; };
  const loud = (sides, from) => { let e = 0; for (const x of sides) for (let i = from; i < from + long; i++) e += x[i] ** 2; return 10 * Math.log10(e / long + 1e-12); };
  const all = heard(0, Math.ceil(Math.max(...places) * RATE) + long);
  return places.map((s) => { const f = Math.round(s * RATE); return loud(heard(f, long), 0) - loud(all, f); });
}
const worst = (all) => Math.max(...all.map(Math.abs)), told = (all) => all.map((x) => x.toFixed(2)).join(", ");

test("a note that begins while nobody listens yet, on the way to where one goes, is the same note", () => {
  const wrong = [];
  // (Each is gone to a second after it began, from three seconds before: out of the note before it, over a rest.)
  for (const [name, player] of Object.entries(MANY)) for (const [what, line] of [["alone", notes`1:7/2 -:3/2 4:7/2 -:3/2 5:7/2 -:3/2 3:7/2 -:3/2`], ["in chords", notes`1+5:7/2 -:3/2 1+3+5:7/2 -:3/2`]]) {
    const off = apart(player, line, 9, [6, 11, 16, 21, 26, 31]);
    if (!(worst(off) < 0.5)) wrong.push(`${name}, ${what}: ${told(off)} dB`);
  }
  // (Nor does it hang on whether the last of a voice is just gone: so over a shorter rest too.)
  for (const name of ["a choir", "monks"]) {
    const off = apart(MANY[name], notes`1:7/2 -:3/4 4:7/2 -:3/4 5:7/2 -:3/4 3:7/2 -:3/4`, 9, [5.25, 9.5, 13.75, 18, 22.25, 26.5]);
    if (!(worst(off) < 0.5)) wrong.push(`${name}, over a short rest: ${told(off)} dB`);
  }
  assert.deepEqual(wrong, []);
});

test("into a chord held for long one comes as loud as it is, but for how its players beat against each other", () => {
  const wrong = [];
  // Struck again three seconds before one hears it, its strings swing against each other from another place than when they have swung since
  // it began: that cannot be mended without playing all of it. So the middle of eight places has to be right, as in a song (music.test.js), and none far off.
  for (const [name, player] of Object.entries(MANY)) {
    const off = apart(player, notes`1+3+5+8:16`, 4, [4, 5, 6, 7, 8, 9, 10, 11]), sorted = off.map(Math.abs).sort((a, b) => a - b);
    if (!((sorted[3] + sorted[4]) / 2 < 1.5 && sorted[7] < 4)) wrong.push(`${name}: ${told(off)} dB`);
  }
  assert.deepEqual(wrong, []);
});

test("what wanders by the song's clock is at a frame where it is, and as far off as it is said to be", () => {
  const through = new Wander(RATE, 7, 0.74, 0.0122), at = Array.from({ length: 60000 }, (_, i) => through.at(i * 128));
  for (const i of [9000, 20011, 59999]) { const gone = new Wander(RATE, 7, 0.74, 0.0122); assert.ok(Math.abs(gone.at(i * 128) - at[i]) < 1e-4, `${i}`); }
  const mean = at.reduce((a, b) => a + b, 0) / at.length, far = Math.sqrt(at.reduce((a, b) => a + (b - mean) ** 2, 0) / at.length);
  assert.ok(Math.abs(mean) < 0.003 && far > 0.0095 && far < 0.0145, `${mean} and ${far}`);
  assert.ok(Math.max(...at.slice(1).map((x, i) => Math.abs(x - at[i]))) < 0.003, "and it never jumps");
});

test("what is drawn for a note is the note's and his: another for each, and the same for a note entered in its middle", () => {
  const e = { f: 96000, n: 48000, midi: 52 }, draw = (e, seat) => { const n = new Noise(); n.s = sown(e, seat); return n.next(); };
  assert.equal(draw({ ...e, f: 120000, n: 24000, whole: e }, 3), draw(e, 3));
  const all = Array.from({ length: 4000 }, (_, i) => draw({ f: 6000 * (i >> 3), midi: 40 + (i % 5) }, i & 7)), mean = all.reduce((a, b) => a + b, 0) / all.length;
  assert.ok(new Set(all).size > 3990 && Math.abs(mean) < 0.05 && Math.abs(all.reduce((a, b) => a + b * b, 0) / all.length - 1 / 3) < 0.03);
});
