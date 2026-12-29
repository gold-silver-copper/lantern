// node test/lab/old/side.js ROOT GENRE [N]: songs side by side: the order of
// their scenes, how dense each is, and how alike any two are.
import { resolve } from "node:path";

const [root, genre, N = "20"] = process.argv.slice(2);
const { perform, write } = await import(resolve(root, "music/song.js"));
const { default: exported } = await import(resolve(root, `songs/${genre}.js`));
const mean = (all) => all.reduce((a, b) => a + b, 0) / (all.length || 1);
const shared = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / (a.size + b.size - n || 1); };
/** How much of two orders is the same, in the same order. */
const inOrder = (a, b) => { const t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0)); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]); return (2 * t[a.length][b.length]) / (a.length + b.length); };
const follows = (a, b) => { const [m, n] = [mean(a), mean(b)]; let [x, y, z] = [0, 0, 0]; a.forEach((v, i) => { x += (v - m) * (b[i] - n); y += (v - m) ** 2; z += (b[i] - n) ** 2; }); return x / Math.sqrt(y * z || 1); };

const songs = Array.from({ length: Number(N) }, (_, i) => {
  const made = write(exported, `${genre}/${i + 1}`), s = perform(made), bars = Array.from({ length: s.bars }, () => []);
  let b = 0;
  for (const e of s.events) { while (b + 1 < s.bars && s.at[b + 1] <= e.f + 1500) b++; bars[b].push(`${e.p}:${Math.round((24 * s.meter * (e.f - s.at[b])) / (s.at[b + 1] - s.at[b]))}:${e.midi ?? e.hit ?? e.from}`); }
  const said = bars.map((x) => x.sort().join(" ")), scenes = s.sections.map((x) => { const own = s.events.filter((e) => e.f >= x.f - 900 && e.f < x.f + x.n - 900), midi = own.filter((e) => e.midi !== undefined).map((e) => e.midi); return { ...x, who: new Set(own.map((e) => e.p)).size, dense: own.length / (x.n / 48000), low: Math.min(...midi), high: Math.max(...midi) }; });
  // Four steps of a line with their beats: what two songs have in common of their tunes.
  const steps = new Set();
  s.players.forEach((_, p) => { const l = s.events.filter((e) => e.p === p && e.midi !== undefined); if (l.filter((e, k) => k && e.f - l[k - 1].f < 1200).length > l.length / 5) return; for (let k = 0; k + 4 < l.length; k++) steps.add([0, 1, 2, 3].map((j) => `${l[k + j + 1].midi - l[k + j].midi}/${Math.round((4 * (l[k + j + 1].f - l[k + j].f)) / s.perBeat)}`).join()); });
  const shape = Array.from({ length: 16 }, (_, k) => { const at = scenes.findLast((x) => x.bar <= ((k + 0.5) / 16) * s.bars); return [at.heat, at.who / 10, Math.log2(1 + at.dense) / 6]; }).flat();
  console.log(`\n${i + 1} ${s.title} (${s.kind}), ${s.bpm} bpm, ${s.meter} in a bar, ${s.bars} bars, ${(s.sounding / 48000).toFixed(0)} s`);
  console.log(`  ${scenes.map((x) => `${x.name} [${x.bars} heat ${x.heat.toFixed(2)}, ${x.who} play, ${x.dense.toFixed(0)}/s, ${x.low}-${x.high}]`).join(" > ")}`);
  return { s, order: scenes.map((x) => x.name), again: 1 - new Set(said).size / s.bars, steps, shape };
});
const [order, shape, tunes] = [[], [], []];
songs.forEach((a, i) => songs.slice(i + 1).forEach((b) => { tunes.push(shared(a.steps, b.steps)); if (a.s.kind === b.s.kind) { order.push(inOrder(a.order, b.order)); shape.push(follows(a.shape, b.shape)); } }));
const kinds = {}; for (const { s } of songs) kinds[s.kind] = (kinds[s.kind] ?? 0) + 1;
console.log(`\n== ${genre} ${root} ${JSON.stringify(kinds)}: ${new Set(songs.map((x) => x.order.join())).size} orders in ${songs.length}; within a kind order alike ${mean(order).toFixed(2)}, shape ${mean(shape).toFixed(2)}; tunes share ${(100 * mean(tunes)).toFixed(1)}%; repeated bars ${(100 * mean(songs.map((x) => x.again))).toFixed(0)}%; ${new Set(songs.map((x) => x.s.bars)).size} lengths, ${Math.min(...songs.map((x) => x.s.sounding / 48000)).toFixed(0)}-${Math.max(...songs.map((x) => x.s.sounding / 48000)).toFixed(0)} s`);
