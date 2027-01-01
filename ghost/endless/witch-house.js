// The question has a hole in it. Who fills it depends on what survived the last turn.
import { MOUTH, hers } from "./his.js";
import { mark } from "../../music/random.js";
import { endless } from "./endless.js";
import { Held, grounded, unfit } from "./held.js";
import { dec, num, wrapped } from "./deal.js";
import { contour, sung } from "./tune.js";
import { THREADS, plain } from "./witch-house-threads.js";

// The last number is the level when left to tell the story alone.
const bells = [
  ["bell", '"dark"', 4, 48, 92, null, 0], ["bell", '"glass"', 5, 57, 98, null, 0], ["musicbox", "", 5, 58, 98, null, -4],
  ["vibraphone", "", 4, 50, 92, null, 0], ["piano", "", 4, 48, 94, null, 0], ["epiano", "", 4, 48, 94, null, -2],
  ["tonewheels", "", 4, 48, 89, null, -3], ["pluck", "", 5, 52, 95, null, 2], ["lead", "", 4, 48, 92, null, -3],
  ["harp", "", 4, 45, 94, null, 0], ["harpsichord", "", 4, 48, 88, null, -2], ["koto", "", 4, 50, 88, null, -1],
  ["glockenspiel", "", 5, 65, 103, null, -4], ["organ", '"reed"', 4, 48, 88, null, -3], ["marimba", "", 4, 45, 91, null, 0],
];
const distant = [
  ["voice", '"oo"', 4, 47, 84, "aches", -1], ["voice", '"ah"', 3, 45, 82, "sings", -2], ["singer", '"treble"', 4, 55, 86, "aches", -1],
  ["strings", '"cello"', 3, 40, 76, "aches", 0], ["flute", "", 4, 56, 88, "sings", -1], ["theremin", "", 4, 50, 88, "aches", -3],
  ["witch", "", 4, 47, 82, null, -1], ["singer", '"soprano"', 4, 55, 86, "sings", -1],
  ["voice", '"oh"', 4, 50, 83, "sings", -2], ["singer", '"alto"', 4, 52, 80, "aches", -2], ["strings", '"viola"', 4, 50, 84, "sings", -1],
  ["ney", "", 4, 57, 88, "aches", -2], ["violin", "", 4, 57, 94, "sings", -3], ["clarinet", "", 4, 52, 88, "sings", -2], ["erhu", "", 4, 60, 93, "aches", -3],
];
const packs = {
  thread: THREADS, lead: [...bells, ...distant.slice(2, 6), ...distant.slice(11)], second: [...distant, ...bells.slice(0, 4), ...bells.slice(9, 13)],
  kit: ["wide", "machine", "dusty", "gabber", "tight", "dub", "steel", "heavy", "hall", "press"],
  tops: ["tight", "machine", "wide", "gabber", "studio", "room", "press", "break", "metal"],
  wall: ["saw", "strings", "air", "saw", "glass", "warm", "saw", "dark", "viola"],
  floor: ["lean", "slide", "knock", "reese", "hold", "drag", "hold", "deep", "water", "horn", "hollow", "hold"],
  relation: ["tape", "mirror", "wait", "witness", "left", "right", "inside", "drift", "catch", "swing"],
  mode: ["minor", "harmonic", "phrygian", "dorian", "minor", "harmonic", "minor", "hijaz"], pace: [92, 106, 114, 118, 124, 130, 136, 142],
  meter: [4, 4, 3, 4, 4, 4],
  span: ["uneven", "even", "short", "long"], entry: ["mist", "alone", "low", "drums", "clock"],
  ends: ["alone", "hit", "fade", "slow"], blows: [2, 2, 1, 2],
  stride: ["bare", "march", "late", "tide", "broken"],
};

