// One tune wears away; somebody far off plays what it has lost. Out of the ruin
// another grows, and the two come home together. Their lives, the feet and the
// form are in music/black-metal.js. Here is who plays them.
import { song, hits, inBars, join, notes, q, rest, stack, through } from "../music/index.js";
import { drumming, life, sentences, skins, spelt, stretched, unheard } from "../music/black-metal.js";
import { echo, room } from "../music/desk.js";
import { cries, pedal, walks } from "../music/heavy.js";
import { chordAt } from "../music/phrase.js";
import { pitch, readKey } from "../music/song.js";
import {
  accordion, bass, cello, choir, churchbell, clean, drums, gaida, guitar, haze, monks, nylon, organ, piano, scream, steel, strings, violin,
} from "../players/index.js";

const [OF, WHAT, WHERE] = [
  "the a of under",
  "frozen nameless burnt moonless hollow ashen northern drowned wolfish blackened sleepless crownless bitter starless thorned",
  "throne forest winter procession wound steeple moor hour funeral lantern sky fjord crown silence psalm night grave mountain",
].map((words) => words.split(" "));

const picked = (line, n) => n ? line.with({ tone: "tremolo", wob: n, means: "storms" }) : line;
// Drop a whole bar together, by as many octaves as leave its lowest note at low E or over it. (One that is all octaves drops by two.)
const lowRiff = (line, key, meter = 4) => join(line.bars(meter).map((bar) => {
  const lowest = Math.min(...bar.events.map((e) => pitch(key, e.degree, 2)));
  return bar.octave(bar.events.length ? -Math.max(0, Math.floor((lowest - 28) / 12)) : 0);
}));
// Keep the fifth above the root, even after a large jump.
const struck = (way, rhythm) => way.struck(rhythm).roots().map((e, i, all) => ({ ...e, dur: (all[i + 1]?.at ?? way.len).minus(e.at) }));
/** What a hand can hold down on a wall's strings, in steps over the root: two of them, with the octave, with the tenth, or all four. */
const TWO = [0, 4], EIGHT = [0, 4, 7], OPEN = [0, 4, 9], WHOLE = [0, 4, 7, 9];
const walled = (way, { rhythm, mute, strings }) => {
  const root = rhythm ? struck(way, rhythm) : way.roots(), line = mute ? root.with({ mute: true }) : root;
  return stack(...strings.map((step) => line.up(step)));
};

// A step towards the next root only under a ringing chord, and never a semitone from a string.
const rub = (key, a, b) => [1, 11].includes(Math.abs(pitch(key, a, 3) - pitch(key, b, 3)) % 12);
const approaching = (way, how, key) => walks(way, how).map((e) => {
  const chord = chordAt(way, e.at);
  return chord.some((d) => rub(key, d, e.degree)) ? { ...e, degree: chord[0] + 4 } : e;
});
const steps = (way, rhythm, ...above) => struck(way, rhythm).map((e, i) => ({ ...e, degree: e.degree + above[i % above.length] - (e.degree > 5 ? 7 : 0) }));
/** A wall without its third where somebody has the note beside it for as long as one hears that it rubs. */
const clear = (wall, way, lines, key, long) => wall.filter((e) => (e.degree - chordAt(way, e.at)[0]) % 7 !== 2 || !lines.some((line) => line.events.some((n) =>
  Math.min(e.at + e.dur, n.at + n.dur) - Math.max(e.at, n.at) >= long && rub(key, e.degree, n.degree))));
const follows = (way, tune) => tune.map((e) => {
  const [root] = chordAt(way, e.at), high = e.degree - root;
  return { ...e, degree: root + (high >= 6 ? 7 : high >= 3 ? 4 : 0) };
});

// Let the other hand hold only a chord tone clear of the tune.
function held({ tune, second, way }, key, long) {
  return second.map((e) => {
    if (e.dur < long) return e;
    const chord = chordAt(way, e.at), together = tune.events.filter((n) => Math.min(e.at + e.dur, n.at + n.dur) - Math.max(e.at, n.at) >= 1 / 2);
    for (const step of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6]) {
      const degree = e.degree + step;
      if (degree < -6 || degree > 16 || !chord.some((d) => (degree - d) % 7 === 0)) continue;
      if (together.every((n) => !rub(key, degree, n.degree))) return { ...e, degree };
    }
    return null;
  });
}

