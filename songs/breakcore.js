// One tune sails at walking pace. Under it a drummer is cut into smaller and smaller
// pieces. For a few bars the knife catches the tune too. It comes out singing higher.
import { along, arc, echo, hits, join, notes, rest, room, sail, shade, song, tape } from "../music/index.js";
import { cut } from "../music/cut.js";
import { deck, drums, haze, piano, strings, sub808, supersaw, voice } from "../players/index.js";

function course(r, bpm, way, { long, wild }) {
  const seconds = long < 0.5 ? shade(2 * long, 104, 161) : shade(2 * long - 1, 161, 351);
  const bars = 2 * Math.round((seconds + r.int(-6, 9)) * bpm / 480) + 1;
  const launch = r.int(2, 6), middle = Math.floor(bars * r.between(0.36, 0.46));
  const caught = Math.min(bars - 31, Math.floor(bars * r.between(0.63, 0.77))), free = caught + r.pick(5, 7), shore = bars - r.int(4, 7);
  const falls = way === "falls", eats = way === "eats";
  const low = 0.09 + wild * 0.15, high = 0.6 + wild * 0.35;
  const edge = [[0, 0], [launch, low], [middle - 5, falls ? high : 0.38], [middle + 2, falls ? 0 : high * 0.68],
    [caught - 3, high], [caught + 1, 1], [free, high], [shore, eats ? 1 : low], [bars, 0]];
  const heat = [[0, 0.25], [launch + 3, 0.68], [middle - 5, falls ? 0.94 : 0.76], [middle + 2, falls ? 0.22 : 0.81],
    [caught, 0.94], [free, 1], [shore, eats ? 0.97 : 0.52], [bars, 0.24]];
  const marks = [[0, "out on the wire"], [launch, "the first cut"], [middle - 5, "teeth"], [middle + 2, falls ? "nothing under her" : eats ? "a copy of a copy" : "faster still"],
    [caught, "the knife slips"], [free, "out of its reach"], [shore, "dry land"]];
  return { bars, launch, middle, caught, free, shore, falls, eats, edge, heat, marks };
}

// All reels have a kick at a and a snare at c. What gets caught between them is
// different on each. A machine plays at speed; the dusty reel was much slower.
function record(r, kit, bpm, worn) {
  const kick = [..."X---------------X---------------"], snare = [..."----X-------X-------X-------X---"];
  for (const start of [0, 16]) {
    kick[start + r.pick(2, 3, 6)] = "x";
    kick[start + r.pick(8, 9, 10, 11)] = "X";
    if (r.chance(0.7)) kick[start + 14] = "x";
    for (const at of [7, 9, 11, 15]) if (kick[start + at] === "-" && r.chance(0.65)) snare[start + at] = "o";
  }
  const hat = Array.from({ length: 32 }, (_, i) => i % 4 === 2 ? "X" : i % 2 === 0 ? "x" : r.chance(0.45) ? "o" : "-").join("");
  return tape(hits({ kick: kick.join(""), snare: snare.join(""), hat }), kit, { bpm, worn, room: r.between(0.12, 0.65) });
}

function reels(r, kind, bpm, eats) {
  const all = [], live = r.shuffle(["break", "studio", "cellar", "wood"]);
  if (kind !== "machine") all.push(record(r, live[0], r.int(126, 151), r.between(0.55, 0.92)));
  if (kind !== "dust") all.push(record(r, r.pick("tight", "machine", "dusty"), bpm, 0.16));
  if (kind === "pile") all.push(record(r, live[1], r.int(142, 163), 0.35));
  if (eats) {
    // Print yesterday's mistakes onto the next reel. The second generation has
    // the room twice and its own little snare roll inside every roll we cut later.
    for (let i = 0; i < 2; i++) {
      const take = cut(all.at(-1), "a_ c3d E_ gh aB c_ l<j g2/.", all[0]);
      all.push(tape(take, deck(), { bpm, worn: 0.52, room: 0.3 }));
    }
  }
  return all;
}

