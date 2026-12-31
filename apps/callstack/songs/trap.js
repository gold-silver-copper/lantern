import { song, notes, chords, hits, join, rest, room, echo } from "../../../music/index.js";
import { drums, sub808, bell, piano, flute, pluck, voice, haze, shout } from "../../../players/index.js";

function ransom() {
  return join(
    notes`5! -:1/2 8:1/2 7 5 | 3:3 -`,
    notes`5! -:1/2 8:1/2 7 5 | 4:2 2:3/2 3:1/2`
  );
}
function velvet() {
  return join(
    notes`-:1/2 3:1/2 5:2 3 | 1:2 - 1:1/2 2:1/2`,
    notes`3:1/2 5:1/2 8:2 7 | 5:2 -:1/2 4:1/2 2`
  );
}
function frost() {
  return join(
    notes`8:2 5:1/2 6:1/2 5 | - 3:2 -`,
    notes`8:2 5:1/2 6:1/2 5 | 4 3 2:2`
  );
}
function signal() {
  return join(
    notes`1:1/2 1:1/2 - 5:3/2 4:1/2 | 3 - 3 1`,
    notes`1:1/2 1:1/2 - 8:3/2 7:1/2 | 5:2 - 2`
  );
}
function change() {
  return join(
    notes`-:1/2 5:1/2 5:1/2 3:3/2 1 | 3:2 - 1`,
    notes`-:1/2 5:1/2 5:1/2 3:3/2 8 | 7:2 5:1/2 4:1/2 2`
  );
}
function ashes() {
  return join(
    notes`- 5:1/2 8:1/2 10:2 | 8 6:2 -`,
    notes`- 5:1/2 8:1/2 10 8 | 7:3 5`
  );
}
function toll() {
  return join(
    notes`1 5 3 -:1/2 1:1/2 | 4:2 - 3`,
    notes`1 5 3 -:1/2 1:1/2 | 7,:2 - 7,`
  );
}
function copper() {
  return join(
    notes`5:1/2 4:1/2 3:2 - | 6:1/2 5:1/2 3:2 -`,
    notes`8:1/2 7:1/2 5:2 - | 4 2:2 -`
  );
}

function brake() {
  return join(
    notes`1:5/2! -:1/2 8:1/2~ 1:1/2 | 6:3 6`,
    notes`3:3/2 -:1/2 3:2 | 7:5/2 7:1/2~ 1`
  );
}
function lean() {
  return join(
    notes`1:3 1:1/2~ 8:1/2 | 4:3/2 -:1/2 4:2`,
    notes`6:7/2 6:1/2~ | 5:2 -:1/2 5:3/2`
  );
}
function creep() {
  return join(
    notes`1:2! 1:3/2 -:1/2 | 6:2~ 8:1/2~ 6:3/2`,
    notes`1:3/2 - 1:3/2 | 7:3 7:1/2~ 8:1/2`
  );
}
function sway() {
  return join(
    notes`1:7/2 8:1/2~ | 6:5/2 6:3/2`,
    notes`3:3/2 3:1/2 - 3 | 5:3~ 8:1/2~ 5:1/2`
  );
}
function skip() {
  return hits({
    kick: "X-----x-----x--- X---------x--x--",
    clap: "--------X-------",
    open: "--------------o- ----x-----------",
  });
}
function stagger() {
  return hits({
    kick: "X---------x--x-- --x---x-------x-",
    clap: "--------X-------",
    snare: "---------------- --------o------o",
  });
}
function needles() {
  return hits({
    hat: "X-o-x-x-X-o-x-2- x-x-o-3-X-xxo-x-",
    foot: "---o-----------o -----------o--2-",
  });
}
function rattle() {
  return hits({
    hat: "X-xox-x-X---x-x- X-o-x-2-X-x-x-32",
    open: "----------x----- ------o---------",
  });
}
function reply() {
  return notes`-:3 3 | 1:3 - | -:3 8 | 7:2 5 -`;
}
function holler() {
  return join(rest(15), notes`5:1/2! -:1/2`, rest(14), notes`3 -`);
}