// The clean guitar still strikes the lost note, but gives in to its neighbour within a beat.
function resolved(line, way, key) {
  const tails = [];
  const start = line.map((e) => {
    if (e.dur <= 1) return e;
    const chord = chordAt(way, e.at), to = [e.degree - 1, e.degree + 1].find((d) => chord.some((c) => (d - c) % 7 === 0) && rub(key, e.degree, d));
    if (to === undefined) return e;
    tails.push({ ...e, at: e.at.plus(1), dur: e.dur.minus(1), degree: to });
    return { ...e, dur: q(1) };
  });
  return start.and(tails);
}

const MARCH = { kick: "bass", snare: "snare", tom: "snare", floor: "timpani", ride: "suspended", hat: "tambourine", open: "suspended", bell: "triangle", crash: "cymbal", china: "tamtam" };

/**
 * The two hands on the tune, the hand behind them and the bass under it. Of the wall: its `rhythm`, or a chord as long as it
 * lasts, whether a palm is on it (`mute`), which `strings`, and how often a beat the wrist goes over all of them in a storm
 * (`wrist`), for that is what this music is: a chord picked until it is one sheet. The raw have two strings and those who
 * sink an open hand; only the vast have all of it. `arp`: how it goes through a chord while there is no storm.
 */
const HANDS = {
  splinters: {
    left: "fuzz", right: "fuzz", wall: "crunch", pan: 0.18, voice: "shriek", grit: 0.89,
    rhythm: "X-----x-X-x-----", strings: TWO, low: follows,
  },
  vault: {
    left: "organ", right: "cold", wall: "doom", pan: 0.48, voice: "growl", grit: 0.26, seldom: true, answer: 4,
    strings: WHOLE, wrist: 4, low: (w) => w.roots(),
  },
  bridle: {
    left: "lead", right: "black", wall: "chug", pan: 0.68, voice: "growl", grit: 0.6, pick: 4, answer: 4,
    rhythm: "X-xxX-xxX-xxX-xx", mute: true, strings: EIGHT, low: (w) => struck(w, "X-xxX-xxX-xxX-xx"),
  },
  glass: {
    left: "cold", right: "ember", wall: "hollow", pan: 0.93, voice: "howl", grit: 0.13, seldom: true, pick: 4,
    strings: OPEN, wrist: 4, low: (w, _, key) => approaching(w, "held", key),
  },
  razor: {
    left: "black", right: "black", wall: "wall", pan: 0.75, voice: "shriek", grit: 0.5, pick: 4, answer: 4,
    strings: TWO, wrist: 4, low: (w, _, key) => picked(approaching(w, "drive", key), 2),
  },
  rowan: {
    left: "ember", right: "lead", wall: "crunch", pan: 0.56, voice: "howl", grit: 0.32, seldom: true, pick: 4,
    rhythm: "X---x---X---", strings: WHOLE, low: (w) => steps(w, "X---x-x-X---", 0, 4, 7, 0),
  },
  drift: {
    left: "cold", right: "hollow", wall: "black", pan: 0.96, voice: "shriek", grit: 0.43, pick: 4, answer: 2,
    arp: [0, 2, 3, 4, 3, 2, 1, 2], strings: WHOLE, wrist: 4, low: (w) => steps(w, "X---x---x---x---", 0, 4, 7, 4),
  },
  mill: {
    left: "hollow", right: "cold", wall: "chug", pan: 0.81, voice: "growl", grit: 0.76, pick: 4, answer: 4,
    rhythm: "X-------X-----x-", mute: true, strings: EIGHT, low: (w) => picked(w.roots(), 2),
  },
  flint: {
    left: "crunch", right: "wall", wall: "fuzz", pan: 0.4, voice: "growl", grit: 0.8, pick: 4,
    rhythm: "X-x---x-X-x---x-", mute: true, strings: TWO, low: (w) => steps(w, "X-----x-x---x---", 0, 4, 7, 0),
  },
  wake: {
    left: "fuzz", right: "doom", wall: "ember", pan: 0.37, voice: "howl", grit: 0.58, pick: 4, answer: 2,
    rhythm: "X-------x---", strings: OPEN, wrist: 2, low: (w) => steps(w, "X---x---x---", 0, 4, 0),
  },
  muster: {
    left: "wall", right: "ember", wall: "doom", pan: 0.64, voice: "shriek", grit: 0.45, pick: 4,
    rhythm: "X-------X---x---", strings: WHOLE, low: (w) => steps(w, "X-------x---x---", 0, 7, 4),
  },
  aurora: {
    left: "lead", right: "cold", wall: "hollow", pan: 0.87, voice: "howl", grit: 0.22, answer: 4, seldom: true,
    arp: [0, 2, 4, 3, 2, 1], strings: WHOLE, wrist: 4, low: (w) => picked(steps(w, "X-------x---", 0, 4), 2),
  },
};

