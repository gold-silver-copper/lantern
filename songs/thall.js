// Thall. One riff, and what becomes of it. It is a program over sixteenths, and with
// each scene one rule has rewritten it: it waits a sixteenth longer, bends further,
// eats its own end. At first one can follow it, then it rushes, and breaks; after that it
// goes by rules it has made of what was done to it. Guitars, bass and feet are one; the snare stays where one
// nods; and far over it a clean guitar plays the same cell, many times slower. In doom one bar is
// empty, and then comes one blow. Ruin has a tune: it is heard first, and comes home over the riff in a slower time.
import { song, chords, hits, join, stack, rest } from "../music/index.js";
import { feet, follows, gutted } from "../music/heavy.js";
import { saysFirst } from "../music/words.js";
import { TURNS, body, choked, doubled, drummed, lives, nods, parted, played } from "../music/thall.js";
import { bass, bell, cello, clean, drums, guitar, haze, horn, scream, sub808, sweeps, vibraphone, voice } from "../players/index.js";

/**
 * `busy` is how much of a riff is struck, `longs` how many sixteenths its first cell may
 * have, `fond` the rules this kind leans to; `every`: how many sixteenths a hand waits from
 * stroke to stroke at first; `dark`: where its chords go from home; `low`: the pace of what
 * is left at the bottom.
 */
const KINDS = {
  // As it began: space, and something enormous moving about in it.
  void: {
    bpm: [90, 108], longs: [9, 10, 11, 13, 15], busy: 0.38, keys: ["phrygian", "minor", "hijaz"], dark: ["II", "VI", "iv", "v", "i"],
    low: 0.8, fond: ["bends", "bends further", "leaves one out", "cries from up the neck"], snares: ["--------X-------"], every: [4, 4, 8],
  },
  // Slower than walking. Every stroke is a door.
  doom: {
    bpm: [66, 78], longs: [11, 13, 14, 17], busy: 0.22, keys: ["phrygian", "hijaz", "harmonic"], dark: ["II", "VI", "iv", "i"],
    low: 0.8, fond: ["waits one longer", "waits longer still", "bends further", "lets one ring"], snares: ["--------X-------"], every: [8, 4],
  },
  // A great many legs.
  swarm: {
    bpm: [116, 132], longs: [9, 10, 11, 13, 14], busy: 0.5, keys: ["phrygian", "minor", "dorian"], dark: ["VI", "VII", "iv", "III", "II"],
    low: 0.5, fond: ["stutters", "eats its own end", "pushes an accent", "answers itself"], snares: ["----X-------X---", "--------X-------"], every: [2, 4],
  },
  // The one with a tune to it.
  ruin: {
    bpm: [102, 118], longs: [9, 11, 12, 13, 15], busy: 0.42, keys: ["minor", "harmonic", "dorian"], dark: ["VI", "III", "VII", "iv", "v"],
    low: 0.7, fond: ["learns a note", "climbs further", "slides home", "rubs"], snares: ["--------X-------", "----X-------X---"], every: [4, 2],
  },
};
/** How a song goes: `+` is scenes in which the riff is rewritten, first those before it breaks and then those after; the rest are scenes, or one of several. */
const ARCS = [
  "open seed + rush fall memory + home lower end",
  "open seed + rush fall + memory home lower end",
  // What will be left of it is heard first, and nobody knows of what.
  "open bare seed + rush fall memory + home lower end",
  // It breaks before anybody saw it coming, and rushes when it has got up again.
  "open seed + fall memory rush + home lower end",
  // It gets up a last time.
  "open seed + rush fall memory + lower home off",
];
const ONE_OF = {
  open: ["fog", "cold", "behind", "count", "bells"], rush: ["rush", "closes"], memory: ["remembers", "remembers", "alone"],
  home: ["turns", "duel", "under"], end: ["off", "blow", "none"],
};
const [WHAT, OF] = [
  "rust pressure bone null slow grey fault marrow blind iron dead deep cold ninth hollow bent sunken vast mute",
  "machine ceiling orbit gate weight mirror spine tide room column engine axis horizon gravity colossus chamber plate shoulder trench monolith sleep",
].map((words) => words.split(" "));

