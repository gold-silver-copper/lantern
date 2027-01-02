// What each genre does with somebody's own song: who stands under her, and how he listens.

const hats = ["n => n % 2 === 0", "(n, bar) =>\n    bar % 2 && n > 11 ? roll(3) : n % 2 === 0", "n => n > 13 ? roll(6) : n % 4 !== 1", "(n, bar) => (16 * bar + n) % 3 === 0"];
const snares = (kit, rise = "n => n % 4 === 0 || n > 11") => `const knock = drums("${kit}").snare(${rise})\n  .level(-7).filter(t => 0.4 + t / 2)`;

/**
 * What an 808 plays in two bars, `[when, how long, how high over the root]`: the one, then little, and then nothing, for it is the silence that makes it heavy. `a` and `b` are words of who leads, looked for from the one beat to the other (`on`); what goes up slides into what comes next.
 * And a kick beside it, that meets it on the one.
 */
const WEIGHTS = [
  { line: "(a) => [[0, 3], [a, 1], [15/2, 1/2, 7]]", on: "on(9/2, 11/2)", kick: "[0, 22]" },
  { line: "(a, b) => [[0, 3/2], [a, 1/2],\n  [4, 3/2], [b, 1]]", on: "on(5/2, 3), on(13/2, 7)", kick: "[0, 16, 26]" },
  { line: "(a, b) => [[0, 1], [a, 2],\n  [b, 1/2], [15/2, 1/2, 7]]", on: "on(3/2, 2), on(11/2, 13/2)", kick: "[0, 10, 30]" },
  { line: "(a) => [[0, 2], [a, 1/2], [4, 3/2],\n  [7, 1/2, 4], [15/2, 1/2, 7]]", on: "on(5/2, 7/2)", kick: "[0, 16, 22]" },
  { line: "(a) => [[0, 4], [a, 1/2]]", on: "on(6, 7)", kick: "[0, 10]" },
  { line: "(a) => [[0, 3/4], [3/4, 3/4], [a, 1],\n  [15/2, 1/2, 7]]", on: "on(5/2, 4)", kick: "[0, 3, 22]" },
];
/** What a dark bell says, four notes over the root of the bar: `[how high, how long]`, four beats in all. */
const OMENS = ["[[4, 3/2], [5, 1/2], [4, 1], [2, 1]]", "[[7, 1], [4, 1/2], [2, 1/2], [0, 2]]", "[[0, 1/2], [2, 1/2], [4, 1], [7, 2]]", "[[4, 3/2], [4, 1/2], [2, 1], [0, 1]]", "[[7, 3/2], [8, 1/2], [7, 1], [4, 1]]", "[[2, 1], [4, 1], [7, 3/2], [4, 1/2]]"];
/** Hats that think in two bars: plain in the first, and at the turn of the second one roll, or a few strokes against the beat. */
const TURNS = ["(n, bar) =>\n    bar % 2 && n > 13 ? roll(6) : n % 2 === 0", "(n, bar) =>\n    bar % 2 && n > 11 ? roll(3) : n % 2 === 0", "(n, bar) =>\n    bar % 2 && n > 9 ? n % 3 === 0 : n % 2 === 0", "(n, bar) => bar % 2 && n === 10\n    ? roll(8) : n % 2 === 0", "(n, bar) =>\n    bar % 2 && n > 13 ? roll(4) : n % 4 !== 1", "(n, bar) => bar % 2 && n === 6\n    ? roll(6) : n % 2 ? 0.3 : 1"];
/** The 808 has a line of its own, hangs the free strokes of it on words of who leads, and is silent for the rest; the band of the record stands far behind, with its bass cut away. */
export const TRAP = {
  kind: "trap", range: [128, 156], ups: [-3, 3], room: "2", bed: ".level(-7)", behind: 200, bare: true, shade: ".level(-9)",
  deal: (rand, { turn }) => ({ kit: turn(["tight", "dusty", "machine", "tight"], "kit"), weight: turn(WEIGHTS, "weight"), other: turn(WEIGHTS, "weight 2"), hats: rand.shuffle([...TURNS]), omen: turn(OMENS, "omen"), hands: turn(["[8]", "[8, 28]", "[8, 24, 30]"], "hands") }),
  join: ({ k }, { kit, hats }) => [`const tick = drums("${kit}").hat(${hats[k % 4]})\n  .level(-8)`],
  soft: () => ["const night = haze(\"strings\")\n  .play(way.map(root => chord(root))).level(-4)"],
  rise: ({ kit }) => snares(kit),
  blow({ k, n, thin, last, stage }, { kit, weight, other, hats, omen, hands }, { deep }) {
    // (A second blow may have the other line: one is learnt by heart, and then it is another.)
    const { line, on, kick } = n % 2 && other !== weight ? other : weight;
    return [`${deep}\nconst line = ${line}\nconst on = (x, to) => x === to\n  || lead.speaks(now.time + x) ? x : on(x + 1/2, to)\n// the one, a word or two, then nothing\nfunction* weighs() { for (let at = 0;; at = 0) {\n  for (const [x, long, up = 0]\n      of line(${on})) {\n    if (x > at) yield [rest, x - at]\n    yield [deep(way[now.bar % 4]) + up, long,\n      up ? slide : hard]\n    at = x + long }\n  if (at < 8) yield [rest, 8 - at] } }\nconst him = sub808().play(weighs())${last && k % 2 ? "\n  .grit(0.6)" : ""}`,
      `const beat = drums("${kit}")\n  .kick(${thin ? "[0]" : kick})\n  .clap(${hands}).snare([8])${stage ? `\n  .hat(${thin ? "n => n % 4 === 0" : hats[k % hats.length]})` : ""}`,
      !stage ? "" : `const omen = ${omen}\n// it waits until nobody speaks; but not for ever\nfunction* tolls() { for (;;) {\n  const t = now.time, wait = [0, 1, 2, 3, 4].find(\n    x => x === 4 || lead.at(t + x) === null)\n  if (wait) yield [rest, wait]\n  for (const [n, b] of omen)\n    yield [way[now.bar % 4] + n, b]\n  if (wait < 4) yield [rest, 4 - wait] } }\nconst chime = bell("dark", { octave: 4 })\n  .play(tolls()).level(${thin ? -4 : -6})`];
  },
};

