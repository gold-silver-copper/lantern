// Breakcore. A break is played once by a kit, taped, and cut with a knife that
// has a notation: `ab cd ef gh` is a bar as it was, `c8` a roll, `g<` backwards.
// The knife is a drummer (it says a bar, says it again, and fills where the tune
// holds its breath, often with the tune's own first notes) and a comedian (a thing is
// done twice so that the third time can be otherwise). Somebody from another kind of
// music walks in with the same tune, is thrown out, and in the end is let stay.
import { answers, beneath, chords, hits, inBars, join, notes, readKey, rest, song, stack, tape } from "../music/index.js";
import { BREAKS, SAYS, cut, drawn, fits, hook, hush, keyUp, lines, sings, swung, told, tucked, walk, waltzed } from "../music/cut.js";
import { accordion, acid, bell, cello, choir, churchbell, clarinet, clean, contrabass, drums, epiano, guitar, harpsichord, haze, lead, musicbox, ney, oud, piano, pluck, reese, scream, singer, siren, stab, strings, sub808, supersaw, sweeps, tambura, trombone, trumpet, tuba, vibraphone, violin, voice } from "../players/index.js";

// ---- What the knife says, a beat a word ----
const GROOVES = ["ab cd af gh", "ab cd ab gh", "ab cd ij op", "ij cd eb gd", "ab cb ab gh", "ab cd ef gd", "af cd ef gh", "ij kl ab cd", "ab cd a_ gh", "ij kh ed gh", "ab cd ef ch"];
const FIGURES = ["c3_ c3_ c3_ gh", "a2a2 c_ a2a2 g_", "ab c<_ ab g<_", "aa ac aa cg", "a4_ c_ a4_ g8_", "a_ c^_ a_ cv_", "a~_ c_ a~_ c4_", "a6/_ c_ a6\\_ c_", "ab cc c<_ ab", "a#_ c#_ ab gh", "a3_ c3_ ab g12_", "ac ca ac gg", "AB cd AB gh", "a_ C_ a_ G4_"];
const TURNS = ["ab cd ef g4g8", "ab cd g2g2 g3g4", "ab cd e4g4 g4g8", "ab cd g<_ gh", "ab cd c2c2 c4c4", "ab cd ef g~_", "ab c4d ef g6\\_", "ab cd eg g12/_", "ab cd EF G4G4"];
const RUSHES = ["a2a2 c3c3 c4c4 c6c8", "c4_ c6_ c8_ c12/_", "a4/_ c4/_ a8/_ c8/_", "ab c3_ c4_ c8\\_", "c~_ c<_ c4_ c16_", "ab cd g8_ g24/_", "c2c2 c^2c2 c4c^4 c24\\_"];
const STOPS = ["ab c. .. ..", "a_ .. .. ..", "ab cd e. ..", "c_ .. .. c_", "ab c4_ .. .."];
const FEET = ["ab", "a2b", "a4_", "a3_", "a~_", "aa", "AB", "a_", "a6/_", "ij"], HANDS = ["cd", "c2d", "c<_", "c8_", "c6/_", "cg", "c4\\_", "c^c", "cc^", "C4D", "c12_", "c3_", "g~_"];
/** A bar nobody could play, with a joke's sense of time: this, this, this, and that. */
const madness = (rand) => {
  const [a, b, c, d] = [rand.pick(FEET), rand.pick(FEET), rand.pick(HANDS), rand.pick(HANDS)];
  return rand.pick([a, c, a, d], [a, c, b, c], [c, c, c, d], [a, a, a, c], [a, c, c, d], [a, c, a, c]).join(" ");
};
/** What a drummer does with eight bars: `g` `h` two ways to go, `x` the joke, `m` madness, `?` an answer to the tune, `!` a way out. */
const DRUMMED = [["g g h ? g g h !", "g h g ? g h g !", "g g g ? g g x !"], ["g x g ? g x h !", "g h x ? g h x !", "x g x ? x g m !"], ["x m x ? x m m !", "m m x ? m m x !", "m x m ? m m m !"]];

