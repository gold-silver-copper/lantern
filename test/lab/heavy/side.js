// node test/lab/heavy/side.js ROOT GENRE [N]: songs laid side by side.
import { resolve } from "node:path";
const [root, genre, many = "20", loud] = process.argv.slice(2);
const at = (f) => import(resolve(root, f));
const { perform, write } = await at("music/song.js");
const { default: made } = await at(`songs/${genre}.js`);
const N = +many, all = [];
const mean = (x) => x.reduce((a, b) => a + b, 0) / Math.max(1, x.length);
const jac = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.max(1, a.size + b.size - n); };
let slow = 0;
for (let n = 1; n <= N; n++) {
  const t = performance.now(); const song = write(made, `${genre}/${n}`), s = perform(song); const ms = performance.now() - t; if (n > 1) slow = Math.max(slow, ms);
  const pn = s.players, bars = Array.from({ length: s.bars }, () => []);
  const barAt = (f) => { let b = 0; while (b + 1 < s.bars && s.at[b + 1] <= f + 700) b++; return b; };
  for (const e of s.events) { const b = barAt(e.f), len = s.at[b + 1] - s.at[b]; bars[b].push({ ...e, who: pn[e.p], x: Math.round(48 * (e.f - s.at[b]) / len) }); }
  const key = (es) => es.map((e) => `${e.who}${e.x}${e.hit ?? e.midi}`).sort().join();
  const count = new Map(); for (const b of bars) { const k = key(b); count.set(k, (count.get(k) ?? 0) + 1); }
  const dr = bars.map((b) => key(b.filter((e) => e.hit && e.who === "drums"))).filter(Boolean);
  const tuneOf = genre === "thall" ? "far" : "left";
  const sec = s.sections.map((x) => {
    const es = bars.slice(x.bar, x.bar + x.bars).flat(), sec = x.n / 48000, p = es.filter((e) => e.midi);
    return { name: x.name, bars: x.bars, heat: x.heat, dens: es.length / sec, who: [...new Set(es.map((e) => e.who))], reg: mean(p.map((e) => e.midi)), kick: es.filter((e) => e.hit === "kick").length / sec };
  });
  const riff = new Set(), first = bars.findIndex((b) => b.some((e) => e.who === (genre === "thall" ? "wall" : "left")));
  for (let b = first; b < first + 4; b++) for (const e of bars[b] ?? []) if (e.who === (genre === "thall" ? "riff" : "left")) riff.add(`${b - first}:${e.x}`);
  // Tune: intervals and lengths of the first statement, four at a time.
  const t0 = s.sections.find((x) => bars[x.bar].concat(bars[x.bar + 1] ?? []).some((e) => e.who === tuneOf));
  const line = t0 ? bars.slice(t0.bar, t0.bar + 8).flat().filter((e) => e.who === tuneOf).sort((a, b) => a.f - b.f) : [];
  const grams = new Set(); for (let i = 0; i + 4 < line.length; i++) grams.add([0, 1, 2, 3].map((k) => `${line[i + k + 1].midi - line[i + k].midi}/${line[i + k + 1].x - line[i + k].x}`).join(" "));
  all.push({ n, s, song, sec, riff, grams, form: sec.map((x) => `${x.name}${x.bars}`).join("|"), whoForm: sec.map((x) => x.who.sort().join("+")).join("|"), secs: s.sounding / 48000, most: Math.max(...count.values()), rep: 1 - count.size / bars.length, drrep: 1 - new Set(dr).size / Math.max(1, dr.length), hits: new Set(s.events.filter((e) => e.hit).map((e) => e.hit)).size, who: new Set(s.events.map((e) => pn[e.p])).size, vels: new Set(s.events.filter((e) => e.hit === "snare").map((e) => Math.round(e.vel * 20))).size, tones: new Set(s.events.flatMap((e) => [e.tone, e.bend && `bend${e.bend}`, e.slide && "slide", e.mute && "mute"]).filter(Boolean)).size, changes: s.sections.filter((x, i, a) => i && (a[i - 1].f !== x.f) && Math.abs(x.n / x.bars / (a[i - 1].n / a[i - 1].bars) - 1) > 0.05).length });
}
for (const a of all) {
  console.log(`${String(a.n).padStart(2)} ${a.s.kind.padEnd(11)} ${String(a.s.bpm).padStart(3)} ${a.s.key.padEnd(12)} ${a.secs.toFixed(0).padStart(3)}s rep ${a.rep.toFixed(2)} drums ${a.drrep.toFixed(2)} hits ${a.hits} who ${a.who} tones ${a.tones} | ${a.sec.map((x) => `${x.name}·${x.bars}`).join(" / ")}`);
  if (loud) for (const x of a.sec) console.log(`      ${x.name.padEnd(18)} heat ${x.heat} dens ${x.dens.toFixed(1)} kick ${x.kick.toFixed(1)} reg ${x.reg.toFixed(0)}  ${x.who.join(" ")}`);
}
const pairs = (f) => { const v = []; for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) v.push(f(all[i], all[j])); return mean(v); };
console.log(`forms ${new Set(all.map((a) => a.form)).size}/${N} by who plays ${new Set(all.map((a) => a.whoForm)).size}; same rhythm ${pairs((a, b) => jac(a.riff, b.riff)).toFixed(3)}; same tune ${pairs((a, b) => jac(a.grams, b.grams)).toFixed(4)}; bars said before ${mean(all.map((a) => a.rep)).toFixed(3)}, most ${mean(all.map((a) => a.most)).toFixed(1)}; drum bars said before ${mean(all.map((a) => a.drrep)).toFixed(3)}; seconds ${Math.min(...all.map((a) => a.secs)).toFixed(0)}-${Math.max(...all.map((a) => a.secs)).toFixed(0)}; players ${mean(all.map((a) => a.who)).toFixed(1)}; drums' hits ${mean(all.map((a) => a.hits)).toFixed(1)}; ways of playing ${mean(all.map((a) => a.tones)).toFixed(1)}; tempo changes ${mean(all.map((a) => a.changes)).toFixed(1)}; same section density by place ${pairs((a, b) => { const k = Math.min(a.sec.length, b.sec.length); return mean(Array.from({ length: k }, (_, i) => Math.abs(Math.log2(a.sec[i].dens / b.sec[i].dens)))); }).toFixed(2)}; slowest written ${slow.toFixed(0)} ms`);
