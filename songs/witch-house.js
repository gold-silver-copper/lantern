// One seven-bar hymn on a bad loop. Every time a word rubs off, the thing on
// the other side of the wall learns it. In the end it even knows how to go on.
import { along, arc, echo, hits, join, notes, rest, room, sail, shade, song, tape } from "../music/index.js";
import { bell, choir, deck, drums, singer, sub808, supersaw, theremin, witch } from "../players/index.js";

function hymn(r) {
  const name = r.pick(
    notes`1:3/2 3:1/2 5:2 | 4:3/2 3:1/2 1:2`,
    notes`5:3 3 | 1:1/2 3:1/2 4:2 -`,
    notes`3:2 1 5 | 7:3/2 5:1/2 3:2`,
    notes`-:1/2 1:1/2 4 5:2 | 3:3 1`,
  );
  const reach = r.pick(notes`5 7 8:2 | 7:2 5:2`, notes`3:2 5:3/2 7:1/2 | 8:3 5`);
  const fall = r.pick(notes`4 3:5/2 2:1/2`, notes`5:3/2 4:1/2 3:2`);
  return join(name, reach, name.take(4), fall, notes`1:4`).means("sings");
}

// The scars have fixed addresses. The head runs slower between splices and
// catches up at the next one. The learner takes just the words lost to the gap.
function oxide(r, air, mouth, wear, last, wild) {
  const prints = [tape(air.curve({ open: [-0.35, 0.6, 0.15], air: [0, -0.3, 0.4] }), mouth, { worn: 0.08, room: 0.1 })];
  for (const worn of [0.44, 0.73, 0.99]) prints.push(tape(prints.at(-1), deck(), { worn, room: worn * 0.38 }));
  const scars = air.events.map((e, i) => i === 0 ? 0.94 : r.between(0.15, 0.88));
  const loops = [], replies = [];
  for (let bar = 0; bar < last; bar += 7) {
    const learned = new Set(), pieces = [];
    for (const [left, right] of [[0, 8], [8, 16], [16, 20], [20, 24], [24, 28]]) {
      const age = along(wear, bar + left / 4), length = right - left;
      const print = prints[Math.floor(age * 3.99)];
      const slip = age ** 2 * (0.18 + 0.2 * wild);
      const strip = print.slice(left, right).pitch(-0.24 * age).slow(1 + slip, 0.065 + 0.055 * age);
      let heard = rest(length);
      for (const [i, e] of air.events.entries()) {
        if (e.at < left || e.at >= right) continue;
        const at = e.at - left, end = at + Number(e.dur);
        const loss = along(wear, bar + e.at / 4) - scars[i];
        if (loss >= 0) { learned.add(i); continue; }
        const fray = loss > -0.12 ? 0.5 : 0;
        heard = heard.and(strip.slice(at, end - fray).late(at));
      }
      pieces.push(heard);
    }
    loops.push(join(pieces));
    replies.push(air.filter((_, i) => learned.has(i)));
  }
  // Slicing a slowing strip moves the head off the beat. Keep the drag,
  // but put each splice on the nearest forty-eighth.
  const reel = join(loops).map((e) => ({ ...e, from: Math.round(e.from * 48) / 48 }));
  return { reel, memory: join(replies) };
}

function tread(r, straight, wild) {
  return join(Array.from({ length: 5 }, (_, i) => hits({
    kick: straight ? "X---x---X---x---" : i === 4 ? "X-----x---x--x--" : "X---------x-----",
    snare: straight ? "----x-------X---" : "--------X-------",
    hat: r.chance(wild) ? "--x-o-x---x-ox-x" : "--o---x---o---x-",
  })));
}