/** A kick big enough for the half-time space around it. */
function pulse(rand, m, kit) {
  const bar = 4 * m, back = m === 3 ? rand.pick(4, 6, 8) : rand.pick(8, 8, 8, 7, 9);
  const hit = (extra) => [...new Set(extra.filter((n) => n % bar !== back))].sort((a, b) => a - b);
  const step = () => rand.pick(3, 5, 6, 6, bar - 5, bar - 4, bar - 3, bar - 2);
  const foot = hit([0, step(), rand.pick(bar, bar, bar + 2, bar + 4), bar + step()]);
  const push = hit([...foot, step(), bar + step(), 2 * bar - rand.pick(1, 2, 4)]);
  const end = hit([0, step(), step(), bar, bar + step(), 2 * bar - rand.pick(1, 2, 3)]);
  const flake = rand.pick(2, 3, 4), off = rand.int(0, flake - 1), teeth = rand.pick(3, 4, 6);
  const clap = ["tight", "dusty", "wide", "machine", "gabber", "heavy"].includes(kit);
  return { foot, push, end, back, flake, off, teeth, hit: clap ? rand.pick("snare", "snare", "clap") : "snare", late: rand.pick(1, 2, 3) };
}

function floor(s, name, style, bars) {
  const { rand, head: { meter: m }, way } = s, root = way[0], common = { id: "low", name, tail: [], octave: 1, loud: 0.038 };
  if (style === "hold") {
    const from = rand.pick("deep", "horn", "wub", "hollow"), into = rand.pick("growl", "tear", "grind", "yoi"), turns = rand.int(2, 7);
    const rate = rand.pick(`1/4 + ${rand.int(2, 5)} * t ** 2`, `4 - 3 * t`, `1/2 + 3 * Math.sin(${turns} * t) ** 2`);
    return { ...common, fn: null, way: false, make: `wobble("${from}", { into: ["${into}"] })`, lows: () => [root], rows: () => `  .play([[${root}, ${bars * m}]])\n  .rate(t => ${rate})\n  .into(t => 0.5 - 0.5 * Math.cos(${turns} * t))` };
  }
  if (["deep", "water", "horn", "hollow"].includes(style)) {
    const turns = rand.int(2, 7), rate = rand.pick(`1/4 + ${turns} * t`, `1 + 2 * Math.cos(t * ${turns}) ** 2`, `${turns} - ${turns - 1} * t ** 2`);
    return { ...common, way: true, fn: null, make: `wobble("${style}", { level: -4 })`, lows: (song) => song.way,
      rows: () => `  .play(way.map(n => [n, ${m}]))\n  .rate(t => ${rate})` };
  }
  const sub = style !== "reese" && style !== "drag", hop = rand.pick(2, 4, 7), late = rand.pick(1/2, 1, 3/2);
  const line = {
    lean: `[[hard(root), ${num(m - late)}], [root + hop, ${num(late)}, slide]]`,
    slide: `[[root, ${m - 2}], [root + hop, 1, slide],\n   [root, 1]]`,
    knock: `[[root, 1, hard], [root, ${m - 2}, hard],\n   [root + hop, 1]]`,
    reese: `[[root, ${num(m - 1/2)}], [root + hop, 1/2]]`,
    drag: `[[rest, 1/2], [root, ${num(m - 1)}], [root + hop, 1/2]]`,
  }[style];
  return { ...common, way: true, make: sub ? `sub808({ drive: ${dec(rand.between(2.4, 4))}, ring: 2.5 })` : `reese({ open: ${rand.int(650, 1100)}, drive: 3, level: -4 })`, lows: (song) => song.way,
    fn: () => `const sink = (root, hop = ${hop}) =>\n  ${line}`, rows: () => "  .play(way.flatMap(n => sink(n)))" };
}

