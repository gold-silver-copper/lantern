// node test/forks.js: how far away the first forks of all songs are, how high anybody sings in them and how low a bass goes; and beside it what the table gave that
// was here before (3 semitones on, round past b).
import { HIGHEST, LOWEST, away, reach } from "../ghost/song.js";
import { readKey } from "../music/song.js";
import { WRITTEN, genre } from "./songs.js";

const note = (m) => (Number.isFinite(m) ? String(Math.round(m)) : "-");
let [before, now, same, all] = [0, 0, 0, 0];
for (const file of WRITTEN) { const song = await genre(file); if (song.endless) continue; for (let n = 1; n <= song.many; n++) {
  const { title, commits } = song.story(`${file}/${n}`), { high, low } = reach(commits, song.house), by = away(commits, song.house, 1);
  // (Each key of a song went round by itself.)
  const went = commits.filter((c) => !c.unfinished).map((c) => { const t = readKey(/^const key = "(\S+)/m.exec(c.text)[1]).tonic, r = (t + 3) % 12 - t, x = reach([c], song.house); return { high: x.high + r, low: x.low + r }; });
  const then = { high: Math.max(...went.map((x) => x.high)), low: Math.min(...went.map((x) => x.low)) }, out = (x) => x.high > HIGHEST || x.low < Math.min(LOWEST, low), is = { high: high + by, low: low + by };
  all++; before += out(then); now += out(is); same += by === 0;
  console.log(`${file.padEnd(12)} ${String(n).padStart(2)} "${title}": sings to ${note(high)}, bass from ${note(low)}; before ${note(then.high)} and ${note(then.low)}${out(then) ? " OUT" : ""}; now ${by > 0 ? "+" : ""}${by}: ${note(is.high)} and ${note(is.low)}${out(is) ? " OUT" : ""}`);
} }
console.log(`${before} of ${all} first forks were out of range, ${now} are; ${same} keep their key`);
