// Witch-house producer grammar: 60–82 bpm half-time/cross-metre, worn tape & deep room,
// booming snare, dark synth/organ wall, and a living witch shadow answering her voice.

import { random } from "../../music/random.js";
import { fitTempo, safeBar, stemLines, targetBars, wayAt } from "../common.js";

const PRODUCERS = [
  { key: "shrine", called: "Shrine", pace: 68, kit: "cellar", wall: 'organ("full", { octave: 3 })', worn: 0.45, crush: 1 },
  { key: "coven", called: "Coven", pace: 64, kit: "hall", wall: 'haze("strings")', worn: 0.55, crush: 2 },
  { key: "velvet", called: "Velvet", pace: 74, kit: "room", wall: 'choir({ octave: 3, singers: 3 })', worn: 0.35, crush: 1 },
  { key: "static", called: "Static", pace: 70, kit: "dusty", wall: 'supersaw({ octave: 3, open: 2600 })', worn: 0.65, crush: 3 },
];

export function composeWitchHouse(heard, seed = 1) {
  const id = `${heard.bars}/${heard.bpm.toFixed(1)}/${heard.places.hook.bar}/${heard.key.tonic}`;
  const rand = random(`producer/witch-house/${id}/${seed}`);
  const prod = PRODUCERS[(Math.max(1, Math.round(seed)) - 1) % PRODUCERS.length];
  const meter = heard.meter === 3 ? 3 : 4;
  const { bpm, each, eachName, herSpeed, up, key } = fitTempo(heard, rand, {
    low: 60, high: 82, target: prod.pace, firm: 18, pitch: -2,
  });

  const { places, sings } = heard;
  const hookBar = safeBar(heard, places.hook.bar, 6, each);
  const verseBar = safeBar(heard, places.verse.bar, 6, each);
  const otherBar = safeBar(heard, places.other.bar, 4, each);
  const quietBar = safeBar(heard, places.quiet.bar, 4, each);
  const introBar = safeBar(heard, places.start.bar, 4, each);
  const endBar = safeBar(heard, places.end.bar, 4, each);

  const hookWay = wayAt(heard, hookBar, 4, each);
  const verseWay = wayAt(heard, verseBar, 4, each);
  const otherWay = wayAt(heard, otherBar, 4, each);

  const total = targetBars(heard, bpm, meter, rand);
  const dropLen = total >= 36 ? 6 : 4;
  const title = `${prod.called.toLowerCase()} (witch house)`;

  const head = (heat) => [
    `// ${title}`,
    `const bpm = ${bpm}`,
    `const key = "${key}"`,
    ...(meter !== 4 ? [`const meter = ${meter}`] : []),
    `const heat = ${heat}`,
    `const hall = room({ seconds: 4.6, dark: 0.62 })`,
    `const delay = echo({ beats: 3/4, again: 0.44 })`,
  ].join("\n");

  const snareAt = meter === 3 ? "[4, 8]" : "[4, 12]";
  const heavyDrums = (busy = false, lvl = 0) => `const kit = drums("${prod.kit}")
  .kick(n => n === 0 || n === 6 || n === 10)
  .snare(${snareAt})
  .hat(${busy ? "n => n % 2 === 0 ? 0.7 : n > 11 ? roll(3) : 0" : "n => n % 4 === 0"})${lvl ? `\n  .level(${lvl})` : ""}`;

  const liveShadow = (way, lvl = 0) => `const way = [${way.join(", ")}]
const wall = ${prod.wall}
  .play(way.map(r => chord(r))).filter(0.55)${lvl ? `\n  .level(${lvl - 1})` : ""}
const low = reese({ open: 360, sub: 1 })
  .play(way.map(r => [hard(r), ${meter}]))${lvl ? `\n  .level(${lvl})` : ""}
function* haunt() { for (;;) {
  const d = song.voice.at(), sp = song.voice.speaks()
  const r = way[now.bar % 4]
  yield show(sp ? "echo" : "veil",
    sp && d ? [d + 4, 2] : [r + 7, 2]) } }
const ghost = witch({ octave: 4 }).play(haunt())
  .means("aches").level(${lvl - 3})`;

  const commits = [];
  const push = (bars, why, text, extra = {}) => commits.push({ bars, why, text, ...extra });

  // 1. Intro
  push(4, `${prod.called}: slowed tape in the cellar`, [
    head(0.28),
    stemLines({ sings, up, worn: prod.worn, crush: prod.crush, partAt: introBar, bars: 4, meter, bedFilter: "0.38", voiceLevel: -5.5, bedLevel: -7 }),
    `const wall = ${prod.wall}\n  .play([${verseWay.join(", ")}].map(r => chord(r)))\n  .filter(0.38).level(-6)`,
  ].join("\n\n"));

  // 2. Verse (~4 dB under drop)
  push(4, "her voice, pitched down into the room", [
    head(0.42),
    stemLines({ sings, up, worn: prod.worn, crush: prod.crush, partAt: verseBar, bars: 4, meter, bedFilter: "0.52", voiceLevel: -3.5, bedLevel: -5.5 }),
    heavyDrums(false, -5),
    liveShadow(verseWay, -5),
  ].join("\n\n"));

  // 3. HOLE 1
  push(1, "cut the drums, leave the echo", [
    head(0.20),
    stemLines({ sings, up, worn: prod.worn, crush: prod.crush, partAt: hookBar, bars: 1, meter, voiceMode: "hole", bedMode: sings ? "off" : "hole", voiceLevel: -6, bedLevel: -7 }),
    `hush(${Math.min(meter - 1, 2)})`,
  ].join("\n\n"));

  // 4. BLOW 1
  push(dropLen, "first drop: synth wall and booming snare", [
    head(0.84),
    stemLines({ sings, up, worn: prod.worn, crush: prod.crush, partAt: hookBar, bars: dropLen, meter, voiceLevel: -1, bedLevel: -2 }),
    heavyDrums(true, -1.5),
    liveShadow(hookWay, -1.5),
  ].join("\n\n"), { drop: true });

  // 5. Mirrors
  push(4, "mirrors: the tape turns backwards", [
    head(0.88),
    stemLines({ sings, up, worn: Math.min(0.8, prod.worn + 0.15), crush: Math.max(2, prod.crush), partAt: otherBar, bars: 4, meter, bedMode: "knife", trick: "mirrors", voiceLevel: -0.5, bedLevel: -1.5 }),
    heavyDrums(true, -1),
    liveShadow(otherWay, -1),
  ].join("\n\n"));

  // 6. Breakdown (~6-8 dB under drop)
  push(4, "quiet shrine: choir and breath", [
    head(0.28),
    stemLines({ sings, up, worn: prod.worn, crush: 1, partAt: quietBar, bars: 4, meter, bedFilter: "0.4", voiceLevel: -4.5, bedLevel: -6.5 }),
    `const loft = choir({ octave: 3, singers: 3 })\n  .play([${verseWay.join(", ")}].map(r => chord(r)))\n  .means("breathes").level(-6)`,
  ].join("\n\n"));

  // 7. HOLE 2
  push(1, "silence before the weight falls", [
    head(0.20),
    stemLines({ sings, up, worn: prod.worn, crush: prod.crush, partAt: hookBar, bars: 1, meter, voiceMode: "hole", bedMode: sings ? "off" : "hole", voiceLevel: -6.5, bedLevel: -7.5 }),
    `hush(${Math.min(meter - 1, 2)})`,
  ].join("\n\n"));

  // 8. BLOW 2 (CLIMAX — strictly loudest!)
  push(dropLen, "second drop: crushed bed and witch shadow", [
    head(1),
    stemLines({ sings, up, worn: Math.min(0.85, prod.worn + 0.2), crush: Math.max(2, prod.crush), partAt: hookBar, bars: dropLen, meter, voiceLevel: 1.2, bedLevel: 0.5 }),
    heavyDrums(true, 1.5),
    liveShadow(hookWay, 1.5),
  ].join("\n\n"), { drop: true });

  // 9. Outro
  push(4, "half-lit outro", [
    head(0.32),
    stemLines({ sings, up, worn: prod.worn, crush: 1, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.64 - 0.42 * t", voiceLevel: -5, bedLevel: -7 }),
    `const wall = ${prod.wall}\n  .play([${hookWay.join(", ")}].map(r => chord(r)))\n  .filter(t => 0.55 - 0.38 * t).level(-6)`,
  ].join("\n\n"));

  return {
    title,
    producer: prod.called,
    genre: "witch-house",
    bpm,
    each,
    eachName,
    herSpeed,
    up,
    key,
    commits,
    notes: `witch-house / ${prod.called} · ${bpm} bpm (${eachName} ${herSpeed.toFixed(2)}x), ${key} (up ${up >= 0 ? "+" : ""}${up}), kit ${prod.kit}, worn ${prod.worn}`,
  };
}
