// node test/lab/witch-house/numbers.js OTHER [MANY]: today's songs of another checkout and these, in numbers.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const [other, many = 100] = process.argv.slice(2), mean = (all) => all.reduce((a, b) => a + b, 0) / (all.length || 1);
const shared = (a, b) => { const both = [...a].filter((x) => b.has(x)).length; return both / (a.size + b.size - both || 1); };
for (const root of [other, "."]) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), { write, perform } = await load("music/song.js"), { default: exported } = await load("songs/witch-house.js");
  const all = [], times = [];
  for (let n = 1; n <= many; n++) {
    const t = performance.now(), made = write(exported, `witch-house/${n}`);
    times.push(performance.now() - t);
    const s = perform(made), step = (e, from) => { const bar = s.at.findLastIndex((f) => f <= e.f + 2400), long = (s.at[bar + 1] ?? s.at[bar] + 4 * s.perBeat) - s.at[bar]; return 16 * (bar - from) + Math.round((16 * (e.f - s.at[bar])) / long); };
    /** What sounds from a bar on: by whom if he counts, when and how high. */
    const heard = (from, bars, who, over = 0) => new Set(s.events.filter((e) => e.f >= s.at[from] - 2400 && e.f < (s.at[from + bars] ?? Infinity) - 2400 && (who || e.midi > over)).map((e) => `${who ? e.p : ""}/${step(e, from)}/${e.hit ?? e.midi ?? "tape"}`));
    const bars = Array.from({ length: s.bars }, (_, b) => [...heard(b, 1, true)].sort().join()).filter(Boolean), scenes = s.sections.filter((x) => x.bars > 2), rounds = scenes.flatMap((x) => Array.from({ length: Math.floor(x.bars / 4) }, (_, i) => heard(x.bar + 4 * i, 4, false)));
    const top = s.sections.filter((x) => x.heat === Math.max(...s.sections.map((y) => y.heat))).at(-1), end = s.events.filter((e) => e.f >= top.f && e.f < top.f + top.n && e.midi > 52), ups = end.slice(1).map((e, i) => e.midi - end[i].midi);
    // (The tune alone: what is over the chords, near enough; and how many rounds begin with its first bar as it was.)
    const tunes = scenes.flatMap((x) => Array.from({ length: Math.floor(x.bars / 4) }, (_, i) => heard(x.bar + 4 * i, 4, false, 60))).filter((t) => t.size), first = (t) => new Set([...t].filter((x) => x.split("/")[1] < 16)), alike = (a, b) => [...b].every((x) => a.has(x));
    all.push({
      kind: s.kind, seconds: s.sounding / 48000, repeated: 1 - new Set(bars).size / bars.length,
      next: mean(rounds.slice(1).map((r, i) => 1 - shared(r, rounds[i]))), same: rounds.slice(1).filter((r, i) => shared(r, rounds[i]) > 0.97).length / (rounds.length - 1), far: 1 - shared(rounds[0], rounds.at(-1)), high: 1 - shared(tunes[0], heard(top.bar, 4, false, 60)), begins: mean(tunes.slice(1).map((t) => (alike(first(t), first(tunes[0])) ? 1 : 0))),
      form: s.sections.map((x) => `${x.name}/${x.bars}`), rhythm: new Set([...heard(top.bar, 4, false)].map((x) => x.split("/")[1])), tune: new Set(ups.slice(2).map((x, i) => [ups[i], ups[i + 1], x].join())),
    });
  }
  const pairs = all.flatMap((a, i) => all.slice(i + 1).filter((b) => b.kind === a.kind).map((b) => [a, b])), say = (what, x) => console.log(`  ${what.padEnd(44)} ${x.toFixed(3)}`);
  console.log(root === "." ? "THESE" : "BEFORE");
  say("seconds", mean(all.map((s) => s.seconds))); say("shortest", Math.min(...all.map((s) => s.seconds))); say("longest", Math.max(...all.map((s) => s.seconds)));
  say("bars heard before", mean(all.map((s) => s.repeated))); say("rounds that are the last one again", mean(all.map((s) => s.same)));
  say("how unlike a round is to the one before", mean(all.map((s) => s.next))); say("how far the last is from the first", mean(all.map((s) => s.far)));
  say("how far the tune at the top is from the first", mean(all.map((s) => s.high))); say("rounds that begin with the first bar as it was", mean(all.map((s) => s.begins)));
  say("two songs of a kind: form alike", mean(pairs.map(([a, b]) => shared(new Set(a.form), new Set(b.form))))); say("  rhythm at the top alike", mean(pairs.map(([a, b]) => shared(a.rhythm, b.rhythm)))); say("  turns of tune at the top alike", mean(pairs.map(([a, b]) => shared(a.tune, b.tune))));
  times.sort((a, b) => a - b);
  say("ms to write, mean", mean(times)); say("ms to write, 95 of 100", times[Math.floor(0.95 * times.length)]); say("ms to write, worst", times.at(-1));
}
