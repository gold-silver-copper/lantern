import { song, notes, chords, hits, join, rest, room, echo } from "../../../music/index.js";
import { drums, bass, guitar, clean, scream, organ } from "../../../players/index.js";

function ravine() {
  return join(
    notes`8:2 7 5 | 6:3 4 | 5:2 3:2 | 2:3 5`,
    notes`8:2 7 5 | 6:2 8:2 | 10:3 8 | 7:4`
  );
}
function altar() {
  return join(
    notes`5 8 5:2 | 6 9 6:2 | 5 8 5:2 | 4 2 4 2`,
    notes`5 8 5:2 | 6 9 6:2 | 8:3 7 | 5:4`
  );
}
function thorns() {
  return join(
    notes`1 3 5 7 | 8:3 6 | 5:3 3 | 2:4`,
    notes`1 3 5 7 | 8:2 6:2 | 5 3 5 7 | 8:4`
  );
}
function stone() {
  return join(
    notes`8:3 5 | 9:3 6 | 8:2 7 5 | 4:2 2:2`,
    notes`8:3 5 | 9:3 6 | 5 4 3 2 | 1:4`
  );
}
function north() {
  return join(
    notes`3:2 1 3 | 4:2 1 4 | 5:2 3 5 | 7:3 5`,
    notes`3:2 1 3 | 4:2 6 8 | 10:2 8 5 | 7:4`
  );
}
function smoke() {
  return join(
    notes`5:3 4 | 2:2 4:2 | 5:3 4 | 2:4`,
    notes`5:3 4 | 2:2 4:2 | 8:3 5 | 4 2:3`
  );
}
function frost() {
  return join(
    notes`5:3 8 | 6 4 6 8 | 5:3 8 | 7:3 5`,
    notes`5:3 8 | 6 4 6 8 | 10:2 8:2 | 7:2 5 4`
  );
}
function cairn() {
  return join(
    notes`3 1 5:2 | 4 2 6:2 | 5 3 1 3 | 4:3 2`,
    notes`3 1 5:2 | 4 2 6:2 | 8 7 5 4 | 3:4`
  );
}
function blast() {
  return hits({
    kick: "X-x-x-x-X-x-x-x-",
    snare: "-x-x-x-x-X-x-x-x",
    ride: "X-x-x-x-x-x-x-x-",
    crash: "X--------------- ----------------",
  });
}
function gallop() {
  return hits({
    kick: "XxxxXxxxXxxxXxxx XxxxXxxxXxxxX-x-",
    snare: "----X-------X---",
    china: "X---x---x---x---",
  });
}
function toll() {
  return hits({
    kick: "X-----xx----x--- X--x--xx--x-----",
    snare: "--------X-------",
    crash: "X---o---x---o---",
  });
}
function burial() {
  return hits({
    kick: "XxxxXxxxX---X---",
    snare: "----X---x-x-xx3x",
    tom: "---------x-x----",
    floor: "------------xxX-",
  });
}
function wind() {
  return notes`1:4 | 1:2 4:2 | 3:3 1 | 2:4`;
}
function ice() {
  return notes`1:4 | 2:2 4:2 | 3:2 1:2 | 2:3 1`;
}
function curse() {
  return join(
    notes`1:2! - 1 | 3:3 1 | - 1 1:2 | 2:3 -`,
    notes`-:2 1 3 | 4:3! - | 3:2 1:2 | -:4`
  ).curve({ grit: [0.2, 0.92, 0.3], open: [0.9, -0.2, 0.74] });
}
function tremolo(line) {
  return join(line.slices(Number(line.len) * 4));
}
function drumsOfWar(beat) {
  return join(beat().loop(28), burial());
}