// The two hands share every splice, down to the direction of a roll. One stays
// on the drums. The other, only once, winds the first two bars of the song back.
function knife(r, all, print, plan, wild) {
  const { launch, caught, free, middle, shore, falls, eats, edge } = plan;
  const cuts = [], scraps = [], swing = r.pick(5, 7, 11), letters = "abcdefghijklmnop";
  const originals = all.length - (eats ? 2 : 0);
  for (let at = launch * 8; at < shore * 8;) {
    const bar = at / 8, turns = bar >= caught && bar < free, inBar = at % 8;
    if (falls && bar >= middle && bar < middle + 3) { cuts.push(rest(12)); at += 24; continue; }
    const rush = (bar - launch) % swing >= swing - 0.75;
    const sharp = Math.min(1, along(edge, bar) + (rush ? 0.22 : 0));
    const span = Math.min(8 - inBar, sharp < 0.28 ? r.pick(4, 8) : sharp < 0.58 ? r.pick(2, 2, 4) : sharp < 0.8 ? r.pick(1, 2) : 1);
    const anchor = inBar === 0 || inBar === 2 || inBar === 6;
    const natural = (at - launch * 8) % 16;
    const start = !anchor && r.chance(sharp) ? r.pick(0, 2, 4, 6, 10, 14) : natural;
    const roll = (!anchor || rush || turns) && r.chance(sharp ** 2 * (0.4 + wild * 0.42));
    const times = roll ? r.pick(2, 3, 4, sharp > 0.9 ? 8 : 3) : 1;
    const spin = roll && r.chance(sharp * 0.55) ? r.pick("/", "\\") : "";
    const smear = !anchor && r.chance(0.32 * sharp) ? r.pick("<", "~", "#", "^") : "";
    const marks = `${roll ? times : ""}${spin}${smear}${"_".repeat(span - 1)}`;
    const copy = eats && bar > middle && r.chance((bar - middle) / (shore - middle));
    const reel = copy ? all.at(bar < caught ? -2 : -1) : all[r.int(0, originals - 1)];
    cuts.push(cut(reel, letters[start] + marks));
    if (turns) {
      const word = (at - caught * 8) % 16;
      scraps.push(cut(print, letters[r.chance(0.7) ? word : start] + marks));
    }
    at += span;
  }
  return { drums: arc(launch, shore, join(cuts)), torn: arc(caught, free, join(scraps)) };
}

function singer(r, who, dark) {
  const strip = { octave: dark > 0.72 ? 3 : 4, level: -1, cut: 180, duck: 0.08, room: -11, echo: -16 };
  if (who === "keys") return piano({ ...strip, octave: 4, worn: 0.4 * dark });
  if (who === "bow") return strings(dark > 0.6 ? "viola" : "violin", { ...strip, players: r.int(3, 7) });
  if (who === "saw") return supersaw({ ...strip, open: shade(dark, 8400, 2300), attack: 0.11, release: 0.32, detune: r.between(0.15, 0.5) });
  return voice(r.pick("ah", "ee", "oh"), strip);
}

// The leap and its reply. The seventh is flat, so it can stay against the bass.
function tune(r, who, { wild, dark }) {
  const low = r.pick(1, 3), high = r.pick(5, 7), land = r.pick(3, 5), pickup = r.pick(1, 2, 3);
  const head = notes`${low}:${pickup} ${high}:${5 - pickup} ${land}:3`;
  const answer = notes`${high}:3 5:1 3:2 1:6`;
  const shape = (line, sky) => {
    const bright = [shade(dark, 0.15, -0.65), sky, -0.45];
    if (who === "keys") return line.and(line.octave(-1).loud(0.65)).curve({ bright });
    return line.curve({ bright, force: [-0.15, 0.17, 0, 0.25, -0.2] });
  };
  const phrase = (beats, at, hot) => {
    const change = at && r.chance(0.32 + 0.5 * wild);
    const ask = change ? notes`${low}:${pickup} ${high}:${5 - pickup} 8:3` : head;
    const air = who === "voice" ? 2 : 1, space = beats - 28 - air;
    const over = r.pick(3, 5, 7), wait = Math.floor(space * r.between(0.35, 0.72));
    const turns = hot > 0.72 && r.chance(0.65);
    const close = turns ? notes`8:4 7:2 5:6` : answer;
    const body = join(ask, rest(air), notes`${over}:${wait} 5:${space - wait}`, change ? head : ask, close);
    return shape(body, hot * 0.75 - 0.2);
  };
  // Stretch the answers to fill the distance to the knife, not a grid of scenes.
  const sing = (from, to, heat) => {
    const line = [], length = to - from;
    let at = 0;
    while (at < length) {
      const left = length - at, bars = left < 18 ? left : Math.min(left - 9, r.pick(9, 11, 13, 15));
      line.push(phrase(4 * bars, at + from, along(heat, from + at + bars / 2)));
      at += bars;
    }
    return arc(from, to, join(line));
  };
  const flight = shape(join(head, notes`7:4 8:3 10:9 8:4 7:2 5:2 3:3 1:5`), 0.82);
  const end = shape(join(head, answer), 0.12);
  return { sing, flight, end };
}