/**
 * Where each of them stands: the seconds until it is still there, its size, how dark it is, over how many Hz it hears at all
 * (or a quick hand would be mud), and how much of the guitars and of the voice goes into it (dB). A cellar gives hardly anything
 * back; a wood all of it, late; and those who sink all but drown in what they have played. (That long trails are of this music: Herbst and Mynett 2025; how long, is ours.)
 */
const PLACES = {
  splinters: { seconds: 0.5, size: 0.35, dark: 0.55, over: 250, guitars: -22, voice: -10 },
  razor: { seconds: 0.35, size: 0.25, dark: 0.3, over: 300, guitars: -26, voice: -12 },
  flint: { seconds: 0.8, size: 0.5, dark: 0.65, over: 250, guitars: -20, voice: -9 },
  bridle: { seconds: 1.9, size: 0.9, dark: 0.35, over: 300, guitars: -17, voice: -5 },
  rowan: { seconds: 2.6, size: 1.2, dark: 0.45, over: 250, guitars: -15, voice: -4 },
  muster: { seconds: 3.4, size: 2, dark: 0.3, over: 250, guitars: -14, voice: -4 },
  vault: { seconds: 6.5, size: 2.2, dark: 0.4, over: 200, guitars: -11, voice: -2 },
  drift: { seconds: 5.2, size: 1.9, dark: 0.2, over: 300, guitars: -10, voice: -1 },
  aurora: { seconds: 4.4, size: 1.6, dark: 0.15, over: 300, guitars: -9, voice: -2 },
  glass: { seconds: 9, size: 2.1, dark: 0.25, over: 250, guitars: -6, voice: 0 },
  wake: { seconds: 8, size: 1.8, dark: 0.45, over: 200, guitars: -7, voice: -1 },
  mill: { seconds: 7, size: 1.4, dark: 0.6, over: 250, guitars: -8, voice: -1 },
};
/**
 * Somebody very far off who holds a note over many bars and all that comes and goes meanwhile: `[from, to]` in acts of the song and bars from where they
 * begin, so that he is never there or gone where a scene begins. The raw have a guitar that howls by itself, twice; about the pagan
 * there is a drone; the vast have him nearly always; and with those who sink he rises until he is all there is.
 * While the band has the tune he goes back by so many dB (`YIELDS`), over two bars, but for where it rests; and he keeps out of the tune's own register where he can.
 */
const YIELDS = 7;
const FAR = {
  raw: { is: [[["WEAR", 5], ["RUIN", 3]], [["BACK", -5], ["HOME", 9]]], rises: (x) => 3 * x },
  pagan: { is: [[["WEAR", 6], ["RUIN", 5]], [["BACK", -6], ["HOME", 13]]], rises: (x) => 5 * x - 2 },
  atmospheric: { is: [[["OPEN", 3], ["RUIN", -6]], [["RUIN", 3], ["LEAVE", 1]]], rises: (x) => 4 * Math.sin(2 * Math.PI * x - 1) },
  depressive: { is: [[["OPEN", 2], ["LEAVE", 1]]], rises: (x) => 8 * x - 6 },
};
/** How much of the drums is in that place: they are nearer than anybody. */
const DRUMS = { raw: -30, pagan: -24, atmospheric: -20, depressive: -18 };

