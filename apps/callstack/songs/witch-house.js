import { song, notes, chords, hits, tape, join, rest, room, echo } from "../../../music/index.js";
import { drums, sub808, bell, musicbox, deck, supersaw, witch, voice, choir } from "../../../players/index.js";

function orchard() {
  return join(
    notes`5:3 3 | 1:3 -`,
    notes`5:3 3 | 2:2 3 2`
  );
}
function salt() {
  return join(
    notes`- 1:1/2 3:1/2 5:2 | 6:3 5`,
    notes`- 1:1/2 3:1/2 5:2 | 4:4`
  );
}
function mirror() {
  return join(
    notes`8:2 7 5 | 3:4`,
    notes`- 3 5:2 | 7:3 5`
  );
}
function fever() {
  return join(
    notes`1:3/2 3:1/2 1:2 | 4:3 3`,
    notes`1:3/2 3:1/2 1:2 | 2:3 -`
  );
}
function river() {
  return join(
    notes`3:2 1:1/2 3:3/2 | 6:3 -`,
    notes`3:2 1:1/2 3:3/2 | 2:3 1`
  );
}
function hollow() {
  return join(
    notes`5:2 8:2 | 6:3 4`,
    notes`5:2 8:2 | 7:4`
  );
}
function chapel() {
  return join(
    notes`1:3 5 | 6:3 5`,
    notes`3:3 5 | 7:2 5:2`
  );
}
function bone() {
  return join(
    notes`-:2 3 1 | 4:3 1`,
    notes`-:2 3 1 | 2:2 1 7,`
  );
}
function pulse() {
  return hits({
    kick: "X---------x----- X-----x-----x---",
    snare: "--------X-------",
    hat: "--x---o---x---o- --x---x---o---32",
  });
}
function procession() {
  return hits({
    kick: "X---o-----X----- X------x----x---",
    clap: "--------X-------",
    hat: "x---x---x---x--- x---x---x-o-2---",
  });
}
function flood() {
  return hits({
    kick: "X---x---X---x--- X---x---X-----xx",
    clap: "--------X-------",
    open: "--o---x---o---x-",
    hat: "X---x---X---x--- X-x-x---X---2-3-",
  });
}
function earth() {
  return notes`1:4 | 6:3 6~ | 3:4 | 7:3 8`;
}
function moss() {
  return notes`1:3 8~ | 4:4 | 1:3 3~ | 5:4`;
}
function spell() {
  return notes`1:7/2 1:1/2~ | 6:4 | 1:4 | 5:3 5`;
}
function reply() {
  return notes`-:4 | 8:3 6 | 5:4 | 7:3 -`;
}
function shadow(hook) {
  const breath = witch({ voiced: 0.82, vowel: "a", octave: 5 });
  const print = tape(hook(), breath, { worn: 0.83, room: 0.53 });
  return print.pitch(-12).fast(0.5).crush(3);
}