// The drummer keeps her foot. What breaks up around her is another room's
// snare, a little slower, then a stutter, then only the intake of breath.
function shards(r, bars, wild) {
  const drum = hits({ snare: "----X-------x---", ghost: "-o-----x-o----o-", hat: "x-x-x-xxx-o-x-xx", kick: "X-----x---x-----" });
  const loop = tape(drum, "break", { worn: 0.65, room: 0.5 });
  return join(Array.from({ length: bars * 4 }, (_, i) => {
    const rot = i / (bars * 4);
    if (r.chance(rot ** 2 * 0.88 + (1 - wild) * 0.17)) return rest(1);
    const source = r.chance(rot * 0.8) ? r.pick(1, 3) : i % 4;
    let hit = loop.slice(source, source + 1);
    if (r.chance(rot * wild)) hit = hit.again(r.pick(2, 4, 8));
    if (r.chance(rot * 0.45)) hit = hit.reverse();
    return hit.crush(1 + Math.floor(rot * 7)).pitch(-rot * 5);
  }));
}

function cellar(r, wild) {
  const steps = r.pick([1, 1, 3, 4, 1, 1, 5, 3, 1], [1, 5, 5, 3, 1, 4, 4, 3, 5]);
  return join(steps.map((d, i) => {
    if (i === 8) return notes`${d}:2 -:1/2 5:1/2~ 1`;
    return r.chance(wild * 0.68) ? notes`${d}:3/2 -:1/2 ${d}:3/2 1:1/2` : notes`${d}:4`;
  })).curve({ grit: [-0.4, wild, 0], open: [0.5, -0.4] });
}

