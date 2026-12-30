// Dubstep. A growl learns to talk. It has one word of two beats, and one hears it say
// that in its sleep before anything has begun. Every four bars its sentence is rewritten
// by a rule: it asks, it is contradicted, it shows its teeth. The feet take up its
// habits, and the sub runs its program one scene late. Then it is turned about: the
// second drop is the first one's program with every word from its end and out of the
// other mouth, and it goes on by rules it has made for itself. At the end it is home: the
// sentence it has learnt to make, and in it the word it began with. That and the first
// sentence are folded into each other, and what the growls had been saying all along
// turns out to be the tune.
import { song, chords, hits, join, stack, rest, notes, q, readKey } from "../music/index.js";
import { ROLL, back, closing, echoes, hook, into, leave, swell } from "../music/club.js";
import { told } from "../music/cut.js";
import { SPEECH, fill, folded, lived, notUnder, tread, word } from "../music/dubstep.js";
import { growing, ownSeed } from "../music/rules.js";
import { bell, clean, drums, epiano, flute, haze, musicbox, piano, shout, strings, sub808, supersaw, sweeps, voice, wobble } from "../players/index.js";

/** Whose mouths they are, how a word of theirs falls apart, and how much of it there is. */
const KINDS = {
  // It talks.
  brostep: {
    bpm: [142, 150], one: ["yoi", "wub", "talk", "horn"], two: ["growl", "tear", "grind", "metal"], third: ["bark", "radio"], goes: "round",
    says: { teeth: 0.4, threes: 0.1, air: 0.1, wobs: [2, 3, 4, 6] }, busy: 0.25, ways: [chords`i | VI | III | VII`, chords`VI | VII | i | v`, chords`i | iv | VI | V`],
  },
  // One bark in threes.
  riddim: {
    bpm: [140, 145], one: ["bark", "hollow"], two: ["wub", "yoi", "horn", "radio"], third: ["tear", "grind"], goes: "bite",
    says: { teeth: 0.5, threes: 0.85, air: 0.1, wobs: [3, 6], flat: true }, busy: 0.2, ways: [chords`i | i | II | i`, chords`i | VI | i | VII`, chords`i | i | i | v`],
  },
  // Almost nothing, very low.
  deep: {
    bpm: [138, 141], swing: 0.56, one: ["deep", "water"], two: ["wub", "hollow", "pluck"], third: ["yoi", "talk"], goes: "round", sparse: true,
    says: { teeth: 0.1, threes: 0.1, air: 0.25, wobs: [1, 2, 3] }, busy: 0.12, ways: [chords`i7 | iv7 | i7 | v7`, chords`i9 | VI7 | iv7 | i9`, chords`i7 | i7 | II | i7`],
  },
  // Torn metal, and then nothing.
  tearout: {
    bpm: [146, 152], one: ["tear", "grind"], two: ["growl", "metal", "radio"], third: ["bark", "yoi"], goes: "bite",
    says: { teeth: 0.8, threes: 0, air: 0.2, wobs: [4, 6, 8], flat: true }, busy: 0.35, ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`, chords`i | i | II | II`],
  },
  // Chords for a bass: every wobble is a colour of the tune's.
  colour: {
    bpm: [144, 150], one: ["colour"], two: ["talk", "wub", "yoi"], third: ["growl", "horn"], goes: "round", bright: true,
    says: { teeth: 0.25, threes: 0.15, air: 0.05, wobs: [2, 3, 4] }, busy: 0.2, ways: [chords`VI | VII | i | III`, chords`IV | V | vi | iii`, chords`VI | III | VII | i`, chords`i | VII | VI | VI`],
  },
};
const CELLS = ["3/2 1/2 2", "2 1 1", "3/2 3/2 1", "1 1 2", "1/2 1/2 1 2", "3/2 1/2 1 1", "1 1/2 1/2 2", "-1 1/2 1/2 2", "1 1 1 1", "3/2 1/2 1/2 3/2", "3/4 3/4 1/2 2"];
const SPARSE = ["3/2 1/2 1 -1", "1 1 1 -1", "-1 1/2 1/2 1 -1", "3/4 3/4 1 -3/2", "1 1/2 1/2 -2", "1/2 1 1 -3/2"];
/** Lives a song may have. `?` is done by some and left out by others; a number is how many bars it lasts. */
const LIVES = {
  "word by word": "fog climb drop drop calm? drop climb4 turned turned remembers? fold sings ash",
  "not where it was promised": "fog climb feint drop drop bare turned climb4? turned remembers fold sings ash",
  "in the middle of a sentence": "fog4 climb4 drop bare drop drop? calm climb4 turned turned remembers? fold sings ash",
  "the sub knew": "bare fog climb drop drop calm4? feint turned turned bare fold sings ash",
  "it takes it back": "fog climb drop drop remembers calm climb4 turned turned turned? fold sings ash",
  "it argues": "fog climb4? feint drop calm4 drop drop climb4 turned feint turned fold sings ash",
  "straight to it": "climb drop drop calm drop4 bare turned4 turned climb4 turned fold ash",
  "from out of nothing": "bare climb4 drop bare drop calm4? climb4 drop turned remembers4? turned sings fold ash",
  "two parts of one song": "fog4 climb drop drop drop4 calm feint turned turned4 turned remembers? fold4 sings ash",
};
/** What comes down hard. */
const HOT = /drop|turned|fold|sings|feint/;
const CRIES = ["1:1/2@come 1:1/2@on", "1:1/2@go 1:1/2@go", "1:1@bass", "1:1/2@fire 1:1/2@fire", "1:1/3@what 1:1/3@what 1:1/3@what", "1:1/2@drop 3:1/2@low"];

/** What a song is made of before it begins, and all that will become of it. */
export function material(rand) {
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind], life = [...told(LIVES[rand.pick(Object.keys(LIVES))], rand)].map((x) => ({ name: x.replace(/\d+$/, ""), bars: Number(/\d*$/.exec(x)[0]) })), often = (...names) => life.filter((s) => names.includes(s.name)).length;
  const mode = k.bright ? rand.pick("minor", "major", "lydian") : rand.pick("minor", "phrygian", "minor", "harmonic");
  const { hook: tune, way } = hook(rand, k.ways, { cells: k.sparse ? SPARSE : CELLS, plan: rand.pick("abacabph", "aeabaeph", "aiaeaiph", "abahpbah", "aabpaabh", "paeapaeh", "aiapbbih", "oaieoaph"), key: mode });
  const text = ownSeed(rand, ["talk", "talk, once it has turned about"], () => word(rand, k.says)), beat = ownSeed(rand, ["feet"], () => tread(rand, k));
  return { kind, k, mode, life, tune, way, text, ...lived(growing(rand), { text, beat, tune, way, flat: k.says.flat, drops: often("drop"), turns: often("turned"), tunes: Math.max(3, often("climb", "calm", "bare") + 1) }) };
}

export default function dubstep(chance) {
  const { kind, k, mode, life, tune: theme, way, talk, feet, low, tunes, turn } = material(chance), rand = chance.fork("stage");
  const [one, two, three] = [rand.pick(k.one), rand.pick(k.two), rand.pick(k.third)], last = talk.length - 1;
  const key = `${rand.pick("f", "f#", "g", "g#", "a")} ${mode}`, { tonic } = readKey(key);
  /** A sentence, to each mouth what is his. */
  const throats = (line) => Object.fromEntries([one, two, three].map((who, m) => [who, line.filter((e) => e.m === m)]));
  // Under a note that is held there is room for an answer too.
  const answered = (tune) => echoes(tune.map((e) => (e.dur > 1 ? { ...e, dur: q(1) } : e)));
  // (Whoever has it is never sent where he has no voice.)
  const inReach = (line) => line.map((e) => ({ ...e, degree: e.degree > 11 ? e.degree - 7 : e.degree < -2 ? e.degree + 7 : e.degree }));
  const became = inReach(tunes.at(-1).line), sung = SPEECH.fits.make({ way }, became), ends = [fill(rand), fill(rand)], crash = hits({ crash: "X" }, 32);
  const cry = notes(rand.pick(CRIES)).with({ vel: 0.95 }), stabs = way.struck(rand.pick("x-----x---x-----", "x---------x-----", "------x---x---x-"));

  /** Eight bars: a sentence as one knows it, and the same as it has just been rewritten. */
  const said = (i, n) => ({
    ...throats(join(talk[i].line, talk[i + 1].line)), low: join(low[i], low[i + 1]),
    drums: join(feet[i].line, feet[i + 1].line.take(14), ends[n % 2]).and(crash), heat: 1, air: hits({ boom: "x", fall: "x" }, 32),
  });
  const roll = swell(rand.pick(
    ROLL,
    hits({ kick: "X---X---X---X--- X---X---X---X--- X-X-X-X-X-X-X-X- ----------------", snare: "---------------- ----x-------x--- --x---x---x---x- xxxxxxxxxxxx3366" }),
    hits({ clap: "----x-------x--- ----x-------x--- --x---x---x---x- x-x-x-x-xxxx4466", tom: "x-----x-----x--- x-----x-----x--- x--x--x--x--x-x- ----------------" }),
  ), 0.65, 34);

  // How far the tune has come, and the mouth.
  let [t, i] = [0, 0];
  const goesOn = () => inReach(tunes[(t = Math.min(t + 1, tunes.length - 1))].line);
  const SCENES = {
    // Somebody talks in his sleep in the next room: it is the only word he has.
    fog: () => ({ heat: 0.36, bed: way, tune: theme, ...throats(join(rest(8), talk[0].line.take(2), rest(14), talk[0].line.take(2), rest(6))), sweep: { bed: [0.42, 0.8], tune: [0.5, 1], [one]: [0.35, 0.5] }, air: join(rest(24), hits({ rise: "x" }, 8)) }),
    climb: (n) => {
      const tune = goesOn();
      return n
        ? { bars: 4, heat: 0.7, bed: way, tune: closing(tune), line: answered(tune), drums: stack(roll, join(rest(12), back)), air: hits({ rise: "x" }, 16), sweep: { bed: [0.5, 1], drums: [0.6, 1] } }
        : { heat: 0.62, bed: way, tune: join(tune.take(16), closing(tune)), line: answered(tune).take(16).lasting(32), drums: join(rest(16), roll), air: join(rest(16), hits({ rise: "x" }, 16)), sweep: { bed: [0.65, 1], drums: [0.5, 1] } };
    },
    drop: (n) => ({ ...said(i++, n), ...(n && { bed: stabs, line: answered(tunes[t].line).octave(-1) }) }),
    // (The first sentence of the second half is the last one of the first, turned about.)
    turned: (n) => { if (!n) i = turn; return { ...said(i++, n), name: "turned about", ...(n && { line: answered(tunes[t].line).octave(-1) }) }; },
    calm: () => { const tune = goesOn(); return { heat: 0.4, bed: way.loud(0.65), tune: tune.loud(0.9), line: answered(tune).fast(1 / 2).take(32), sweep: { bed: [0.95, 0.5] }, drums: k.sparse ? hits({ rim: "--------x-------", hat: "----x-------x-x-" }) : undefined, air: hits({ fall: "x" }, 32) }; },
    // The sub by itself says how the tune goes.
    bare: () => { const tune = goesOn(); return { bars: 4, heat: 0.5, low: tune.take(16).map((e, j, all) => ({ ...e, slide: j + 1 < all.length, means: undefined })), drums: hits({ rim: "--------x-------", hat: "x-----x-----x---" }), line: join(rest(8), answered(tune).slice(8, 16)) }; },
    feint: () => rand.pick([
      [{ name: "too slow", bars: 2, heat: 0.92, pace: 0.5, ...throats(talk[i].line.take(8)), low: low[i].take(8), drums: feet[0].line.take(8) }, { name: "breath", bars: 1, heat: 0.6, drums: hits({ snare: "x-x-x-x-xxxx----" }), word: join(rest(3), cry) }],
      [{ name: "hush", bars: 2, heat: 0.45, tune: theme.take(8), drums: join(rest(4), hits({ rim: "x---x---x-x-----" })), word: join(rest(7), cry) }],
      [{ name: "drop", bars: 2, ...said(i, 0), air: hits({ boom: "x" }, 8) }, { name: "rewind", bars: 1, heat: 0.7, drums: feet[i].line.take(4).fast(2).reverse().lasting(4), word: join(rest(2), notes`1:1@rewind`, rest(1)) }],
    ]),
    // All it ever said, a word of each, the last first, until it is where it was in its sleep.
    remembers: () => { const wordOf = (all) => join(Array.from({ length: 8 }, (_, j) => all[Math.round((i * (7 - j)) / 7)]).map((x) => (x.line ?? x).take(2))); return { bars: 4, heat: 0.72, ...throats(wordOf(talk)), low: wordOf(low), drums: hits({ kick: "X---------------", hat: "x---x---x---x---" }), sweep: { drums: [1, 0.5], [one]: [1, 0.55], [two]: [1, 0.55] } }; },
    // The first sentence and the last in one, in turns that get shorter; and over it the tune with what became of it.
    fold: () => ({
      name: "all of it", heat: 1, ...throats(folded(talk[0].line, talk[last].line, talk[last].line.take(2).with({ m: 2 }))), low: folded(low[0], low[last], low[0].take(2)),
      drums: folded(feet[0].line, feet[last].line, ends[0]).and(crash), bed: stabs, tune: theme.octave(k.sparse ? 0 : 1), line: sung, air: hits({ boom: "x", fall: "x" }, 32),
    }),
    // What it had been saying all along.
    sings: () => ({
      name: "it was the tune", heat: 1, ...throats(SPEECH.hears.make({}, talk[last].line.loop(32), theme)), low: low[last].map((e) => ({ ...e, over: true, degree: 1 })),
      drums: join(feet[last].line, feet[last].line.take(14), ends[1]).and(crash), bed: stabs, tune: theme.octave(k.sparse ? 0 : 1), line: sung, air: hits({ boom: "x" }, 32),
    }),
    ash: () => ({ bars: 4, heat: 0.3, bed: way, tune: theme.take(8).lasting(16), sweep: { bed: [0.8, 0.3], [one]: [0.5, 0.3] }, ...rand.pick([{}, throats(join(rest(12), talk[0].line.take(2), rest(2))), { pace: [1, 0.55], tune: join(theme.take(4), theme.skip(24).take(8), rest(4)) }]) }),
  };

  // Before a drop there is less than nothing: a word, a hole, the tune's own end, or the growl that asks.
  const LETS = {
    hole: (s) => leave(s, rand.pick(1, 2)),
    cry: (s) => into(leave(s, 1), 1, { word: cry }),
    tune: (s) => leave(s, 2, "tune", "line"),
    asks: (s) => into(leave(s, 4), 4, { [two]: join(rest(2), SPEECH.ask.make({}, talk[i].line.take(2), 7)), low: rest(4) }),
    stutter: (s) => into(leave(s, 2), 2, { drums: feet[i].line.take(1 / 2).loop(1).fast(2).loop(2) }),
  };
  /** Once in some songs somebody counts it in: three, two; and one is never said. */
  const count = (s) => into(leave(s, 4), 4, { word: notes`1:1@three 1:1@two -:2` });
  let counts = rand.fork("word").chance(0.35);
  /** No mouth goes under the first note of the key, and the sub not under the lowest string of a bass, 41 Hz. */
  const lifted = (scene) => ({ ...scene, ...Object.fromEntries([[one, 24 + tonic], [two, 24 + tonic], [three, 24 + tonic], ["low", 28]].filter(([who]) => scene[who]).map(([who, lowest]) => [who, notUnder(scene[who].loop(4 * scene.bars), lowest, { key, way: scene.over })])) });
  return song({
    title: rand.pick("iron", "wet", "concrete", "seismic", "hollow", "velvet", "feral", "blind", "copper", "swollen", "tidal", "rusted", "carbon", "midnight", "granite", "electric", "slow", "gutter") + " " + rand.pick("mouth", "lift", "tongue", "engine", "floor", "molar", "thunder", "basement", "throat", "crane", "pressure", "turbine", "stairwell", "gospel", "jaw", "tectonics", "boiler", "tunnel", "hammer"),
    kind, bpm: rand.int(...k.bpm), swing: k.swing ?? 0.5, key,
    players: {
      drums: drums("heavy", { level: -2.5, press: 0.4 }),
      ...Object.fromEntries([one, two, three].map((w) => [w, wobble(w, { level: { deep: -2.5, wub: -3.5, tear: -7 }[w] ?? -5, sub: 0, goes: k.goes })])),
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
  }, function* () {
    let past = "";
    for (const [n, { name, bars }] of life.entries()) {
      const before = life.slice(0, n).filter((s) => s.name === name).length, next = life[n + 1]?.name ?? "";
      const made = [SCENES[name](before)].flat().map((s) => ({ name, over: way, ...s, bars: bars || s.bars || 8 })), scene = made.pop();
      yield* made.map(lifted);
      if (!HOT.test(next) || name === "feint" || HOT.test(name)) { yield lifted(scene); continue; }
      past = rand.pick(Object.keys(LETS).filter((x) => x !== past && (x !== "tune" || scene.tune)));
      yield lifted((counts ? count : LETS[past])(scene));
      counts = false;
    }
  });
}
