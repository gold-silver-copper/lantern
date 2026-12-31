// The left hand knows the tune. Across the room the other guitarist holds his nerve
// on the fifth while the tune runs over it. The clean guitar remembers both parts.
import { echo, hits, join, notes, room, song, stack } from "../../../music/index.js";
import { bass, clean, drums, guitar, scream } from "../../../players/index.js";

const hymns = [
  ["Wolf sun", "e minor", 204, notes`1:4 -1:4 3:4 0:4`, notes`8:2 7 5 6 8 10:2 10 9 7:2 9 8 7 5`, notes`5:4 3:2 1:2 5:2 7:2 4:4`],
  ["The cairn", "d phrygian", 172, notes`1:4 2:4 1:4 4:4`, notes`5 8:2 5 6:2 4:2 5 3 1:2 4 6 8:2`, notes`3:2 5:2 6:4 3:4 8:2 6:2`],
  ["Black frost", "f# minor", 212, notes`1:4 3:4 -1:4 0:4`, notes`8 10 8 5 7:2 10:2 8 6 3 6 7:3 9`, notes`5:4 7:4 3:4 4:2 7:2`],
  ["Noon burial", "c# minor", 158, notes`1:4 4:4 -1:4 1:4`, notes`3:2 5 8 6 4 6:2 8:3 6 5 3 1:2`, notes`5:4 8:4 3:4 5:3 3`],
  ["Salt altar", "e phrygian", 196, notes`1:4 2:4 4:4 2:4`, notes`8 5 3 5 6:2 9:2 8 6 4:2 6 4 2:2`, notes`5:3 3 4:4 8:2 6:2 4:4`],
  ["Widow pine", "d minor", 181, notes`1:4 0:4 -1:4 3:4`, notes`5:3 3 4 7 9:2 8 6 3 6 7:2 5:2`, notes`1:2 3:2 4:4 3:4 7:4`],
  ["Winter law", "f minor", 217, notes`1:4 -1:4 4:4 0:4`, notes`8 3 5 3 6:2 8 10 11 8 6:2 7 9 7:2`, notes`5:4 3:4 8:4 4:4`],
  ["Thorn crown", "eb minor", 189, notes`1:4 3:4 0:4 -1:4`, notes`8:3 10 12:2 10 7 9 7 4:2 6 8 6 3`, notes`3:2 5:2 7:4 4:4 3:4`],
];

