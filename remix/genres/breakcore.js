// Breakcore producer grammar: brings amenable's nine producers, knife tricks, two contrasting breaks,
// and living break/808 generators listening to `song.voice` into an honest, live-editable Muzyka program.

import { random } from "../../music/random.js";
import { MAKERS } from "../makers.js";
const ORDER = Object.keys(MAKERS);
import { TRICKS } from "../knife.js";
import { fitTempo, safeBar, stemLines, targetBars, wayAt } from "../common.js";

const BREAK_PATTERNS = {
  funk: { kick: "[0, 2, 10, 11, 16, 18, 26]", snare: "[4, 12, 20, 30]", ghost: "[7, 9, 15, 17, 23, 25]", top: "ride", topFn: "n => !(n & 1)" },
  roller: { kick: "[0, 10, 16, 26]", snare: "[4, 12, 20, 28]", ghost: "[7, 9, 15, 23, 25]", top: "hat", topFn: "n => !(n & 1)" },
  twostep: { kick: "[0, 10, 16, 24]", snare: "[4, 12, 20, 28]", ghost: "[7, 15, 23, 30]", top: "hat", topFn: "n => n % 2 === 0" },
  shuffle: { kick: "[0, 6, 10, 16, 22, 26]", snare: "[4, 12, 20, 28]", ghost: "[7, 15, 23, 31]", top: "ride", topFn: "n => !(n & 1)" },
  stepper: { kick: "[0, 4, 8, 12, 16, 20, 24, 28]", snare: "[4, 12, 20, 28]", ghost: "[7, 15, 23, 31]", top: "hat", topFn: "n => n % 2 === 0" },
  blast: { kick: "[0, 2, 6, 10, 14, 16, 18, 22, 26, 30]", snare: "[4, 12, 20, 28, 30]", ghost: "[7, 9, 15, 23]", top: "hat", topFn: "n => true" },
  broken: { kick: "[0, 3, 10, 14, 16, 19, 26]", snare: "[4, 11, 20, 29]", ghost: "[7, 15, 23, 25]", top: "ride", topFn: "n => n % 2 === 0" },
  footwork: { kick: "[0, 3, 6, 12, 16, 19, 22, 28]", snare: "[4, 10, 20, 26]", ghost: "[7, 15, 23, 30]", top: "hat", topFn: "n => !(n & 1)" },
  gallop: { kick: "[0, 3, 6, 10, 16, 19, 22, 26]", snare: "[4, 12, 20, 28]", ghost: "[7, 15, 23, 31]", top: "ride", topFn: "n => !(n & 1)" },
  march: { kick: "[0, 8, 16, 24]", snare: "[4, 12, 14, 20, 28, 30]", ghost: "[2, 6, 10, 18, 22, 26]", top: "hat", topFn: "n => !(n & 1)" },
  halfstep: { kick: "[0, 10, 16, 26]", snare: "[8, 24]", ghost: "[4, 12, 20, 28]", top: "ride", topFn: "n => n % 2 === 0" },
  tresillo: { kick: "[0, 6, 12, 16, 22, 28]", snare: "[4, 12, 20, 28]", ghost: "[7, 15, 23, 31]", top: "hat", topFn: "n => !(n & 1)" },
  tribal: { kick: "[0, 6, 10, 14, 16, 22, 26]", snare: "[4, 12, 20, 28]", ghost: "[2, 9, 18, 25]", top: "hat", topFn: "n => n % 2 === 0" },
  train: { kick: "[0, 8, 10, 16, 24, 26]", snare: "[4, 12, 20, 28]", ghost: "[2, 6, 14, 18, 22, 30]", top: "ride", topFn: "n => !(n & 1)" },
  threes: { kick: "[0, 6, 12, 18, 24, 30]", snare: "[4, 12, 20, 28]", ghost: "[7, 15, 23, 31]", top: "hat", topFn: "n => n % 3 === 0" },
};

const VALID_KITS = new Set(["break", "studio", "room", "wood", "steel", "tight-heavy", "cellar", "metal", "dub", "dusty", "gabber", "blast", "press", "tight", "machine", "wide", "heavy", "march", "hand", "hall"]);
const pickKit = (rand, list, fallback = "break") => {
  const ok = (list ?? []).filter((k) => VALID_KITS.has(k));
  return rand.pick(ok.length ? ok : [fallback]);
};

function recordBreak(name, kit, pat, recBpm) {
  const p = BREAK_PATTERNS[pat] ?? BREAK_PATTERNS.funk;
  return `const ${name} = drums("${kit}")
  .${p.top}(${p.topFn})
  .kick(${p.kick})
  .snare(${p.snare})
  .ghost(${p.ghost})
  .record(${recBpm})`;
}