export default function blackMetal(rand) {
  const { character: { name, kit, feet, hand }, kind, meter, bpm, key, scenes } = life(rand), raw = kind === "raw", pagan = kind === "pagan";
  const h = HANDS[name], bar = inBars(meter), half = 4 * meter, whole = 8 * meter, toll = notes`1:1`;
  const slow = ["glass", "wake", "vault", "mill"].includes(name), long = slow ? 1 / 2 : 1, scale = readKey(key);
  const place = PLACES[name], { seconds, size, dark, over } = place;
  const read = (line) => spelt(line, meter), arp = (w) => w.arp(1 / 2), ghosts = (p) => read(p.lost);
  const later = (line) => join(rest(half), line.loop(whole).skip(half)), lead = (p) => picked(read(p.tune), h.pick);
  const softly = (p) => pagan ? { hand: read(p.tune).means("speaks") } : raw ? { left: read(p.tune).loud(0.65) } : name === "vault" ? { left: read(p.tune) } : { solo: read(p.tune).means("aches") };
  const bed = {
    muster: () => monks({ singers: 3, level: -11, room: -8, octave: 3 }),
  }[name];
  const FARS = {
    splinters: [guitar, "fuzz", { level: -19, octave: 3 }], razor: [guitar, "lead", { level: -17, octave: 4 }], flint: [guitar, "doom", { level: -19, octave: 3 }],
    bridle: [strings, "violin", { players: 3, level: -15, octave: 4 }], rowan: [accordion, { level: -16, octave: 3 }], muster: [organ, "reed", { level: -18, octave: 3 }],
    vault: [choir, { level: -14, singers: 2, octave: 3 }], drift: [choir, { level: -13, singers: 2, octave: 3 }], aurora: [strings, "viola", { players: 5, level: -12, octave: 3 }],
    glass: [strings, "viola", { players: 3, level: -14, octave: 3 }], wake: [monks, { singers: 2, level: -14, octave: 2 }], mill: [haze, "dark", { level: -15, octave: 3, attack: 2, release: 3 }],
  }, [make, ...given] = FARS[name], distant = given.at(-1);
  const solo = {
    violin: () => violin({ level: -7, room: -8 }), pipes: () => gaida({ level: -8, room: -10, octave: 4 }), accordion: () => accordion({ level: -8, room: -9, octave: 4 }),
    cello: () => cello({ level: -6, room: -7, octave: 3 }), piano: () => piano({ level: -6, room: -7, octave: 4 }),
    // (With their false folds shut half of them is an octave under the tune, in the wall; so they sing it, and openly.)
    monks: () => monks({ singers: 3, undertone: false, vowel: "a", level: -9, room: -8, octave: 3 }), organ: () => organ("reed", { level: -9, room: -8, octave: 3 }),
    wake: () => cello({ level: -5, room: -7, octave: 3 }),
  }[hand?.beside ?? { bridle: "violin", rowan: "pipes", muster: "accordion", glass: "piano", wake: "wake" }[name]] ?? (() => guitar("lead", { level: -7, room: -6 }));

  const wall = { ...h, ...(hand && { rhythm: hand.rhythm, arp: null }) }, lone = h.pick ?? h.answer;
  /** Behind everybody: in a storm the wrist never stops, and who goes through his chords holds them down. */
  const chords = (w, storm) => (wall.arp && !storm ? w.arp(1 / 2, wall.arp) : storm && h.wrist ? walled(w, wall).with({ tone: "tremolo", wob: h.wrist }) : walled(w, wall));
  const low = (p) => lowRiff(feet ? steps(p.way, ...feet) : h.low(p.way, read(p.tune), scale), scale, meter);

  const luck = rand.fork("lengths"), lengths = stretched(luck, scenes);
  /** A line that comes in one bar after the other, up to so many, too late, and goes round for as long as the scene. */
  const waits = (line, bars, most) => { const n = luck.int(1, most); return join(rest(n * meter), line.loop(bars * meter).skip(n * meter)); };
  /** A string that is struck dies away under a slow band: there a pianist has the tune at home in octaves, as far up as his keys are long enough to ring. In a quick one he is heard as he is. */
  const fades = slow && hand?.beside === "piano", octaves = (line, home) => (home && fades ? line.and(line.filter((e) => e.degree <= 9).octave(1)) : line);
  /** Keep the pulse through every change. The second line comes out of hiding at the turn: until then both hands have the tune, one a side. */
  const band = (passes, word, bars) => {
    const all = (f) => join(passes.map(f)), home = word === "home" || word === "floor", storm = word === "storm" || word === "hack" || home;
    const folk = pagan ? home || word === "dance" || word === "soar" : hand?.beside && (home || word === "soar" || word === "walk"), bare = name === "splinters" && word === "hack";
    return {
      over: all((p) => p.way), left: all(lead), right: !bare && (storm || word === "soar" || word === "sworn" ? all((p) => picked(read(held(p, scale, long)), h.answer)) : all((p) => picked(read(p.tune), lone))),
      chords: all((p) => chords(p.way, storm && word !== "hack")), bass: all(low), drums: drumming(passes, bars, meter, storm ? 2 : 1, sentences(luck, bars)),
      bed: bed && all((p) => read(p.tune).octave(-1)),
      // (Who comes in beside the others does so when he has heard enough.)
      clean: !raw && !home && passes.some((p) => p.lost.events.length) && waits(all(ghosts), bars, 2),
      voice: storm && all((_, i) => cries(rand, { meter, sparse: h.seldom || i > 0 })),
      solo: folk && waits(all((p, i) => octaves(read(i ? (hand ? held(p, scale, long) : p.second) : p.tune).means("sings"), home)), bars, Math.max(1, Math.min(3, Math.floor(4.5 / ((meter * 60) / bpm))))),
      oath: pagan && home && read(passes[0].tune).octave(-1).means("sings"),
    };
  };
  const ends = (beats) => {
    const home = bar.chords("i | i"), [one, five, chords] = [bar.notes(`1:${beats}`), bar.notes(`5:${beats}`), walled(home, { strings: h.strings }).take(beats)].map((line) => line.lasting(2 * meter));
    return { over: home, left: one, right: five, chords, bass: pitch(scale, 1, 1) >= 28 ? one.octave(-1) : one, drums: hits({ crash: "X", kick: "X", floor: "X" }, 2 * meter) };
  };
  /** An organ in its box, or an amp in the next room: neither knows how to be soft. */
  const shut = { sweep: { left: raw ? [0.3, 0.5] : [0.45, 0.65] } };
  const SCENES = {
    rain: (p) => ({ name: "rain", heat: 0.36, clean: arp(p.way), ...softly(p) }),
    pipes: (p) => ({ name: "pipes", heat: 0.39, left: stack(read(p.tune), p.way.roots().octave(-1)), ...shut }),
    alone: (p) => ({ name: "one alone", heat: 0.38, ...softly(p), clean: p.lost.events.length ? ghosts(p) : arp(p.way), ...(name === "vault" && shut) }),
    ruin: (p) => ({ name: "what still stands", heat: 0.38, ...softly(p), clean: ghosts(p), bell: !raw && toll.lasting(half), ...((raw || name === "vault") && shut) }),
    far: (p) => ({ name: "far off", heat: 0.34, pace: [0.95, 0.7], clean: arp(p.way), bell: toll.lasting(2 * meter) }),
    wind: (p) => ({ name: "wind", heat: 0.4, left: lead(p), sweep: { left: [0.45, 0.9] } }),
    cold: (p) => ({ name: "one guitar", heat: 0.4, left: lead(p) }),
    bones: (p) => ({ name: "bones", heat: 0.4, bass: lowRiff(read(p.first), scale).loud(0.55), drums: join(rest(2 * meter), hits({ hat: "x---" }).loop(meter), hits({ snare: "x-xx" }).loop(meter)) }),
    fire: (p) => ({ name: "a fire", heat: 0.36, strum: p.way.struck("x-".repeat(meter)).loud(0.7), ...softly(p), clean: ghosts(p).loud(0.6) }),
    gate: (p) => ({ name: "at the gate", heat: 0.5, clean: arp(p.way), drums: later(skins(p.tune, meter)), bell: toll.lasting(half) }),
    ring: () => ({ name: "it rings", heat: 0.7, pace: [1, 0.7], ...ends(2 * meter) }),
    cut: () => ({ name: "cut off", heat: 0.8, ...ends(1) }),
  };
  /** How loud they stand, the guitars and the organ. */
  const organs = h.left === "organ", LEFT = organs ? -4 : -5, WOOD = organs ? -10 : place.guitars, RIGHT = -6, VOICE = raw ? -7 : -9;
  /** Who comes nearer or goes away: louder and with less of the wood about him, or softer and with more. */
  const comes = (level, wood) => ({ level: [level - 3, level, level + 1], room: [Math.min(0, wood + 6), wood, wood - 4] });
  const MOVES = {
    climb: { left: comes(LEFT, WOOD), right: comes(RIGHT, place.guitars) },
    gate: { drums: { level: [-18, -18, kind === "depressive" ? -4 : -6], room: [-8, -8, DRUMS[kind]] } },
    far: { clean: { level: [-5, -12], room: [-5, -2] } },
    // At home he steps out from among them.
    home: !raw && { voice: { level: [VOICE, VOICE + 2], trees: [place.voice, place.voice - 7] } },
  };
  /** Who has the tune at home comes out in front of all, low men the furthest and a piano that dies away nearly as far; and who has the same in the same place, or an octave under it, makes room after a bar. */
  const forward = (bars) => {
    const back = (level, by) => ({ level: [level, ...Array(bars).fill(level - by)] }), { level } = solo();
    return { solo: { level: level + (hand?.beside === "monks" ? 9 : fades ? 7 : 3.5) }, left: back(LEFT, 2.5), ...(bed && { bed: back(bed().level, 3) }) };
  };
  const full = {
    walk: ["the tune", 0.65], dance: ["the tune", 0.78], sworn: ["sworn", 0.82], soar: ["above", 0.86], climb: ["nearer", 0.77],
    hack: ["hacked", 1], storm: ["all of it", 1], home: ["home", 1], floor: ["the floor", 1],
  };
  const told = scenes.map(({ word, act, passes }, i) => {
    const bars = lengths[i];
    const [p] = passes, [title, heat] = full[word] ?? [];
    const scene = title ? { name: title, heat, ...band(passes, word, bars) } : { over: p.way, ...SCENES[word](p) };
    if (word === "floor") scene.pace = 1 / 2;
    if (kit === "march" && scene.drums) scene.drums = scene.drums.map((e) => ({ ...e, hit: MARCH[e.hit] }));
    // Where too little of the first tune is heard the clean guitar takes what nobody else has.
    const least = act === "RUIN" ? 0.7 : 0.4, others = [scene.left, scene.right, scene.solo, scene.hand, scene.bass].filter(Boolean);
    const missing = (lines) => unheard(p.first, lines, bars * meter, meter, least);
    if (!["ring", "cut"].includes(word) && missing([...others, scene.clean].filter(Boolean))) scene.clean = read(missing(others));
    if (slow && scene.clean && (scene.chords || scene.bed)) scene.clean = read(resolved(scene.clean, scene.over, scale));
    // (All of it as long as it is heard: what comes round again rubs like the first time.)
    if (scene.chords) for (const who of ["over", "chords", "left", "right", "solo", "clean"]) if (scene[who]) scene[who] = scene[who].loop(bars * meter);
    if (scene.chords) scene.chords = clear(scene.chords, scene.over, [scene.left, scene.right, scene.solo, scene.clean].filter(Boolean), scale, long);
    const move = Object.entries({ ...MOVES[word], ...(word === "home" && scene.solo && forward(bars)) }).filter(([who]) => scene[who]);
    return Object.fromEntries(Object.entries({ ...scene, bars, move: move.length && Object.fromEntries(move) }).filter(([, line]) => line));
  });

  // ---- Over all of that, he who is far off ----
  const starts = [0];
  for (const { bars } of told) starts.push(starts.at(-1) + bars);
  const total = starts.at(-1), grounds = join(told.map((s) => s.over.loop(s.bars * meter))), { is, rises } = FAR[kind];
  const stands = ([act, n]) => Math.max(0, Math.min(total, starts[Math.max(0, scenes.findIndex((s) => s.act === act))] + n)), stints = is.map(([a, b]) => [stands(a), stands(b)]).filter(([a, b]) => b - a >= 5);
  const has = (s) => (s.solo ? ["solo", solo().octave] : s.hand ? ["hand", 3] : s.left ? ["left", 3] : null), sung = Array.from({ length: total }, () => []);
  told.forEach((s, i) => {
    const [who, octave] = has(s) ?? [];
    for (const e of who ? s[who].loop(s.bars * meter).events : []) { const at = starts[i] * meter + Number(e.at); sung[Math.floor(at / meter)].push({ midi: pitch(scale, e.degree, octave + (e.oct ?? 0)), share: e.dur / meter }); }
  });
  /** How much of a bar the tune is where that note is: within a third of an octave. */
  const crowded = (degree, bar) => { const own = pitch(scale, degree, distant.octave); return sung[bar].reduce((sum, e) => sum + (Math.abs(e.midi - own) <= 2 ? e.share : 0), 0); };
  let distance = rest(0);
  for (const [a, b] of stints) distance = join(distance, rest(a * meter - Number(distance.len)), pedal(grounds.slice(a * meter, b * meter), key, { meter, ...(raw && { least: 10, most: 19 }), shun: (degree, bar) => 2 * crowded(degree, a + bar) }));
  const from = told.findIndex((_, i) => stints.some(([a, b]) => a < starts[i + 1] && b > starts[i])), veil = from < 0 ? null : through(distance.slice(starts[from] * meter).lasting((total - starts[from]) * meter).means("breathes"));
  const busy = (bar) => Number(told.some((s, i) => bar >= starts[i] && bar < starts[i + 1] && s.chords && (s.left || s.solo)));
  // (How much of each half of a bar somebody plays the tune.)
  const tuneful = new Float64Array(2 * total + 2);
  told.forEach((s, i) => { for (const line of [s.solo, s.hand, s.left]) for (const e of line?.loop(s.bars * meter).events ?? []) {
    const a = 2 * (starts[i] + e.at / meter), b = a + (2 * e.dur) / meter;
    for (let k = Math.floor(a + 1e-9); k < b - 1e-9; k++) tuneful[k] += Math.min(b, k + 1) - Math.max(a, k);
  } });
  const back = (half) => {
    if (half > 0 && tuneful[half - 1] < 0.25 && tuneful[half] < 0.25) return 0;
    const at = (bar) => (busy(bar - 1) + busy(bar)) / 2;
    return (at(Math.floor(half / 2)) + at(Math.ceil(half / 2))) / 2;
  };
  const said = told.map((s, i) => {
    if (!veil || !stints.some(([a, b]) => a < starts[i + 1] && b > starts[i])) return s;
    const level = Array.from({ length: 2 * s.bars + 1 }, (_, k) => { const half = 2 * starts[i] + k; return Math.round(10 * (distant.level + rises(half / 2 / total) - YIELDS * back(half))) / 10; });
    return { ...s, veil, move: { ...s.move, veil: { level } } };
  });

  const title = [OF, WHAT, WHERE].map((words) => rand.pick(words)).join(" ");
  const seats = {
    drums: () => drums(kit, { level: kind === "depressive" ? -4 : -6, room: DRUMS[kind] }),
    left: () => organs ? organ("full", { level: LEFT, room: WOOD, octave: 3 }) : guitar(h.left, { level: LEFT, room: WOOD, pan: -h.pan, octave: 3 }),
    right: () => guitar(h.right, { level: RIGHT, room: place.guitars, pan: h.pan, octave: 3 }),
    chords: () => guitar(h.wall, { level: name === "mill" ? -8 : h.strings === WHOLE ? -7 : -5, room: place.guitars - 3, octave: 2, pan: name === "vault" ? -h.pan : 0 }),
    bass: () => bass({ level: -7, grit: h.grit, octave: 2 }),
    voice: () => scream(hand?.throat ?? h.voice, { level: VOICE, room: -60, echo: raw ? -60 : -16, trees: place.voice }),
    bed, veil: () => make(...given.slice(0, -1), { ...distant, room: raw ? -6 : -3 }), solo, clean: () => clean({ level: -5, room: -5, octave: 3 }),
    hand: () => nylon({ level: -5, room: -16, octave: 3 }), strum: () => steel({ level: -9, room: -12, octave: 3 }),
    oath: () => choir({ level: -7, room: -7, octave: 3, singers: 2 }), bell: () => churchbell({ level: -12, room: -5 }),
  };
  /** Under a kick there is room for it: the wall and the bass have no lows for as long as it takes. */
  const yields = { chords: 0.6, bass: 0.5 }, seated = (who, player) => (yields[who] ? { ...player, duck: { by: kit === "march" ? MARCH.kick : "kick", under: 120, much: yields[who] } } : player);
  const players = Object.fromEntries(Object.entries(seats).filter(([who]) => said.some((scene) => scene[who])).map(([who, seat]) => [who, seated(who, seat())]));
  // (Who screams does so from further back: what comes of him comes later, from further round, and with nothing under his chest or over his teeth.)
  const desk = {
    room: room({ seconds, size, dark, over }), trees: room({ seconds: 1.4 * seconds, size: Math.min(3.2, 1.5 * size + 0.6), dark: Math.min(0.7, dark + 0.1), over: 350, under: 5000 }),
    echo: echo({ beats: 3 / 4, into: raw ? "room" : "trees" }),
  };
  return song({ title, kind, meter, bpm, key, players, master: { loud: 0, top: -3 }, desk }, function* () { yield* said; });
}
