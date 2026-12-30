// No song: every sound there is, one at a time and by its name, for whoever heard something
// and does not know what it was. A number is a page of them. First a few single notes, then as
// a song would have it, then silence.
//
// Who there is, is asked of the players themselves: which kits and drums, which kinds. Who is
// on no page here stands on the last one.
import { hits, join, notes, random, rest, riff, song, tape } from "../music/index.js";
import { write } from "../music/song.js";
import { asked } from "../players/dsp.js";
import { KITS } from "../players/drums-kits.js";
import * as PLAYERS from "../players/index.js";
import witchstep, { character } from "./witchstep.js";

const { player: _, Poly, ...ALL } = PLAYERS;
/** How loud each is: `level` is the same for all. */
const LEVEL = -4;

// ---- In plain words ----

/** The ways of playing. */
const TONES = { long: "bowed", trem: "trembling bow", spic: "bouncing bow", pizz: "plucked", tremolo: "picked over and over", squeal: "pinched", stac: "short", flutter: "rolling tongue" };
/** What a drum is, where its name says little. */
const HITS = {
  kick: "bass drum", ghost: "soft snare", rim: "stick on rim", hat: "closed hats", open: "open hats", foot: "hats by pedal", ride: "ticking cymbal", bell: "ride's bell", crash: "loud cymbal", china: "trashy cymbal",
  tom: "high drum", floor: "low drum", clap: "hands", snap: "fingers", perc: "small drum", cow: "808 cowbell", bass: "big drum", timpani: "kettle drum", cymbal: "a pair", suspended: "soft mallet", tamtam: "gong", roll: "on the snare",
  swell: "cymbal growing", frame: "hand drum", davul: "big two-sided", conga: "open hand", slap: "conga, slapped", darbuka: "goblet drum", tek: "darbuka's rim", ka: "its rim, soft",
};
/** And a player. */
const WORDS = {
  sub808: "long low sine", reese: "saws that beat", acid: "squelching", bass: "bass guitar", clean: "clean electric guitar", lead: "synth", pad: "soft saws", pluck: "synth string", supersaw: "seven saws", haze: "breathing pad", drone: "low hum",
  bell: "synth", stab: "a chord on one key", siren: "sound desk", choir: "ah", monks: "low chant", witch: "whispering", scream: "voice", shout: "voice", voice: "cut voice", talkbox: "robot mouth", theremin: "electric wail", saw: "bowed saw, singing",
  erhu: "Chinese fiddle", strings: "many", shakuhachi: "breathy bamboo", ney: "reed flute", bansuri: "bamboo flute", gaida: "bagpipe", epiano: "electric piano", clavinet: "funk keys", tonewheels: "electric organ", accordion: "squeezebox", bandoneon: "tango squeezebox",
  balafon: "buzzing gourds", saron: "bronze bars", bonang: "small kettle gongs", bowl: "singing bowl", tubular: "hanging bells", kempul: "hanging gong", gong: "deep", tamtam: "crashing gong", oud: "Arab lute", koto: "Japanese zither", kora: "African harp", kanun: "zither", tambura: "long lute", tanpura: "drone strings",
};

// ---- What each plays ----

const TUNE = "-:1 1:1 3:1 5:1 | 5:1/2 4:1/2 3:1/2 1:3/2 -:1", CHORDS = "-:1 1:1 3:1 5:1 | 1+3+5:3 -:1", HELD = "-:1 1:3 | 3:1 1:2 -:1", SLOW = "-:1 1:3 | 5:1 3:1 1:2 | -:4";
const LOW = "-:1 1:1 1:1 5:1 | 1:1/2 1:1/2 -:1/2 3:1/2 1:1 -:1", MOUTH = "-:1 1:3 | 1:1*3 1:1*4@bite 5:1*2@fall -:1", GLIDE = "-:1 1:3 | 5:1~ 3:1~ 1:1 -:1";
const CHUG = riff("....0---3---5---0-xx0-x.3-0x....");
/** Who has another line than the tune. */
const LINES = Object.fromEntries([
  [CHORDS, "clean pad haze supersaw choir monks strings piano harpsichord clavinet epiano organ tonewheels accordion bandoneon"], [HELD, "drone siren scream"], [LOW, "sub808 reese acid bass"], [MOUTH, "wobble"],
  [GLIDE, "theremin saw"], [SLOW, "tubular bowl templebell churchbell kempul gong tamtam"],
].flatMap(([line, all]) => all.split(" ").map((name) => [name, line])));
/** (A deck has nothing of its own: it is given a beat.) */
const TAPED = join(rest(1), tape(hits({ kick: "x---x---x-x-x---", snare: "----x-------x---" }).loop(6), "break"), rest(1));
const plays = (name, kind) => (name === "deck" ? TAPED : name === "guitar" && kind !== "lead" ? CHUG : notes(LINES[name] ?? TUNE));

