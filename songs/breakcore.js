// Breakcore. One break, written for this song alone, played, taped and cut; and one
// tune. Each has a life: every scene is the one before with one thing done to it, and
// is called by what was done. What the tune has learnt the knife does two scenes later.
// At the turning point the rules change, and what the knife has made is put on a new tape,
// to be cut again: so the break becomes another animal. Somebody
// from another kind of music walks in with the tune as it is just then, is thrown out,
// and in the end is let stay, when the tune and what became of it are heard at once.
import { answers, beneath, chords, hits, inBars, join, notes, readKey, rest, song, stack, tape, under } from "../music/index.js";
import { DRUMMER, KITS, MADMAN, POSSESSED, RUNNER, SINGER, WALKER, breakbeat, byTurns, cutWell, danced, deck, differ, footed, footing, handsOf, handsOn, hummed, knifeMoves, lived, lowMoves, onTwo, reached, recorded, rush, strokes, timed, tuneMoves, whole } from "../music/breakcore.js";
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

/** What a kind has unless it says otherwise. Where there is a choice of players it is a list. `top` is the highest `other` plays: a music box's glitter is the brightest there is. */
const MOST = {
  meter: 4, top: 102,
  other: [musicbox({ level: -2 }), pluck({ level: -4, bright: 0.95, octave: 4 }), lead({ level: -8, shape: "square", voices: 3, open: 4200 }), harpsichord({ level: -6, octave: 3 })],
  bed: ["warm", "strings", "air"].map((kind) => haze(kind, { level: -9 })),
};
const { chords: seven } = inBars(7);
const KINDS = {
  // Broken-hearted: big chords, a bell, and the break in pieces.
  melodic: {
    form: { end: ["threes all worse leaving", "worse threes all leaving"] },
    bpm: [168, 184], keys: ["minor", "dorian", "major"], says: ["sung", "sung", "broad"], means: "aches", kits: ["break", "studio"], guests: ["a waltz, suddenly", "after hours", "evensong", "a polka", "a harpsichord"],
    ways: [chords`VI7 | VII | v7 | i9`, chords`i9 | VI7 | III | VII`, chords`iv7 | v7 | i9 | VI7`, chords`IV7 | V | iii7 | vi7`, chords`i | v7 | VI7 | iv7`, chords`VI9 | i7 | VII | v7`],
    tune: [bell("glass", { level: 0 }), pluck({ level: -2, octave: 4, bright: 0.85 }), supersaw({ level: -4, open: 6500 }), piano({ level: -1 }), epiano({ level: -1 })], low: reese({ level: -6, open: 850 }),
  },
  // Sugar at 200: a square wave, major, and no mercy.
  sugar: {
    form: { late: ["grow trade rush", "rush trade grow", "trade grow rush", "trade rush grow"] },
    bpm: [192, 208], keys: ["major", "lydian", "major"], says: ["quick", "quick", "sung"], means: "shines", kits: ["break", "studio", "march"], guests: ["a polka", "a square", "a rave next door", "the band goes by", "a waltz, suddenly"],
    ways: [chords`IV | V | iii | vi`, chords`I | V | vi | IV`, chords`vi | IV | V | I`, chords`I | iii | IV | V`, chords`IV7 | iii7 | ii7 | V`],
    tune: [lead({ level: -4, shape: "square", voices: 3, detune: 0.004, open: 5200 }), vibraphone({ level: -1, motor: 0 }), supersaw({ level: -4, open: 8000 })], low: reese({ level: -7, open: 1400, detune: 0.004 }),
  },
  // Cold rooms and kicks through too much of everything.
  dark: {
    bpm: [172, 190], keys: ["phrygian", "minor", "harmonic", "hijaz"], says: ["broad", "sung"], means: "aches", kits: ["heavy", "break", "studio"], guests: ["metal", "a harpsichord", "evensong", "a caravan", "a rave next door"],
    ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`, chords`i | i | II | v`, chords`i | iv | VI | v`, chords`VI | i | II | i`],
    tune: [voice("oo", { choir: true, level: -3 }), bell("dark", { level: 0 }), clean({ level: -2 }), violin({ level: -2 })], low: [reese({ level: -4.5, open: 1100, drive: 4 }), acid({ level: -4, res: 0.9, drive: 3.4 })],
  },
  // Off beats and sound-system bass, at twice the speed anyone asked for.
  ragga: {
    bpm: [170, 184], keys: ["minor", "dorian", "phrygian"], says: ["holes"], means: "speaks", kits: ["break", "studio"], guests: ["dub", "after hours", "the band goes by", "a rave next door", "a caravan"], skank: true,
    ways: [chords`i | VII | i | VII`, chords`i | iv | i | v`, chords`i | VII | VI | VII`, chords`i | i | iv | VII`],
    tune: [["eh", "ah", "oh"].map((word) => voice(word, { level: -3, echo: -11 })), trombone({ level: -3, octave: 3, echo: -12 }), accordion({ level: -4, echo: -11 })], low: sub808({ level: -6.5, drive: 1.6, ring: 3, grit: 0.8 }), other: ["organ", "rave"].map((kind) => stab(kind, { level: -7, echo: -13, octave: 3 })),
  },
  // Four strings and seven beats to a bar: a quartet that owns a sampler.
  chamber: {
    bpm: [170, 188], meter: 7, top: 84, keys: ["minor", "harmonic", "dorian"], says: ["seven"], means: "sings", kits: ["break", "march", "studio"], guests: ["metal", "evensong", "a square", "a caravan"],
    ways: [seven`i | VI | iv | v`, seven`i | v | VI | iv`, seven`VI7 | iv7 | i | v`, seven`i | III | iv | II`],
    tune: [violin({ level: -1 }), strings("violin", { level: -1, players: 4 }), piano({ level: -1 })], low: reese({ level: -7, open: 900 }), other: strings("viola", { level: -5, players: 6 }), bed: strings("cello", { level: -8, octave: 3 }),
  },
};
/**
 * How a song goes, as a grammar: a word that is here becomes one of these, the others are scenes. `grow`, `bare` and
 * `worse` and `trade` are one step of the knife's life, `rush` is two in the time of one; after `wound` the rules are others.
 * By the ninth bar all play; later one place is quiet. Some kinds have words of their own (`form`).
 */
const FORM = {
  song: ["open early turn late end", "open early turn late end", "early turn late end", "open early remembers wound late end"],
  open: ["window", "toy", "guest"],
  begin: ["straight"],
  early: ["begin grow guest grow", "begin grow bare guest", "begin guest bare grow", "begin rush guest grow", "begin bare grow dial", "begin bare guest rush"],
  turn: ["clearing wound", "halved clearing wound", "toy wound", "halved toy wound", "clearing halved wound", "remembers wound"],
  late: ["grow grow rush", "rush grow grow", "grow rush grow", "grow dial rush", "dial grow rush"],
  end: ["worse all leaving", "all worse leaving"],
};
const told = (rand, form, word) => (form[word] ? rand.pick(form[word]).split(" ").flatMap((x) => told(rand, form, x)) : [word]);
/** The pace of a melodic song at its height: three eighths are a beat, and a break is as slow as it was played. */
const SLOW = 2 / 3;
/** Steps of the knife's life in some scenes. */
const steps = (scenes) => scenes.reduce((n, x) => n + ({ grow: 1, bare: 1, trade: 1, worse: 1, rush: 2 }[x] ?? 0), 0);
/** One of a choice, and of what is itself a choice; what is none is taken as it is. */
const chosen = (rand, from) => (Array.isArray(from) ? chosen(rand, rand.pick(from)) : from);

/** What is decided before a note is written: the kind, the key, who plays and how it will go. */
export function decided(rand) {
  const kind = rand.pick("melodic", "melodic", "sugar", "dark", "ragga", "chamber"), k = { ...MOST, ...KINDS[kind] };
  const tonic = rand.pick("c", "c#", "d", "e", "f", "g", "a"), key = `${tonic} ${rand.pick(k.keys)}`, name = rand.pick(k.guests);
  return { kind, k, bpm: rand.int(...k.bpm), tonic, key, guest: { name, ...GUESTS[name] }, glitter: chosen(rand, k.other), scenes: told(rand, { ...FORM, ...k.form }, "song") };
}

/**
 * The lives of a song: `knives`, `tunes` and `lows`, a generation after another, and `overs`, the chords under each
 * tune. The tune takes one step while the knife takes two, the bass one while it takes three.
 */
export function lives(rand, { k, key, scenes }) {
  // (In seven a scene has half as many bars. In a high key a tune lies lower: a trumpet and a boy have to reach its top.)
  const M = k.meter, U = M === 7 ? 4 : 8, high = readKey(key).tonic > 4, top = high ? 9 : 11, way = rand.pick(k.ways);
  const beats = ownSeed(rand, ["knife", "mad knife", "low", "mad low"], () => [0, 1].map((i) => { const kit = rand.pick(k.kits); return { kit, bpm: rand.int(...KITS[kit].bpm), beat: breakbeat(rand.fork(`break ${i}`), kit) }; }));
  const [{ beat }] = beats, theme = hook(rand.fork("tune"), way, { says: SAYS[rand.pick(k.says)], meter: M, bars: U, middle: high ? 2 : 4, high: top }).means(k.means);
  const habits = new Map(), snares = handsOf(beat), all = steps(scenes), early = steps(scenes.slice(0, scenes.lastIndexOf("wound")));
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
  const [half, then] = parts(2), sung = live("tune", half), cuts = live("knife", early).map((x) => ({ ...x, heard: first.hear(x.line), tape: first.sound(x.line) })), low = live("low", parts(3)[0]);
  // The turning point: each listens to another from here on, and the knife cuts what it has cut.
  const tunes = live("tune", then, { before: sung, other: strokes(beat, M) }), heard = tunes.at(-1).line;
  const made = cuts.at(-1), again = deck([made.tape.slice(2 * M, 2 * M + 8), tapes[1]], M), hands = handsOn(again, M);
  // (It is to go on from there, not to say the same once more.)
  const anew = knife(again, hands.length ? hands : snares), turned = { ...anew, good: (x, ctx, wild) => anew.good(x, ctx, wild) - (differ(again.hear(x), made.heard) < 0.1 ? 3 : 0) };
  const more = live("knife", all - early, { before: cuts, other: timed(heard, plain.len) }, { start: "knife", ...turned });
  const knives = more.map((x, i) => (i <= early ? x : { ...x, heard: again.hear(x.line), tape: again.sound(x.line) }));
  const lows = live("low", parts(3)[1], { before: low, other: heard });
  // (Chords come from the tune, once it has left home.)
  const within = tunes.map((x) => reached(x.line, -3, top)), taste = { 1: rand.between(0, 0.8), 4: rand.between(-0.4, 0.4), 6: rand.between(-0.4, 0.4) };
  const overs = within.map((line, i) => (i <= half ? way : under(line, { each: M, meter: M, taste })));
  return { M, U, way, theme, tapes, beats, snares, habits, early, knives, tunes, lows, overs, learnt: Object.values(voices).flatMap((v) => v.learnt), sung: within.map((line, i) => fits(line, overs[i])) };
}

export default function breakcore(rand) {
  const about = decided(rand), { kind, k, bpm, key, guest: one, glitter, scenes: plan } = about;
  const players = {
    drums: drums("break", { level: -2.5, room: -26, press: 0.4 }), stomp: drums("gabber", { level: -9, press: 0 }), low: chosen(rand, k.low), tune: chosen(rand, k.tune), other: glitter, bed: chosen(rand, k.bed),
    word: voice(rand.pick("ah", "ee", "oh"), { level: -6 }), air: sweeps({ level: -7 }), toy: musicbox({ level: -3, octave: 5 }),
    ...(kind === "sugar" && { left: drums("break", { level: -5, pan: -0.6 }), right: drums("break", { level: -5, pan: 0.6 }) }), ...Object.fromEntries(Object.entries(one.players).map(([who, from]) => [who, chosen(rand, from)])),
  };

  return song({
    title: rand.pick("paper", "salt", "broken", "pale", "winter", "sugar", "last", "tin", "glass", "lemon", "electric", "tiny", "burnt", "plastic", "satin", "haunted", "wrong", "summer") + " " + rand.pick("cathedral", "knives", "harbour", "orchard", "teeth", "satellites", "ribbon", "aquarium", "carousel", "umbrella", "hospital", "fireworks", "piano", "parade", "sparrow", "telephone", "valentine", "bicycle", "snowglobe"),
    kind, bpm, meter: k.meter, key, players,
    master: { loud: 0.5, room: 2.6, dark: 0.36, echo: 0.75, again: 0.4 },
  }, function* () {
    const { M, U, way, theme, tapes, beats, snares, knives, lows, overs, sung } = lives(rand.fork("lives"), about), long = U * M, r = rand.fork("form");
    const [loop, other] = tapes, cuts = knives.map((x) => x.tape), last = cuts.length - 1, onSnare = onTwo(loop, snares[0]);
    // How far the knife has come.
    let n = 0;

    // ---- The band, as it is after so many steps ----
    const order = r.pick([0, 1, 2, 3, 4, 3, 2, 1], [0, 2, 1, 3, 2, 4, 3, 5], [4, 3, 2, 1, 0, 2], [0, 2, 4, 2]), step = M === 7 ? 1 / 2 : r.pick(1 / 4, 1 / 4, 1 / 2);
    const glitters = (line) => tucked(line, key, glitter.octave, k.top);
    const beside = (over) => (k.skank ? over.struck("--x---x---x---x-").short(0.7) : M === 7 ? pizz(glitters(over.arp(step, order))) : glitters(over.arp(step, order)));
    const band = (i) => { const t = Math.min(sung.length - 1, Math.ceil(i / 2)); return { over: overs[t], bed: overs[t], tune: sung[t], low: lows[Math.min(lows.length - 1, Math.ceil(i / 3))].line, other: beside(overs[t]) }; };
    /** A tape as long as a scene, its last four beats running out of it; where there is a tune, the drum says its first notes back half way. */
    const ends = (line, tune = null) => {
      const all = line.loop(long), mid = long / 2, said = tune ? join(all.take(mid - 2), sings(onSnare, tune.take(4).fast(2), key, bpm), all.skip(mid)) : all;
      return join(said.take(long - 4), cut(loop, rush(r, snares), other));
    };
    const late = (line) => join(rest(long / 2), line.loop(long).skip(long / 2)), stomp = hits({ kick: "X---" });
    const at = (sound, many) => hits(Object.fromEntries(sound.split(" ").map((s) => [s, "x"])), many * M);
    const still = (scene, from, beats, left = []) => hush({ bars: U, ...scene }, from, beats, { left, meter: M });
    // In some songs a word is in pieces where all play, and whole when they are gone.
    const spoken = r.fork("word").chance(0.4);
    const did = (i) => (knives[i].by ? `it ${knives[i].by.replaceAll(", its own way", "")}` : "once more"), cry = (tune) => tune.filter((e) => e.dur >= 1).short(0.5).map((e, i) => (spoken ? { ...e, tone: ["re", "mem", "ber"][i % 3] } : e));
    const short = M === 7 ? theme : join(theme.take(8), theme.skip(24)), guest = (tune, over) => one.play(tune, over, r);
    /** A part of a scene that is as long as all of them: nobody loses his place in the tune. */
    const part = (scene, i, of) => ({ ...lines(scene, (line) => line.loop(long).slice((i * long) / of, ((i + 1) * long) / of)), bars: U / of });

    const scenes = {
      window: () => ({ heat: 0.32, tune: theme, drums: late(cuts[0]), bed: way, sweep: { bed: [0.5, 0.8], drums: [0.2, 0.9] } }),
      straight: () => ({ ...band(0), name: "as it was taped", heat: r.between(0.66, 0.8), bed: null, drums: ends(cuts[0]) }),
      toy: () => ({ name: r.pick("a small one", "somebody left the lid open", "very quietly"), bars: 4, heat: 0.36, toy: short, pace: [0.95, 0.62] }),
      grow: () => {
        const now = band(++n), scene = { ...now, name: did(n), heat: Math.min(1, 0.88 + 0.03 * n), drums: ends(cuts[n], n % 2 ? now.tune : null), air: at("boom", U) };
        // (All stop, and only the tune goes on over the edge of the bar.)
        return r.chance(0.35) ? still(scene, (U / 2 - 1) * M + r.pick(1, 2), r.pick(1, 2), ["tune"]) : scene;
      },
      // Nobody but the knife and the bass, or the knife and the tune: one hears what has become of it.
      bare: () => { const now = band(++n), alone = r.chance(0.5); return part({ ...now, name: did(n), heat: r.between(0.66, 0.88), bed: null, other: null, [alone ? "tune" : "low"]: null, drums: ends(cuts[n]) }, 1, 2); },
      rush: () => [0, 1].map((i) => { const now = band(++n), drums = i ? ends(cuts[n]) : cuts[n]; return part({ ...now, name: did(n), heat: 1, drums, ...(M !== 7 && !k.skank && { other: glitters(answers(r, now.tune, now.over, { step: 1 / 4, up: 7 })) }) }, i, 2); }),
      guest: () => { const { name, bars = U, heat = 0.66 } = one, { over, tune } = band(n); return still({ name, bars, heat, over, ...(!one.bars && !one.players.club && !one.players.skins && { drums: cuts[n].loud(0.85) }), ...guest(tune, over) }, bars * M - 1, 1); },
      // Two bars of each.
      dial: () => {
        if (one.bars) return scenes.guest();
        const { over, tune, ...own } = band(n), theirs = { over, ...guest(tune, over), name: one.name, heat: one.heat ?? 0.66 }, ours = { over, tune, ...own, other: null, drums: cuts[n], name: "click", heat: 0.95 };
        return [theirs, ours, theirs, ours].map((scene, i) => part(scene, i, 4));
      },
      trade: () => { const { tune, ...now } = band(++n), turns = (a, b) => byTurns(a.loop(long), b.loop(long), M); return { ...now, name: "two bars each", heat: 0.95, tune: turns(tune, rest(long)), other: turns(rest(long), glitters(tune)), drums: ends(turns(cuts[n], other)) }; },
      halved: () => { const now = band(n); return { ...now, name: "half of it", heat: 0.82, low: now.over.roots(), tune: now.tune.fast(1 / 2), other: null, drums: drawn(other), air: at("fall", U) }; },
      clearing: () => { const { over, tune } = band(n); return { heat: 0.34, over, bed: over, ...r.pick([{ tune }, { toy: tune }]) }; },
      // The tune's first bar climbs, what is on the tape goes round in shorter and shorter laps.
      wound: () => {
        const over = inBars(M).chords`v`, { tune } = band(n), laps = [4, 2, 1, 1 / 2].map((beats) => cuts[n].take(beats).loop(M));
        return { name: "wound up", bars: 4, heat: 0.66, over, bed: over, tune: fits(join([0, 1, 2, 4].map((step) => tune.take(M).up(step))), over), drums: join(laps), air: at("rise", 4), sweep: { drums: [0.45, 1] }, gap: r.pick(1 / 2, 1, 2) };
      },
      // The same in threes: feet, bass and tune are as slow already as all will be.
      threes: () => {
        const { gap, drums: _, tune, ...scene } = scenes.wound();
        return { ...scene, name: "in threes", bars: 6, tune: tune.fast(SLOW), low: notes`^1:3/2`, stomp: hits({ kick: "x" }, 3 / 2).loud(0.8), drums: join([3, 3 / 2, 3 / 4, 3 / 8].map((beats) => cuts[n].take(beats).loop(6))), air: at("rise", 6) };
      },
      // Only the tune, as nobody had touched it; the tape is found again under it.
      remembers: () => ({ name: "how did it go", heat: 0.52, tune: theme, bed: way, low: late(lows[0].line), drums: cuts[0], sweep: { drums: [0.15, 0.7], bed: [0.4, 0.8] }, gap: 1 }),
      worse: () => { const now = band(n = last); return { ...now, heat: 1, tune: now.tune.octave(1).means("rages"), stomp: late(stomp), drums: ends(cuts[last]) }; },
      // The tune and what became of it, the break and what became of that.
      all: () => {
        const far = fits(sung.at(-1), way), [stays, theirs] = [one.stays, one.bars ? theme : guest(theme, way)[one.stays]];
        const once = { ...band(0), name: "all of it", heat: 1, bed: way, tune: stack(theme, theme.octave(1).loud(0.55)), other: glitters(far), drums: ends(byTurns(cuts[0].loop(long), cuts[last].loop(long), M)), air: at("boom fall", U), [stays]: theirs };
        const again = { ...once, name: "and again", low: lows.at(-1).line, tune: stack(theme.octave(1), beneath(theme, way)), other: beside(way), word: cry(far), stomp: late(stomp), drums: ends(cuts[last]) };
        // (The other break, thin, a bar on this side, a bar on that.)
        const [, { beat, kit, bpm }] = beats, thin = tape(beat.filter((e) => e.vel < 0.5 || !/kick|bass|snare/.test(e.hit)), kit, { bpm }).loop(long);
        if (kind === "sugar") return [once, { ...again, drums: ends(cuts[0]), left: byTurns(thin, rest(long), M / 2), right: byTurns(rest(long), thin, M / 2) }];
        const slow = { pace: SLOW, stomp: null, drums: stack(loop.pitch(12 * Math.log2(SLOW)).loop(long), hits({ hat: "Xoo" }, 1 / 3).loop(long)) };
        if (kind === "melodic") return [{ ...once, ...slow }, { ...again, ...slow }];
        return M === 7 || r.chance(0.4) ? [once, again] : once;
      },
      leaving: () => {
        const home = { bars: 4, bed: way, tune: M === 7 ? theme.skip(14) : short }, { club, ...left } = guest(one.bars ? theme : short, way);
        return r.pick([
          { name: "last one out", bars: one.bars ?? 4, heat: 0.36, ...left, pace: [1, 0.6] },
          [still({ ...band(0), ...home, name: "cut dead", heat: 0.95, other: null, drums: cuts[last] }, 3 * M + 1, M - 1), { name: "oh", bars: 2, heat: 0.34, toy: theme.take(M), pace: [0.8, 0.5] }],
          { ...home, name: "the tape runs out", heat: 0.38, drums: join([0, -2, -5, -10].map((semis, i) => cuts[0].take(M).pitch(semis).loud(1 - i / 5))), pace: [1, 0.55] },
        ]);
      },
    };
    for (const name of plan) {
      for (const said of [scenes[name]()].flat()) {
        const scene = { name, bars: U, over: way, ...said };
        // (What is quiet is played softly too, not only turned down.)
        yield scene.heat < 0.42 ? lines(scene, (line) => line.loud(0.6)) : scene;
      }
    }
    if (spoken) yield { name: "remember", bars: 1, heat: 0.4, pace: 0.7, word: join(rest(1), notes`5:3@remember`).lasting(M) };
  });
}
