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

  const { bpm, each, up, key } = fitTempo(heard, rand, {
    low: 160, high: 206, target: maker.pace, firm: maker.firm, pitch: maker.pitch, factors: [1, 2, 0.5],
  });
  const worn = makerKey === "melt" ? 0.55 : makerKey === "rust" ? 0.35 : rand.chance(0.25) ? 0.2 : 0;
  const crush = makerKey === "robot" ? 2 : makerKey === "melt" ? 2 : 1;

  const kit1 = pickKit(rand, maker.kits, "break");
  const kit2 = pickKit(rand, maker.kits.filter((k) => k !== kit1), "steel");
  const pat1 = rand.pick(maker.beats);
  const pat2 = rand.pick(maker.beats.filter((b) => b !== pat1).length ? maker.beats.filter((b) => b !== pat1) : maker.beats);
  const rec1 = Math.round(bpm * rand.between(0.76, 0.84));
  const rec2 = Math.round(bpm * rand.between(0.78, 0.88));
  const snare = meter === 3 ? 2 : 2;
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

  // Living break cutter: listens to `song.voice.speaks()` & `song.voice.at()`, leaves pocket on beat 1,
  // scars an 8-bit register whenever the singer leaps/speaks, and rolls/climbs on torn eighths!
  const liveCutter = (brk, gear, mode = "scar") => mode === "scar"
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
${brk}.play(cuts())`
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
${brk}.play(cuts())`;

  const liveBass = (way, running = false) => `const way = [${way.join(", ")}]
function* bass() { for (;;) {
  const r = way[now.bar % 4], sp = song.voice.speaks()
  yield ${running
    ? `[sp ? hard(r)\n    : now.beat % 1 ? r + 4 : r, 1/2]`
    : `now.beat === 0 ? [hard(r), 2]
    : sp ? [slide(r + 4), 1] : [r, 1]`} } }
const low = ${bassKind}
  .play(bass())`;

  const stompLine = (pat) => `const stomp = drums("gabber")\n  .kick(${pat})`;

  // Plan total duration (60–200 s) using amenable-style dramatic arc
  const total = targetBars(heard, bpm, meter, rand);
  const dropLen = 8;
  const commits = [];
  const push = (bars, why, text, extra = {}) => commits.push({ bars, why, text, ...extra });

  // 1. Cold/filtered intro: immediate song recognition
  push(4, `${maker.called}: out of the dark`, [
    head(0.34),
    stemLines({ sings, up, each, worn, crush, partAt: introBar, bars: 4, meter, bedFilter: "0.45" }),
    break1,
    `amen.play((i, bar) => i + ${many} * (bar % 2))\n  .filter(0.38)`,
  ].join("\n\n"));

  // 2. Verse: clean voice whole over filtered groove + light bass
  push(dropLen, "her voice on the beat", [
    head(0.44),
    stemLines({ sings, up, each, worn, crush, partAt: verseBar, bars: dropLen, meter, bedFilter: "0.62" }),
    break1,
    `amen.play((i, bar) => i + ${many} * (bar % 2))\n  .filter(0.65)`,
    liveBass(verseWay, false),
  ].join("\n\n"));

  // 3. Rise: snare acceleration roll into the drop
  push(2, "winding up", [
    head(0.62),
    stemLines({ sings, up, each, worn, crush, partAt: hookBar, bars: 2, meter, bedFilter: "t => 0.4 + 0.5 * t" }),
    break1,
    `amen.play(0, 1, 2, 3, 2, 2,\n  slice(2, { times: 8, climb: 12, long: 2 }))\n  .filter(t => 0.45 + 0.5 * t)`,
  ].join("\n\n"));

  // 4. Pre-drop hole: voice alone + hush(3) for maximum drop contrast!
  push(1, "hold your breath", [
    head(0.3),
    stemLines({ sings, up, each, worn, crush, partAt: hookBar, bars: 1, meter, bedMode: sings ? "off" : "run", bedFilter: "0.35" }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  // 5. BLOW 1: Hook + living scarred break + deep bass!
  push(dropLen, `drop: the hook (${kit1})`, [
    head(1),
    stemLines({ sings, up, each, worn, crush, partAt: hookBar, bars: dropLen, meter }),
    break1,
    liveCutter("amen", wildN, "scar"),
    liveBass(hookWay, false),
    ...(makerKey === "speed" ? [stompLine("n => n % 4 === 0")] : []),
  ].join("\n\n"), { drop: true });

  // 6. Knife section 1: amenable's knife trick on BOTH bed and break simultaneously!
  push(4, `knife: ${trickA}`, [
    head(1),
    stemLines({ sings, up, each, worn, crush, partAt: hookBar, bars: 4, meter, bedMode: "knife", trick: trickA }),
    break1,
    `amen.play(knife("${trickA}", 0,\n  { meter: ${meter}, isBreak: true }))`,
    liveBass(hookWay, true),
    ...(makerKey === "speed" || makerKey === "butcher" ? [stompLine("n => n === 0 || n === 6 || n === 10")] : []),
  ].join("\n\n"));

  // 7. Second half of Blow 1: living break shifts gear + second section / hook reprise
  push(4, "cut deeper, bass running", [
    head(1),
    stemLines({ sings, up, each, worn, crush, partAt: otherBar, bars: 4, meter }),
    break1,
    liveCutter("amen", Math.max(1, wildN - 1), "scar"),
    liveBass(otherWay, true),
    stompLine("n => n === 0 || n === 6 || n === 10"),
  ].join("\n\n"));

  // 8. Breakdown: half-speed tape + clean voice / quiet moment for huge contrast
  push(dropLen, "breath: half as fast", [
    head(0.34),
    stemLines({ sings, up, each, worn: Math.max(worn, 0.35), crush, partAt: quietBar, bars: dropLen, meter, bedMode: "half", bedFilter: "0.52" }),
    break1,
    `amen.play(i => slice(i & 7, { slow: 2, long: 2 }))\n  .filter(0.55)`,
    `const pad = haze("strings")\n  .play([${verseWay.join(", ")}].map(r => chord(r))).level(-4)`,
  ].join("\n\n"));

  // 9. Second rise + hole
  push(2, `wind up again (${kit2})`, [
    head(0.64),
    stemLines({ sings, up, each, worn, crush, partAt: hookBar, bars: 2, meter, bedMode: "knife", trick: trickB, bedFilter: "t => 0.35 + 0.55 * t" }),
    break2,
    `twin.play(2, 2, 2, 2,\n  slice(2, { times: 12, climb: 12, long: 2 }),\n  slice(2, { times: 16, climb: 14, long: 2 }))\n  .filter(t => 0.4 + 0.55 * t)`,
  ].join("\n\n"));

  push(1, "cut the floor", [
    head(0.28),
    stemLines({ sings, up, each, worn, crush, partAt: hookBar, bars: 1, meter, bedMode: sings ? "off" : "run", bedFilter: "0.3" }),
    `hush(${Math.min(meter - 1, 3)})`,
  ].join("\n\n"));

  // 10. BLOW 2: Second contrasting break kit + gap-reactive cutter + gabber stomp!
  push(dropLen, `second drop (${kit2})`, [
    head(1),
    stemLines({ sings, up, each, worn, crush, partAt: hookBar, bars: dropLen, meter }),
    break2,
    liveCutter("twin", makerKey === "butcher" ? 4 : 3, "gap"),
    liveBass(hookWay, true),
    stompLine("n => n % 4 === 0 || n === 14"),
  ].join("\n\n"), { drop: true });

  // 11. Climax: knife trick C (zooms/sprints/etc.) + voice chops
  push(4, `everything: ${trickC}`, [
    head(1),
    stemLines({ sings, up, each, worn, crush, partAt: hookBar, bars: 4, meter, bedMode: "knife", trick: trickC, voiceMode: sings && rand.chance(0.5) ? "chop" : "run" }),
    break2,
    `twin.play(knife("${trickC}", 0,\n  { meter: ${meter}, isBreak: true }))`,
    liveBass(hookWay, true),
    stompLine("n => n % 2 === 0"),
  ].join("\n\n"));

  // 12. Cool down & home outro
  push(4, "a clean edge", [
    head(0.54),
    stemLines({ sings, up, each, worn, crush, partAt: endBar, bars: 4, meter, bedFilter: "0.65" }),
    break1,
    `amen.play((i, bar) => i + ${many} * (bar % 2))`,
  ].join("\n\n"));

  push(4, "home", [
    head(0.38),
    stemLines({ sings, up, each, worn, crush, partAt: endBar, bars: 4, meter, bedFilter: "t => 0.8 - 0.5 * t" }),
  ].join("\n\n"));

  return {
    title,
    producer: maker.called,
    genre: "breakcore",
    bpm,
    each,
    up,
    key,
    commits,
    notes: `breakcore / ${maker.called} · ${bpm} bpm, ${key} (up ${up >= 0 ? "+" : ""}${up}), kits ${kit1}/${kit2}, knife ${trickA}/${trickB}/${trickC}`,
  };
}
