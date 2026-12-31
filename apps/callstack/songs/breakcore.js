import { song, notes, chords, hits, join, rest, tape, room, echo } from "../../../music/index.js";
import { cut } from "../../../music/cut.js";
import { drums, reese, piano, bell, pad, voice, stab } from "../../../players/index.js";

function letters() {
  return join(
    notes`3:3/2 5:1/2 8:2 | 6:3 5 | 3:3/2 5:1/2 8:2 | 7:4`,
    notes`3:3/2 5:1/2 8:2 | 10:2 8:2 | 7 5 3:2 | 2:3 -`
  );
}
function halo() {
  return join(
    notes`5:3 4 | 3 1 3 4 | 5:3 8 | 7:2 -:2`,
    notes`5:3 4 | 3 1 3 4 | 5 8 10:2 | 9:4`
  );
}
function flicker() {
  return join(
    notes`- 1 3 5 | 6:3 8 | - 5 3 1 | 2:4`,
    notes`- 1 3 5 | 6 8 10 8 | 7:3 5 | 4 2:3`
  );
}
function tender() {
  return join(
    notes`8:4 | 8:3 6 | 5:2 7 8 | 7:2 5:2`,
    notes`8:4 | 10:3 8 | 7 5 3 2 | 1:4`
  );
}
function blink() {
  return join(
    notes`1:3/2 2:1/2 3 5 | 4:2 3:2 | 5:2 3 5 | 7:3 -`,
    notes`1:3/2 2:1/2 3 5 | 4:2 6:2 | 8 7 5:2 | 2:4`
  );
}
function june() {
  return join(
    notes`3:2 - 3 | 1 3 6 8 | 5:3 3 | 2:2 5:2`,
    notes`3:2 - 3 | 1 3 6 8 | 10:2 8:2 | 7:3 -`
  );
}
function pillow() {
  return join(
    notes`- 5:1/2 3:1/2 1:2 | 3:3 5 | - 5:1/2 3:1/2 5:2 | 2:4`,
    notes`- 5:1/2 3:1/2 1:2 | 3 6 8:2 | 7 5:1/2 3:1/2 5:2 | 2:3 -`
  );
}
function photo() {
  return join(
    notes`1:4 | 4:3 3 | 5:3/2 7:1/2 8:2 | 7:3 -`,
    notes`1:4 | 4:3 3 | 5 3 1:2 | 2:3 -`
  );
}
function backroom() {
  return hits({
    kick: "X--x------x---x- X-x-----x--x----",
    snare: "----X-------X--- ----X-------X-x-",
    ghost: "-------o-o-----o ---o---o--o-----",
    ride: "X-x-x-o-x-o-x-x- x-x-X-x-o-x-x-o-",
  });
}
function basement() {
  return hits({
    kick: "X-x------x-x---- X-----x---x---x-",
    snare: "----X-------X--o ----X--o----X---",
    hat: "X-xxx-x-x-oxx-x- x-xxx-xxx-x-o-xx",
    ghost: "---o--o-o------- --o------o-----o",
  });
}
function chase(loop) {
  return join(
    cut(loop, "a_ cd ef g_ | ib k_ ja op"),
    cut(loop, "ab c_ ij g3h | a_ mn e<d c4/ .")
  );
}
function tumble(loop) {
  return join(
    cut(loop, "ab k_ fe g2h | i_ c3d ja m_"),
    cut(loop, "ai c_ j2j g^h | ib m2n c<. g4/_")
  );
}
function scatter(loop) {
  return join(
    cut(loop, "a_ c4d i2j g_ | ia k3l e<e m2n"),
    cut(loop, "ab m2m2 a2j g3h | k4/ . c#d i<j c6/ .")
  );
}
function stop(loop) {
  return join(
    cut(loop, "a_ c_ .b g2h | i. m4/ . .j k<l"),
    cut(loop, "a2b c3d ia g_ | i_ c4/_ m8/_ . .")
  );
}
function floor() {
  return notes`1:3 1 | 6:4 | 3:2 3:3/2 1:1/2~ | 7:4`;
}
function swing() {
  return notes`1:2 1:2 | 4:3 6 | 3:3 1~ | 5:4`;
}
function half() {
  return hits({
    kick: "X----x------x--- X---------x-----",
    snare: "--------X-------",
    hat: "x---o---x---o---",
  });
}
function flare() {
  return notes`- 5:1/2 -:3/2 5 | 6 -:3 | - 3:1/2 -:3/2 5 | 7 -:3`;
}