/** She is slowed, and somebody under her remembers what she said. */
export const WITCH = {
  kind: "witch-house", range: [104, 130], ups: [-3, 0], at: -2, room: "5", bed: ".level(-4)",
  deal: (rand, { turn }) => ({ kit: turn(["gabber", "machine", "gabber", "wide"], "kit"), ago: turn([4, 2, 6], "ago"), who: turn(["strings(\"cello\", { octave: 3 })", "flute({ octave: 4 })", "theremin({ octave: 4 })", "strings(\"cello\", { octave: 3 })"], "who"), feet: rand.shuffle(["[0, 14, 22]", "[0, 10, 16, 22]", "[0, 6, 16, 23, 28]", "[0, 11, 16]"]), ticks: rand.shuffle(["n => n % 8 === 3 || n % 8 === 6", "n => n % 4 === 2 ? roll(3) : !n", "n => n % 4 === 2", "(n, bar) =>\n    bar % 2 && n > 9 ? roll(4) : n % 2 < 1"]) }),
  join: ({ k }, { ticks }) => [`const rain = drums("tight").hat(${ticks[k % 4]})\n  .level(-8)`],
  soft: () => ["const rings = tonewheels({ octave: 3 })\n  .play(way.map(root => chord(root))).level(-9)"],
  blow({ k, n, thin, stage }, { kit, ago, who, feet, ticks }, { deep, tuned }) {
    return [stage < 2 ? "" : `// the same once more, an octave down\nconst under = song\n  .tape("voice", { up: -12, worn: 0.5 })\n  .play(part).level(-9)`,
      `${deep}\nconst low = reese({ drive: 2.2, open: 480 })\n  .play(way.map(root => [deep(root), 4]))`,
      !stage ? "" : `const rings = supersaw({ open: ${n ? 6200 : 4600} })\n  .play(way.map(root => chord(root))).level(-5)`,
      `const feet = drums("${kit}").kick(${feet[k % 4]})${kit === "gabber" ? `\n  .filter(0.5)${thin ? ".level(-4)" : ""}\nconst hand = drums("gabber")` : ""}\n  .snare([8])${thin ? ".level(-4)" : ""}\nconst rain = drums("tight")\n  .hat(${ticks[(k + n) % 4]})`,
      !k || stage < 2 ? "" : !tuned ? `// each word sends him to another note of the chord\nfunction* minds() {\n  for (let i = 0;;) {\n    if (lead.speaks()) i++\n    yield show(i % 4, [way[now.bar % 4]\n      + [0, 2, 4, 7][i % 4], 1])\n  }\n}\nconst he = ${who}\n  .play(minds()).means("aches").level(-5)` : `// he only has what was sung ${ago} beats ago\nfunction* minds() {\n  for (;;) {\n    const d = lead.at(now.time - ${ago})\n    yield show(d ?? "", [d ?? rest, 1])\n  }\n}\nconst he = ${who}\n  .play(minds()).means("aches").level(-5)`];
  },
};

