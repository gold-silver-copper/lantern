// Thall. One riff, and what becomes of it. It is a program over sixteenths, and with
// each scene one rule has rewritten it: it waits a sixteenth longer, bends further,
// eats its own end. At first one can follow it, then it rushes, and mostly it breaks; after that it
// goes by rules it has made of what was done to it. Guitars, bass and feet are one, and the snare stays where one nods.
// All else is a matter of character: how fast, on what drums, through which amps, what the other
// guitar does, who stands over it, how it begins and how it goes. There are twelve, and twelve songs in a row are twelve bands.
import { song, chords, hits, join, stack, rest } from "../music/index.js";
import { feet, follows, gutted, sour } from "../music/heavy.js";
import { saysFirst } from "../music/words.js";
import { TURNS, body, choked, drummed, lives, nods, parted, played, settled, standing } from "../music/thall.js";
import { bass, bell, cello, clean, drums, guitar, haze, horn, scream, sub808, sweeps, tubular, vibraphone, voice } from "../players/index.js";

/** Where a snare may be that one nods to: once a bar, or twice. */
const HALF = "--------X-------", BACK = "----X-------X---";
/** The two guitarists' strips: one is down there, and the other an octave over him. */
const riff = (amp, more) => guitar(amp, { level: 5.5, cut: 105, ...more }), wall = (amp, more) => guitar(amp, { level: 3, cut: 125, ...more });

/**
 * Whole characters. Of the riff: `longs`, how many sixteenths its first cell may have; `busy`, how much of it is struck,
 * `air`, how much is holes; `homes`, after how many sixteenths it may begin anew; `hums`, the frets one hums; `signs`, how a string of it bends, falls, slides or squeals from the first bar on (`signed` in music/thall.js); `fond`, the
 * rules it leans to. Of the band: the `snare`; the `hand` that keeps time, its `accent`, how many `ghosts`, and in `broken` what
 * snare and hand are when the riff has broken; whether the feet go on under the riff (`runs`: every so many sixteenths, and where the tune is sung); what the `second` guitar does, and the bass (`low`); whether
 * all of them go where the chords `go`, who is there in every loud scene (`over`), and whether there is no pad under
 * those (`dry`); whether somebody `growls`. `turns` is how many beats a chord has, `sinks` the pace of what is left at the end; `slow` says that a
 * scene without the band is short, and that a bar of nothing comes before the fall. `forms` are the scenes, one after another.
 */
