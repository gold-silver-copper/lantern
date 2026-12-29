// Trap. A tune in few, long notes; an 808 that is one blow with the kick; hats
// with holes in them. Four kinds of it, and in each everything after the first
// hook is an edit of the hook.
import { song, chords, hits, join, stack, rest, tune, answers, hats, low808, kicked, notes, RHYTHMS } from "../music/index.js";
import { bell, clean, drums, epiano, guitar, haze, musicbox, pluck, sub808, supersaw, sweeps, voice } from "../players/index.js";

const KINDS = {
  // Cold: a bell, a flat second, much air.
  atlanta: {
    bpm: [134, 146], keys: ["phrygian", "harmonic", "minor"], rhythms: RHYTHMS.sparse, busy: 0.4, slide: 0.35, drive: 2.2, middle: 5,
    ways: [chords`i | i | VI | v`, chords`i | II | i | VII`, chords`i | iv | VI | v7`, chords`i7 | VI7 | i7 | II`],
    hook: (r) => r.pick([bell("dark", { level: -2, echo: -12 }), epiano({ level: -2 }), clean({ level: -3, octave: 4 })]),
    bed: (r) => r.pick([voice("oh", { choir: true, octave: 3, level: -13 }), haze(r.pick("dark", "air"), { level: -12 })]),
  },
  // Bright and torn: everything in the red.
  rage: {
    bpm: [150, 160], keys: ["minor", "major", "lydian"], rhythms: RHYTHMS.quick, busy: 0.55, slide: 0.2, drive: 4.6, middle: 6,
    ways: [chords`VI | VII | i | i`, chords`i | VI | III | VII`, chords`IV | V | vi | I`],
    hook: () => supersaw({ level: -6, open: 8000, detune: 0.42 }),
    bed: () => haze("strings", { level: -12, attack: 0.05 }),
  },
  // The 808 is the singer: it slides, and the hats limp.
  drill: {
    bpm: [140, 145], keys: ["minor", "harmonic", "phrygian"], rhythms: RHYTHMS.broad, busy: 0.6, slide: 1, drive: 2.6, middle: 5, limp: 0.85,
    ways: [chords`i | i | VI | V`, chords`i | VI | iv | V`, chords`i | v | VI | iv`],
    hook: (r) => r.pick([pluck({ level: -4, octave: 4, bright: 0.5 }), clean({ level: -4 }), voice("oo", { level: -5, echo: -12 })]),
    bed: () => haze("dark", { level: -12 }),
  },
  // A cowbell off a worn cassette.
  phonk: {
    bpm: [126, 136], keys: ["minor", "phrygian"], rhythms: RHYTHMS.quick, busy: 0.3, slide: 0.25, drive: 6, middle: 4,
    ways: [chords`i | i | VI | VII`, chords`i | i | iv | v`, chords`i | II | i | i`],
    hook: () => bell("cow", { level: -4, octave: 4, echo: -22, wide: 0.15 }),
    bed: () => voice("ah", { choir: true, octave: 3, level: -14 }),
  },
};

const CLAPS = { straight: hits({ clap: "--------X-------" }), limp: hits({ clap: "--------X------- ------------X---" }) };
/** The last beat of so many bars torn up. */
const turned = (beat, bars = 8) => { const long = beat.loop(4 * bars); return join(long.take(4 * bars - 1), long.slice(4 * bars - 1).only("hat", "clap", "snare", "open").again(3)); };
/** The end of a line, given back an octave higher and later: what a room says after it. */
const echoed = (line) => line.filter((e) => Number(e.at) % 8 >= 4).octave(1).late(3 / 4).take(line.len);

