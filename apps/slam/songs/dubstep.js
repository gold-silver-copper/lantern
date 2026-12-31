// The kick asks it twice. The jaw answers. After the second blackout it forgets to breathe.
import { echo, hits, join, notes, rest, room, song, stack, through } from "../../../music/index.js";
import { bell, drums, haze, piano, pluck, shout, stab, sweeps, voice, wobble } from "../../../players/index.js";

const singles = [
  ["Jaw lock", "f minor", "steel", "yoi", "tear", "growl", "glass",
    notes`5:2 7 5 3:3 - 5:2 7 8 5:4`, notes`1:2*2! 1*3 3*3 1:4*1`, "X-----x-----X--- X--x--X-------x-"],
  ["Tin soldier", "e phrygian", "dub", "hollow", "metal", "bark", "keys",
    notes`8:3 7 5:2 3:2 4 3 1:5 -`, notes`1*1! 1*2! 5:2*4 4:3*1 3*2`, "X--x--------x-x- X-----X----x----"],
  ["Wrecking hymn", "g minor", "heavy", "growl", "grind", "talk", "oh",
    notes`3:3 5 8:5 7 5:2 3:2 1:2`, notes`1:3*1~ 5*4 3:2*3 1:2*2`, "X-----X--------- X-x-------X--X--"],
  ["Gravel pit", "f# dorian", "tight-heavy", "bark", "yoi", "tear", "wire",
    notes`1 5 3:2 - 1 5 7 8:2 7 5 3:3 -`, notes`1:3/2*2! 1:1/2*4 1:2*3 7*2 5*2 1:2*1`, "X---x--x----X--- X----------X--X-"],
  ["Cold sweat", "eb minor", "dub", "water", "growl", "radio", "ah",
    notes`7:2 8:4 5:2 7:2 5:2 3 4 3:2`, notes`1:4*1 3:3*3~ 1*4`, "X----------x--X- X--X--x-----X-x-"],
  ["Forklift", "g# phrygian", "steel", "horn", "bark", "grind", "keys",
    notes`5 5 4 3 1:4 5 5 7:2 8:3 -`, notes`1*2! 1:2*1! 7*3 5:2*4 1:2*2`, "X--X--------X--- X-----x---x---X-"],
  ["Aftershock", "e dorian", "heavy", "talk", "colour", "tear", "glass",
    notes`1:2 3 4 5:3 7 5 4 3:2 1:4`, notes`1:2*1~ 4:2*3 5*4 4*4 3:2*2`, "X-----x---X----- X-x---x------X--"],
  ["Loose tooth", "f# minor", "tight-heavy", "wub", "grind", "metal", "wire",
    notes`8 - 8 7 5:3 3 4:2 3 1 -:2 5:2`, notes`1:1/2*4! 1:3/2*2 1:2*1 5:4*3`, "X--x-x------X--- X-----X----X-X--"],
];

