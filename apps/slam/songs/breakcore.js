// Two snares at different speeds, and a third tape made out of the singer.
// The red kick has the downbeat to itself; the break comes in on the next eighth.
import { echo, hits, join, notes, rest, room, song, tape, through } from "../../../music/index.js";
import { cut } from "../../../music/cut.js";
import { bell, deck, drums, haze, piano, reese, stab, strings, supersaw, voice } from "../../../players/index.js";

const sides = [
  ["Exit wound", "f minor", 205, "rave", notes`8:2 7 5 3:3 5 7:2 8:3 5 3:2`, "a_ c2d af g<g iB k_ n2a c3/p"],
  ["Red thread", "e minor", 184, "piano", notes`1 5 7 8 10:3 8 7:2 5:2 3 5 1:2`, "aB c_ fe g4h a_ K2l o<j G_"],
  ["Blink twice", "g phrygian", 213, "ee", notes`5:3 4 3:2 1:2 3 5 8:2 7 5 3:2`, "aa c4/d f2a g_ i_ c#k ba G3g"],
  ["Blue hour", "f# dorian", 176, "bow", notes`3:3 5 7:2 5:2 8:3 7 5:2 4 3`, "a_ cd e_ g2h Ij K_ a2d gp"],
  ["Soft target", "e minor", 198, "dark", notes`8 7 5 3 7 5 3 1 8 7 5 3 4:2 5:2`, "aB c2a D<e g_ i2a K3l aj p<g"],
  ["Head rush", "g minor", 218, "rave", notes`5 5 7:2 8:2 - 5 7:2 5 3 1:4`, "a2b c4d AI g6/h ij c#d a<a G_"],
  ["Afterimage", "f minor", 191, "ah", notes`1:3 3 5:4 8:3 7 5 4 3:2`, "a_ c3a e~_ g2f iJ k<k af c4/_"],
  ["Porcelain", "f# minor", 180, "piano", notes`8:3 5 7:3 3 5:2 4 3 1:3 -`, "a_ c_ ef g2h aB K_ m<j g4p"],
];