export const CHARACTERS = {
  // As it began: space, and something enormous moving about in it. A clean guitar far off, then all of it.
  "the colossus": {
    bpm: [90, 98], tonics: ["g", "g#", "a"], keys: ["phrygian", "minor", "hijaz"], longs: [11, 13, 15], busy: 0.38, sinks: 0.8,
    signs: ["__", "_ ^", "V ^"],
    fond: ["bends", "bends further", "leaves one out", "cries from up the neck"], growls: true,
    snare: HALF, hand: hits({ china: "x---" }), accent: "crash",
    forms: ["fog seed whole over rush fall remembers sings turns lower off", "fog seed over whole closes fall alone asks under lower off"],
    players: { drums: drums("metal", { level: -3, press: 0.5, room: -22 }), riff: riff("thall"), wall: wall("wall") },
  },
  // It is there at once and does not stop: two tight guitars, clicked feet, a squeal in the riff, the snare on two and four, no floor under the bass.
  "the stampede": {
    bpm: [150, 160], tonics: ["a", "a#", "b"], keys: ["phrygian", "minor"], longs: [6, 7, 9, 10], busy: 0.54, air: 0.15, homes: [48, 32], sinks: 0.5,
    signs: ["s", "s _", "s V"],
    fond: ["stutters", "eats its own end", "answers itself", "pulls an accent"], growls: true, low: "dry", dry: true,
    snare: BACK, hand: hits({ hat: "x-" }), ghosts: 0,
    forms: ["seed whole twin whole rush fall hush whole twin duel lower blow", "seed whole closes fall twin hush whole twin turns lower blow"],
    players: { drums: drums("press", { level: -3, press: 0.5, room: -30 }), riff: riff("chug"), wall: wall("chug"), bass: bass({ level: -1, grit: 0.8 }) },
    master: { room: 2, size: 1 },
  },
  // Nearly nobody: a bell, a blow, and four seconds in which it dies away. The other guitar stands there like a window.
  "the cathedral": {
    bpm: [56, 62], tonics: ["f#", "g", "g#"], keys: ["harmonic", "minor"], longs: [14, 15, 16], busy: 0.17, air: 0.5, hums: ["5", "7"], homes: [48, 16], turns: 8, sinks: 0.8,
    signs: ["__", "_"],
    fond: ["waits one longer", "waits longer still", "lets one ring", "leaves one out"], slow: true, step: 4, second: "drones", low: "rings", go: true, over: ["keys"],
    snare: HALF, hand: hits({ ride: "x-------" }), ghosts: 0, broken: { hand: hits({ crash: "x---------------" }) },
    forms: ["toll seed whole over fall remembers sings under lower blow", "toll seed over whole fall hush whole turns lower off"],
    players: { drums: drums("hall", { level: -3, press: 0.3, room: -12 }), riff: riff("hollow"), wall: wall("cold", { level: 0, room: -12 }), keys: tubular({ level: -5, octave: 4, room: -5 }), bed: voice("oh", { choir: true, singers: 2, octave: 3, level: -13, room: -5 }), lead: voice("oo", { choir: true, singers: 2, level: -4, room: -5 }) },
    master: { room: 6.5, size: 1.9 },
  },
  // It goes round in threes: every other sixteenth is late, for all of them. Warm amps, a ride that skips, and a cello.
  "the wheel": {
    bpm: [83, 90], swing: 2 / 3, tonics: ["a", "a#", "b"], keys: ["dorian", "minor"], longs: [6, 10, 12, 14], busy: 0.42, hums: ["1", "3", "5"], sinks: 0.7,
    signs: ["_ ~", "^ V", "~ V"],
    fond: ["slides home", "leaves one out", "asks otherwise", "lets one ring"], second: "answers", low: "dry",
    snare: HALF, hand: hits({ ride: "x--x" }), accent: "bell", ghosts: 5, broken: { hand: hits({ crash: "x--xx---x--xx---" }) },
    forms: ["beat seed whole sings fall alone over turns lower blow", "beat seed over whole fall remembers sings under lower off"],
    players: { drums: drums("wood", { level: -3, press: 0.3, room: -18 }), riff: riff("ember"), wall: wall("ember"), bass: bass({ level: 0, grit: 0.25 }), lead: cello({ level: -4, octave: 3 }), bed: haze("warm", { level: -14 }) },
  },
  // Weather: a cold guitar that never stops picking has the tune in every loud scene, the feet run under it, and the band goes where the chords go.
  "the storm": {
    bpm: [122, 130], tonics: ["g", "g#", "a"], keys: ["minor", "harmonic"], longs: [7, 9, 11, 13], busy: 0.48, air: 0.25, hums: ["5", "7"], sinks: 0.5,
    signs: ["_", "V", "^"],
    fond: ["goes over the bar line", "stutters", "pushes an accent", "climbs further"], go: true, low: "dry", over: ["lead"], picked: true, runs: [2, 1],
    snare: BACK, hand: hits({ ride: "x-" }),
    forms: ["tremor seed whole sings whole rush fall hush sings under lower off", "tremor seed sings whole closes fall remembers whole sings duel lower blow"],
    players: { drums: drums("blast", { level: -3, press: 0.4, room: -16 }), riff: riff("wall"), wall: wall("cold"), bass: bass({ level: -1 }), lead: guitar("black", { level: 0, octave: 3, room: -10 }), bed: haze("strings", { level: -15 }) },
    master: { room: 5 },
  },
  // Under a floor: for eight bars there are only a bass, torn, and a drummer in the next room; then the wall falls in. The snare turns with every other bar.
  "the pit": {
    bpm: [78, 84], tonics: ["g", "g#"], keys: ["phrygian", "hijaz"], longs: [9, 11, 12], busy: 0.4, homes: [48, 32], sinks: 0.8,
    signs: ["V ^", "__"],
    fond: ["rubs", "bends", "begins elsewhere", "lands later"], low: "rings", dry: true, growls: true,
    snare: `${HALF} ------------X---`, hand: hits({ hat: "x---x-x-" }), ghosts: 4,
    forms: ["pit seed whole fall remembers floor whole turns lower off", "pit seed whole fall floor whole hush duel lower blow"],
    players: { drums: drums("cellar", { level: -2, press: 0.6, room: -30 }), riff: riff("doom", { cut: 85 }), wall: wall("hollow"), bass: bass({ level: 0, grit: 1 }), sub: sub808({ level: -2, drive: 2, ring: 3, grit: 0.5, duck: 0.4 }) },
    master: { room: 2.4, size: 1 },
  },
  // The one with a tune: a guitar sings it before anybody else is there, over the riff, and at the end in a slower time.
  "the ruin": {
    bpm: [104, 112], tonics: ["a", "a#", "b"], keys: ["minor", "dorian"], longs: [9, 11, 12, 13], busy: 0.4, hums: ["5", "7"],
    signs: ["~", "_"],
    fond: ["learns a note", "climbs further", "slides home", "pushes an accent"], second: "drones", low: "dry", go: true,
    snare: BACK, hand: hits({ ride: "x---x-x-" }),
    forms: ["tune seed sings whole closes fall alone sings turns slower off", "tune seed whole sings rush fall remembers sings under slower off"],
    players: { drums: drums("studio", { level: -3, press: 0.4, room: -20 }), riff: riff("thall"), wall: wall("ember", { level: 0 }), bass: bass({ level: -1, grit: 0.45 }), lead: guitar("lead", { level: -1 }), bed: haze("glass", { level: -13, room: -7 }) },
  },
  // One guitar, dry, whose cell never fits the bar; the snare is on the four alone, and bars of metal tick over it. It does not break: it gets sooner.
  "the clockwork": {
    bpm: [114, 122], tonics: ["a#", "b"], keys: ["phrygian", "hijaz"], longs: [7, 11, 13], busy: 0.46, homes: [48], sinks: 0.5,
    signs: ["V", "^ V"],
    fond: ["goes over the bar line", "eats its own end", "loses its tail", "gives one back"], second: "silent", low: "dry", dry: true, over: ["far"],
    snare: "------------X---", hand: hits({ hat: "x-xxx-x-" }), ghosts: 0, broken: { hand: hits({ foot: "x---" }) },
    forms: ["ticks seed whole asks whole hush whole closes duel lower off", "ticks seed asks whole whole remembers whole rush under lower off"],
    players: { drums: drums("press", { level: -3, press: 0.3, room: -40 }), riff: riff("chug", { level: 7.5 }), bass: bass({ level: -3 }), far: vibraphone({ level: -6, octave: 4, room: -12, echo: -12 }) },
    master: { room: 1.6, size: 0.8 },
  },
  // Wading: two torn amps that never stop sounding, open cymbals, and a snare that comes too late each time.
  "the swamp": {
    bpm: [67, 73], tonics: ["f#", "g", "g#"], keys: ["phrygian", "hijaz"], longs: [10, 12, 14, 16], busy: 0.24, sinks: 0.8,
    signs: ["__ ^", "__ _", "^^"],
    fond: ["waits longer still", "bends further", "lets one ring", "rubs"], slow: true, low: "rings", dry: true, growls: true,
    snare: "----------X-----", hand: hits({ crash: "x---" }), ghosts: 1, broken: { snare: "----------X-----", hand: hits({ china: "x-------" }) },
    forms: ["cold seed whole fall remembers whole under lower blow", "cold seed whole whole fall hush whole turns lower blow"],
    players: { drums: drums("wood", { level: -3, press: 0.6, room: -20 }), riff: riff("fuzz", { cut: 80 }), wall: wall("fuzz"), bass: bass({ level: -2, grit: 1 }) },
  },
  // Many people hold chords as loud as the guitars, and the riff goes where they go.
  "the choir": {
    bpm: [126, 134], tonics: ["g#", "a", "a#"], keys: ["harmonic", "minor"], longs: [10, 13, 14], busy: 0.32, hums: ["5", "7"], turns: 8, sinks: 0.5,
    signs: ["_", "V"],
    fond: ["lets one ring", "waits one longer", "answers itself", "slides home"], second: "drones", go: true, over: ["bed"],
    snare: HALF, hand: hits({ china: "x-------x---x---" }), accent: "crash",
    forms: ["choir seed whole over rush fall alone sings whole turns lower off", "choir seed over whole whole closes fall remembers sings under lower off"],
    players: { drums: drums("hall", { level: -3, press: 0.5, room: -16 }), riff: riff("wall"), wall: wall("ember", { level: 0 }), bed: voice("ah", { choir: true, singers: 2, octave: 3, level: -6, room: -6 }), lead: voice("oo", { octave: 4, level: -4, room: -6 }), far: bell("glass", { level: -6, octave: 4, echo: -12 }) },
    master: { room: 5.5 },
  },
  // An army far off, coming nearer: a hand on the toms instead of on a plate, and a horn.
  "the siege": {
    bpm: [72, 80], tonics: ["g", "g#", "a"], keys: ["hijaz", "phrygian"], longs: [8, 12, 16], busy: 0.3, homes: [16, 32], sinks: 0.8,
    signs: ["^^", "V"],
    fond: ["comes home", "asks otherwise", "waits one longer", "bends"], slow: true, second: "answers",
    snare: `${HALF} --------X---X---`, hand: hits({ tom: "x--x--x-----x---", floor: "----------x---x-" }), accent: "crash", ghosts: 0,
    broken: { snare: HALF, hand: hits({ floor: "x-----x-----x-x-" }) },
    forms: ["call seed sings fall remembers sings duel lower blow", "call seed whole sings fall hush whole turns lower blow"],
    players: { drums: drums("heavy", { level: -3, press: 0.4, room: -18 }), riff: riff("hollow"), wall: wall("wall"), sub: sub808({ level: -1, drive: 1.6, ring: 3, grit: 0.3, duck: 0.5 }), lead: horn({ level: -2, octave: 3, room: -8 }), far: horn({ level: -7, octave: 3, room: -4 }) },
  },
  // Four people in a small room, and no wall behind them: an amp hardly torn, fingers on the bass, ghosts on the snare, holes. A riff said softly first, and then as it is.
  "the small room": {
    bpm: [100, 108], tonics: ["a", "a#", "b"], keys: ["dorian", "minor"], longs: [7, 9, 12], busy: 0.44, air: 0.45, hums: ["1", "6", "3", "5"], sinks: 0.7,
    signs: ["_ V", "^ _", "~ V"],
    fond: ["leaves one out", "stutters", "begins elsewhere", "learns a note"], second: "answers", low: "dry", dry: true,
    snare: HALF, hand: hits({ hat: "x-x-x-xxx-x-x---", open: "--------------x-" }), accent: "bell", ghosts: 7,
    forms: ["breath seed asks twin whole rush fall hush asks duel lower blow", "breath seed whole asks closes fall remembers twin asks turns lower off"],
    players: { drums: drums("room", { level: -2, press: 0.3, room: -40 }), riff: riff("crunch"), wall: wall("crunch"), bass: bass({ level: 1, grit: 0.15 }), far: clean({ level: -3, octave: 4, room: -20, echo: -30 }), bed: haze("warm", { level: -15, room: -20 }) },
    master: { room: 0.9, dark: 0.4, size: 0.6 },
  },
};
/** Who plays where a character does not say. */
const USUAL = {
  bass: bass({ level: -4 }), sub: sub808({ level: -2, drive: 1.3, ring: 2.5, grit: 0.2, duck: 0.5 }), far: clean({ level: -5, octave: 4 }), lead: voice("oo", { choir: true, singers: 2, level: -4 }),
  bed: haze("dark", { level: -13, room: -7 }), keys: bell("dark", { level: -5, room: -5, echo: -9 }), mouth: scream("growl", { level: -8, room: -12, octave: 2 }), air: sweeps({ level: -7 }),
};
const STAGE = ["drums", "riff", "wall", "bass", "sub", "far", "lead", "bed", "keys", "mouth", "air"];

