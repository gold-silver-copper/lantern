// The question has a hole in it. Who fills it depends on what survived the last turn.
import { mark } from "../../music/random.js";
import { endless } from "./endless.js";
import { Held, grounded, seated, unfit } from "./held.js";
import { dec, num, wrapped } from "./deal.js";
import { sung } from "./tune.js";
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
  relation: ["tape", "mirror", "wait", "witness", "solo", "solo", "solo", "solo"],
  mode: ["minor", "harmonic", "phrygian", "dorian", "minor", "harmonic", "minor", "hijaz"], pace: [92, 106, 114, 118, 124, 130, 136, 142],
  meter: [4, 4, 3, 4, 4, 4], kind: ["pear", "water", "ink", "cup", "road", "rent"],
  span: ["uneven", "even", "short", "long"], entry: ["mist", "alone", "low", "drums", "clock"],
  ends: ["alone", "hit", "fade", "slow"], blows: [2, 2, 1, 2],
  stride: ["bare", "march", "late", "tide", "broken"],
};

/** The same little function as the player sees and as the writer hears. A string here is an input, not a note. */
function phrase(name, line, defaults) {
  const inputs = Object.entries(defaults);
  return {
    name, inputs,
    notes(...args) {
      const values = Object.fromEntries(inputs.map(([k, x], i) => [k, args[i] ?? x]));
      return line.map(([d, beats]) => [typeof d === "string" ? values[d] : d, beats]);
    },
    rows() {
      const head = inputs.map(([k, x]) => `${k} = ${x}`).join(", ");
      return `const ${name} = (${head}) =>\n` + wrapped("  [", line.map(([d, beats]) => `[${d ?? "rest"}, ${num(beats)}]`), "]");
    },
  };
}

/** An opening that is worth hearing twice, a reply and a cadence. Try them over the actual four chords. */
function melody(s, names, way) {
  const { rand, cards: { meter: m, kind } } = s, [call, reply] = names;
  let best;
  for (let i = 0; i < 18; i++) {
    const p = rand.pick(1, 3, 5, 5, 8), q = rand.pick(1, 3, 4, 5, 7), r = rand.pick(2, 3, 4, 6, 7), hold = m - rand.pick(1, 1/2, 3/2), tail = m - hold;
    const end = rand.pick(1, 3, 5, 8), peak = rand.pick(5, 6, 7, 8, 9), start = rand.pick(1, 3, 5), a = rand.pick(1/2, 1, 3/2);
    let left, right;
    if (kind === "water") {
      left = [["top", m - 2], [q, 1], [p, 1], ["end", m]];
      right = [[null, a], [p, 1/2], [q, m - a - 1/2], ["top", hold], ["end", tail]];
    } else if (kind === "ink") {
      left = [["top", 3/2], [q, 1/2], [start, m - 2], ["end", hold], [p, tail]];
      right = [...left.slice(0, 3), [r, 1], ["end", m - 1]];
    } else if (kind === "cup") {
      left = [[null, m - a - 1/2], ["top", a], [start, 1/2], ["end", hold], [start, tail]];
      right = [...left.slice(0, 3), [q, tail], ["end", hold]];
    } else if (kind === "road") {
      left = [[start, a], ["top", m - a], ["end", hold], [q, tail]];
      right = [...left.slice(0, 2), ["end", m]];
    } else if (kind === "rent") {
      left = [["top", hold], [p, tail], ["end", hold], [p, tail]];
      right = [["top", hold], [p, tail], [q, a], ["end", m - a]];
    } else {
      left = [["top", hold], [q, tail], ["end", m - a], [null, a]];
      right = [["top", hold], [q, tail], [r, m - 2], [p, 1], ["end", 1]];
    }
    const first = phrase(call, left, { top: peak, end: r }), other = phrase(reply, right, { top: peak, end });
    const x = [peak, r], z = [rand.pick(peak, start, peak, 8), end], tune = [...first.notes(...x), ...other.notes(...z)];
    const y = sung(tune, way, m) - 0.025 * Math.max(0, Math.abs(peak - end) - 3);
    if (!best || y > best.y) best = { first, other, x, z, y };
  }
  return best;
}

/** A kick big enough for the half-time space around it. The second bar can omit its one. */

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
    const tune = [first, top, top - 1, rand.pick(1, 2, 3), first, rand.pick(3, 4, 5), rand.pick(2, 3, 5), end];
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

