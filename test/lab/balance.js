// node test/lab/balance.js GENRE FROM TO: who is heard in a full scene and who is covered. Every player is rendered alone; `out` is how far he
// stands out of all the others in the third of an octave where he does so most (dB, the median over the times he sounds). Who has the tune is marked.
// With a fourth word, WHO: how far the tune stands out in the same scenes without him, and with him 6 dB lower.
import { Renderer } from "../../engine/render.js";
import { perform, write } from "../../music/song.js";
import { spectrum } from "../like.js";

const RATE = 48000, SECONDS = 8, [genre, from, to, less] = process.argv.slice(2), { default: exported } = await import(`../../songs/${genre}.js`);
const TUNES = ["tune", "hook", "first", "lead", "solo", "left", "born", "second", "riff", "wub"], power = (x) => 10 ** (x / 10), median = (all) => all.toSorted((a, b) => a - b)[all.length >> 1], every = [], freed = [];
for (let n = Number(from); n <= to; n++) {
  const made = write(exported, `${genre}/${n}`), score = perform(made), who = (s) => {
    // (Who only comes in as the time is over is not there yet: he has to sound for a second of it, or to be a drummer.)
    const end = s.f + Math.min(s.n, SECONDS * RATE), there = new Map();
    for (const e of score.events) if (e.f >= s.f - 200 && e.f < end) there.set(e.p, (there.get(e.p) ?? 0) + (e.hit ? RATE : Math.min(e.n, end - e.f)));
    return [...there].filter(([, long]) => long >= RATE).map(([p]) => p);
  };
  const full = score.sections.filter((s) => s.heat >= 0.8 && s.n >= 6 * RATE), first = full.toSorted((a, b) => who(b).length - who(a).length)[0], sung = (s) => who(s).some((p) => TUNES.includes(score.players[p]) && score.players[p] !== "wub");
  // (Where nobody has a tune as the fullest scene begins, it is asked for later in any: a long scene lets him come when he likes.)
  const later = !first || sung(first) ? [] : full.flatMap((s) => Array.from({ length: Math.floor(s.n / (SECONDS * RATE)) }, (_, i) => ({ ...s, f: s.f + i * SECONDS * RATE, n: SECONDS * RATE }))).filter(sung), s = later.toSorted((a, b) => who(b).length - who(a).length)[0] ?? first;
  if (!s) { console.log(`${genre} ${n}: no full scene`); continue; }
  const long = Math.min(s.n, SECONDS * RATE), times = Array.from({ length: 24 }, (_, i) => 0.4 + (i * (long / RATE - 0.8)) / 24);
  const alone = who(s).map((p) => {
    const L = new Float32Array(long), R = new Float32Array(long);
    new Renderer({ ...score, events: score.events.filter((e) => e.p === p) }, made, s.f).fill(L, R);
    const x = L.map((v, i) => (v + R[i]) / 2);
    return { name: score.players[p], bands: times.map((at) => [...spectrum(x, at)].map(power)) };
  });
  const loud = (b) => b.reduce((a, v) => a + v, 0), names = alone.map((x) => x.name), tune = TUNES.find((t) => names.includes(t));
  const told = alone.map(({ name, bands }) => {
    const outs = (k) => median(own.map(([b, i]) => Math.max(...b.map((v, at) => (v > loud(b) / 1000 ? 10 * Math.log10((v + 1e-12) / (alone.reduce((sum, o) => sum + (o.name === name ? 0 : (o.name === less ? k : 1) * o.bands[i][at]), 0) + 1e-12)) : -99)))));
    const most = Math.max(...bands.map(loud)), own = bands.map((b, i) => [b, i]).filter(([b]) => loud(b) > most / 300);
    const out = outs(1);
    if (name === tune && names.includes(less)) freed.push({ n, out, none: outs(0), low: outs(1 / 4) });
    return { name, out, level: 10 * Math.log10(median(own.map(([b]) => loud(b))) / median(times.map((_, i) => alone.reduce((sum, o) => sum + loud(o.bands[i]), 0)))) };
  });
  every.push(...told.map((x) => ({ ...x, n, kind: made.kind, tune: x.name === tune })));
  console.log(`${genre} ${n} (${made.kind}), "${s.name.slice(0, 24)}": ${told.sort((a, b) => b.out - a.out).map((x) => `${x.name === tune ? "*" : ""}${x.name} ${x.out.toFixed(0)}/${x.level.toFixed(0)}`).join(", ")}`);
}
const tunes = every.filter((x) => x.tune), share = (all, f) => `${Math.round((100 * all.filter(f).length) / all.length)}%`;
console.log(`\n== ${genre}: tune out by ${median(tunes.map((x) => x.out)).toFixed(1)} dB, under 0 in ${share(tunes, (x) => x.out < 0)}, under -6 in ${share(tunes, (x) => x.out < -6)}; of all players under -6: ${share(every, (x) => x.out < -6)}`);
for (const x of every.filter((x) => x.out < (x.tune ? 0 : -9)).sort((a, b) => a.out - b.out).slice(0, 24)) console.log(`   ${x.n}: ${x.tune ? "the tune, " : ""}${x.name} ${x.out.toFixed(1)}`);
if (less) {
  console.log(`\nThe tune beside ${less}, without him, and with him 6 dB lower; under 0 in ${["out", "none", "low"].map((k) => share(freed, (x) => x[k] < 0)).join(", ")} of ${freed.length}`);
  for (const x of freed) console.log(`   ${x.n}: ${[x.out, x.none, x.low].map((v) => v.toFixed(1)).join(", ")}`);
}
