// Thall. One riff, and where the one is. The riff is a program over sixteenths that rewrites
// itself (music/thall.js); guitars, bass and feet are one; and each of the four kinds keeps something back
// till its greatest scene, and goes there its own way:
//
// void     space. The whole song stands a semitone over its home. At the end of every four bars a string begins to
//          fall, further each time, and is broken off. Kept back: the ground. Once it falls all the
//          way, and somebody says so; and the chord that hung over it from the first bar is at home.
// doom     a hole at the end of every four bars, longer each time; at first somebody counts through it. Every
//          stroke is stopped at once, and only one guitar strikes. Kept back: that a string may ring. After the longest hole one
//          blow does, of all of them. Then the riff sets out once more, dry, and comes to its hole, and there is no blow.
// swarm    a wheel in a wheel. The riff goes round in its own length against the bar, and its pitches in theirs
//          against the riff, high up, without the low string and without a bass. The drummer goes over to it, and nobody knows
//          where the one is but a bell. After so many bars, reckoned from the first, all is together, for the only time;
//          and there, kept back till then, is the floor.
// ruin     the one with a tune. The riff will not have it, and breaks it off. Then every gap of the riff becomes three, and
//          that is a slower time, by a third. Kept back: that the riff can move. It goes where the tune's chords go.
import { song, chords, hits, join, notes, stack, rest } from "../music/index.js";
import { feet, floor, gutted } from "../music/heavy.js";
import { travelled } from "../music/harmony.js";
import {
  HANGS, REACH, body, choked, doubled, drummed, dry, echo, grooving, holed, hung, lives, passage, played, reached, rootless, stands, threes, wheel,
} from "../music/thall.js";
import { bass, bell, cello, clean, drums, guitar, haze, horn, scream, sub808, sweeps, vibraphone, voice } from "../players/index.js";

/**
 * `busy` is how much of a riff is struck, `longs` how many sixteenths its first cell may
 * have, `fond` the rules this kind leans to; `every`: how many sixteenths a hand waits from
 * stroke to stroke at first; `dark`: where its chords go from home; `low`: the pace of what
 * is left at the bottom, where there is one, and how much is thought of before.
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
const [WHAT, OF] = [
  "rust pressure bone null slow grey fault marrow blind iron dead deep cold ninth hollow bent sunken vast mute",
  "machine ceiling orbit gate weight mirror spine tide room column engine axis horizon gravity colossus chamber plate shoulder trench monolith sleep",
].map((words) => words.split(" "));

/** Whose strokes the slower time is taken from: the same plate goes on through it. */
const RIDE = "ride";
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

/**
 * A song's name and key are drawn after the chance its scenes took when there was one arc for all: this takes as much,
 * so that a number is still that song. (Nothing of it is heard; it may go when nobody compares any more.)
 */
function passed(rand, spans) {
  const takes = { whole: 9, over: 9, asks: 18, sings: 18, twin: 9, seed: 9, bare: 9, rush: 10, fall: 9, alone: 1, home: 9, lower: 9 };
  const arc = rand.pick(["open seed + rush fall memory + home lower end", "open seed + rush fall + memory home lower end", "open bare seed + rush fall memory + home lower end", "open seed + fall memory rush + home lower end", "open seed + rush fall memory + lower home off"]);
  const grows = (many) => { const words = rand.shuffle(["whole", "over", "asks", "sings", "twin"]).slice(0, many); return many > 2 ? words.toSpliced(rand.int(1, many - 1), 0, rand.pick("hush", "alone")) : words; };
  const words = arc.split(" ").flatMap((word) => (word === "+" ? grows(spans.shift()) : rand.pick(word === "memory" ? ["remembers", "undoes", "alone"] : [word])));
  for (const word of words) for (let i = 0; i < (takes[word] ?? 0); i++) rand();
}

