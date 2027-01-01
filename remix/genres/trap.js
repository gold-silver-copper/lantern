// Trap producer grammar: five distinct producers (Atlanta, Plugg, Rage, Memphis, Cloud) at 128–154 bpm,
// with a living 808 following the song's real bass roots & vocal onsets, and a living hi-hat drummer rolling in her breath pockets.

import { random } from "../../music/random.js";
import { fitTempo, safeBar, stemLines, targetBars, wayAt } from "../common.js";

const PRODUCERS = [
  { key: "atlanta", called: "Atlanta", pace: 140, kit: "tight", color: 'bell("glass")', drive: 2.1, ring: 2.2, kick: "n => n === 0 || n === 6 || n === 10", pitch: 0 },
  { key: "plugg", called: "Plugg", pace: 134, kit: "machine", color: "piano({ octave: 5 })", drive: 1.7, ring: 2.5, kick: "n => n === 0 || n === 7 || n === 10", pitch: 0 },
  { key: "rage", called: "Rage", pace: 148, kit: "tight-heavy", color: "supersaw({ open: 2600 })", drive: 2.6, ring: 1.8, kick: "n => n === 0 || n === 6 || n === 11", pitch: 1 },
  { key: "memphis", called: "Memphis", pace: 132, kit: "dusty", color: 'bell("dark")', drive: 2.4, ring: 2.0, kick: "n => n === 0 || n === 3 || n === 10", pitch: -1 },
  { key: "cloud", called: "Cloud", pace: 136, kit: "wide", color: 'haze("strings")', drive: 1.6, ring: 2.8, kick: "n => n === 0 || n === 10", pitch: -1 },
];