export function composeBreakcore(heard, seed = 1) {
  const id = `${heard.bars}/${heard.bpm.toFixed(1)}/${heard.places.hook.bar}/${heard.key.tonic}`;
  const rand = random(`producer/breakcore/${id}/${seed}`);
  const makerKey = ORDER[(Math.max(1, Math.round(seed)) - 1) % ORDER.length];
  const maker = MAKERS[makerKey];
  const meter = heard.meter === 3 ? 3 : 4;
  const many = 2 * meter;

  const { bpm, each, eachName, herSpeed, up, key } = fitTempo(heard, rand, {
    low: 160, high: 206, target: maker.pace, firm: maker.firm, pitch: maker.pitch,
  });
  const worn = makerKey === "melt" ? 0.55 : makerKey === "rust" ? 0.35 : rand.chance(0.25) ? 0.2 : 0;
  const crush = makerKey === "robot" ? 2 : makerKey === "melt" ? 2 : 1;

  const kit1 = pickKit(rand, maker.kits, "break");
  const kit2 = pickKit(rand, maker.kits.filter((k) => k !== kit1), "steel");
  const pat1 = rand.pick(maker.beats);
  const pat2 = rand.pick(maker.beats.filter((b) => b !== pat1).length ? maker.beats.filter((b) => b !== pat1) : maker.beats);
  const rec1 = Math.round(bpm * rand.between(0.76, 0.84));
  const rec2 = Math.round(bpm * rand.between(0.78, 0.88));
  const snare = 2;
  const tricks = rand.shuffle(TRICKS);
  const [trickA, trickB, trickC] = tricks;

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

  const bassKind = makerKey === "rust" || makerKey === "melt" ? `reese({ open: 440, sub: 1 })`
    : makerKey === "jungle" || makerKey === "robot" ? `sub808({ drive: 1.9, ring: 2.2 })`
    : rand.pick(`sub808({ drive: 2.0, ring: 2.0 })`, `reese({ open: 480, sub: 1 })`);

  const title = `${maker.called.toLowerCase()} (breakcore)`;
  const head = (heat, extraBpm = bpm) => [
    `// ${title}`,
    `const bpm = ${extraBpm}`,
    `const key = "${key}"`,
    ...(meter !== 4 ? [`const meter = ${meter}`] : []),
    `const heat = ${heat}`,
    `const hall = room({ seconds: ${makerKey === "melt" ? 4.2 : 2.8}, dark: ${makerKey === "rust" ? 0.62 : 0.5} })`,
    `const delay = echo({ beats: 3/4, again: ${makerKey === "melt" ? 0.48 : 0.38} })`,
  ].join("\n");

  const break1 = recordBreak("amen", kit1, pat1, rec1);
  const break2 = recordBreak("twin", kit2, pat2, rec2);
  const wildN = maker.wild > 0.15 ? 2 : maker.wild < -0.1 ? 4 : 3;

  const liveCutter = (brk, gear, mode = "scar", lvl = 0) => (mode === "scar"
    ? `const leap = ${gear}
function* cuts() { for (let w = 0b01001010, p = 0;;) {
  const i = 2*now.beat, d = song.voice.at() ?? p
  const sp = song.voice.speaks()
  if (sp || Math.abs(d - p) >= leap)
    w ^= 1 << (i + d + now.bar + ${7 * many}) % ${many}
  p = d
  yield show(w.toString(2).padStart(${many}, 0),
    i && (w >> i & 1) ? slice(sp ? ${snare} : i, {
      times: sp ? 2 + (i + now.bar) % 4 : 2 + i % 3,
      climb: 12 * (sp && i > ${many - 4}),
      back: !sp && (i + now.bar) % 2 > 0 })
    : i + ${many} * (now.bar % 2)) } }
${brk}.play(cuts())${lvl ? `.level(${lvl})` : ""}`
    : `const bite = ${gear}
function* cuts() { for (;;) {
  const i = 2*now.beat, sp = song.voice.speaks()
  const gap = song.voice.since() > 1
  yield show(gap ? "cut" : "vox", i && (gap || sp)
    ? slice(gap ? ${snare} : (i + now.bar) % ${many}, {
      times: gap ? bite + (i + now.bar) % 4 : 2,
      climb: 12 * (gap && i > ${many - 4}),
      back: !gap && i % 2 > 0 })
    : i + ${many} * (now.bar % 2)) } }
${brk}.play(cuts())${lvl ? `.level(${lvl})` : ""}`);

  const liveBass = (way, running = false, lvl = 0) => `const way = [${way.join(", ")}], fast = ${running ? 1 : 0}
function* walk() { for (;;) {
  const r = way[now.bar % 4], sp = song.voice.speaks()
  yield fast
    ? [sp ? hard(r) : now.beat % 1 ? r + 4 : r, 1/2]
    : now.beat === 0 ? [hard(r), 2]
    : sp ? [slide(r + 4), 1] : [r, 1] } }
const low = ${bassKind}
  .play(walk())${lvl ? `\n  .level(${lvl})` : ""}`;

  const stompLine = (pat, lvl = 0) => `const stomp = drums("gabber")\n  .kick(${pat})${lvl ? `\n  .level(${lvl})` : ""}`;

  const total = targetBars(heard, bpm, meter, rand);
  const dropLen = 8;
  const commits = [];
  const push = (bars, why, text, extra = {}) => commits.push({ bars, why, text, ...extra });

  // 1. Filtered intro: immediate song recognition with generous headroom
  push(4, `${maker.called}: out of the dark`, [
    head(0.28),
    stemLines({ sings, up, worn, crush, partAt: introBar, bars: 4, meter, bedFilter: "0.42", voiceLevel: -5.5, bedLevel: -7 }),
    break1,
    `amen.play((i, bar) => i + ${many} * (bar % 2))\n  .filter(0.36).level(-7)`,
  ].join("\n\n"));

  // 2. Verse: clean whole voice over pocketed groove (~4 dB under drop)
  push(dropLen, "her voice on the beat", [
    head(0.42),
    stemLines({ sings, up, worn, crush, partAt: verseBar, bars: dropLen, meter, bedFilter: "0.58", voiceLevel: -3.5, bedLevel: -5.5 }),
    break1,
    `amen.play((i, bar) => i + ${many} * (bar % 2))\n  .filter(0.58).level(-4.5)`,
    liveBass(verseWay, false, -5),
  ].join("\n\n"));

  // 3. Rise: snare acceleration into the hole
  push(2, "winding up", [
    head(0.58),
    stemLines({ sings, up, worn, crush, partAt: hookBar, bars: 2, meter, bedFilter: "t => 0.4 + 0.5 * t", voiceLevel: -3, bedLevel: -5 }),
    break1,
    `amen.play(0, 1, 2, 3, 2, 2,\n  slice(2, { times: 8, climb: 12, long: 2 }))\n  .filter(t => 0.45 + 0.5 * t)
  .level(-3)`,
  ].join("\n\n"));

  // 4. Pre-drop HOLE: crisp half-beat breath + dead silence (>= 10 dB under drop!)
  push(1, "hold your breath", [
    head(0.22),
    stemLines({ sings, up, worn, crush, partAt: hookBar, bars: 1, meter, voiceMode: "hole", bedMode: sings ? "off" : "hole", voiceLevel: -6, bedLevel: -7 }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  // 5. BLOW 1: Hook + living scarred break + bass
  push(dropLen, `drop: the hook (${kit1})`, [
    head(0.84),
    stemLines({ sings, up, worn, crush, partAt: hookBar, bars: dropLen, meter, voiceLevel: -1, bedLevel: -2 }),
    break1,
    liveCutter("amen", wildN, "scar", -1.5),
    liveBass(hookWay, false, -1.5),
    ...(makerKey === "speed" ? [stompLine("n => n % 4 === 0", -2)] : []),
  ].join("\n\n"), { drop: true });

  // 6. Knife section 1: amenable's knife trick on bed + break
  push(4, `knife: ${trickA}`, [
    head(0.88),
    stemLines({ sings, up, worn, crush, partAt: hookBar, bars: 4, meter, bedMode: "knife", trick: trickA, voiceLevel: -0.5, bedLevel: -1.5 }),
    break1,
    `amen.play(knife("${trickA}", 0,\n  { meter: ${meter}, isBreak: true }))
  .level(-1)`,
    liveBass(hookWay, true, -1),
    ...(makerKey === "speed" || makerKey === "butcher" ? [stompLine("n => n === 0 || n === 6 || n === 10", -1.5)] : []),
  ].join("\n\n"));

  // 7. Second half of Blow 1
  push(4, "cut deeper, bass running", [
    head(0.9),
    stemLines({ sings, up, worn, crush, partAt: otherBar, bars: 4, meter, voiceLevel: -0.5, bedLevel: -1.5 }),
    break1,
    liveCutter("amen", Math.max(1, wildN - 1), "scar", -1),
    liveBass(otherWay, true, -1),
    stompLine("n => n === 0 || n === 6 || n === 10", -1.5),
  ].join("\n\n"));

  // 8. Breakdown: half-speed tape + space (~6-8 dB under drop)
  push(dropLen, "breath: half as fast", [
    head(0.30),
    stemLines({ sings, up, worn: Math.max(worn, 0.35), crush, partAt: quietBar, bars: dropLen, meter, bedMode: "half", bedFilter: "0.46", voiceLevel: -4.5, bedLevel: -6.5 }),
    break1,
    `amen.play(i => slice(i & 7, { slow: 2, long: 2 }))\n  .filter(0.45).level(-7)`,
    `const pad = haze("strings")\n  .play([${verseWay.join(", ")}].map(r => chord(r)))
  .level(-6)`,
  ].join("\n\n"));

  // 9. Second rise + HOLE 2
  push(2, `wind up again (${kit2})`, [
    head(0.6),
    stemLines({ sings, up, worn, crush, partAt: hookBar, bars: 2, meter, bedMode: "knife", trick: trickB, bedFilter: "t => 0.35 + 0.55 * t", voiceLevel: -3, bedLevel: -4.5 }),
    break2,
    `twin.play(2, 2, 2, 2,\n  slice(2, { times: 12, climb: 12, long: 2 }),\n  slice(2, { times: 16, climb: 14, long: 2 }))\n  .filter(t => 0.4 + 0.55 * t)
  .level(-2.5)`,
  ].join("\n\n"));

  push(1, "cut the floor", [
    head(0.20),
    stemLines({ sings, up, worn, crush, partAt: hookBar, bars: 1, meter, voiceMode: "hole", bedMode: sings ? "off" : "hole", voiceLevel: -6.5, bedLevel: -7.5 }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  // 10. BLOW 2 (CLIMAX — strictly the loudest blow!)
  push(dropLen, `second drop (${kit2})`, [
    head(1),
    stemLines({ sings, up, worn, crush, partAt: hookBar, bars: dropLen, meter, voiceLevel: 1, bedLevel: 0.5 }),
    break2,
    liveCutter("twin", Math.min(4, wildN + 1), "gap", 1.5),
    liveBass(hookWay, true, 1.5),
    stompLine("n => n % 4 === 0 || n === 14", 1.5),
  ].join("\n\n"), { drop: true });

  // 11. Climax knife switch
  push(4, `everything: ${trickC}`, [
    head(1),
    stemLines({ sings, up, worn, crush, partAt: hookBar, bars: 4, meter, bedMode: "knife", trick: trickC, voiceLevel: 0.8, bedLevel: 0.5 }),
    break2,
    `twin.play(knife("${trickC}", 0,\n  { meter: ${meter}, isBreak: true }))
  .level(1)`,
    liveBass(hookWay, true, 1),
    stompLine("n => n % 4 === 0", 1),
  ].join("\n\n"));

  // 12. Optional third blow for long songs
  const usedBars = commits.reduce((s, c) => s + c.bars, 0);
  if (total - usedBars >= 14) {
    push(4, "strip to the hook", [
      head(0.32),
      stemLines({ sings, up, worn, crush, partAt: quietBar, bars: 4, meter, bedFilter: "0.45", voiceLevel: -4.5, bedLevel: -6.5 }),
    ].join("\n\n"));
    push(1, "last silence", [
      head(0.20),
      stemLines({ sings, up, worn, crush, partAt: hookBar, bars: 1, meter, voiceMode: "hole", bedMode: sings ? "off" : "hole", voiceLevel: -6.5, bedLevel: -7.5 }),
      `hush(${Math.min(meter - 1, 3)})`,
    ].join("\n\n"));
    push(dropLen, "final blow: full break", [
      head(1),
      stemLines({ sings, up, worn, crush, partAt: hookBar, bars: dropLen, meter, voiceLevel: 1.5, bedLevel: 1 }),
      break1,
      liveCutter("amen", 2, "scar", 2),
      liveBass(hookWay, true, 2),
      stompLine("n => n % 4 === 0", 2),
    ].join("\n\n"), { drop: true });
  }

  // 13. Tidy & outro
  push(4, "a clean edge", [
    head(0.45),
    stemLines({ sings, up, worn, crush, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.72 - 0.35 * t", voiceLevel: -3.5, bedLevel: -5.5 }),
    break1,
    `amen.play((i, bar) => i + ${many} * (bar % 2))\n  .filter(t => 0.65 - 0.45 * t)
  .level(-4.5)`,
  ].join("\n\n"));

  push(4, "home", [
    head(0.28),
    stemLines({ sings, up, worn, crush, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.6 - 0.42 * t", voiceLevel: -5.5, bedLevel: -7 }),
  ].join("\n\n"));

  return {
    title,
    producer: maker.called,
    genre: "breakcore",
    bpm,
    each,
    eachName,
    herSpeed,
    up,
    key,
    commits,
    notes: `breakcore / ${maker.called} · ${bpm} bpm (${eachName} ${herSpeed.toFixed(2)}x), ${key} (up ${up >= 0 ? "+" : ""}${up}), kits ${kit1}+${kit2}`,
  };
}
