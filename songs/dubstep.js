// Dubstep. Half time, a sub on the one, and over it a growl that learns to talk. It has one
// word of two beats, and says it in its sleep before anything has begun. In every drop its
// sentence is rewritten by a rule: it asks, it is contradicted, it shows its teeth; and the
// feet take up its habits. The second half is the first one's program turned about. In the
// greatest drop the sentence it began with is answered by the one it has learnt to make, with
// the tune over them; and then the growls have the tune's own notes.
import { best, song, chords, hits, join, stack, rest, notes, q, readKey } from "../music/index.js";
import { ROLL, back, closing, echoes, hook, into, leave, swell } from "../music/club.js";
import { told } from "../music/cut.js";
import { SPEECH, fill, lived, notUnder, rootless, shared, sunk, tread, word } from "../music/dubstep.js";
import { TASTES, travelled } from "../music/harmony.js";
import { growing, ownSeed } from "../music/rules.js";
import { bell, clean, drums, epiano, flute, haze, musicbox, piano, shout, strings, sub808, supersaw, sweeps, voice, wobble } from "../players/index.js";

/** Whose mouths they are, how a word of theirs falls apart, and how much of it there is. `goes` are ways a song may go, scene by scene: one with a `?` is left out by some, a number is how many bars it lasts. */
const KINDS = {
  // It talks.
  brostep: {
    goes: [
      "sleep climb drop drop calm drop climb4 turned turned all says ash",
      "sleep climb4 drop drop climb4? drop calm climb4 turned all says turned ash",
      "sleep climb4 drop drop climb4? drop calm climb turned turned all says ash",
    ],
    bpm: [142, 150], one: ["yoi", "wub", "talk", "horn"], two: ["growl", "tear", "grind", "metal"], third: ["bark", "radio"], lips: "round",
    says: { teeth: 0.4, threes: 0.1, air: 0.1, wobs: [2, 3, 4, 6] }, busy: 0.25, ways: [chords`i | VI | III | VII`, chords`VI | VII | i | v`, chords`i | iv | VI | V`],
  },
  // One bark in threes.
  riddim: {
    goes: [
      "stamps sleep climb4 drop drop calm climb4? drop climb4 turned turned all says ash",
      "sleep climb4 drop drop drop calm climb turned all turned says ash",
      "stamps? sleep climb4 drop drop drop calm4 climb4 turned turned all says stop",
    ],
    bpm: [140, 145], one: ["bark", "hollow"], two: ["wub", "yoi", "horn", "radio"], third: ["tear", "grind"], lips: "bite",
    says: { teeth: 0.5, threes: 0.85, air: 0.1, wobs: [3, 6], flat: true }, busy: 0.2, ways: [chords`i | i | II | i`, chords`i | VI | i | VII`, chords`i | i | i | v`],
  },
  // Almost nothing, very low.
  deep: {
    goes: [
      "under4 climb4 drop drop calm4 climb4? drop turned turned all says ash",
      "under4 climb4 drop drop drop calm4 climb4 turned all says turned ash",
      "under4 climb4 drop drop calm4 climb4 drop turned turned all says ash",
    ],
    bpm: [138, 141], swing: 0.56, one: ["deep", "water"], two: ["wub", "hollow", "pluck"], third: ["yoi", "talk"], lips: "round", sparse: true,
    says: { teeth: 0.1, threes: 0.1, air: 0.25, wobs: [1, 3 / 2, 2, 3] }, busy: 0.12, ways: [chords`i7 | iv7 | i7 | v7`, chords`i9 | VI7 | iv7 | i9`, chords`i7 | i7 | II | i7`],
  },
  // Torn metal, and then nothing.
  tearout: {
    goes: [
      "sudden sleep climb4 drop drop calm climb4 drop turned turned all says stop",
      "sudden sleep climb4 drop drop climb4? drop calm4 climb4 turned all says turned stop",
      "sudden sleep climb4 drop drop climb4? drop calm climb turned turned all says stop",
    ],
    bpm: [146, 152], one: ["tear", "grind"], two: ["growl", "metal", "radio"], third: ["bark", "yoi"], lips: "bite",
    says: { teeth: 0.8, threes: 0, air: 0.2, wobs: [4, 6, 8], flat: true }, busy: 0.35, ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`, chords`i | i | II | II`],
  },
  // Chords for a bass: every wobble is a colour of the tune's.
  colour: {
    goes: [
      "opens climb drop drop calm climb4? drop climb4 turned turned all again ash",
      "opens climb4 drop drop drop calm climb4 turned all again turned ash",
      "opens climb4 drop drop drop calm4 climb4 turned turned all again ash",
    ],
    bpm: [144, 150], one: ["colour"], two: ["talk", "wub", "yoi"], third: ["growl", "horn"], lips: "round", bright: true,
    says: { teeth: 0.25, threes: 0.15, air: 0.05, wobs: [2, 3, 4] }, busy: 0.2, ways: [chords`VI | VII | i | III`, chords`IV | V | vi | iii`, chords`VI | III | VII | i`, chords`i | VII | VI | VI`],
  },
};
const CELLS = ["3/2 1/2 2", "2 1 1", "3/2 3/2 1", "1 1 2", "1/2 1/2 1 2", "3/2 1/2 1 1", "1 1/2 1/2 2", "-1 1/2 1/2 2", "1 1 1 1", "3/2 1/2 1/2 3/2", "3/4 3/4 1/2 2"];
const SPARSE = ["3/2 1/2 1 -1", "1 1 1 -1", "-1 1/2 1/2 1 -1", "3/4 3/4 1 -3/2", "1 1/2 1/2 -2", "1/2 1 1 -3/2"];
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

  const said = (i) => join(talk[i].line, talk[i + 1].line), under = (i) => join(low[i], low[i + 1]), walked = (i) => join(feet[i].line, feet[i + 1].line.take(14), ends[i % 2]);
  let last = null, unsaid = Array.from({ length: home - 1 }, (_, i) => i);
  /** The next sentence of a half that says something else than the one before; or whichever says the least of it again. */
  const next = (from, to) => {
    const again = (i) => (last === null ? 0 : shared(said(last), said(i))), left = unsaid.filter((i) => i >= from && i < to);
    last = left.find((i) => again(i) < 0.5) ?? left.reduce((a, b) => (again(b) < again(a) ? b : a));
    unsaid = unsaid.filter((i) => i !== last);
    return last;
  };
  /** Eight bars of all that a drop is: a sentence as one knows it, and the same as it has just been rewritten. */
  const drop = (i) => ({ heat: 1, ...throats(said(i)), low: under(i), drums: walked(i).and(crash), air: hits({ boom: "x", fall: "x" }, 32) });
  const topped = (i) => ({ ...drop(i), bed: stabs, tune: high, line: sung });
  let t = 0;
  /** The tune, one step further than it was; and what answers it as it is. */
  const goesOn = () => inReach(tunes[(t = Math.min(t + 1, tunes.length - 1))].line), answers = () => answered(tunes[t].line).octave(-1);
  // How a climb goes over: all of it runs into the drop, or all but the roll and the riser hold their breath for a beat. In some songs the first is counted in.
  const lets = rand.fork("lets").shuffle([(s) => s, (s) => leave(s, 1, "drums")]);
  if (rand.fork("word").chance(0.35)) lets.unshift((s) => into(leave(s, 2, "drums"), 2, { word: notes`1:1@three 1:1@two` }));
  /** Each scene, by how often it has been and how many bars it is given. */
  const SCENES = {
    // Somebody talks in his sleep in the next room: it is the only word he has.
    sleep: () => ({ name: "in its sleep", heat: 0.36, bed: pad, tune: theme, ...throats(join(rest(8), talk[0].line.take(2), rest(14), talk[0].line.take(2), rest(6))), sweep: { bed: [0.42, 0.8], tune: [0.6, 1], [one]: [0.35, 0.5] } }),
    opens: () => ({ name: "the tune", heat: 0.45, bed: pad, tune: theme, sweep: { bed: [0.5, 0.9] } }),
    // The sub by itself says how the tune goes.
    under: () => ({ name: "under the floor", heat: 0.55, low: sunk(theme), drums: hits({ rim: "--------x-------" }) }),
    stamps: () => ({ name: "feet", bars: 4, heat: 0.6, drums: hits({ kick: "X---------------", snare: "--------x-------", hat: "x---x---x---x---" }) }),
    sudden: () => leave({ ...drop(0), name: "nobody asked", bars: 4, drums: feet[0].line.and(crash) }, 1),
    climb: (n, bars) => {
      const tune = goesOn(), line = answered(tune), close = closing(tune.skip(8 * (n % 4)));
      return lets[n % lets.length](bars === 4
        ? { bars, heat: 0.7, bed: pad, tune: close, line, drums: stack(roll, join(rest(12), back)), air: hits({ rise: "x" }, 16), sweep: { bed: [0.5, 1], drums: [0.6, 1] } }
        : { bars: 8, heat: 0.62, bed: pad, tune: join(tune.take(16), close), line: line.take(16).lasting(32), drums: join(rest(16), roll), air: join(rest(16), hits({ rise: "x" }, 16)), sweep: { bed: [0.65, 1], drums: [0.5, 1] } });
    },
    // The first is bare, over the second is the tune, and in the third somebody answers it.
    drop: (n) => ({ ...drop(next(0, turn)), ...[{}, { bed: stabs, tune: theme }, { bed: stabs, line: answers() }][n] }),
    calm: () => { const tune = goesOn(); return { heat: 0.4, bed: pad.loud(0.65), tune: tune.loud(0.9), line: answered(tune).fast(1 / 2).take(32), sweep: { bed: [0.95, 0.5] }, drums: k.sparse ? hits({ rim: "--------x-------", hat: "----x-------x-x-" }) : undefined, air: hits({ fall: "x" }, 32) }; },
    turned: (n) => ({ ...drop(next(turn, home - 1)), name: ["turned about", "further than that"][n], line: answers(), ...(n && { bed: stabs }) }),
    // The sentence it began with, and the one it has learnt to make of it.
    all: () => ({ ...topped(home - 1), name: "all of it", ...throats(join(talk[0].line, talk[home].line)), low: join(low[0], low[home]), drums: SPEECH.plate.make({}, walked(home - 1), "ride").and(crash) }),
    // What it had been saying all along.
    says: () => ({ ...topped(home - 1), name: "it was the tune", ...throats(SPEECH.hears.make({}, talk[home].line.loop(32), theme)), low: low[home].map((e) => ({ ...e, over: true, degree: 1 })) }),
    // And that over chords it has not had yet, none of which turns a note of it. (Where there are hardly any, it is over its own.)
    again: () => {
      const luck = chance.fork("again"), usual = way.loop(32).bars(), other = (x) => x.bars().filter((b, i) => b.events[0].turns || b.events[0].chord.join() !== usual[i].events[0].chord.join()).length;
      const over = best(6, () => travelled(luck, theme, { mode, taste: TASTES.legend, half: "evaded" }), other);
      return { ...SCENES.says(), ...(other(over) >= 4 && { name: "in other colours", over, bed: over, line: answered(theme) }) };
    },
    ash: () => ({ bars: 4, heat: 0.3, bed: pad, tune: theme.take(8).lasting(16), sweep: { bed: [0.8, 0.3], [one]: [0.5, 0.3] }, ...{
      riddim: throats(join(rest(12), talk[0].line.take(2), rest(2))),
      deep: { pace: [1, 0.55] },
      colour: { pace: [1, 0.55], tune: join(theme.take(4), theme.skip(24).take(8), rest(4)) },
    }[kind] }),
    stop: () => ({ bars: 2, heat: 0.9, ...throats(talk[0].line.take(1 / 2).lasting(8)), low: low[0].take(1 / 2).lasting(8), drums: hits({ kick: "X", snare: "X" }, 8) }),
  };
  /** No mouth goes under the first note of the key, and the sub not under the lowest string of a bass, 41 Hz. */
  const floor = 24 + readKey(key).tonic, lowest = { [one]: floor, [two]: floor, [three]: floor, low: 28 };
  const lifted = (scene) => ({ ...scene, ...Object.fromEntries(Object.entries(lowest).filter(([who]) => scene[who]).map(([who, least]) => [who, notUnder(scene[who].loop(4 * scene.bars), least, { key, way: scene.over })])) });
  const scenes = order.map((x, i) => {
    const [, name, bars] = /^(\D+)(\d*)$/.exec(x), scene = SCENES[name](order.slice(0, i).filter((y) => y.startsWith(name)).length, Number(bars));
    return lifted({ name, over: way, ...scene, bars: Number(bars) || scene.bars || 8 });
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