/** Three bars for what rings long, two for the others; the first beat and the last are nobody's. */
const RINGING = "----X-----------x-------------------------------", TICKING = "----x---x---x---x-x-x-xox-x-----", STRUCK = "----X---X---x---x--x--x---x-----", HARD = "----X---X---X---X--X--X---X-----";
const BEATS = { ...Object.fromEntries("ride bell crash china open cymbal suspended tamtam triangle".split(" ").map((hit) => [hit, RINGING])), ...Object.fromEntries("hat foot shaker".split(" ").map((hit) => [hit, TICKING])), darbuka: HARD };
/** (A roll, and a noise that rises, is one long stroke.) */
const LONG = new Set(["roll", "swell", "rise", "fall", "boom"]);
const strokes = (hit) => (LONG.has(hit) ? join(rest(1), hits({ [hit]: "x" }, 3), rest(8)) : hits({ [hit]: BEATS[hit] ?? STRUCK }));

// ---- Who there is ----

/** Asked for a kind there is none of, whoever has kinds names them. */
function named(ask) {
  try { ask("?"); return []; } catch (e) { return /\(there are (.+)\)$/.exec(e.message)?.[1].split(", ") ?? []; }
}
const BRASS = ["horn", "trumpet", "trombone", "tuba"], muted = (mute) => [{ mute }];
/** How a kind is asked for, where it is not by its name alone. */
const ASKED = { harpsichord: (stop) => [{ stop }], strange: (pair) => { const [by, on] = pair.split(" on "); return [{ by, on }]; }, ...Object.fromEntries(BRASS.map((name) => [name, muted])) };
/** What one can be besides, and has no list of. */
const MORE = {
  acid: { square: [{ wave: "square" }] }, lead: { square: [{ shape: "square" }] }, bass: { round: [{ grit: 0 }] }, piano: { worn: [{ worn: 1 }] }, monks: { overtones: [{ overtone: true }] }, voice: { choir: ["ah", { choir: true }] },
  shout: { yo: ["yo"], rewind: ["rewind"] }, tonewheels: { full: [{ bars: "888888888" }] },
};
/** Who wants a word first, and has no list of them: his own. */
const FIRST = { shout: ["hey"] };
/** Whose ways of playing are shown too (`@pizz`): one of each family. */
const WAYS = new Set(["violin", "guitar thall", "flute", "wobble yoi", "nylon"]);

/** A name in a program: `tight-heavy`, `tightHeavy`. */
const word = (text) => text.replace(/\W+(\w)/g, (_, c) => c.toUpperCase());
/** (A name of more than 40 letters is cut on the page: then it goes without.) */
const told = (name, more) => (more && name.length + more.length < 38 ? `${name} (${more})` : name);
const at = (level, given) => (typeof given.at(-1) === "object" ? [...given.slice(0, -1), { ...given.at(-1), level }] : [...given, { level }]);
/** A sound: who makes it, what one calls it, and its line. */
const sound = (who, player, name, line) => ({ who: word(who), player, name, line });