// One turn is four bars. Both live parts keep their place through the cuts, even where neither sounds.
function duet(s, roots, left, right) {
  const { rand, cards, head: { meter: m } } = s, { relation } = cards;
  const split = () => rand.pick(1, 1, 1/2, m / 2, m - 1), a = split(), b = split();
  // A mirror shifts the clock by whole bars, so its two attacks need the same place in each bar.
  const time = relation === "mirror" ? [m - a, a, m - a, a, m - a, a, m - a, a] : [m - a, a, m - b, b, m - a, a, m - 1, 1];
  const high = rand.pick(5, 6), lag = rand.pick(1, 2), wait = rand.pick(3, 4, 5);
  let hook;
  for (let i = 0; i < 18; i++) {
    const first = rand.pick(1, 3, 5), end = rand.pick(1, 3, 5), top = rand.pick(6, 7, 8);
    const tune = hers()?.bones(8, rand) ?? [first, top, top - 1, rand.pick(1, 2, 3), first, rand.pick(3, 4, 5), rand.pick(2, 3, 5), end];
    const y = sung(tune.map((d, k) => [d, time[k]]), roots, m);
    if (!hook || y > hook.y) hook = { tune, y };
  }
  s.song = hook.y;
  const trace = [], answers = new Set(), alive = new Set(), moves = new Set();
  let failed = 0, freed = 0, returned = 0, lost = 0, adopted = 0, rescued = 0, shared = 0;
  let age = 99, silence = 0, j = 0, call = null;
  const pass = (k) => Math.floor(k / 8) % 3;
  const holes = rand.shuffle([1, 2, 3, 5, 6, 7]);
  const loop = (name, body, before = "") => `function* ${name}() {${before}
  for (let i = 0;; i = (i + 1) % 8) {
${body}
  }
}`;
  const then = (name, when) => `${name}.at(now.time - ${when})`;
  const past = then(left, 4 * m), previous = then(right, 4 * m);
  let rules;
  if (relation === "tape") rules = [
    `const wait = ${wait} * ${4 * m}`,
    loop("ask", `    const d = ${then(right, "1/4")}
    const n = tune[i] || (d ? 9 - d : rest)
    yield [note(n), time[i]]`),
    loop("reply", `    const old = ${then(left, "wait")}
    const wear = Math.min(${num(Math.max(...time))}, now.time / wait | 0)
    row[i] = time[i] < wear ? rest : note(old)
    yield show(row.join(" "), [row[i], time[i]])`, "\n  const row = []"),
  ];
  if (relation === "mirror") rules = [
    loop("ask", `    const d = ${then(right, m)}
    yield [note(tune[i] || d), time[i]]`),
    loop("reply", `    const ago = (4 - ahead) * ${m}
    const d = ${then(left, "ago")}
    const n = note(d ? 9 - d : rest)
    yield show(ahead, [n, time[i]])`),
  ];
  if (relation === "wait") rules = [
    loop("ask", `    if (${then(right, "1/4")}) {
      j = (j + 1) % 8
      age = 99
    }
    const n = ++age >= retry ? tune[j] : rest
    if (n) age = 0
    yield show(j + 1, [note(n), time[i]])`, "\n  let age = 99, j = 0"),
    loop("reply", `    const d = ${left}.at()
    if (d) { last = d; quiet = 0 }
    else quiet++
    const n = quiet === ${lag} && last ? 9 - last : rest
    yield [note(n), time[i]]`, "\n  let quiet = 0, last = rest"),
  ];
  if (relation === "witness") rules = [
    `const turn = () => Math.floor(now.bar / 4) % 3`,
    loop("ask", `    const d = ${past}
    const long = time[i] > 1 ? d : rest
    const n = turn() === 0 ? tune[i] : long
    const gift = ${previous}
    yield [note(n || (turn() === 2 ? gift : rest)),
           time[i]]`),
    loop("reply", `    const d = ${past}
    const high = d >= ${high} ? d : rest
    const mine = ${previous}
    const n = turn() === 1 ? high : mine || d
    row[i] = turn() ? note(n) : rest
    yield show(row.join(" "), [row[i], time[i]])`, "\n  const row = []"),
  ];

  // Play the two lines out in slots before accepting the song. The Lab compares this trace to the kit's actual notes.
  function scene(k, bars, quiet) {
    const tune = [...hook.tune], ahead = k < 3 ? -1 : k < 8 ? 0 : k < 17 ? 1 : 0;
    const retry = [1, 9, 12].includes(k) ? lag : lag + rand.pick(1, 2);
    if (k % 3 === 1) tune[3] = rand.pick(3, 4, 5);
    if (k % 4 === 2) tune[6] = high;
    if (k % 3) tune[7] = rand.pick(1, 3, 5);
    if ((relation === "mirror" || relation === "tape") && k >= 3 && k !== 13) {
      for (const i of holes.slice(0, rand.pick(2, 3, 4))) tune[i] = 0;
      if (k === 11 || k === 16) tune.fill(0);
    }
    for (let step = 0; step < bars * 2; step++) {
      const t = trace.length, i = t % 8, d = tune[i], prior = trace[t - 8] ?? [null, null];
      let x = null, y = null, changed = false;
      if (relation === "tape") {
        const old = trace[t - wait * 8]?.[0], last = trace[t - 1]?.[1];
        x = d || (last ? 9 - last : null);
        y = time[i] < Math.min(Math.max(...time), Math.floor(t / (8 * wait))) ? null : old ?? null;
        if (!quiet && !d && x) { answers.add(t); changed = true; }
        if (!quiet && old && !y) lost++;
        if (!quiet && y && answers.has(t - wait * 8)) returned++;
      } else if (relation === "mirror") {
        const old = trace[t - 8 + 2 * ahead]?.[0], seen = trace[t - 2]?.[1];
        y = old ? 9 - old : null;
        x = d || seen || null;
        if (!quiet && !d && seen) {
          changed = true;
          if (ahead > 0 && seen !== 9 - hook.tune[i] && seen !== hook.tune[i]) adopted++;
        }
      } else if (relation === "wait") {
        if (trace[t - 1]?.[1]) { j = (j + 1) % 8; age = 99; }
        if (++age >= retry) { x = quiet ? null : tune[j]; age = 0; }
        if (x) {
          if (call && silence < lag) failed++;
          call = x; silence = 0;
        } else if (++silence === lag && call && !quiet) {
          y = 9 - call; changed = true;
          if (failed) freed++;
        }
      } else {
        const [one, two] = prior;
        if (!pass(t)) x = d;
        else if (pass(t) === 1) { x = time[i] > 1 ? one : null; y = one >= high ? one : null; }
        else {
          x = one || two; y = two || one;
          if (!quiet && one && !two) { rescued++; changed = true; }
          if (!quiet && two && !one) { returned++; changed = true; }
          if (!quiet && !one && !two && trace[t - 16][0]) shared++;
        }
      }
      if (quiet) x = y = null;
      if (changed) { alive.add(Math.floor(t / 2)); moves.add(`${x}/${y}`); }
      trace.push([x, y]);
    }
    const knob = relation === "mirror" ? `const ahead = ${ahead}` : relation === "wait" ? `const retry = ${retry}` : "";
    return [`const tune = [${tune.join(", ")}]`, `const time = [${time.map(num).join(", ")}]`, knob,
      `const note = n => heat < 0.3 ? rest : n`, ...rules].filter(Boolean).join("\n");
  }
  function judge() {
    const events = [...alive], span = events.at(-1) - events[0] + 1;
    if (events.length < 4 || moves.size < 2 || !(span >= trace.length / 6)) return "a short conversation";
    if (relation === "tape" && !(lost && returned)) return "no second echo";
    if (relation === "mirror" && !adopted) return "no borrowed prediction";
    if (relation === "wait" && !freed) return "no release";
    if (relation === "witness" && !(rescued && returned && shared)) return "nothing to trade";
    cards.active = events.length; cards.spanBars = span; cards.trace = mark(JSON.stringify(trace));
    return null;
  }
  return { scene, judge };
}