// ---- Those who walk in: the same tune, as they would have it ----
const pizz = (line) => line.with({ tone: "pizz" });
/**
 * `play(tune, way)` is what they do with it, `stays` who of them is there at the end. Where
 * there is a choice of players it is a list. `bars` are said if they need others than the band.
 */
export const GUESTS = {
  "a waltz, suddenly": { bars: 6, stays: "box", players: { box: accordion({ level: -2, octave: 4 }), oom: contrabass({ level: -3 }), pah: piano({ level: -7, octave: 3 }) }, play: (t, way) => { const over = way.fast(4 / 3); return { over, box: waltzed(t), oom: pizz(over.struck("x-----------").roots()), pah: over.struck("----x---x---").short(0.5) }; } },
  "after hours": { stays: "horn", players: { horn: [trumpet({ level: -3 }), clarinet({ level: -3 })], oom: contrabass({ level: -2 }), pah: [vibraphone({ level: -7, octave: 3 }), epiano({ level: -7, octave: 3 })], club: drums("studio", { level: -8 }) }, play: (t, way, r) => ({ horn: swung(t), oom: pizz(walk(r, way, 32)), pah: swung(way.struck("--x-------x-----")).short(0.8), club: hits({ ride: "x--x-xx--x-x", foot: "---x-----x--", ghost: "-----o-----------------o" }, 1 / 3) }) },
  "a polka": { stays: "oompah", players: { horn: clarinet({ level: -2 }), oompah: tuba({ level: -4 }), pah: accordion({ level: -7, octave: 3 }), club: drums("studio", { level: -9 }) }, play: (t, way) => ({ horn: t, oompah: notes`^1:1/2 -:1/2 ^5,:1/2 -:1/2 ^1:1/2 -:1/2 ^5,:1/2 -:1/2`, pah: way.struck("--x---x---x---x-").short(0.6), club: hits({ kick: "x---x---x---x---", snare: "--x---x---x---xo", bell: "x---x---x---x---" }) }) },
  "the band goes by": { stays: "horn", players: { horn: trumpet({ level: -3 }), oompah: tuba({ level: -5 }), pah: trombone({ level: -8, octave: 3 }), club: drums("march", { level: -8 }) }, play: (t, way) => ({ horn: t, oompah: notes`^1:1 ^5,:1 ^1:1 ^5,:1`, pah: way.roots().up(4), club: hits({ snare: "x-oox-oox-ooxoxo x-oox-oo3-3-x---", bass: "X-------X-------", cymbal: "x---------------" }) }) },
  "a rave next door": { heat: 0.9, stays: "stabs", players: { stabs: ["rave", "hoover", "brass"].map((kind) => stab(kind, { level: -5, octave: 3 })), keys: piano({ level: -4, octave: 4 }), club: drums("gabber", { level: -7, press: 0 }) }, play: (t, way) => ({ keys: stack(t, t.octave(1).loud(0.6)), stabs: way.struck("x--x--x---x--x--").roots().short(0.6), club: hits({ kick: "X---X---X---X---", open: "--x---x---x---x-", clap: "----x-------x---" }) }) },
  "a harpsichord": { stays: "keys", players: { keys: harpsichord({ level: -4, octave: 4 }), fiddle: violin({ level: -4 }), oom: cello({ level: -5, octave: 2 }) }, play: (t, way) => ({ keys: way.arp(1 / 4, [0, 2, 1, 2, 3, 2, 1, 2]), fiddle: t, oom: way.struck("x-x-x-x-").roots().with({ tone: "spic" }) }) },
  "metal": { heat: 0.92, stays: "axe", players: { axe: guitar("black", { level: 1, octave: 3 }), wall: guitar("wall", { level: 0 }), throat: scream("growl", { level: -4 }), club: drums("blast", { level: -2 }) }, play: (t, way) => ({ axe: t.with({ tone: "tremolo" }), wall: way.roots().with({ tone: "tremolo" }), throat: way.struck("X-------").roots().filter((e, i) => i % 4 === 0), club: hits({ kick: "x-x-x-x-", snare: "-x-x-x-x", ride: "x---x---" }) }) },
  "evensong": { stays: "quire", players: { quire: choir({ level: -5, words: ["a", "o", "e", "a"] }), boy: singer("treble", { level: -3, octave: 4 }), knell: churchbell({ level: -8 }) }, play: (t, way) => ({ quire: way, boy: t, knell: way.roots().filter((e, i) => i % 2 === 0) }) },
  "a square": { stays: "blips", players: { blips: lead({ level: -9, shape: "square", voices: 1, octave: 4 }), beep: lead({ level: -4, shape: "square", voices: 1, octave: 4, echo: -40 }), club: drums("machine", { level: -9 }) }, play: (t, way) => ({ blips: way.arp(1 / 4, [0, 1, 2]), beep: t.short(0.8), club: hits({ kick: "x---x---", hat: "--x---x-", snap: "----x---" }) }) },
  "a caravan": { stays: "reed", players: { reed: ney({ level: -2 }), gut: oud({ level: -4, octave: 3 }), skins: drums("hand", { level: -6 }), wires: tambura({ level: -9, octave: 2 }) }, play: (t, way) => ({ reed: t.map((e) => ({ ...e, slide: e.dur <= 1 })), gut: way.arp(1 / 2, [0, 2, 1, 2]), skins: hits({ darbuka: "X-x---x-X---x-oo", frame: "X-------x-------" }), wires: way.struck("x---").roots() }) },
  "dub": { stays: "horn", players: { horn: trombone({ level: -3, octave: 3, echo: -8 }), chop: stab("organ", { level: -6, octave: 3, echo: -7 }), wail: siren("dub", { level: -15 }), club: drums("studio", { level: -6, room: -12 }) }, play: (t, way) => ({ horn: t.fast(1 / 2), low: notes`^1:2 -:1 ^1:1 | ^5,:1 ^7,:1 ^1:2`, chop: way.struck("----x-------x-x-").short(0.5), wail: join(rest(24), notes`5:4 -:4`), club: hits({ kick: "--------X-------", rim: "--------x-----x- ---x----x-------", hat: "x-xoo-x-x-x-o-x-" }) }) },
};

