// node test/lab/club/side.js GENRE [ROOT] [HOW MANY] [--brief]: songs side by side; ROOT is a checkout (`../evening`).
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2), brief = args.includes("--brief");
const [genre, root = ".", many = "20"] = args.filter((a) => !a.startsWith("--"));
const base = pathToFileURL(resolve(root) + "/");
const { perform, write } = await import(new URL("music/song.js", base));
const made = (await import(new URL(`songs/${genre}.js`, base))).default;
const TUNES = genre === "trap" ? ["hook"] : ["tune"];
const songs = [];
const mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const jac = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.max(1, a.size + b.size - n); };
let slow = 0;
for (let n = 1; n <= +many; n++) {
  const t = performance.now(), m = write(made, `${genre}/${n}`), s = perform(m), ms = performance.now() - t;
  slow = Math.max(slow, ms);
  const step = (e, f0) => Math.round(((e.f - f0) / s.perBeat) * 12);
  const who = (e) => s.players[e.p];
  const bars = Array.from({ length: s.bars }, () => []);
  let b = 0;
  for (const e of s.events) { while (b + 1 < s.bars && s.at[b + 1] <= e.f + 200) b++; bars[b].push(e); }
  const sig = bars.map((es, i) => es.map((e) => `${who(e)}${e.hit ?? e.midi ?? "t"}@${Math.round((e.f - s.at[i]) / s.perBeat * 4)}`).sort().join(" "));
  const seen = new Set(); let again = 0; for (const x of sig) { if (seen.has(x)) again++; seen.add(x); }
  const drumsig = bars.map((es, i) => es.filter((e) => e.hit && who(e) !== "air").map((e) => `${e.hit}@${Math.round((e.f - s.at[i]) / s.perBeat * 4)}`).sort().join(" "));
  const firstOf = (names, test) => { for (const x of s.sections) { const es = s.events.filter((e) => names.includes(who(e)) && e.f >= x.f && e.f < x.f + x.n && test(e)); if (es.length > 3) return es.map((e) => [Math.round((e.f - x.f) / s.perBeat * 4), e.midi]); } return []; };
  const tune = firstOf(TUNES, () => true), hot = (names) => { const x = s.sections.find((x) => x.heat >= 0.9); return s.events.filter((e) => names(who(e)) && e.f >= x.f - 200 && e.f < x.f + x.n - 200).map((e) => [Math.round((e.f - x.f) / s.perBeat * 4), e.midi, e.hit]); };
  const lowest = Math.min(...tune.map((x) => x[1]));
  const bass = genre === "trap" ? hot((w) => w === "low") : hot((w) => m.players[w].duck === 0.55), dr = hot((w) => w === "drums");
  songs.push({ n, kind: m.kind, bpm: m.bpm, bars: s.bars, sec: s.sounding / 48000, ms, again: again / s.bars, drumkinds: new Set(drumsig).size / s.bars,
    form: s.sections.map((x) => `${x.name.slice(0, 5)}${x.bars}`).join(" "), names: s.sections.map((x) => x.name + x.bars), s, m,
    rhythm: new Set(tune.filter((x) => x[0] < 128).map((x) => x[0])), tune: new Set(tune.slice(1).map((x, i) => `${tune[i][0]}:${x[1] - tune[i][1]}`)),
    bass: new Set(bass.map((x) => x[0])), drum: new Set(dr.map((x) => x[2] + x[0])),
    players: s.players.length, who: s.sections.map((x) => new Set(s.events.filter((e) => e.f >= x.f && e.f < x.f + x.n).map((e) => e.p)).size),
    dens: s.sections.map((x) => Math.round(s.events.filter((e) => e.f >= x.f && e.f < x.f + x.n).length / x.bars)), reg: mean(tune.map((x) => x[1])), range: Math.max(...tune.map((x) => x[1])) - lowest });
}
if (!brief) for (const x of songs) console.log(`${String(x.n).padStart(2)} ${x.kind.padEnd(8)} ${x.bpm} ${x.bars}b ${x.sec.toFixed(0)}s again ${(100 * x.again).toFixed(0)}% reg ${x.reg.toFixed(0)}/${x.range}\n   ${x.form}\n   ev/bar ${x.dens.join(" ")}`);
const pair = (key, same = null) => { const all = []; for (let i = 0; i < songs.length; i++) for (let j = 0; j < i; j++) if (same === null || (songs[i].kind === songs[j].kind) === same) all.push(jac(songs[i][key], songs[j][key])); return `${mean(all).toFixed(2)} (most ${Math.max(...all).toFixed(2)})`; };
const lev = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return 1 - d[b.length] / Math.max(a.length, b.length); };
const forms = []; for (let i = 0; i < songs.length; i++) for (let j = 0; j < i; j++) forms.push(lev(songs[i].names, songs[j].names));
console.log(`\n${genre} of ${root}: ${new Set(songs.map((x) => x.form)).size} forms in ${songs.length}; form alike ${mean(forms).toFixed(2)}`);
console.log(`seconds ${Math.min(...songs.map((x) => x.sec)).toFixed(0)}..${Math.max(...songs.map((x) => x.sec)).toFixed(0)}, mean ${mean(songs.map((x) => x.sec)).toFixed(0)}; written in at most ${slow.toFixed(0)} ms`);
console.log(`bars heard before, note for note: ${(100 * mean(songs.map((x) => x.again))).toFixed(0)}%; different drum bars ${(100 * mean(songs.map((x) => x.drumkinds))).toFixed(0)}%`);
for (const k of ["rhythm", "tune", "bass", "drum"]) console.log(`${k.padEnd(7)} alike: all ${pair(k)}, of a kind ${pair(k, true)}`);
