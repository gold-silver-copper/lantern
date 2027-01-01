// Black-metal producer grammar: 142–198 bpm, rational cross-metres keeping her voice natural,
// wide contrast between sparse cold verses/acoustic nave and twin-panned tremolo blast-beat drops.

import { random } from "../../music/random.js";
import { fitTempo, safeBar, stemLines, targetBars, wayAt } from "../common.js";

const PRODUCERS = [
  { key: "raw", called: "Raw frost", pace: 178, kit: "blast", atmos: 'choir({ octave: 3, singers: 3 })', room: 3.4 },
  { key: "atmos", called: "Atmos", pace: 162, kit: "metal", atmos: 'haze("strings")', room: 4.8 },
  { key: "symph", called: "Symphonic", pace: 170, kit: "blast", atmos: 'organ("full", { octave: 3 })', room: 4.2 },
  { key: "gaze", called: "Blackgaze", pace: 156, kit: "room", atmos: 'strings("violin", { octave: 4 })', room: 5.0 },
];

export function composeBlackMetal(heard, seed = 1) {
  const id = `${heard.bars}/${heard.bpm.toFixed(1)}/${heard.places.hook.bar}/${heard.key.tonic}`;
  const rand = random(`producer/black-metal/${id}/${seed}`);
  const prod = PRODUCERS[(Math.max(1, Math.round(seed)) - 1) % PRODUCERS.length];
  const meter = heard.meter === 3 ? 3 : 4;
  const { bpm, each, eachName, herSpeed, up, key } = fitTempo(heard, rand, {
    low: 142, high: 198, target: prod.pace, firm: 32,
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
  const dropLen = total >= 52 ? 8 : 4;
  const title = `${prod.called.toLowerCase()} (black metal)`;

  const head = (heat) => [
    `// ${title}`,
    `const bpm = ${bpm}`,
    `const key = "${key}"`,
    ...(meter !== 4 ? [`const meter = ${meter}`] : []),
    `const heat = ${heat}`,
    `const hall = room({ seconds: ${prod.room}, dark: 0.56 })`,
    `const delay = echo({ beats: 3/4, again: 0.34 })`,
  ].join("\n");

  // Verse uses ONE dark filtered guitar (-6 dB); drops unleash dual-panned stereo tremolo + pick bass!
  const guitars = (way, full = true, lvl = 0) => full
    ? `const way = [${way.join(", ")}]
const riff = r => [[r, ${meter / 2}], [r + 4, ${meter / 2}]]
const gL = guitar("black", { octave: 3 })
  .play(way.flatMap(riff)).pick(4).pan(-0.68)${lvl ? `\n  .level(${lvl})` : ""}
const gR = guitar("black", { octave: 3 })
  .play(way.flatMap(r =>
    [[r + 7, ${meter / 2}], [r + 4, ${meter / 2}]]))
  .pick(4).pan(0.68)${lvl ? `\n  .level(${lvl})` : ""}
const low = bass("pick", { octave: 2 })
  .play(way.flatMap(r => Array(${meter}).fill([r, 1])))${lvl ? `\n  .level(${lvl})` : ""}`
    : `const way = [${way.join(", ")}]
const riff = r => [[r, ${meter / 2}], [r + 4, ${meter / 2}]]
const gL = guitar("black", { octave: 3 })
  .play(way.flatMap(riff)).pick(2)
  .filter(0.68).level(-2)
const low = bass("pick", { octave: 2 })
  .play(way.flatMap(r => Array(${meter}).fill([r, 1])))
  .level(-3.5)`;

  // Living drummer: sparse d-beat in verses, exploding into full blast beats on her hook!
  const liveBlasts = (blast = true, lvl = 0) => `const rage = ${blast ? 1 : 0}
function* storm() { for (;;) {
  const i = 2 * now.beat, sp = song.voice.speaks()
  const full = rage && (heat > 0.78 || sp)
  yield show(full ? "blast" : "dbeat", full
    ? [{ kick: .95, snare: i%2?.9:0, ride: .7 }, 1/2]
    : [{ kick: i===0||i===3 ? .75 : 0,
      snare: i%4===2?.72:0, ride: .55 }, 1/2]) } }
const kit = drums("${prod.kit}").play(storm())${lvl ? `\n  .level(${lvl})` : ""}`;

  const atmosLine = (way, lvl = -5) => `const mist = ${prod.atmos}
  .play([${way.join(", ")}].map(r => chord(r))).level(${lvl})`;

  const commits = [];
  const push = (bars, why, text, extra = {}) => commits.push({ bars, why, text, ...extra });

  // 1. Cold quiet intro
  push(4, `${prod.called}: cold guitar over the song`, [
    head(0.26),
    stemLines({ sings, up, partAt: introBar, bars: 4, meter, bedFilter: "0.4", voiceLevel: -6, bedLevel: -7.5 }),
    atmosLine(verseWay, -7),
  ].join("\n\n"));

  // 2. Sparse d-beat verse (~4.5 dB under drop!)
  push(dropLen, "d-beat verse: lone guitar and cold room", [
    head(0.52),
    stemLines({ sings, up, partAt: verseBar, bars: dropLen, meter, bedFilter: "0.68", voiceLevel: -2, bedLevel: -4 }),
    guitars(verseWay, false),
    liveBlasts(false, -2),
  ].join("\n\n"));

  // 3. HOLE 1: dead silence before the blast storm!
  push(1, "cut the storm before the hook", [
    head(0.20),
    stemLines({ sings, up, partAt: hookBar, bars: 1, meter, voiceMode: "hole", bedMode: sings ? "off" : "hole", voiceLevel: -6.5, bedLevel: -7.5 }),
    `hush(${Math.min(meter - 1, 2)})`,
  ].join("\n\n"));

  // 4. BLOW 1: Dual tremolo guitars + blast beats + bass
  push(dropLen, "blast beat drop: full wall of tremolo", [
    head(0.86),
    stemLines({ sings, up, partAt: hookBar, bars: dropLen, meter, voiceLevel: -0.5, bedLevel: -1.5 }),
    guitars(hookWay, true, -0.5),
    liveBlasts(true, -0.5),
    atmosLine(hookWay, -4.5),
  ].join("\n\n"), { drop: true });

  // 5. Contrasting section riff
  push(4, "switch riff on the contrasting section", [
    head(0.88),
    stemLines({ sings, up, partAt: otherBar, bars: 4, meter, voiceLevel: -0.5, bedLevel: -1.5 }),
    guitars(otherWay, true, -1),
    liveBlasts(true, -1),
  ].join("\n\n"));

  // 6. Quiet nave breakdown (~7 dB under drop!)
  push(dropLen, "acoustic breath in the nave", [
    head(0.26),
    stemLines({ sings, up, worn: 0.25, partAt: quietBar, bars: dropLen, meter, bedFilter: "0.4", voiceLevel: -5.5, bedLevel: -7.5 }),
    atmosLine(verseWay, -7),
  ].join("\n\n"));

  // 7. HOLE 2
  push(1, "hold the breath", [
    head(0.20),
    stemLines({ sings, up, partAt: hookBar, bars: 1, meter, voiceMode: "hole", bedMode: sings ? "off" : "hole", voiceLevel: -6.5, bedLevel: -7.5 }),
    `hush(${Math.min(meter - 1, 2)})`,
  ].join("\n\n"));

  // 8. BLOW 2 (CLIMAX — strictly the loudest storm!)
  push(dropLen, "second storm: blasts and choir over her hook", [
    head(1),
    stemLines({ sings, up, partAt: hookBar, bars: dropLen, meter, voiceLevel: 1.5, bedLevel: 1 }),
    guitars(hookWay, true, 2),
    liveBlasts(true, 2),
    atmosLine(hookWay, -1.5),
  ].join("\n\n"), { drop: true });

  // 9. Half-time march out & frost outro
  push(4, "half-time march out", [
    head(0.45),
    stemLines({ sings, up, partAt: endBar, bars: 4, meter, bedFilter: "0.52", voiceLevel: -4, bedLevel: -6 }),
    guitars(hookWay, false),
    liveBlasts(false, -5.5),
  ].join("\n\n"));

  push(4, "frost settles", [
    head(0.26),
    stemLines({ sings, up, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.65 - 0.48 * t", voiceLevel: -6, bedLevel: -7.5 }),
    atmosLine(hookWay, -7),
  ].join("\n\n"));

  return {
    title,
    producer: prod.called,
    genre: "black-metal",
    bpm,
    each,
    eachName,
    herSpeed,
    up,
    key,
    commits,
    notes: `black-metal / ${prod.called} · ${bpm} bpm (${eachName} ${herSpeed.toFixed(2)}x), ${key} (up ${up >= 0 ? "+" : ""}${up}), kit ${prod.kit}`,
  };
}