/** All that a player of the index can be, each kind by itself. */
function kinds(name) {
  const make = ALL[name], desk = { rate: 48000, bpm: 120 };
  if (name === "sweeps") {
    const player = make({ level: LEVEL });
    return named((hit) => player.make(desk).note({ f: 0, n: 1, midi: 60, vel: 1, heat: 1, hit })).map((hit) => sound(name, player, `sweep: ${hit}`, strokes(hit)));
  }
  const given = ASKED[name] ?? ((kind) => [kind]), found = named((kind) => make(...given(kind)).make(desk)), brass = given === muted;
  const all = [...(!found.length || brass ? [["", FIRST[name] ?? []]] : []), ...found.map((kind) => [brass ? `${kind} mute` : kind, given(kind)]), ...Object.entries(MORE[name] ?? {})];
  return all.flatMap(([kind, how]) => {
    const who = kind ? `${name} ${kind}` : name, player = make(...at(LEVEL, how)), own = sound(who, player, told(who, WORDS[name]), plays(name, kind));
    return [own, ...(WAYS.has(who) ? player.can.tone : []).map((tone) => sound(who, player, told(`${who}: ${tone}`, TONES[tone]), notes(name === "wobble" ? "-:1 1:3*2 | 1:3*2 -:1" : TUNE).with({ tone })))];
  });
}
const people = (names) => names.split(" ").flatMap(kinds);
const kits = (names) => names.flatMap((kit) => { const player = ALL.drums(kit, { level: LEVEL }); return Object.keys(KITS[kit].hits).map((hit) => sound(kit, player, told(`drums ${kit}: ${hit}`, HITS[hit]), strokes(hit))); });

// ---- What witchstep has ----

/** Its twelve characters, and three takes of each, for every bed. */
const band = (n) => character(random(`witchstep/${n}`));
const TWELVE = Array.from({ length: 12 }, (_, i) => i + 1);
/** What a player of a song is called: `organ full`. */
const calledAs = ({ make }) => { const { name, given: [kind] } = asked.get(make); return typeof kind === "string" ? `${name} ${kind}` : name; };
/** The first of each kind. */
const once = (all, key) => [...new Map([...all].reverse().map((x) => [key(x), x])).values()].reverse();

/** Its drums as it has them: at its loudness, in its room, in its rhythm. */
const itsDrums = () => TWELVE.map(band).flatMap(({ name, kit, drumLevel = 1.5, kick, hat, hand }) => {
  const player = ALL.drums(kit, { level: drumLevel, room: -6 }), three = (line) => join(line.take(3), rest(1)), single = (hit) => hits({ [hit]: "-XXx" }, 1);
  const beats = {
    kick: join(single("kick"), three(hits({ kick }))), snare: join(single("snare"), hits({ snare: "--------S-------" }, 1 / 4, { S: "100 78,5 - -" })), hat: join(single("hat"), three(hits({ hat }, 1 / 3))), crash: strokes("crash"),
    ...Object.fromEntries(Object.entries(hand).map(([hit, text]) => [hit, join(single(hit), hits({ [hit]: text }, 1 / 3).loop(8).take(7), rest(1))])),
  };
  return Object.entries(beats).map(([hit, line]) => sound(kit, player, told(`witchstep ${name}: ${hit}`, HITS[hit]), line));
});
const itsBeds = () => once(TWELVE.flatMap((n) => [n, n + 12, n + 24]).map((n) => band(n).bed), calledAs).filter((bed) => calledAs(bed) !== "supersaw");
function itsDark() {
  // (Its hiss, its hums and its dead are of whole songs of it: a dull one, a middling one with a dead choir, a bright one.)
  const [dull, middling, bright] = [5, 3, 11].map((n) => write(witchstep, `witchstep/${n}`)), hiss = [...middling.form()][1].hiss.take(4);
  const mouths = once(TWELVE.map(band), ({ mouth }) => mouth).map(({ mouth, breath: [slow, quick] }) => sound(`wobble ${mouth}`, ALL.wobble(mouth, { sub: 0.68, level: -9, room: -17 }), `witchstep wobble: ${mouth}`, notes`-:1 1:3*${slow} | 1:1*${quick} 1:1*2@fall 5:1*3@bite -:1`));
  const hum = notes`-:1 1:3~ | 6,:3 -:1`;
  return [
    ...mouths, sound("hiss", middling.players.hiss, "witchstep hiss (empty tape)", join(rest(1), hiss, rest(3))), sound("hum", dull.players.hum, "witchstep hum, dull", hum), sound("hum bright", bright.players.hum, "witchstep hum, bright", hum),
    sound("dead", middling.players.dead, "witchstep dead choir (oo)", notes`-:1 1:3 | 6,:3 -:1`.how({ open: [-0.8, -0.35], apart: [-0.7, 0.25] })),
    sound("screw", middling.players.screw, "witchstep screw (a slowed voice)", notes`-:1 1:3/4 -:1/4 1:2>-7 | 1:3/4 -:1/4 1:2>-7 -:1`.how({ grit: [0.5, 0.9], bright: [-0.7] })),
    ...itsBeds().map((bed) => sound(`bed ${calledAs(bed)}`, bed, `witchstep bed: ${calledAs(bed)}`, notes(CHORDS))),
  ];
}
function itsHooks() {
  const walls = TWELVE.flatMap((n) => [n, n + 12, n + 24]).map((n) => band(n).bed).filter((bed) => calledAs(bed) === "supersaw"), open = ({ make }) => asked.get(make).given[0].open, by = [...walls].sort((a, b) => open(a) - open(b));
  return [
    ...[["dull", by[0]], ["bright", by.at(-1)]].map(([how, wall]) => sound(`wall ${how}`, wall, `witchstep bed: wall of saws, ${how}`, notes(CHORDS))),
    ...TWELVE.map((n) => band(n).hook).map((hook) => sound(`hook ${calledAs(hook)}`, hook, told(`witchstep tune: ${calledAs(hook)}`, WORDS[calledAs(hook).split(" ")[0]]), notes(TUNE))),
  ];
}

