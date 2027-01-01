// Black metal producer grammar: five raw/atmospheric producers (Trve, Atmospheric, DSBM, War, Melodic) at 148–196 bpm,
// with double-tracked tremolo guitars on the song's real chords, a living blast-beat drummer hearing `song.voice`, and cavernous choir/organ.

import { random } from "../../music/random.js";
import { fitTempo, safeBar, stemLines, targetBars, wayAt } from "../common.js";

const PRODUCERS = [
  { key: "trve", called: "Raw frost", pace: 176, kit: "blast", atmos: 'organ("full")', pitch: 0, room: 4.2 },
  { key: "atmo", called: "Atmospheric", pace: 162, kit: "hall", atmos: "choir({ octave: 3, singers: 3 })", pitch: 0, room: 5.0 },
  { key: "dsbm", called: "Cold dawn", pace: 150, kit: "room", atmos: "violin({ octave: 4 })", pitch: -1, room: 4.8 },
  { key: "war", called: "Iron blast", pace: 192, kit: "metal", atmos: 'haze("strings")', pitch: 0, room: 3.4 },
  { key: "melodic", called: "North wind", pace: 172, kit: "blast", atmos: "choir({ octave: 3, singers: 3 })", pitch: 1, room: 4.4 },
];

export function composeBlackMetal(heard, seed = 1) {
  const id = `${heard.bars}/${heard.bpm.toFixed(1)}/${heard.places.hook.bar}/${heard.key.tonic}`;
  const rand = random(`producer/black-metal/${id}/${seed}`);
  const prod = PRODUCERS[(Math.max(1, Math.round(seed)) - 1) % PRODUCERS.length];
  const meter = heard.meter === 3 ? 3 : 4;
  const { bpm, each, up, key } = fitTempo(heard, rand, {
    low: 146, high: 198, target: prod.pace, firm: 36, pitch: prod.pitch, factors: [1, 2, 0.5],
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

  const guitars = (way, full = true) => `const way = [${way.join(", ")}]
const riff = r => [[r, ${meter / 2}], [r + 4, ${meter / 2}]]
const gL = guitar("black", { octave: 3 })
  .play(way.flatMap(riff)).pick(4).pan(-0.65)${full ? "" : ".filter(0.55)"}
const gR = guitar("black", { octave: 3 })
  .play(way.flatMap(r =>
    [[r + 7, ${meter / 2}], [r + 4, ${meter / 2}]]))
  .pick(4).pan(0.65)${full ? `\nconst low = bass("pick", { octave: 2 })\n  .play(way.flatMap(r => Array(${meter}).fill([r, 1])))` : ""}`;

  // Living drummer: rides driving d-beat in verses and explodes into full blast beats on her hook!
  const liveBlasts = (blast = true) => `const rage = ${blast ? 1 : 0}
function* storm() { for (;;) {
  const i = 2 * now.beat, sp = song.voice.speaks()
  const full = rage && (heat > 0.8 || sp)
  yield show(full ? "blast" : "dbeat", full
    ? [{ kick: .9, snare: i%2?.9:0, ride: .7 }, 1/2]
    : [{ kick: i===0||i===3 ? .9 : 0,
      snare: i===2||i===6?.9:0, ride: .7 }, 1/2]) } }
const kit = drums("${prod.kit}").play(storm())`;

  const atmosLine = (way) => `const mist = ${prod.atmos}
  .play([${way.join(", ")}].map(r => chord(r))).level(-4)`;

  const commits = [];
  const push = (bars, why, text, extra = {}) => commits.push({ bars, why, text, ...extra });

  push(4, `${prod.called}: cold guitar over the song`, [
    head(0.34),
    stemLines({ sings, up, each, partAt: introBar, bars: 4, meter, bedFilter: "0.48" }),
    atmosLine(verseWay),
  ].join("\n\n"));

  push(dropLen, "d-beat verse: tremolo guitars enter", [
    head(0.46),
    stemLines({ sings, up, each, partAt: verseBar, bars: dropLen, meter, bedFilter: "0.68" }),
    guitars(verseWay, true),
    liveBlasts(false),
  ].join("\n\n"));

  push(1, "cut the storm before the hook", [
    head(0.32),
    stemLines({ sings, up, each, partAt: hookBar, bars: 1, meter, bedMode: sings ? "off" : "run", bedFilter: "0.4" }),
    `hush(${Math.min(meter - 1, 2)})`,
  ].join("\n\n"));

  push(dropLen, "blast beat drop: full wall of tremolo", [
    head(1),
    stemLines({ sings, up, each, partAt: hookBar, bars: dropLen, meter }),
    guitars(hookWay, true),
    liveBlasts(true),
    atmosLine(hookWay),
  ].join("\n\n"), { drop: true });

  push(4, "switch riff on the contrasting section", [
    head(0.95),
    stemLines({ sings, up, each, partAt: otherBar, bars: 4, meter }),
    guitars(otherWay, true),
    liveBlasts(true),
  ].join("\n\n"));

  push(dropLen, "acoustic breath in the nave", [
    head(0.32),
    stemLines({ sings, up, each, worn: 0.25, partAt: quietBar, bars: dropLen, meter, bedFilter: "0.46" }),
    atmosLine(verseWay),
  ].join("\n\n"));

  push(1, "hold the breath", [
    head(0.3),
    stemLines({ sings, up, each, partAt: hookBar, bars: 1, meter, bedMode: sings ? "off" : "run", bedFilter: "0.35" }),
    `hush(${Math.min(meter - 1, 2)})`,
  ].join("\n\n"));

  push(dropLen, "second storm: blasts and choir over her hook", [
    head(1),
    stemLines({ sings, up, each, partAt: hookBar, bars: dropLen, meter }),
    guitars(hookWay, true),
    liveBlasts(true),
    atmosLine(hookWay),
  ].join("\n\n"), { drop: true });

  push(4, "half-time march out", [
    head(0.62),
    stemLines({ sings, up, each, partAt: endBar, bars: 4, meter, bedFilter: "0.6" }),
    guitars(hookWay, false),
    liveBlasts(false),
  ].join("\n\n"));

  push(4, "frost settles", [
    head(0.36),
    stemLines({ sings, up, each, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.78 - 0.55 * t" }),
    atmosLine(hookWay),
  ].join("\n\n"));

  return {
    title,
    producer: prod.called,
    genre: "black-metal",
    bpm,
    each,
    up,
    key,
    commits,
    notes: `black-metal / ${prod.called} · ${bpm} bpm, ${key} (up ${up >= 0 ? "+" : ""}${up}), kit ${prod.kit}`,
  };
}