/** Chords a key has near its home; those without a true fifth are left out. */
const NEAR = ["II", "VI", "iv", "v", "VII", "III"], DEGREE = ["i", "ii", "iii", "iv", "v", "vi", "vii"];
/** Scenes in which the riff has been rewritten. */
const STEPS = ["whole", "over", "asks", "sings", "twin"];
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

/** What a song is made of, before anybody plays it: its character, which goes by its number, its pace and form, its chords before and after the break, and the lives of all its lines. */
export function material(rand) {
  const all = Object.keys(CHARACTERS), number = Number(/\/(\d+)$/.exec(rand.seed)?.[1] ?? rand.fork("character").int(1, all.length));
  const kind = all[(number + all.length - 1) % all.length], c = CHARACTERS[kind], bpm = rand.int(...c.bpm), mode = rand.pick(c.keys), form = rand.pick(c.forms).split(" ");
  const steps = (words) => words.filter((word) => STEPS.includes(word)).length, breaks = form.includes("fall") ? form.indexOf("fall") : form.length, before = steps(form.slice(0, breaks)), after = steps(form.slice(breaks));
  const without = sour(`c ${mode}`), dark = ["i", ...NEAR.filter((x) => !without.includes(DEGREE.indexOf(x.toLowerCase()) + 1))];
  const first = road(rand, dark), at = rand.int(1, 3), other = first.with(at, rand.pick(dark.filter((x) => ![first[at - 1], first[at], first[at + 1]].includes(x))));
  const ways = [first, other].map((way) => chords(way.map((x) => `${x}:${c.turns ?? 4}`).join(" | ")));
  return { kind, c, bpm, mode, form, breaks, ways, before, after, ...lives(rand.fork("life"), { ...c, before, after, ways }) };
}