export default function witchHouse(rand, { dark, long, wild }) {
  const straight = rand.chance(0.4), smashed = rand.chance(0.55), cathedral = rand.chance(0.5);
  const bpm = straight ? rand.int(117, 128) : rand.int(99, 115);
  const seconds = long < 0.5 ? shade(2 * long, 104, 173) : shade(2 * long - 1, 173, 354);
  const last = 7 * Math.round((seconds * bpm / 240 - 9) / 7);
  const end = last + 7, bars = end + [1, 2, 3, 4, 5, 6].find((i) => [2, 3, 5].every((d) => (end + i) % d));
  const peak = Math.round(last * rand.pick(0.43, 0.56, 0.69)), lift = peak - 3;
  const fall = Math.round((peak + last) / 2), entry = rand.int(3, 6);
  const wear = [[0, 0], [7, 0.04], [peak, rand.between(0.4, 0.64)], [fall, 0.71], [last, 1]];
  const heat = [[0, 0.32], [entry, 0.54], [lift, smashed ? 0.83 : 0.61], [peak - 0.5, 0.25], [peak, 1], [fall, 0.91], [last - 1, 0.29], [last + 3, 0.86], [bars, 0.16]];
  const key = `${rand.pick("e", "f", "f#", "g")} ${dark > 0.65 ? "phrygian" : rand.pick("minor", "dorian")}`;
  const air = hymn(rand.fork("under the paint"));
  const mouth = rand.chance(0.6) ? witch({ voiced: shade(dark, 0.88, 0.55), vowel: "a" }) : singer("alto", { vowel: "e", breath: 1.6 });
  const { reel, memory } = oxide(rand.fork("scratches"), air, mouth, wear, last, wild);
  const pupil = rand.pick("glass", "wire", "child");
  const close = { octave: 4, room: -11, echo: -16, level: -2 };
  const players = {
    hymn: deck({ level: 0, trim: -1, cut: 145, room: -10, echo: -14 }),
    [pupil]: pupil === "glass" ? bell("glass", close) : pupil === "wire" ? theremin(close) : singer("treble", close),
    foot: drums(straight ? "steel" : "dub", { level: -7, room: -17 }),
    shards: deck({ level: smashed ? -8 : -13, cut: 180, room: -15 }),
    cellar: sub808({ octave: 1, level: -7, drive: shade(wild, 1.5, 4.2), ring: 2.9, grit: 0.38, duck: 0.65 }),
    street: supersaw({ octave: 3, level: -11, open: shade(dark, 4200, 880), detune: shade(wild, 0.28, 0.76), attack: smashed ? 0.6 : 0.08, release: 0.85 }),
    choir: choir({ parts: ["alto", "tenor"], singers: 3, octave: 3, level: -13, room: -3, vowel: "e" }),
  };
  const foot = tread(rand.fork("stairs"), straight, wild), low = cellar(rand.fork("pipes"), wild);
  const street = notes`1+5+8:12 3+7:8 1+4:8 1+5:12 -:4`.curve({ bright: [-0.8, 0.82, 0.21, -0.45], force: [-0.5, 0.4, 0] });
  const wall = notes`5:12 7:4 8:8 -:4 3:8 4:6 3:2 1:8`.curve({ open: [-0.7, 0.35, -0.6], apart: [0.1, 0.8, 0] });
  const rain = smashed ? entry + 1 : peak - 2;
  const lanes = {
    hymn: arc(0, last, reel),
    [pupil]: [arc(0, last, memory), arc(last, end, air.loud(1.25)), arc(end, bars, () => notes(`1:${4 * (bars - end)}`).loud(0.55))],
    foot: [arc(entry, peak - 0.75, foot), arc(peak, last - 1.25, foot)],
    shards: arc(rain, last - 2, shards(rand.fork("falling"), last - 2 - rain, wild)),
    cellar: [arc(entry + 1.5, lift, low), arc(peak, last - 0.5, low)],
    street: [arc(smashed ? lift - 2 : 1.5, peak - 1, street), arc(peak, fall + 1.5, street)],
    choir: [arc(cathedral ? 2.75 : lift, fall - 0.25, wall), arc(last + 2, end - 0.5, notes`1+5:18`)],
  };
  // The one note nobody on the recording reached, above the last complete verse.
  lanes.choir.push(arc(last + 2, last + 4, notes`5:2 7:2 10:4`.octave(1).means("sings")));
  const moves = {
    hymn: { level: [[0, 0], [peak, 2], [fall, -3], [last, -18]], echo: [[0, -19], [lift, -9], [peak, -16], [last, -6]] },
    [pupil]: { level: [[0, -20], [peak, -9], [fall, -5], [last, 0], [end, -2], [bars, -14]] },
    street: { level: [[0, -17], [peak, smashed ? -12 : -8], [fall, -14]] },
    choir: { level: [[0, cathedral ? -10 : -16], [peak, -13], [last, -15], [last + 3, -8], [end, -19]] },
  };
  const desk = {
    room: room({ seconds: cathedral ? 7.7 : 3.2, size: cathedral ? 2.6 : 0.85, over: 165, dark: shade(dark, 0.28, 0.84) }),
    echo: echo({ beats: rand.pick(3 / 4, 5 / 4, 3 / 2), again: shade(wild, 0.29, 0.59), dark: 0.65, into: "room" }),
  };
  const sweeps = { hymn: [[0, 1], [peak, 0.65], [fall, 0.38], [last, 0.08]], choir: [[0, 0.18], [fall, 0.38], [last + 3, 0.95], [end, 0.28]] };
  const marks = [[0, "the recording"], [entry, "footfalls"], [peak, "the street opens"], [fall, "oxide"], [last, "by heart"], [end, "no current"]];
  const names = ["A mouth", "Someone", "A saint", "Snow", "White roses", "The last train", "A pulse", "A moth", "Your voice", "Black ice", "A second moon", "The sea"];
  const number = Number(/\d+$/.exec(rand.seed)?.[0]);
  const name = number ? names[(number - 1) % names.length] : rand.pick(names);
  const place = rand.pick("in the socket", "behind the plaster", "on the stairs", "in the glass", "under the tracks", "in the lift", "inside the dial", "at the back door", "under the floor", "on the line", "between stations", "in the drain");
  const title = `${name} ${place}`;
  return song({ title, kind: "witch house", key, bpm, players, desk }, () => sail({ bars, heat, lanes, moves, sweeps, marks }));
}