// ---- The pages ----

const page = (title, sounds, more = {}) => ({ title, sounds, ...more }), of = (title, names) => page(title, () => people(names), { names: names.split(" ") }), struck = (title, names) => page(title, () => kits(names.split(" ")), { kits: names.split(" ") });
/** (It goes at witchstep's own pace, by which its wobbles turn and its tape runs, but its sounds come slower.) */
const WITCH = { bpm: 140, pace: 0.75 };
export const PAGES = [
  page("witchstep: drums", itsDrums, WITCH), page("witchstep: mouths, dark, beds", itsDark, WITCH), page("witchstep: walls and tunes", itsHooks, WITCH),
  struck("drums: bands", "studio break metal blast room"), struck("drums: rooms", "hall cellar wood press"), struck("drums: heavy", "heavy tight-heavy dub steel"), struck("drums: machines", "machine tight dusty wide"), struck("drums: gabber, march, hands", "gabber march hand"),
  of("wobbles", "wobble"), of("other basses", "sub808 reese acid bass"), of("guitars", "guitar clean"), of("synths that hold", "lead pad pluck supersaw haze drone"), of("synths that strike", "bell stab siren sweeps"),
  of("singers", "singer choir monks witch scream"), of("cut and made voices", "voice shout talkbox theremin saw"), of("bowed", "violin viola cello contrabass erhu strings"), of("woodwind", "flute clarinet oboe bassoon recorder shakuhachi ney bansuri gaida"), of("brass", BRASS.join(" ")),
  of("keys", "piano harpsichord clavinet epiano"), of("organs", "organ tonewheels accordion bandoneon"), of("struck", "marimba vibraphone glockenspiel xylophone balafon musicbox steelpan saron bonang tubular bowl templebell churchbell kempul gong tamtam"),
  of("plucked", "harp nylon steel lute oud koto kora kanun tambura sitar tanpura"),
];
const known = (what) => new Set(PAGES.flatMap((x) => x[what] ?? [])), left = (all, what) => all.filter((name) => !known(what).has(name));
PAGES.push(page("strange", () => [...["strange", ...left(Object.keys(ALL), "names").filter((name) => !["strange", "drums"].includes(name))].flatMap(kinds), ...kits(left(Object.keys(KITS), "kits"))]));

export default function sounds(rand) {
  const n = Number(/\d+$/.exec(rand.seed)?.[0] ?? 1), { title, sounds: all, bpm = 100, pace } = PAGES[(n - 1) % PAGES.length], here = all();
  // (Nobody has his echo: it would be heard under the next.)
  return song({ title, kind: "sounds", bpm, key: "e minor", players: Object.fromEntries(here.map(({ who, player }) => [who, { ...player, echo: -60 }])), master: { loud: 2, room: 1.4, size: 0.8 } }, function* () {
    let before = [];
    for (const { who, name, line } of here) {
      // (Whoever still rings is shut away, so that one hears nobody else.)
      before = before.filter((x) => x !== who).slice(-4);
      yield { name, bars: Number(line.len) / 4, heat: 0.9, ...(pace && { pace }), ...(before.length && { sweep: Object.fromEntries(before.map((x) => [x, [0, 0]])) }), [who]: line };
      before.push(who);
    }
  });
}
