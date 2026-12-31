// The kick plants the foot. The 808 can come late, take the next step alone or slide under it.
import { echo, hits, join, notes, rest, room, song, stack } from "../../../music/index.js";
import { bell, drums, epiano, flute, piano, pluck, shout, sub808, voice } from "../../../players/index.js";

const plates = [
  ["Night shift", "f minor", "dark", 138, "X-----x----X---- X--x---------X-x",
    notes`5:3/2 8:1/2 7 - 5:1/2 3:1/2 1:2 -`, notes`1:3! -:1/2 1:1/2 1:5/2~ 8:1/2~ 5`, notes`-:2 3 5 7:2 5 3`],
  ["Key money", "g minor", "keys", 144, "X--x----------x- ----X-x----X----",
    notes`3:1/2 5:1/2 8:2 - 7:3/2 5:1/2 3 1`, notes`1:7/2! 1:1/2~ 7:3/2 5:1/2 1:2!`, notes`- 1 3 5 -:2 5:2`],
  ["No signal", "e phrygian", "ghost", 132, "X----x------X--- X-----x---X--x--",
    notes`8:2 7 5 3:2 - 5`, notes`1:2! - 1:2~ 5:1/2~ 3:3/2 1`, notes`-:2 3:1/2 5:1/2 7 5:3 -`],
  ["Wiretap", "f# minor", "wire", 147, "X----------x--X- ---X-x------X---",
    notes`1 5:1/2 3:1/2 - 1 7:1/2 5:1/2 3:2 -`, notes`1:11/4! 1:3/4 5:3/2~ 3 1:2`, notes`5:2 - 7 8:3 7`],
  ["Third rail", "g phrygian", "reed", 141, "X-----x---x----- X--X--------x-x-",
    notes`5 4:1/2 3:1/2 1:3 - 3 4`, notes`1:3/2 1:1/2 1:2~ 8:1/2~ 7:3/2 5:2`, notes`1:3 3 5:3 -`],
  ["High beams", "e minor", "glass", 149, "X---x-x------x-- X----------X--X-",
    notes`8 -:1/2 5:1/2 7:2 3 5 1:2`, notes`1:3/2! 1:7/4 5:3/4~ 3:2 1:2`, notes`3:3 - - 7 5:2`],
  ["Dead letter", "f# dorian", "keys", 134, "X--X-------x---- --x---X-----X---",
    notes`5:1/2 7:1/2 8 5:2 4:1/2 3:1/2 1:2 -`, notes`1:5/2! -:1/2 1:3/2 4:3/2~ 5 1`, notes`-:3 1 3 4 3:2`],
  ["Night bus", "f dorian", "ghost", 136, "X-----X------x-- X--x--X----x----",
    notes`3:2 1:1/2 3:1/2 5 7:2 8 5`, notes`1:3! -:1/4 1:3/4 3:3/2~ 7:1/2~ 5:2`, notes`1:2 5 - 3:3 1`],
];

export default function trap(rand) {
  const i = (Number(rand.seed.split("/").at(-1)) - 1) % plates.length;
  const [title, key, timbre, bpm, kick, hook, slide, answer] = plates[i];
  const strip = { level: -2, room: -13, echo: -14, cut: 170, octave: 4 };
  const players = {
    drums: drums(i % 3 ? "tight" : "machine", { level: -3, press: 0.43, room: -60 }),
    snap: drums("wide", { level: -7, press: 0, room: -11, cut: 170 }),
    low: sub808({ level: -4.5, drive: 2.8, grit: 1.15, ring: 1.8, glide: i % 2 ? 0.08 : 0.05, duck: { by: "kick", under: 120, much: 0.45 } }),
    hook: timbre === "keys" ? piano(strip) : timbre === "ghost" ? voice("oh", strip) : timbre === "reed" ? flute(strip) : timbre === "wire" ? pluck(strip) : bell(timbre, strip),
    reply: i % 2 ? bell("glass", { ...strip, level: -7, pan: 0.25 }) : flute({ ...strip, level: -6, pan: -0.22 }),
    cloud: epiano({ level: -11, octave: 3, room: -8, cut: 165 }), yell: shout(i % 2 ? "hey" : "yo", { level: -7, echo: -8 }),
  };
  const clap = "--------X-------", dry = hits({ kick, clap });
  const hats = i % 2 ? "x-oxx-x-x---x-ox" : "x-x-x-o-x-x-x-x-";
  const beat = hits({ kick, clap, hat: hats }), hands = hits({ snare: "--------x-------" });
  const rattle = hits({ hat: "x-x-xx2-x-o-x-3- x-x-o-2-x-x-3-2-", open: "----------x----- ----------------" });
  const turn = hits({ hat: "x-o-x-o-xx3---2-", open: "--x-------------" });
  const roll = join(beat, stack(dry, join(hits({ hat: hats }), turn))), run = stack(rattle, dry);
  const lift = notes`1:3/2! 1:1/2 1:2~ 8:1/2~ 5:1/2 3:2 1`;
  const line = join(slide, slide, slide, lift), late = join(rest(0.5), slide.take(7.5), lift);
  const chords = notes`1+3+5:6 -:2 3+5+7:4 1+3+5:4`;
  const tag = join(hook.take(4), notes`5:1/2 7:1/2 5 3:1/2 1:3/2`);
  const refrain = join(hook, hook, tag, hook), ad = notes`-:7 1 -:6 5 -`.late(16);
  const desk = { room: room({ seconds: 2.5, size: 1.24, dark: 0.62, over: 190 }), echo: echo({ beats: 0.75, again: 0.37, into: "room" }) };
  const chorus = { bars: 8, heat: 0.97, drums: roll, snap: hands, hook: refrain, low: line, yell: ad };
  return song({ title, key, bpm, players, desk, master: { loud: 0.5, top: 1 } }, function* () {
    yield { name: "Cold open", bars: 4, heat: 0.68, hook, drums: beat, low: slide, gap: 0.5 };
    yield { name: "Hook", ...chorus };
    yield { name: "Rebuttal", ...chorus, reply: answer.late(8), drums: join(roll, run, beat) };
    yield { name: "Verse", bars: 12, heat: 0.8, drums: join(dry, beat), hook: tag.late(8), low: late, cloud: chords };
    yield { name: "Triplets", bars: 8, heat: 0.86, drums: join(beat, run), low: line, reply: answer, yell: ad, gap: 1 };
    yield { name: "Double", ...chorus, drums: join(run, roll, run), cloud: chords };
    yield { name: "Through glass", bars: 8, heat: 0.35, cloud: chords, hook: hook.late(8), move: { hook: { level: -9, echo: -8 } } };
    yield { name: "Last word", bars: 4, heat: 0.71, hook: tag, drums: join(dry, run), low: slide, gap: 1 };
    yield { name: "Back seat", ...chorus, drums: join(run, run, roll), low: join(lift, slide), reply: answer.late(8) };
    yield { name: "Full beam", ...chorus, heat: 1, hook: join(tag, hook, tag, hook), reply: answer, cloud: chords, gap: 0.5 };
    yield { name: "Gone", bars: 4, heat: 0.5, hook: tag, drums: dry.take(4).lasting(16), low: slide.lasting(16) };
  });
}