const LOWS = [notes`^1:3/2 ^1:1 ^1':1/2 ^5:1 | ^1:1 -:1/2 ^1:3/2~ ^3:1/2 ^1:1/2`, notes`^1:3 ^1':1/2 ^7,:1/2 | ^1:3/2 ^5:1/2~ ^4:1/2 ^3:1/2 ^1:1`, notes`^1:1/2 -:1/2 ^1:1/2 ^1:1/2 -:1/2 ^1':1/2 ^1:1 | ^1:2 ^5:1 ^3:1`, notes`^1:7/2 ^1':1/2 | ^1:5/2~ ^5,:1/2 ^7,:1`, notes`^1:3/4 ^1:3/4 ^1':1/2 ^1:3/4 ^1:3/4 ^7,:1/2 | ^1:2~ ^5,:2`];
const DEEP = notes`^1:3/2! -:1/2 ^1:1/2 ^3:1/2 -:1/2 ^5,:1/2 | -:1/2 ^1:1! ^1:1/2~ ^5,:1 ^7,:1`;
const { chords: seven, notes: sevens } = inBars(7);
const SEVENS = [sevens`^1:3/2 ^1:3/2 ^1':1 ^1:3/2 ^5,:3/2 | ^1:3 ^1':1 ^7,:1 ^5,:2`, sevens`^1:1 ^1:1/2 ^1':1/2 -:1 ^1:1 ^5,:1 ^1:1 ^3:1`];

