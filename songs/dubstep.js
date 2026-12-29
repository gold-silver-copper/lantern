// Dubstep. Two throats share one line and never sound together: one says a
// thing, asks it, and says how it ends; the other answers in the room it
// leaves; a third barks. The second drop says the first one's words back to
// front, in the other's mouth, over other feet. Five kinds, each with orders
// of its own, and once in most songs the drop is not where it was promised.
import { song, chords, hits, join, stack, rest, notes, q } from "../music/index.js";
import { ROLL, back, closing, echoes, hook, into, leave, staged, swell, talk } from "../music/club.js";
import { bell, clean, drums, epiano, flute, haze, musicbox, piano, shout, strings, sub808, supersaw, sweeps, voice, wobble } from "../players/index.js";

// ---- What a growl can say in two beats ----
const SAYS = {
  // It goes on.
  go: ["^1:1*2 ^1:1/2@bite ^1:1/2@bite", "^1:3/2*3 ^1':1/2@bite", "^1:1/2@bite ^1:1*4 ^3:1/2@fall", "^1:1/2@rise ^1:1/2@bite ^1:1*6", "^1:3/4@fall ^1:3/4@fall ^5,:1/2@bite", "^1:1/4@bite ^1:1/4@bite ^1:1/2*6 ^1:1@fall", "^1:1*2~ ^3:1/2*4~ ^1:1/2*8"],
  // Its voice goes up.
  ask: ["^1:1*4 ^5:1@rise>5", "^1:1/2@bite ^1:3/2@rise>7", "^1:1/2@bite ^3:1/2@bite ^5:1@rise", "^1:1/2*2 ^1:1/2*4 ^1:1*8>12", "^1:3/4@fall ^3:3/4@fall ^5:1/2@rise"],
  // It comes down, and that is that.
  tell: ["^1':2*4>-12", "^1':1/2@bite ^1:3/2*2>-7", "^5:1/2@bite ^3:1/2@bite ^1:1*3>-5", "^1':1*6~ ^1:1*3", "^5:3/4@fall ^3:3/4@fall ^1:1/2@bite"],
  // Teeth.
  cut: ["^1:1/4@bite ^1:1/4@bite -:1/4 ^1:1/4@bite ^1:1/2@bite ^1':1/2@fall", "^1:1/4@bite -:1/4 ^1:1/4@bite ^1:1/4@bite ^1:1*8", "^1:1/2@bite ^1:1/4@bite ^1:1/4@bite ^3:1/2@bite ^1:1/2@fall", "^1:1/4@bite ^1:1/4@bite ^1:1/4@bite ^1:1/4@bite ^1:1*6>-5", "^1:3/8@bite ^1:3/8@bite ^1:1/4@bite ^1':1/2@bite ^1:1/2@bite"],
  // In threes.
  gallop: ["^1:2/3@bite ^1:2/3@bite ^1:2/3@bite", "^1:1/3@bite ^1:1/3@bite ^1:1/3@bite ^1:1*3", "^1:2/3@fall ^1:1/3@bite ^1:2/3@fall ^1':1/3@bite", "^1:1*3 ^3:1/3@bite ^3:1/3@bite ^1:1/3@bite", "^1:1/3@bite ^1':1/3@bite ^1:1/3@bite ^1:2/3@fall ^1:1/3@bite"],
  // Its mouth hardly moves.
  hum: ["^1:2*1", "^1:2*2", "^1:3/2*2 ^3:1/2~", "^1:1*3 ^1:1*2", "^1:3/2*3 ^5,:1/2", "^1:1*2~ ^2:1*2"],
  gap: ["^1:1/2@bite -:3/2", "-:1/2 ^1:1/2@bite -:1/2 ^1:1/2@fall", "-:1 ^1:1@rise", "^1:1@fall -:1", "-:3/4 ^1:3/4@fall ^3:1/2@bite"],
};

