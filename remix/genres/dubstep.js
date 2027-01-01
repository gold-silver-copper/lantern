// Dubstep producer grammar: five half-time producers (Deep, Riddim, Tearout, Brostep, UKG) at 136–146 bpm,
// with seismic kick/snare on 1 & 3, pre-drop vocal-alone hush holes, and a living wobble answering `song.voice` gaps.

import { random } from "../../music/random.js";
import { fitTempo, safeBar, stemLines, targetBars, wayAt } from "../common.js";

const PRODUCERS = [
  { key: "deep", called: "Deep", pace: 140, kit: "heavy", kind: "deep", into: "hollow", rateA: 2, rateB: 4, pitch: 0 },
  { key: "riddim", called: "Riddim", pace: 142, kit: "press", kind: "metal", into: "growl", rateA: 4, rateB: 8, pitch: 0 },
  { key: "tearout", called: "Tearout", pace: 146, kit: "steel", kind: "tear", into: "metal", rateA: 3, rateB: 6, pitch: 0 },
  { key: "brostep", called: "Brostep", pace: 144, kit: "tight-heavy", kind: "yoi", into: "growl", rateA: 4, rateB: 6, pitch: 1 },
  { key: "ukg", called: "Two-step", pace: 138, kit: "dub", kind: "wub", into: "talk", rateA: 2, rateB: 3, pitch: 0 },
];

