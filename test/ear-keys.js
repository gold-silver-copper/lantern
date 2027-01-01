// No sound. Compare the two votes on identical, deliberately imperfect readings of the old scores.
// A second worktree at 9374fa7 exports its keyOf and modeOf for this comparison.
import { SONGS } from "../../scores/songs/index.js";
import { perform, readKey, write } from "../../scores/music/song.js";
import { keyOf as old } from "../../old-guest/ear/listen.js";
import { modeOf } from "../../old-guest/ear/places.js";
import { keyOf as general } from "../../general/ear/listen.js";
import { keyOf, SCALES } from "../ear/listen.js";
import { random } from "../music/random.js";

const held = new Set(["black-metal/9", "thall/5", "dungeon-synth/5", "trap/6"]);
const marks = () => new Array(19).fill(0), all = marks();
const show = ([n, ...scores]) => `${n} songs, tonic/mode/both/7/6/less, old then general then cadence: ${scores.map((s) => (100 * s / n).toFixed(1)).join(" ")}`;
for (const { file } of SONGS) {
  const { default: make } = await import(`../../scores/songs/${file}.js`), group = marks();
  for (let k = 1; k <= 20; k++) {
    const name = `${file}/${k}`;
    if (held.has(name)) continue;
    const made = write(make, name), { events, bpm, frames } = perform(made), { tonic, scale } = readKey(made.key), mode = made.key.split(" ")[1];
    const rand = random(`drop ${name}`), beat = 48000 * 60 / bpm, rows = () => Array.from({ length: Math.ceil(frames / beat) }, () => new Float32Array(12));
    const bass = rows(), chords = rows(), top = [];
    for (const e of events) {
      if (!Number.isFinite(e.midi) || rand() < 0.12) continue;
      const midi = Math.round(e.midi) + (rand() < 0.07 ? rand.pick(-1, 1) : 0), pc = (midi + 120) % 12;
      for (let i = Math.max(0, Math.floor(e.f / beat)); i < Math.min(chords.length, (e.f + e.n) / beat); i++) {
        const weight = e.vel * Math.min(1, e.n / beat);
        if (midi < 57) bass[i][pc] += weight;
        if (midi >= 48) chords[i][pc] += weight;
        if (midi >= 55 && (!top[i] || midi > top[i][2])) top[i] = [i, weight, midi];
      }
    }
    const line = top.filter(Boolean), before = modeOf(old(chords, bass), line), after = keyOf(chords, bass, line);
    const right = (got) => {
      const matches = SCALES[got.mode].filter((n) => scale.includes((n + got.tonic - tonic + 12) % 12)).length;
      return [got.tonic === tonic, got.mode === mode, got.tonic === tonic && got.mode === mode, matches === 7, matches === 6, matches < 6];
    };
    [1, ...right(before), ...right(general(chords, bass, line)), ...right(after)].forEach((v, i) => { group[i] += Number(v); all[i] += Number(v); });
  }
  console.log(file, show(group));
}
console.log("all", show(all));