export default function breakcore(rand) {
  const index = (Number(rand.seed.split("/").at(-1)) || 1) - 1;
  const take = index % 8, mix = Math.floor(index / 8);
  const hook = [letters, halo, flicker, tender, blink, june, pillow, photo][take];
  const rush = (take + mix) % 3 ? chase : tumble;
  const drummer = (take + mix) % 2 ? basement : backroom;
  const loop = tape(drummer(), "break", { bpm: rand.int(146, 162), worn: 0.47, room: 0.31 });
  const bass = [0, 2, 3, 5, 6].includes(take) ? floor : swing;
  const over = bass === floor ? chords`i | VI | III | VII` : chords`i | iv | III | v`;
  const players = {
    tune: take % 3 === 0 ? bell("dark", { level: 0, room: -10 }) : piano({ worn: 0.24, level: 0, room: -9 }),
    drums: drums("break", { level: -2.5, press: 0.4, room: -60 }),
    kick: drums("gabber", { level: -9, press: 0, room: -60 }),
    low: reese({ level: -7, open: 400, duck: 0.4 }),
    light: stab("rave", { level: -10, cut: 230 }),
    choir: voice("ah", { level: -6, room: -8, echo: -12 }),
    bed: pad({ level: -12, open: 2500, octave: 3, room: -8 }),
  };
  function intro(hook) {
    return { name: "intro", bars: 8, heat: 0.52,
      tune: hook().loud(0.86), drums: rush(loop).loud(0.69), bed: over,
      sweep: { drums: [0.49, 1, 0.8, 1] } };
  }
  function verse(hook) {
    return { name: "verse", bars: 16, heat: 0.87,
      drums: join(rush(loop), tumble(loop)), low: bass(),
      tune: join(hook(), hook().octave(1)), light: flare(), gap: 0.5 };
  }
  function edge() {
    return { name: "edge", bars: 4, heat: 0.5,
      drums: stop(loop).loud(0.7), bed: over, choir: hook().loud(0.88), gap: 1.5 };
  }
  function drop(hook, last) {
    const run = last ? scatter(loop) : rush(loop);
    return { name: "drop", bars: 16, heat: last ? 1 : 0.96,
      drums: join(rest(1), run.skip(1), scatter(loop), tumble(loop), stop(loop)),
      kick: hits({ kick: "X" }, 64), low: bass(), light: flare(),
      tune: hook().loud(1.2), bed: over, choir: last ? hook() : rest(4) };
  }
  function breathe() {
    return { name: "breathe", bars: 12, heat: 0.45,
      drums: join(rest(16), half().loop(32)), bed: over,
      tune: hook().fast(0.5), choir: join(rest(16), hook()), gap: 1 };
  }
  function glasshouse(hook) {
    return { name: "glasshouse", bars: 24, heat: 0.68,
      tune: join(hook().fast(0.5), hook().octave(1)),
      bed: chords`iv | VI | i | VII`,
      choir: notes`-:8 8:4 6:4 5:6 3:2 2:6 -:2`,
      drums: join(rest(32), half().loop(32), stop(loop), tumble(loop)),
      low: join(rest(64), notes`4:8 6:8 1:8 7:8`) };
  }
  function dissolve() {
    return { name: "dissolve", bars: 8, heat: 0.52,
      tune: hook(), drums: stop(loop).lasting(32),
      bed: over, sweep: { drums: [1, 0.14] } };
  }
  const title = ["Unsent Letters", "Broken Halo", "Flicker", "Tender Machine", "In a Blink", "Early June", "Pillow Talk", "Last Photo"][take];
  const key = `${rand.pick("e", "f", "g", "f#")} minor`;
  const desk = { room: room({ seconds: 3.4, dark: 0.48, over: 195 }), echo: echo({ beats: 0.75, again: 0.38, into: "room" }) };
  return song({ title, bpm: rand.int(179, 207), key, players, desk, master: { loud: 0.5 } }, function* () {
    const shape = (take + mix) % 3;
    if (shape === 1) {
      yield drop(hook, false);
      yield verse(hook);
      yield breathe();
      yield verse(hook);
      yield edge();
      yield drop(hook, false);
      yield edge();
      yield drop(hook, true);
      return;
    }
    if (shape === 2) {
      yield intro(hook);
      yield verse(hook);
      yield edge();
      yield drop(hook, false);
      yield breathe();
      yield glasshouse(hook);
      yield verse(hook);
      yield edge();
      yield drop(hook, false);
      yield breathe();
      yield verse(hook);
      yield edge();
      yield drop(hook, true);
      yield dissolve();
      return;
    }
    yield intro(hook);
    yield verse(hook);
    yield edge();
    yield drop(hook, false);
    yield breathe();
    yield verse(hook);
    yield edge();
    yield drop(hook, true);
    yield dissolve();
  });
}