export function composeDubstep(heard, seed = 1) {
  const id = `${heard.bars}/${heard.bpm.toFixed(1)}/${heard.places.hook.bar}/${heard.key.tonic}`;
  const rand = random(`producer/dubstep/${id}/${seed}`);
  const prod = PRODUCERS[(Math.max(1, Math.round(seed)) - 1) % PRODUCERS.length];
  const meter = heard.meter === 3 ? 3 : 4;
  const { bpm, each, up, key } = fitTempo(heard, rand, {
    low: 134, high: 148, target: prod.pace, firm: 22, pitch: prod.pitch, factors: [1, 2, 0.5],
  });

  const { places, sings } = heard;
  const hookBar = safeBar(heard, places.hook.bar, 8, each);
  const verseBar = safeBar(heard, places.verse.bar, 8, each);
  const otherBar = safeBar(heard, places.other.bar, 8, each);
  const quietBar = safeBar(heard, places.quiet.bar, 4, each);
  const introBar = safeBar(heard, places.start.bar, 4, each);
  const endBar = safeBar(heard, places.end.bar, 4, each);

  const hookWay = wayAt(heard, hookBar, 4, each);
  const verseWay = wayAt(heard, verseBar, 4, each);
  const otherWay = wayAt(heard, otherBar, 4, each);
  const total = targetBars(heard, bpm, meter, rand);
  const dropLen = 8;

  const title = `${prod.called.toLowerCase()} (dubstep)`;
  const head = (heat) => [
    `// ${title}`,
    `const bpm = ${bpm}`,
    `const key = "${key}"`,
    ...(meter !== 4 ? [`const meter = ${meter}`] : []),
    `const heat = ${heat}`,
    `const hall = room({ seconds: 2.6, dark: 0.52 })`,
    `const delay = echo({ beats: 3/4, again: 0.4 })`,
  ].join("\n");

  const snareAt = meter === 3 ? "[6]" : "[8]";
  const halfDrums = (ride = true) => `const kit = drums("${prod.kit}")
  .kick(n => n === 0 || (n === 10 && ${prod.key === "ukg"}))
  .snare(${snareAt})
  .hat(n => n % 2 === 0)${ride ? "\n  .ride(n => n % 4 === 0)" : ""}`;

  // Living wobble call-and-response: surges in vocal gaps, yields to clean sub under her voice!
  const liveWub = (way, fast = false) => `const way = [${way.join(", ")}]
const sub = sub808({ drive: 1.8, ring: 2.4 })
  .play(way.map(r => [hard(r), ${meter}])).level(-2)
function* wubs() { for (;;) {
  const r = way[now.bar % 4], sp = song.voice.speaks()
  const gap = !sp || now.beat >= 2
  yield show(gap ? "wub" : "sub",
    gap ? [hard(r), 1] : [rest, 1]) } }
const wub = wobble("${prod.kind}",
  { into: "${prod.into}",
  sub: 0, octave: 2 }).play(wubs())
  .rate(t => ${fast ? prod.rateB : prod.rateA} + ${fast ? 4 : 2} * t)
  .into(t => 0.25 + 0.7 * t)`;

  const commits = [];
  const push = (bars, why, text, extra = {}) => commits.push({ bars, why, text, ...extra });

  push(4, `${prod.called}: set the half-time space`, [
    head(0.42),
    stemLines({ sings, up, each, partAt: introBar, bars: 4, meter, bedFilter: "0.46" }),
    `const pad = haze("strings")
  .play([${verseWay.join(", ")}].map(r => chord(r))).level(-5)`,
  ].join("\n\n"));

  push(dropLen, "verse: half-time pocket and clean voice", [
    head(0.55),
    stemLines({ sings, up, each, partAt: verseBar, bars: dropLen, meter, bedFilter: "0.66" }),
    halfDrums(false),
    `const sub = sub808({ drive: 1.6, ring: 2.2 })\n  .play([${verseWay.join(", ")}].map(r => [r, ${meter}])).level(-3)`,
  ].join("\n\n"));

  push(2, "snare build into the drop", [
    head(0.66),
    stemLines({ sings, up, each, partAt: hookBar, bars: 2, meter, bedFilter: "t => 0.4 + 0.5 * t" }),
    `const build = drums("${prod.kit}")\n  .snare((n, b) => b ? !(n & 1) : n % 4 === 0)`,
  ].join("\n\n"));

  push(1, "voice alone before the bass hits", [
    head(0.38),
    stemLines({ sings, up, each, partAt: hookBar, bars: 1, meter, bedMode: sings ? "off" : "run", bedFilter: "0.35" }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  push(dropLen, `drop: half-time ${prod.kind} wobble`, [
    head(1),
    stemLines({ sings, up, each, partAt: hookBar, bars: dropLen, meter }),
    halfDrums(true),
    liveWub(hookWay, false),
  ].join("\n\n"), { drop: true });

  push(4, "switch up: faster rate, chopped bed", [
    head(1),
    stemLines({ sings, up, each, partAt: otherBar, bars: 4, meter, bedMode: "knife", trick: "staggers" }),
    halfDrums(true),
    liveWub(otherWay, true),
  ].join("\n\n"));

  push(4, "breakdown: strip to room and pads", [
    head(0.44),
    stemLines({ sings, up, each, worn: 0.3, partAt: quietBar, bars: 4, meter, bedMode: "half", bedFilter: "0.48" }),
    `const pad = haze("strings")
  .play([${verseWay.join(", ")}].map(r => chord(r))).level(-4)`,
  ].join("\n\n"));

  push(2, "second build", [
    head(0.68),
    stemLines({ sings, up, each, partAt: hookBar, bars: 2, meter, bedFilter: "t => 0.35 + 0.55 * t" }),
    `const build = drums("${prod.kit}")\n  .snare((n, b) => b > 0 || !(n & 1))`,
  ].join("\n\n"));

  push(1, "hold the drop", [
    head(0.36),
    stemLines({ sings, up, each, partAt: hookBar, bars: 1, meter, bedMode: sings ? "off" : "run", bedFilter: "0.3" }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  push(dropLen, "second drop: double-time wobble + hook", [
    head(1),
    stemLines({ sings, up, each, partAt: hookBar, bars: dropLen, meter }),
    halfDrums(true),
    liveWub(hookWay, true),
  ].join("\n\n"), { drop: true });

  push(4, "cool down, half-time drums out", [
    head(0.48),
    stemLines({ sings, up, each, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.78 - 0.5 * t" }),
    `const sub = sub808()
  .play([${hookWay.join(", ")}].map(r => [r, ${meter}])).level(-4)`,
  ].join("\n\n"));

  return {
    title,
    producer: prod.called,
    genre: "dubstep",
    bpm,
    each,
    up,
    key,
    commits,
    notes: `dubstep / ${prod.called} · ${bpm} bpm half-time, ${key} (up ${up >= 0 ? "+" : ""}${up}), wobble ${prod.kind}->${prod.into}`,
  };
}
