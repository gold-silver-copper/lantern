// Breakcore. One break, written for this song alone, played, taped and cut; and one
// tune. Each has a life: every scene is the one before with one thing done to it, and
// is called by what was done. Nobody ever lets them finish: where the tune would come
// home the knife is quicker, and the break is never heard from end to end. Half way the
// rules change, and what the knife has made is put on a new tape, to be cut again.
//
// Once, late, both are heard whole, and each kind gets there by another way. In a
// melodic song threes become the beat, and the break goes as slowly as it was played;
// in sugar two breaks that took the word from each other play together; in the dark
// laps of seven, five and three fall into step; ragga begins it too soon, and winds it
// back; and chamber music in seven is given its eighth beat. It is no louder there, but
// what a knife cuts is dry and near, and what is whole stands in its room. And one thing is
// kept for it: in sugar both sides, in the dark the stomp, in ragga how low the bass goes, in
// chamber music all who have a bow. Then all is worse than ever.
// Somebody from another kind of music walks in, is thrown out, and there is let stay.
import { answers, beneath, best, chords, hits, inBars, join, notes, readKey, rest, song, stack, under } from "../music/index.js";
import { TASTES, travelled } from "../music/harmony.js";
import { chordAt } from "../music/phrase.js";
import { pitch } from "../music/song.js";
import { DRUMMER, KITS, MADMAN, POSSESSED, RUNNER, SINGER, WALKER, breakbeat, byTurns, cutWell, danced, deck, differ, footed, footing, handsOf, handsOn, hummed, inRoom, knifeMoves, laps, lived, lowMoves, onTwo, reached, recorded, rush, stands, strokes, timed, torn, tuneMoves, whole } from "../music/breakcore.js";
import { SAYS, cut, drawn, fits, hook, hush, lines, sings, swung, tucked, walk, waltzed } from "../music/cut.js";
import { rulebook, unlike } from "../music/grow.js";
import { growing, ownRules, ownSeed } from "../music/rules.js";
import { accordion, acid, bell, cello, choir, churchbell, clarinet, clean, contrabass, drums, epiano, guitar, harpsichord, haze, lead, musicbox, ney, oud, piano, pluck, reese, scream, singer, siren, stab, strings, sub808, supersaw, sweeps, tambura, trombone, trumpet, tuba, vibraphone, violin, voice } from "../players/index.js";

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

/**
 * What a kind has unless it says otherwise. `forms` is how its songs go, a scene after another, `a|b` one of them: `grow`,
 * `bare`, `trade`, `laps` and `worse` are one step of the knife's life, `rush` is two in the time of one; from `clearing` on the
 * rules are others. `taste` is what chords it knows, where its tune is given some. Where there is a choice of players it is a list. `top` is
 * the highest `other` plays: a music box's glitter is the brightest there is.
 */