// Make exactly as many inversions as there are turns before the landing.
function shuffle(rand, turns) {
  const ids = [1];
  for (let n = 2; n <= 8; n++) {
    const left = 28 - n * (n - 1) / 2;
    const skip = rand.int(Math.max(0, turns - left), Math.min(n - 1, turns));
    ids.splice(ids.length - skip, 0, n);
    turns -= skip;
  }
  return ids;
}

function ropes(s, roots, left, bars) {
  const { rand, cards, head: { meter: m } } = s;
  const spans = cards.blows === 2 ? [[0, 5], [8, 13]] : [[0, 13]];
  const at = (k) => bars.slice(0, k).reduce((a, b) => a + b, 0);
  const long = spans.some(([start, end]) => at(end) - at(start) > 55);
  const time = long ? [m - 1, 1] : rand.pick([m - 2, 1/2, 1, 1/2], [1/2, 1/2, m - 2, 1], [1, m - 2, 1/2, 1/2]);
  const cycle = 8 / time.length, home = { left: 0, right: 6, inside: 3 }[cards.relation];
  let tune, best = -Infinity;
  for (let i = 0; i < 16; i++) {
    const own = hers()?.bones(8, rand), notes = own ?? contour(rand, 8).map((n) => Math.min(n, 8));
    if (!own) notes[7] = rand.pick(1, 3, 5);
    const fit = sung(notes.map((n, k) => [n, time[k % time.length]]), roots, m);
    if (fit > best) { tune = notes; best = fit; }
  }
  s.song = best;
  const paths = spans.map(([start, end]) => {
    const length = at(end) - at(start), turns = Math.floor((length - 1) / cycle);
    return { start, end, begin: at(end) - turns * cycle, turns, seed: shuffle(rand, turns) };
  });
  const trace = [], voices = [], straight = [1, 2, 3, 4, 5, 6, 7, 8];
  let row = straight.slice(), i = 0, swaps = 0, heard = 0, failed = false;
  function scene(k, count) {
    const { seed, begin } = paths.findLast((x) => x.start <= k);
    const seek = [3, 10, 11].includes(k) ? (home + 4) % 7 : home;
    for (let b = at(k); b < at(k) + count; b++) {
      if (b === begin) { row = [...seed]; i = 0; }
      if (paths.some(({ end }) => at(end) === b) && (i || row.join("") !== "12345678")) failed = true;
      voices.push(tune[row[i] - 1]);
      for (let step = 0; step < time.length; step++) {
        trace.push(tune[row[i] - 1]);
        if (++i < 8) continue;
        i = 0;
        let j = -1;
        for (let n = 0; n < 7; n++) if (row[n] > row[n + 1] && (j < 0 || Math.abs(n - seek) < Math.abs(j - seek))) j = n;
        if (j < 0) continue;
        if (tune[row[j] - 1] !== tune[row[j + 1] - 1]) heard++;
        row.splice(j, 2, row[j + 1], row[j]); swaps++;
      }
    }
    const order = [0, 1, 2, 3, 4, 5, 6].sort((a, b) => Math.abs(a - seek) - Math.abs(b - seek));
    return `const seek = [${order.join(", ")}], begin = ${begin * m}
class Ropes extends Array { wrong() {
  return seek.find(i => this[i] > this[i+1]) ?? -1
}}
const seed = new Ropes(${seed.join(", ")})
const tune = [0, ${tune.join(", ")}]
let time = [${time.map(num).join(", ")}], solved = false
function* ask() {
  let r = new Ropes(1, 2, 3, 4, 5, 6, 7, 8)
  for (let i = 0;; i = (i + 1) % 8) {
    if (now.time === begin) { r = seed; i = 0 }
    const j = r.wrong(), tag = r.join("")
    solved = now.time >= begin && j < 0
    const p = tag.slice(j, j+2)
    const sign = j < 0 ? tag : tag.replace(p, "[$&]")
    yield show(sign, [tune[r[i]], time[i % ${time.length}]])
    if (i === 7 && j >= 0) r.splice(j,2,r[j+1],r[j])
  }
}
function* reply(){for (;;) yield [${left}.at(), ${m}]}`;
  }
  function judge() {
    if (failed || paths.some((p) => p.turns < 2) || swaps !== paths.reduce((n, p) => n + p.turns, 0)) return "missed the landing";
    if (heard < 0.8 * swaps) return "inaudible swaps";
    cards.swaps = swaps; cards.trace = mark(JSON.stringify([trace, voices]));
    return null;
  }
  return { scene, judge };
}

