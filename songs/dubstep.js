// Dubstep. A drop is a promise: three, two, and then it all comes down on the one. Here
// it is counted, and what comes is not what was promised. Each kind breaks its word in a
// way of its own, till the greatest place, where it is kept:
//
//   brostep   one hears one side of a quarrel, then the other side, then both
//   riddim    the growl comes half a beat late, a beat, a beat and a half; and then on the one
//   deep      the sub has the tune, the drop has no bass, and then the pulse is twice as fast
//   tearout   it comes too soon, with holes torn in it, till a music box is all there is
//   colour    it comes in the wrong key, then without its tune, then home in new colours
//
// What the growls say is written by rules (music/dubstep.js): one word of two beats, and
// every four bars its sentence is rewritten. The feet take up its habits, and the sub runs
// its program one scene late.
import { song, chords, hits, join, stack, rest, notes, q, readKey } from "../music/index.js";
import { ROLL, back, closing, echoes, hook, inHoles, into, leave, swell } from "../music/club.js";
import { told } from "../music/cut.js";
import { SPEECH, argued, behind, fill, lived, notUnder, rootless, saying, shared, sunk, torn, tread, word } from "../music/dubstep.js";
import { TASTES, standing, travelled } from "../music/harmony.js";
import { growing, ownSeed } from "../music/rules.js";
import { bell, clean, drums, epiano, flute, haze, musicbox, piano, shout, strings, sub808, supersaw, sweeps, voice, wobble } from "../players/index.js";

