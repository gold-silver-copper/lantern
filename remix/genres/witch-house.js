// Witch house producer grammar: five dark slow producers (Shrine, Velvet, Static, Crypt, Haze) at 68–94 bpm,
// with pitched-down worn tape, towering synth walls, cavernous drums, and living witch/choir shadows hearing `song.voice`.

import { random } from "../../music/random.js";
import { fitTempo, safeBar, stemLines, targetBars, wayAt } from "../common.js";

const PRODUCERS = [
  { key: "shrine", called: "Shrine", pace: 76, kit: "dusty", wall: "supersaw({ open: 1600 })", pitch: -2, worn: 0.45, crush: 1 },
  { key: "velvet", called: "Velvet", pace: 82, kit: "cellar", wall: 'haze("strings")', pitch: -1, worn: 0.35, crush: 1 },
  { key: "static", called: "Static", pace: 88, kit: "heavy", wall: "reese({ open: 520, drive: 2.8 })", pitch: -2, worn: 0.6, crush: 3 },
  { key: "crypt", called: "Crypt", pace: 72, kit: "hall", wall: 'organ("full")', pitch: -3, worn: 0.5, crush: 2 },
  { key: "haze", called: "Haze", pace: 80, kit: "room", wall: "supersaw({ open: 1200 })", pitch: -2, worn: 0.55, crush: 2 },
];

export function composeWitchHouse(heard, seed = 1) {
  const id = `${heard.bars}/${heard.bpm.toFixed(1)}/${heard.places.hook.bar}/${heard.key.tonic}`;
  const rand = random(`producer/witch-house/${id}/${seed}`);
  const prod = PRODUCERS[(Math.max(1, Math.round(seed)) - 1) % PRODUCERS.length];
  const meter = heard.meter === 3 ? 3 : 4;
  const { bpm, each, up, key } = fitTempo(heard, rand, {
    low: 68, high: 96, target: prod.pace, firm: 26, pitch: prod.pitch, factors: [0.5, 1],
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
  const dropLen = total >= 40 ? 4 : 4;

  const title = `${prod.called.toLowerCase()} (witch house)`;
  const head = (heat) => [
    `// ${title}`,
    `const bpm = ${bpm}`,
    `const key = "${key}"`,
    ...(meter !== 4 ? [`const meter = ${meter}`] : []),
    `const heat = ${heat}`,
    `const hall = room({ seconds: 4.8, dark: 0.62 })`,
    `const delay = echo({ beats: 3/4, again: 0.46 })`,
  ].join("\n");

  const snareAt = meter === 3 ? "[4, 8]" : "[4, 12]";
  const heavyDrums = (busy = false) => `const kit = drums("${prod.kit}")
  .kick(n => n === 0 || n === 6 || n === 10)
  .snare(${snareAt})
  .hat(${busy ? "n => n % 2 === 0 ? 0.7 : n > 11 ? roll(3) : 0" : "n => n % 4 === 0"})`;

  const liveShadow = (way) => `const way = [${way.join(", ")}]
const wall = ${prod.wall}
  .play(way.map(r => chord(r))).filter(0.55)
const low = reese({ open: 360, sub: 1 })
  .play(way.map(r => [hard(r), ${meter}]))
function* haunt() { for (;;) {
  const d = song.voice.at(), sp = song.voice.speaks()
  const r = way[now.bar % 4]
  yield show(sp ? "echo" : "veil",
    sp && d ? [d + 4, 2] : [r + 7, 2]) } }
const ghost = witch({ octave: 4 }).play(haunt())
  .means("aches").level(-3)`;

  const commits = [];
  const push = (bars, why, text, extra = {}) => commits.push({ bars, why, text, ...extra });

  push(4, `${prod.called}: slowed tape in the cellar`, [
    head(0.42),
    stemLines({ sings, up, each, worn: prod.worn, crush: prod.crush, partAt: introBar, bars: 4, meter, bedFilter: "0.42" }),
    `const wall = ${prod.wall}\n  .play([${verseWay.join(", ")}].map(r => chord(r)))\n  .filter(0.42)`,
  ].join("\n\n"));

  push(4, "her voice, pitched down into the room", [
    head(0.54),
    stemLines({ sings, up, each, worn: prod.worn, crush: prod.crush, partAt: verseBar, bars: 4, meter, bedFilter: "0.55" }),
    heavyDrums(false),
    liveShadow(verseWay),
  ].join("\n\n"));

  push(1, "cut the drums, leave the echo", [
    head(0.38),
    stemLines({ sings, up, each, worn: prod.worn, crush: prod.crush, partAt: hookBar, bars: 1, meter, bedMode: sings ? "off" : "run", bedFilter: "0.35" }),
    `hush(${Math.min(meter - 1, 2)})`,
  ].join("\n\n"));

  push(dropLen, "first drop: synth wall and booming snare", [
    head(1),
    stemLines({ sings, up, each, worn: prod.worn, crush: prod.crush, partAt: hookBar, bars: dropLen, meter }),
    heavyDrums(true),
    liveShadow(hookWay),
  ].join("\n\n"), { drop: true });

  push(4, "mirrors: the tape turns backwards", [
    head(0.92),
    stemLines({ sings, up, each, worn: Math.min(0.8, prod.worn + 0.15), crush: Math.max(2, prod.crush), partAt: otherBar, bars: 4, meter, bedMode: "knife", trick: "mirrors" }),
    heavyDrums(true),
    liveShadow(otherWay),
  ].join("\n\n"));

  push(4, "quiet shrine: choir and breath", [
    head(0.42),
    stemLines({ sings, up, each, worn: prod.worn, crush: 1, partAt: quietBar, bars: 4, meter, bedFilter: "0.42" }),
    `const loft = choir({ octave: 3, singers: 3 })\n  .play([${verseWay.join(", ")}].map(r => chord(r)))\n  .means("breathes")`,
  ].join("\n\n"));

  push(1, "silence before the weight falls", [
    head(0.36),
    stemLines({ sings, up, each, worn: prod.worn, crush: prod.crush, partAt: hookBar, bars: 1, meter, bedMode: sings ? "off" : "run", bedFilter: "0.3" }),
    `hush(${Math.min(meter - 1, 2)})`,
  ].join("\n\n"));

  push(dropLen, "second drop: crushed bed and witch shadow", [
    head(1),
    stemLines({ sings, up, each, worn: Math.min(0.85, prod.worn + 0.2), crush: Math.max(2, prod.crush), partAt: hookBar, bars: dropLen, meter }),
    heavyDrums(true),
    liveShadow(hookWay),
  ].join("\n\n"), { drop: true });

  push(4, "half-lit outro", [
    head(0.48),
    stemLines({ sings, up, each, worn: prod.worn, crush: 1, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.7 - 0.45 * t" }),
    `const wall = ${prod.wall}\n  .play([${hookWay.join(", ")}].map(r => chord(r)))\n  .filter(t => 0.6 - 0.4 * t)`,
  ].join("\n\n"));

  return {
    title,
    producer: prod.called,
    genre: "witch-house",
    bpm,
    each,
    up,
    key,
    commits,
    notes: `witch-house / ${prod.called} · ${bpm} bpm, ${key} (up ${up >= 0 ? "+" : ""}${up}), kit ${prod.kit}, worn ${prod.worn}`,
  };
}