/** The jaw waits until she breathes, and opens by how far she has just leapt. */
export const DUBSTEP = {
  kind: "dubstep", range: [134, 147], ups: [-3, 3], room: "3", bed: ".level(-6)",
  deal: (rand, { turn }) => ({ jaw: turn([["growl", "tear", "yoi"], ["yoi", "growl", "tear"], ["bark", "growl", "yoi"], ["talk", "growl", "grind"]], "jaw"), feet: rand.shuffle(["[0, 14, 16, 22, 27]", "[0, 6, 13, 16, 18, 28]", "[0, 10, 16, 26]", "[0, 3, 16, 22, 30]"]), turns: turn(["2 ** leap", "1 + leap", "3 * 2 ** (leap - 1)"], "turns"), hats: rand.shuffle(hats) }),
  join: ({ k }, { hats }) => [`const foam = drums("tight").hat(${hats[k % 4]})\n  .level(-7)`],
  soft: () => ["const water = haze(\"dark\")\n  .play(way.map(root => chord(root))).level(-4)"],
  rise: () => snares("heavy"),
  blow({ k, n, thin, last, stage }, { jaw: [own, ...into], feet, turns, hats }, { deep }) {
    return [`${deep}\n// he speaks where the lead does not\nfunction* jaw() {\n  for (let x = 1;;) {\n    const t = now.time, free = lead.at() === null\n    const far = (lead.at(t - 1/2) ?? 1)\n      - (lead.at(t - 3/2) ?? 1)\n    const leap = Math.min(${last ? 3 : 2}, Math.abs(far))\n    const y = !free ? 1/2\n      : Math.min(8, ${turns})\n    yield show(free ? "mine" : "wait", [\n      deep(way[now.bar % 4]), 1, slide,\n      free ? hard : soft(0.55),\n      { rate: [x, y], into: free ? [0, ${1 + ((k + n) % 2)}] : [0, 0] }])\n    x = y\n  }\n}\nconst mouth = wobble("${own}", {\n  into: ${JSON.stringify(into).replace(",", ", ")} }).play(jaw())\n  .grit([0.5, 0.9])`,
      `const hull = drums("dub").kick(${thin ? "[0]" : feet[k % 4]})\n  .snare([8])${stage ? `\nconst foam = drums("tight").clap([8])\n  .hat(${hats[(k + n) % 4]})` : ""}`];
  },
};

