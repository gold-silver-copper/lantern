// One mouth on one column of air. Even when the note under it changes the wheel keeps
// turning. The tune above the water is what the bass was trying to say all along.
import { along, arc, echo, hits, join, notes, room, sail, shade, song } from "../music/index.js";
import { bell, drums, lead, pluck, shout, voice, wobble } from "../players/index.js";

// Divide the whole length between breaths. A short tide has fewer of them, a long
// one has time for a second rise with a stretch of bare floor between the two.
function tides(r, long) {
  const bars = Math.round(long < 0.5 ? shade(long * 2, 63, 103) : shade(long * 2 - 1, 103, 207)) + r.int(-4, 6);
  const end = bars % 2 ? bars : bars + 1, count = Math.max(3, Math.ceil(end / r.int(28, 36)));
  const edges = [0];
  for (let left = count - 1; left > 0; left--) {
    const at = edges.at(-1), free = end - at, mean = Math.round(free / (left + 1));
    edges.push(at + r.int(Math.max(14, free - 40 * left, mean - 8), Math.min(40, free - 14 * left, mean + 8)));
  }
  edges.push(end);
  const top = count === 3 ? r.pick(1, 2) : r.int(Math.ceil(count / 2), count - 1), peak = edges[top];
  const first = top > 1 && r.chance(0.7) ? edges[r.int(1, top - 1)] : null;
  const ebb = peak - r.int(4, 9), fall = peak + Math.floor((edges[top + 1] - peak) * r.between(0.45, 0.75));
  const heat = [[0, 0.18], ...(first ? [[first, r.between(0.77, 0.92)]] : []), [ebb, first ? 0.32 : 0.58], [peak, 1], [fall, 0.94], [end - 3, 0.32], [end, 0.14]];
  return { edges, bars: end, peak, first, ebb, fall, heat };
}

// The mouth below takes the two stressed notes. The singer can get from one to
// the other in a leap or on little syllables, sometimes coming in a beat late.
function call(r) {
  const steps = [1, 3, 5, 7, 8], take = r.pick(1, 3, 5), reach = r.pick(steps.filter((d) => d > take && d >= 5));
  const between = steps.filter((d) => d > take && d < reach), climbs = between.length && r.chance(0.6);
  const late = r.pick(0, 0, 0.5, 1), first = climbs ? r.pick(0.5, 1) : r.pick(0.5, 1, 1.5, 2.5);
  const start = notes`${take}:${first}`.late(late), climb = climbs ? notes`${r.pick(between)}:${r.pick(0.5, 1)}` : null;
  const up = join(start, climb), head = join(up, notes`${reach}:${4 - up.len}`);

  // Catch on a lower note and turn back. The answer keeps the inflection
  // but takes the fall all the way home.
  const catchAt = r.pick(steps.filter((d) => d < reach)), turn = r.pick(steps.filter((d) => d > catchAt && d >= 5 && d <= reach));
  const hang = r.pick(0.5, 1, 1.5, 2), quick = r.pick(0.5, 1);
  const bend = notes`${catchAt}:${hang} ${turn}:${quick}`;
  const fall = (to) => join(bend, notes`${to}:${4 - bend.len}`);
  const open = turn > 5 ? r.pick(3, 5) : 3, bars = r.int(2, 5);
  const echo = notes`${reach}:${first} ${catchAt}:${4 - first}`;
  const question = join(head, bars >= 4 && fall(open), bars >= 3 && echo, bars === 5 && head, fall(open));
  const home = r.chance(0.5) ? notes`${open === 5 ? 7 : 5}:${hang} 3:${3.5 - hang} 2:1/2 1:3 -:1`
    : notes`${reach}:${quick} 5:${2 - quick} 3:3/2 1:7/2 -:1`;
  const reply = join(head, fall(open), home);
  const sun = join(head, bend, notes`8:${4 - bend.len} 10:3 8:1`, fall(3), notes`1:4`);
  return { take, reach, question, reply, sun };
}