/** What a kind has unless it says otherwise. Where there is a choice of players it is a list. `top` is the highest `other` plays: a music box's glitter is the brightest there is. */
const MOST = {
  meter: 4, top: 102,
  other: [musicbox({ level: -2 }), pluck({ level: -4, bright: 0.95, octave: 4 }), lead({ level: -8, shape: "square", voices: 3, open: 4200 }), harpsichord({ level: -6, octave: 3 })],
  bed: ["warm", "strings", "air"].map((kind) => haze(kind, { level: -9 })),
};
const KINDS = {
  // Broken-hearted: big chords, a bell, and the break in pieces.
  melodic: {
    bpm: [168, 184], keys: ["minor", "dorian", "major"], says: ["sung", "sung", "broad"], wild: 0, breaks: ["brother", "thinker", "drummer", "steamer"], guests: ["a waltz, suddenly", "after hours", "evensong", "a polka", "a harpsichord"],
    ways: [chords`VI7 | VII | v7 | i9`, chords`i9 | VI7 | III | VII`, chords`iv7 | v7 | i9 | VI7`, chords`IV7 | V | iii7 | vi7`, chords`i | v7 | VI7 | iv7`, chords`VI9 | i7 | VII | v7`],
    tune: [bell("glass", { level: 0 }), pluck({ level: -2, octave: 4, bright: 0.85 }), supersaw({ level: -4, open: 6500 }), piano({ level: -1 }), epiano({ level: -1 })], low: reese({ level: -6, open: 850 }),
  },
  // Sugar at 200: a square wave, major, and no mercy.
  sugar: {
    bpm: [192, 208], keys: ["major", "lydian", "major"], says: ["quick", "quick", "sung"], wild: 1, breaks: ["steamer", "brother", "drummer", "marcher"], guests: ["a polka", "a square", "a rave next door", "the band goes by", "a waltz, suddenly"],
    ways: [chords`IV | V | iii | vi`, chords`I | V | vi | IV`, chords`vi | IV | V | I`, chords`I | iii | IV | V`, chords`IV7 | iii7 | ii7 | V`],
    tune: [lead({ level: -4, shape: "square", voices: 3, detune: 0.004, open: 5200 }), vibraphone({ level: -1, motor: 0 }), supersaw({ level: -4, open: 8000 })], low: reese({ level: -7, open: 1400, detune: 0.004 }),
  },
  // Cold rooms and kicks through too much of everything.
  dark: {
    bpm: [172, 190], keys: ["phrygian", "minor", "harmonic", "hijaz"], says: ["broad", "sung"], wild: 1, breaks: ["giant", "stumbler", "brother", "rider"], guests: ["metal", "a harpsichord", "evensong", "a caravan", "a rave next door"],
    ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`, chords`i | i | II | v`, chords`i | iv | VI | v`, chords`VI | i | II | i`],
    tune: [voice("oo", { choir: true, level: -3 }), bell("dark", { level: 0 }), clean({ level: -2 }), violin({ level: -2 })], low: [reese({ level: -4.5, open: 1100, drive: 4 }), acid({ level: -4, res: 0.9, drive: 3.4 })],
  },
  // Off beats and sound-system bass, at twice the speed anyone asked for.
  ragga: {
    bpm: [170, 184], keys: ["minor", "dorian", "phrygian"], says: ["holes"], wild: 0, breaks: ["thinker", "brother", "drummer", "rider"], guests: ["dub", "after hours", "the band goes by", "a rave next door", "a caravan"], skank: true,
    ways: [chords`i | VII | i | VII`, chords`i | iv | i | v`, chords`i | VII | VI | VII`, chords`i | i | iv | VII`],
    tune: [["eh", "ah", "oh"].map((word) => voice(word, { level: -3, echo: -11 })), trombone({ level: -3, octave: 3, echo: -12 }), accordion({ level: -4, echo: -11 })], low: sub808({ level: -6.5, drive: 1.6, ring: 3, grit: 0.8 }), lows: [DEEP, LOWS[2]], other: ["organ", "rave"].map((kind) => stab(kind, { level: -7, echo: -13, octave: 3 })),
  },
  // Four strings and seven beats to a bar: a quartet that owns a sampler.
  chamber: {
    bpm: [170, 188], meter: 7, top: 84, keys: ["minor", "harmonic", "dorian"], says: ["seven"], wild: 1, breaks: ["brother", "stumbler", "steamer", "marcher"], guests: ["metal", "evensong", "a square", "a caravan"],
    ways: [seven`i | VI | iv | v`, seven`i | v | VI | iv`, seven`VI7 | iv7 | i | v`, seven`i | III | iv | II`],
    tune: [violin({ level: -1 }), strings("violin", { level: -1, players: 4 }), piano({ level: -1 })], low: reese({ level: -7, open: 900 }), lows: SEVENS, other: strings("viola", { level: -5, players: 6 }), bed: strings("cello", { level: -8, octave: 3 }),
  },
};
/** The stories there are. Each is its scenes, in order; `?` is told by some and left out by others. */
const STORIES = {
  "it is earned": "window door break torn guest other? clearing wound all worse leaving",
  "in the middle of it": "caught straight break other? guest torn toy halved? wound worse all leaving",
  "whoever was here first": "guest break guest torn clearing stomp? worse wound guest all leaving",
  "three times lucky": "window wound toy straight wound guest torn? wound worse clearing other? all leaving",
  "one long hill": "toy door straight other? break stomp? torn worse clearing guest all leaving",
  "out of the wreck": "caught worse toy straight guest break halved? clearing wound torn? all leaving",
  "hands off the dial": "window straight? break dial torn toy halved? wound worse dial all leaving",
  "two rooms": "window break guest other clearing halved? guest wound stomp worse all leaving",
};
/** One of a choice, and of what is itself a choice; what is none is taken as it is. */
const chosen = (rand, from) => (Array.isArray(from) ? chosen(rand, rand.pick(from)) : from);
/** Who is not brought by the second who walks in: there is no room for them. */
const FILLING = ["pah", "throat", "wires", "wail"];
/** The parts of the `i`th who walks in: the second has names of his own. */
const named = (parts, i) => (i ? Object.fromEntries(Object.entries(parts).filter(([who]) => !FILLING.includes(who)).map(([who, x]) => [who === "low" || who === "over" ? who : `${who}2`, x])) : parts);

export default function breakcore(rand) {
  const kind = rand.pick("melodic", "melodic", "sugar", "dark", "ragga", "chamber"), k = { ...MOST, ...KINDS[kind] };
  // Beats of a bar, bars and beats of a scene. (In seven all is half as many bars.)
  const M = k.meter, inSeven = M === 7, U = inSeven ? 4 : 8, long = U * M;
  const story = rand.pick(Object.keys(STORIES)), dialled = story === "hands off the dial", bpm = rand.int(...k.bpm);
  const tonic = rand.pick("c", "c#", "d", "e", "f", "g", "a"), key = `${tonic} ${rand.pick(k.keys)}`;
  const taped = (name, worn) => { const { beat, kit, bpm } = BREAKS[name]; return tape(beat, kit, { bpm: rand.int(...bpm), worn, room: rand.between(0.15, 0.4) }); };
  const [mine, yours] = rand.shuffle(k.breaks), tapes = [taped(mine, rand.between(0.3, 0.8)), taped(yours, 0.9)], [loop, other] = tapes;

  const [way, away] = rand.shuffle(k.ways), says = SAYS[rand.pick(k.says)];
  // (In a high key it lies lower: a trumpet and a boy have to reach its top.)
  const high = readKey(key).tonic > 4, theme = hook(rand.fork("tune"), way, { says, meter: M, bars: U, middle: high ? 2 : 4, high: high ? 9 : 11 });
  const second = hook(rand.fork("other tune"), away, { says: SAYS[inSeven ? "seven" : rand.pick("broad", "sung")], meter: M, bars: U, middle: high ? 3 : 5, high: high ? 9 : 12 });
  const [low, deep] = k.lows ?? rand.shuffle(LOWS);
  // Who glitters over it, as high as he goes.
  const glitter = chosen(rand, k.other), reached = (line) => tucked(line, key, glitter.octave, k.top);
  const shimmer = reached(way.arp(inSeven ? 1 / 2 : rand.pick(1 / 4, 1 / 4, 1 / 2), rand.pick([0, 1, 2, 3, 4, 3, 2, 1], [0, 2, 1, 3, 2, 4, 3, 5], [4, 3, 2, 1, 0, 2], [0, 2, 4, 2])));
  const fast = inSeven ? pizz(shimmer) : reached(answers(rand, theme, way, { step: 1 / 4, up: 7 }));
  // What goes on beside the tune, and what does where it is wild.
  const skank = way.struck("--x---x---x---x-").short(0.7), [arp, busy] = k.skank ? [skank, skank] : [inSeven ? fast : shimmer, fast];
  const band = { low, bed: way, tune: theme, other: arp };
  // (On the dial all have to have the same bars.)
  const invited = rand.shuffle(k.guests.filter((name) => !dialled || !GUESTS[name].bars)).slice(0, dialled || story === "two rooms" ? 2 : 1).map((name) => ({ name, ...GUESTS[name] }));
  const cast = invited.map(({ players }, i) => named(Object.fromEntries(Object.entries(players).map(([who, from]) => [who, chosen(rand, from)])), i));
  const guest = (i, tune = theme) => named(invited[i].play(tune, way, rand), i);

  // ---- The hand with the knife ----
  const turning = (list) => { let next = 0; return () => list[next++ % list.length]; };
  /** A bar cut from one of the two tapes, `side`, with the other for its capitals. (In seven it is four beats and then three.) */
  const bar = (text, side = 0) => { const [a, b, , d] = text.split(" "); return cut(tapes[side], inSeven ? `${text} ${a} ${b} ${d}` : text, tapes[1 - side]); };
  const bars = (...texts) => join(texts.map((text) => bar(text)));
  const grooves = rand.shuffle(GROOVES), joke = rand.pick(FIGURES);
  // How the tune is told once it is known: it stumbles as the break does, is shared out, comes late, is hurried or sung in thirds.
  const shared = (one, two) => join(theme.bars(M).map((b, i) => (i % 2 ? two(b) : one(b)))), same = (b) => b, none = () => rest(M);
  const late = (line) => join(rest(long / 2), line.loop(long).skip(long / 2));
  const tellings = rand.shuffle([
    { tune: shared(same, (b) => join(b.take(1), b.take(1), b.skip(2))) },
    { tune: shared(same, none), other: shared(none, same) },
    { tune: late(theme.octave(1)) },
    { tune: join(theme.bars(M).map((b, i) => (i < 4 ? b.fast(2).loop(M) : b))) },
    { tune: stack(theme, beneath(theme, way).loud(0.75)) },
  ]);
  const winding = rand.int(0, 2), turns = rand.shuffle(TURNS), out = turning(rand.shuffle(RUSHES));
  // How often the drummer has had room: he answers the tune, and the next time turns round by himself.
  let rooms = 0;
  const drummed = (wild, tune = null, side = 0) => {
    const [g, h] = grooves.slice(2 * side);
    const words = { g: (i) => (i % 2 ? h : g), h: () => h, x: () => joke, m: () => madness(rand), "!": out, "?": () => turns[rooms % turns.length] };
    return join(rand.pick(DRUMMED[wild]).split(" ").filter((_, i) => !inSeven || [0, 3, 6, 7].includes(i)).map((what, i) => what === "?" && tune && rooms++ % 2 === 0
      ? join(bar(grooves[0], side).take(M - 2), sings(tapes[side], tune.take(4).fast(2), key, bpm)) : bar(words[what](i), side)));
  };
  const plain = (many) => bars(...Array.from({ length: many }, (_, i) => (i % 2 ? "ij kl mn op" : "ab cd ef gh")));
  const stomp = late(hits({ kick: "X---" })), cry = theme.filter((e) => e.dur >= 1).short(0.5);
  const at = (sound, many) => hits(Object.fromEntries(sound.split(" ").map((s) => [s, "x"])), many * M);
  const up = keyUp(key, rand.pick(0, 0, 0, 2, 3));
  // (The same tune with the sun on it, or without.)
  const light = `${tonic} ${/major|lydian/.test(key) ? "minor" : "major"}`;
  const short = inSeven ? theme : join(theme.take(8), theme.skip(24));

  // ---- The scenes: each is what is not as it always is. The `n`th time it may be otherwise ----
  const still = (scene, from, beats, left = []) => hush({ bars: U, ...scene }, from, beats, { left, meter: M });
  const scenes = {
    window: () => ({ heat: 0.32, tune: theme, drums: join(rest(long - 4), hits({ crash: "x" }, 4).reverse()), sweep: { bed: [0.5, 0.8], drums: [0.35, 0.5] }, ...rand.pick([{ bed: way }, { other: arp.loud(0.7) }, { bed: way, drums: plain(U).loud(0.5) }]) }),
    caught: () => still({ ...band, bars: 4, heat: 0.95, bed: null, tune: null, drums: bars(grooves[0], joke, grooves[1], rand.pick(STOPS)), air: at("fall", 4) }, 4 * M - 2, 2),
    door: () => ({ ...band, name: "next door", heat: 0.52, low: null, drums: join(plain(U - 1), bar(out())), sweep: { drums: [0.25, 0.9] }, air: late(at("rise", U / 2)), gap: rand.pick(1 / 2, 1) }),
    straight: () => ({ ...band, name: "as it was taped", heat: 0.7, bed: null, other: rand.chance(0.5) ? arp : null, drums: join(plain(U / 2 - 1), bar(turns[0]), plain(U / 2 - 1), bar(turns[1])) }),
    break: () => {
      const drop = { ...band, heat: 0.94, drums: drummed(k.wild, theme), air: at("boom", U) };
      // (All stop, and only the tune goes on over the edge of the bar.)
      return rand.chance(0.6) ? still(drop, (U / 2 - 1) * M + rand.pick(1, 2), rand.pick(1, 2), ["tune"]) : drop;
    },
    torn: () => ({ ...band, heat: 1, low: deep, other: busy, drums: drummed(Math.min(2, k.wild + 1), theme), ...tellings[0], word: inSeven ? null : join(rest(28), notes`5:1/2 5:1/2 1':1/2 7:1/2 5:2>-12`) }),
    other: () => ({ name: "the other side", heat: 0.9, over: away, tune: second, bed: away, low: deep, other: k.skank ? away.struck("--x---x-") : reached(away.arp(1 / 2, [0, 2, 1, 3])), drums: drummed(0, second, 1) }),
    stomp: () => ({ ...band, heat: 1, bed: null, low: way.roots(), tune: late(theme), word: cry, stomp: hits({ kick: "X---" }), drums: drummed(1, theme).loud(0.75), air: at("fall", U) }),
    halved: () => ({ ...band, name: "half of it", heat: 0.86, low: way.roots(), tune: theme.fast(1 / 2), other: null, drums: drawn(other), air: at("fall", U) }),
    clearing: () => ({ heat: 0.34, ...rand.pick([{ tune: theme, bed: way, key: light }, { toy: theme, bed: way }, { word: cry, other: arp.fast(1 / 2), bed: way }, { tune: second, over: away, bed: away }]), drums: rand.chance(0.5) ? join(rest(long / 2), drawn(loop).take(long / 2 - 2), rest(2)).loud(0.6) : null, sweep: { drums: [0.3, 0.55] } }),
    // The tune's first bar climbs, the tape goes round in shorter and shorter laps.
    wound: (n) => {
      const over = inBars(M).chords`v`, laps = [4, 2, 1, 1 / 2].map((beats) => loop.take(beats).loop(M));
      const ways = [join(laps), join(laps[0], laps[1], bars("c2c2 c2c2 c3c3 c3c3", "c4_ c6_ c8_ c16/_")), join(bars(joke, joke), laps[2], bar(out()))];
      return { name: n > 1 ? "wound up again" : "wound up", bars: 4, heat: 0.6 + 0.05 * n, over, bed: over, tune: fits(join([0, 1, 2, 4].map((step) => theme.take(M).up(step + n - 1))), over), drums: ways[(winding + n) % 3], air: at("rise", 4), sweep: { drums: [0.45, 1] }, gap: rand.pick(1 / 2, 1, 2) };
    },
    toy: () => ({ name: rand.pick("a small one", "somebody left the lid open", "very quietly"), bars: 4, heat: 0.36, toy: short, key: rand.chance(0.4) ? light : key, pace: [0.95, 0.62] }),
    guest: (n) => {
      const i = (n - 1) % invited.length, { name, heat = 0.66, bars = U } = invited[i], theirs = guest(i);
      // (Who comes for the second time is not alone any more.)
      const back = i === 0 && n > 1 ? { heat: Math.max(heat, 0.8), drums: drummed(1, theme).loud(0.85) } : {};
      return still({ name, bars, heat: n === 1 && story === "whoever was here first" ? 0.4 : heat, ...back, ...theirs }, bars * M - 1, 1);
    },
    // Two bars of each, and nobody loses their place in the tune.
    dial: () => {
      const [a, b] = [0, 1].map((i) => ({ heat: 0.66, over: way, ...invited[i], ...guest(i) })), click = { ...band, name: "click", heat: 0.95, over: way, other: null, drums: drummed(2) };
      return [a, click, b, click].map(({ players, play, stays, ...scene }, i) => ({ ...lines(scene, (line) => line.loop(long).slice((i * long) / 4, ((i + 1) * long) / 4)), bars: U / 4 }));
    },
    all: () => {
      const [one] = invited, once = { ...band, name: "all of it", heat: 1, key: up, tune: stack(theme, theme.octave(1).loud(0.55)), drums: drummed(1, theme), air: at("boom fall", U), [one.stays]: one.bars ? theme : guest(0)[one.stays] };
      return inSeven || rand.chance(0.4) ? [once, { ...once, name: "and again", low: deep, tune: stack(theme.octave(1), beneath(theme, way)), drums: drummed(2, theme), stomp, word: cry }] : once;
    },
    worse: () => ({ ...band, heat: 1, other: busy, ...tellings[1], stomp, drums: drummed(2, theme) }),
    leaving: () => {
      const last = story === "whoever was here first" ? 1 : rand.int(0, 3), home = { bars: 4, key: up, tune: inSeven ? theme.skip(14) : short }, [one] = invited;
      const { club, ...left } = guest(0, one.bars ? theme : short);
      return [
        { ...home, name: "swept up", heat: 0.3, bed: way, drums: drawn(loop), sweep: { bed: [0.8, 0.3], drums: [0.6, 0.15] } },
        { name: "last one out", bars: one.bars ?? 4, heat: 0.36, key: up, ...left, pace: [1, 0.6] },
        [still({ ...band, ...home, name: "cut dead", heat: 0.95, other: null, drums: bars(joke, joke, joke, "a_ .. .. ..") }, 3 * M + 1, M - 1), { name: "oh", bars: 2, heat: 0.34, key: up, toy: theme.take(M), pace: [0.8, 0.5] }],
        { ...home, name: "the tape runs out", heat: 0.38, bed: way, drums: join([0, -2, -5, -10].map((n, i) => plain(1).pitch(n).loud(1 - i / 5))), pace: [1, 0.55] },
      ][last];
    },
  };

  return song({
    title: rand.pick("paper", "salt", "broken", "pale", "winter", "sugar", "last", "tin", "glass", "lemon", "electric", "tiny", "burnt", "plastic", "satin", "haunted", "wrong", "summer") + " " + rand.pick("cathedral", "knives", "harbour", "orchard", "teeth", "satellites", "ribbon", "aquarium", "carousel", "umbrella", "hospital", "fireworks", "piano", "parade", "sparrow", "telephone", "valentine", "bicycle", "snowglobe"),
    kind, bpm, meter: M, key,
    players: {
      drums: drums("break", { level: -2.5, room: -26, press: 0.4 }), stomp: drums("gabber", { level: -9, press: 0 }), low: chosen(rand, k.low), tune: chosen(rand, k.tune), other: glitter, bed: chosen(rand, k.bed),
      word: voice(rand.pick("ah", "ee", "oh"), { level: -6 }), air: sweeps({ level: -7 }), toy: musicbox({ level: -3, octave: 5 }), ...cast[0], ...cast[1],
    },
    master: { loud: 0.5, room: 2.6, dark: 0.36, echo: 0.75, again: 0.4 },
  }, function* () {
    const times = {};
    for (const name of told(STORIES[story], rand)) {
      times[name] = (times[name] ?? 0) + 1;
      for (const said of [scenes[name](times[name])].flat()) {
        const scene = { name, bars: U, over: way, ...said };
        // (What is quiet is played softly too, not only turned down.)
        yield scene.heat < 0.42 ? lines(scene, (line) => line.loud(0.6)) : scene;
      }
    }
  });
}