/** Two guitars under her whole voice: one is the wall on her chords, the other goes after her tune. */
export const METAL = {
  kind: "black-metal", range: [150, 216], ups: [-3, 3], across: 3, room: "2.6", bed: ".level(-8).filter(0.7)",
  deal: (rand, { turn }) => ({ left: turn(["black", "cold", "ember", "crunch"], "left"), right: turn(["cold", "lead", "black", "hollow"], "right"), kit: turn(["blast", "metal", "break", "hall"], "kit"), feet: rand.shuffle(["[0, 6, 8, 14]", "[0, 8, 10]", "[0, 2, 8, 10, 12]"]), step: turn(["1/2", "1", "1/2"], "step") }),
  join: () => ["const picks = clean({ octave: 3 }).play(way.flatMap(\n  root => [0, 4, 7, 4, 9, 7, 4, 2]\n    .map(n => [root + n, 1/2])))"],
  soft: () => ["const picks = clean({ octave: 3 }).play(way.flatMap(\n  root => [0, 4, 7, 4].map(n => [root + n, 1])))"],
  rise: ({ kit }) => `const knock = drums("${kit}")\n  .tom(n => n % 4 === 0 || n > 9).level(-7)`,
  blow({ k, n, thin, last, stage }, { left, right, kit, feet, step }, { deep, tuned }) {
    const beat = thin ? `.kick(${feet[k % 3]})\n  .snare([4, 12]).china(n => n % 4 === 0)` : (k + n) % 3 === 2 ? `.kick(${feet[0]})\n  .snare([4, 12]).ride(n => n % 2 === 0)` : last && k % 2 ? ".kick(n => true)\n  .snare(n => n % 2 === 0).crash(n => n % 4 === 0)" : ".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1).crash(n => lead.speaks())";
    return [`${deep}\nconst wall = guitar("${left}", {\n  octave: 2, pan: -0.5 })\n  .play(way.map(root => [[root, root + 4], 4]))\n  .pick()`,
      !stage ? "" : tuned ? `// he goes after the lead, a note behind\nfunction* hunts() {\n  for (let d = 1;;) {\n    d = lead.at(now.time - 1/2) ?? way[now.bar % 4]\n    yield show(d, [(d % 7 + 7) % 7 + 7, ${step}])\n  }\n}\nconst he = guitar("${right}", { octave: 3, pan: 0.5 })\n  .play(hunts()).pick()` : `// each word lifts him, each bar sets him down again\nfunction* hunts() {\n  for (let i = 0;;) {\n    i = !now.beat ? 0 : lead.speaks() ? i + 1 : i\n    yield show(i, [way[now.bar % 4]\n      + [7, 9, 11, 12, 11, 9][i % 6], ${step}])\n  }\n}\nconst he = guitar("${right}", { octave: 3, pan: 0.5 })\n  .play(hunts()).pick()`,
      "const ground = bass({ octave: 1, grit: 0.8 })\n  .play(way.map(root => [deep(root), 4])).pick(2)",
      `const beat = drums("${kit}")\n  ${beat}`];
  },
};

