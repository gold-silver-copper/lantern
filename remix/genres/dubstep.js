// Dubstep producer grammar: 130–150 bpm half-time, rational cross-metres keeping her voice natural,
// snare on beat 3, deep sub808 under her singing, and living wobble call-and-response in vocal gaps.

import { random } from "../../music/random.js";
import { fitTempo, safeBar, stemLines, targetBars, wayAt } from "../common.js";

const PRODUCERS = [
  { key: "deep", called: "Deep", pace: 140, kit: "dub", kind: "deep", into: "hollow", rateA: 2, rateB: 4 },
  { key: "brostep", called: "Brostep", pace: 144, kit: "heavy", kind: "metal", into: "growl", rateA: 4, rateB: 8 },
  { key: "riddim", called: "Riddim", pace: 142, kit: "tight", kind: "tear", into: "metal", rateA: 2, rateB: 6 },
  { key: "ukg", called: "UKG-step", pace: 136, kit: "press", kind: "wub", into: "talk", rateA: 3, rateB: 6 },
];

export function composeDubstep(heard, seed = 1) {
  const id = `${heard.bars}/${heard.bpm.toFixed(1)}/${heard.places.hook.bar}/${heard.key.tonic}`;
  const rand = random(`producer/dubstep/${id}/${seed}`);
  const prod = PRODUCERS[(Math.max(1, Math.round(seed)) - 1) % PRODUCERS.length];
  const meter = heard.meter === 3 ? 3 : 4;
  const { bpm, each, eachName, herSpeed, up, key } = fitTempo(heard, rand, {
    low: 130, high: 150, target: prod.pace, firm: 18,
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
  const dropLen = total >= 48 ? 8 : 4;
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
  const halfDrums = (ride = true, lvl = 0) => `const kit = drums("${prod.kit}")
  .kick(n => n === 0 || (n === 10 && ${prod.key === "ukg"}))
  .snare(${snareAt})
  .hat(n => n % 2 === 0)${ride ? "\n  .ride(n => n % 4 === 0)" : ""}${lvl ? `\n  .level(${lvl})` : ""}`;

  const liveWub = (way, fast = false, lvl = 0) => `const way = [${way.join(", ")}]
const sub = sub808({ drive: 1.8, ring: 2.4 })
  .play(way.map(r => [hard(r), ${meter}])).level(${lvl - 1.5})
function* wubs() { for (;;) {
  const r = way[now.bar % 4], sp = song.voice.speaks()
  const gap = !sp || now.beat >= 2
  yield show(gap ? "wub" : "sub",
    gap ? [hard(r), 1] : [rest, 1]) } }
const wub = wobble("${prod.kind}",
  { into: "${prod.into}",
  sub: 0, octave: 2 }).play(wubs())
  .rate(t => ${fast ? prod.rateB : prod.rateA} + ${fast ? 4 : 2} * t)
  .into(t => 0.25 + 0.7 * t)${lvl ? `\n  .level(${lvl})` : ""}`;

  const commits = [];
  const push = (bars, why, text, extra = {}) => commits.push({ bars, why, text, ...extra });

  // 1. Intro
  push(4, `${prod.called}: set the half-time space`, [
    head(0.28),
    stemLines({ sings, up, partAt: introBar, bars: 4, meter, bedFilter: "0.42", voiceLevel: -5.5, bedLevel: -7 }),
    `const pad = haze("strings")\n  .play([${verseWay.join(", ")}].map(r => chord(r))).level(-6)`,
  ].join("\n\n"));

  // 2. Verse (~4 dB under drop)
  push(dropLen, "verse: half-time pocket and clean voice", [
    head(0.42),
    stemLines({ sings, up, partAt: verseBar, bars: dropLen, meter, bedFilter: "0.58", voiceLevel: -3.5, bedLevel: -5.5 }),
    halfDrums(false, -5),
    `const sub = sub808({ drive: 1.6, ring: 2.2 })\n  .play([${verseWay.join(", ")}].map(r => [r, ${meter}])).level(-5.5)`,
  ].join("\n\n"));

  // 3. Build + HOLE 1
  push(2, "snare build into the drop", [
    head(0.6),
    stemLines({ sings, up, partAt: hookBar, bars: 2, meter, bedFilter: "t => 0.4 + 0.5 * t", voiceLevel: -3, bedLevel: -4.5 }),
    `const build = drums("${prod.kit}")\n  .snare((n, b) => b ? !(n & 1) : n % 4 === 0)
  .level(-3)`,
  ].join("\n\n"));

  push(1, "voice alone before the bass hits", [
    head(0.20),
    stemLines({ sings, up, partAt: hookBar, bars: 1, meter, voiceMode: "hole", bedMode: sings ? "off" : "hole", voiceLevel: -6, bedLevel: -7 }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  // 4. BLOW 1
  push(dropLen, `drop: half-time ${prod.kind} wobble`, [
    head(0.84),
    stemLines({ sings, up, partAt: hookBar, bars: dropLen, meter, voiceLevel: -1, bedLevel: -2 }),
    halfDrums(true, -1.5),
    liveWub(hookWay, false, -1.5),
  ].join("\n\n"), { drop: true });

  // 5. Switch up
  push(4, "switch up: faster rate, chopped bed", [
    head(0.88),
    stemLines({ sings, up, partAt: otherBar, bars: 4, meter, bedMode: "knife", trick: "staggers", voiceLevel: -0.5, bedLevel: -1.5 }),
    halfDrums(true, -1),
    liveWub(otherWay, true, -1),
  ].join("\n\n"));

  // 6. Breakdown (~6-8 dB under drop)
  push(4, "breakdown: strip to room and pads", [
    head(0.28),
    stemLines({ sings, up, worn: 0.3, partAt: quietBar, bars: 4, meter, bedMode: "half", bedFilter: "0.44", voiceLevel: -4.5, bedLevel: -6.5 }),
    `const pad = haze("strings")\n  .play([${verseWay.join(", ")}].map(r => chord(r))).level(-6)`,
  ].join("\n\n"));

  // 7. Build 2 + HOLE 2
  push(2, "second build", [
    head(0.62),
    stemLines({ sings, up, partAt: hookBar, bars: 2, meter, bedFilter: "t => 0.35 + 0.55 * t", voiceLevel: -3, bedLevel: -4.5 }),
    `const build = drums("${prod.kit}")\n  .snare((n, b) => b > 0 || !(n & 1))
  .level(-2.5)`,
  ].join("\n\n"));

  push(1, "hold the drop", [
    head(0.20),
    stemLines({ sings, up, partAt: hookBar, bars: 1, meter, voiceMode: "hole", bedMode: sings ? "off" : "hole", voiceLevel: -6.5, bedLevel: -7.5 }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  // 8. BLOW 2 (CLIMAX — strictly loudest!)
  push(dropLen, "second drop: double-time wobble + hook", [
    head(1),
    stemLines({ sings, up, partAt: hookBar, bars: dropLen, meter, voiceLevel: 1.2, bedLevel: 0.5 }),
    halfDrums(true, 1.5),
    liveWub(hookWay, true, 1.5),
  ].join("\n\n"), { drop: true });

  // 9. Outro
  push(4, "cool down, half-time drums out", [
    head(0.32),
    stemLines({ sings, up, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.68 - 0.45 * t", voiceLevel: -5, bedLevel: -7 }),
    `const sub = sub808()\n  .play([${hookWay.join(", ")}].map(r => [r, ${meter}])).level(-6)`,
  ].join("\n\n"));

  return {
    title,
    producer: prod.called,
    genre: "dubstep",
    bpm,
    each,
    eachName,
    herSpeed,
    up,
    key,
    commits,
    notes: `dubstep / ${prod.called} · ${bpm} bpm (${eachName} ${herSpeed.toFixed(2)}x), ${key} (up ${up >= 0 ? "+" : ""}${up}), wobble ${prod.kind}/${prod.into}`,
  };
}