const MOST = {
  meter: 4, top: 102,
  other: [musicbox({ level: -2 }), pluck({ level: -4, bright: 0.95, octave: 4 }), lead({ level: -8, shape: "square", voices: 3, open: 4200 }), harpsichord({ level: -6, octave: 3 })],
  bed: ["warm", "strings", "air"].map((kind) => haze(kind, { level: -9 })),
};
const { chords: seven } = inBars(7);
const KINDS = {
  // Broken-hearted: a bell, the break in pieces, and big chords when it is too late.
  melodic: {
    forms: [
      "window grow guest grow bare|trade clearing rush grow wound great worse runs|swept|dead",
      "toy grow bare guest clearing grow rush bare wound great toy worse out|runs",
      "window guest grow rush clearing bare|trade grow wound great worse out|swept",
    ], taste: { borrowed: 0.2, leads: 0.6, others: 0.6, thirds: 1, moves: { 8: -0.3, 9: -0.3, 5: -0.3, 2: -0.2 } },
    bpm: [168, 184], keys: ["minor", "dorian", "major"], says: ["sung", "sung", "broad"], means: "aches", kits: ["break", "studio"], guests: ["a waltz, suddenly", "after hours", "evensong", "a polka", "a harpsichord"],
    ways: [chords`VI7 | VII | v7 | i9`, chords`i9 | VI7 | III | VII`, chords`iv7 | v7 | i9 | VI7`, chords`IV7 | V | iii7 | vi7`, chords`i | v7 | VI7 | iv7`, chords`VI9 | i7 | VII | v7`],
    tune: [bell("glass", { level: 0 }), pluck({ level: -2, octave: 4, bright: 0.85 }), supersaw({ level: -4, open: 6500 }), piano({ level: -1 }), epiano({ level: -1 })], low: reese({ level: -6, open: 850 }),
  },
  // Sugar at 200: a square wave, major, and no mercy. A dominant for every chord.
  sugar: {
    forms: [
      "window trade guest trade grow clearing trade rush trade wound nothing great worse dead|runs|swept",
      "toy trade grow guest trade clearing trade bare trade wound nothing great worse out|dead",
      "window grow trade guest trade clearing rush trade trade wound nothing great toy worse out|swept",
    ], taste: { leads: 0.2, others: 0.3, borrowed: 0.4, shrunk: 1, moves: { 5: -0.5, 9: -0.2, 2: -0.2, 10: -0.1 } },
    bpm: [192, 208], keys: ["major", "lydian", "major"], says: ["quick", "quick", "sung"], means: "shines", kits: ["break", "studio", "march"], guests: ["a polka", "a square", "a rave next door", "the band goes by", "a waltz, suddenly"],
    ways: [chords`IV | V | iii | vi`, chords`I | V | vi | IV`, chords`vi | IV | V | I`, chords`I | iii | IV | V`, chords`IV7 | iii7 | ii7 | V`],
    tune: [lead({ level: -4, shape: "square", voices: 3, detune: 0.004, open: 5200 }), vibraphone({ level: -1, motor: 0 }), supersaw({ level: -4, open: 8000 })], low: reese({ level: -7, open: 1400, detune: 0.004 }),
  },
  // Cold rooms and kicks through too much of everything.
  dark: {
    forms: [
      "window grow laps guest clearing laps rush laps wound nothing great worse swept|dead",
      "toy laps grow guest clearing grow laps bare laps nothing great worse runs|out",
      "window guest laps grow clearing rush laps grow laps nothing great toy worse swept|runs",
    ], taste: TASTES.crypt,
    bpm: [172, 190], keys: ["phrygian", "minor", "harmonic", "hijaz"], says: ["broad", "sung"], means: "aches", kits: ["heavy", "break", "studio"], guests: ["metal", "a harpsichord", "evensong", "a caravan", "a rave next door"],
    ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`, chords`i | i | II | v`, chords`i | iv | VI | v`, chords`VI | i | II | i`],
    tune: [voice("oo", { choir: true, level: -3 }), bell("dark", { level: 0 }), clean({ level: -2 }), violin({ level: -2 })], low: [reese({ level: -4.5, open: 1100, drive: 4 }), acid({ level: -4, res: 0.9, drive: 3.4 })],
  },
  // Off beats and sound-system bass, at twice the speed anyone asked for. Its chords stay where they are.
  ragga: {
    forms: [
      "window grow guest grow clearing rush bare pulled great halved worse out|dead",
      "toy grow rush guest clearing bare grow pulled great worse halved swept|runs",
      "window grow bare guest clearing rush grow pulled great halved worse runs|swept",
    ],
    bpm: [170, 184], keys: ["minor", "dorian", "phrygian"], says: ["holes"], means: "speaks", kits: ["break", "studio"], guests: ["dub", "after hours", "the band goes by", "a rave next door", "a caravan"], skank: true,
    ways: [chords`i | VII | i | VII`, chords`i | iv | i | v`, chords`i | VII | VI | VII`, chords`i | i | iv | VII`],
    tune: [["eh", "ah", "oh"].map((word) => voice(word, { level: -3, echo: -11 })), trombone({ level: -3, octave: 3, echo: -12 }), accordion({ level: -4, echo: -11 })], low: sub808({ level: -6.5, drive: 1.6, ring: 3, grit: 0.8 }), other: ["organ", "rave"].map((kind) => stab(kind, { level: -7, echo: -13, octave: 3 })),
  },
  // Four strings and seven beats to a bar: a quartet that owns a sampler.
  chamber: {
    forms: [
      "window grow guest grow bare clearing rush grow wound nothing great worse out|swept",
      "toy grow bare guest clearing grow rush bare wound nothing great toy worse dead|runs",
      "window guest grow rush clearing bare grow wound nothing great worse out|dead",
    ], taste: TASTES.court,
    bpm: [170, 188], meter: 7, top: 84, keys: ["minor", "harmonic", "dorian"], says: ["seven"], means: "sings", kits: ["break", "march", "studio"], guests: ["metal", "evensong", "a square", "a caravan"],
    ways: [seven`i | VI | iv | v`, seven`i | v | VI | iv`, seven`VI7 | iv7 | i | v`, seven`i | III | iv | II`],
    tune: [violin({ level: -1 }), strings("violin", { level: -1, players: 4 }), piano({ level: -1 })], low: reese({ level: -7, open: 900 }), other: strings("viola", { level: -5, players: 6 }), bed: strings("cello", { level: -8, octave: 3 }),
  },
};
/** Steps of the knife's life in some scenes. */
const steps = (scenes) => scenes.reduce((n, x) => n + ({ grow: 1, bare: 1, trade: 1, laps: 1, worse: 1, rush: 2 }[x] ?? 0), 0);
/** So many steps more than are told a knife takes before the turning point and after it: where it does the same twice, one hears only what comes of it. */
const SPARE = 2;
/** At what pace a melodic song goes where it is whole: three eighths are a beat, and a break is about as fast as it was played. */
const SLOW = 2 / 3;
/** One of a choice, and of what is itself a choice; what is none is taken as it is. */
const chosen = (rand, from) => (Array.isArray(from) ? chosen(rand, rand.pick(from)) : from);

/** What is decided before a note is written: the kind, the key, who plays and how it will go. */
export function decided(rand) {
  const kind = rand.pick("melodic", "melodic", "sugar", "dark", "ragga", "chamber"), k = { ...MOST, ...KINDS[kind] };
  const tonic = rand.pick("c", "c#", "d", "e", "f", "g", "a"), key = `${tonic} ${rand.pick(k.keys)}`, name = rand.pick(k.guests);
  const made = { kind, k, bpm: rand.int(...k.bpm), tonic, key, guest: { name, ...GUESTS[name] }, glitter: chosen(rand, k.other) }, arc = rand.fork("arc");
  // (Who plays and what it is called was once drawn after this many: with another count every song there is would have others.)
  for (let n = rand.chance(0.5) ? 6 : 5; n; n--) rand();
  return { ...made, scenes: arc.pick(k.forms).split(" ").map((scene) => arc.pick(scene.split("|"))) };
}

/**
 * The lives of a song: `knives`, `tunes` and `lows`, a generation after another, `overs`, the chords under each
 * tune, and `path`, the knives one hears: at each something else is done than at the one before.
 * The tune takes one step while the knife takes two, the bass one while it takes three.
 */
export function lives(rand, { k, key, scenes }) {
  // (In seven a scene has half as many bars. In a high key a tune lies lower: a trumpet and a boy have to reach its top.)
  const M = k.meter, U = M === 7 ? 4 : 8, high = readKey(key).tonic > 4, top = high ? 9 : 11, way = rand.pick(k.ways);
  const beats = ownSeed(rand, ["knife", "mad knife", "low", "mad low"], () => [0, 1].map((i) => { const kit = rand.pick(k.kits); return { kit, bpm: rand.int(...KITS[kit].bpm), beat: breakbeat(rand.fork(`break ${i}`), kit) }; }));
  const [{ beat }] = beats, theme = hook(rand.fork("tune"), way, { says: SAYS[rand.pick(k.says)], meter: M, bars: U, middle: high ? 2 : 4, high: top }).means(k.means);
  const habits = new Map(), snares = handsOf(beat), all = steps(scenes), early = steps(scenes.slice(0, scenes.indexOf("clearing")));
  const tapes = recorded(rand, beats), first = deck(tapes, M), plain = whole(M), begins = first.hear(plain);
  // (No two songs are born with the same rules.)
  const book = (who, rules) => ownRules(rand, who, () => rulebook(rand.fork(`${who}'s rules`), rules, { lost: 2, bent: 2, born: 1 }));
  const knife = ({ hear }, letters) => { const well = cutWell({ meter: M, snares: letters }); return { good: (x, _, wild) => well(x, wild ? 0.6 : 0.3) + danced(hear(x), M), apart: (a, b) => differ(hear(a), hear(b)), home: (x) => differ(hear(x), begins) }; };
  const voices = {
    knife: { start: "knife", env: { knife: plain }, moves: knifeMoves(M), rules: book("knife", DRUMMER), wilder: book("mad knife", MADMAN), learnt: [], ...knife(first, snares) },
    tune: { start: "tune", env: { tune: theme }, way, moves: tuneMoves(M), rules: book("tune", SINGER), wilder: book("mad tune", POSSESSED), good: hummed(theme, M), learnt: [], apart: unlike, home: (x) => unlike(x, theme) },
    low: { start: "low", env: { low: footing(rand.fork("feet"), beat, M) }, way, moves: lowMoves(M), rules: ownRules(rand, "low", () => WALKER), wilder: ownRules(rand, "mad low", () => RUNNER), good: footed(M), learnt: [], apart: unlike, home: () => 0 },
  };
  const grows = growing(rand), live = (who, many, more = {}, now = {}) => lived(grows.fork(`${who} ${more.before ? "after" : "before"}`), { ...voices[who], ...now, start: now.start ?? more.before?.at(-1).term ?? voices[who].start }, many, { habits, ...more });
  const parts = (each) => { const before = Math.ceil(early / each); return [before, Math.ceil(all / each) - before]; };
  const [half, then] = parts(2), sung = live("tune", half), cuts = live("knife", early + SPARE).map((x) => ({ ...x, heard: first.hear(x.line), tape: first.sound(x.line) })), low = live("low", parts(3)[0]);
  // The turning point: each listens to another from here on, and the knife cuts what it has cut.
  const tunes = live("tune", then, { before: sung, other: strokes(beat, M) }), heard = tunes.at(-1).line;
  const made = cuts.at(-1), again = deck([made.tape.slice(2 * M, 2 * M + 8), tapes[1]], M), hands = handsOn(again, M);
  // (It is to go on from there, not to say the same once more.)
  const anew = knife(again, hands.length ? hands : snares), turned = { ...anew, good: (x, ctx, wild) => anew.good(x, ctx, wild) - (differ(again.hear(x), made.heard) < 0.1 ? 3 : 0) };
  const more = live("knife", all - early + SPARE, { before: cuts, other: timed(heard, plain.len) }, { start: "knife", ...turned });
  const knives = more.map((x, i) => (i < cuts.length ? x : { ...x, heard: again.hear(x.line), tape: again.sound(x.line) }));
  /** The last so many of them; and of two that did the same, or are hardly to be told apart, only the second. */
  const told = (some, many) => { const other = some.reduceRight((after, x) => (x.by && !(after.length && (x.by === after[0].by || differ(x.heard, after[0].heard) < 0.08)) ? [x, ...after] : after), []); return (other.length < many ? some : other).slice(-many); };
  const path = [knives[0], ...told(knives.slice(1, cuts.length), early), ...told(knives.slice(cuts.length), all - early)];
  const lows = live("low", parts(3)[1], { before: low, other: heard });
  // (Chords come from the tune, once it has left home.)
  const within = tunes.map((x) => reached(x.line, -3, top)), taste = { 1: rand.between(0, 0.8), 4: rand.between(-0.4, 0.4), 6: rand.between(-0.4, 0.4) };
  const overs = within.map((line, i) => (i <= half ? way : under(line, { each: M, meter: M, taste })));
  return { M, U, way, theme, tapes, beats, snares, habits, early: cuts.length - 1, knives, path, tunes, lows, overs, learnt: Object.values(voices).flatMap((v) => v.learnt), sung: within.map((line, i) => fits(line, overs[i])) };
}

export default function breakcore(rand) {
  const about = decided(rand), { kind, k, bpm, tonic, key, guest: one, glitter, scenes: plan } = about;
  const players = {
    drums: drums("break", { level: -2.5, room: -26, press: 0.4 }), stomp: drums("gabber", { level: -9, press: 0 }), low: chosen(rand, k.low), tune: chosen(rand, k.tune), other: glitter, bed: chosen(rand, k.bed),
    word: voice(rand.pick("ah", "ee", "oh"), { level: -6 }), air: sweeps({ level: -7 }), toy: musicbox({ level: -3, octave: 5 }),
    ...(kind === "sugar" && Object.fromEntries([["left", -0.6], ["right", 0.6]].map(([who, pan]) => [who, drums("break", { level: -2.5, room: -26, press: 0.4, pan })]))), ...(kind === "chamber" && { tutti: strings("violin", { level: -3, players: 8 }) }),
    ...Object.fromEntries(Object.entries(one.players).map(([who, from]) => [who, chosen(rand, from)])),
  };

  return song({
    title: rand.pick("paper", "salt", "broken", "pale", "winter", "sugar", "last", "tin", "glass", "lemon", "electric", "tiny", "burnt", "plastic", "satin", "haunted", "wrong", "summer") + " " + rand.pick("cathedral", "knives", "harbour", "orchard", "teeth", "satellites", "ribbon", "aquarium", "carousel", "umbrella", "hospital", "fireworks", "piano", "parade", "sparrow", "telephone", "valentine", "bicycle", "snowglobe"),
    kind, bpm, meter: k.meter, key, players,
    master: { loud: 0.5, room: 2.6, dark: 0.36, echo: 0.75, again: 0.4 },
  }, function* () {
    const { M, U, way, theme, tapes, beats, snares, path, lows, overs, sung } = lives(rand.fork("lives"), about), long = U * M, r = rand.fork("form");
    const [loop, other] = tapes, cuts = path.map((x) => x.tape), last = cuts.length - 1, onSnare = onTwo(loop, snares[0]);
    // How far the knife has come; and whether the tune has been let come home.
    let n = 0, home = false;

    // ---- The band, as it is after so many steps ----
    const order = r.pick([0, 1, 2, 3, 4, 3, 2, 1], [0, 2, 1, 3, 2, 4, 3, 5], [4, 3, 2, 1, 0, 2], [0, 2, 4, 2]), step = M === 7 ? 1 / 2 : r.pick(1 / 4, 1 / 4, 1 / 2);
    const glitters = (line) => tucked(line, key, glitter.octave, k.top);
    const beside = (over) => (k.skank ? over.struck("--x---x---x---x-").short(0.7) : M === 7 ? pizz(glitters(over.arp(step, order))) : glitters(over.arp(step, order)));
    /** A tune without its last bar, till it has been home. */
    const cutOff = (line) => (home ? line : line.take(line.len.minus(M)).lasting(line.len));
    /** A bass as one hears it from the street: nothing of it is under some 70 Hz. */
    const outside = (low, over) => low.loop(long).map((e) => { const root = e.over ? chordAt(over, e.at)[0] : 1, midi = pitch(readKey(key), e.degree + root - 1, 1 + (e.oct ?? 0) - (root > 5 ? 1 : 0)); return { ...e, oct: (e.oct ?? 0) + Math.max(0, Math.ceil((38 - midi) / 12)) }; });
    const band = (i) => { const t = Math.min(sung.length - 1, Math.ceil(i / 2)), low = lows[Math.min(lows.length - 1, Math.ceil(i / 3))].line; return { over: overs[t], tune: cutOff(sung[t]), low: kind === "ragga" && !home ? outside(low, overs[t]) : low, other: beside(overs[t]) }; };
    /** A tape as long as a scene, its last four beats running out of it; where there is a tune, the drum says its first notes back half way. */
    const ends = (line, tune = null) => {
      const all = line.loop(long), mid = long / 2, said = tune ? join(all.take(mid - 2), sings(onSnare, tune.take(4).fast(2), key, bpm), all.skip(mid)) : all;
      return join(said.take(long - 4), cut(loop, rush(r, snares), other));
    };
    const late = (line) => join(rest(long / 2), line.loop(long).skip(long / 2)), stomp = hits({ kick: "X---" });
    const at = (sound, many) => hits(Object.fromEntries(sound.split(" ").map((s) => [s, "x"])), many * M);
    const still = (scene, from, beats, left = []) => hush({ bars: U, ...scene }, from, beats, { left, meter: M });
    const did = (i) => (path[i].by ? `it ${path[i].by.replaceAll(", its own way", "")}` : "once more"), cry = (tune) => tune.filter((e) => e.dur >= 1).short(0.5);
    const light = `${tonic} ${/major|lydian/.test(key) ? "minor" : "major"}`, short = M === 7 ? theme : join(theme.take(8), theme.skip(24)), guest = (tune, over) => one.play(tune, over, r);
    /** A part of a scene that is as long as all of them: nobody loses his place in the tune. */
    const part = (scene, i, of) => ({ ...lines(scene, (line) => line.loop(long).slice((i * long) / of, ((i + 1) * long) / of)), bars: U / of });
    // In some songs somebody tries to say a word, and it breaks off where the tune does.
    const spoken = r.fork("word").chance(0.4), syllables = (many) => notes(["re", "mem"].slice(0, many).map((x) => `5:1/2@${x}`).join(" "));

    // ---- Where all is whole ----
    /** The tune, and chords that lead it home: the first that come to mind and do not stand still on the way. */
    const led = (tune) => [tune, best(12, (i) => travelled(r.fork(i ? `home ${i}` : "home"), tune, { mode: key.split(" ")[1], taste: k.taste, half: tune.len > long ? "open" : null, luck: i ? 1 : 0.5 }), (over) => -stands(over))];
    /** The tune and its chords there, by kinds: at half its pace; with the beat that was missing in each bar, and from its second bar again; or twice, and the second time it is led. */
    const wholly = {
      sugar: () => led(theme.fast(1 / 2)),
      chamber: () => { const bars = theme.bars(M).map((bar) => bar.map((e) => (e.at.plus(e.dur).is(M) ? { ...e, dur: e.dur.plus(1) } : e)).lasting(8)); return led(join(bars, bars.slice(1))); },
      ragga: () => [theme, way].map((x) => x.loop(2 * long)),
    }[kind] ?? (() => [theme.loop(2 * long), join(way.loop(long), led(theme)[1])]);
    // A bass that stands where the feet of the whole break do.
    const feet = M === 7 ? footing(r.fork("feet"), beats[0].beat, 4) : lows[0].line;
    // As it was played, before anybody made it faster.
    const [uncut, second] = beats.map((x) => inRoom(x).pitch(kind === "melodic" ? 12 * Math.log2(SLOW) : 0));
    /** Eighths of the quick beat are triplets of the slow one: two bars of them, counted in this way or that. */
    const counted = (hat) => hits({ hat }, 1 / 3).loop(8);

    const scenes = {
      window: () => ({ heat: 0.32, tune: cutOff(theme), drums: join(rest(long - 4), hits({ crash: "x" }, 4).reverse()), sweep: { bed: [0.5, 0.8], drums: [0.35, 0.5] }, ...r.pick([{ bed: way }, { other: beside(way).loud(0.7) }, { bed: way, drums: cuts[1].loud(0.5) }]) }),
      toy: () => ({ name: r.pick("a small one", "somebody left the lid open", "very quietly"), bars: 4, heat: 0.36, toy: cutOff(short), key: r.chance(0.4) ? light : key, pace: [0.95, 0.62] }),
      grow: () => {
        const now = band(++n), scene = { ...now, name: did(n), heat: 0.8 + 0.02 * n, drums: ends(cuts[n], n % 2 ? now.tune : null), air: at("boom", U) };
        // (All stop, and only the tune goes on over the edge of the bar.)
        return r.chance(0.35) ? still(scene, (U / 2 - 1) * M + r.pick(1, 2), r.pick(1, 2), ["tune"]) : scene;
      },
      // Nobody but the knife and the bass, or the knife and the tune: one hears what has become of it. Now and then only the second half of it.
      bare: () => { const { over, tune, low } = band(++n), scene = { over, name: did(n), heat: r.between(0.66, 0.84), ...r.pick([{ tune }, { low }]), drums: ends(cuts[n]) }; return r.chance(0.35) ? part(scene, 1, 2) : scene; },
      rush: () => [0, 1].map((i) => { const now = band(++n), drums = i ? ends(cuts[n]) : cuts[n]; return part({ ...now, name: did(n), heat: 0.94, drums, ...(M !== 7 && !k.skank && { other: glitters(answers(r, now.tune, now.over, { step: 1 / 4, up: 7 })) }) }, i, 2); }),
      // One break takes the word from another, and one who has the tune from another; each time sooner.
      trade: (times) => {
        const { tune, other: _, ...now } = band(++n), [each, name] = [[2 * M, "two bars each"], [M, "a bar each"], [M / 2, "half a bar each"], [1, "a beat each"]][times - 1], turns = (a, b) => byTurns(a.loop(long), b.loop(long), each);
        return { ...now, name, heat: 0.86, tune: turns(tune, rest(long)), other: turns(rest(long), glitters(tune)), drums: ends(turns(cuts[n], cut(other, "abcdefggijklmmop"))) };
      },
      // The break and the bass go round in laps that are no bars; the tune is in four over it.
      laps: (times) => { const { low, other: _, ...now } = band(++n), eighths = [7, 5, 3][times - 1], round = (line) => laps(line, eighths / 2, long); return { ...now, name: `${eighths} against eight`, heat: 0.86, low: round(low), drums: ends(round(cuts[n])) }; },
      guest: () => { const { name, bars = U, heat = 0.66 } = one, { over, tune } = band(n), own = guest(tune, over); return still({ name, bars, heat, over, ...own, ...(kind === "ragga" && own.low && { low: outside(own.low, over) }) }, bars * M - 1, 1); },
      clearing: () => { const { over, tune } = band(n); return { heat: 0.34, over, bed: over, ...r.pick([{ tune, key: light }, { toy: tune }, { word: cry(tune), other: beside(over).fast(1 / 2) }]) }; },
      // The tune's first bar climbs, what is on the tape goes round in shorter and shorter laps. Where it is to be slow all this goes in threes: the feet, the bass and the tune are there already.
      wound: () => {
        const k = kind === "melodic" ? 3 / 2 : 1, over = inBars(M).chords`v`, { tune } = band(n), long = M * k;
        return {
          name: k > 1 ? "in threes" : "wound up", bars: 4 * k, heat: 0.72, over, bed: over, tune: fits(join([0, 1, 2, 4].map((step) => tune.take(M).up(step))), over).fast(1 / k),
          drums: join([4, 2, 1, 1 / 2].map((beats) => cuts[n].take(k > 1 ? (3 * beats) / 4 : beats).loop(long))), ...(k > 1 && { stomp: hits({ kick: "x" }, k).loud(0.8), low: notes`^1:3/2` }), air: at("rise", 4 * k), sweep: { drums: [0.45, 1] },
        };
      },
      // It begins, and somebody likes it so much that he winds it back.
      pulled: () => { const { bars, air, low, ...first } = scenes.great()[0]; return { ...lines(first, (line) => line.take(6).lasting(16)), name: "wait", bars: 4, drums: join(uncut.take(6), uncut.take(4).reverse().pitch(7)).lasting(16), word: join(rest(7), notes`5:2@rewind`).lasting(16) }; },
      // Rooms ring for a while. Then somebody draws his breath.
      nothing: () => { const bars = M === 7 ? 1 : 2; return { bars, heat: 0.5, word: join(rest(bars * M - 1), spoken ? syllables(2) : notes`5:1`) }; },
      // The tune comes home, and the break is as it was played.
      great: () => {
        const parts = M === 7 ? 1 : 2, [tunes, ways] = wholly().map((line) => line.slices(parts));
        return tunes.map((tune, i) => {
          const over = ways[i], long = Number(tune.len), hand = i ? join(rest(long - 8), counted("Xo")) : counted("Xoo").lasting(long);
          return {
            name: i ? "and again" : "all of it", bars: long / M, heat: 1, over, bed: over, low: feet, other: beside(over), air: at("boom fall", long / M),
            tune: i ? stack(tune.octave(1), beneath(tune, over)) : stack(tune, tune.octave(1).loud(0.55)), ...(kind === "sugar" ? { left: uncut, right: second } : { drums: kind === "melodic" ? stack(uncut.loop(long), hand) : uncut }),
            ...(kind === "melodic" && { pace: SLOW }), ...(kind === "dark" && { stomp }), ...(kind === "chamber" && { tutti: stack(tune, tune.octave(1)) }), ...(i && !spoken && { word: cry(tune) }), [one.stays]: one.bars ? tune : guest(tune, over)[one.stays],
          };
        });
      },
      halved: () => { const { over, tune } = band(n); return { over, name: "half of it", heat: 0.82, low: over.roots(), tune: tune.fast(1 / 2), drums: drawn(other), air: at("fall", U) }; },
      worse: () => { const now = band(n = last); return { ...now, bed: now.over, heat: 1, tune: now.tune.octave(1).means("rages"), stomp: late(stomp), drums: ends(cuts[last]) }; },

      // ---- How it stops ----
      swept: () => ({ name: "swept up", bars: 4, heat: 0.3, bed: way, tune: short, drums: drawn(loop), sweep: { bed: [0.8, 0.3], drums: [0.6, 0.15] } }),
      out: () => { const { club, ...left } = guest(one.bars ? theme : short, way); return { name: "last one out", bars: one.bars ?? 4, heat: 0.36, ...left, pace: [1, 0.6] }; },
      dead: () => [still({ ...band(0), name: "cut dead", bars: 4, heat: 0.95, bed: way, tune: short, other: null, drums: cuts[last] }, 3 * M + 1, M - 1), { name: "oh", bars: 2, heat: 0.34, toy: theme.take(M), pace: [0.8, 0.5] }],
      runs: () => ({ name: "the tape runs out", bars: 4, heat: 0.38, bed: way, tune: short, drums: join([0, -2, -5, -10].map((semis, i) => cuts[0].take(M).pitch(semis).loud(1 - i / 5))), pace: [1, 0.55] }),
    };
    const times = {};
    let tried = 0;
    for (const name of plan) {
      times[name] = (times[name] ?? 0) + 1;
      home ||= name === "great";
      for (const told of [scenes[name](times[name])].flat()) {
        const scene = { name, bars: U, over: way, ...told };
        if (scene.drums && name !== "great") scene.drums = torn(scene.drums);
        if (spoken && !home && scene.tune && !scene.word && scene.bars === U) scene.word = join(rest(long - M), syllables(tried++ ? 2 : 1)).lasting(long);
        // (What is quiet is played softly too, not only turned down.)
        yield scene.heat < 0.42 ? lines(scene, (line) => line.loud(0.6)) : scene;
      }
    }
    // Whole, once, when nobody else is there.
    if (spoken) yield { name: "remember", bars: 1, heat: 0.4, pace: 0.7, word: join(rest(1), notes`5:3@remember`).lasting(M) };
  });
}