export default function dubstep(rand) {
  const i = (Number(rand.seed.split("/").at(-1)) - 1) % singles.length;
  const [title, key, kit, mouth, teeth, throat, colour, hook, call, kick] = singles[i];
  const bpm = rand.int(138, 144), short = i % 2, long = i % 3 !== 1;
  const tune = { level: -3, room: -9, echo: -12, cut: 190, octave: 4 };
  const players = {
    drums: drums(kit, { level: 0, press: 0.45, room: -21 }), crack: drums("wide", { level: -5, cut: 185, press: 0.3, room: -10 }),
    jaw: wobble(mouth, { into: [teeth, throat], sub: 0.88, goes: short ? "fall" : "round", level: -6, duck: 0.72, room: -30 }),
    hook: colour === "keys" ? piano(tune) : colour === "glass" ? bell("glass", tune) : colour === "wire" ? pluck(tune) : voice(colour, tune),
    mist: haze("air", { level: -13, cut: 225, room: -6, duck: 0.6 }), stab: stab(short ? "hoover" : "brass", { level: -9, room: -12 }),
    yell: shout(i % 3 === 0 ? "rewind" : "hey", { level: -5, echo: -11 }), air: sweeps({ level: -8 }),
  };
  const desk = { room: room({ seconds: 2 + i * 0.16, size: 1.15, dark: 0.5, over: 180 }), echo: echo({ beats: short ? 1.5 : 0.75, again: 0.42, into: "room" }) };
  const snare = "--------X-------", hats = short ? "--x---x---x---x-" : "x-o-x---x-o-x-o-";
  const beat = hits({ kick, snare, hat: hats }), quiet = hits({ kick: "X-------------x-", snare, hat: "--o---x-------o-" });
  const fill = hits({ kick: "X--x--------X---", snare: "--------X----x2x", hat: "xox-xox---x---3-" });
  const half = hits({ kick: "X-----x----X--x-", snare, open: "--x-------x-----", hat: "x--x-x-o----xo3-" });
  const hands = hits({ clap: "--------X-------" }), air = hits({ fall: "X" }, 4).lasting(32);
  const under = notes`1:8*1 3:4*2 1:4*1`.curve({ open: [-0.95, -0.48, -0.8], grit: [-0.65] });
  const mist = notes`5:7 3:5 1:4`.curve({ bright: [-0.4, 0.3, -0.5] });
  const reply = short ? notes`1:2*3! 7*2 5*2 1:4*1` : notes`1:3*1 1*4 3*3 1:3*2`;
  const bark = call.curve({ into: [0, 0.3, 0], open: [0.25, -0.4, 0.4] });
  const bite = reply.curve({ into: [1, 2, 1], grit: [0.4, 0.9, 0], glide: [0, 0, 0, 0, -5] });
  const spit = notes`1:2*4! 1*3 1*3 5:2*2 1:2*4`.curve({ into: [2, 1, 2], open: [0.2, 0.8, -0.4] });
  const first = join(bark, bite, bark, spit), harder = join(spit, bite, bark, spit);
  const deep = through(notes`1:80!`.curve({
    rate: [2, 2, 3, 4, 1, 0.25, 1 / 16, 1 / 16, 0.5, 3, 3, 6, 2, 4, 8, 1],
    into: [1, 2, 1, 0, 0.6, 2, 2, 1], glide: [0, 0, 0, 3, 0, 0, 0, 7, 0, 0, -2, 0],
    open: [0, 0.6, -0.3, 0.65, 0.9, -0.3, 0.3], grit: [0.3, 0.8, 0.5, 1, 0.2],
  }));
  const rise = (again) => ({ name: again ? "Fuse II" : "Fuse", bars: 4, heat: 0.8, gap: 1,
    drums: join(beat, hits({ snare: "X---X---X---X--- X-X-X-X-XXXX2---" })), jaw: under, air: hits({ rise: "x" }, 14).lasting(16),
    yell: notes`-:13 5:2`, move: { room: { level: [0, 0, -60] }, echo: { level: [0, 0, -60] } } });
  const drop = (name, jaw, second, bars = 8) => ({ name, heat: second ? 1 : 0.97, bars, jaw, crack: hands, air,
    drums: join((second ? half : beat).loop(bars * 4 - 4), fill), stab: notes`-:7 5 -:6 3 1`.loud(0.85) });
  return song({ title, key, kind: mouth, bpm, players, desk, master: { loud: 1, top: -1.5 } }, function* () {
    yield { name: "Signal", bars: 8, heat: 0.71, jaw: under, hook, drums: beat, mist, move: { jaw: { level: -10 } } };
    yield { name: "Call", bars: 8, heat: 0.83, jaw: join(bark, under.take(8)), drums: join(beat, quiet.loop(4), fill), hook: hook.late(16), crack: hands };
    yield rise(false);
    yield drop("Drop I", first, false);
    yield { ...drop("Riposte", join(bite, bark, bite, spit), false), hook: hook.late(16) };
    yield { ...drop("Backhand", harder, true), gap: 0.5 };
    yield { name: "Glass", bars: 8, heat: 0.32, mist, hook, jaw: under, move: { jaw: { level: -15 }, hook: { level: -7 } } };
    yield { name: "Return", bars: 8, heat: 0.72, drums: quiet, hook, mist, jaw: under };
    yield rise(true);
    yield drop("Drop II", long ? deep : harder, true);
    yield { ...drop("Pressure", long ? deep : join(bite, spit, bite, spit), true), hook: hook.late(16) };
    yield drop("Fracture", long ? deep : harder, true, 4);
    yield { ...drop("Knockout", harder, true), hook, yell: notes`1 -:15` };
    yield { name: "Dust", bars: 8, heat: 0.45, drums: quiet.take(4).lasting(32), hook, mist, jaw: under, move: { jaw: { level: [-9, -18] } } };
  });
}