// One extra turn in the same time, or the same number with a tide that runs out and back.
function canon(s, roots, right, bars) {
  const { rand, head: { meter: m }, cards } = s, { relation } = cards;
  const period = rand.pick(2, 4, 4), until = bars.slice(0, 13).reduce((a, b) => a + b);
  const rounds = Math.ceil(until / period), length = period * m;
  bars[11] += rounds * period - until;
  const split = rand.pick(1/2, 1, 1, m / 2), time = Array.from({ length: 2 * period }, (_, i) => i % 2 ? split : m - split);
  const extra = relation === "swing" ? 0 : 1, count = rounds + extra, end = count * length;
  const clock = (x) => {
    if (relation === "swing") return x - Math.min(x, end - x) / count;
    if (relation === "catch") return x - (x + Math.max(0, 2 * x - end)) / (2 * count);
    return x * rounds / count;
  };
  const strikes = [];
  for (let x = 0, i = 0; x < end; x += time[i++ % time.length]) strikes.push(clock(x));
  let best = -Infinity, tune;
  for (let i = 0; i < 16; i++) {
    const own = hers()?.bones(time.length, rand), notes = own ?? contour(rand, time.length).map((d) => Math.min(8, d));
    if (!own) notes[notes.length - 1] = rand.pick(1, 3, 5);
    const fit = sung(notes.map((d, k) => [d, time[k]]), roots, m);
    if (fit > best) { tune = notes; best = fit; }
  }
  s.song = best;
  let other = 0, apart = 0;
  for (let x = 0, i = 0; x < rounds * length; x += time[i++ % time.length]) {
    while (strikes[other + 1] <= x) other++;
    if (x - strikes[other] > 1/4 && tune[i % tune.length] !== tune[other % tune.length]) apart++;
  }
  const bend = relation === "catch" ? "(x + Math.max(0, 2*x - end)) / (2*count)" : relation === "swing" ? "Math.min(x, end - x) / count" : "x / count";
  const scene = (k) => `const turns = ${rounds}, slip = ${k < 13 ? 1 : 0}
const count = turns${extra ? " + slip" : ""}
const end = count * ${length}
const bend = x =>
  ${bend}
const clock = x => x - slip * bend(x)
const tune = [${tune.join(", ")}]
const time = [${time.map(num).join(", ")}]
const round = tune.map((d, i) => [d, time[i]])
const all = Array(count).fill(round).flat()
function* ask() {
  for (;;) for (const [d, b] of round) {
    const age = ${right}.since()
    const same = ${right}.at() === d
    const n = age && same ? rest : d
    yield show(age.toFixed(2), [n, b])
  }
}`;
  const judge = () => {
    if (Math.abs(clock(end) - rounds * length) > 1e-6 || apart < rounds) return "the clocks never part or never meet";
    cards.apart = apart; cards.meet = rounds * period;
    return null;
  };
  return { scene, judge };
}