/** What one shouts with a riff: a word on the strokes that count. */
const shouted = (line) => gutted(line, 2, 1).filter((e) => e.at % 16 < 8).map(({ semis, bend, tone, ...e }) => e).means("rages");
/** Four chords: home, and three steps away from it, never twice the same on end. */
function road(rand, dark) {
  const way = ["i"];
  while (way.length < 4) way.push(rand.pick(dark.filter((x) => x !== way.at(-1))));
  return way;
}
/** What a step in a life is called: the last of what was done, in a few words. */
const called = ({ by }) => (!by ? "it goes on" : by.endsWith("undone") ? "it thinks better of it" : `it ${by.split(", and ").at(-1).replace(", in one breath", "")}`);

/** What a song is made of, before anybody plays it: its kind, its pace, its chords before and after the break, and the lives of all its lines. */
export function material(rand) {
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind], bpm = rand.int(...k.bpm);
  // (As many scenes as make about three minutes with the bars that every song has.)
  const others = kind === "doom" ? 41 : 44 + 8 / k.low, many = Math.max(2, Math.min(6, Math.round(((rand.between(155, 195) * bpm) / 240 - others) / 8))), before = rand.int(Math.ceil(many / 2), many - 1);
  const first = road(rand, k.dark), at = rand.int(1, 3), ways = [first, first.with(at, rand.pick(k.dark.filter((x) => ![first[at - 1], first[at], first[at + 1]].includes(x))))].map((way) => chords(way.join(" | ")));
  return { kind, k, bpm, ways, before, after: many - before, ...lives(rand.fork("life"), { ...k, every: rand.pick(k.every), before, after: many - before, ways }) };
}