export default function blackMetal(rand) {
  const index = (Number(rand.seed.split("/").at(-1)) || 1) - 1;
  const take = index % 8, mix = Math.floor(index / 8);
  const hook = [ravine, altar, thorns, stone, north, smoke, frost, cairn][take];
  const pedal = take % 2 ? ice : wind;
  const over = take % 2 ? chords`i | II | i | II` : chords`i | VI | III | VII`;
  const beat = (take + mix) % 3 ? gallop : blast;
  const players = {
    left: guitar(take % 3 ? "black" : "cold", { octave: 3, level: -4.5, pan: -0.76, room: -13 }),
    right: guitar(take % 3 ? "cold" : "black", { octave: 3, level: -6, pan: 0.76, room: -15 }),
    drums: drums("blast", { level: -5.5, press: 0, room: -22 }),
    low: bass({ octave: 2, level: -6, grit: 0.58, duck: { by: "kick", under: 120, much: 0.52 } }),
    throat: scream(take % 3 === 2 ? "howl" : "shriek", { level: -7, room: -11, echo: -18 }),
    pit: scream("growl", { level: -8, room: -14 }),
    chapel: organ("principal", { level: -11, octave: 3, room: -8 }),
    acoustic: clean({ level: -4, octave: 3, room: -7 }),
  };
  function opening(hook) {
    return { name: "opening", bars: 8, heat: 0.66,
      left: tremolo(hook()),
      move: { left: { pan: 0, room: -9, level: take % 3 ? -8.5 : -4.75 } } };
  }
  function verse(beat) {
    return { name: "verse", bars: 16, heat: 0.81,
      drums: drumsOfWar(beat), left: tremolo(pedal().up(4)),
      right: over.roots().struck("X-xxX-xxX-xxX-xx"),
      low: over.roots().struck("X-x-x-x-X-x-x-x-"),
      throat: join(curse(), rest(32)), pit: join(rest(32), curse()) };
  }
  function chorus(hook, last) {
    return { name: "chorus", bars: 16, heat: last ? 1 : 0.96,
      left: tremolo(hook()), right: tremolo(join(pedal(), hook().skip(16).up(-2))),
      drums: join(drumsOfWar(gallop), drumsOfWar(blast)),
      low: over.roots().struck("X-x-x-x-x-x-x-x-"),
      throat: join(rest(32), curse()), chapel: last ? hook().octave(1) : over,
      move: { left: { level: last ? -2 : -3 }, right: { level: -4.5 },
        low: { level: -5 }, drums: { level: last ? -3 : -4 } } };
  }
  function winter() {
    return { name: "winter", bars: 12, heat: 0.48,
      acoustic: hook().fast(1 / 2), chapel: over,
      low: join(rest(32), over.roots()), gap: 1 };
  }
  function burialGround() {
    return { name: "burialGround", bars: 12, heat: 0.87,
      pit: curse(), drums: toll(), low: over.roots(),
      left: over.roots().struck("X-----xx----x---"),
      right: hook().fast(1 / 2), gap: 0.5 };
  }
  function vigil(hook) {
    return { name: "vigil", bars: 4, heat: 0.43,
      acoustic: hook().skip(16), chapel: notes`1+5:8 4+6:4 5+7:4`,
      throat: join(rest(12), notes`1:3! -`).loud(0.73), gap: 1 };
  }
  function procession() {
    return { name: "procession", bars: 16, heat: 0.74,
      acoustic: over.arp(0.5), chapel: pedal().fast(0.5),
      right: join(rest(32), tremolo(hook())),
      drums: join(rest(32), toll().loop(32)), pit: curse() };
  }
  function ash() {
    return { name: "ash", bars: 4, heat: 0.58,
      acoustic: hook().skip(16), chapel: notes`1+5:16` };
  }
  const title = ["Ravine", "Altar of Fir", "Crown of Thorns", "Standing Stone", "True North", "A Column of Smoke", "Hoarfrost", "Cairn"][take];
  const key = `${rand.pick("c#", "d", "e", "f")} ${take % 2 ? "phrygian" : "minor"}`;
  const desk = { room: room({ seconds: 1.55, size: 1.3, dark: 0.38, over: 200 }), echo: echo({ beats: 1.5, again: 0.28, into: "room" }) };
  return song({ title, bpm: rand.int(172, 211), key, players, desk, master: { loud: 0, top: -3 } }, function* () {
    const shape = (take + mix) % 3;
    if (shape === 1) {
      yield chorus(hook, false);
      yield verse(blast);
      yield burialGround();
      yield winter();
      yield procession();
      yield verse(gallop);
      yield vigil(hook);
      yield chorus(hook, true);
      return;
    }
    if (shape === 2) {
      yield opening(hook);
      yield verse(gallop);
      yield verse(blast);
      yield chorus(hook, false);
      yield winter();
      yield procession();
      yield burialGround();
      yield verse(beat);
      yield blastReturn();
      yield winter();
      yield vigil(hook);
      yield chorus(hook, true);
      yield ash();
      return;
    }
    yield opening(hook);
    yield verse(blast);
    yield chorus(hook, false);
    yield verse(beat);
    yield winter();
    yield burialGround();
    yield vigil(hook);
    yield chorus(hook, true);
    yield blastReturn();
    yield ash();
  });
  function blastReturn() {
    return { name: "blastReturn", bars: 8, heat: 1,
      drums: drumsOfWar(blast), low: over.roots(),
      left: tremolo(hook()), right: tremolo(join(pedal(), hook().skip(16).up(-2))), throat: curse() };
  }
}
