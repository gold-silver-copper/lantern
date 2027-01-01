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
  arc: ["kick", "vigil", "march", "choir", "storm", "ebb", "stairs", "late", "orbit"],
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
  const { rand, head: { meter: m }, way } = s, root = way[0], common = { id: "low", name, tail: [], octave: 1, loud: 0.46 };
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

class House extends Held {
  // The wall and the bright ticks are part of the blow, not expendable backing.
  spare() { return [() => this.loses("guest")]; }
  loud() { return super.loud() - 10; }
  // Where the hats leave a loud passage, give their top to the tune without adding another part.
  say(what, bars, options) {
    if (this.heat === 1 && !this.playing("hats")) {
      const parts = ["lead", "second"].filter((id) => this.playing(id));
      if (parts.length && !parts.some((id) => this.get(id).bright)) {
        const make = this.rand.fork("shine").pick('bell("glass", { octave: 5 })', "musicbox({ octave: 5 })", "glockenspiel({ octave: 5 })");
        this.put({ id: parts[0], make, octave: 5, mouth: false, bright: true, tail: ["  .level(-3)"] });
      }
    }
    super.say(what, bars, options);
  }
}

function write(rand, cards, words) {
  const s = new House(rand, cards, words), { meter: m, open, rise, fall, ends, kit, arc } = cards;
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
    const bright = ["musicbox", "glockenspiel", "harpsichord"].includes(card[0]) || card[1] === '"glass"';
    heads[who] = { ...seat, bright, solo: card[6], by: seat.calls[0].wrap ? seat.calls[0].args[0] : 0 };
    seats.push(seat);
  }
  s.seats = seats;
  const swing = dec(rand.between(0.7, 4.5)), side = rand.pick(-1, 1);
  const breath = rand.pick(`  .pan(t => ${side * 0.42} * Math.sin(${swing} * t * Math.PI))`,
    `  .echo(t => -16 + 7 * Math.sin(${swing} * t))`, `  .room(t => -11 + 6 * t ** ${swing})`,
    `  .filter(t => 0.85 + 0.14 * Math.cos(${swing} * t))`);
  function sing(id, calls = lines[id], solo = false) {
    const { by, solo: level, ...seat } = heads[id], tail = seat.means ? [`  .means("${seat.means}")`] : [];
    if (!solo && id === "lead") tail.push(`  .level(${level - 1})`);
    if (solo) tail.push(`  .level(${level})`, breath);
    s.put({ ...seat, id, name: band[id], calls: by ? calls.map((c) => raised(c, by)) : calls, tail, loud: solo ? 0.33 : 0.16 });
  }
  const p = pulse(rand, m, kit), level = kit === "gabber" ? -3 : kit === "machine" ? -0.5 : -1;
  const bare = arc === "kick", waiting = arc === "vigil" || arc === "late";
  function strike(hard, busy = false, close = false) {
    const { back, late, hit } = p, kicks = close ? p.end : busy ? p.push : p.foot;
    const answer = busy ? [back, 4 * m + back, 4 * m + back + late] : [back];
    s.put({ id: "beat", name: band.beat, make: `drums("${kit}", { level: ${hard ? level : level - 6} })`, loud: hard ? 0.44 : 0.12, rows: () => [
      wrapped("  .kick([", kicks.map(String), "])"), ...(bare ? [] : [`  .${hit}([${answer.join(", ")}])`]),
    ].join("\n") });
  }
  const chime = rand.pick("rim", "rim", "open"), dust = rand.int(1, 4 * m - 2), second = rand.int(1, 4 * m - 1);
  function ticks(speed = 0) {
    if (bare) return;
    const every = speed ? 2 : p.flake, hit = `n % ${every} === ${p.off % every}`;
    const rule = speed ? `n >= ${4 * m - speed} ? roll(${p.teeth}) : ${hit}` : hit;
    s.put({ id: "hats", name: band.hats, make: `drums("${cards.tops}", { level: -3 })`, loud: 0.04,
      rows: () => `  .hat(n => ${rule})\n  .${chime}([${dust}, ${4 * m + second}])` });
  }
  const detune = dec(rand.between(0.46, 0.87)), octave = rand.pick(3, 4, 4), top = rand.int(55, 83) * 100;
  function wall(filter, high = false) {
    const o = high ? 4 : octave, kind = cards.wall;
    const cloth = kind === "viola" ? 'strings("viola",' : `haze("${kind}",`;
    const make = kind === "saw" ? `supersaw({ octave: ${o}, detune: ${detune}, open: ${top} })`
      : `${cloth} { octave: ${o}, duck: 0.7, cut: 160, room: -11 })`;
    const gain = kind === "saw" ? -7 : kind === "air" || kind === "glass" ? -5 : -6;
    s.put({ id: "wall", name: band.wall, make, way: true, loud: filter ? 0.06 : 0.22,
      rows: () => `  .play(way.map(n => chord(n, ${m})))`, tail: filter ? [`  .filter(${filter})`, "  .level(-12)"] : [`  .level(${gain})`] });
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
    if (bare || arc === "choir" || arc === "storm" || cards.lead[0] === "pluck") sing("second", counter);
  }
  // Even cuts give the refrain all four bars. An odd cut leaves the answer to the next commit.
  const short = () => rand.pick({ even: [4], short: [1, 2, 2, 3], slow: [2, 3, 4], uneven: [2, 3, 5] }[cards.span]);
  const long = () => rand.pick({ even: [4, 4, 8], short: [4, 6], slow: [4, 6, 8], uneven: [3, 5, 7] }[cards.span]);
  const hit = !waiting && (open === "blow" || arc === "storm"), two = arc !== "vigil" && (cards.blows === 2 || arc === "ebb");
  const starts = open === "voice" || arc === "choir" ? "second" : "lead";
  if (hit) blow(false);
  else {
    sing(starts, pair, true);
    if (open === "clock" && !waiting) ticks();
    if (open === "duet" && starts === "lead") sing("second");
    if (open === "mist") wall("t => 0.2 + t / 3");
    if (open === "floor") { low(firstBass); s.get("low").tail = ["  .level(-10)"]; }
    if (arc === "stairs") s.head.bpm = Math.round(0.78 * bpm);
    if (arc === "march") strike(false);
  }
  s.say("open", hit ? rand.pick(1, 4, 8) : long(), { drop: hit });
  if (hit) { strike(true, true); ticks(3); if (arc === "storm") s.off("lead"); }
  else if (waiting) { sing(starts, [ask, ask], true); wall("t => 0.4 + t / 4"); }
  else { strike(false, arc === "march"); ticks(); s.heat = 0.58; }
  s.say("beat", short());
  if (starts === "second" || arc === "storm") sing("lead", changed);
  else sing("second", open === "duet" ? backwards : counter);
  if (arc === "stairs") s.head.bpm = Math.round(0.93 * bpm);
  if (hit) { s.off("wall", "low"); strike(false); s.heat = 0.55; }
  if (arc === "choir") s.off("beat", "hats");
  s.say("join", long());

  if (two) {
    if (rise === "peel") alone("lead", changed);
    else {
      s.off("low", "beat"); s.heat = 0.46;
      if (rise === "hurry") s.head.bpm = Math.round(bpm * 1.09);
      if (rise === "bloom" || waiting || bare) wall("t => 0.22 + 0.55 * t");
      else ticks(rise === "roll" ? 4 : 2);
      if (rise === "false") s.hush = m - 1;
    }
    s.say("rise", short()); hole("hole"); blow(false); s.say("blow", long(), { drop: true });
    if (arc === "ebb") { s.off("wall", "lead"); sing("second", backwards); }
    else if (s.playing("second") || rand.chance(0.5)) { strike(true, true); ticks(3); }
    else { sing("second", backwards); ticks(2); }
    s.say("push", short());
    if (arc === "orbit") s.head.bpm = Math.round(bpm * 1.06);
    sing("lead", changed); s.say("high", long());
  } else {
    s.off("beat", "low"); wall("t => 0.2 + 0.5 * t"); s.heat = 0.48; s.say("rise", long());
    sing("second", changed); s.say("high", long());
  }

  const solo = fall === "answer" || fall === "duet" ? "second" : "lead";
  alone(solo, [ask]);
  if (fall === "sag") s.head.bpm = Math.round(bpm * 0.8);
  if (fall === "waltz") s.head.meter = m === 4 ? 3 : 4;
  if (fall === "low") { low("drag"); s.get("low").tail = ["  .level(-10)"]; }
  if (arc === "march" && fall !== "waltz") { strike(false, false, true); s.heat = 0.57; }
  s.say("fall", short());
  sing(solo, fall === "sag" ? [{ wrap: "slow", of: answer }] : backwards, true);
  if (fall === "waltz") s.head.meter = m;
  if (fall === "duet") sing("lead", [answer]);
  if (arc === "orbit") { s.head.bpm = Math.round(bpm * 0.9); ticks(); }
  s.say("turn", long());
  sing(solo === "lead" ? "second" : "lead", [ask, changed[1]]);
  if (fall === "sag") s.head.bpm = Math.round(bpm * 0.9);
  if (arc === "choir" || arc === "late") s.off(solo);
  s.say("reply", long());
  s.off("low", "beat"); s.head.bpm = bpm;
  if (bare || arc === "vigil" || rand.chance(0.5)) { wall("t => 0.7 - t / 2"); s.off(solo); }
  else ticks(4);
  s.say("climb", short()); hole("still");

  // Vary the seams under the held bass. None of these five commits may reset the round.
  const held = cards.floor === "hold", spans = held ? rand.shuffle(rand.pick([4, 4, 4, 4, 4], [2, 4, 4, 4, 6], [2, 2, 4, 4, 8])) : [long(), short(), long(), short(), long()];
  blow(true); s.say("flood", spans[0], { drop: true });
  const echo = mirror ? [counter[1], counter[0]] : pair;
  if (arc === "choir") { s.off("beat", "hats"); sing("second", echo); }
  else if (!s.playing("second") && rand.chance(0.5)) sing("second", echo);
  else { strike(true); ticks(4); }
  s.say("press", spans[1]);
  if (!s.playing("second")) sing("second", echo);
  else { sing("second", [changed[1], ask]); ticks(3); }
  if (arc === "stairs") s.head.bpm = Math.round(1.07 * bpm);
  if (arc === "ebb") s.off("hats", "lead");
  s.say("crest", spans[2]);
  if (!held && arc !== "kick") low(rand.pick("slide", "reese", "horn", "water"));
  strike(true, true, true); ticks(5); s.say("rush", spans[3]);
  sing("lead", mirror ? [changed[1], changed[0]] : [changed[0], answer]);
  sing("second", mirror ? backwards : counter);
  if (arc === "storm") s.off("hats", "wall");
  s.say("peak", spans[4]);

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
    s.say("last", ends === "hit" ? 1 : rand.pick(2, 2, 4));
  }
  s.stays(["turn", "reply", "join", "high", "open", "beat", "blow", "rise", "push", "fall", "tidy", "climb"], rand.int(121, 155), 6);
  return s;
}

export default endless({
  genre: "witch-house", packs, plain, write,
  counts: { arc: 3, wall: 3, tops: 2, lead: 4, second: 2, kit: 2, kind: 2, floor: 2, pace: 1, mode: 1, meter: 0.5, open: 2, rise: 1, fall: 1, ends: 1, span: 0.5 },
  redraw: [[10, ["arc", "span", "open", "rise", "fall", "ends", "blows"]], [30, ["lead", "second", "kind", "meter", "pace", "floor", "mode", "wall", "tops", "kit"]]],
  judge: (s) => unfit(s, { seats: s.seats, over: null }) ?? { y: 0.8 * s.song + 0.2 * Math.max(0, 1 - Math.abs(s.time - 152) / 100) },
});
