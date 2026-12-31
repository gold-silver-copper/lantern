import { song, notes, chords, hits, join, room, echo, rest } from "../../../music/index.js";
import { drums, sub808, wobble, shout, haze, pluck, bell, supersaw, sweeps } from "../../../players/index.js";

function siren() {
  return notes`8:3 7 | 5:2 3:2 | 5 7 8:2 | 7:3 -`;
}
function heat() {
  return notes`3 5 8:2 | 6:2 5 - | 3 5 10:2 | 7:4`;
}
function orbit() {
  return notes`5:2 4 3 | 1:3 - | - 3 5 8 | 7:3 5`;
}
function current() {
  return notes`1:1/2 3:1/2 5:2 3 | 4:2 -:2 | 1:1/2 3:1/2 5:2 8 | 7 5 2:2`;
}
function wire() {
  return notes`5 - 8 5 | 6 - 8 6 | 5 - 10 8 | 7:2 5:2`;
}
function switchback() {
  return notes`- 1 3 5 | 8:4 | - 8 7 5 | 4 2:3`;
}
function burn() {
  return notes`3:3/2 2:1/2 1:2 | 6:3 5 | 3:3/2 2:1/2 1:2 | 7,:4`;
}
function silo() {
  return notes`1:2 5:3/2 3:1/2 | 1 4:2 - | 8:2 5:3/2 3:1/2 | 2:4`;
}
function knock() {
  return hits({
    kick: "X-----x-----x--- X---------x--x--",
    hat: "x-o-x-o-x---x-x- x-o-x-x-x---x-2-",
    open: "----------o----- ------x---------",
  });
}
function lurch() {
  return hits({
    kick: "X-----------X--- X----x----x-----",
    ride: "X---x---x---x--- X---x---x-x---x-",
  });
}
function iron() {
  return hits({
    snare: "--------X-------",
    clap: "--------x-------",
  });
}
function demand() {
  return join(
    notes`1:2*1 -:2 | 1:3/2*2 3:1/2@bite -:2`,
    notes`1:2*3 -:2 | 4@fall 3@fall -:2`
  );
}
function bite() {
  return join(
    notes`1:3/2*2 8:1/2@bite -:2 | 3:2*1 -:2`,
    notes`1:1/2@bite 1:3/2*3 -:2 | 1:2*4 -:2`
  );
}
function spit() {
  return join(
    notes`1@bite 5@fall -:2 | 1:2*3 -:2`,
    notes`3:2*2 -:2 | 1:3/2*4 1:1/2 -:2`
  );
}
function answer() {
  return join(
    notes`-:5/2 1:3/2*2 | -:3 5:1/2 3:1/2`,
    notes`-:5/2 1:3/2*4 | -:5/2 5 3:1/2`
  );
}
function snap() {
  return join(
    notes`-:5/2 8:1/2 5:1/2 3:1/2 | -:5/2 1:3/2*4`,
    notes`-:5/2 3:3/2*3 | -:3 1*4`
  );
}
function rupture() {
  return notes`1:80!`.curve({
    rate: [1, 2, 1, 0.5, 0.125, 3, 4, 0.5, 2, 6, 1],
    into: [0, 0.5, 1, 0.3, 1.5, 2, 0, 1.6, 0.4],
    glide: [0, 0, 3, 0, 0, -5, 0, 0, 12, 0, -12],
    open: [0.1, 0.74, -0.4, 0.8, 0.1, -0.4, 0.95],
    grit: [-0.3, 0.8, 0.2, 0.95],
  });
}
function roll() {
  return join(
    hits({ snare: "----x-------x---" }).loop(8),
    hits({ snare: "x---x---x-x-x-x- xxxxxxxx22223333" })
  );
}
function bedrock() {
  return notes`1:4 | 1:7/2 3:1/2 | 1:4 | 4:2 3 1`;
}