/** What a song is made of, before anybody plays it: its kind, its pace, its chords before and after the break, and the lives of all its lines. */
export function material(rand) {
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind], bpm = rand.int(...k.bpm);
  // (As many scenes as make about three minutes with the bars that every song has.)
  const others = kind === "doom" ? 41 : 44 + 8 / k.low, many = Math.max(2, Math.min(6, Math.round(((rand.between(155, 195) * bpm) / 240 - others) / 8))), before = rand.int(Math.ceil(many / 2), many - 1);
  const first = road(rand, k.dark), at = rand.int(1, 3), ways = [first, first.with(at, rand.pick(k.dark.filter((x) => ![first[at - 1], first[at], first[at + 1]].includes(x))))].map((way) => chords(way.join(" | ")));
  return { kind, k, bpm, ways, before, after: many - before, ...lives(rand.fork("life"), { ...k, every: rand.pick(k.every), before, after: many - before, ways }) };
}

export default function thall(rand) {
  const { kind, k, bpm, before, after, seed, slow, rush, late, left, plates, tunes } = material(rand);
  const snare = rand.pick(k.snares), hand = rand.pick("ride", "hat", "china"), growls = rand.chance(kind === "void" ? 0.3 : 0.6);
  passed(rand, [before, after]);
  const title = `${rand.pick(WHAT)} ${rand.pick(OF)}`, key = `${rand.pick("g", "g#", "a", "a#", "b")} ${rand.pick(k.keys)}`, mode = key.split(" ")[1];
  const lead = rand.pick(
    guitar("lead", { level: -3 }), guitar("lead", { level: -3 }), voice("oo", { choir: true, singers: 2, level: -4 }),
    cello({ level: -4, octave: 3 }), horn({ level: -4, octave: 3, room: -8 }),
  );
  const bed = rand.pick(
    haze("dark", { level: -13, room: -7 }), haze("glass", { level: -13, room: -7 }),
    voice("ah", { choir: true, singers: 2, octave: 3, level: -15, room: -6 }),
  );
  const keys = rand.pick(bell("dark", { level: -5, room: -5, echo: -9 }), vibraphone({ level: -6, room: -5, echo: -9, octave: 4 }));

  // (All that is new is drawn by chance of its own.)
  const chance = rand.fork("arc"), tune = tunes[0].line, quarters = hits({ hat: "x---" });
  /** So many of the riff's generations, those one nods to; of those that `may` be heard here. */
  const chosen = (many, may = () => true) => grooving([...slow, ...rush, ...late].filter(may), many, k.busy);
  const boom = hits({ boom: "X" }, 32), slam = hits({ boom: "X", fall: "x" }, 32), swell = join(rest(12), hits({ crash: "x" }, 4).reverse());
  const shouts = (line) => growls && shouted(line);
  /** All of them at a line: `n` is how far the hand on the plate has got. */
  const band = (x, line, { n = 0, ...how } = {}) => ({ bars: line.len / 4, ...body(line), drums: drummed(chance, line, { cell: x.cell, plate: plates[Math.min(n, plates.length - 1)].line, snare, hand, accent: hand === "china" ? "crash" : "china", ...how }) });
  const quiet = (way, more) => ({ bars: 8, heat: 0.36, over: way, bed: rootless(way), ...more });
  /** Whoever has the root of chords while the band is silent. */
  const deep = (way) => ({ sub: way.roots().loud(0.7), sweep: { sub: [0.3, 0.4] } });
  /** What has only a few strokes left, in half the time. */
  const HEAVY = { snare: "--------X-------", hand: "china", accent: "crash", ghosts: 0, plate: hits({ hat: "x-------" }) };
  /** Chords for a tune, and a clean guitar that picks them. */
  const travels = (line = tune) => hung(travelled(chance.fork("way"), line, { mode, taste: HANGS }), mode, line), near = (line) => line.map((e) => ({ ...e, degree: reached(e.degree, REACH.far) }));
  const figure = chance.pick([1, 2, 3, 2], [2, 3, 1, 3], [3, 2, 1, 2], [1, 3, 2, 5]), picked = (way) => near(way.arp(1 / 2, figure));

  const ARCS = {
    void() {
      const still = chords`i`, high = echo(seed.cell, still, chance.pick(2, 3), [0, 2, 1]), over = (line) => line.map((e) => ({ ...e, semis: (e.semis ?? 0) + 1 }));
      /** All who have the riff, a semitone over the ground. */
      const raised = ({ riff, wall, bass, sub, ...others }) => ({ ...others, riff: over(riff), wall: over(wall), bass: over(bass), sub: over(sub) });
      const ground = (note) => ({ sub: notes(`${note}:4%50`), sweep: { sub: [0.3, 0.4] } });
      // How many semitones the string has fallen when it is broken off.
      let fell = 1;
      const falls = (x) => played(`${x.text.slice(0, 56)}0-----..`.repeat(2)).map(({ bend, ...e }) => (e.at % 16 === 14 ? { ...e, bend: -(fell += 1) } : e));
      const scene = (x, more) => ({ ...raised(band(x, falls(x), { n: more.n, runs: false })), over: still, ...more, n: undefined });
      const riff = scene(seed, { name: "the riff", heat: 0.88, n: 0, air: boom });
      // (Nothing else in it bends, or one fall would be one of many.)
      const steps = chosen(chance.int(2, 3), ({ by }) => !/bend|sink/.test(by)).map((x, i) => scene(x.line, { name: called(x), heat: 0.9 + 0.01 * i, n: i + 1, ...(i === 1 && { far: high, bed: still }) }));
      // (What one hums was a wrong note all the while. Down there it is one of the chord: its third or its fifth.)
      const third = mode === "hijaz" ? "4" : "3", landed = { 1: third, 3: third, 6: "7" };
      const off = (long) => notes(`1:${long * 3}/4>-3%90 -:${long}/4`), sooner = join([2, 2, 2, 2, 1, 1, 1, 1].map(off), off(1).fast(2).loop(4)), fall = played("d".padEnd(32, "-")).with({ bend: -13, vel: 1 }), stood = played(`${seed.text.slice(0, 56)}0-------`.repeat(2).replace(/[136]/g, (fret) => landed[fret])), line = join(fall, stood), home = band(seed, stood, { ...HEAVY, ghosts: 1 });
      const word = chance.chance(0.7);
      return [
        quiet(still, { name: "far off", bars: chance.pick(4, 8), far: high, ...ground("1#") }),
        riff,
        ...steps.toSpliced(chance.int(1, steps.length - 1), 0, quiet(still, { name: "nobody falls", far: high, ...ground("1#") })),
        // (Not even a bed.)
        quiet(still, { name: "it holds its breath", bars: 4, heat: 0.3, bed: null, far: high }),
        { ...raised(band(seed, sooner)), name: "sooner and sooner", heat: 0.86, over: still, drums: stack(feet(sooner), quarters.loop(16), join(rest(12), hits({ snare: "x-x-xxxx" }))), wall: over(doubled(sooner)).filter((e) => e.at >= 8), sub: null },
        {
          ...body(line), bass: join(fall, floor(stood)), sub: join(fall, floor(stood)), name: "all the way down", bars: 10, heat: 1, over: still, bed: still, far: join(rest(8), high),
          drums: join(stack(feet(fall), hits({ china: "X" }, 8)), home.drums), air: join(rest(8), slam), mouth: word && notes`1:6@down -:34`.means("rages"),
        },
        quiet(still, { name: "it was home all the time", bars: 4, heat: 0.3, far: high, ...ground("1") }),
      ];
    },

    doom() {
      const [one, two] = chosen(2), way = travels(), first = chance.chance(0.5);
      // (Till the blow nothing rings, neither a string nor a plate, and there is one guitar and a bass.)
      const small = { wall: null, sub: null }, stopped = { runs: false, crash: false, hand: "hat", accent: "hat" };
      /** Eight bars with two holes in them, and who counts there. */
      const holes = (x, long, counts, n) => {
        const line = join(long.map((hole) => holed(x.line, hole))), silent = (e) => e.at % 16 >= 16 - long[Math.floor(e.at / 16)], all = { ...band(x, line, { n, ...stopped }), ...small };
        return { ...all, drums: stack(all.drums.filter((e) => !silent(e) || e.hit === counts), counts === "foot" && hits({ foot: "x---" }).loop(32)) };
      };
      // (Small, among so dry a riff: nobody under it but the clean guitar, a note a beat.)
      const sung = quiet(way, { name: "a voice", heat: 0.3, bed: null, lead: tune.loud(0.62), far: near(way.arp(1, [0, 2, 1, 2])).loud(0.55), sweep: { lead: [0.5, 0.55] } }), waits = { ...holes(one.line, [3, 5], "foot", 1), name: called(one), heat: 0.9 };
      const blow = played("0".padEnd(24, "-").padEnd(32, ".")).with({ vel: 1 }), rest_ = passage(left.at(-1).line.line, 0, 16), line = join(blow, rest_), once = dry(passage(seed.line, 0, 4)).lasting(12);
      return [
        { name: "one guitar", bars: 4, heat: 0.8, riff: choked(dry(passage(seed.line, 0, 16))) },
        { ...holes(seed, [1, 2], "hat", 0), name: "the riff", heat: 0.88 },
        ...(first ? [waits, sung] : [sung, waits]),
        { ...holes(two.line, [6, 8], null, 2), name: called(two), heat: 0.93 },
        { ...body(line), name: "the blow", bars: 6, pace: k.low, heat: 1, drums: join(stack(feet(blow), hits({ crash: "X", china: "X" }, 8)), drummed(chance, rest_, { cell: seed.cell, ...HEAVY })), air: slam, mouth: growls && join(rest(8), shouted(rest_)) },
        { ...band(seed, once), ...small, name: "and once more", heat: 0.85, drums: stack(feet(once), hits({ snare }).take(4)) },
      ];
    },

    swarm() {
      const { text, bars } = wheel(chance, seed.cell), line = played(text), cuts = [0, 0.36, 0.62, 0.76, 1].map((x) => 4 + Math.round(x * (bars - 4))), long = seed.cell.length;
      // (The riff never leaves its string: of all chords those that can bear its one note.)
      const way = travels(notes`1:4`.loop(32)), part = (i, whole = line) => passage(whole, 4 * cuts[i], 4 * cuts[i + 1]);
      /** The riff without its floor: the other guitar, an octave over it, and who drums to it. */
      const high = (line) => ({ bars: line.len / 4, wall: doubled(line), drums: drummed(chance, line, { cell: seed.cell, plate: quarters, snare, hand, accent: hand === "china" ? "crash" : "china", crash: false, runs: false }) });
      // Their own time, as long as its cell: a plate where it begins, and the snare in its middle.
      const row = (f) => Array.from({ length: long }, (_, i) => f(i)).join(""), own = hits({ china: row((i) => (i ? "-" : "x")), ride: row((i) => (i % 2 ? "-" : "x")), snare: row((i) => (i === 2 * Math.round(long / 4) ? "X" : "-")) }).loop(4 * bars);
      const plain = seed.but({ home: 16, eats: 0 }).line, both = join(plain, plain), bells = { keys: notes`1:4` }, first = passage(line, 0, 16);
      return [
        { name: "one guitar", bars: 4, heat: 0.7, wall: doubled(first) },
        { ...high(part(0)), name: "against the four", heat: 0.78 },
        { ...high(part(1)), name: "they all go over to it", heat: 0.84, drums: stack(feet(part(1)), part(1, own)), ...bells },
        quiet(way, { name: "it goes on without them", bars: cuts[3] - cuts[2], far: part(2).filter((e) => !e.mute).map(({ bend, tone, slide, ...e }) => ({ ...e, oct: -1 })).loud(0.7), ...bells }),
        { ...high(part(3)), name: "the four comes back", heat: 0.9, gap: 1 },
        { ...band(seed, both, { plate: quarters }), name: "here they meet", heat: 1, over: way, bed: rootless(way), far: join(rest(32), picked(way)), air: boom, mouth: shouts(both) },
        // What it might have been, on the low string alone.
        ...chosen(2).map((x, i) => { const one = passage(x.line.but({ home: 16 }).line, 0, 16); return { name: called(x), bars: 4, heat: [0.82, 0.78][i], riff: choked(one), drums: stack(feet(one), quarters.loop(16)) }; }),
        { ...high(first), name: "and it sets out again", heat: 0.76, gap: 2 },
      ];
    },

    ruin() {
      const way = travels(), known = tunes.at(-1).line, then = travels(known), [one, two, three] = chosen(3), said = (x, n) => ({ ...band(x.line, x.line.line, { n }), name: called(x), heat: 0.9 + 0.01 * n, mouth: n > 1 && shouts(x.line.line) });
      const even = threes(seed.cell), in_ = join(even, even), counts = drummed(chance, even, { cell: seed.cell, plate: quarters, snare, hand, runs: false }), line = stands(seed.line, way);
      const refused = passage(one.line.line, 0, 16);
      return [
        quiet(way, { name: "a tune", lead: tune, drums: swell, ...deep(way) }),
        { ...band(seed, seed.line), name: "the riff", heat: 0.9, air: boom },
        ...(chance.chance(0.5) ? [said(one, 1)] : []),
        { ...band(one.line, refused, { n: 1 }), name: "it will not have it", heat: 0.88, over: way, lead: tune.take(10).lasting(16) },
        said(two, 2),
        quiet(then, { name: "somebody still knows it", far: near(known), keys: chance.chance(0.5) && picked(then), drums: swell, ...deep(then) }),
        said(three, 3),
        // The same strokes: three bars against the four, and three in which they are what one counts.
        { ...body(in_), name: "every gap is three", bars: 6, heat: 0.94, drums: join(counts, stack(feet(even), hits({ [RIDE]: "x--".repeat(16), snare: "------------X-----------".repeat(2) }))) },
        { ...band(seed, line, { ...HEAVY, hand: RIDE, plate: hits({ hat: "x-" }), accent: "china" }), name: "where the tune goes", pace: 2 / 3, heat: 1, over: way, lead: tune, far: picked(way), bed: rootless(way), air: boom },
        quiet(way.skip(16), { name: "far off", bars: 4, pace: 2 / 3, heat: 0.3, far: near(tune.skip(16)), ...deep(way.skip(16)) }),
      ];
    },
  };
  const scenes = ARCS[kind]().map((scene) => Object.fromEntries(Object.entries(scene).filter(([, x]) => x)));

  const all = {
    drums: drums("metal", { level: -3, press: 0.5, room: -22 }),
    riff: guitar("thall", { level: 5.5, cut: 105 }),
    wall: guitar("wall", { level: 3, cut: 125 }),
    bass: bass({ level: -4 }),
    sub: sub808({ level: -2, drive: 1.3, ring: 2.5, grit: 0.2, duck: 0.5 }),
    far: clean({ level: -5, octave: 4 }),
    lead, bed, keys,
    mouth: scream("growl", { level: -8, room: -12, octave: 2 }),
    air: sweeps({ level: -7 }),
  };
  // (Only those who have something to do are there.)
  const players = Object.fromEntries(Object.entries(all).filter(([who]) => scenes.some((scene) => scene[who])));
  return song({ title, kind, bpm, key, players, master: { loud: 0.5, top: 0, room: 4.2, dark: 0.3, size: 1.5, echo: 1.5, again: 0.45 } }, function* () { yield* scenes; });
}