function breath(r, beats, from, tide, mouth, air, { dark, wild }) {
  const { peak, first, heat, bars } = tide, last = from + beats / 4 === bars;
  const breaks = from === peak || from === first, size = breaks ? air : air * 0.65;
  // The same intervals as the call, stretched until there is time to turn inside a note.
  const wait = Math.floor(beats * r.between(0.32, 0.55)), up = r.int(3, 9), back = r.int(4, 10);
  const leap = r.chance(wild) ? mouth.reach : mouth.take;
  const line = join(
    notes`1:${wait}~ ${leap}:${up}~ 5:${back}~`,
    notes`1:${beats - wait - up - back - 2}~`,
    notes`1:2~`.curve({ glide: last ? [0, 0, -2] : [0, 0, r.pick(3, 7, 12), 0] }),
  );
  // A jaw can hang open over a slow wheel, or lock on a pulse before the next rush.
  const slow = 1 / 16, nod = r.pick(0.5, 1, 1.5, 2), flutter = r.pick(5, 6, 8, 10);
  const rate = breaks ? [2, 2, nod, 4, flutter, 3, 1, nod, slow]
    : last ? [slow, nod, 3, 1, 0.5, slow, slow]
    : [slow, 0.25, nod, nod, 0.5, r.pick(2, 3, 4), flutter, slow];
  const strength = rate.map((_, i) => along(heat, from + beats * i / (4 * (rate.length - 1))));
  const into = strength.map((x, i) => Math.min(3, x * (1.1 + 2.2 * size) + (rate[i] >= 4 ? size * 0.6 : 0)));
  const open = strength.map((x) => -0.95 + x * (1.36 + 0.36 * size - 0.28 * dark));
  const grit = strength.map((x) => -0.65 + x * (0.45 + wild * 0.5 + 0.6 * size));
  if (from === 0) { into[0] = 0; open[0] = -1; }
  if (last) { into[into.length - 1] = 0; open[open.length - 1] = -1; }
  return line.curve({ rate, into, open, grit }).loud(1.23);
}

// A heel on one and a hand on three. The second kick wanders ahead of the hand,
// or drags behind it; the little kicks learn where it has been.
function feet(r, wild) {
  const step = r.pick(5, 6, 10, 11, 14), round = r.pick(5, 7, 11);
  return join(Array.from({ length: round }, (_, i) => {
    const kick = [..."X---------------"], snare = [..."--------X-------"];
    if (i % 3 !== 1 || r.chance(wild)) kick[step] = "x";
    if (r.chance(wild * 0.7)) kick[step < 8 ? 13 : 6] = "o";
    if (i === round - 1) snare[r.pick(12, 14, 15)] = wild > 0.6 ? "2" : "x";
    return hits({ kick: kick.join(""), snare: snare.join("") });
  }));
}

function rain(r, wild) {
  const skip = r.pick(3, 4, 6), bars = r.pick(7, 9, 13);
  return hits({ hat: Array.from({ length: 16 * bars }, (_, i) => {
    if (i % skip === 2) return "x";
    if (i % 16 === 15 && r.chance(wild / 2)) return r.pick("2", "3");
    return r.chance((i % 2 ? 0.19 : 0.52) * (0.35 + wild)) ? "o" : "-";
  }).join("") });
}

function weather(r, tide, air, wild, lanes) {
  const { bars, first, peak, fall, ebb } = tide;
  const walk = feet(r, wild), rim = hits({ rim: "--------X-------" });
  const enter = first ?? Math.floor(ebb * r.between(0.4, 0.75)), leave = fall + Math.floor((bars - fall) * air * 0.55);
  lanes.rim = [arc(0, enter, rim), arc(ebb, peak - 0.5, rim), arc(leave, bars - 1, rim)];
  lanes.feet = [arc(enter, ebb, walk), arc(peak, leave, walk)];
  if (air > 0.18) {
    const drops = rain(r, wild);
    lanes.hats = [arc(enter - 1.5, ebb + 0.75, drops), arc(peak - 0.25, leave + 0.5, rain(r, wild))];
  }
}

