// node test/lab/cut/side.js ROOT GENRE [COUNT] [v]: songs side by side, from the score.
import { resolve } from "node:path";
const [where, genre, count = "20", verbose] = process.argv.slice(2), root = resolve(where);
const { perform, write } = await import(`${root}/music/song.js`);
const { default: ex } = await import(`${root}/songs/${genre}.js`);
const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const songs = [];
for (let n = 1; n <= +count; n++) {
  let t = performance.now();
  const made = write(ex, `${genre}/${n}`), s = perform(made);
  const ms = performance.now() - t, pb = s.perBeat;
  const barOf = (f) => { let b = 0; while (b + 1 < s.at.length - 1 && s.at[b + 1] <= f + 60) b++; return b; };
  // Every bar of every player, as text.
  const bars = s.players.map(() => Array.from({ length: s.bars }, () => []));
  const drum = Array.from({ length: s.bars }, () => []);
  for (const e of s.events) {
    const b = barOf(e.f), at = Math.round(((e.f - s.at[b]) / (s.at[b + 1] - s.at[b])) * s.meter * 24);
    bars[e.p][b].push(`${at}:${e.midi ?? e.hit ?? `t${Math.round(e.from * 24)}r${e.rate.toFixed(2)}${e.rev ? "b" : ""}${e.slow ?? ""}`}`);
    if (e.tape) { const sp = e.rate / (e.slow ?? 1), long = (e.n / pb) * sp;
      for (const h of e.tape.beat.events) { const d = Number(h.at) - e.from; if (d >= 0 && d < long) drum[b].push([at / 6 + ((e.rev ? long - d : d) / sp) * 4, h.hit]); } }
    else if (["kick", "snare", "clap"].includes(e.hit)) drum[b].push([at / 6, e.hit]);
  }
  const all = Array.from({ length: s.bars }, (_, b) => bars.map((p) => p[b].join(" ")).join("|"));
  const dr = s.players.map((x, p) => p).filter((p) => made.players[s.players[p]].drums);
  const drs = Array.from({ length: s.bars }, (_, b) => dr.map((p) => bars[p][b].join(" ")).join("|"));
  const rep = (x) => { const seen = new Set(); let r = 0, k = 0; for (const y of x) { if (!y.replace(/\|/g, "")) continue; k++; if (seen.has(y)) r++; seen.add(y); } return r / (k || 1); };
  const tp = s.players.indexOf("tune");
  const tune = s.events.filter((e) => e.p === tp && e.f >= s.sections[0].f);
  const first = tune.slice(0, 18);
  // Rhythm of kick and snare, a histogram over 16 places.
  const hist = new Float64Array(32); for (const b of drum) for (const [a, h] of b) hist[(h === "kick" ? 0 : 16) + (Math.floor(a) & 15)]++;
  songs.push({ n, s, made, ms, all, drs, rep: rep(all), drep: rep(drs), sec: s.sounding / s.rate, tune, first,
    form: s.sections.map((x) => x.name.replace(/[^a-z' ]/g, "")).join(">"), shape: s.sections.map((x) => `${x.bars}${x.heat >= 0.9 ? "#" : x.heat <= 0.42 ? "." : "-"}`).join(" "), hist });
}
const cos = (a, b) => { let [x, y, z] = [0, 0, 0]; a.forEach((v, i) => { x += v * b[i]; y += v * v; z += b[i] ** 2; }); return y && z ? x / Math.sqrt(y * z) : 0; };
const grams = (t) => { const g = new Set(); for (let i = 0; i + 3 < t.length; i++) g.add([0, 1, 2].map((k) => `${t[i + k + 1].midi - t[i].midi},${Math.round((t[i + k + 1].f - t[i + k].f) / 100)}`).join(" ")); return g; };
const lcs = (a, b) => { const d = Array.from({ length: a.length + 1 }, () => new Int16Array(b.length + 1)); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]); return d[a.length][b.length] / Math.max(a.length, b.length, 1); };
const pairs = []; for (let i = 0; i < songs.length; i++) for (let j = i + 1; j < songs.length; j++) pairs.push([songs[i], songs[j]]);
const rhythm = (x) => x.first.map((e, i) => (i ? Math.round(((e.f - x.first[i - 1].f) / x.s.perBeat) * 4) : 0)).slice(1), steps = (x) => x.first.map((e, i) => (i ? e.midi - x.first[i - 1].midi : 0)).slice(1);
for (const x of songs) console.log(`${String(x.n).padStart(3)} ${x.s.kind.padEnd(9)} ${x.s.bpm} ${x.s.key.padEnd(12)} ${x.sec.toFixed(0)}s ${x.s.bars}b ${x.ms.toFixed(0)}ms bars-again ${(100 * x.rep).toFixed(0)}% drums-again ${(100 * x.drep).toFixed(0)}%  ${x.shape}${verbose ? `\n      ${x.form}\n      ${x.s.players.join(" ")}` : ""}`);
console.log(`forms ${new Set(songs.map((x) => x.form)).size}/${songs.length}, shapes ${new Set(songs.map((x) => x.shape)).size}; section-order likeness ${mean(pairs.map(([a, b]) => lcs(a.form.split(">"), b.form.split(">")))).toFixed(2)}; heat-curve likeness ${mean(pairs.map(([a, b]) => lcs(a.shape.split(" "), b.shape.split(" ")))).toFixed(2)}`);
console.log(`drum histogram likeness ${mean(pairs.map(([a, b]) => cos(a.hist, b.hist))).toFixed(2)}; tune rhythm likeness ${mean(pairs.map(([a, b]) => lcs(rhythm(a), rhythm(b)))).toFixed(2)}, steps ${mean(pairs.map(([a, b]) => lcs(steps(a), steps(b)))).toFixed(2)}`);
console.log(`bars again ${(100 * mean(songs.map((x) => x.rep))).toFixed(0)}%, drum bars again ${(100 * mean(songs.map((x) => x.drep))).toFixed(0)}%; seconds ${Math.min(...songs.map((x) => x.sec)).toFixed(0)}-${Math.max(...songs.map((x) => x.sec)).toFixed(0)}; bands ${new Set(songs.map((x) => x.s.players.join())).size}; writes in ${Math.max(...songs.slice(1).map((x) => x.ms)).toFixed(0)} ms at most`);
const sung = songs.map((x) => { const f = x.s.sections; return mean(f.map((q) => (x.tune.some((e) => e.f >= q.f && e.f < q.f + q.n) ? 1 : 0))); });
console.log(`sections with the tune ${(100 * mean(sung)).toFixed(0)}%; players sounding per section ${mean(songs.flatMap((x) => x.s.sections.map((q) => new Set(x.s.events.filter((e) => e.f >= q.f && e.f < q.f + q.n).map((e) => e.p)).size))).toFixed(1)}`);