export default function dubstep(rand) {
  const index = (Number(rand.seed.split("/").at(-1)) || 1) - 1;
  const take = index % 8, mix = Math.floor(index / 8);
  const hook = [siren, heat, orbit, current, wire, switchback, burn, silo][take];
  const question = [demand, bite, spit][index % 3];
  const step = (take + mix) % 2 ? lurch : knock;
  const over = take % 2 ? chords`i | iv | i | v` : chords`i | VI | III | VII`;
  const first = rand.pick("growl", "wub", "horn", "deep");
  const second = rand.pick("bark", "talk", "yoi");
  const kit = take % 3 ? "tight-heavy" : "steel";
  const players = {
    call: wobble(first, { level: first === "deep" ? -2.5 : -4.5, sub: 0, duck: 0.46, room: -60, into: [second, "tear"] }),
    reply: wobble(second, { level: -4.5, sub: 0, goes: "bite", room: -28, into: ["grind"] }),
    kick: drums(kit, { level: -1.5, press: 0.4, room: -60 }),
    snare: drums(kit, { level: -2, press: 0.48, room: -60, shaft: -9 }),
    sub: sub808({ level: -7, drive: 1.4, ring: 8, grit: 0.42, duck: { by: "kick", under: 140, much: 0.72 } }),
    tune: take % 2 ? bell("glass", { level: -2 }) : pluck({ level: -3, bright: 0.78, octave: 4 }),
    chords: haze("dark", { octave: 3, level: -11, cut: 190 }),
    flare: supersaw({ octave: 4, level: -7, open: 3100, duck: 0.6 }),
    air: sweeps({ level: -6 }), voice: shout("go", { level: -5, echo: -9 }),
  };
  function intro(hook) {
    return { name: "intro", bars: 8, heat: 0.6,
      tune: hook(), chords: over, kick: step(), snare: iron(),
      call: join(rest(8), question().take(8)),
      move: { snare: { level: -4 }, kick: { level: -3.5 } },
      sweep: { call: [0.25, 0.69] } };
  }
  function build() {
    return { name: "build", bars: 4, heat: 0.63,
      snare: roll().loud(0.66), voice: join(rest(13), notes`5:2! -`),
      air: hits({ rise: "X" }, 14).lasting(16).loud(0.65),
      flare: hook().loud(0.72), sweep: { flare: [0.16, 1] }, gap: 1 };
  }
  function drop(question, harder) {
    return { name: "drop", bars: 16, heat: harder ? 1 : 0.96,
      call: question().how({ into: harder ? [0, 1, 2, 1] : [0, 0.4, 0] }),
      reply: harder ? snap().how({ into: [0, 1, 0] }) : answer(),
      sub: bedrock(), kick: step(), snare: iron(),
      flare: join(rest(16), hook()), air: hits({ boom: "X---" }, 16),
      tune: harder ? join(hook().octave(1), rest(16)) : rest(4),
      move: { call: { level: players.call.level + 4.5 }, reply: { level: 0 },
        snare: { level: 1.5 }, kick: { level: 1.5 }, sub: { level: -4.25 } } };
  }
  function bridge(hook) {
    return { name: "bridge", bars: 8, heat: 0.42,
      chords: over, tune: hook().fast(0.5),
      sub: notes`1:8 -:8`, kick: step().only("hat", "ride"), gap: 1 };
  }
  function undertow() {
    return { name: "undertow", bars: 20, heat: 0.97,
      call: rupture(), sub: notes`1:8 1:4 1:4`,
      kick: step(), snare: iron(),
      tune: join(rest(32), hook(), rest(16), hook().octave(1)),
      move: { call: { level: [-1, -3, 0, -2] }, snare: { level: -0.5 }, sub: { level: -6 } } };
  }
  function echoChamber() {
    return { name: "echoChamber", bars: 16, heat: 0.78,
      reply: join(rest(8), answer().take(8)),
      call: join(demand().take(8), rest(8)),
      sub: notes`1:8 3:4 4:2 3:2`, tune: hook().fast(0.5),
      snare: iron().loud(0.7), kick: step().only("kick") };
  }
  function release(hook) {
    return { name: "release", bars: 4, heat: 0.55,
      chords: over, tune: hook(), snare: iron().take(4).lasting(16) };
  }
  const title = ["All Clear", "Heat Sink", "Low Orbit", "Undercurrent", "Live Wire", "Switchback", "Afterburn", "Silo"][take];
  const key = `${rand.pick("e", "f", "f#", "g")} minor`;
  const desk = { shaft: room({ seconds: 0.68, size: 0.6, over: 180 }), room: room({ seconds: 2.7, over: 220 }), echo: echo({ beats: 0.75, again: 0.4 }) };
  return song({ title, key, bpm: rand.int(138, 144), players, desk, master: { loud: 1, top: -1 } }, function* () {
    const shape = (take + mix) % 3;
    if (shape === 1) {
      yield intro(hook);
      yield build();
      yield undertow();
      yield bridge(hook);
      yield drop(question, false);
      yield build();
      yield drop(bite, true);
      return;
    }
    if (shape === 2) {
      yield intro(hook);
      yield build();
      yield drop(question, false);
      yield echoChamber();
      yield bridge(hook);
      yield undertow();
      yield build();
      yield drop(demand, false);
      yield bridge(hook);
      yield drop(bite, true);
      yield release(hook);
      return;
    }
    yield intro(hook);
    yield build();
    yield drop(question, false);
    yield bridge(hook);
    yield undertow();
    yield build();
    yield drop(spit, true);
    yield release(hook);
  });
}