// The soloist changes a phrase at a time. The same intervals played twice as slowly make the quiet middle.
function solo(s, roots, name) {
  const { rand, cards } = s, { first, other, x, z, y } = melody(s, [s.name("motif"), s.name("motif")], roots);
  s.motif = first; s.song = y;
  const ask = { args: x }, answer = { m: other, args: z };
  const climb = { args: [Math.min(10, x[0] + rand.pick(1, 2, 3)), x[1]] };
  const land = { m: other, args: [z[0], rand.pick([1, 3, 5, 8].filter((d) => d !== z[1]))] };
  const seat = seated(s, cards.lead, [ask, answer, climb, land], [s.head.key]);
  s.seats = [seat];
  const [a, b, c, d] = seat.calls, refrain = [a, b], paths = [[a], [a, a], [a, d], [c, b], [a, b, c, d], [c, d]];
  const speed = dec(rand.between(0.8, 5)), side = rand.pick(-1, 1);
  const breath = rand.pick(`  .pan(t => ${side * 0.55} * Math.sin(${speed} * t))`,
    `  .echo(t => -16 + 7 * Math.sin(${speed} * t))`, `  .room(t => -11 + 6 * t ** ${speed})`,
    `  .filter(t => 0.8 + 0.19 * Math.cos(${speed} * t))`);
  // A dying stroke leaves much more air between attacks when the phrase slows down.
  const brief = ["koto", "marimba", "harp", "pluck"].includes(cards.lead[0]);
  return (k, drop, quiet, alone) => {
    if (quiet) return;
    let calls = drop || k === 0 ? refrain : rand.pick(paths);
    if (k === 8 || k === 9 || k === 19 && cards.ends === "slow") calls = calls.map((of) => ({ wrap: "slow", of }));
    if (k === 19) calls = calls.slice(0, 1);
    const lift = brief ? (alone ? 6 : 3) + (calls[0].wrap === "slow" ? 2 : 0) : alone ? 2 : 0;
    const level = cards.lead[6] + (s.heat === 1 ? -1 : lift - 3);
    const tail = [...(seat.means ? [`  .means("${seat.means}")`] : []), `  .level(${level})`];
    if (s.heat < 0.6) tail.push(breath);
    s.put({ ...seat, id: "lead", name, calls, tail, loud: 0.025 });
  };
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
  const s = new House(rand, cards, words), { meter: m, kit, stride, entry, ends, relation } = cards;
  const bpm = cards.pace + rand.int(-3, 3), key = `${rand.pick("e", "f", "f#", "g", "g#", "a", "bb")} ${cards.mode}`;
  s.head = { bpm, key, meter: m, room: [rand.int(32, 63) / 10, rand.pick(0.4, 0.55, 0.62)], echo: [rand.pick(1/2, 3/4, 1, 3/2), rand.pick(0.38, 0.45, 0.52)] };
  const roots = [1, rand.pick(6, 4, 3, 1), rand.pick(1, 1, 3, 6), rand.pick(7, 5, 4, 1)];
  if (cards.mode === "phrygian" || cards.mode === "hijaz") roots[rand.pick(1, 3)] = 2;
  s.way = grounded(roots, [key]);
  for (const word of "sink show now time tune note ask reply retry ahead wait turn ago row last quiet j age d old gift mine long wear".split(" ")) s.names.add(word);
  const band = { lead: s.name("lead"), second: s.name("voice"), wall: s.name("pad"), low: s.name("low"), beat: s.name("drums"), hats: s.name("extra") };
  const bars = cuts(rand, cards, bpm), pair = relation !== "solo" && duet(s, roots, band.lead, band.second);
  const sing = !pair && solo(s, roots, band.lead);
  const bright = ["musicbox", "harpsichord", "glockenspiel"].includes(cards.lead[0]) || cards.lead[1] === '"glass"';
  const p = pulse(rand, m, kit), level = kit === "gabber" ? -3 : kit === "machine" ? -0.5 : -1;
  const chime = rand.pick("rim", "rim", "open"), dust = rand.int(1, 4 * m - 2), second = rand.int(1, 4 * m - 1);
  const detune = dec(rand.between(0.46, 0.87)), octave = rand.pick(3, 4, 4), top = rand.int(55, 83) * 100;
  const early = cards.floor === "hold" ? rand.pick("knock", "reese", "lean") : cards.floor;
  const bass = floor(s, band.low, early, 4), deep = floor(s, band.low, cards.floor, 20);
  const two = cards.blows === 2, held = cards.floor === "hold";
  const firstEnd = rand.pick(6, 7, 7), lastEnd = held ? 17 : rand.pick(15, 16, 17);
  const expose = { tape: 5, mirror: 10, wait: 10, witness: 9, solo: 8 }[relation];
  const wind = rand.fork("weather"), turns = dec(wind.between(1.5, 9)), swell = dec(wind.between(0.5, 3));
  const weather = wind.pick(`  .filter(t => 0.2 + 0.65 * t ** ${swell})`,
    `  .filter(t => 0.86 - 0.64 * t ** ${swell})`,
    `  .filter(t => 0.6 - 0.3 * Math.cos(${turns} * t))`,
    `  .filter(t => 0.5 + 0.35 * Math.sin(${turns} * t))`,
    `  .pan(t => 0.6 * Math.sin(${turns} * t))`,
    `  .room(t => -11 + 5 * Math.cos(${turns} * t))`,
    `  .echo(t => -19 + 9 * t ** ${swell})`);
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
    if (pair) {
      const code = pair.scene(k, bars[k], quiet);
      for (const id of ["lead", "second"]) {
        const [who, kind, o, , , means, gain] = cards[id], first = id === "lead";
        const make = `${who}(${kind ? `${kind}, ` : ""}{ octave: ${o} })`;
        const tail = [...(means ? [`  .means("${means}")`] : []), `  .level(${gain - (full ? 2 : 4)})`];
        s.put({ id, name: band[id], make, fn: first ? () => code : null, way: true, tail, loud: quiet ? 0 : 0.015,
          rows: () => `  .play(${first ? "ask" : "reply"}())` });
      }
    } else sing(k, drop, quiet, naked || !(beat || low || wall));
    if (quiet) s.hush = m - 1;
    else if (!naked) {
      if (low) {
        const part = k >= 13 && k < 18 ? deep : bass;
        s.put(full ? part : { ...part, loud: 0.008, tail: ["  .level(-11)"] });
      }
      // Under a turn of only remembered notes, keep a chord even if the tape has worn through.
      if (wall || !full && (k === 11 || k === 16) && (relation === "tape" || relation === "mirror")) {
        const kind = cards.wall, o = drop ? 4 : octave, cloth = kind === "viola" ? 'strings("viola",' : `haze("${kind}",`;
        const make = kind === "saw" ? `supersaw({ octave: ${o}, detune: ${detune}, open: ${top} })` : `${cloth} { octave: ${o}, duck: 0.7, cut: 160, room: -11 })`;
        const gain = kind === "saw" ? -6 : kind === "glass" || kind === "air" ? -4 : -5;
        s.put({ id: "wall", name: band.wall, make, way: true, loud: full ? 0.026 : 0.006,
          rows: () => `  .play(way.map(n => chord(n, ${m})))`, tail: full ? [`  .level(${gain + (drop ? 1.5 : 0)})`] : [weather, "  .level(-13)"] });
      }
      if (beat) {
        const { back, late, hit } = p, busy = k === 7 || k === 16 || stride === "march", kicks = k === lastEnd ? p.end : busy ? p.push : p.foot;
        const answer = busy ? [back, 4 * m + back, 4 * m + back + late] : [back];
        s.put({ id: "beat", name: band.beat, make: `drums("${kit}", { level: ${full ? level : level - 9} })`, loud: full ? 0.042 : 0.008,
          rows: () => [wrapped("  .kick([", kicks.map(String), "])"), ...(stride === "bare" ? [] : [`  .${hit}([${answer.join(", ")}])`])].join("\n") });
      }
      if (hats) {
        const speed = [3, 7, 11, 16].includes(k) ? rand.pick(2, 3, 4) : 0;
        const every = speed ? 2 : p.flake, test = `n % ${every} === ${p.off % every}`;
        const rule = speed ? `n >= ${4 * m - speed} ? roll(${p.teeth}) : ${test}` : test;
        s.put({ id: "hats", name: band.hats, make: `drums("${cards.tops}", { level: ${full ? -3 : -10} })`, loud: 0.004,
          rows: () => `  .hat(n => ${rule})\n  .${chime}([${dust}, ${4 * m + second}])` });
      }
    }
    if (k === 19 && ends === "hit") s.hush = m - 1;
    s.say(what, bars[k], { drop });
  }
  s.failed = pair && pair.judge();
  return s;
}

export default endless({
  genre: "witch-house", packs, plain, write,
  counts: { relation: 5, stride: 3, wall: 3, tops: 2, lead: 4, second: 2, kit: 2, kind: 2, floor: 2, pace: 1, mode: 1, meter: 0.5, entry: 2, ends: 1, span: 1 },
  redraw: [[10, ["span", "entry", "stride", "ends", "blows"]], [30, ["lead", "second", "kind", "meter", "pace", "floor", "mode", "wall", "tops", "kit"]]],
  judge: (s) => s.failed ? { y: null, why: s.failed } : unfit(s, { seats: s.seats }) ?? { y: 0.8 * s.song + 0.2 * Math.max(0, 1 - Math.abs(s.time - 152) / 100) },
});