export default function thall(rand) {
  const { kind, k, bpm, ways, before, after, seed, slow, rush, late, left, plates, echoes, tunes } = material(rand), doom = kind === "doom";
  const snare = rand.pick(k.snares), hand = rand.pick("ride", "hat", "china"), growls = rand.chance(kind === "void" ? 0.3 : 0.6);
  const became = late.at(-1).line, arc = rand.pick(ARCS);
  // (In one arc it has not rushed yet when it breaks.)
  const breaks = (arc.indexOf("rush") < arc.indexOf("fall") ? rush : slow).at(-1).line;
  const bare = (x, keep) => TURNS.bares.make(null, x, keep), fallen = bare(breaks, doom ? 3 : 4);

  const swell = join(rest(12), hits({ crash: "x" }, 4).reverse()), boom = hits({ boom: "X" }, 32), slam = hits({ boom: "X", fall: "x" }, 32);
  const shouts = (line) => growls && shouted(line);

  // Where the song is: how often the riff has been rewritten, and whether it has broken yet.
  let [said, broke] = [0, false];
  const way = () => ways[+broke], plate = () => plates[Math.min(said, plates.length - 1)].line, tune = () => tunes[Math.min(said >> 1, tunes.length - 1)].line;
  const far = () => { const all = echoes[+broke]; return all[Math.min(broke ? said - before : said, all.length - 1)].line; };
  // (Before it breaks a scene has one step, and afterwards of every two the one that one nods to better.)
  const groove = (x) => nods(x.line.text, { busy: k.busy }), steps = [...slow.slice(1), ...Array.from({ length: after }, (_, i) => late.slice(2 * i + 1, 2 * i + 3).reduce((a, b) => (groove(b) > groove(a) ? b : a)))];
  const band = (x, line = x.line, { chance = rand, ...how } = {}) => ({ bars: 8, heat: 1, over: way(), ...body(line), drums: drummed(chance, line, { cell: x.cell, plate: plate(), snare, hand, accent: hand === "china" ? "crash" : "china", ...how }) });
  const throb = () => ({ sub: way().roots().map((e) => ({ ...e, vel: 0.5 })), sweep: { sub: [0.3, 0.4] } });
  const quiet = (more) => ({ bars: doom ? 4 : 8, heat: 0.36, over: way(), bed: way(), drums: swell, ...more });

  /** Ways to say what the riff has become. */
  const SAYS = {
    whole: (x) => ({ air: boom, mouth: shouts(x.line) }),
    over: () => ({ far: far(), bed: way() }),
    // Two bars of it, and two in which nobody answers but the room.
    asks: (x) => {
      const line = join(x.line.take(8), rest(8), x.line.take(4), x.line.skip(28), rest(8)), high = far();
      return { ...band(x, line, { ghosts: 5 }), heat: 0.95, far: join(rest(8), high.take(8), rest(8), high.skip(24)), bed: way() };
    },
    // It goes where the chords go, and somebody sings.
    sings: (x) => ({ ...band(x, follows(x.line, way()), { hand: "ride" }), wall: way().roots(), lead: tune(), bed: way() }),
    // Each guitar plays what the other leaves out: it is whole only between them.
    twin: (x) => { const [riff, wall] = parted(choked(x.line)); return { riff, wall, far: far() }; },
  };
  /** What is coming: a line of four bars, its other guitar only in the last of them. */
  const nears = (name, line) => {
    const drums = stack(feet(line), hits({ hat: "x---" }).loop(16), join(rest(12), hits({ snare: "x-x-xxxx" })));
    return { ...band(rush[0].line, line), drums, name, bars: 4, heat: 0.75, wall: doubled(line).filter((e) => e.at >= 12), sweep: { riff: [0.4, 1], drums: [0.5, 1] }, air: hits({ rise: "x" }, 16), gap: rand.pick(1, 2) };
  };
  /** The old riff and the new in one place, once: what the band plays, and what a clean guitar plays high over its second half. */
  const old = seed.line, now = became.line, high = old.filter((e) => !e.mute);
  const both = (name, line, far) => ({ ...band(became, line, { hand: "crash" }), name, far, lead: join(rest(16), tunes.at(-1).line.skip(16)), bed: way(), air: boom, mouth: shouts(line) });
  /** What has only a few strokes left, in half the time. */
  const HEAVY = { snare: "--------X-------", hand: "china", accent: "crash", ghosts: 1 };
  const says = (how) => { const now = steps[said++]; return { ...band(now.line), name: called(now), ...SAYS[how](now.line) }; };

  const SCENES = {
    fog: () => quiet({ name: "far off", bars: 4, far: far() }),
    cold: () => ({ name: "one guitar", heat: 0.85, over: way(), riff: choked(seed.line), sweep: { riff: [0.55, 0.8] }, gap: 1 }),
    behind: () => quiet({ name: "behind a wall", bars: 4, heat: 0.4, riff: choked(seed.line), sweep: { riff: [0.12, 0.36] } }),
    count: () => ({ name: "only the feet", heat: 0.7, over: way(), drums: stack(feet(seed.line), plate().with({ hit: "hat" })), bed: way().octave(-1), sweep: { drums: [0.5, 1] } }),
    bells: () => quiet({ name: "bells", bars: 4, keys: far(), ...throb() }),

    seed: () => ({ ...band(seed), name: "the riff", heat: 0.95, air: boom }),
    bare: () => { const x = bare(seed, 3); return { ...band(x, x.line, { ...HEAVY, ghosts: 0 }), name: "a thing with no name yet", bars: 4, heat: 0.9, air: slam }; },
    // Four generations, a bar each, and the last is cut off.
    rush: () => nears("faster than one can follow", join(rush.map((x) => x.line.line.take(4)))),
    // Two of them, and the last broken off sooner and sooner.
    closes: () => { const last = rush.at(-1).line.line; return nears("sooner and sooner", join(rush.slice(1, 3).map((x) => x.line.line.take(4)), last.take(2).loop(4), last.take(1).loop(4))); },
    fall: () => {
      broke = true;
      const line = doom ? join(played("0".padEnd(16, "-")), fallen.line.skip(4)) : fallen.line;
      return { ...band(fallen, line, HEAVY), name: "it breaks", bars: doom ? 4 : 8, bed: way().octave(1), air: slam, mouth: growls && saysFirst(shouted(fallen.line), "down") };
    },
    remembers: () => quiet({ name: "how it was", far: seed.line.octave(-1) }),
    hush: () => quiet({ name: "nobody", far: far(), keys: tunes[0].line.fast(1 / 2).take(16), ...throb() }),
    alone: () => quiet({ name: "a voice", lead: tune(), far: rand.chance(0.5) && far() }),
    turns: () => both("as it was, and as it is", join(old.take(8), now.take(8), now.skip(16)), join(rest(16), high.take(16))),
    duel: () => both("bar against bar", join([0, 4].flatMap((at) => [old, now].map((x) => x.slice(at, at + 4))), now.skip(16)), join(rest(16), high.take(16))),
    under: () => both("it was there all the time", now, high),
    lower: () => {
      const [a, b] = left.slice(-2).map((x) => x.line.line), long = doom ? 8 : 16, line = join(a.take(long), b.skip(32 - long));
      return { ...band(left.at(-1).line, line, { ...HEAVY, plate: hits({ hat: "x-------" }), ghosts: 0 }), name: "what is left", bars: long / 2, pace: k.low, air: boom, mouth: growls && line.map(({ semis, bend, tone, ...e }) => e).means("rages") };
    },
    off: () => quiet({ name: "far off", bars: 4, heat: 0.3, drums: null, far: echoes[1].at(-1).line, sweep: { bed: [0.7, 0.3], far: [1, 0.5] } }),
    blow: () => { const line = played("0".padEnd(32, "-")); return { bars: 2, over: way(), ...body(line), drums: stack(feet(line), hits({ crash: "X", china: "X" }, 8)), name: "one blow", heat: 0.95, bed: way(), air: slam }; },
  };
  /** So many scenes in which it is rewritten, no two said alike; in three or more it holds its breath once. */
  const grows = (many) => {
    const words = rand.shuffle(Object.keys(SAYS)).slice(0, many);
    return many > 2 ? words.toSpliced(rand.int(1, many - 1), 0, rand.pick("hush", "alone")) : words;
  };
  const spans = [before, after], plan = arc.split(" ").flatMap((word) => (word === "+" ? grows(spans.shift()) : rand.pick(ONE_OF[word] ?? [word]))).filter((word) => word !== "none");
  const told = plan.map((word) => Object.fromEntries(Object.entries({ bars: 4, ...(word in SAYS ? says(word) : SCENES[word]()) }).filter(([, x]) => x)));
  // Once each: doom has a bar of nothing before it breaks. Ruin begins with its tune, and has it again, note for note, over the riff in a slower time, by chance of its own.
  const learnt = { over: ways[0], bed: ways[0], lead: tunes[0].line };
  const slower = kind === "ruin" && { ...band(seed, follows(old, ways[0]), { ...HEAVY, hand: "ride", plate: hits({ hat: "x-" }), chance: rand.fork("slower") }), ...learnt, name: "where the tune goes", pace: 2 / 3, air: boom };
  const instead = kind === "ruin" ? { [plan[0]]: quiet({ ...learnt, name: "a tune" }), bare: [], lower: [], turns: slower, duel: slower, under: slower } : {};
  const scenes = told.flatMap((s, i) => instead[plan[i]] ?? (doom && plan[i + 1] === "fall" ? { ...s, bars: s.bars + 1, gap: 4, air: s.air?.lasting(4 * s.bars + 4) } : s));

  return song({
    title: `${rand.pick(WHAT)} ${rand.pick(OF)}`,
    kind, bpm, key: `${rand.pick("g", "g#", "a", "a#", "b")} ${rand.pick(k.keys)}`,
    players: {
      drums: drums("metal", { level: -3, press: 0.5, room: -22 }),
      riff: guitar("thall", { level: 5.5, cut: 105 }),
      wall: guitar("wall", { level: 3, cut: 125 }),
      bass: bass({ level: -4 }),
      sub: sub808({ level: -2, drive: 1.3, ring: 2.5, grit: 0.2, duck: 0.5 }),
      far: clean({ level: -5, octave: 4 }),
      lead: rand.pick(
        guitar("lead", { level: -3 }), guitar("lead", { level: -3 }), voice("oo", { choir: true, singers: 2, level: -4 }),
        cello({ level: -4, octave: 3 }), horn({ level: -4, octave: 3, room: -8 }),
      ),
      bed: rand.pick(
        haze("dark", { level: -13, room: -7 }), haze("glass", { level: -13, room: -7 }),
        voice("ah", { choir: true, singers: 2, octave: 3, level: -15, room: -6 }),
      ),
      keys: rand.pick(bell("dark", { level: -5, room: -5, echo: -9 }), vibraphone({ level: -6, room: -5, echo: -9, octave: 4 })),
      ...(growls && { mouth: scream("growl", { level: -8, room: -12, octave: 2 }) }),
      air: sweeps({ level: -7 }),
    },
    master: { loud: 0.5, top: 0, room: 4.2, dark: 0.3, size: 1.5, echo: 1.5, again: 0.45 },
  }, function* () { yield* scenes; });
}
