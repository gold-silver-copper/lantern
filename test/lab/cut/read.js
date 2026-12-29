// node test/lab/cut/read.js GENRE N...: scores to be read, a line a player a section.
const [genre, ...ns] = process.argv.slice(2), root = process.cwd();
const { perform, write } = await import(`${root}/music/song.js`);
for (const n of ns) {
const made = write((await import(`${root}/songs/${genre}.js`)).default, `${genre}/${n}`), s = perform(made);
const N = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"], nm = (m) => N[((Math.round(m) % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
console.log(s.title, s.kind, s.bpm, s.key);
for (const x of s.sections) {
  console.log(`\n== ${x.name} ${x.bars}b heat ${x.heat.toFixed(2)}`);
  s.players.forEach((who, p) => {
    const ev = s.events.filter((e) => e.p === p && e.f >= x.f - 5 && e.f < x.f + x.n - 5); if (!ev.length) return;
    const bars = Array.from({ length: Math.min(8, x.bars) }, () => []);
    for (const e of ev) { let b = 0; while (s.at[x.bar + b + 1] <= e.f + 50) b++; if (!bars[b]) continue; const pb = (s.at[x.bar + b + 1] - s.at[x.bar + b]) / s.meter, at = (e.f - s.at[x.bar + b]) / pb;
      bars[b].push(e.tape ? `${"abcdefghijklmnop"[Math.floor(e.from * 2 + 0.01) % 16]}${e.rev ? "<" : ""}${(e.n / pb).toFixed(2).replace(/\.?0+$/, "")}` : `${(at + 1).toFixed(2).replace(/\.?0+$/, "")}${e.hit ? e.hit.slice(0, 3) : nm(e.midi)}`); }
    console.log(`  ${who.padEnd(8)} ${bars.map((b) => (b.length > 26 ? `[${b.length}] ${b.slice(0, 10).join(" ")}..` : b.join(" ")) || "-").join(" | ").slice(0, 1100)}`);
  });
}
}