const BREAKS = [["[0, 2, 10, 11, 16, 18, 26]", "[4, 12, 20, 30]"], ["[0, 6, 10, 16, 22, 26]", "[4, 12, 20, 28]"], ["[0, 3, 10, 16, 19, 27]", "[4, 12, 20, 28, 31]"], ["[0, 2, 8, 11, 16, 24, 26]", "[4, 14, 20, 28]"]];
const KNIVES = {
  // Where she leaps an eighth of the break is hurt, and only another leap mends it.
  scar: (x) => `function* cuts() { for (let w = ${x ? 36 : 0}, was = 1;;) {\n  const i = 2 * now.beat, n = lead.at() ?? was\n  if (Math.abs(n - was) > ${x ? 1 : 2})\n    w ^= 1 << (3*n + now.bar & 7)\n  was = n\n  yield show(w.toString(2).padStart(8, "0"),\n    i && w >> i & 1\n      ? slice(i & 2 ? 2 : i, { times: 2 + i % 3,\n          back: i % 2 > 0 })\n      : i + 8 * (now.bar % 2)) } }`,
  // As many strokes as she has gone steps, and up if she went up.
  steps: (x) => `function* cuts() { for (;;) {\n  const i = 2 * now.beat, t = now.time - ${x ? "1/2" : "1"}\n  const far = (lead.at(t) ?? 1)\n    - (lead.at(t - 1/2) ?? 1)\n  yield show(far, far && i\n    ? slice(far > 0 ? 2 : i, { climb: 12 * (far > 3),\n        times: Math.min(8, 1 + Math.abs(far)) })\n    : i + 8 * (now.bar % 2)) } }`,
  // While she sings he plays it as it is; as soon as she breathes he takes it apart.
  breath: (x) => `function* cuts() { for (let free = 0;;) {\n  const i = 2 * now.beat\n  free = lead.at() === null ? free + 1 : 0\n  yield show(free, free > ${x ? 0 : 1}\n    ? slice(free % 3 ? 2 : i, {\n      times: 1 + free % 4 * 2,\n      climb: 12 * (free > 3), back: free % 5 === 2 })\n    : i + 8 * (now.bar % 2)) } }`,
  // Each of her words has him deal the eighths of his bar anew; on the one he is always home.
  deal: (x) => `function* cuts(row = [0, 1, 2, 3, 4, 5, 6, 7]) {\n  for (;;) {\n    const i = 2 * now.beat, k = 1 + (lead.at() & ${x ? 3 : 1})\n    if (i && lead.speaks())\n      row = row.map((_, j) => row[(j * ${x ? 5 : 3} + k) % 8])\n    yield show(row.join(""), !i || row[i] === i\n      ? i + 8 * (now.bar % 2)\n      : slice(row[i], { times: 1 + (i & ${x ? 3 : 1}) }))\n  }\n}`,
  // Where she begins a word he goes in threes over the bar, and is back on the beat after it.
  threes: (x) => `function* cuts() { for (;;) {\n  const i = 2 * now.beat\n  if (lead.speaks() && i && i < 6) {\n    yield slice(i & 2 ? 2 : i,\n      { long: 3/2${x ? ", times: 2" : ""} })\n    yield show("3", slice(2, { long: 3/2, times: 3${x ? ",\n      climb: 7" : ""} }))\n  } else yield i + 8 * (now.bar % 2)\n} }`,
  // The longer she is silent the higher he climbs, and runs when she comes back.
  stairs: (x) => `function* cuts() { for (let up = 0;;) {\n  const i = 2 * now.beat, free = lead.at() === null\n  up = free ? Math.min(12, up + ${x ? 3 : 2}) : 0\n  yield show(up, up && i\n    ? slice(2, { times: 2 + (up >> 2), up, climb: 2 })\n    : i + 8 * (now.bar % 2)) } }`,
};
/** A break that her leaps and her breath cut up. */
export const BREAKCORE = {
  kind: "breakcore", range: [160, 206], ups: [-3, 5], across: 2, room: "2.2", bed: ".level(-2)",
  deal: (rand, { turn }) => ({ kit: turn(["break", "steel", "wood", "press", "studio", "heavy"], "kit"), beat: turn(BREAKS, "beat"), knives: rand.shuffle(Object.keys(KNIVES)), hop: rand.pick(4, 7, 2), stomp: rand.shuffle(["n => n === 0 || n === 6 || n === 10", "n => n % 4 === 0", "[0, 8, 10, 22]"]), fast: rand.int(132, 150) }),
  join: ({ k }, { kit, beat: [kick, snare], fast }) => [`const amen = drums("${kit}").ride(n => n % 2 === 0)\n  .kick(${kick})\n  .snare(${snare}).record(${fast})\n  .play((i, bar) => i + 8 * (bar % 2))\n  .filter(${k ? 0.55 : 0.4}).level(-4)`],
  soft: () => ["const pad = haze(\"strings\")\n  .play(way.map(root => chord(root))).level(-3)"],
  rise: ({ kit }) => snares(kit, "(n, bar) =>\n  bar % 2 ? roll(1 + (n >> 3)) : n % 2 === 0"),
  blow({ k, n, thin, last, stage }, { kit, beat: [kick, snare], knives, hop, stomp, fast }, { deep }) {
    return [`${KNIVES[knives[n % 3]](k > 1)}\nconst amen = drums("${kit}").ride(n => n % 2 === 0)\n  .kick(${kick})\n  .snare(${snare}).ghost([7, 9, 15, 23, 25])\n  .record(${fast}).play(cuts())`,
      `${deep}\nconst low = reese({ open: ${n ? 560 : 420} }).play(way.flatMap(\n  root => ${k % 2 ? `[0, 7, 0, ${hop}, 2, 0, 7, ${hop}]\n    .map(n => [deep(root) + n, 1/2])` : `[[deep(root), 3],\n    [deep(root) + ${hop}, 1, slide]]`}))`,
      !thin && stage && (k > 0 || last) ? `const stomp = drums("gabber")\n  .kick(${stomp[(k + n) % 3]})` : ""];
  },
};
export const GENRES = { trap: TRAP, "witch-house": WITCH, dubstep: DUBSTEP, "black-metal": METAL, breakcore: BREAKCORE };
/** How she stands at the desk beside what a genre has there already; `want` is how loud all of her is against all of the others where it is loudest, in dB over 200 Hz; `{ lead }` is that of who leads alone, whose own band stands where the text has it. */
export const DESK = {
  house: { "guest all": { level: -4, room: -26, duck: 0.15 }, "guest voice": { level: -2, room: -15, echo: -20, duck: 0.08, cut: 120 }, "guest groove": { level: -1, room: -22, duck: 0.2, cut: 90 }, "guest bed": { level: -4, room: -22, duck: 0.35, cut: 110 }, "guest band": { level: -2, room: -22, duck: 0.3, cut: 90 }, "guest drums": { level: -5, duck: 0.1 } },
  want: { trap: { lead: 0 }, "witch-house": 0, dubstep: 0, "black-metal": 0.5, breakcore: 2 },
};