// Pick the cuts before playing the parts. No lengthening a verse after the listeners have heard it.
function cuts(rand, cards, bpm) {
  const target = Math.round(rand.int(134, 169) * bpm / (60 * cards.meter));
  const pool = { even: [2, 4, 4, 4, 6], uneven: [2, 3, 5, 7], short: [1, 2, 3, 4], long: [2, 4, 6, 8] }[cards.span];
  const bars = Object.keys(plain).map(() => rand.pick(pool));
  bars[4] = bars[12] = 1;
  const free = bars.map((_, i) => i).filter((i) => i !== 4 && i !== 12 && (cards.floor !== "hold" || i < 13 || i > 17));
  if (cards.floor === "hold") bars.splice(13, 5, ...rand.shuffle(rand.pick([4, 4, 4, 4, 4], [2, 4, 4, 4, 6], [2, 2, 4, 4, 8])));
  for (let delta = target - bars.reduce((a, b) => a + b); delta;) {
    const choices = free.filter((i) => delta > 0 ? bars[i] < 9 : bars[i] > ([0, 5, 13].includes(i) ? 3 : 2));
    if (!choices.length) break;
    const i = rand.pick(choices), step = Math.sign(delta) * (Math.abs(delta) > 1 && bars[i] > 3 ? 2 : 1);
    bars[i] += step; delta -= step;
  }
  return bars;
}

class House extends Held {
  // A silent listener still needs to hear the whole song.
  spare() { return []; }
  render() {
    const rows = super.render().split("\n").filter(Boolean), out = [];
    for (const row of rows) {
      const last = out.at(-1);
      if (row.startsWith("  .") && last.length + row.length - 2 <= 54) out[out.length - 1] += row.slice(2);
      else out.push(row);
    }
    return out.join("\n");
  }
}