export default function breakcore(rand) {
  const i = (Number(rand.seed.split("/").at(-1)) - 1) % sides.length;
  const [title, key, bpm, sound, tune, signature] = sides[i];
  const singer = { level: 0, octave: 4, echo: -14, room: -11, cut: 170 };
  const players = {
    drums: drums("break", { level: -2.5, press: 0.43, room: -60 }), stomp: drums("gabber", { level: -8, press: 0, room: -60 }),
    low: reese({ level: -7, open: 410, duck: 0.44, sub: 0.72 }),
    tune: sound === "piano" ? piano(singer) : sound === "bow" ? strings("violin", { ...singer, players: 5 }) : sound === "dark" ? bell("dark", singer)
      : sound === "rave" ? supersaw({ ...singer, open: 5900, detune: 0.36, duck: 0.18 }) : voice(sound, singer),
    torn: deck({ level: 0, cut: 210, echo: -12 }), stab: stab("rave", { level: -10, cut: 190 }),
    sky: haze(i % 2 ? "strings" : "air", { level: -13, octave: 4, room: -8, cut: 200, duck: 0.5 }),
  };
  const one = tape(hits({ kick: "X-x-------xx---- X-----x---X-----", snare: "----X--o-o--X--o --o-X--o-o--X-o-", ride: "x-x-x-x-x-x-x-x-", open: "---------------- ----------x-----" }), "break", { bpm: rand.int(131, 149), worn: 0.53, room: 0.24 });
  const two = tape(hits({ kick: "X-----x--x---x-- X--X--x---x-----", snare: "----X--o----X--o ----X---o---X--o", hat: "x-x-xx-xx-x-xx-x" }), i % 2 ? "room" : "steel", { bpm: 155, worn: 0.31, room: 0.35 });
  const knife = (pattern) => cut(one, pattern, two), home = knife(signature), heart = tape(tune.take(8), players.tune, { key, bpm, worn: 0.36, room: 0.12 });
  const drag = knife("a_ c_ e_ g_ i_ k_ m_ o_"), whiplash = knife("aA c4/d a2j G_ a<j c2c4 a4b g8/_");
  const ask = knife(".b cd a2f G<h .i k3/l aA c4g"), answer = knife(".a c4d Fe c6/g .B K3j h<g c8/_");
  const rip = knife(".a c4/d a2e c6/h .B k3#j ae g8/_");
  const feet = hits({ kick: "X---------------" });
  const opening = join(drag, home, home, whiplash), first = join(ask, ask, answer, rip), second = join(answer, rip, ask, rip);
  const chopped = join(cut(heart, "a_ cd e2f gh i_ k4l ij o2p"), cut(heart, "a2_ c3d fe g6/h i<j k3#l ab o8/_"));
  const low = i % 2 ? notes`1:3! 1 5:2 7:2 1:4 3:2 5 3` : notes`1:2! - 1 1:2~ 3:2 1:3 5 7:2 5:2`;
  const sky = through(notes`1:24 7:12 5:20 3:8`.curve({ force: [-0.6, 0.2, 0, 0.4, -0.5], bright: [-0.7, 0.1, 0.4, -0.3] }));
  const high = join(tune.take(8), notes`10:3 8 7 5 3 1`), songbird = join(tune, tune, high, tune);
  const half = hits({ kick: "X-----x------x--", snare: "--------X-------", hat: "--x---o---x---o-" });
  const drop = { bars: 16, heat: 0.97, drums: first, stomp: feet, low, tune: songbird, sky };
  const desk = { room: room({ seconds: 2.6, dark: 0.47, size: 1.45, over: 220 }), echo: echo({ beats: 0.75, again: 0.44, into: "room" }) };
  const thin = { drums: { level: -8 }, tune: { level: -4 }, sky: { level: -17 }, torn: { level: -5 } };
  const expose = { name: "Exposure", bars: 8, heat: 0.59, tune, drums: opening, sky, move: thin };
  const wind = { name: "Wind up", bars: 8, heat: 0.85, drums: join(home, whiplash), torn: chopped, sky, gap: 1, move: thin };
  const blow = { name: "Drop I", ...drop };
  const counter = { name: "Countercut", bars: 8, heat: 1, drums: second, stomp: feet, torn: chopped, low, stab: notes`5 -:5 7 8`, gap: 0.5 };
  const spin = { name: "Spin", ...drop, drums: join(first, second), tune: join(high, tune) };
  const still = { name: "Still frame", bars: 8, heat: 0.34, tune: tune.fast(0.5), sky, move: { tune: { level: -7, room: -6 } } };
  const breath = { name: "Half life", bars: 8, heat: 0.67, drums: half, tune, sky, move: thin };
  const rewind = { name: "Rewind", bars: 8, heat: 0.82, drums: join(half.loop(16), home, whiplash), torn: chopped.late(16), gap: 1.5, move: thin };
  const strike = { name: "Drop II", ...drop, heat: 1, drums: second, stab: notes`-:3 1 5 - 7 8`, tune: join(high, tune) };
  const shred = { name: "Shredded", bars: 8, heat: 1, drums: join(rip, answer, rip, rip), stomp: feet, low, torn: chopped, gap: 0.5 };
  const over = { name: "Overload", ...drop, heat: 1, drums: join(second, first), tune: songbird };
  const print = { name: "Print", bars: 8, heat: 0.54, drums: drag.lasting(32), tune, sky };
  const plans = [
    [expose, wind, blow, counter, spin, still, breath, rewind, strike, shred, over, print],
    [expose, breath, wind, blow, spin, counter, still, rewind, strike, over, { ...breath, bars: 16 }, print],
    [blow, counter, expose, wind, spin, shred, still, rewind, strike, counter, over, shred],
    [expose, wind, { ...blow, bars: 2 }, still, rewind, blow, shred, spin, breath, wind, strike, over, print],
  ];
  return song({ title, key, bpm, players, desk, master: { loud: 0.5, top: -1 } }, function* () { yield* plans[i % 4]; });
}