/** Whose mouths they are, how a word of theirs falls apart, and how much of it there is. `goes` are ways a song may go, scene by scene: one with a `?` is left out by some, a number is how many bars it lasts. */
const KINDS = {
  // It talks.
  brostep: {
    goes: [
      "sleep climb asks asks calm? climb4 answers stare nothing all says turned ash",
      "sleep climb4 asks stare climb4 answers answers calm? nothing all says turned turned? ash",
      "sleep climb asks calm4 climb4 answers climb4? stare nothing all calm4? turned says ash",
    ],
    bpm: [142, 150], one: ["yoi", "wub", "talk", "horn"], two: ["growl", "tear", "grind", "metal"], third: ["bark", "radio"], lips: "round",
    says: { teeth: 0.4, threes: 0.1, air: 0.1, wobs: [2, 3, 4, 6] }, busy: 0.25, ways: [chords`i | VI | III | VII`, chords`VI | VII | i | v`, chords`i | iv | VI | V`],
  },
  // One bark in threes.
  riddim: {
    goes: [
      "stamps sleep climb4 late calm4? climb4 late stare late nothing all calm turned ash",
      "sleep climb late late calm climb4 late nothing all stare turned turned? ash",
      "stamps sleep climb4 late stare late calm4? climb4 late nothing all calm turned ash",
    ],
    bpm: [140, 145], one: ["bark", "hollow"], two: ["wub", "yoi", "horn", "radio"], third: ["tear", "grind"], lips: "bite",
    says: { teeth: 0.5, threes: 0.85, air: 0.1, wobs: [3, 6], flat: true }, busy: 0.2, ways: [chords`i | i | II | i`, chords`i | VI | i | VII`, chords`i | i | i | v`],
  },
  // Almost nothing, very low.
  deep: {
    goes: [
      "under steps gathers without back calm? nothing all runs back ash",
      "under gathers without steps back calm nothing all runs turned ash",
      "under steps gathers4 without calm4? back stare nothing all runs calm4? turned ash",
    ],
    bpm: [138, 141], swing: 0.56, one: ["deep", "water"], two: ["wub", "hollow", "pluck"], third: ["yoi", "talk"], lips: "round", sparse: true,
    says: { teeth: 0.1, threes: 0.1, air: 0.25, wobs: [1, 2, 3] }, busy: 0.12, ways: [chords`i7 | iv7 | i7 | v7`, chords`i9 | VI7 | iv7 | i9`, chords`i7 | i7 | II | i7`],
  },
  // Torn metal, and then nothing.
  tearout: {
    goes: [
      "sudden sleep climb7 torn calm climb7 torn climb4 small all calm4? turned torn? stop",
      "sudden sleep climb4 torn climb7 torn calm4? climb4 small all calm turned stop",
      "sudden sleep climb7 torn torn calm climb4 small all stare turned turned? stop",
    ],
    bpm: [146, 152], one: ["tear", "grind"], two: ["growl", "metal", "radio"], third: ["bark", "yoi"], lips: "bite",
    says: { teeth: 0.8, threes: 0, air: 0.2, wobs: [4, 6, 8], flat: true }, busy: 0.35, ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`, chords`i | i | II | II`],
  },
  // Chords for a bass: every wobble is a colour of the tune's.
  colour: {
    goes: [
      "opens climb elsewhere elsewhere calm climb4 nearly stands nothing all calm again ash",
      "opens climb4 elsewhere calm climb4 nearly nearly? stands nothing all calm? again turned ash",
      "opens climb elsewhere calm4? climb4 nearly calm stands nothing all calm4? again ash",
    ],
    bpm: [144, 150], one: ["colour"], two: ["talk", "wub", "yoi"], third: ["growl", "horn"], lips: "round", bright: true,
    says: { teeth: 0.25, threes: 0.15, air: 0.05, wobs: [2, 3, 4] }, busy: 0.2, ways: [chords`VI | VII | i | III`, chords`IV | V | vi | iii`, chords`VI | III | VII | i`, chords`i | VII | VI | VI`],
  },
};
const CELLS = ["3/2 1/2 2", "2 1 1", "3/2 3/2 1", "1 1 2", "1/2 1/2 1 2", "3/2 1/2 1 1", "1 1/2 1/2 2", "-1 1/2 1/2 2", "1 1 1 1", "3/2 1/2 1/2 3/2", "3/4 3/4 1/2 2"];
const SPARSE = ["3/2 1/2 1 -1", "1 1 1 -1", "-1 1/2 1/2 1 -1", "3/4 3/4 1 -3/2", "1 1/2 1/2 -2", "1/2 1 1 -3/2"];
/** Somewhere else, a third away or a step; and then somewhere else again. */
const AWAY = { f: ["g#", "f#"], "f#": ["a", "g"], g: ["f", "a"], "g#": ["f", "g"], a: ["f#", "g#"] };
/** What everybody waits for the end of. Nobody ever says it. */
const COUNT = notes`1:1@three 1:1@two`;

/** What a song is made of before it begins, and all that will become of it. */
export function material(rand) {
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind];
  // (Nothing is made of these: but every song there is was written after them, and would be another without.)
  for (let left = rand.pick(2, 1, 2, 1, 1, 1, 0, 2, 1); left > 0; left--) rand();
  const mode = k.bright ? rand.pick("minor", "major", "lydian") : rand.pick("minor", "phrygian", "minor", "harmonic");
  const { hook: tune, way } = hook(rand, k.ways, { cells: k.sparse ? SPARSE : CELLS, plan: rand.pick("abacabph", "aeabaeph", "aiaeaiph", "abahpbah", "aabpaabh", "paeapaeh", "aiapbbih", "oaieoaph"), key: mode });
  const text = ownSeed(rand, ["talk", "talk, once it has turned about"], () => word(rand, k.says)), beat = ownSeed(rand, ["feet"], () => tread(rand, k));
  return { kind, k, mode, tune, way, text, ...lived(growing(rand), { text, beat, tune, way, flat: k.says.flat, drops: 3, turns: 3, tunes: 6 }) };
}

export default function dubstep(chance) {
  const { kind, k, mode, tune: theme, way, talk, feet, low, tunes, turn, home } = material(chance), rand = chance.fork("stage");
  const [one, two, three] = [rand.pick(k.one), rand.pick(k.two), rand.pick(k.third)], tonic = rand.pick("f", "f#", "g", "g#", "a"), key = `${tonic} ${mode}`;
  /** A sentence, to each mouth what is his. */
  const throats = (line) => Object.fromEntries([one, two, three].map((who, m) => [who, line.filter((e) => e.m === m)]));
  // Under a note that is held there is room for an answer too.
  const answered = (tune) => echoes(tune.map((e) => (e.dur > 1 ? { ...e, dur: q(1) } : e)));
  // (Whoever has it is never sent where he has no voice.)
  const inReach = (line) => line.map((e) => ({ ...e, degree: e.degree > 11 ? e.degree - 7 : e.degree < -2 ? e.degree + 7 : e.degree }));
  const sung = SPEECH.fits.make({ way }, inReach(tunes.at(-1).line)), ends = [fill(rand), fill(rand)], crash = hits({ crash: "X" }, 32), high = theme.octave(k.sparse ? 0 : 1);
  const order = [...told(rand.pick(k.goes), chance.fork("arc"))], pad = k.sparse ? rootless(way) : way, stabs = pad.struck(rand.pick("x-----x---x-----", "x---------x-----", "------x---x---x-"));
  const roll = swell(rand.pick(
    ROLL,
    hits({ kick: "X---X---X---X--- X---X---X---X--- X-X-X-X-X-X-X-X- ----------------", snare: "---------------- ----x-------x--- --x---x---x---x- xxxxxxxxxxxx3366" }),
    hits({ clap: "----x-------x--- ----x-------x--- --x---x---x---x- x-x-x-x-xxxx4466", tom: "x-----x-----x--- x-----x-----x--- x--x--x--x--x-x- ----------------" }),
  ), 0.65, 34);

  // ---- What scenes are made of ----
  const said = (i) => join(talk[i].line, talk[i + 1].line), under = (i) => join(low[i], low[i + 1]), walked = (i) => join(feet[i].line, feet[i + 1].line.take(14), ends[i % 2]);
  const lands = hits({ boom: "x", fall: "x" }, 32), rises = (beats, from = 0) => join(rest(from), hits({ rise: "x" }, beats - from));
  /** The next pair of sentences after one that says something else, by what is heard of it (`part`); or whichever says the least of it again. */
  const after = (i, part = (line) => line) => {
    const again = (j) => shared(part(said(i)), part(said(j))), others = Array.from({ length: home - 1 }, (_, k) => 1 + ((i + k) % (home - 1))).filter((j) => j !== i);
    return others.find((j) => again(j) < 0.5) ?? others.reduce((a, b) => (again(b) < again(a) ? b : a));
  };
  /** Eight bars of a drop: a sentence as one knows it, and the same as it has just been rewritten. */
  const drop = (i) => ({ heat: 0.86, ...throats(said(i)), low: under(i), drums: walked(i).and(crash), air: lands });
  /** All who are there, and the tune over them with what became of it. */
  const great = (i) => ({ ...drop(i), name: "all of it", heat: 1, drums: SPEECH.plate.make({}, walked(home - 1), "ride").and(crash), bed: stabs, tune: high, line: sung });
  /** Everybody is silent, and somebody counts. */
  const count = k.sparse ? { drums: hits({ rim: "X---X---" }) } : { word: COUNT }, counted = (scene) => { const s = { bars: 8, ...scene }; return into(leave(s, 2), 2, count); };
  /** A quarrel, and what of it the one says who begins, and what the other. */
  const quarrel = (i) => argued(said(i)), half = (all, is) => all.filter((e) => (e.m === all.events[0].m) === is), side = (n, is) => { const i = n ? after(0, (x) => half(argued(x), is)) : 0, line = half(quarrel(i), is); return { ...drop(i), ...throats(line), low: under(i).filter((e) => line.events.some((x) => x.at < e.at.plus(e.dur) && e.at < x.at.plus(x.dur))) }; };
  /** The sub has the tune, and a mouth has a word for each hole in it. */
  const deep = sunk(theme), aside = throats(inHoles(theme, (at, long, i) => talk[0].line.take(2).with({ m: i % 2 }))), halved = (line) => line.filter((e) => e.hit !== "snare" || e.at % 4 === 2);
  const colours = (name, ends) => travelled(chance.fork(name), theme, { mode, taste: TASTES.legend, half: "evaded", ends });

  // How far the tune has come.
  let t = 0;
  const goesOn = () => inReach(tunes[(t = Math.min(t + 1, tunes.length - 1))].line);
  /** Each scene, by how often it has been and how many bars it is given. */
  const SCENES = {
    // ---- What everybody has ----
    // Somebody talks in his sleep in the next room: it is the only word he has.
    sleep: () => counted({ name: "in its sleep", heat: 0.36, bed: pad, tune: theme, ...throats(join(rest(8), talk[0].line.take(2), rest(14), talk[0].line.take(2), rest(6))), sweep: { bed: [0.42, 0.8], tune: [0.6, 1], [one]: [0.35, 0.5] } }),
    climb: (n, bars) => {
      // (Each closes in on another line of it.)
      const tune = goesOn(), line = answered(tune), close = closing(tune.skip(8 * (n % 4)));
      if (bars === 4) return counted({ bars, heat: 0.66, bed: pad, tune: close, line, drums: stack(roll, join(rest(12), back)), air: rises(16), sweep: { bed: [0.5, 1], drums: [0.6, 1] } });
      const all = { bars: 8, heat: 0.62, bed: pad, tune: join(tune.take(16), close), line: line.take(16).lasting(32), drums: join(rest(16), roll), air: rises(32, 16), sweep: { bed: [0.65, 1], drums: [0.5, 1] } };
      // (Of seven bars it is over before anybody is ready: he has only said three.)
      return bars === 7 ? into(leave({ ...all, bars }, 1), 1, { word: COUNT.take(1) }) : counted(all);
    },
    calm: () => { const tune = goesOn(); return { heat: 0.4, bed: pad.loud(0.65), tune: tune.loud(0.9), line: answered(tune).fast(1 / 2).take(32), sweep: { bed: [0.95, 0.5] }, drums: k.sparse ? hits({ rim: "--------x-------", hat: "----x-------x-x-" }) : undefined, air: hits({ fall: "x" }, 32) }; },
    // It asks, higher each time, and there is only a clock.
    stare: () => ({ name: "nobody answers", bars: 4, heat: 0.55, ...throats(join([0, 1, 2, 4].map((up) => join(SPEECH.ask.make({}, talk[1].line.take(2), 5).up(up), rest(2))))), drums: join(hits({ rim: "--------x-------" }).loop(12), rest(4)) }),
    nothing: () => counted({ heat: 0.6, bars: 2 }),
    turned: (n) => ({ ...drop(n ? after(turn) : turn), name: ["turned about", "further than that"][n], heat: 0.92, ...(n ? { bed: stabs } : { line: answered(tunes[t].line).octave(-1) }) }),

    // ---- A quarrel ----
    asks: (n) => ({ ...side(n, true), name: ["one side of it", "it goes on"][n], ...(n && { line: answered(tunes[t].line).octave(-1) }) }),
    answers: (n) => ({ ...side(n, false), name: ["the other side", "and what it said to that"][n], bed: stabs }),
    // What they had been at all along.
    says: () => ({ name: "it was the tune", heat: 0.7, ...throats(saying(theme)), low: way.roots().map((e) => ({ ...e, dur: q(2) })), drums: hits({ kick: "X---------------", rim: "--------x-------" }), line: answered(theme) }),

    // ---- Too late ----
    stamps: () => counted({ name: "the one", bars: 4, heat: 0.6, drums: hits({ kick: "X---------------", snare: "--------x-------", hat: "x---x---x---x---" }) }),
    late: (n) => { const by = [1 / 2, 1, 3 / 2][n]; return { ...drop(n), name: ["half a beat late", "a beat late", "a beat and a half late"][n], ...throats(behind(said(n), by)), low: behind(under(n), by) }; },

    // ---- Under the floor ----
    under: () => ({ name: "under the floor", heat: 0.55, low: deep, drums: join(rest(16), hits({ rim: "--------x-------" }).loop(16)) }),
    steps: () => ({ name: "it walks", heat: 0.66, low: deep, ...aside, drums: halved(walked(0)) }),
    gathers: (n, bars) => counted({ name: "it gathers", bars: bars || 8, heat: 0.45, bed: pad, tune: goesOn(), sweep: { bed: [0.4, 0.9] }, air: rises(4 * (bars || 8)) }),
    without: () => ({ name: "no bass", heat: 0.76, tune: theme, line: answered(theme), bed: stabs, drums: halved(walked(1)).and(crash) }),
    back: (n) => ({ ...drop(n ? turn : 0), name: n ? "it walks again" : "there it is", drums: halved(walked(n ? turn : 0)) }),
    runs: () => ({ ...drop(home - 1), name: "it runs", heat: 0.94, bed: pad, drums: SPEECH.plate.make({}, halved(feet[1].line).fast(2).loop(32), "ride") }),

    // ---- Too soon ----
    sudden: () => leave({ ...drop(0), name: "nobody asked", bars: 4, drums: feet[0].line.and(crash), low: undefined }, 2),
    torn: (n) => ({ ...torn(drop([1, after(1, (x) => torn({ x }, 3).x), 3][n]), [1, 3, 5][n]), air: hits({ boom: "x" }, 32), name: ["a hole in it", "more hole than it", "hardly there"][n] }),
    // It was counted in, and here it is.
    small: () => ({ name: "this is it", bars: 7, heat: 0.3, line: join(theme.take(19), rest(9)) }),
    stop: () => ({ name: "stop", bars: 2, heat: 0.9, ...throats(talk[0].line.take(1 / 2).lasting(8)), low: low[0].take(1 / 2).lasting(8), drums: hits({ kick: "X", snare: "X" }, 8) }),

    // ---- Not here ----
    opens: () => counted({ name: "the tune", heat: 0.45, bed: pad, tune: theme, sweep: { bed: [0.5, 0.9] } }),
    elsewhere: (n) => ({ ...drop(2 * n), name: ["in the wrong key", "in another wrong key"][n], key: `${AWAY[tonic][n]} ${mode}`, tune: n ? sung : theme }),
    nearly: (n) => ({ ...drop(n ? after(2) : 2), name: ["without its tune", "and still without it"][n] }),
    stands: () => { const { way: over, tune, root } = standing(theme, { mode }); return { name: "it wants to go home", bars: 4, heat: 0.6, over, bed: over, tune, low: root, air: rises(16) }; },
    again: () => { const over = colours("again", "light"); return { ...great(home - 1), name: "in other colours", heat: 0.94, over, bed: over, tune: theme, line: undefined, ...throats(saying(theme)) }; },

    // ---- What it was all for ----
    all: () => ({
      brostep: () => ({ ...great(0), ...throats(quarrel(0)) }),
      // The word as it was at first, and the sentence it has learnt to make of it.
      riddim: () => ({ ...great(0), ...throats(join(talk[0].line, talk[home].line)), low: join(low[0], low[home]) }),
      // The sub goes on as slowly as ever, and over it all goes twice as fast.
      deep: () => ({ ...great(0), ...aside, low: deep, bed: pad, tune: theme, line: answered(theme), drums: SPEECH.plate.make({}, halved(feet[0].line).fast(2).loop(32), "open").and(crash) }),
      tearout: () => ({ ...great(home - 1), drums: SPEECH.plate.make({}, join(walked(home - 1).take(16), feet[home].line.take(8), feet[home].line.fast(2).take(6), ends[0]), "ride").and(crash) }),
      colour: () => { const over = colours("home", "home"); return { ...great(home - 1), over, bed: over, line: over.arp(1 / 2, [0, 1, 2, 1]) }; },
    })[kind](),
    ash: () => ({ heat: 0.3, bars: 4, ...{
      // Three, two.
      brostep: { bed: pad.take(8).lasting(16), tune: theme.take(8).lasting(16), word: join(rest(12), COUNT, rest(2)) },
      riddim: { ...throats(join(talk[0].line.take(4), rest(4), talk[0].line.take(2), rest(6))), word: join(rest(12), COUNT, rest(2)), sweep: { [one]: [0.6, 0.35], [two]: [0.6, 0.35] } },
      deep: { heat: 0.5, low: join(deep.take(8), deep.skip(24)), pace: [1, 0.6] },
      colour: { bed: pad, tune: join(theme.take(4), theme.skip(24).take(8), rest(4)), pace: [1, 0.55], sweep: { bed: [0.8, 0.3] } },
    }[kind] }),
  };
  /** No mouth goes under the first note of the key, and the sub not under the lowest string of a bass, 41 Hz. */
  const lifted = (scene) => {
    const here = scene.key ?? key, floor = 24 + readKey(here).tonic, lowest = { [one]: floor, [two]: floor, [three]: floor, low: 28 };
    return { ...scene, ...Object.fromEntries(Object.entries(lowest).filter(([who]) => scene[who]).map(([who, least]) => [who, notUnder(scene[who].loop(4 * scene.bars), least, { key: here, way: scene.over })])) };
  };
  const scenes = order.map((x, i) => {
    const [, name, bars] = /^(\D+)(\d*)$/.exec(x), scene = SCENES[name](order.slice(0, i).filter((y) => y.startsWith(name)).length, Number(bars));
    return lifted({ name, over: way, ...scene, bars: scene.bars ?? (Number(bars) || 8) });
  });
  return song({
    title: rand.pick("iron", "wet", "concrete", "seismic", "hollow", "velvet", "feral", "blind", "copper", "swollen", "tidal", "rusted", "carbon", "midnight", "granite", "electric", "slow", "gutter") + " " + rand.pick("mouth", "lift", "tongue", "engine", "floor", "molar", "thunder", "basement", "throat", "crane", "pressure", "turbine", "stairwell", "gospel", "jaw", "tectonics", "boiler", "tunnel", "hammer"),
    kind, bpm: rand.int(...k.bpm), swing: k.swing ?? 0.5, key,
    players: {
      drums: drums("heavy", { level: -2.5, press: 0.4 }),
      ...Object.fromEntries([one, two, three].map((w) => [w, wobble(w, { level: { deep: -2.5, wub: -3.5, tear: -7 }[w] ?? -5, sub: 0, goes: k.lips })])),
      low: sub808({ level: -9, drive: 1.2, ring: 8, grit: 0.35, duck: 0.7 }),
      tune: rand.pick(k.sparse
        ? [epiano({ level: -3 }), flute({ level: -5, octave: 4, echo: -10 }), clean({ level: -4, echo: -12 }), voice("oo", { level: -6, echo: -10 })]
        : [supersaw({ level: -6, open: 5200 }), clean({ level: -4 }), voice("ah", { level: -6 }), piano({ level: -4 }), strings("violin", { level: -6, players: 4 }), epiano({ level: -3 })]),
      line: rand.pick([bell("glass", { level: -8, echo: -10 }), musicbox({ level: -8, octave: 5, echo: -9 })]),
      bed: haze(k.bright ? "strings" : rand.pick("warm", "dark", "air"), { level: -10 }),
      word: shout("go", { level: -5, room: -10 }),
      air: sweeps({ level: -5 }),
    },
    master: { loud: 1, top: -1, room: 3, dark: 0.35, size: 1.2, echo: 0.75 },
  }, function* () { yield* scenes; });
}