// ---- How a drop is built: who has which beats, and what the feet do ----
// `A` and `D` go on, `B` asks, `C` tells; `x` and `y` answer, `z` has the last word.
const DROPS = {
  talk: { beats: 2, feet: "half", says: ["AxAy AxB! AxAy DzC-", "AAxy ABx! AAxy DCz-", "AxBy A!Cz AxBy DDC-", "ADBx ADCy ADBx !!C-", "AxxB AyyC AxxB A!z-"] },
  // Bar for bar, twice as quick.
  quick: { beats: 1, feet: "half", says: ["AxAxAyBz AxAxDyC! AxAxAyBz xxDDCC!-", "AAxxBBzz AAyyCC!! AAxxBBzz AxAyAxC-", "AxDyAxB! AxDyAxCz AxDyAxB! AADDCC--"] },
  // One word, over and over, and everybody nods.
  chant: { beats: 2, feet: "nod", says: ["AAAx AAAB AAAx AAC-", "AAAA AAAx AAAA Dx!-", "AxAA AxAB AxAA AyC!", "AAxA AAyA AAxA AAC!"] },
  // Four bars of one of them; then the other says what it thinks of that.
  turns: { beats: 2, feet: "half", says: ["AABA DAC- xxyx yxz!", "ADAB ADC! xyxy xyz-", "A-AB A-DC x-xy x-z!"] },
  // The snare comes twice as often.
  double: { beats: 2, feet: "double", says: ["ABxy ABz! ABxy DCz-", "AAxx BByy AAxx C!z-", "AxAy BxCz AxAy B!C-"] },
  // Somebody has let the horses in.
  gallop: { beats: 2, feet: "threes", says: ["AAxB AAyC AAxB DxC-", "AxAx AxB! AxAx DyC-"] },
  // The growl has the tune.
  sings: { feet: "four" },
};