export default function breakcore(rand, mood) {
  const { dark, wild } = mood, n = Number(rand.seed.split("/").at(-1)) || rand.int(1, 144);
  const who = ["voice", "saw", "keys", "bow"][n % 4], kind = ["dust", "machine", "pile"][n % 3];
  const way = rand.pick("rises", "falls", "eats"), bpm = rand.int(181, 214), plan = course(rand.fork("route"), bpm, way, mood);
  const { bars, caught, free, launch, middle, shore, falls, marks, heat } = plan;
  const mode = rand.chance(dark) ? rand.pick("phrygian", "minor") : rand.pick("mixolydian", "dorian");
  const key = `${rand.pick("e", "f", "f#", "g", "ab", "a")} ${mode}`;
  const players = {
    tune: singer(rand, who, dark), torn: deck({ level: -1, room: -18, echo: -14, duck: 0, cut: 180 }),
    drums: drums("break", { level: -4, press: 0.33 + 0.35 * wild, room: -16 }),
    low: sub808({ level: -6, drive: 1.4 + wild * 2, duck: 0.65, ring: 1.6 }),
    air: haze(rand.pick("strings", "glass", "air"), { level: -14, attack: 1.2, release: 1.6, open: shade(dark, 0.96, 0.35), cut: 240, room: -7 }),
  };
  const melody = tune(rand.fork("tune"), who, mood), opening = melody.sing(0, caught, heat);
  const print = tape(opening.line.take(8), players.tune, { bpm, key, worn: 0.25, room: 0.05 });
  const all = reels(rand.fork("reels"), kind, bpm, plan.eats);
  const bass = notes`1:4 -:2 1:2 5:5 -:1 3:2 1:7 -:1 7:3 5:1`;
  const sky = notes`5:13 3:7 7:11 -:3 1:10`, bright = [-0.6, 0.3, -0.4], force = [-0.45, 0.15, -0.45];
  const lanes = {
    ...knife(rand.fork("knife"), all, print, plan, wild),
    tune: [opening, arc(free, free + 10, melody.flight), melody.sing(free + 10, bars - 5, heat), arc(bars - 5, bars, melody.end)],
    air: [arc(1.75, caught - 0.5, sky.curve({ bright, force })), arc(free + 1.5, bars - 2.25, sky.reverse().curve({ bright: bright.toReversed(), force: force.toReversed() }))],
    low: falls ? [arc(launch + 0.5, middle - 0.25, bass), arc(middle + 3.5, shore + 0.5, bass)] : arc(launch + 0.5, shore + 0.5, bass),
  };
  const moves = {
    tune: { level: [[0, -4], [launch, -1], [caught - 1, 0], [free, 1], [shore, -1], [bars, -5]], echo: [[0, -12], [caught - 1, -6], [free, -20], [shore, -12]] },
    drums: { level: [[0, -8], [middle - 5, -4], [caught - 1, -5], [caught, -8], [free, -6], [shore, -4]] },
  };
  const desk = {
    room: room({ seconds: rand.between(2.4, 5.1), dark: shade(dark, 0.23, 0.82), size: rand.between(0.65, 2), over: 210 }),
    echo: echo({ beats: rand.pick(3 / 4, 5 / 4, 3 / 2), again: 0.32 + wild * 0.22, dark: 0.3 + dark * 0.45, into: "room" }),
  };
  const colours = ["White", "Low", "Violet", "Silver", "Paper", "Torn", "Scarlet", "Distant", "Silk", "Falling", "Copper", "Frozen", "Velvet", "Silent", "Broken", "Golden", "Lost"];
  const things = ["kite", "thread", "wings", "parachute", "comet", "needle", "ribbon", "feather", "wire", "halo", "sail", "ladder", "swallow", "carousel", "satellite"];
  const title = `${colours[n % colours.length]} ${things[n % things.length]}`;
  return song({ title, kind: "breakcore", bpm, key, players, desk }, () => sail({ bars, marks, heat, lanes, moves }));
}
