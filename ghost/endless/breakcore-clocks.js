// Metric modulation around 200 bpm, converging timed canons meeting on the blow, and odd-meter 17-over-16 riffs shared by drum and synth, all crossed with a living break.
import { num, wrapped } from "./deal.js";
import { odd, turn } from "./clocks.js";

const PHRASES = {
  3: "[[5, 1], [6, 1/2], [8, 1/2], [7, 1]]",
  4: "[[5, 3/2], [6, 1/2], [8, 1], [7, 1]]",
  5: "[[5, 3/2], [6, 1/2], [8, 2], [7, 1]]",
};

export const CLOCKS = {
  // Metric modulation (e.g. 150 * 4/3 = 200 bpm): before the blow a cross-pulse ticks; on the blow it becomes the beat while a timed clock and living break ride the ratio.
  mod: {
    letter: ["gear", "rate", "pull"],
    values: () => ["4/3", "3/2", "5/4"],
    prep: (rand, name) => {
      const lo = rand.pick(150, 152, 160, 144, 156);
      const t = turn(rand, lo, { low: 184, high: 212, ratios: [[4, 3], [5, 4], [4, 3]] }) ?? { bpm: 200, says: "150 * 4/3", pulse: [[1, 3 / 4]], rows: "[[1, 3/4]]", ratio: 4 / 3 };
      const tick = name(["tick", "pulse", "clock", "gear_"]);
      const chime = name(["dial", "hour", "noon_", "pin"]);
      const peal = name(["peal", "ring_", "call_", "bell_"]);
      const who = rand.pick('bell("glass")', "musicbox()");
      return { lo, hi: Math.round(t.bpm), says: t.says, prePulse: t.rows, invPulse: t.rows === "[[1, 3/4]]" ? "[[1, 4/3]]" : "[[1, 5/4]]", tick, chime, peal, who };
    },
    others: ({ tick, chime }) => [tick, chime],
    code: ({ her, many, snare, letter, cuts, tick, chime, peal, who, invPulse }) => {
      const M = many / 2, L = 2 * M, line = PHRASES[M] ?? PHRASES[4];
      return `const ${peal} = ${line}
const ${tick} = drums("tight").hat(${invPulse}).level(-7)
const ${chime} = ${who}.level(-10).play(timed(
  [...${peal}, ...${peal}], x => ${L}-(${L}-x)/${letter}))
function* ${cuts}() { for (;;) {
  const i = 2*now.beat, d = ${her}.at() ?? 0
  const r = ${letter}, hit = now.time % (1/r) < .26
  const on = hit || ${her}.speaks()
  yield show(r, i && on ? slice(
    hit ? ${snare} : (i + d + now.bar + ${7 * many}) % ${many},
    { times: hit ? 2 + (i + now.bar)%4 : 2 + i%3,
      climb: 12*(hit && i > ${many - 4}), back: !hit })
    : i + ${many}*(now.bar % 2)) } }`;
    },
  },
  // Two timed clocks racing against each other to meet on the blow (`noon = 4 * M`), plus an own-time 4/5 hat and a living break.
  canon: {
    letter: ["rate", "pull", "rush"],
    values: () => ["5/4", "4/3", "3/2"],
    prep: (rand, name) => ({
      peal: name(["peal", "ring_", "call_", "tune_"]),
      tick: name(["tick", "metr", "pulse", "step_"]),
      c1: name(["dial", "hour", "noon_", "pin"]),
      c2: name(["twin_", "race", "echo_", "gem"]),
      who: rand.pick('bell("glass")', "musicbox()"),
    }),
    others: ({ tick, c1, c2 }) => [tick, c1, c2],
    code: ({ her, many, snare, letter, cuts, peal, tick, c1, c2, who }) => {
      const M = many / 2, L = 2 * M, line = PHRASES[M] ?? PHRASES[4];
      return `const ${peal} = ${line}
const ${tick} = drums("tight").hat([[1, 4/5]]).level(-7)
const ${c1} = ${who}.level(-11)
  .play(timed([...${peal}, ...${peal}], x => x))
const ${c2} = ${who}.level(-11).play(timed(
  [...${peal}, ...${peal}], x => ${L}-(${L}-x)/${letter}))
function* ${cuts}() { for (;;) {
  const i = 2*now.beat, d = ${her}.at() ?? 0
  const r = ${letter}, hit = now.time%(1/r)<.24
  const b = now.bar%2, on = hit || ${her}.speaks()
  yield show(r, i && on ? slice(
    hit ? ${snare} : Math.floor((i+d)*r+now.bar)%${many},
    { times: 2 + Math.floor(r * 2) + i % 3,
      climb: 12*(b && i > ${many - 3}), back: !hit })
    : i + ${many}*(now.bar % 2)) } }`;
    },
  },
  // Polymetric riff (17, 15, 13, or 19 sixteenths over the bar) played by both a kick and a stab/bell, while the living break slices whenever the odd cycle crosses the bar line.
  odd: {
    letter: ["edge", "span", "bite_"],
    values: () => [2, 3, 4],
    prep: (rand, name, many) => {
      const r = odd(rand, { steps: [17, 15, 13, 19], meter: many / 2, gap: true });
      const riff = name(["riff", "odd_", "skew", "cycle"]);
      const kick = name(["thud", "foot", "punt", "ram"]);
      const bell_ = name(["stab_", "glint", "edge_", "ping"]);
      const who = rand.pick('bell("glass")', "musicbox()");
      return { r, riff, kick, bell_, who };
    },
    others: ({ kick, bell_ }) => [kick, bell_],
    code: ({ her, many, snare, letter, cuts, r, riff, kick, bell_, who }) => {
      const items = [...r.lengths.map((b) => `[root, ${num(b)}]`), "[rest, 1/2]"];
      const body = wrapped("  [", items, "]", 3);
      return `const ${riff} = (root = 1) =>\n${body}
const ${bell_} = ${who}.play(${riff}(5)).level(-10)
const ${kick} = drums("gabber").kick(${riff}()).level(-4)
function* ${cuts}() { for (;;) {
  const i = 2*now.beat, ph = now.time % ${num(r.beats)}
  const hit = ph < .5 || ph > ${num(r.beats - 0.5)}
  const on = hit || ${her}.speaks()
  yield show(ph.toFixed(1), i && on
    ? slice(hit ? ${snare} : (i + ${letter} + now.bar) % ${many},
      { times: hit ? ${letter} + i%3 : ${letter},
        climb: 12*(hit && i > ${many - 4}), back: !hit })
    : i + ${many}*(now.bar % 2)) } }`;
    },
  },
};