export default function thall(rand) {
  const { kind, c, bpm, mode, form, breaks, ways, before, after, seed, slow, rush, late, left, plates, echoes, tunes } = material(rand);
  const became = late.at(-1).line, still = c.slow ? 4 : 8, pads = !c.dry;
  // (Some rush only when they have got up again.)
  const last = (form.slice(0, breaks).some((word) => word === "rush" || word === "closes") ? rush : slow).at(-1).line;
  const fallen = TURNS.bares.make(null, last, c.slow ? 3 : 4);

  const swell = join(rest(12), hits({ crash: "x" }, 4).reverse()), boom = hits({ boom: "X" }, 32), slam = hits({ boom: "X", fall: "x" }, 32);

  // Where the song is: how often the riff has been rewritten, and whether it has broken yet.
  let [said, broke] = [0, false];
  const way = () => ways[+broke], plate = () => plates[Math.min(said, plates.length - 1)].line;
  const far = () => { const all = echoes[+broke]; return all[Math.min(broke ? said - before : said, all.length - 1)].line; };
  /** A tune as he who has it plays it: one picks each note over and over. */
  const sung = (line) => (c.picked ? line.with({ tone: "tremolo", wob: 4, means: "storms" }) : line), tune = () => sung(tunes[Math.min(said >> 1, tunes.length - 1)].line);
  /** The riff where the chords go, if it is one that does. */
  const goes = (line) => (c.go ? follows(line, way()) : line), shouts = (line) => c.growls && shouted(goes(line));
  const OVER = { far, lead: tune, bed: way, keys: () => way().roots() }, over = () => Object.fromEntries((c.over ?? []).map((who) => [who, OVER[who]()]));
  // (Before it breaks a scene has one step, and afterwards of every two the one that one nods to better.)
  const groove = (x) => nods(x.line.text, { busy: c.busy }), steps = [...slow.slice(1), ...Array.from({ length: after }, (_, i) => late.slice(2 * i + 1, 2 * i + 3).reduce((a, b) => (groove(b) > groove(a) ? b : a)))];
  const band = (x, line = x.line, { second = c.second, ...how } = {}) => ({ bars: 8, heat: 1, over: way(), ...over(), ...body(goes(line), { second, low: c.low, way: way() }), drums: drummed(rand, line, { cell: x.cell, plate: plate(), snare: c.snare, accent: c.accent, ghosts: c.ghosts, ...how }) });
  const quiet = (more) => ({ bars: still, heat: 0.36, over: way(), bed: way(), drums: swell, ...more });
  /** Bass and drums, and no guitar. */
  const beneath = (x, more) => ({ ...band(x), riff: null, wall: null, heat: 0.85, ...more });

  /** Ways to say what the riff has become. */
  const SAYS = {
    whole: (x) => ({ air: boom, mouth: shouts(x.line) }),
    over: () => ({ far: far(), bed: pads && way() }),
    // Two bars of it, and two in which nobody answers but the room.
    asks: (x) => {
      const line = join(x.line.take(8), rest(8), x.line.take(4), x.line.skip(28), rest(8)), high = far();
      return { ...band(x, line, { ghosts: 5 }), heat: 0.95, far: join(rest(8), high.take(8), rest(8), high.skip(24)), bed: pads && way() };
    },
    // It goes where the chords go, and somebody sings.
    sings: (x) => ({ ...band(x, follows(x.line, way()), { run: c.runs?.[1] }), bars: 8, wall: standing(way()), lead: tune(), bed: way() }),
    // Each guitar plays what the other leaves out: it is whole only between them.
    twin: (x) => { const [riff, wall] = parted(choked(goes(x.line))); return { riff, wall, far: pads && far() }; },
  };
  /** What is coming: a line of four bars, its other guitar only in the last of them. */
  const nears = (name, line) => {
    const x = band(rush[0].line, line, { second: c.second === "silent" ? "silent" : "doubles" }), drums = stack(feet(line), hits({ hat: "x---" }).loop(16), join(rest(12), hits({ snare: "x-x-xxxx" })));
    return { ...x, drums, name, bars: 4, heat: 0.75, wall: x.wall?.filter((e) => e.at >= 12), sweep: { riff: [0.4, 1], drums: [0.5, 1] }, air: hits({ rise: "x" }, 16), gap: rand.pick(1, 2) };
  };
  /** The old riff and the new in one place, once: what the band plays, and what is played high over its second half, without its squeals. */
  const old = seed.line, now = became.line, plainly = old.filter((e) => !(e.semis > 12)), high = plainly.filter((e) => !e.mute);
  const both = (name, line, far) => {
    const learnt = sung(tunes.at(-1).line), lead = c.over?.includes("lead") ? learnt : pads && join(rest(16), learnt.skip(16));
    return { ...band(became, line, { plate: hits({ crash: "x---" }), accent: "china" }), name, far, lead, bed: pads && way(), air: boom, mouth: shouts(line) };
  };
  /** What has only a few strokes left, in half the time; there all who have a guitar play it together. */
  const heavy = { snare: HALF, plate: hits({ china: "x---" }), accent: "crash", ghosts: Math.min(1, c.ghosts ?? 1), second: c.second === "answers" ? "doubles" : c.second, ...(c.broken && { snare: c.broken.snare ?? HALF, plate: c.broken.hand }) };
  const says = (how) => { const now = steps[said++]; return { ...band(now.line, undefined, { run: c.runs?.[0] }), bars: c.step ?? 8, name: called(now), ...SAYS[how](now.line) }; };
  /** The tune as it was first heard, over the chords it was heard over. */
  const learnt = { over: ways[0], bed: ways[0], lead: sung(tunes[0].line) };

  const SCENES = {
    // Ways to begin, one for each character.
    fog: () => quiet({ name: "far off", bars: 4, far: far() }),
    toll: () => quiet({ name: "a bell", bars: 2, keys: way().roots().take(4).loop(8), bed: null, drums: null }),
    beat: () => ({ ...band(seed), name: "a wheel", bars: 4, heat: 0.7, riff: null, wall: null, bass: null, sub: null }),
    tremor: () => ({ name: "from the north", bars: 4, heat: 0.6, over: way(), lead: tune(), bed: way(), drums: swell }),
    pit: () => beneath(seed, { name: "under the floor" }),
    tune: () => quiet({ ...learnt, name: "a tune", bars: 8 }),
    ticks: () => ({ name: "it is wound up", heat: 0.7, over: way(), drums: stack(feet(seed.line), plate()), far: far() }),
    cold: () => ({ name: "one guitar", heat: 0.85, over: way(), riff: choked(seed.line), sweep: { riff: [0.55, 0.8] }, gap: 1 }),
    choir: () => quiet({ name: "many people", bars: 4, heat: 0.4 }),
    call: () => ({ name: "they come", heat: 0.6, over: way(), drums: plate(), lead: tunes[0].line, sweep: { drums: [0.5, 1] } }),
    breath: () => quiet({ name: "under his breath", bars: 4, bed: null, far: high.octave(-1), drums: hits({ rim: HALF }) }),

    seed: () => ({ ...band(seed, undefined, { run: c.runs?.[0] }), name: "the riff", heat: 0.95, air: boom }),
    // Four generations, a bar each, and the last is cut off.
    rush: () => nears("faster than one can follow", join(rush.map((x) => x.line.line.take(4)))),
    // Two of them, and the last broken off sooner and sooner.
    closes: () => { const last = rush.at(-1).line.line; return nears("sooner and sooner", join(rush.slice(1, 3).map((x) => x.line.line.take(4)), last.take(2).loop(4), last.take(1).loop(4))); },
    fall: () => {
      broke = true;
      const line = c.slow ? join(played("0".padEnd(16, "-")), fallen.line.skip(4)) : fallen.line, shout = shouts(fallen.line);
      return { ...band(fallen, line, heavy), name: "it breaks", bars: still, bed: pads && way(), air: slam, mouth: shout && saysFirst(shout, "down") };
    },
    // The bass and the feet have what comes next already; the guitars have not.
    floor: () => beneath(steps[Math.min(said, steps.length - 1)].line, { name: "through the floor", bars: 4 }),
    remembers: () => quiet({ name: "how it was", far: plainly.octave(-1) }),
    hush: () => quiet({ name: "nobody", far: far(), keys: tunes[0].line.fast(1 / 2).take(16), sub: c.low !== "dry" && way().roots().map((e) => ({ ...e, vel: 0.5 })), sweep: { sub: [0.3, 0.4] } }),
    alone: () => quiet({ name: "a voice", lead: tune(), far: rand.chance(0.5) && far() }),
    turns: () => both("as it was, and as it is", join(old.take(8), now.take(8), now.skip(16)), join(rest(16), high.take(16))),
    duel: () => both("bar against bar", join([0, 4].flatMap((at) => [old, now].map((x) => x.slice(at, at + 4))), now.skip(16)), join(rest(16), high.take(16))),
    under: () => both("it was there all the time", now, high),
    // The first riff in a slower time, and over it the tune, note for note.
    slower: () => {
      broke = false;
      const scene = { ...band(seed, old, { ...heavy, plate: hits({ ride: "x-" }) }), ...learnt, name: "where the tune goes", pace: 2 / 3, air: boom };
      broke = true;
      return scene;
    },
    lower: () => {
      const [a, b] = left.slice(-2).map((x) => x.line.line), long = c.slow ? 8 : 16, line = join(a.take(long), b.skip(32 - long)), growl = c.growls && goes(line).map(({ semis, bend, tone, ...e }) => e).means("rages");
      return { ...band(left.at(-1).line, line, { ...heavy, ghosts: 0 }), name: "what is left", bars: long / 2, pace: c.sinks, air: boom, mouth: growl };
    },
    off: () => quiet({ name: "far off", bars: 4, heat: 0.3, drums: null, far: echoes[+(after > 0)].at(-1).line, sweep: { bed: [0.7, 0.3], far: [1, 0.5] } }),
    blow: () => { const line = played("0".padEnd(32, "-")); return { bars: 2, over: way(), ...body(line, { second: heavy.second === "drones" ? "doubles" : heavy.second, low: c.low }), drums: stack(feet(line), hits({ crash: "X", china: "X" }, 8)), name: "one blow", heat: 0.95, bed: pads && way(), air: slam }; },
  };
  const told = form.map((word) => Object.fromEntries(Object.entries({ bars: 4, ...(STEPS.includes(word) ? says(word) : SCENES[word]()) }).filter(([, x]) => x)));
  const title = `${rand.pick(WHAT)} ${rand.pick(OF)}`, key = `${rand.pick(c.tonics)} ${mode}`;
  const scenes = told.map((s, i) => (c.slow && form[i + 1] === "fall" ? { ...s, bars: s.bars + 1, gap: 4, air: s.air?.lasting(4 * s.bars + 4) } : s));

  for (const s of scenes) for (const who of ["bass", "sub"]) if (s[who]) s[who] = settled(s[who], key);

  // (Who has nothing to play is not there.)
  const cast = { ...USUAL, ...c.players }, players = Object.fromEntries(STAGE.filter((who) => scenes.some((s) => s[who])).map((who) => [who, cast[who]]));
  return song({
    title,
    kind, bpm, key, swing: c.swing ?? 0.5, players,
    master: { loud: 0.5, top: 0, room: 4.2, dark: 0.3, size: 1.5, echo: 1.5, again: 0.45, ...c.master },
  }, function* () { yield* scenes; });
}
