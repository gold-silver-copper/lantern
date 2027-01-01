// Witch house. Two halves of a tune take each other's places, sometimes taking the floor with them.
import { endless } from "./endless.js";
import { Held, grounded, raised, seated, unfit } from "./held.js";
import { dec, num, wrapped } from "./deal.js";
import { sung } from "./tune.js";
import { THREADS, plain } from "./witch-house-threads.js";

// The last number is the level when left to tell the story alone.
const bells = [
  ["bell", '"dark"', 4, 48, 92, null, 0], ["bell", '"glass"', 5, 57, 98, null, 0], ["musicbox", "", 5, 58, 98, null, -4],
  ["vibraphone", "", 4, 50, 92, null, 0], ["piano", "", 4, 48, 94, null, 0], ["epiano", "", 4, 48, 94, null, -2],
  ["tonewheels", "", 4, 48, 89, null, -3], ["pluck", "", 5, 52, 95, null, -1], ["lead", "", 4, 48, 92, null, -3],
];
const distant = [
  ["voice", '"oo"', 4, 47, 84, "aches", -1], ["voice", '"ah"', 3, 45, 82, "sings", -2], ["singer", '"treble"', 4, 55, 86, "aches", -3],
  ["strings", '"cello"', 3, 40, 76, "aches", 0], ["flute", "", 4, 56, 88, "sings", -1], ["theremin", "", 4, 50, 88, "aches", -3],
  ["witch", "", 4, 47, 82, null, -1], ["singer", '"soprano"', 4, 55, 86, "sings", -3],
];
const packs = {
  thread: THREADS, lead: [...bells, ...distant.slice(2, 6)], second: [...distant, ...bells.slice(0, 4)],
  kit: ["wide", "machine", "dusty", "gabber", "tight"], floor: ["lean", "slide", "knock", "reese", "hold", "hold", "drag"],
  mode: ["minor", "harmonic", "phrygian", "dorian", "minor", "harmonic", "minor", "hijaz"], pace: [92, 106, 114, 118, 124, 130, 136, 142],
  meter: [4, 4, 3, 4, 4, 4], kind: ["pear", "water", "ink", "cup", "road", "rent"], span: ["slow", "uneven", "even", "short"],
  open: ["solo", "voice", "blow", "clock", "mist", "duet", "blow", "floor"], rise: ["roll", "bloom", "hurry", "peel", "false"],
  fall: ["mirror", "sag", "duet", "answer", "low", "waltz"], ends: ["alone", "typed", "hit", "fade", "reply", "slow"], blows: [2, 2, 1, 2],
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
function pulse(rand, m) {
  const bar = 4 * m, back = m === 3 ? rand.pick(4, 6, 8) : 8;
  const hit = (extra) => [...new Set(extra.filter((n) => n % bar !== back))].sort((a, b) => a - b);
  const foot = hit([0, rand.pick(5, 6, bar - 2, bar - 4), rand.pick(bar, bar, bar + 2, bar + 4), bar + rand.pick(6, bar - 6, bar - 3, bar - 2)]);
  const push = hit([...foot, rand.pick(2, 3, 6, bar - 4), bar + rand.pick(3, 5, 10), 2 * bar - 2]);
  const step = rand.pick(2, 3, 4, 4), off = rand.int(0, step - 1), teeth = rand.pick(3, 4, 6);
  return { foot, push, back, step, off, teeth, hit: rand.pick("snare", "snare", "clap"), late: rand.pick(1, 2, 3) };
}

function floor(s, name, style, bars) {
  const { rand, head: { meter: m }, way } = s, root = way[0], common = { id: "low", name, tail: [], octave: 1, loud: 0.46 };
  if (style === "hold") {
    const from = rand.pick("deep", "horn", "wub", "hollow"), into = rand.pick("growl", "tear", "grind", "yoi"), turns = rand.int(2, 7);
    const rate = rand.pick(`1/4 + ${rand.int(2, 5)} * t ** 2`, `4 - 3 * t`, `1/2 + 3 * Math.sin(${turns} * t) ** 2`);
    return { ...common, fn: null, way: false, make: `wobble("${from}", { into: ["${into}"] })`, lows: () => [root], rows: () => `  .play([[${root}, ${bars * m}]])\n  .rate(t => ${rate})\n  .into(t => 0.5 - 0.5 * Math.cos(${turns} * t))` };
  }
  const sub = style !== "reese" && style !== "drag", hop = rand.pick(2, 4, 7), late = rand.pick(1/2, 1, 3/2);
  const line = {
    lean: `[[hard(root), ${num(m - late)}], [root + hop, ${num(late)}, slide]]`,
    slide: `[[root, ${m - 2}], [root + hop, 1, slide],\n   [root, 1]]`,
    knock: `[[root, 1, hard], [root, ${m - 2}, hard],\n   [root + hop, 1]]`,
    reese: `[[root, ${num(m - 1/2)}], [root + hop, 1/2]]`,
    drag: `[[rest, 1/2], [root, ${num(m - 1)}], [root + hop, 1/2]]`,
  }[style];
  return { ...common, way: true, make: sub ? `sub808({ drive: ${dec(rand.between(2.4, 4))}, ring: 2.5 })` : `reese({ open: ${rand.int(420, 850)}, drive: 3 })`, lows: (song) => song.way,
    fn: () => `const sink = (root, hop = ${hop}) =>\n  ${line}`, rows: () => "  .play(way.flatMap(n => sink(n)))" };
}

class House extends Held {
  // The wall and the bright ticks are part of the blow, not expendable backing.
  spare() { return [() => this.loses("guest")]; }
  loud() { return super.loud() - 10; }
}

function write(rand, cards, words) {
  const s = new House(rand, cards, words), { meter: m, open, rise, fall, ends, kit } = cards;
  const bpm = cards.pace + rand.int(-3, 3), key = `${rand.pick("e", "f", "f#", "g", "g#", "a", "bb")} ${cards.mode}`;
  s.head = { bpm, key, meter: m, room: [rand.int(32, 63) / 10, rand.pick(0.4, 0.55, 0.62)], echo: [rand.pick(1/2, 3/4, 1, 3/2), rand.pick(0.38, 0.45, 0.52)] };
  const roots = [1, rand.pick(6, 4, 3, 1), rand.pick(1, 1, 3, 6), rand.pick(7, 5, 4, 1)];
  if (cards.mode === "phrygian" || cards.mode === "hijaz") roots[rand.pick(1, 3)] = 2;
  s.way = grounded(roots, [key]);
  s.names.add("sink");
  const { first, other, x, z, y } = melody(s, [s.name("motif"), s.name("motif")], roots);
  s.motif = first; s.song = y;
  const ask = { args: x }, answer = { m: other, args: z }, pair = [ask, answer], lift = rand.pick(1, 2, 3);
  const changed = [{ args: [Math.min(10, x[0] + lift), x[1]] }, { m: other, args: [z[0], rand.pick(...[1, 3, 5, 8].filter((d) => d !== z[1]))] }];
  const counter = pair.map((c) => raised(c, rand.pick(-2, -2, 2))), backwards = [answer, ask];
  const band = { lead: s.name("lead"), second: s.name("voice"), wall: s.name("pad"), low: s.name("low"), beat: s.name("drums"), hats: s.name("extra") };
  const heads = {}, lines = { lead: pair, second: counter }, seats = [];
  for (const who of ["lead", "second"]) {
    const card = cards[who], seat = seated(s, card, [...pair, ...changed, ...counter], [key]);
    heads[who] = { ...seat, solo: card[6], by: seat.calls[0].wrap ? seat.calls[0].args[0] : 0 };
    seats.push(seat);
  }
  s.seats = seats;
  const swing = rand.pick(1, 2, 3, 5), side = rand.pick(-1, 1);
  const breath = rand.pick(`  .pan(t => ${side * 0.42} * Math.sin(${swing} * t * Math.PI))`,
    `  .echo(t => -16 + 7 * Math.sin(${swing} * t))`, `  .room(t => -11 + 6 * t ** ${swing})`,
    `  .filter(t => 0.85 + 0.14 * Math.cos(${swing} * t))`);
  function sing(id, calls = lines[id], solo = false) {
    const { by, solo: level, ...seat } = heads[id], tail = seat.means ? [`  .means("${seat.means}")`] : [];
    if (solo) tail.push(`  .level(${level})`, breath);
    s.put({ ...seat, id, name: band[id], calls: by ? calls.map((c) => raised(c, by)) : calls, tail, loud: solo ? 0.33 : 0.16 });
  }
  const p = pulse(rand, m), level = { tight: -2, gabber: -5, wide: -2, machine: -2, dusty: -2 }[kit];
  function strike(hard, busy = false) {
    const { back, late, hit, foot, push } = p, kicks = busy ? push : foot;
    s.put({ id: "beat", name: band.beat, make: `drums("${kit}")`, loud: hard ? 0.44 : 0.12, rows: () => [
      wrapped("  .kick([", kicks.map(String), "])"), `  .${hit}([${busy ? [back, 4 * m + back, 4 * m + back + late].join(", ") : back}])`, `  .level(${hard ? level : level - 5})`,
    ].join("\n") });
  }
  function ticks(speed = 0) {
    const every = speed ? 2 : p.step, hit = `n % ${every} === ${p.off % every}`;
    const rule = speed ? `n >= ${4 * m - speed} ? roll(${p.teeth}) : ${hit}` : hit;
    s.put({ id: "hats", name: band.hats, make: 'drums("tight")', loud: 0.04, rows: () => `  .hat(n => ${rule})\n  .level(-5)` });
  }
  const detune = dec(rand.between(0.46, 0.87)), octave = rand.pick(3, 4, 4), top = rand.int(40, 61) * 100;
  function wall(filter, high = false) {
    const o = high ? 4 : octave;
    s.put({ id: "wall", name: band.wall, make: `supersaw({ octave: ${o}, detune: ${detune}, open: ${top} })`, way: true, loud: filter ? 0.06 : 0.22,
      rows: () => `  .play(way.map(n => chord(n, ${m})))`, tail: filter ? [`  .filter(${filter})`] : [] });
  }
  const low = (style) => s.put(floor(s, band.low, style, 20));
  const alone = (who, calls) => { s.off(...Object.keys(band)); s.heat = 0.43; sing(who, calls, true); };
  const hole = (what) => {
    s.off(...Object.keys(band)); s.heat = 0.36;
    if (rand.chance(0.7)) { sing("second", [ask]); s.get("second").tail = ["  .level(-18)"]; }
    s.hush = m - 1; s.say(what, 1);
  };
  const mirror = fall === "mirror" || (cards.kind === "water" && rand.chance(0.7));
  const firstBass = cards.floor === "hold" ? rand.pick("reese", "knock", "lean") : cards.floor;
  function blow(final) {
    s.heat = 1; s.head.bpm = bpm; s.off("second");
    if (final && mirror) s.way = [...s.way.slice(2), ...s.way.slice(0, 2)];
    sing("lead", final ? mirror ? backwards : changed : pair);
    strike(true, final); ticks(final ? 2 : 0); wall(null, final); low(final ? cards.floor : firstBass);
  }
  const short = () => cards.span === "even" ? 4 : cards.span === "short" ? 2 : rand.pick(2, 4);
  const long = () => cards.span === "slow" ? 8 : cards.span === "uneven" ? rand.pick(4, 8) : 4;
  const hit = open === "blow", two = cards.blows === 2;
  if (hit) blow(false);
  else {
    const starts = open === "voice" ? "second" : "lead";
    sing(starts, pair, true);
    if (open === "clock") ticks();
    if (open === "duet") sing("second");
    if (open === "mist") wall("t => 0.2 + t / 3");
    if (open === "floor") { low(firstBass); s.get("low").tail = ["  .level(-10)"]; }
  }
  s.say("open", hit ? 4 : long(), { drop: hit });
  if (hit) { strike(true, true); ticks(3); }
  else { strike(false); ticks(); s.heat = 0.58; }
  s.say("beat", short());
  if (open === "voice") sing("lead");
  else sing("second", open === "duet" ? backwards : counter);
  if (hit) { s.off("wall", "low"); strike(false); s.heat = 0.55; }
  s.say("join", long());

  if (two) {
    if (rise === "peel") alone("lead", changed);
    else {
      s.off("low", "beat"); s.heat = 0.46;
      if (rise === "hurry") s.head.bpm = Math.round(bpm * 1.09);
      if (rise === "bloom") wall("t => 0.22 + 0.55 * t");
      else ticks(rise === "roll" ? 4 : 2);
      if (rise === "false") s.hush = m - 1;
    }
    s.say("rise", short()); hole("hole"); blow(false); s.say("blow", long(), { drop: true });
    if (rand.chance(0.5)) { strike(true, true); ticks(3); } else { sing("second", backwards); ticks(2); }
    s.say("push", short());
    sing("lead", changed); s.say("high", 4);
  } else {
    s.off("beat", "low"); wall("t => 0.2 + 0.5 * t"); s.heat = 0.48; s.say("rise", long());
    sing("second", changed); s.say("high", 4);
  }

  const solo = fall === "answer" || fall === "duet" ? "second" : "lead";
  alone(solo, [ask]);
  if (fall === "sag") s.head.bpm = Math.round(bpm * 0.8);
  if (fall === "waltz") s.head.meter = m === 4 ? 3 : 4;
  if (fall === "low") { low("drag"); s.get("low").tail = ["  .level(-10)"]; }
  s.say("fall", short());
  sing(solo, fall === "sag" ? [{ wrap: "slow", of: answer }] : backwards, true);
  if (fall === "waltz") s.head.meter = m;
  if (fall === "duet") sing("lead", [answer]);
  s.say("turn", 4);
  sing(solo === "lead" ? "second" : "lead", [ask, ...changed.slice(1)]);
  if (fall === "sag") s.head.bpm = Math.round(bpm * 0.9);
  s.say("reply", long());
  s.off("low"); s.head.bpm = bpm;
  if (rand.chance(0.5)) { wall("t => 0.7 - t / 2"); s.off(solo); } else ticks(4);
  s.say("climb", short()); hole("still");

  // Five sections, one breath. The bass line and its curves survive every other change.
  const held = cards.floor === "hold", span = () => held ? 4 : short();
  blow(true); s.say("flood", 4, { drop: true });
  const echo = mirror ? [counter[1], counter[0]] : pair;
  if (rand.chance(0.5)) { sing("second", echo); } else { strike(true); ticks(4); }
  s.say("press", span());
  if (!s.playing("second")) sing("second", echo);
  else { sing("second", [changed[1], ask]); ticks(3); }
  s.say("crest", 4);
  if (!held) low(rand.pick("slide", "reese", "knock"));
  strike(true, true); ticks(5); s.say("rush", span());
  sing("lead", mirror ? [changed[1], changed[0]] : [changed[0], answer]);
  sing("second", mirror ? backwards : counter);
  s.say("peak", 4);

  if (ends === "hit") { s.off("beat", "low", "wall", "hats"); s.heat = 0.44; }
  else {
    alone("lead", pair);
    if (ends === "slow") s.head.bpm = Math.round(0.85 * bpm);
    if (ends === "fade") wall("t => 0.6 - 0.45 * t");
    if (ends === "reply") sing("second", backwards);
  }
  s.say("tidy", short());
  if (ends === "typed") s.typing("lead", 2);
  else {
    if (ends === "hit") { blow(false); s.hush = m - 1; }
    else { alone(ends === "reply" ? "second" : "lead", [answer]); if (ends === "slow") s.head.bpm = Math.round(0.72 * bpm); }
    s.say("last", ends === "hit" ? 1 : 2);
  }
  s.stays(["turn", "reply", "join", "high", "open", "beat", "blow", "rise", "push", "fall", "tidy", "climb"], rand.int(121, 155));
  return s;
}

export default endless({
  genre: "witch-house", packs, plain, write,
  counts: { lead: 4, second: 2, kit: 2, kind: 2, floor: 2, pace: 1, mode: 1, meter: 0.5, open: 2, rise: 1, fall: 1, ends: 1, span: 0.5 },
  redraw: [[10, ["span", "open", "rise", "fall", "ends", "blows"]], [30, ["lead", "second", "kind", "meter", "pace", "floor", "mode"]]],
  judge: (s) => unfit(s, { seats: s.seats, over: null }) ?? { y: 0.8 * s.song + 0.2 * Math.max(0, 1 - Math.abs(s.time - 152) / 100) },
});
