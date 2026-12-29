// Breakcore. A break is played once by a kit, taped, and cut with a knife that
// has a notation: `ab cd ef gh` is a bar as it was, `c8` a roll, `g<` backwards.
// The knife is a drummer (it says a bar, says it again, and fills where the tune
// holds its breath, often with the tune's own first notes) and a comedian (a thing is
// done twice so that the third time can be otherwise). Somebody from another kind of
// music walks in with the same tune, is thrown out, and in the end is let stay.
import { song, beneath, chords, hits, inBars, join, notes, rest, stack, tape, answers } from "../music/index.js";
import { SAYS, cut, fits, hook, hush, sings, swung, walk, waltzed } from "../music/cut.js";
import { accordion, acid, bell, cello, choir, churchbell, clarinet, clean, contrabass, drums, epiano, guitar, harpsichord, haze, lead, musicbox, ney, oud, piano, pluck, reese, scream, singer, siren, stab, strings, sub808, supersaw, sweeps, tambura, trombone, trumpet, tuba, vibraphone, violin, voice } from "../players/index.js";

/** Two bars each, in the manner of the records everybody cuts, or of nobody's. */
const BREAKS = {
  brother: { kit: "break", bpm: [134, 144], beat: hits({ kick: "X-x-------xx---- X-x-------x-----", snare: "----X--o-o--X--o -o--X--o-o----X-", ride: "x-x-x-x-x-x-x-x-", crash: "---------------- ----------x-----" }) },
  drummer: { kit: "studio", bpm: [112, 126], beat: hits({ kick: "X-x---x---x--x-- X-x---x---x--x--", snare: "----X--o-o-oX--o ----X--o-o-oX-oo", hat: "xxxxxxx-xxxxx-xx", open: "-------x-----x--" }) },
  thinker: { kit: "break", bpm: [124, 138], beat: hits({ kick: "X-----x--xx----- X--x--x---x-----", snare: "----X--x-o--X--- ----X--o-x--X-o-", hat: "x-x-x-x-x-x-x-x-", bell: "x---x---x---x---" }) },
  rider: { kit: "studio", bpm: [116, 128], beat: hits({ kick: "X--x----X-xx---- X--x--x-X--x----", snare: "----X-------X--o ----X--o----X---", tom: "--x---xx--x---x- --x---xx--x-xx--", floor: "---------------- -------------xx-", rim: "x--x--x-x--x--x-" }) },
  steamer: { kit: "break", bpm: [138, 150], beat: hits({ kick: "X--x--x---x----- X-x---x--x------", snare: "----X--o----X--o ----X--o-o--X-oo", hat: "x-xxx-x-x-xxx-x-", open: "---------------- --------------x-" }) },
  stumbler: { kit: "studio", bpm: [120, 134], beat: hits({ kick: "X-----x-x-x----- X-----x---xx----", snare: "----X-o--o--X--- o---X--o-o--X-X-", ride: "x---x---x---x---", foot: "--x---x---x---x-" }) },
  giant: { kit: "heavy", bpm: [118, 130], beat: hits({ kick: "X-x-----X-x---x- X-x-----X--x----", snare: "----X-------X--- ----X--o----X-x-", hat: "x-x-x-x-x-x-x-x-", crash: "x--------------- ----------------" }) },
  marcher: { kit: "march", bpm: [126, 140], beat: hits({ bass: "X-----x-X------- X--x----X-x-----", snare: "x-ooX-ooxoxoX-oo xoooX-oo3-3-X3x-", cymbal: "x---------------  ---------------x" }) },
};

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
/** `play(tune, way)` is what they do with it; `stays` who of them is there at the end. `any`: in bars of any length. */
export const GUESTS = {
  "a waltz, suddenly": { bars: 6, stays: "box", players: () => ({ box: accordion({ level: -2, octave: 4 }), oom: contrabass({ level: -3 }), pah: piano({ level: -7, octave: 3 }) }), play: (t, way) => { const over = way.loop(32).fast(4 / 3); return { over, box: waltzed(t), oom: pizz(over.struck("x-----------").roots()), pah: over.struck("----x---x---").short(0.5) }; } },
  "after hours": { bars: 8, stays: "horn", players: (r) => ({ horn: r.pick(trumpet, clarinet)({ level: -3 }), oom: contrabass({ level: -2 }), pah: r.pick(vibraphone, epiano)({ level: -7, octave: 3 }), club: drums("studio", { level: -8 }) }), play: (t, way, r) => ({ horn: swung(t), oom: pizz(walk(r, way, 32)), pah: swung(way.struck("--x-------x-----")).short(0.8), club: hits({ ride: "x--x-xx--x-x", foot: "---x-----x--", ghost: "-----o-----------------o" }, 1 / 3) }) },
  "a polka": { bars: 8, stays: "oompah", players: () => ({ horn: clarinet({ level: -2 }), oompah: tuba({ level: -4 }), pah: accordion({ level: -7, octave: 3 }), club: drums("studio", { level: -9 }) }), play: (t, way) => ({ horn: t, oompah: notes`^1:1/2 -:1/2 ^5,:1/2 -:1/2 ^1:1/2 -:1/2 ^5,:1/2 -:1/2`, pah: way.struck("--x---x---x---x-").short(0.6), club: hits({ kick: "x---x---x---x---", snare: "--x---x---x---xo", bell: "x---x---x---x---" }) }) },
  "the band goes by": { bars: 8, stays: "horn", players: () => ({ horn: trumpet({ level: -3 }), oompah: tuba({ level: -5 }), pah: trombone({ level: -8, octave: 3 }), club: drums("march", { level: -8 }) }), play: (t, way) => ({ horn: t, oompah: notes`^1:1 ^5,:1 ^1:1 ^5,:1`, pah: way.roots().up(4), club: hits({ snare: "x-oox-oox-ooxoxo x-oox-oo3-3-x---", bass: "X-------X-------", cymbal: "x---------------" }) }) },
  "a rave next door": { bars: 8, any: true, heat: 0.9, stays: "stabs", players: (r) => ({ stabs: stab(r.pick("rave", "hoover", "brass"), { level: -5, octave: 3 }), keys: piano({ level: -4, octave: 4 }), club: drums("gabber", { level: -7, press: 0 }) }), play: (t, way) => ({ keys: stack(t, t.octave(1).loud(0.6)), stabs: way.struck("x--x--x---x--x--").roots().short(0.6), club: hits({ kick: "X---X---X---X---", open: "--x---x---x---x-", clap: "----x-------x---" }) }) },
  "a harpsichord": { bars: 8, any: true, stays: "keys", players: () => ({ keys: harpsichord({ level: -4, octave: 4 }), fiddle: violin({ level: -4 }), oom: cello({ level: -5, octave: 2 }) }), play: (t, way) => ({ keys: way.arp(1 / 4, [0, 2, 1, 2, 3, 2, 1, 2]), fiddle: t, oom: way.struck("x-x-x-x-").roots().with({ tone: "spic" }) }) },
  "metal": { bars: 8, any: true, heat: 0.92, stays: "axe", players: () => ({ axe: guitar("black", { level: 1, octave: 3 }), wall: guitar("wall", { level: 0 }), throat: scream("growl", { level: -4 }), club: drums("blast", { level: -2 }) }), play: (t, way) => ({ axe: t.with({ tone: "tremolo" }), wall: way.roots().with({ tone: "tremolo" }), throat: way.struck("X-------").roots().filter((e, i) => i % 4 === 0), club: hits({ kick: "x-x-x-x-", snare: "-x-x-x-x", ride: "x---x---" }) }) },
  "evensong": { bars: 8, any: true, stays: "quire", players: () => ({ quire: choir({ level: -5, words: ["a", "o", "e", "a"] }), boy: singer("treble", { level: -3, octave: 4 }), knell: churchbell({ level: -8 }) }), play: (t, way) => ({ quire: way, boy: t, knell: way.roots().filter((e, i) => i % 2 === 0) }) },
  "a square": { bars: 8, any: true, stays: "blips", players: () => ({ blips: lead({ level: -9, shape: "square", voices: 1, octave: 4 }), beep: lead({ level: -4, shape: "square", voices: 1, octave: 4, echo: -40 }), club: drums("machine", { level: -9 }) }), play: (t, way) => ({ blips: way.arp(1 / 4, [0, 1, 2]), beep: t.short(0.8), club: hits({ kick: "x---x---", hat: "--x---x-", snap: "----x---" }) }) },
  "a caravan": { bars: 8, any: true, stays: "reed", players: () => ({ reed: ney({ level: -2 }), gut: oud({ level: -4, octave: 3 }), skins: drums("hand", { level: -6 }), wires: tambura({ level: -9, octave: 2 }) }), play: (t, way) => ({ reed: t.map((e) => ({ ...e, slide: e.dur <= 1 })), gut: way.arp(1 / 2, [0, 2, 1, 2]), skins: hits({ darbuka: "X-x---x-X---x-oo", frame: "X-------x-------" }), wires: way.struck("x---").roots() }) },
  "dub": { bars: 8, stays: "horn", players: () => ({ horn: trombone({ level: -3, octave: 3, echo: -8 }), chop: stab("organ", { level: -6, octave: 3, echo: -7 }), wail: siren("dub", { level: -15 }), club: drums("studio", { level: -6, room: -12 }) }), play: (t, way) => ({ horn: t.fast(1 / 2).take(32), low: notes`^1:2 -:1 ^1:1 | ^5,:1 ^7,:1 ^1:2`, chop: way.struck("----x-------x-x-").short(0.5), wail: join(rest(24), notes`5:4 -:4`), club: hits({ kick: "--------X-------", rim: "--------x-----x- ---x----x-------", hat: "x-xoo-x-x-x-o-x-" }) }) },
};

