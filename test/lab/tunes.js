// node test/lab/tunes.js GENRE FROM TO LANE...: of songs so many apart, how many in a hundred open with the very same tune: its rhythm, and its steps. The first of the
// lanes a song has that sings is its tune.
import { perform, write } from "../../music/song.js";

const [genre, from, to, ...lanes] = process.argv.slice(2), { default: song } = await import(`../../songs/${genre}.js`), all = [], missing = [];
for (let n = Number(from); n <= to; n++) {
  const { events, players, perBeat } = perform(write(song, `${genre}/${n}`), 48000, { flat: true, still: true });
  const sung = events.filter((e) => lanes.includes(players[e.p]) && e.midi !== undefined), who = sung[0]?.p, line = sung.filter((e) => e.p === who).slice(0, 10);
  if (line.length < 6) { missing.push(n); continue; }
  const beat = (f) => Math.round((8 * f) / perBeat) / 8;
  all.push({ n, rhythm: line.slice(1).map((e, i) => beat(e.f - line[i].f)).join(" "), steps: line.slice(1).map((e, i) => Math.round(e.midi - line[i].midi)).join(" ") });
}
for (const far of [1, 2, 3, 4, 6, 12, 24]) {
  const pairs = all.flatMap((a) => all.filter((b) => b.n === a.n + far).map((b) => [a, b])), same = (k) => Math.round((100 * pairs.filter(([a, b]) => a[k] === b[k]).length) / Math.max(1, pairs.length));
  console.log(`${genre}, ${far} apart: the same rhythm in ${same("rhythm")}, the same steps in ${same("steps")} of a hundred (${pairs.length} pairs)`);
}
if (missing.length) console.log(`${genre}: no tune found in ${missing.join(" ")}; who plays in the first: ${perform(write(song, `${genre}/${missing[0]}`), 48000, { flat: true, still: true }).players.join(" ")}`);
