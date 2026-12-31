// Little bells against a wall of saws. The voice on the wrong side of the wall
// is a generation down on tape and runs at three quarters of its old speed.
import { echo, hits, join, notes, room, song, tape, through } from "../../../music/index.js";
import { deck, drums, bell, piano, sub808, supersaw, voice } from "../../../players/index.js";

const prayers = [
  ["Wormwood", "f minor", 116, notes`8:3 7 5:2 3:2`, notes`1+3+5:8 3+5+7:4 1+3+5:4`, "X-----x------x-- X---------x---x-"],
  ["Widow glass", "e phrygian", 102, notes`5:2 3:3 1:3`, notes`1+5:6 3+7:2 1+3+5:8`, "X-----------x--- ---x--X-----x---"],
  ["Last rite", "f# minor", 128, notes`1 3 5:3 7 5:2`, notes`1+3+5:4 7+3+5:4 5+8:8`, "X--x---------x-- X-----x------x--"],
  ["Moth silk", "g minor", 110, notes`7 8:3 5:3 3`, notes`3+7:4 5+8:4 1+3+5:8`, "X-----x-----X--- ----X---------x-"],
  ["Cloven", "e dorian", 134, notes`3:3 1 5:2 3:2`, notes`3+5+7:8 1+5:6 3+7:2`, "X----------x--x- X--x--X-----x---"],
  ["Lye", "f phrygian", 106, notes`8:3 9 8:2 5:2`, notes`1+5:8 3+5:4 1+5:4`, "X----x---------x X-----------x---"],
  ["Pinprick", "g minor", 122, notes`5 7 8:2 7 3:3`, notes`1+3:4 3+7:4 1+5:8`, "X--x--------x--- X-----x---x---x-"],
  ["Hollow gold", "f# minor", 114, notes`3:2 5:3 1:3`, notes`5+8:4 5+7:4 1+3+5:8`, "X-----x--------- X--X--------x-x-"],
];

export default function witchHouse(rand) {
  const i = (Number(rand.seed.split("/").at(-1)) - 1) % prayers.length;
  const [title, key, bpm, sign, chord, kick] = prayers[i];
  const players = {
    drums: drums(i % 2 ? "dusty" : "tight", { level: -3, room: -17, press: 0.12 }),
    low: sub808({ level: -4, drive: 3.4, ring: 2.6, glide: 0.13, duck: 0.8 }),
    wall: supersaw({ level: -11, octave: 4, open: i % 3 === 1 ? 4600 : 2850, detune: 0.68, mix: 0.86, attack: 0.16, release: 0.5, duck: 0.76, cut: 170, room: -11 }),
    hook: i % 3 === 1 ? piano({ level: -3, octave: 4, worn: 0.75, room: -6, echo: -12 }) : bell(i % 2 ? "dark" : "glass", { level: -5, room: -7, echo: -10, octave: 5 }),
    ghost: deck({ level: -5, cut: 210, room: -7, echo: -13 }), veil: voice(i % 2 ? "oo" : "ah", { cut: 240, octave: 3, level: -7, room: -7, echo: -10 }),
  };
  const veil = join(sign, notes`5:2 3:2 1:4`), voicePrint = tape(veil, players.veil, { bpm, key, worn: 0.91, room: 0.3 });
  const ghost = join(voicePrint.take(8).pitch(-5), voicePrint.skip(8).reverse().pitch(-5));
  const low = i % 2 ? notes`1:6 3:2~ 1:5 - 5:2` : notes`1:4! -:2 5:2~ 3:3 1:5`;
  const drumsLine = hits({ kick, snare: "--------X-------", hat: "x---o-x---x---o-" });
  const turn = hits({ kick, clap: "--------X-------", hat: "x-o-x-o-x---x-2- x-o-x-o-x--o3---" });
  const veilOfSound = chord.loop(64).curve({ bright: [-0.65, 0.35, -0.3, 0.45, -0.8], force: [-0.15, 0.2, -0.25] });
  const wall = through(veilOfSound), hook = join(sign, sign, sign, notes`8:3 5 3:2 1:2`);
  const roomTone = { seconds: rand.between(4, 5.5), size: 2.3, dark: 0.7, over: 230 };
  const desk = { room: room(roomTone), echo: echo({ beats: i % 2 ? 1.5 : 0.75, again: 0.53, dark: 0.68, into: "room" }) };
  const crush = { bars: 8, heat: 0.95, drums: join(drumsLine, turn), wall, low, hook };
  const far = { drums: { level: -6 }, hook: { level: -5 }, wall: { level: -15 }, ghost: { level: -2 } };
  const omen = { name: "Omen", bars: 8, heat: 0.61, drums: drumsLine, hook, wall, move: far };
  const seance = { name: "Seance", bars: 4, heat: 0.62, ghost, drums: turn, move: far, gap: 1 };
  const walk = { name: "Procession", ...crush };
  const glass = { name: "Under glass", ...crush, ghost: ghost.late(16), drums: drumsLine };
  const backwards = { name: "Backwards", ...crush, hook: sign.late(8), ghost, gap: 0.5 };
  const alone = { name: "Alone", bars: 8, heat: 0.31, veil, hook: sign.late(24), move: { veil: { level: -10 } } };
  const call = { name: "Calling", bars: 4, heat: 0.65, ghost, drums: turn, wall, gap: 1, move: far };
  const haunt = { name: "Possession", ...crush, drums: turn, ghost, heat: 1 };
  const flood = { name: "Flood", ...crush, heat: 1, veil, hook: i % 3 === 1 ? sign : sign.octave(-1), move: { wall: { room: -6 } } };
  const after = { name: "Afterlife", ...crush, ghost: ghost.late(16), gap: 1 };
  const end = { name: "Remains", bars: 4, heat: 0.4, veil, hook: sign.lasting(16) };
  const plans = [
    [omen, seance, walk, glass, backwards, alone, call, haunt, flood, after, end],
    [walk, backwards, alone, omen, seance, glass, haunt, call, flood, after, end],
    [omen, { ...walk, bars: 2 }, seance, glass, backwards, alone, call, walk, haunt, flood, end, alone],
    [seance, omen, { ...call, bars: 8 }, walk, glass, alone, backwards, call, flood, haunt, after, end],
  ];
  return song({ title, key, bpm, players, desk, master: { loud: 2.5, top: -3 } }, function* () { yield* plans[i % 4]; });
}