export default function trap(rand) {
  const index = (Number(rand.seed.split("/").at(-1)) || 1) - 1;
  const take = index % 8, mix = Math.floor(index / 8);
  const hook = [ransom, velvet, frost, signal, change, ashes, toll, copper][take];
  const bass = [brake, lean, creep, sway, brake, creep, lean, sway][(take + mix) % 8];
  const over = bass === brake ? chords`i | VI | III | VII` : bass === lean ? chords`i | iv | VI | v`
    : bass === creep ? chords`i | VI | i | VII` : chords`i | VI | III | v`;
  const step = (take + mix) % 3 ? stagger : skip;
  const light = { octave: 4, level: -1, room: -12, echo: -14 };
  const players = {
    lead: [bell("dark", light), flute(light), piano({ ...light, worn: 0.35 }), pluck(light),
      piano(light), bell("glass", light), pluck({ ...light, bright: 0.32 }), flute(light)][take],
    answer: voice("oh", { level: -6, room: -10, echo: -12 }),
    kit: drums(rand.pick("machine", "wide", "tight"), { level: -2, press: 0.48 }),
    hats: take === 3 || take === 5 ? drums("dusty", { level: -6, room: -24 }) : drums("tight", { level: -1, press: 0.3, room: -24 }),
    low: sub808({ level: -3, drive: rand.between(2.6, 4.4), grit: 1.12, ring: 2.8, glide: 0.09, duck: { by: "kick", under: 120, much: 0.45 } }),
    mist: haze("dark", { level: -13, room: -9, octave: 3 }),
    adlib: shout(["hey", "go"], { level: -7, echo: -8 }),
  };
  function intro(hook) {
    return { name: "intro", bars: 4, heat: 0.67, over,
      lead: hook(), kit: step().without("open"), hats: needles().loud(0.72),
      low: bass().take(7).lasting(16), sweep: { lead: [0.36, 1] } };
  }
  function verse(hook, double) {
    return { name: "verse", bars: 12, heat: 0.8, over,
      kit: step(), low: bass(), hats: double ? rattle() : needles(),
      lead: join(hook(), hook().take(8), rest(8)), adlib: holler(),
      answer: double ? reply() : rest(4), gap: 0.5,
      move: { kit: { level: -4.5 }, low: { level: -5.5 }, hats: { level: players.hats.level - 2 },
        lead: { level: -3 }, adlib: { level: -9 }, answer: { level: -8 } } };
  }
  function pre() {
    return { name: "pre", bars: 4, heat: 0.63, over,
      mist: over, answer: reply(), hats: rattle(),
      kit: hits({ snare: "----x---x---x-3-" }),
      adlib: holler(), gap: 1, sweep: { mist: [0.14, 1] } };
  }
  function chorus(hook, last) {
    return { name: "chorus", bars: 16, heat: last ? 1 : 0.96, over,
      lead: join(hook(), hook(), hook().octave(last ? 1 : 0), hook()),
      answer: last ? join(reply(), hook().take(8), rest(8)) : join(rest(16), reply()), low: bass(), mist: over,
      kit: step(), hats: join(needles(), rattle()), adlib: holler() };
  }
  function bridge() {
    return { name: "bridge", bars: 8, heat: 0.44,
      mist: chords`iv | VI | i | v`, lead: hook().octave(-1),
      hats: needles().fast(0.5), answer: reply(), gap: 2 };
  }
  function confession(hook) {
    return { name: "confession", bars: 16, heat: 0.67,
      lead: join(hook().fast(0.5), hook(), rest(16)),
      answer: notes`-:8 6:3 5 4:2 3:2 1:6 -:2 5:4 4:3 2`,
      mist: chords`iv | VI | i | v`, hats: join(rest(32), rattle().loop(32)),
      low: join(rest(32), notes`4:8 6:8 1:8 5:7 -`) };
  }
  function outro() {
    return { name: "outro", bars: 4, heat: 0.52,
      lead: hook(), kit: step().only("clap"), sweep: { lead: [1, 0.15] } };
  }
  const title = ["Ransom", "Velvet Rope", "Frost Bite", "Dead Air", "Loose Change", "Ashtray", "Toll Road", "Copper Wire"][take] + (mix ? ` · ${mix + 1}` : "");
  const key = `${rand.pick("e", "f", "f#", "g", "ab")} minor`;
  const desk = { room: room({ seconds: 2.8, dark: 0.56, over: 155 }), echo: echo({ beats: 0.75, again: 0.37, into: "room" }) };
  return song({ title, bpm: rand.int(130, 150), key, swing: 0.55, players, desk, master: { loud: 1 } }, function* () {
    const shape = (take + mix) % 3;
    if (shape === 1) {
      yield chorus(hook, false);
      yield verse(hook, false);
      yield verse(hook, true);
      yield pre();
      yield chorus(hook, false);
      yield bridge();
      yield pre();
      yield chorus(hook, true);
      return;
    }
    if (shape === 2) {
      yield intro(hook);
      yield verse(hook, false);
      yield pre();
      yield chorus(hook, false);
      yield verse(hook, true);
      yield bridge();
      yield confession(hook);
      yield pre();
      yield chorus(hook, false);
      yield verse(hook, true);
      yield pre();
      yield chorus(hook, true);
      yield outro();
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
    yield outro();
  });
}
