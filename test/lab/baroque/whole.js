// node test/lab/baroque/whole.js TREE...: of a hundred baroque songs of each checkout, by kind: in how much of a song
// all are there, in how much its lowest player, and by which bar all are there. And bpm, players and bars of the first six.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const WHO = { fugue: ["bass"], invention: ["right", "left"], passacaglia: ["top", "middle", "inner", "pedal"], concerto: ["violins", "seconds", "violas", "low", "basses", "keys"], air: ["solo", "upper", "inner", "low"] };
const LOW = { fugue: "bass", invention: "left", passacaglia: "pedal", concerto: "low", air: "low" }, mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
for (const tree of process.argv.slice(2)) {
  const from = (path) => import(pathToFileURL(resolve(tree, path))), [{ write }, { default: baroque }] = await Promise.all([from("music/song.js"), from("songs/baroque.js")]), seen = {}, { perform } = await from("music/song.js"), { parallels } = await from("music/counterpoint.js"), where = {};
  let [together, songs] = [0, 0];
  for (let n = 1; n <= 100; n++) {
    const made = write(baroque, `baroque/${n}`), sections = [...made.form()], { meter, kind } = made, all = kind === "fugue" ? Object.keys(made.players) : WHO[kind];
    const bars = sections.flatMap((s) => Array.from({ length: s.bars }, (_, b) => (who) => s[who]?.loop(meter * s.bars).events.some((e) => e.at < meter * (b + 1) && Number(e.at) + Number(e.dur) > meter * b)));
    const whole = bars.map((plays) => all.every((who) => plays(who) || (who === "solo" && plays("second"))));
    (seen[kind] ??= []).push([mean(whole.map(Number)), mean(bars.map((plays) => (plays(LOW[kind]) ? 1 : 0))), whole.indexOf(true) + 1]);
    // Parallels as the law counts them, and in which scene.
    if (kind !== "concerto") {
      const s = perform(made), beat = (f) => { let b = 0; while (b + 1 < s.at.length - 1 && s.at[b + 1] <= f + 400) b++; return Math.round(12 * s.meter * (b + (f - s.at[b]) / (s.at[b + 1] - s.at[b]))) / 12; };
      const lines = s.players.map((_, p) => s.events.filter((e) => e.p === p).map((e) => ({ at: beat(e.f), long: beat(e.f + e.n) - beat(e.f), midi: e.midi })));
      songs++;
      lines.forEach((a, i) => lines.slice(i + 1).forEach((b, j) => { for (const t of parallels(a, b)) { together++; const what = `${kind}, ${s.sections.findLast((x) => x.bar * s.meter <= t + 1e-6).name.replace(/ in [a-g][b#]? m.*/, " in KEY").replace(/to [a-g][b#]? m.*/, "to KEY")}, ${s.players[i]} and ${s.players[i + 1 + j]}`; where[what] = (where[what] ?? 0) + 1; } }));
    }
    if (n <= 6) console.log(`${tree} ${n}: ${made.title}, ${made.bpm} bpm\n   ${sections.map((s) => `${s.name} ${s.bars}${s.key && s.key !== made.key ? ` in ${s.key}` : ""} (${Object.keys(made.players).filter((who) => s[who]?.events.length).join(" ")})`).join("; ")}`);
  }
  console.log(`${tree}: ${together} parallels in ${songs} songs: ${Object.entries(where).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([what, n]) => `${what} ${n}`).join("; ")}`);
  for (const [kind, own] of Object.entries(seen)) console.log(`${tree} ${kind}, ${own.length}: all there ${mean(own.map((x) => x[0])).toFixed(2)} (least ${Math.min(...own.map((x) => x[0])).toFixed(2)}), the lowest ${mean(own.map((x) => x[1])).toFixed(2)} (least ${Math.min(...own.map((x) => x[1])).toFixed(2)}), first by bar ${Math.max(...own.map((x) => x[2]))}`);
}