function write(rand, cards, words) {
  const his = hers();
  if (his) Object.assign(cards, { meter: his.meter, mode: his.mode, ...(his.mouth && { lead: [...MOUTH(), null, 0] }) });
  const s = new House(rand, cards, words), { meter: m, kit, stride, entry, ends, relation } = cards;
  const bpm = his?.bpm ?? cards.pace + rand.int(-3, 3), key = `${his?.tone ?? rand.pick("e", "f", "f#", "g", "g#", "a", "bb")} ${cards.mode}`;
  s.head = { bpm, key, meter: m, room: [rand.int(32, 63) / 10, rand.pick(0.4, 0.55, 0.62)], echo: [rand.pick(1/2, 3/4, 1, 3/2), rand.pick(0.38, 0.45, 0.52)] };
  const roots = [1, rand.pick(6, 4, 3, 1), rand.pick(1, 1, 3, 6), rand.pick(7, 5, 4, 1)];
  if (his) roots.splice(0, 4, ...his.way);
  else if (cards.mode === "phrygian" || cards.mode === "hijaz") roots[rand.pick(1, 3)] = 2;
  s.way = grounded(roots, [key]);
  for (const word of "sink show now time tune note ask reply retry ahead wait turn ago row last quiet j age d old gift mine long wear seed begin seek solved rise clock round slip turns all".split(" ")) s.names.add(word);
  const band = { lead: s.name("lead"), second: s.name("voice"), wall: s.name("pad"), low: s.name("low"), beat: s.name("drums"), hats: s.name("extra") };
  const bars = cuts(rand, cards, bpm), sorting = ["left", "right", "inside"].includes(relation);
  const clock = ["drift", "catch", "swing"].includes(relation);
  const pair = clock ? canon(s, roots, band.second, bars) : sorting ? ropes(s, roots, band.lead, bars) : duet(s, roots, band.lead, band.second);
  if (sorting) s.head.echo = null;
  const bright = ["musicbox", "harpsichord", "glockenspiel"].includes(cards.lead[0]) || cards.lead[1] === '"glass"';
  const p = pulse(rand, m, kit), level = kit === "gabber" ? -3 : kit === "machine" ? -0.5 : -1;
  const chime = rand.pick("rim", "rim", "open"), dust = rand.int(1, 4 * m - 2), second = rand.int(1, 4 * m - 1);
  const detune = dec(rand.between(0.46, 0.87)), octave = rand.pick(3, 4, 4), top = rand.int(55, 83) * 100;
  const early = cards.floor === "hold" ? rand.pick("knock", "reese", "lean") : cards.floor;
  const bass = floor(s, band.low, early, 4), deep = floor(s, band.low, cards.floor, 20);
  const two = !clock && cards.blows === 2, held = cards.floor === "hold";
  const firstEnd = rand.pick(6, 7, 7), lastEnd = held ? 17 : rand.pick(15, 16, 17);
  const expose = sorting ? 11 : { tape: 5, mirror: 10, wait: 10, witness: 9 }[relation];
  const wind = rand.fork("weather"), turns = dec(wind.between(1.5, 9)), swell = dec(wind.between(0.5, 3));
  const weather = wind.pick(`  .filter(t => 0.2 + 0.65 * t ** ${swell})`,
    `  .filter(t => 0.86 - 0.64 * t ** ${swell})`,
    `  .filter(t => 0.6 - 0.3 * Math.cos(${turns} * t))`,
    `  .filter(t => 0.5 + 0.35 * Math.sin(${turns} * t))`,
    `  .pan(t => 0.6 * Math.sin(${turns} * t))`,
    `  .room(t => -11 + 5 * Math.cos(${turns} * t))`,
    `  .room(t => -19 + 9 * t ** ${swell})`);
  const acts = Object.keys(plain);
  for (const [k, what] of acts.entries()) {
    const quiet = k === 12 || k === 4 && two, naked = k === expose && !(two && k === 5) || k === 8 || k === 19 && ends !== "hit";
    const drop = k === 5 && two || k === 13 || k === 19 && ends === "hit";
    const full = two && k >= 5 && k <= firstEnd || k >= 13 && k <= lastEnd || drop;
    const thin = k === 6 && rand.chance(0.3) || k === 15 && stride === "tide";
    const beat = full ? !thin : k === 0 ? entry === "drums" : stride === "march" || stride !== "late" && rand.chance(0.46);
    const wall = full ? drop || rand.chance(0.74) : k === 0 ? entry === "mist" : rand.chance(0.32) || k === 18 && ends === "fade";
    const low = full || (k === 0 ? entry === "low" : rand.chance(0.4));
    const hats = full ? !bright || stride !== "bare" : k === 0 ? entry === "clock" : rand.chance(0.46);
    s.voices = [];
    s.heat = quiet ? 0.22 : full ? 1 : naked ? 0.42 : rand.pick(0.46, 0.51, 0.58, 0.64);
    s.head.bpm = k === 19 && ends === "slow" ? Math.round(0.76 * bpm) : k === 11 && stride === "broken" ? Math.round(bpm * 1.09) : bpm;
    {
      const code = pair.scene(k, bars[k], quiet);
      for (const id of ["lead", "second"]) {
        const [who, kind, o, , , means, gain] = cards[id], first = id === "lead";
        const make = `${who}(${kind ? `${kind}, ` : ""}{ octave: ${o} })`;
        const tail = [...(means ? [`  .means("${means}")`] : []), `  .level(${gain - (full ? 2 : 4)})`];
        s.put({ id, name: band[id], make, fn: first ? () => code : null, way: true, tail, loud: quiet ? 0 : 0.015,
          rows: () => !first && clock ? "  .play(timed(all, clock))" : `  .play(${first ? "ask" : "reply"}())` });
      }
    }
    // A fading tape needs a chord under it. For the ropes the wall waits in silence for the last swap itself.
    const worn = !full && (k === 11 || k === 16) && (relation === "tape" || relation === "mirror");
    if (sorting ? k <= 13 || full : !quiet && !naked && (wall || worn)) {
      const kind = cards.wall, o = drop || sorting ? 4 : octave, cloth = kind === "viola" ? 'strings("viola",' : `haze("${kind}",`;
      const make = kind === "saw" ? `supersaw({ octave: ${o}, detune: ${detune}, open: ${top} })` : `${cloth} { octave: ${o}, duck: 0.7, cut: 160, room: -11 })`;
      const gain = kind === "saw" ? -6 : kind === "glass" || kind === "air" ? -4 : -5;
      const rise = () => `function* rise() { for (let i = 0;;) {
  if (!solved) i = 0
  yield solved ? chord(way[i++ % 4], ${m}) : [rest, ${m}]
}}`;
      s.put({ id: "wall", name: band.wall, make, way: true, loud: full ? 0.026 : sorting ? 0 : 0.006,
        fn: sorting ? rise : null, rows: () => sorting ? "  .play(rise())" : `  .play(way.map(n => chord(n, ${m})))`,
        tail: full || sorting ? [`  .level(${gain + (drop ? 1.5 : 0)})`] : [weather, "  .level(-13)"] });
    }
    if (quiet) s.hush = m - 1;
    else if (!naked) {
      if (low) {
        const part = k >= 13 && k < 18 ? deep : bass;
        s.put(full ? part : { ...part, loud: 0.008, tail: ["  .level(-11)"] });
      }
      if (beat) {
        const { back, late, hit } = p, busy = k === 7 || k === 16 || stride === "march", kicks = k === lastEnd ? p.end : busy ? p.push : p.foot;
        const answer = busy ? [back, 4 * m + back, 4 * m + back + late] : [back];
        s.put({ id: "beat", name: band.beat, make: `drums("${kit}", { level: ${full ? level : level - 9} })`, loud: full ? 0.042 : 0.008,
          rows: () => [sorting ? `  .kick(n => !n || n === 3 + ${band.second}.at())` : wrapped("  .kick([", kicks.map(String), "])"),
            ...(stride === "bare" ? [] : [`  .${hit}([${answer.join(", ")}])`])].join("\n") });
      }
      if (hats) {
        const speed = [3, 7, 11, 16].includes(k) ? rand.pick(2, 3, 4) : 0;
        const every = speed ? 2 : p.flake, test = `n % ${every} === ${p.off % every}`;
        const rule = speed ? `n >= ${4 * m - speed} ? roll(${p.teeth}) : ${test}` : test;
        s.put({ id: "hats", name: band.hats, make: `drums("${cards.tops}", { level: ${full ? -3 : -10} })`, loud: 0.004,
          rows: () => clock ? `  .hat([[1, turns / (turns + slip)]])\n  .${chime}([${dust}, ${4 * m + second}])` :
            `  .hat(n => ${rule})\n  .${chime}([${dust}, ${4 * m + second}])` });
      }
    }
    if (k === 19 && ends === "hit") s.hush = m - 1;
    s.say(what, bars[k], { drop });
  }
  s.failed = pair.judge();
  return s;
}

export default endless({
  genre: "witch-house", packs, plain, write,
  counts: { relation: 5, stride: 3, wall: 3, tops: 2, lead: 4, second: 2, kit: 2, floor: 2, pace: 1, mode: 1, meter: 0.5, entry: 2, ends: 1, span: 1 },
  redraw: [[10, ["span", "entry", "stride", "ends", "blows"]], [30, ["lead", "second", "meter", "pace", "floor", "mode", "wall", "tops", "kit"]]],
  judge: (s) => s.failed ? { y: null, why: s.failed } : unfit(s) ?? { y: 0.8 * s.song + 0.2 * Math.max(0, 1 - Math.abs(s.time - 152) / 100) },
});