const { chords: seven } = inBars(7);
const KINDS = {
  // Broken-hearted: big chords, a bell, and the break in pieces.
  melodic: {
    bpm: [168, 184], keys: ["minor", "dorian", "major"], says: ["sung", "sung", "broad"], wild: 0, breaks: ["brother", "thinker", "drummer", "steamer"], guests: ["a waltz, suddenly", "after hours", "evensong", "a polka", "a harpsichord"],
    ways: [chords`VI7 | VII | v7 | i9`, chords`i9 | VI7 | III | VII`, chords`iv7 | v7 | i9 | VI7`, chords`IV7 | V | iii7 | vi7`, chords`i | v7 | VI7 | iv7`, chords`VI9 | i7 | VII | v7`],
    tune: (r) => r.pick(() => bell("glass", { level: 0 }), () => pluck({ level: -2, octave: 4, bright: 0.85 }), () => supersaw({ level: -4, open: 6500 }), () => piano({ level: -1 }), () => epiano({ level: -1 }))(), low: () => reese({ level: -5, open: 850 }),
  },
  // Sugar at 200: a square wave, major, and no mercy.
  sugar: {
    bpm: [192, 208], keys: ["major", "lydian", "major"], says: ["quick", "quick", "sung"], wild: 1, breaks: ["steamer", "brother", "drummer", "marcher"], guests: ["a polka", "a square", "a rave next door", "the band goes by", "a waltz, suddenly"],
    ways: [chords`IV | V | iii | vi`, chords`I | V | vi | IV`, chords`vi | IV | V | I`, chords`I | iii | IV | V`, chords`IV7 | iii7 | ii7 | V`],
    tune: (r) => r.pick(() => lead({ level: -4, shape: "square", voices: 3, detune: 0.004, open: 5200 }), () => vibraphone({ level: -1, motor: 0 }), () => supersaw({ level: -4, open: 8000 }))(), low: () => reese({ level: -6, open: 1400, detune: 0.004 }),
  },
  // Cold rooms and kicks through too much of everything.
  dark: {
    bpm: [172, 190], keys: ["phrygian", "minor", "harmonic", "hijaz"], says: ["broad", "sung"], wild: 1, breaks: ["giant", "stumbler", "brother", "rider"], guests: ["metal", "a harpsichord", "evensong", "a caravan", "a rave next door"],
    ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`, chords`i | i | II | v`, chords`i | iv | VI | v`, chords`VI | i | II | i`],
    tune: (r) => r.pick(() => voice("oo", { choir: true, level: -3 }), () => bell("dark", { level: 0 }), () => clean({ level: -2 }), () => violin({ level: -2 }))(), low: (r) => r.pick(() => reese({ level: -3.5, open: 1100, drive: 4 }), () => acid({ level: -3, res: 0.9, drive: 3.4 }))(),
  },
  // Off beats and sound-system bass, at twice the speed anyone asked for.
  ragga: {
    bpm: [170, 184], keys: ["minor", "dorian", "phrygian"], says: ["holes"], wild: 0, breaks: ["thinker", "brother", "drummer", "rider"], guests: ["dub", "after hours", "the band goes by", "a rave next door", "a caravan"], skank: true,
    ways: [chords`i | VII | i | VII`, chords`i | iv | i | v`, chords`i | VII | VI | VII`, chords`i | i | iv | VII`],
    tune: (r) => r.pick(() => voice(r.pick("eh", "ah", "oh"), { level: -3, echo: -11 }), () => trombone({ level: -3, octave: 3, echo: -12 }), () => accordion({ level: -4, echo: -11 }))(), low: () => sub808({ level: -5.5, drive: 1.6, ring: 3, grit: 0.8 }),
  },
  // Four strings and seven beats to a bar: a quartet that owns a sampler.
  chamber: {
    bpm: [170, 188], meter: 7, keys: ["minor", "harmonic", "dorian"], says: ["seven"], wild: 1, breaks: ["brother", "stumbler", "steamer", "marcher"], guests: ["metal", "evensong", "a square", "a caravan"],
    ways: [seven`i | VI | iv | v`, seven`i | v | VI | iv`, seven`VI7 | iv7 | i | v`, seven`i | III | iv | II`],
    tune: (r) => r.pick(() => violin({ level: -1 }), () => viol({ level: -1 }), () => piano({ level: -1 }))(), low: () => reese({ level: -6, open: 900 }),
  },
};
const viol = (strip) => strings("violin", { ...strip, players: 4 });
const LOWS = [notes`^1:3/2 ^1:1 ^1':1/2 ^5:1 | ^1:1 -:1/2 ^1:3/2~ ^3:1/2 ^1:1/2`, notes`^1:3 ^1':1/2 ^7,:1/2 | ^1:3/2 ^5:1/2~ ^4:1/2 ^3:1/2 ^1:1`, notes`^1:1/2 -:1/2 ^1:1/2 ^1:1/2 -:1/2 ^1':1/2 ^1:1 | ^1:2 ^5:1 ^3:1`, notes`^1:7/2 ^1':1/2 | ^1:5/2~ ^5,:1/2 ^7,:1`, notes`^1:3/4 ^1:3/4 ^1':1/2 ^1:3/4 ^1:3/4 ^7,:1/2 | ^1:2~ ^5,:2`];
const DEEP = notes`^1:3/2! -:1/2 ^1:1/2 ^3:1/2 -:1/2 ^5,:1/2 | -:1/2 ^1:1! ^1:1/2~ ^5,:1 ^7,:1`;
const SEVENS = [inBars(7).notes`^1:3/2 ^1:3/2 ^1':1 ^1:3/2 ^5,:3/2 | ^1:3 ^1':1 ^7,:1 ^5,:2`, inBars(7).notes`^1:1 ^1:1/2 ^1':1/2 -:1 ^1:1 ^5,:1 ^1:1 ^3:1`];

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
const TONICS = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];

export default function breakcore(rand) {
  const kind = rand.pick("melodic", "melodic", "sugar", "dark", "ragga", "chamber"), k = KINDS[kind], M = k.meter ?? 4, U = M === 4 ? 8 : 4, long = U * M;
  const story = rand.pick(Object.keys(STORIES)), bpm = rand.int(...k.bpm), tonic = rand.pick("c", "c#", "d", "e", "f", "g", "a"), mode = rand.pick(k.keys), key = `${tonic} ${mode}`;
  const [mine, yours] = rand.shuffle(k.breaks);
  const taped = (name, worn) => tape(BREAKS[name].beat, BREAKS[name].kit, { bpm: rand.int(...BREAKS[name].bpm), worn, room: rand.between(0.15, 0.4) });
  const loop = taped(mine, rand.between(0.3, 0.8)), other = taped(yours, 0.9);
  const [way, away] = rand.shuffle(k.ways), says = SAYS[rand.pick(k.says)];
  // (In a high key it lies lower: a trumpet and a boy have to reach its top.)
  const high = TONICS.indexOf(tonic) > 4, theme = hook(rand.fork("tune"), way, { says, meter: M, bars: U, middle: high ? 2 : 4, high: high ? 9 : 11 });
  const second = hook(rand.fork("other tune"), away, { says: SAYS[M === 7 ? "seven" : rand.pick("broad", "sung")], meter: M, bars: U, middle: high ? 3 : 5, high: high ? 9 : 12 });
  const head = theme.take(M), [low, deep] = M === 7 ? SEVENS : k.skank ? [DEEP, LOWS[2]] : rand.shuffle(LOWS);
  // (No glitter over the top of a music box.)
  const tucked = (line) => line.map((e) => ({ ...e, degree: e.degree > 8 ? e.degree - 7 * Math.ceil((e.degree - 8) / 7) : e.degree }));
  const shimmer = tucked(way.arp(M === 7 ? 1 / 2 : rand.pick(1 / 4, 1 / 4, 1 / 2), rand.pick([0, 1, 2, 3, 4, 3, 2, 1], [0, 2, 1, 3, 2, 4, 3, 5], [4, 3, 2, 1, 0, 2], [0, 2, 4, 2]))), skank = way.struck("--x---x---x---x-").short(0.7);
  const others = k.skank ? skank : shimmer, fast = M === 7 ? shimmer : tucked(answers(rand, theme, way, { step: 1 / 4, up: 7 }));
  // (On the dial all have to have the same bars.)
  const invited = rand.shuffle(k.guests.filter((name) => story !== "hands off the dial" || M === 7 || GUESTS[name].bars === 8)).slice(0, story === "hands off the dial" || story === "two rooms" ? 2 : 1).map((name) => ({ name, ...GUESTS[name] }));
  // (The second brings nobody who only fills in: there is no room for them.)
  const cast = invited.map((g, i) => Object.fromEntries(Object.entries(g.players(rand)).filter(([who]) => !i || !["pah", "throat", "wires", "wail"].includes(who)).map(([who, p]) => [i ? `${who}2` : who, p])));

  // ---- The hand with the knife ----
  // (In seven a bar is four beats and then three.)
  const bar = (text, on = loop, off = other) => { const w = text.split(" "); return cut(on, M === 7 ? [...w, w[0], w[1], w[3]].join(" ") : text, off); };
  const all = rand.shuffle(GROOVES), pairs = [all.slice(0, 2), all.slice(2, 4)], [g, h] = pairs[0], joke = rand.pick(FIGURES);
  const answer = (on, tune) => join(bar(g, on).take(M - 2), sings(on, tune.take(4).fast(2), key, bpm));
  // How the tune is told once it is known: it stumbles as the break does, is shared out, comes late, is hurried or sung in thirds.
  const told = rand.shuffle([
    { tune: join(theme.bars(M).map((b, i) => (i % 2 ? join(b.take(1), b.take(1), b.skip(2)) : b))) },
    { tune: join(theme.bars(M).map((b, i) => (i % 2 ? rest(M) : b))), other: join(theme.bars(M).map((b, i) => (i % 2 ? b : rest(M)))) },
    { tune: join(rest(long / 2), theme.octave(1).skip(long / 2)) },
    { tune: join([0, 1, 2, 3].map((i) => theme.slice(i * M, (i + 1) * M).fast(2).loop(M)), theme.skip(4 * M)) },
    { tune: stack(theme, beneath(theme, way).loud(0.75)) },
  ]);
  let rushes = 0, turns = 0;
  const winding = rand.int(0, 2);
  const [ways, outs] = [rand.shuffle(TURNS), rand.shuffle(RUSHES)];
  const drummed = (wild, tune = null, on = loop, off = other) => {
    const [g, h] = on === loop ? pairs[0] : pairs[1];
    const all = rand.pick(DRUMMED[wild]).split(" "), plan = U === 8 ? all : [0, 3, 6, 7].map((i) => all[i]);
    return join(plan.map((what, i) => what === "g" ? bar(i % 2 ? h : g, on, off) : what === "h" ? bar(h, on, off) : what === "x" ? bar(joke, on, off) : what === "m" ? bar(madness(rand), on, off)
      : what === "!" ? bar(outs[rushes++ % outs.length], on, off) : tune && turns++ % 2 === 0 ? answer(on, tune) : bar(ways[turns % ways.length], on, off)));
  };
  const plain = (bars, on = loop) => join(Array.from({ length: bars }, (_, i) => bar(i % 2 ? "ij kl mn op" : "ab cd ef gh", on)));
  const drawn = (on) => on.slow(2, 0.06).map((e) => ({ ...e, dur: e.dur.times(2) })).lasting(16);
  const stomp = hits({ kick: "X---" }), back = hits({ crash: "x" }, 4).reverse(), cry = (line) => line.filter((e) => e.dur >= 1).short(0.5);
  const at = (sound, bars) => hits(Object.fromEntries(sound.split(" ").map((s) => [s, "x"])), bars * M);
  const lift = rand.pick(0, 0, 0, 2, 3), up = `${TONICS[(TONICS.indexOf(tonic) + lift) % 12]} ${mode}`, bright = /major|lydian/.test(mode);
  // (The same tune with the sun on it, or without.)
  const light = `${tonic} ${bright ? "minor" : "major"}`;

  return song({
    title: rand.pick("paper", "salt", "broken", "pale", "winter", "sugar", "last", "tin", "glass", "lemon", "electric", "tiny", "burnt", "plastic", "satin", "haunted", "wrong", "summer") + " " + rand.pick("cathedral", "knives", "harbour", "orchard", "teeth", "satellites", "ribbon", "aquarium", "carousel", "umbrella", "hospital", "fireworks", "piano", "parade", "sparrow", "telephone", "valentine", "bicycle", "snowglobe"),
    kind, bpm, meter: M, key,
    players: {
      drums: drums("break", { level: -2.5, room: -26, press: 0.4 }), stomp: drums("gabber", { level: -9, press: 0 }), low: k.low(rand), tune: k.tune(rand),
      other: k.skank ? stab(rand.pick("organ", "rave"), { level: -7, echo: -13, octave: 3 }) : M === 7 ? strings("viola", { level: -5, players: 6 }) : rand.pick(() => musicbox({ level: -2 }), () => pluck({ level: -4, bright: 0.95, octave: 4 }), () => lead({ level: -8, shape: "square", voices: 3, open: 4200 }), () => harpsichord({ level: -6 }))(),
      bed: M === 7 ? strings("cello", { level: -8, octave: 3 }) : haze(rand.pick("warm", "strings", "air"), { level: -9 }), word: voice(rand.pick("ah", "ee", "oh"), { level: -6 }), air: sweeps({ level: -7 }), toy: musicbox({ level: -3, octave: 5 }), ...cast[0], ...cast[1],
    },
    master: { loud: 0.5, room: 2.6, dark: 0.36, echo: 0.75, again: 0.4 },
  }, function* () {
    const seen = {}, full = { over: way, low, bed: way, tune: theme }, arp = M === 7 ? pizz(others) : others;
    /** The first who walks in comes back; the second is there for the dial and for songs that have the time. */
    const guest = (i, tune = theme) => {
      const one = invited[i], { over = way, ...lines } = one.play(tune, way, rand);
      return { over, ...Object.fromEntries(Object.entries(lines).map(([who, line]) => [i && who !== "low" ? `${who}2` : who, line]).filter(([who]) => who === "low" || who in cast[i])) };
    };
    const stays = () => { const one = guest(0), who = invited[0].stays; return invited[0].bars === U || M === 7 ? { [who]: one[who] } : { [who]: theme }; };
    const scenes = {
      *window() {
        const lone = rand.pick([{ bed: way }, { other: arp.loop(long).loud(0.7) }, { bed: way, drums: plain(U).loud(0.5) }]);
        yield { bars: U, heat: 0.32, over: way, tune: theme, sweep: { bed: [0.5, 0.8], drums: [0.35, 0.5] }, ...lone, ...(lone.drums ? {} : { drums: join(rest(long - 4), back) }) };
      },
      *caught() { yield hush({ name: "caught", bars: 4, heat: 0.95, over: way, low, drums: join(bar(g), bar(joke), bar(h), bar(rand.pick(STOPS))), other: arp, air: at("fall", 4) }, 4 * M - 2, 2, { meter: M }); },
      *door() { yield { name: "next door", bars: U, heat: 0.52, over: way, bed: way, tune: theme, other: arp, drums: join(plain(U - 1), bar(outs[rushes++ % outs.length])), sweep: { drums: [0.25, 0.9] }, air: join(rest(long / 2), at("rise", U / 2)), gap: rand.pick(1 / 2, 1) }; },
      *straight() { yield { name: "as it was taped", bars: U, heat: 0.7, ...full, bed: null, other: rand.chance(0.5) ? arp : null, drums: join(plain(U / 2 - 1), bar(ways[0]), plain(U / 2 - 1), bar(ways[1])) }; },
      *break() {
        const drop = { name: "break", bars: U, heat: 0.94, ...full, other: arp, drums: drummed(k.wild, theme), air: at("boom", U) };
        // (All stop, and only the tune goes on over the edge of the bar.)
        yield rand.chance(0.6) ? hush(drop, (U / 2 - 1) * M + rand.pick(1, 2), rand.pick(1, 2), { left: ["tune"], meter: M }) : drop;
      },
      *torn() { yield { name: "torn", bars: U, heat: 1, ...full, other: k.skank ? skank : M === 7 ? arp : fast, low: deep, drums: drummed(Math.min(2, k.wild + 1), theme), ...told[0], word: M === 4 ? join(rest(28), notes`5:1/2 5:1/2 1':1/2 7:1/2 5:2>-12`) : null }; },
      *other() { yield { name: "the other side", bars: U, heat: 0.9, over: away, tune: second, bed: away, low: deep, other: k.skank ? away.struck("--x---x-") : tucked(away.arp(1 / 2, [0, 2, 1, 3])), drums: drummed(0, second, other, loop) }; },
      *stomp() { yield { name: "stomp", bars: U, heat: 1, over: way, stomp, drums: drummed(1, theme).loud(0.75), low: way.roots(), word: cry(theme), other: arp, tune: join(rest(long / 2), theme.skip(long / 2)), air: at("fall", U) }; },
      *halved() { yield { name: "half of it", bars: U, heat: 0.86, over: way, drums: drawn(other), low: way.roots(), tune: theme.fast(1 / 2).take(long), bed: way, air: at("fall", U) }; },
      *clearing() {
        const how = rand.pick([{ tune: theme, bed: way, key: light }, { toy: theme, bed: way }, { word: cry(theme), other: arp.fast(1 / 2).take(long), bed: way }, { tune: second, over: away, bed: away }]);
        yield { name: "clearing", bars: U, heat: 0.34, over: way, ...how, drums: rand.chance(0.5) ? join(rest(long / 2), drawn(loop).take(long / 2 - 2), rest(2)).loud(0.6) : null, sweep: { drums: [0.3, 0.55] } };
      },
      // The tune's first bar climbs, the tape goes round in shorter and shorter laps.
      *wound() {
        const times = seen.wound, laps = [4, 2, 1, 1 / 2].map((n) => loop.take(n).loop(M));
        const drums = [join(laps), join(laps[0], laps[1], bar("c2c2 c2c2 c3c3 c3c3"), bar("c4_ c6_ c8_ c16/_")), join(bar(joke), bar(joke), laps[2], bar(outs[rushes++ % outs.length]))][(winding + times) % 3];
        yield { name: times > 1 ? "wound up again" : "wound up", bars: 4, heat: 0.6 + 0.05 * times, over: M === 7 ? seven`v` : chords`v`, bed: M === 7 ? seven`v` : chords`v`, tune: fits(join([0, 1, 2, 4].map((n) => head.up(n + times - 1))), chords`v`), drums, air: at("rise", 4), sweep: { drums: [0.45, 1] }, gap: rand.pick(1 / 2, 1, 2) };
      },
      // Somebody left the lid open.
      *toy() { yield { name: rand.pick("a small one", "somebody left the lid open", "very quietly"), bars: 4, heat: 0.36, over: way, toy: M === 7 ? theme : join(theme.take(8), theme.skip(24)), key: rand.chance(0.4) ? light : key, pace: [0.95, 0.62] }; },
      *guest() {
        const i = (seen.guest - 1) % invited.length, one = invited[i], first = seen.guest === 1 && story === "whoever was here first";
        const lines = guest(i), bars = M === 7 ? 4 : one.bars;
        // (Who comes for the second time is not alone any more.)
        const with_ = i === 0 && seen.guest > 1 ? { drums: drummed(1, theme).take(bars * M).loud(0.85) } : {};
        yield hush({ name: one.name, bars, heat: first ? 0.4 : one.heat ?? (with_.drums ? 0.8 : 0.66), ...lines, ...with_ }, bars * M - 1, 1, { meter: M });
      },
      // Two bars of each, and nobody loses their place in the tune.
      *dial() {
        const lines = [guest(0), guest(1)], hit = drummed(2);
        for (let i = 0; i < 4; i++) {
          const now = i % 2 ? { ...full, drums: hit } : lines[i / 2], two = (U / 4) * M;
          yield { name: i % 2 ? "click" : invited[i / 2].name, bars: U / 4, heat: i % 2 ? 0.95 : invited[i / 2].heat ?? 0.66, ...Object.fromEntries(Object.entries(now).filter(([, l]) => l).map(([who, line]) => [who, line.loop(long).slice(i * two, (i + 1) * two)])) };
        }
      },
      *all() {
        const once = { name: "all of it", bars: U, heat: 1, ...full, key: up, tune: stack(theme, theme.octave(1).loud(0.55)), other: arp, drums: drummed(1, theme), air: at("boom fall", U), ...stays() };
        yield once;
        if (M === 7 || rand.chance(0.4)) yield { ...once, name: "and again", low: deep, tune: stack(theme.octave(1), beneath(theme, way)), drums: drummed(2, theme), stomp: join(rest(long / 2), stomp.loop(long / 2)), word: cry(theme) };
      },
      *worse() { yield { name: "worse", bars: U, heat: 1, over: way, low, other: k.skank ? skank : M === 7 ? arp : fast, ...told[1], stomp: join(rest(long / 2), stomp.loop(long / 2)), bed: way, drums: drummed(2, theme) }; },
      *leaving() {
        const last = story === "whoever was here first" ? 1 : rand.int(0, 3), home = (M === 7 ? theme.skip(14) : join(theme.take(8), theme.skip(24))), key = lift ? up : undefined;
        if (last === 0) yield { name: "swept up", bars: 4, heat: 0.3, key, over: way, bed: way, tune: home, drums: drawn(loop), sweep: { bed: [0.8, 0.3], drums: [0.6, 0.15] } };
        else if (last === 1) yield { name: "last one out", bars: invited[0].bars === U || M === 7 ? 4 : 6, heat: 0.36, key, ...guest(0, M === 7 ? theme : invited[0].bars === U ? join(home, home) : theme), club: null, pace: [1, 0.6] };
        else if (last === 2) { yield hush({ name: "cut dead", bars: 4, heat: 0.95, key, ...full, low, tune: home, drums: join(bar(joke), bar(joke), bar(joke), bar("a_ .. .. ..")) }, 3 * M + 1, M - 1, { meter: M }); yield { name: "oh", bars: 2, heat: 0.34, key, over: way, toy: head, pace: [0.8, 0.5] }; }
        else yield { name: "the tape runs out", bars: 4, heat: 0.38, key, over: way, tune: home, bed: way, drums: join([0, -2, -5, -10].map((n, i) => plain(1).pitch(n).loud(1 - i / 5))), pace: [1, 0.55] };
      },
    };
    for (const said of STORIES[story].split(" ")) {
      if (said.endsWith("?") && rand.chance(0.5)) continue;
      const name = said.replace("?", "");
      seen[name] = (seen[name] ?? 0) + 1;
      // (What is quiet is played softly too, not only turned down.)
      for (const s of scenes[name]()) yield Object.fromEntries(Object.entries({ name, ...s }).filter(([, x]) => x !== null && x !== undefined).map(([who, x]) => [who, s.heat < 0.42 && x.events && who !== "over" ? x.loud(0.6) : x]));
    }
  });
}