function sky(r, tide, air, mouth, players, lanes, dark) {
  const { bars, peak, ebb, fall, first } = tide, { question, reply, sun } = mouth;
  const strip = { octave: dark > 0.68 ? 3 : 4, level: -1, cut: 240, room: -12, echo: -13 };
  players.tune = r.pick(() => bell(dark > 0.5 ? "dark" : "glass", strip), () => voice(r.pick("ah", "eh", "oh"), strip),
    () => pluck({ ...strip, ring: 2.8 }), () => lead({ ...strip, voices: 3, open: shade(dark, 5200, 1400) }))();
  const early = first ?? Math.max(3, Math.floor(ebb / 2)), after = Math.min(fall + 0.75, bars - 6);
  const sing = (at, line) => arc(at, at + line.len / 4, line);
  lanes.tune = [sing(first ?? early - 1, question), sing(peak - 4, reply), sing(peak, sun.loud(1.22)), sing(after, reply)];
  if (first && ebb - first > 12) lanes.tune.push(sing(first + 5.25, reply));
  if (air > 0.4) {
    players.choir = voice(r.pick("ah", "ee", "oh"), { choir: true, level: -13, cut: 300, room: -6, duck: 0.45 });
    const cloud = notes`1:13 3:7 -:5 5:11 -:8`;
    lanes.choir = [arc(early + 0.25, peak - 1.5, cloud), arc(peak + 2.5, bars - 3.25, cloud.reverse())];
  }
  const crowd = Math.floor(air * 4);
  for (let i = 0; i < crowd; i++) {
    const who = ["call", "answer", "cry"][i], degree = [1, 5, 3][i];
    players[who] = shout(["rewind", "yo", "hey"][i], { level: -7 - i, pan: [0, -0.52, 0.52][i], room: -11, echo: -14 });
    lanes[who] = [arc(peak + 1, peak + 1.5, notes`${degree}:2`)];
    if (crowd > 1) lanes[who].push(arc(peak + 4 + i * 0.75, peak + 4.5 + i * 0.75, notes`${degree}:2`));
  }
}

export default function undertow(rand, mood) {
  const { dark, long, wild } = mood, tide = tides(rand.fork("tide"), long), { edges, peak, first, fall, ebb, bars, heat } = tide;
  const air = Math.min(0.99, Math.max(0, rand() + 0.45 * (wild - 0.5))), mouth = call(rand.fork("call"));
  const mode = rand.chance(dark) ? rand.pick("phrygian", "minor") : rand.pick("mixolydian", "dorian");
  const key = `${rand.pick("e", "f", "f#", "g", "g#", "a")} ${mode}`, bpm = rand.int(138, 148);
  const into = [rand.pick("water", "hollow", "wub"), rand.pick("horn", "talk", "yoi", "bark"), air > 0.74 ? "growl" : rand.pick("metal", "grind", "tear")];
  const players = {
    wub: wobble("deep", { into, goes: rand.pick("round", "fall", "rise"), sub: shade(air, 1, 0.74), duck: 0.42, level: -5 }),
    rim: drums("dusty", { level: -3, echo: -10, room: -8 }),
    feet: drums(rand.pick("dub", "steel", "tight", "wide"), { level: -3, press: 0.42, room: -16 }),
  };
  if (air > 0.18) players.hats = drums(rand.pick("tight", "dusty"), { level: -9, room: -14, pan: rand.between(-0.28, 0.28) });
  const lanes = { wub: edges.slice(1).map((to, i) => {
    const from = edges[i];
    return arc(from, to, breath(rand.fork(`breath/${i}`), 4 * (to - from), from, tide, mouth, air, mood));
  }) };
  weather(rand.fork("weather"), tide, air, wild, lanes);
  sky(rand.fork("sky"), tide, air, mouth, players, lanes, dark);
  const marks = [[0, "under the wharf"], ...(first ? [[first, "a white line"]] : []), [ebb, "water draws back"], [peak, "over the wall"], [fall, "in the streets"], [bars - 3, "under again"]];
  const moves = {
    wub: { level: [[0, -12], [first ?? ebb - 1, -5], [ebb, -8], [peak, -5], [peak + 1.5, -8], [peak + 5, -5], [fall, -4], [bars, -15]] },
    tune: { echo: [[0, -9], [peak - 1, -5], [peak, -18], [fall, -11], [bars, -7]] },
  };
  const desk = {
    room: room({ seconds: rand.between(2, 5), size: rand.between(0.6, 2.5), dark: shade(dark, 0.2, 0.85), over: 190 }),
    echo: echo({ beats: rand.pick(3 / 4, 3 / 2, 5 / 4), again: shade(air, 0.64, 0.38), dark: shade(dark, 0.32, 0.81), into: "room" }),
  };
  const title = `${rand.pick("Salt", "Blue", "Blind", "Night", "Tin", "Slack", "Black", "Glass", "Low", "Iron", "Drowned", "Second", "Nameless", "Winter", "Hollow", "Patient")} ${rand.pick("current", "harbour", "warning", "flood", "sound", "water", "mooring", "bell", "pier", "tide", "lung", "channel", "lamp", "breakwater", "ferry", "depth")}`;
  return song({ title, kind: "undertow", key, bpm, swing: rand.between(0.5, 0.56), players, desk }, () => sail({ bars, lanes, marks, heat, moves }));
}