export default function trap(rand) {
  const kind = rand.pick(Object.keys(KINDS));
  const k = KINDS[kind];
  const way = rand.pick(k.ways);
  const hook = tune(rand, way, { rhythms: k.rhythms, middle: k.middle, form: rand.pick("aaab", "abab", "aaba") });
  const fills = answers(rand, hook, way, { step: 1 / 2 });
  const low = low808(rand, { busy: k.busy, slide: k.slide });
  const lower = low808(rand.fork("verse"), { busy: k.busy * 0.6, slide: k.slide });

  const clap = kind === "drill" ? CLAPS.limp : CLAPS.straight;
  const [calm, busy] = [hats(rand, { busy: k.busy * 0.5, triplet: k.limp ?? 0 }), hats(rand, { busy: k.busy + 0.2, triplet: k.limp ? 0.5 : 0 })];
  const perc = hits({ [rand.pick("perc", "rim", "snap")]: rand.pick("------x--------- ---x------x-----", "----------x--x-- ------x---------", "---x------------ ---x---------xx-"), open: rand.pick("--------------x- ----------------", "------x--------- --------------x-") });
  const beat = (feet, top) => stack(kicked(feet), clap.loop(16), top.loop(16), perc.loop(16));
  const [first, full, thin] = [beat(low, calm), beat(low, busy), beat(lower, calm).without("open", "perc")];
  const roll = hits({ snare: "x---x---x---x--- x---x---x---x--- x-x-x-x-x-x-x-x- xxxxxxxx33334466" }).map((e) => ({ ...e, vel: 0.2 + Number(e.at) / 28 }));
  const back = hits({ crash: "x" }, 4).reverse();
  const slow = kind !== "rage" && rand.chance(0.3) ? 0.88 : 1;

  return song({
    title: rand.pick("cold", "glass", "seven", "no", "black", "pale", "late", "velvet", "chrome", "empty", "quiet", "nine", "wrong", "foreign", "marble", "double", "stolen", "neon") + " " + rand.pick("phones", "exits", "winters", "halos", "receipts", "lobby", "saints", "teeth", "pagers", "balcony", "motel", "alibi", "diamonds", "elevator", "curtains", "witness", "passports", "swimming pool", "sirens"),
    kind, bpm: Math.round(rand.int(...k.bpm) * slow), swing: rand.pick(0.5, 0.53, 0.56),
    key: `${rand.pick("c#", "d", "e", "f", "f#", "g")} ${rand.pick(k.keys)}`,
    players: {
      drums: drums("machine", { level: -3.5, press: 0.45 }),
      low: sub808({ level: -4.5, drive: k.drive, ring: rand.between(0.9, 1.7), grit: kind === "rage" || kind === "phonk" ? 1.7 : 1.15 }),
      hook: k.hook(rand),
      other: rand.pick([voice("oo", { level: -9, echo: -10 }), musicbox({ level: -8, echo: -10 }), pluck({ level: -8, octave: 4, echo: -12 })]),
      bed: k.bed(rand),
      far: guitar("lead", { level: -14, room: -8, echo: -10 }),
      word: voice(rand.pick("ah", "eh", "oh"), { level: -9, echo: -9 }),
      air: sweeps({ level: -7 }),
    },
    master: { loud: 0.5, room: 2.8, dark: 0.42, echo: 0.75, again: 0.36 },
  }, function* () {
    const ad = (at, text) => join(rest(at), notes(text));
    yield { name: "door", bars: 8, heat: 0.42, over: way, hook, bed: way, sweep: { hook: [0.42, 0.8], bed: [0.5, 0.9] }, air: join(rest(24), hits({ rise: "x" }, 8)), drums: join(rest(28), back), gap: 1 };
    yield { name: "hook", bars: 8, heat: 0.9, over: way, hook, low, drums: turned(first), bed: way, air: hits({ boom: "x" }, 32) };
    yield { name: "hook", bars: 8, heat: 1, over: way, hook, low, drums: turned(full), bed: way, other: fills, word: ad(30, "1':1/2 5:1/2 3:1>-5") };
    yield { name: "verse", bars: 8, heat: 0.66, over: way, hook: hook.filter((e) => Number(e.at) % 8 < 4), low: lower, drums: turned(thin), word: ad(15, "5:1/2 1':1/2").loop(32) };
    yield { name: "verse", bars: 8, heat: 0.76, over: way, hook: hook.up(-2), low: lower, drums: turned(stack(thin, perc.loop(16))), other: echoed(hook) };
    yield { name: "climb", bars: 4, heat: 0.55, over: way, hook: hook.take(16).up(1), bed: way, drums: stack(roll, join(rest(12), back)), air: hits({ rise: "x" }, 16), sweep: { drums: [0.45, 1], hook: [0.9, 0.5] }, gap: rand.pick(1, 1, 2) };
    yield { name: "hook", bars: 8, heat: 1, over: way, hook, low, drums: turned(full), bed: way, other: fills, far: way.roots().octave(1), air: hits({ boom: "x", fall: "x" }, 32) };
    yield { name: "alone", bars: 8, heat: 0.38, over: way, hook: hook.fast(1 / 2).take(32), bed: way, low: way.roots().map((e) => ({ ...e, vel: 0.5 })), drums: join(hits({ snap: "--------x-------" }).loop(28), back), sweep: { low: [0.3, 0.45] }, gap: 1 };
    yield { name: "last", bars: 8, heat: 1, over: way, hook: stack(hook, hook.octave(1).loud(0.55)), low, drums: turned(full), bed: way, other: fills, far: hook.octave(0), word: ad(0, "1':1/2 -:1/2 1':1 -:14").loop(32), air: hits({ boom: "x", fall: "x" }, 32) };
    yield { name: "gone", bars: 4, heat: 0.32, over: way, hook: hook.take(8).lasting(16), bed: way, sweep: { hook: [0.8, 0.3], bed: [0.9, 0.3] } };
  });
}