export function composeTrap(heard, seed = 1) {
  const id = `${heard.bars}/${heard.bpm.toFixed(1)}/${heard.places.hook.bar}/${heard.key.tonic}`;
  const rand = random(`producer/trap/${id}/${seed}`);
  const prod = PRODUCERS[(Math.max(1, Math.round(seed)) - 1) % PRODUCERS.length];
  const meter = heard.meter === 3 ? 3 : 4;
  const { bpm, each, up, key } = fitTempo(heard, rand, {
    low: 126, high: 156, target: prod.pace, firm: 32, pitch: prod.pitch, factors: [1, 2, 0.5],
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

  const title = `${prod.called.toLowerCase()} (trap)`;
  const head = (heat) => [
    `// ${title}`,
    `const bpm = ${bpm}`,
    `const key = "${key}"`,
    ...(meter !== 4 ? [`const meter = ${meter}`] : []),
    `const heat = ${heat}`,
    `const hall = room({ seconds: ${prod.key === "cloud" ? 4.2 : 2.4}, dark: 0.52 })`,
    `const delay = echo({ beats: 3/4, again: 0.36 })`,
  ].join("\n");

  const snareAt = meter === 3 ? "[4, 8]" : "[8]";
  const liveDrums = (wild = 1) => `const rolls = ${wild > 1 ? 4 : 3}
const kit = drums("${prod.kit}")
  .kick(${prod.kick})
  .clap(${snareAt}).snare(${snareAt})
function* hats() { for (;;) {
  const gap = song.voice.since() > 1, b = now.beat
  const fast = gap && b >= ${meter - 1}
  yield show(fast ? "roll" : "tick",
    fast ? [{ hat: roll(rolls) }, 1/2]
    : [{ hat: b % 1 === 0 ? 0.9 : 0.55 }, 1/2]) } }
const tops = drums("${prod.kit}")
  .play(hats()).level(-2)`;

  const live808 = (way, slides = true) => `const way = [${way.join(", ")}], glide = ${slides ? 1 : 0}
function* low808() { for (;;) {
  const r = way[now.bar % 4], sp = song.voice.speaks()
  const b = now.beat
  yield b === 0 ? [hard(r), 3/2]
    : b === 1.5 ? [sp && glide ? slide(r + 7) : r, 1]
    : b === 2.5 ? [sp ? r + 4 : rest, 1/2]
    : [r, ${meter === 3 ? "1/2" : "1"}] } }
const low = sub808({ drive: ${prod.drive}, ring: ${prod.ring} })
  .play(low808())`;

  const colorVoice = (way) => prod.key === "rage" || prod.key === "cloud"
    ? `const air = ${prod.color}
  .play([${way.join(", ")}].map(r => chord(r))).level(-5)`
    : `function* answer() { for (;;) {
  const d = song.voice.at()
  const gap = song.voice.since() > 1
  yield gap && d ? [d + 4, 1] : [rest, 1] } }
const air = ${prod.color}
  .play(answer()).level(-4)`;

  const commits = [];
  const push = (bars, why, text, extra = {}) => commits.push({ bars, why, text, ...extra });

  push(4, `${prod.called}: let the tape breathe`, [
    head(0.42),
    stemLines({ sings, up, each, worn: prod.key === "memphis" ? 0.3 : 0, partAt: introBar, bars: 4, meter, bedFilter: "0.48" }),
    colorVoice(verseWay),
  ].join("\n\n"));

  push(dropLen, "verse: crisp hats, pocket for her voice", [
    head(0.56),
    stemLines({ sings, up, each, partAt: verseBar, bars: dropLen, meter, bedFilter: "0.7" }),
    liveDrums(1),
    live808(verseWay, false),
  ].join("\n\n"));

  push(1, "drop the drums before the hook", [
    head(0.38),
    stemLines({ sings, up, each, partAt: hookBar, bars: 1, meter, bedMode: sings ? "off" : "run", bedFilter: "0.38" }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  push(dropLen, "hook drop: sliding 808 and rolling hats", [
    head(1),
    stemLines({ sings, up, each, partAt: hookBar, bars: dropLen, meter }),
    liveDrums(2),
    live808(hookWay, true),
    colorVoice(hookWay),
  ].join("\n\n"), { drop: true });

  push(4, "switch the pocket, chop the bed", [
    head(0.95),
    stemLines({ sings, up, each, partAt: otherBar, bars: 4, meter, bedMode: "knife", trick: "staggers" }),
    liveDrums(2),
    live808(otherWay, true),
    colorVoice(otherWay),
  ].join("\n\n"));

  push(4, "half-time bridge, dark room", [
    head(0.44),
    stemLines({ sings, up, each, worn: 0.35, partAt: quietBar, bars: 4, meter, bedMode: "half", bedFilter: "0.48" }),
    colorVoice(verseWay),
  ].join("\n\n"));

  push(1, "breath before the second drop", [
    head(0.38),
    stemLines({ sings, up, each, partAt: hookBar, bars: 1, meter, bedMode: sings ? "off" : "run", bedFilter: "0.35" }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  push(dropLen, "second drop: double rolls, full hook", [
    head(1),
    stemLines({ sings, up, each, partAt: hookBar, bars: dropLen, meter, voiceMode: sings && rand.chance(0.35) ? "chop" : "run" }),
    liveDrums(3),
    live808(hookWay, true),
    colorVoice(hookWay),
  ].join("\n\n"), { drop: true });

  push(4, "strip the 808, ride out", [
    head(0.52),
    stemLines({ sings, up, each, partAt: endBar, bars: 4, meter, bedFilter: "0.62" }),
    liveDrums(1),
  ].join("\n\n"));

  push(4, "fade into the room", [
    head(0.36),
    stemLines({ sings, up, each, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.75 - 0.5 * t" }),
  ].join("\n\n"));

  return {
    title,
    producer: prod.called,
    genre: "trap",
    bpm,
    each,
    up,
    key,
    commits,
    notes: `trap / ${prod.called} · ${bpm} bpm, ${key} (up ${up >= 0 ? "+" : ""}${up}), kit ${prod.kit}`,
  };
}
