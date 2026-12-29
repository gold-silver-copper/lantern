// node test/lab/winds/gaps.js: how the sound gives way between two notes that are tongued, ours
// against real players' of the same chorale. One number of ours is tried at a time: how long the
// tongue is shut, or how fast it stops the note before. It is chosen on every other chorale and
// scored on the rest; it may stay if there none is worse by more than 0.3 dB.
import { parts } from "./bricks.js";
import { variant } from "./variant.js";

const RATE = 48000, WHO = { fl: "flute", ob: "oboe", cl: "clarinet", fho: "horn", tp: "trumpet", tb: "trombone", tba: "tuba" };
const SHUT = "shut: last ? 0.012 : 0", STOP = "w.stop(0.009)";
const TRIES = { "as it is": [], ...Object.fromEntries([0, 0.003, 0.006, 0.009].map((s) => [`shut ${s}`, [[SHUT, `shut: last ? ${s} : 0`]]])), ...Object.fromEntries([0.013, 0.018, 0.025, 0.035].map((s) => [`stopped in ${s}`, [[STOP, `w.stop(${s})`]]])) };
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length, median = (all) => [...all].sort((a, b) => a - b)[all.length >> 1];

function loud(x, t, wide) { let e = 0; const a = Math.round((t - wide / 2) * RATE), n = Math.round(wide * RATE); for (let i = a; i < a + n; i++) e += (x[i] ?? 0) ** 2; return Math.sqrt(e / n); }
/** The level from 0.15 s before the least between two notes to 0.15 s after it, in dB under the note on that side. */
function gives(x, [a, b]) {
  const wide = Math.max(0.01, 2.2 / (440 * 2 ** ((Math.min(a.midi, b.midi) - 69) / 12)));
  let [least, at] = [Infinity, b.from];
  for (let t = b.from - 0.09; t <= b.from + 0.09; t += 0.004) { const v = loud(x, t, wide); if (v < least) [least, at] = [v, t]; }
  const [before, after] = [-1, 1].map((side) => median([0.12, 0.15, 0.18].map((d) => loud(x, at + side * d, 0.03))));
  return Array.from({ length: 51 }, (_, i) => { const t = (i - 25) * 0.006; return Math.max(-30, 20 * Math.log10(loud(x, at + t, wide) / (t < 0 ? before : after) + 1e-6)); });
}
/** The part as ours plays it: what the player joined is joined. */
function played(of, notes) {
  const events = notes.map(({ from, to, midi }, i) => { const next = notes[i + 1], end = next && next.from - to < 0.06 ? next.from : to; return { f: Math.round(from * RATE), n: Math.round((end - from) * RATE), midi, vel: 0.6, heat: 0.7 }; });
  const n = Math.ceil((notes.at(-1).to + 1) * RATE / 128) * 128, L = new Float32Array(n), R = new Float32Array(n), inst = of.make({ rate: RATE, bpm: 80 });
  inst.ready?.(events, 0);
  for (let at = 0, k = 0; at < n; at += 128) {
    let from = at;
    for (; events[k]?.f < at + 128; k++) { const { f } = events[k]; if (f > from) inst.run(L, R, from, f); from = Math.max(from, f); inst.note(events[k]); }
    if (from < at + 128) inst.run(L, R, from, at + 128);
  }
  return L;
}

const ours = Object.fromEntries(await Promise.all(Object.entries(TRIES).map(async ([name, changes]) => [name, await variant(changes)])));
/** For each half, player and try: how far each gap is from the real one, and how deep; and the real ones' depth. */
const far = [{}, {}], deep = [{}, {}], real = [{}, {}];
for await (const { who, song, sound, notes } of parts(...Object.keys(WHO))) {
  const pairs = notes.slice(1).map((b, i) => [notes[i], b]).filter(([a, b]) => b.from - a.to < 0.06 && b.from - a.from > 0.35 && b.to - b.from > 0.35), half = song % 2;
  const theirs = pairs.map((p) => gives(sound, p));
  (real[half][who] ??= []).push(...theirs.map((c) => Math.min(...c)));
  for (const name in TRIES) {
    const x = played(ours[name][WHO[who]](), notes);
    pairs.forEach((p, i) => {
      const mine = gives(x, p);
      ((far[half][who] ??= {})[name] ??= []).push(mean(mine.map((v, k) => Math.abs(v - theirs[i][k]))));
      ((deep[half][who] ??= {})[name] ??= []).push(Math.min(...mine));
    });
  }
}
const told = (half, names) => { for (const who in far[half]) console.log(`  ${WHO[who].padEnd(9)} ${String(real[half][who].length).padStart(3)} gaps, ${median(real[half][who]).toFixed(0)} dB deep | ${names.map((name) => `${name}: ${mean(far[half][who][name]).toFixed(2)} off, ${median(deep[half][who][name]).toFixed(0)} deep`).join(" | ")}`); };
const over = (half, name) => mean(Object.values(far[half]).map((by) => mean(by[name])));
console.log("To choose by:"); told(0, Object.keys(TRIES));
for (const name in TRIES) console.log(`  ${name.padEnd(18)} ${over(0, name).toFixed(2)} dB off over all`);
const best = Object.keys(TRIES).reduce((a, b) => (over(0, b) < over(0, a) ? b : a));
console.log(`Chosen: ${best}. On the others:`); told(1, ["as it is", best]);
const worse = Object.entries(far[1]).filter(([, by]) => mean(by[best]) > mean(by["as it is"]) + 0.3).map(([who]) => WHO[who]);
console.log(`over all ${over(1, "as it is").toFixed(2)} -> ${over(1, best).toFixed(2)}; worse by more than 0.3: ${worse.join(", ") || "none"}. ${best !== "as it is" && !worse.length && over(1, best) < over(1, "as it is") ? "IT MAY STAY" : "IT GOES"}`);