const KINDS = {
  // It talks.
  brostep: {
    bpm: [142, 150], swing: 0.5, one: ["yoi", "wub", "talk", "horn"], two: ["growl", "tear", "grind", "metal"], third: ["bark", "radio"], go: ["go", "cut"], reply: ["cut", "go"], goes: "round",
    pairs: ["talk quick", "talk sings", "turns double", "talk gallop", "quick talk"], beats: ["X---------x-----", "X-----x-------x-", "X--x------x-----"],
    ways: [chords`i | VI | III | VII`, chords`VI | VII | i | v`, chords`i | iv | VI | V`],
    orders: [
      "fog climb drop drop calm climb turned turned both ash",
      "fog4 climb slowly drop drop calm climb turned both both ash",
      "climb drop drop4 calm4 turned calm climb hush drop turned both ash",
      "fog climb drop bare turned calm climb slowly both turned both ash",
      "fog climb drop turned4 calm drop4 turned4 climb both both ash",
    ],
  },
  // One bark in threes.
  riddim: {
    bpm: [140, 145], swing: 0.5, one: ["bark", "hollow"], two: ["wub", "yoi", "horn", "radio"], third: ["tear", "grind"], go: ["gallop"], reply: ["gallop", "gap"], goes: "bite", flat: true,
    pairs: ["chant gallop", "chant quick", "chant double", "gallop chant"], beats: ["X-----X---X-----", "X---------X---X-", "X--X------X-----"],
    ways: [chords`i | i | II | i`, chords`i | VI | i | VII`, chords`i | i | i | v`],
    orders: [
      "fog climb drop drop bare turned turned calm climb both both ash",
      "fog drop drop drop4 bare climb hush turned turned both ash",
      "fog4 bare drop drop calm climb slowly turned turned bare both ash",
      "fog climb rewind drop drop calm climb turned both ash",
      "bare climb drop turned drop turned calm4 climb both both ash",
    ],
  },
  // Almost nothing, very low.
  deep: {
    bpm: [138, 141], swing: 0.56, one: ["deep", "water"], two: ["wub", "hollow", "pluck"], third: ["yoi", "talk"], go: ["hum"], reply: ["gap", "hum"], goes: "round", sparse: true,
    pairs: ["turns talk", "talk chant", "chant turns", "turns gallop"], beats: ["X-----x---------", "X---------x--x--", "X--x---------x--", "X-------------x-"],
    ways: [chords`i7 | iv7 | i7 | v7`, chords`i9 | VI7 | iv7 | i9`, chords`i7 | i7 | II | i7`],
    orders: [
      "fog drop drop calm bare turned turned both ash",
      "fog climb rewind drop drop calm bare turned both ash",
      "bare fog drop bare drop calm drop climb turned both ash",
      "fog bare drop rewind drop drop calm turned both ash",
      "bare drop calm drop fog bare turned turned both ash",
    ],
  },
  // Torn metal, and then nothing.
  tearout: {
    bpm: [146, 152], swing: 0.5, one: ["tear", "grind"], two: ["growl", "metal", "radio"], third: ["bark", "yoi"], go: ["cut"], reply: ["cut", "gap"], goes: "bite", flat: true, hard: true,
    pairs: ["quick double", "talk quick", "turns gallop", "quick turns"], beats: ["X--X--X---X-----", "X-X-------X--X--", "X-----XX--X-----"],
    ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`, chords`i | i | II | II`],
    orders: [
      "climb drop drop bare climb turned turned calm climb both both ash",
      "fog4 climb hush drop drop bare turned calm climb turned both ash",
      "fog climb drop drop4 calm climb slowly turned turned both ash",
      "climb rewind drop drop calm climb turned both both ash",
      "fog climb drop4 bare drop4 bare drop calm climb turned both ash",
    ],
  },
  // Chords for a bass: every wobble is a colour of the tune's.
  colour: {
    bpm: [144, 150], swing: 0.5, one: ["colour"], two: ["talk", "wub", "yoi"], third: ["growl", "horn"], go: ["go", "hum"], reply: ["go", "gallop"], goes: "round", bright: true,
    pairs: ["sings talk", "talk sings", "turns sings", "sings double"], beats: ["X---------x-----", "X--x------x---x-"],
    ways: [chords`VI | VII | i | III`, chords`IV | V | vi | iii`, chords`VI | III | VII | i`, chords`i | VII | VI | VI`],
    orders: [
      "fog climb drop drop calm climb turned turned both ash",
      "calm climb drop calm4 bare climb turned turned both both ash",
      "climb drop drop calm climb hush turned both both ash",
      "fog bare climb drop calm turned calm4 climb both both ash",
      "fog drop4 calm climb drop turned bare climb turned both ash",
    ],
  },
};
const CELLS = ["3/2 1/2 2", "2 1 1", "3/2 3/2 1", "1 1 2", "1/2 1/2 1 2", "3/2 1/2 1 1", "1 1/2 1/2 2", "-1 1/2 1/2 2", "1 1 1 1", "3/2 1/2 1/2 3/2", "3/4 3/4 1/2 2"];
const SPARSE = ["3/2 1/2 1 -1", "1 1 1 -1", "-1 1/2 1/2 1 -1", "3/4 3/4 1 -3/2", "1 1/2 1/2 -2", "1/2 1 1 -3/2"];

// ---- Feet ----
const FEET = {
  half: (feet, top, ghost, hard) => { const x = hits({ kick: feet, snare: "--------X-------", hat: top }); return [x, stack(x, hits({ hat: ghost, snare: ghost.replace(/\d/g, "o"), ride: hard ? "x---x---x---x---" : "-" }))]; },
  nod: (feet, top, ghost) => { const x = hits({ kick: feet, snare: "--------X-------", hat: "x---x---x---x---" }); return [x, stack(x, hits({ open: "--------------x-", snare: ghost.replace(/\d/g, "o") }))]; },
  double: () => { const x = hits({ kick: "X-----X---X-----", snare: "----X-------X---", hat: "x-x-x-x-x-x-x-x-" }); return [x, hits({ kick: "X--X------X---X-", snare: "----X--o-o--X---", hat: "x-x-x-x-x-x-x-xx" })]; },
  threes: () => { const x = hits({ kick: "X----X---X--", snare: "------X-----", hat: "x-xx-xx-xx-x" }, 1 / 3); return [x, hits({ kick: "X--X-X---X-X", snare: "------X----o", hat: "x-xxxxx-xxxx" }, 1 / 3)]; },
  four: () => { const x = hits({ kick: "X---X---X---X---", snare: "----X-------X---", open: "--x---x---x---x-" }); return [x, stack(x, hits({ hat: "x-xxx-xxx-xxx-33" }))]; },
};
const LASTS = [{ kick: "X---------X-----", snare: "--------X--x-xX6", tom: "------------x---" }, { kick: "X-----X---------", snare: "--------X-X-XXXX", floor: "----------x-x-x-" }, { kick: "X--X--X--X------", snare: "--------X-----44" }, { kick: "X---------------", tom: "----x-x---------", floor: "--------x-x-----", snare: "------------X-XX" }];

const CRIES = ["1:1@rewind", "1:1/2@come 1:1/2@on", "1:1/2@go 1:1/2@go", "1:1@bass", "1:1/2@fire 1:1/2@fire", "1:1/3@what 1:1/3@what 1:1/3@what", "1:1/2@drop 3:1/2@low"];

export default function dubstep(rand) {
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind];
  const mode = k.bright ? rand.pick("minor", "major", "lydian") : rand.pick("minor", "phrygian", "minor", "harmonic");
  const { hook: theme, way } = hook(rand, k.ways, { cells: k.sparse ? SPARSE : CELLS, plan: rand.pick("abacabph", "aeabaeph", "aiaeaiph", "abahpbah", "aabpaabh", "paeapaeh", "aiapbbih", "oaieoaph"), key: mode });
  // (Under a note that is held there is room for an answer too.)
  const line = echoes(theme.map((e) => (e.dur > 1 ? { ...e, dur: q(1) } : e)));
  const [one, two, three] = [rand.pick(k.one), rand.pick(k.two), rand.pick(k.third)];
  const [first, second] = rand.pick(k.pairs).split(" ").map((name) => DROPS[name]);

  // The words. (Where all stay on one note, `^` is the key's own.)
  const all = (kinds) => rand.shuffle([].concat(kinds).flatMap((x) => SAYS[x]));
  const word = (text, means = "snarls") => notes(k.flat ? text.replaceAll("^", "") : text).means(means), MEANT = { ask: "asks", tell: "tells" };
  const [[A, D], [B], [C], [x, y], [z]] = [k.go, "ask", "tell", k.reply, rand.pick("tell", "ask")].map((s) => all(s).map((text) => word(text, MEANT[s])));
  const words = { A, D, B, C, x, y, z, "!": word(rand.pick("^1':2>-12", "^1:1/2@blink ^1:1/2@blink ^1':1/2@blink ^1':1/2@blink", "^5:1/3! ^5:1/3! ^5:1/3! ^1':1>12", "^1:2*12@blink")) };
  // The same back to front: what fell now rises, and what was told is asked.
  const other = { asks: "tells", tells: "asks" };
  const upside = Object.fromEntries(Object.entries(words).map(([w, p]) => [w, p.reverse().map((e) => ({ ...e, means: other[e.means] ?? e.means })).map((e) => (e.bend ? { ...e, bend: -e.bend, oct: e.bend > 0 ? 1 : Math.max(0, (e.oct ?? 0) - 1) } : e))]));

  const wobs = rand.pick([3, 2, 4], [2, 4, 3], [4, 3, 6]);
  const sings = theme.map((e, i) => (e.dur >= 1 ? { ...e, wob: wobs[i % 3] } : { ...e, tone: "bite" })).means("snarls");
  /** Eight bars of a drop: what each says, the sub under them, and the feet. */
  const drop = (how, said, [p, q], turn, come = 0) => {
    let says;
    if (how.says) says = talk(how.says[turn % how.says.length], said, [p, q, three], how.beats);
    else {
      // One has the first line of the tune and the other a word for it; the second time they change places.
      const [t, u] = [sings.take(12), sings.slice(16, 28)], swap = turn % 2;
      says = { [p]: join(t, rest(4), swap ? join(rest(12), said.D) : u).lasting(32), [q]: join(rest(12), said.x, said.y, swap ? u : join(rest(12), said.z)).lasting(32), [three]: join(rest(30), said["!"]) };
    }
    // (The sub goes where the word goes, in its own octave, and has no mouth: a semitone apart down there is mud.)
    const low = stack(Object.values(says)).map(({ wob, bend, hard, slide, tone, oct, means, ...e }) => ({ ...e, degree: ((((e.degree - 1) % 7) + 7) % 7) + 1, vel: 0.85 }));
    const [beat, more] = FEET[how.feet](feet, top, ghost, k.hard);
    // (Every time it comes back there is a little more of it; but in threes, or with four on the floor, there is enough.)
    const plate = /half|nod|double/.test(how.feet) ? [{}, { ride: "x---x---x---x---" }, { open: "--x---x---x---x-" }][Math.min(come, 2)] : {};
    return { ...says, low, drums: join(stack(join(beat, more).loop(28), hits(plate).loop(28)), last[turn % 2]).and(hits({ crash: "X" }, 32)) };
  };
  const top = rand.pick("x-o-x-o-x-o-x-o-", "x-x-x-x-x-x-x-x-", "--x---x---x---x-", "x--xx--xx--xx-x-", "x-oox-oox-oox-oo"), ghost = rand.pick("-------3-----4--", "----------3---3-", "---3------------", "-----------3--3-", "------3-------6-");
  const feet = rand.pick(k.beats), last = rand.shuffle(LASTS).map((x) => hits(x)), at = rand.int(0, 4);
  const cry = notes(rand.pick(CRIES.slice(1))).with({ vel: 0.95 });

  // ---- What leads up ----
  const roll = swell(rand.pick(
    ROLL,
    hits({ kick: "X---X---X---X--- X---X---X---X--- X-X-X-X-X-X-X-X- ----------------", snare: "---------------- ----x-------x--- --x---x---x---x- xxxxxxxxxxxx3366" }),
    hits({ clap: "----x-------x--- ----x-------x--- --x---x---x---x- x-x-x-x-xxxx4466", tom: "x-----x-----x--- x-----x-----x--- x--x--x--x--x-x- ----------------" }),
  ), 0.65, 34);
  const pushes = rand.pick(theme, join(theme.take(16), closing(theme)), join(theme.take(16), theme.take(4), theme.take(4).up(1), theme.take(4).up(2), theme.take(2), theme.take(2)));

  // ---- How it begins, and how it ends ----
  const fog = rand.pick([
    {},
    { bed: join(rest(16), way), sweep: {} },
    // Somebody is asleep in the next room.
    { [one]: join(rest(12), A, rest(14), B, rest(2)), sweep: { bed: [0.42, 0.8], tune: [0.5, 1], [one]: [0.3, 0.5] } },
  ]);
  const ash = rand.pick([
    {},
    // It has the last word.
    { heat: 0.4, tune: join(rest(8), theme.skip(28), rest(4)), bed: join(rest(4), way.take(12)), [one]: join(C, rest(14)), low: join(word("^1:2"), rest(14)), drums: hits({ kick: "X", crash: "X" }, 16) },
    { pace: [1, 0.55], tune: join(theme.take(4), theme.skip(24).take(8), rest(4)) },
  ]);

  const calm = { bed: way, tune: theme };
  const loud = { heat: 1, air: hits({ boom: "x", fall: "x" }, 32) };
  const SCENES = {
    fog: () => ({ ...calm, heat: 0.36, sweep: { bed: [0.42, 0.8], tune: [0.5, 1] }, air: join(rest(24), hits({ rise: "x" }, 8)), ...fog }),
    // The first is long; after that one knows what is coming.
    climb: (times) => (times("climb")
      ? { ...calm, bars: 4, heat: 0.7, tune: rand.chance(0.5) ? closing(theme) : undefined, line: line.take(16), drums: stack(roll, join(rest(12), back)), air: hits({ rise: "x" }, 16), sweep: { bed: [0.5, 1], drums: [0.6, 1] } }
      : { ...calm, heat: 0.62, tune: pushes, line, drums: join(rest(16), roll), air: join(rest(16), hits({ rise: "x" }, 16)), sweep: { bed: [0.65, 1], drums: [0.5, 1] } }),
    drop: (times) => {
      const n = times("drop");
      return { ...loud, ...drop(first, words, [one, two], at + n, n), ...(n && { bed: way.struck(rand.pick("x-----x---x-----", "x---------x-----", "------x---x---x-")), line: line.octave(-1) }) };
    },
    turned: (times) => {
      const n = times("turned", "both");
      return { ...loud, name: "turned about", ...drop(second, upside, [two, one], at + n, n), ...(n && { line: line.octave(-1) }) };
    },
    // The first words again, over the second's feet, and the tune on top of it.
    both: (times) => ({ ...loud, name: "all of it", ...drop(first, words, [one, two], at + 2 + times("turned", "both")), drums: drop(second, words, [one, two], at + 1, 2).drums, bed: way.struck("x-----x---x-----"), tune: theme.octave(kind === "deep" ? 0 : 1), air: hits({ boom: "x" }, 32) }),
    calm: () => ({ ...calm, heat: 0.4, tune: rand.pick(theme, theme.octave(-1), theme.mirror(5)).loud(0.9), bed: way.loud(0.65), line: line.fast(1 / 2).take(32), sweep: { bed: [0.95, 0.5] }, drums: k.sparse ? hits({ rim: "--------x-------", hat: "----x-------x-x-" }) : undefined, air: hits({ fall: "x" }, 32) }),
    // The sub by itself says how the tune goes.
    bare: () => ({ bars: 4, heat: 0.5, low: theme.take(16).map((e, i, a) => ({ ...e, slide: i + 1 < a.length, means: undefined })), drums: hits({ rim: "--------x-------", hat: "x-----x-----x---" }), line: join(rest(8), line.slice(8, 16)) }),
    // ---- And it is not where it was promised ----
    slowly: () => [
      { name: "too slow", bars: 2, heat: 0.92, pace: 0.5, ...talk("A-C-", words, [one, two, three]), low: word("^1:4 | ^1:4"), drums: hits({ kick: "X---------x-----", snare: "--------X-------" }) },
      { name: "breath", bars: 1, heat: 0.6, drums: hits({ snare: "x-x-x-x-xxxx----" }), word: join(rest(3), cry) },
    ],
    hush: () => ({ bars: 2, heat: 0.45, tune: theme.take(8), drums: join(rest(4), hits({ rim: "x---x---x-x-----" })), word: join(rest(7), cry) }),
    rewind: () => {
      const it = drop(first, words, [one, two], at);
      return [
        { ...loud, name: "drop", bars: 2, ...it, air: hits({ boom: "x" }, 8) },
        { name: "rewind", bars: 1, heat: 0.7, drums: it.drums.take(4).fast(2).reverse().lasting(4), word: join(rest(2), notes`1:1@rewind`, rest(1)) },
      ];
    },
    ash: () => ({ ...calm, bars: 4, heat: 0.3, tune: theme.take(8).lasting(16), sweep: { bed: [0.8, 0.3] }, ...ash }),
  };

  // Before a drop there is less than nothing: a word, a hole, the tune's own end, or the growl that asks.
  const LETS = {
    hole: (s) => leave(s, rand.pick(1, 2)),
    cry: (s) => into(leave(s, 1), 1, { word: cry }),
    tune: (s) => leave(s, 2, "tune", "line"),
    asks: (s) => into(leave(s, 4), 4, { [two]: join(rest(1), word("^1:1/2@bite"), rest(1 / 2), B), low: rest(4) }),
    stutter: (s) => into(leave(s, 2), 2, { drums: hits({ kick: "X-X-XXX-" }) }),
    none: (s) => s,
  };
  const scenes = staged(rand.pick(k.orders), SCENES, LETS, (name, next, scene, past) => {
    const hot = /drop|turned|both|rewind|slowly/;
    if (!hot.test(next) || /hush|rewind|slowly/.test(name)) return null;
    // (From drop to drop only a beat is taken, and not always.)
    return hot.test(name) ? rand.pick("cry", "none", "none") : rand.pick(["hole", "cry", "tune", "asks", "stutter"].filter((x) => x !== past && (x !== "tune" || scene.tune)));
  });
  return song({
    title: rand.pick("iron", "wet", "concrete", "seismic", "hollow", "velvet", "feral", "blind", "copper", "swollen", "tidal", "rusted", "carbon", "midnight", "granite", "electric", "slow", "gutter") + " " + rand.pick("mouth", "lift", "tongue", "engine", "floor", "molar", "thunder", "basement", "throat", "crane", "pressure", "turbine", "stairwell", "gospel", "jaw", "tectonics", "boiler", "tunnel", "hammer"),
    kind, bpm: rand.int(...k.bpm), swing: k.swing, key: `${rand.pick("d#", "e", "f", "f#", "g")} ${mode}`,
    players: {
      drums: drums("heavy", { level: -2.5, press: 0.4 }),
      ...Object.fromEntries([one, two, three].map((w) => [w, wobble(w, { level: { deep: -2.5, wub: -3.5, tear: -7 }[w] ?? -5, sub: 0, goes: k.goes })])),
      low: sub808({ level: -10, drive: 1.2, ring: 8, grit: 0.35, duck: 0.7 }),
      tune: rand.pick(k.sparse
        ? [epiano({ level: -3 }), flute({ level: -5, octave: 4, echo: -10 }), clean({ level: -4, echo: -12 }), voice("oo", { level: -6, echo: -10 })]
        : [supersaw({ level: -6, open: 5200 }), clean({ level: -4 }), voice("ah", { level: -6 }), piano({ level: -4 }), strings("violin", { level: -6, players: 4 }), epiano({ level: -3 })]),
      line: rand.pick([bell("glass", { level: -8, echo: -10 }), musicbox({ level: -8, octave: 5, echo: -9 })]),
      bed: haze(k.bright ? "strings" : rand.pick("warm", "dark", "air"), { level: -10 }),
      word: shout("go", { level: -5, room: -10 }),
      air: sweeps({ level: -5 }),
    },
    master: { loud: 1, top: -2, room: 3, dark: 0.35, size: 1.2, echo: 0.75 },
  }, function* () { for (const s of scenes) yield { over: way, ...s }; });
}
