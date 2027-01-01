// Trap producer grammar: 122–162 bpm, rational cross-metres keeping her voice natural,
// sliding sub808 following her chord roots, living hi-hat rolls & 808 glides responding to `song.voice`.

import { random } from "../../music/random.js";
import { fitTempo, safeBar, stemLines, targetBars, wayAt } from "../common.js";

const PRODUCERS = [
  { key: "atlanta", called: "Atlanta", pace: 140, kit: "tight", sub: "sub808({ drive: 2.0, ring: 2.6 })", color: 'bell("glass", { octave: 5 })' },
  { key: "phonk", called: "Phonk", pace: 132, kit: "dusty", sub: "sub808({ drive: 2.5, ring: 2.2 })", color: 'organ("reed", { octave: 4 })' },
  { key: "rage", called: "Rage", pace: 154, kit: "heavy", sub: "sub808({ drive: 2.6, ring: 2.0 })", color: 'supersaw({ octave: 4 })' },
  { key: "cloud", called: "Cloud", pace: 128, kit: "machine", sub: "sub808({ drive: 1.7, ring: 3.0 })", color: 'haze("strings")' },
];

export function composeTrap(heard, seed = 1) {
  const id = `${heard.bars}/${heard.bpm.toFixed(1)}/${heard.places.hook.bar}/${heard.key.tonic}`;
  const rand = random(`producer/trap/${id}/${seed}`);
  const prod = PRODUCERS[(Math.max(1, Math.round(seed)) - 1) % PRODUCERS.length];
  const meter = heard.meter === 3 ? 3 : 4;
  const { bpm, each, eachName, herSpeed, up, key } = fitTempo(heard, rand, {
    low: 122, high: 162, target: prod.pace, firm: 26,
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
  const title = `${prod.called.toLowerCase()} (trap)`;

  const head = (heat) => [
    `// ${title}`,
    `const bpm = ${bpm}`,
    `const key = "${key}"`,
    ...(meter !== 4 ? [`const meter = ${meter}`] : []),
    `const heat = ${heat}`,
    `const hall = room({ seconds: 2.4, dark: 0.48 })`,
    `const delay = echo({ beats: 3/4, again: 0.36 })`,
  ].join("\n");

  const snareAt = meter === 3 ? "[6]" : "[8]";
  const trapDrums = (rollGear = 2, lvl = 0) => `const gear = ${rollGear}
const kit = drums("${prod.kit}")
  .kick(n => n === 0 || n === 6
    || (n === 10 && gear > 1))
  .snare(${snareAt})
  .clap(${snareAt})${lvl ? `.level(${lvl})` : ""}
function* hats() { for (;;) {
  const i = 2 * now.beat, sp = song.voice.speaks()
  const wild = !sp && i > ${meter === 3 ? 3 : 4}
  yield show(wild ? "roll" : "tick",
    [{ hat: wild ? roll(gear + (now.bar % 2)) : .72 },
      1/2])
} }
const tops = drums("${prod.kit}").play(hats())${lvl ? `\n  .level(${lvl})` : ""}`;

  const live808 = (way, glides = true, lvl = 0) => `const way = [${way.join(", ")}], gl = ${glides ? 1 : 0}
function* sub() { for (;;) {
  const r = way[now.bar % 4], sp = song.voice.speaks()
  yield now.beat === 0 ? [hard(r), 1.5]
    : now.beat === 1.5 ? [r, 1.5]
    : gl && sp ? [slide(r + 7), 1] : [r, 1] } }
const low = ${prod.sub}
  .play(sub())${lvl ? `\n  .level(${lvl})` : ""}`;

  const colorVoice = (way, lvl = -4) => `const tint = ${prod.color}
  .play([${way.join(", ")}].map(r => [r + 4, ${meter}]))
  .level(${lvl})`;

  const commits = [];
  const push = (bars, why, text, extra = {}) => commits.push({ bars, why, text, ...extra });

  // 1. Intro
  push(4, `${prod.called}: let the tape breathe`, [
    head(0.28),
    stemLines({ sings, up, partAt: introBar, bars: 4, meter, bedFilter: "0.42", voiceLevel: -5.5, bedLevel: -7 }),
  ].join("\n\n"));

  // 2. Verse (~4 dB under drop)
  push(dropLen, "verse: crisp hats, pocket for her voice", [
    head(0.42),
    stemLines({ sings, up, partAt: verseBar, bars: dropLen, meter, bedFilter: "0.58", voiceLevel: -3.5, bedLevel: -5.5 }),
    trapDrums(1, -5),
    live808(verseWay, false, -5.5),
  ].join("\n\n"));

  // 3. Pre-drop HOLE (>= 10 dB under drop)
  push(1, "drop the drums before the hook", [
    head(0.20),
    stemLines({ sings, up, partAt: hookBar, bars: 1, meter, voiceMode: "hole", bedMode: sings ? "off" : "hole", voiceLevel: -6, bedLevel: -7 }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  // 4. BLOW 1
  push(dropLen, "hook drop: sliding 808 and rolling hats", [
    head(0.84),
    stemLines({ sings, up, partAt: hookBar, bars: dropLen, meter, voiceLevel: -1, bedLevel: -2 }),
    trapDrums(2, -1.5),
    live808(hookWay, true, -1.5),
    colorVoice(hookWay, -5),
  ].join("\n\n"), { drop: true });

  // 5. Switch up
  push(4, "switch the pocket, chop the bed", [
    head(0.88),
    stemLines({ sings, up, partAt: otherBar, bars: 4, meter, bedMode: "knife", trick: "staggers", voiceLevel: -0.5, bedLevel: -1.5 }),
    trapDrums(3, -1),
    live808(otherWay, true, -1),
  ].join("\n\n"));

  // 6. Breakdown (~6-8 dB under drop)
  push(4, "half-time bridge, dark room", [
    head(0.30),
    stemLines({ sings, up, worn: 0.25, partAt: quietBar, bars: 4, meter, bedMode: "half", bedFilter: "0.46", voiceLevel: -4.5, bedLevel: -6.5 }),
    colorVoice(verseWay, -6),
  ].join("\n\n"));

  // 7. HOLE 2
  push(1, "breath before the second drop", [
    head(0.20),
    stemLines({ sings, up, partAt: hookBar, bars: 1, meter, voiceMode: "hole", bedMode: sings ? "off" : "hole", voiceLevel: -6.5, bedLevel: -7.5 }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  // 8. BLOW 2 (CLIMAX — strictly loudest!)
  push(dropLen, "second drop: double rolls, full hook", [
    head(1),
    stemLines({ sings, up, partAt: hookBar, bars: dropLen, meter, voiceMode: sings && prod.key === "phonk" ? "chop" : "run", voiceLevel: 1.2, bedLevel: 0.5 }),
    trapDrums(3, 1.5),
    live808(hookWay, true, 1.5),
    colorVoice(hookWay, -2),
  ].join("\n\n"), { drop: true });

  // 9. Ride out & fade
  push(4, "strip the 808, ride out", [
    head(0.45),
    stemLines({ sings, up, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.72 - 0.35 * t", voiceLevel: -3.5, bedLevel: -5.5 }),
    trapDrums(1, -5),
  ].join("\n\n"));

  push(4, "fade into the room", [
    head(0.28),
    stemLines({ sings, up, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.58 - 0.4 * t", voiceLevel: -5.5, bedLevel: -7 }),
  ].join("\n\n"));

  return {
    title,
    producer: prod.called,
    genre: "trap",
    bpm,
    each,
    eachName,
    herSpeed,
    up,
    key,
    commits,
    notes: `trap / ${prod.called} · ${bpm} bpm (${eachName} ${herSpeed.toFixed(2)}x), ${key} (up ${up >= 0 ? "+" : ""}${up}), kit ${prod.kit}`,
  };
}