export default function blackMetal(rand) {
  const i = (Number(rand.seed.split("/").at(-1)) - 1) % hymns.length;
  const [title, key, bpm, roots, top, under] = hymns[i];
  const cold = i % 2, words = rand.pick("shriek", "fry", "howl"), kit = cold ? "metal" : "blast";
  const players = {
    drums: drums(kit, { level: -5, press: 0, room: -24 }),
    bass: bass({ level: -7, octave: 2, grit: 0.55, duck: { by: "kick", under: 120, much: 0.52 } }),
    left: guitar("black", { level: -4, octave: 3, pan: -0.76, room: -14, cut: 110 }),
    right: guitar(cold ? "cold" : "ember", { level: -6, octave: 3, pan: 0.76, room: -14, cut: 110 }),
    cry: scream(words, { level: -6, room: -12, echo: -16 }), throat: scream("growl", { level: -8, room: -15 }),
    clean: clean({ level: -5, octave: 3, room: -5, echo: -12, cut: 130 }),
  };
  const tremolo = (line) => line.with({ tone: "tremolo", wob: 4 });
  const blast = hits({ kick: "X-x-X-x-X-x-X-x-", snare: "-x-x-X-x-x-x-X-x", ride: "x-x-x-x-x-x-x-x-" });
  const storm = hits({ kick: "XxxxXxxxXxxxXxxx", snare: "----X-------X---", open: "x---x---x---x---" });
  const slow = hits({ kick: "X-----x-------xx X--x-------x----", snare: "--------X-------", china: "X---x---x---x---" });
  const run = hits({ kick: "X-xxX-xxX-xxX-xx", snare: "----X-------X---", bell: "x-x-x-x-x-x-x-x-" });
  const spill = hits({ kick: "XxxxXxxxX-x-x-x-", snare: "----X---xx------", tom: "----------xxx---", floor: "-------------xxx", crash: "X---------------" });
  const eight = (a, b) => join(a.loop(16), b.loop(12), spill);
  const struck = roots.struck("X-x-X-x-X-x-X-x-"), rush = eight(blast, storm), earth = eight(slow, run);
  const screamLine = cold ? notes`-:2 5:5 - 3 4 5:4 -:2 8:7 - 7 5 3:3 -:3` : notes`1:3 - 3 5:6 -:5 8:2 7 5:5 -:2 3 1:4 -`;
  const roar = notes`-:12 1:3 - -:11 5 1:3 -`;
  const opening = { bars: 8, heat: 0.91, drums: cold ? earth : rush, bass: struck, left: tremolo(top), right: tremolo(under) };
  const verse = { ...opening, bars: 16, drums: rush, cry: screamLine, move: { right: { level: -9 } } };
  const march = { ...opening, drums: earth, right: tremolo(roots), throat: roar, bass: roots, heat: 0.8 };
  const summit = { ...opening, bars: 16, heat: 1, drums: eight(storm, blast), left: join(tremolo(top), tremolo(top.octave(1))), cry: screamLine.late(32) };
  const bare = stack(top, under.octave(-1).loud(0.65));
  const desk = { room: room({ seconds: cold ? 2 : 1.4, size: 1.5, dark: 0.27, over: 180 }), echo: echo({ beats: 1.5, again: 0.34, into: "room" }) };
  const beacons = { name: "Beacons", bars: 4, heat: 0.73, left: tremolo(top), move: { left: { pan: [0, 0, -0.5], level: -6 } } };
  const hunt = { name: "Hunt", bars: 16, heat: 0.84, left: tremolo(top), bass: struck, drums: rush, cry: screamLine, move: { left: { pan: -0.25 }, drums: { level: -7 } } };
  const iron = { name: "Iron", ...march, drums: slow, move: { right: { level: -10 }, drums: { level: -7 } } };
  const face = { name: "North face", ...summit }, white = { name: "Whiteout", ...verse, bars: 8, drums: eight(blast, blast), gap: 0.5 };
  const ice = { name: "Below ice", bars: 12, heat: 0.35, clean: bare.fast(0.5), move: { clean: { level: -8 } } };
  const burial = { name: "Burial", ...march, left: top, right: under, clean: bare, drums: slow, move: { left: { level: -8 }, right: { level: -10 }, clean: { level: -8 } }, heat: 0.71, gap: 0.75 };
  const avalanche = { name: "Avalanche", ...summit, throat: roar, drums: rush };
  const ridge = { name: "The ridge", ...verse, drums: eight(storm, run), right: tremolo(roots) };
  const fire = { name: "Last fire", ...opening, drums: eight(blast, storm), cry: screamLine, heat: 1, move: { drums: { level: -2 }, bass: { level: -5 }, left: { level: -2 }, right: { level: -4 }, cry: { level: -4 } } };
  const ash = { name: "Ash", bars: 4, heat: 0.62, left: notes`8:16`, right: notes`5:16`, bass: notes`1:12`, drums: hits({ kick: "X", crash: "X" }, 16) };
  const plans = [
    [beacons, hunt, iron, face, white, ice, burial, avalanche, ridge, fire, ash],
    [beacons, iron, burial, hunt, face, white, ice, ridge, avalanche, fire, { ...burial, bars: 12 }, ash],
    [beacons, hunt, white, avalanche, iron, ice, ridge, white, { ...ice, bars: 8 }, burial, face, fire, ash],
    [beacons, { ...ice, bars: 4 }, iron, hunt, face, ridge, burial, ice, avalanche, white, fire, ash],
  ];
  return song({ title, key, bpm, players, desk, master: { loud: 0, top: -3 } }, function* () { yield* plans[i % 4]; });
}