export default function witchHouse(rand) {
  const index = (Number(rand.seed.split("/").at(-1)) || 1) - 1;
  const take = index % 8, mix = Math.floor(index / 8);
  const hook = [orchard, salt, mirror, fever, river, hollow, chapel, bone][take];
  const bass = [earth, spell, earth, moss, spell, earth, earth, moss][(take + mix) % 8];
  const over = bass === earth ? chords`i | VI | III | VII` : bass === moss ? chords`i | iv | i | v` : chords`i | VI | i | v`;
  const step = (take + mix) % 2 ? procession : pulse;
  const sound = { octave: 5, level: -3, room: -7, echo: -11, duck: 0.18 };
  const players = {
    tune: take % 3 === 1 ? musicbox(sound) : bell(take % 2 ? "dark" : "glass", sound),
    ghost: deck({ level: -2, room: -7, echo: -13, cut: 200 }),
    beat: drums(take % 2 ? "tight" : "dusty", { level: -2.5, room: -22, press: 0.2 }),
    floor: sub808({ level: -4, ring: 3.5, drive: 3.5, grit: 0.8, glide: 0.14, duck: { by: "kick", under: 145, much: 0.8 } }),
    wall: supersaw({ octave: 4, level: -10, open: rand.int(1900, 3200), detune: 0.71, attack: 0.08, release: 0.75, duck: 0.78, cut: 165, room: -11 }),
    smoke: voice("oo", { octave: 3, level: -7, room: -5 }),
    saints: choir({ parts: ["alto", "soprano"], singers: 3, vowel: "a", octave: 4, level: -7, press: 0.5, room: -8 }),
  };
  const tapeLoop = shadow(hook);
  function intro(hook) {
    return { name: "intro", bars: 4, heat: 0.63,
      tune: hook(), ghost: tapeLoop, beat: step(),
      wall: over, sweep: { wall: [0.12, 0.47] } };
  }
  function verse(hook, again) {
    return { name: "verse", bars: 8, heat: 0.66,
      beat: step().loud(0.74), floor: bass().loud(0.7), ghost: tapeLoop.loud(0.7),
      tune: join(rest(16), hook().octave(-1).loud(0.8)),
      smoke: again ? reply() : rest(4), gap: 0.5 };
  }
  function pre() {
    return { name: "pre", bars: 4, heat: 0.46,
      saints: reply().loud(0.84), wall: chords`iv | VI | VII | v`.loud(0.56),
      beat: step().without("kick").loop(12).lasting(16), ghost: tapeLoop.loud(0.66),
      sweep: { wall: [0.16, 0.48, 1, 0.12] }, gap: 1 };
  }
  function chorus(hook, last) {
    return { name: "chorus", bars: 12, heat: last ? 1 : 0.96,
      tune: hook().loud(1.14), wall: over, floor: bass(),
      beat: join(step().loop(16), flood().loop(last ? 32 : 16), step().loop(16)),
      ghost: tapeLoop, saints: join(rest(16), reply(), last ? hook() : rest(16)),
      sweep: { wall: [0.86, 1, 0.73, 1] } };
  }
  function bridge() {
    return { name: "bridge", bars: 8, heat: 0.41,
      ghost: tapeLoop, smoke: hook().fast(0.5),
      tune: join(rest(16), reply()), move: { ghost: { echo: [-19, -6] } } };
  }
  function afterimage(hook) {
    return { name: "afterimage", bars: 16, heat: 0.69,
      ghost: tapeLoop.reverse().loud(0.65),
      tune: join(rest(32), hook().fast(0.5)),
      saints: notes`6:6 5:2 4:8 8:6 6:2 5:6 -:2`,
      floor: join(rest(32), notes`6:8 4:8 1:8 5:8`),
      beat: step().only("hat", "snare"), sweep: { ghost: [0.1, 1, 0.45] } };
  }
  function dusk() {
    return { name: "dusk", bars: 4, heat: 0.45,
      ghost: tapeLoop, tune: hook().take(12).lasting(16),
      sweep: { ghost: [1, 0.12] } };
  }
  const title = ["Orchard Fire", "Salt in the Bed", "Mirror Lake", "Fever Dream", "The River Knows", "Hollow Eyes", "Chapel of Smoke", "Bone China"][take] + (mix ? ` · ${mix + 1}` : "");
  const key = `${rand.pick("e", "f", "f#", "g")} minor`;
  const desk = { room: room({ seconds: 5.6, size: 2.15, dark: 0.68, over: 180 }), echo: echo({ beats: 1.5, again: 0.45, into: "room" }) };
  return song({ title, bpm: rand.int(106, 125), key, players, desk, master: { loud: 0.6, top: -3 } }, function* () {
    const shape = (take + mix) % 3;
    if (shape === 1) {
      yield chorus(hook, false);
      yield verse(hook, false);
      yield pre();
      yield chorus(hook, false);
      yield bridge();
      yield verse(hook, true);
      yield pre();
      yield chorus(hook, true);
      return;
    }
    if (shape === 2) {
      yield intro(hook);
      yield verse(hook, false);
      yield verse(hook, true);
      yield pre();
      yield chorus(hook, false);
      yield bridge();
      yield afterimage(hook);
      yield verse(hook, true);
      yield pre();
      yield chorus(hook, false);
      yield pre();
      yield chorus(hook, true);
      yield dusk();
      return;
    }
    yield intro(hook);
    yield verse(hook, false);
    yield pre();
    yield chorus(hook, false);
    yield verse(hook, true);
    yield bridge();
    yield pre();
    yield chorus(hook, true);
    yield dusk();
  });
}
