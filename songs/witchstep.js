// A monster in a cathedral: the kick sucks the hiss and the hum out of the walls.
// A throat under the floor answers a screwed voice; on three the snare comes back twice.
// Just before the drop the noise goes dead, then everything does.
import { echo, room, hits, join, notes, q, readKey, rest, song, soundsAt, stack, tape, through } from "../music/index.js";
import { notUnder, SPEECH, word } from "../music/dubstep.js";
import { ground, omen } from "../music/old.js";
import { onto } from "../music/phrase.js";
import { turns } from "../music/random.js";
import { seated } from "../music/song.js";
import { born, copied, follows, roomFor } from "../music/witch-house.js";
import { bell, cello, choir, churchbell, drums, haze, horn, musicbox, organ, piano, reese, saw, supersaw, theremin, tubular, voice, witch, wobble } from "../players/index.js";

// The feet count four and the hands three. Two breaths, a hand on the keys in eighths,
// who waits outside for the first bar, and the way from the first drop to the last.
const take = (kick, hat, breath, keys, wait, route) => ({ kick, hat, breath, keys, wait, route });
const wall = (open) => supersaw({ open, level: -7, octave: 4, duck: 0.5 });
const pipes = (kind) => organ(kind, { level: -8, octave: 4 });
const mass = (room) => choir({ singers: 1, level: -8, octave: 4, room });
/** Where whoever has a throat sings: over it a murmur is a shriek. */
const THROAT = [50, 71];
const BANDS = [
  { name: "snow globe", kit: "tight-heavy", drumLevel: 7, dark: { hum: -12, open: 510, detune: 0.004, hiss: 44 }, bpm: [138, 142], mouth: "tear", hand: { open: "--------x---" }, bed: [wall(2200), pipes("flute"), mass(-8)], hook: musicbox({ octave: 5, level: -1, echo: -9 }), takes: [
    take("X-----x--------- X---------x---x-", "xoox--x--xoo x-ox--xoox--", [0.5, 1.5], "x------- x---x---", "low", "wear hush thaw rise"),
    take("X--x--------x--- X-----x---------", "x--xooX--x-o x--xooX-o3--", [1.5, 1], "x--x--x- --x--x--", "drums", "rise wear thaw hush"),
    take("X---------x----- X--x-------x----", "X-oX-oxooX-- xooX--xooX-o", [1, 0.5], "--x---x- x-------", "bed", "wear rise reply hush thaw"),
  ] },
  { name: "burial cloth", kit: "hall", drumLevel: 1, dark: { hum: -9, open: 275, detune: 0.009, hiss: 46, dead: -3 }, bpm: [132, 134], mouth: "growl", hand: { tom: "---x-------- ---------xo-" }, bed: [pipes("principal"), mass(-6), pipes("full")], reach: THROAT, hook: voice("oh", { octave: 4, level: -1, room: -7 }), takes: [
    take("X--------------- X-----------x---", "x-----ooo--- x--o-----ooo", [0.5, 0.75], "x------- x-------", "drums", "hush wear thaw"),
    take("X-----------o--- X----x----------", "---oooX----- x-----X--o-o", [0.75, 0.5], "x-----x- x-------", "bed", "wear hush rise thaw"),
    take("X---------o----- X--o------------", "x--x--o-o--- x--ooo---x--", [1, 0.5], "x---x--- ---x----", "low", "thaw hush wear reply rise"),
  ] },
  { name: "iron bride", kit: "steel", dark: { hum: -10, open: 360, detune: 0.006, hiss: 45, dead: -4 }, bpm: [139, 142], mouth: "grind", hand: { ride: "x-----x--x--" }, bed: [mass(-9), pipes("full"), wall(1750)], hook: tubular({ octave: 4, level: 0, room: -8 }), takes: [
    take("X--x--------x--- X--x------x-x---", "x--x-ox--xoo X--x--x-o3--", [1, 1.5], "x---x--- x-x-x---", "bed", "rise wear hush thaw"),
    take("X-----x----x---- X-----------x-x-", "xooX--xooX-- x--Xoox--Xoo", [0.5, 1], "x--x---- x-----x-", "low", "wear rise thaw wear hush"),
    take("X---x-----x----- X-----x------x--", "x--xoox--x-- x-oX--xoox-o", [1.5, 0.75], "--x---x- x---x---", "hook", "reply wear hush thaw"),
  ] },
  { name: "blue static", kit: "machine", dark: { hum: -11, open: 390, detune: 0.012, hiss: 47 }, bpm: [136, 140], mouth: "bark", hand: { cow: "--o-----o---" }, bed: [haze("glass", { level: -7, octave: 4 }), wall(3200), pipes("flute")], reach: THROAT, murmurs: true, hook: witch({ effort: [0.38, 0.48], press: 0.9, level: -2, octave: 4, echo: -8 }), takes: [
    take("X----x-------x-- X------o--x-----", "x-oX--xoo--- x--3--x--xoo", [1.5, 0.5], "---x--x- x--x--x-", "hook", "wear wear hush thaw"),
    take("X-x--------x---- X-----x-----x---", "Xoox--x-ox-- x--xooX-o--o", [0.5, 0.75], "x-x---x- --x--x--", "bed", "hush rise wear thaw"),
    take("X---------x--x-- X----x--------x-", "x--x-ox-oxoo X--x--xoo3--", [1, 1.5], "x-----x- ---x----", "drums", "rise thaw reply wear hush"),
  ] },
  { name: "sunken nave", kit: "dub", drumLevel: 4, dark: { hum: -8, open: 250, detune: 0.007, hiss: 46, dead: -2 }, bpm: [132, 136], mouth: "growl", hand: { rim: "----o------o" }, bed: [pipes("flute"), pipes("principal"), mass(-5)], hook: churchbell({ octave: 4, level: -1 }), takes: [
    take("X------o-------- X----------x----", "---xoo---x-- x-----x--ooo", [0.75, 0.5], "--x---x- --x---x-", "low", "hush thaw wear"),
    take("X-----------x--- X-----o-------x-", "x-----x--xoo ---x-----xoo", [0.5, 1.5], "---x---- x-----x-", "hook", "wear hush rise thaw hush"),
    take("X----x---------- X------------x--", "x--ooo------ x--o--x-o-o-", [1, 0.5], "x------- ---x--x-", "drums", "rise wear reply thaw"),
  ] },
  { name: "bonfire", kit: "heavy", drumLevel: -1, dark: { hum: -10, open: 375, detune: 0.011, hiss: 45 }, bpm: [138, 141], mouth: "tear", hand: { clap: "------X----- -----oX-----" }, bed: [wall(3400), pipes("full"), mass(-10)], hook: horn({ octave: 4, level: 0 }), takes: [
    take("X---x-----x-x--- X---x-------x---", "XooxooX--xoo Xoox--Xooxoo", [1, 0.5], "x--x--x- x--x--x-", "drums", "rise wear rise thaw"),
    take("X-----x-----x--- X---x-----x--x--", "X--xooxooX-- Xoox--X--x33", [1.5, 1], "x---x--- x-----x-", "hook", "wear thaw hush rise"),
    take("X--x------x---x- X-----x---x-x---", "xooX--xooxoo X--xooX-oX-o", [0.5, 1.5], "--x--x-- x-x--x--", "low", "hush reply wear rise thaw"),
  ] },
  { name: "afterimage", kit: "dusty", dark: { hum: -10, open: 325, detune: 0.005, hiss: 46, dead: -4 }, bpm: [134, 137], mouth: "talk", hand: { ghost: "-----o----o- --o--------o" }, bed: [mass(-6), wall(1400), pipes("flute")], hook: piano({ octave: 4, worn: 1, level: 0 }), takes: [
    take("X----x-----x---- X--x---------x--", "x----ox--xoo ---xoo---x-o", [0.5, 1], "x-----x- --x-----", "hook", "wear hush wear thaw"),
    take("X------o----x--- X----x----x-----", "x-ox--x----- xoo---x--x-o", [0.75, 1.5], "x------- ---x--x-", "low", "thaw wear hush"),
    take("X---------x----- X-----x-----o-x-", "---xoox--x-- x--x-o---ooo", [1, 0.5], "---x---- x---x---", "bed", "hush wear thaw reply rise"),
  ] },
  { name: "night train", kit: "studio", dark: { hum: -11, open: 365, detune: 0.013, hiss: 45 }, bpm: [140, 142], mouth: "bark", hand: { ride: "x-ox--x-ox--" }, bed: [pipes("full"), wall(2650), pipes("principal")], hook: theremin({ level: -1, octave: 4, room: -8 }), takes: [
    take("X-----x---x---x- X-----x-----x---", "x--Xoox--Xoo x-oX-ox-oX-o", [1.5, 1], "x-x-x-x- x-x---x-", "bed", "wear rise thaw hush"),
    take("X--x--x--------- X--x--x----x----", "xooX-oX--X-o xooX--x--Xoo", [0.5, 1.5], "x---x-x- --x-x-x-", "drums", "rise wear hush wear thaw"),
    take("X---x-------x-x- X-----x---x-----", "X-ox-oX-oxoo X--xooX-ox--", [1, 0.75], "--x--x-- x--x----", "low", "thaw reply rise wear hush"),
  ] },
  { name: "wormwood", kit: "cellar", dark: { hum: -8, open: 270, detune: 0.011, hiss: 47, dead: -3 }, bpm: [132, 135], mouth: "talk", hand: { rim: "---o-------- ----------o-" }, bed: [haze("dark", { octave: 4, level: -7 }), mass(-11), wall(1200)], reach: THROAT, hook: voice("eh", { level: 1, octave: 3, echo: -6 }), takes: [
    take("X----------o---- X-----x---------", "---ooo---x-- x-----X----o", [0.5, 0.75], "x------- ----x---", "low", "wear hush thaw hush"),
    take("X-----o------x-- X---------------", "x-----x--ooo ---x--o-----", [0.75, 1], "--x----- x-------", "bed", "thaw hush wear"),
    take("X--------------- X------o---x----", "x--x--ooo--- ---x-----x-o", [1, 0.5], "x---x--- --x---x-", "drums", "hush wear rise thaw reply hush"),
  ] },
  { name: "red thread", kit: "wide", drumLevel: -5, dark: { hum: -9, open: 300, detune: 0.008, hiss: 46, dead: -2 }, bpm: [136, 139], mouth: "grind", hand: { tom: "---------oo- ---o--------" }, bed: [wall(1450), mass(-7), pipes("principal")], hook: cello({ octave: 3, level: 1, room: -9 }), takes: [
    take("X--x---------x-- X------x----x---", "x--Xoox--x-- xooX--x---oo", [0.75, 1.5], "x-----x- x---x---", "drums", "thaw rise wear"),
    take("X------x-----x-- X--x------x-----", "xoo---X--x-o x--x-oxooX--", [1, 0.5], "x--x---- ---x----", "hook", "wear rise wear thaw"),
    take("X-----x---x----- X----------x--x-", "X-ox--xoox-- X--3--xooX-o", [1.5, 1], "---x--x- --x---x-", "bed", "reply hush thaw rise wear"),
  ] },
  { name: "black ice", kit: "tight", drumLevel: 3, dark: { hum: -12, open: 570, detune: 0.003, hiss: 44 }, bpm: [139, 142], mouth: "tear", hand: { open: "-----x-----x" }, bed: [pipes("flute"), wall(2900), pipes("full")], hook: bell("glass", { octave: 5, level: -1, echo: -7 }), takes: [
    take("X-x-------x----- X------x--x---x-", "x--xooX--x-- X-oX--xooX-o", [1.5, 0.5], "-x--x--x --x---x-", "bed", "rise wear thaw rise"),
    take("X-----x-----x-x- X----x----x-----", "X--3--x--xoo x-oXoox--x--", [1, 1.5], "x---x--- -x--x--x", "low", "wear thaw rise hush"),
    take("X---x--------x-- X--x--x---x-----", "xooX--x--xoo Xoox--X--x-o", [0.5, 1], "--x---x- x--x--x-", "hook", "rise hush wear reply thaw"),
  ] },
  { name: "last light", kit: "wood", dark: { hum: -10, open: 320, detune: 0.006, hiss: 45, dead: -4 }, bpm: [133, 137], mouth: "growl", hand: { floor: "---x-----x--" }, bed: [mass(-12), pipes("principal"), wall(1900)], hook: saw({ octave: 4, level: -1, echo: -10 }), takes: [
    take("X-----------X--- X-----x-----X---", "X--x--X--xoo X--xooX--x--", [0.5, 1], "x---x--- x-------", "hook", "hush wear thaw hush"),
    take("X-----X--------- X---x-------X---", "x-ox-ox-oxoo x--X--xooX--", [1, 0.75], "x------- --x---x-", "drums", "wear rise hush wear thaw"),
    take("X---x-------x--- X---------x-----", "Xoox--X----- X--x--Xoox-o", [0.75, 0.5], "x--x---- x--x----", "low", "thaw wear reply rise hush"),
  ] },
];

export function character(rand) {
  const n = Number(/(?:^|\/)(\d+)$/.exec(rand.seed)?.[1]) || rand.fork("band").int(1, 108);
  const c = BANDS[(n - 1) % BANDS.length], { beat, way, voice } = turns(n);
  const { kick, hat, breath } = c.takes[beat], { wait, route } = c.takes[way];
  return { ...c, kick, hat, breath, wait, route, bed: c.bed[voice], keys: c.takes[voice].keys };
}

/** Let the hand lie until its next stroke or the turn of the chord. */
function held(way, keys) {
  const strokes = hits({ hand: keys }, 1 / 2).loop(way.len);
  return strokes.map(({ at, src }, i, all) => {
    const c = soundsAt(way, at), end = Math.min(c.at.plus(c.dur), all[i + 1]?.at ?? way.len);
    return { ...c, at, src, dur: q(end).minus(at) };
  });
}

// On three, through the snare. The next bar answers in the rhythm of the word.
const WUBS = {
  growl: notes("1:4/3*3/4@rise 1:2/3*3/2@fall"),
  grind: notes("1:3/2*2@blink 1:1/2*2@bite"),
  bark: notes("1:2/3*3/2@bite -:1/3 1:1*1@fall"),
  tear: notes("1:1*1@rise 1:1/2*2@fall 1:1/2*2@fall"),
  talk: notes("1:1/2*2@bite 1:3/2*2/3@rise"),
};

/** One throat all the way down to the sine. On alternate snares it repeats what the singer just said. */
function answer(c, key, way, tune, say) {
  const line = join(tune.bars().map((bar, i, bars) => {
    const long = notes("1:2").with({ wob: c.breath[i % 2], slide: true });
    if (!(i % 2)) return join(long, WUBS[c.mouth]);
    const heard = SPEECH.hears.make({}, say, bars[i - 1].fast(2));
    return join(long, heard);
  }));
  let previous;
  const low = line.map((e) => {
    const chord = soundsAt(way, e.at).chord;
    const reply = e.at % 8 >= 6, heard = reply ? onto(e.degree, chord) : chord[0];
    // A held syllable, struck again, opens on the next note of the chord.
    const again = reply && e.at % 8 > 6 && (heard - previous) % 7 === 0;
    const degree = again ? onto(heard + 2, chord, 1) : heard;
    previous = degree;
    return { ...e, degree: 1 + ((degree + 6) % 7), oct: 0, vel: 0.9, means: e.means ?? "snarls" };
  });
  return notUnder(low, 28, { key, way, highest: 39 });
}

// A blank recording at half speed. The hiss itself, unlike a drum, gives way to the kick.
const dust = tape(rest(4), "break", { bpm: 272, worn: 1, room: 0 }).crush(12);

// The cathedral darkens with the hum. The echo counts either with the feet or the hands.
function walls({ mouth, dark }) {
  const beats = { growl: 4 / 3, grind: 3 / 4, bark: 2 / 3, tear: 1 / 2, talk: 1 }[mouth];
  return {
    room: room({ seconds: 8, dark: 0.9 - dark.open / 1000, size: 2.5 }),
    cellar: room({ seconds: dark.dead ? 1.6 : 1, size: 0.55, dark: 0.42 }),
    echo: echo({ beats, again: dark.dead ? 0.52 : 0.4, dark: 0.64, into: "room" }),
  };
}

// Cut the returns and the long notes together. Leave the next kick its attack.
function shut(scene, beats, c) {
  const points = Math.min(64, beats * 2 + 1);
  const close = (level) => ({ level: [...Array(points - 3).fill(level), -60, -60, -60] });
  return { room: close(0), echo: close(0), cellar: close(0), ...(scene.hook && { hook: close(c.hook.level) }), ...(scene.bed && { bed: close(c.bed.level) }) };
}

/** The building hums the root. A word falls out of the choir every five to seven bars. */
function nave(scene, key, before, c) {
  const beats = 4 * scene.bars, end = before ? beats - 2 : beats, gap = before ? 1 : 0;
  const roots = scene.over.roots(), hum = seated(roots, key, { octave: 3 }, [44, 55]).with({ slide: true });
  const rising = scene.name === c.name || scene.name === "the water rises";
  const room = { gap, hiss: dust.loop(end).lasting(beats).loud(rising ? 1 : 0.7), hum: hum.take(end).lasting(beats).loud(rising ? 1.4 : 1) };
  if (before) room.move = shut(scene, beats, c);
  if (!scene.drums) return { ...scene, ...room, hiss: room.hiss.loud(0.07), hum: room.hum.loud(0.1) };
  if (!scene.hook) return { ...scene, ...room };
  const dead = c.dark.dead != null && roots.filter((e) => e.at % 8 === 0).how({ open: [-0.8, -0.35], apart: [-0.7, 0.25] });
  const wait = c.dark.dead ? 7 : c.mouth === "bark" ? 5 : 6;
  const down = notes(`-:${wait === 7 ? 2 : 6} 1:3/4 -:1/4 1:1>-7`).lasting(4 * wait).how({ grit: [0.5, 0.9], bright: [-0.7] }).loop(beats).map((e) => ({ ...e, degree: soundsAt(roots, e.at).degree }));
  const screw = seated(down, key, { octave: 3 }, [52, 63]);
  return { ...scene, ...room, ...(dead && { dead }), screw };
}

export default function witchstep(rand) {
  const c = character(rand), mode = rand.pick("minor", "minor", "phrygian", "harmonic"), key = `${rand.pick("e", "f", "f#", "g", "g#")} ${mode}`;
  const whole = omen(rand).means("aches"), seed = join(whole.take(12), whole.skip(28));
  const under = (line) => ground(line, mode, 4, { more: { 2: 1, 4: -0.35 }, last: [1, 6, 4] });
  const learnt = [], worn = copied(rand, seed, under(seed), { many: 5, learnt });
  const last = worn.at(-1), fresh = born(rand, last, { tune: seed }, { seed, way: under(last.line), learnt, many: 4 });
  const say = notes(word(rand, { teeth: 0.1, threes: 0.8, air: 0.2, wobs: [0.5, 1, 1.5], flat: true }));
  const ask = SPEECH.ask.make({}, say, 0), back = SPEECH.back.make({}, ask), tell = SPEECH.tell.make({}, back, 0);
  const feet = hits({ kick: c.kick, snare: "--------S-------" }, 1 / 4, { S: "100 78,5 - -" }), hands = hits({ hat: c.hat, ...c.hand }, 1 / 3);
  // (Who whispers does not cry out at the top of a line: that is another voice, and a shriek.)
  const sung = (line) => { const it = seated(line, key, c.hook, c.reach ?? [53, 86]); return c.murmurs ? it.means("speaks") : it; };
  const band = (name, line, word, k, heat) => {
    const bars = Number(line.len) / 4, hook = sung(line), over = roomFor(under(hook), [hook], readKey(key).scale);
    const top = follows(worn, k, hands.loop(16)).loud(0.78);
    return { name, bars, heat, hook, over, bed: held(over, c.keys), low: answer(c, key, over, hook, word), drums: stack(feet.loop(16), top) };
  };
  const start = band(c.name, seed, say, 0, 0.63);
  start.sweep = { bed: [0.45, 0.95], drums: [0.6, 1], low: [0.4, 0.9] };
  start[c.wait] = join(rest(4), start[c.wait].skip(4));
  const drop = band("the floor gives way", whole, ask, 0, 1);
  drop.drums = stack(drop.drums.loop(32), hits({ crash: "x" }, 32));
  drop.hook = drop.hook.loud(1.15);
  const quiet = (name, line) => {
    const over = roomFor(under(line), [line], readKey(key).scale);
    return { name, bars: Number(line.len) / 4, heat: 0.32, over, bed: over.loud(0.4), hook: sung(line).loud(0.46) };
  };
  let copy = 0;
  const scenes = {
    wear() {
      const k = 1 + 2 * copy++;
      return band(worn[k].by ?? "a copy", join(worn[k].line, worn[k + 1].line), back, k, 0.88);
    },
    reply() {
      const { over, low, drums } = band("the answer", seed.skip(8), tell, 0, 0.75);
      return { name: "the answer", bars: 2, heat: 0.75, over, low, drums: drums.without("hat") };
    },
    hush: () => quiet("the word catches", join(last.line, seed.skip(c.dark.dead ? 4 : 12))),
    thaw: () => band("the ice goes out", join(fresh[1].line, fresh[2].line), tell, 4, 1),
    rise() {
      const x = band("the water rises", worn[2].line, ask, 2, 0.72);
      x.drums = stack(x.drums, hits({ snare: "x---x---x-x-x-33" }).loud(0.52).late(12));
      x.low = x.low.means("asks");
      return x;
    },
  };
  const middle = c.route.split(" ").map((name) => scenes[name]());
  const home = band("the name under the water", join(fresh.at(-1).line, seed), tell, 0, 1);
  home.drums = stack(home.drums.loop(32), hits({ crash: "X" }, 16).loop(32));
  home.hook = (c.murmurs ? home.hook : home.hook.means("sings")).loud(1.2);
  const ash = quiet("what the bell kept", rand.fork("how much is left").pick(seed.skip(8), seed, join(seed, last.line.skip(8))));
  const sections = [start, drop, ...middle, home, ash].map((s, i, all) => nave(s, key, all[i + 1]?.heat === 1, c));
  const middleScene = Math.floor(sections.length / 2);
  swell(sections.slice(0, middleScene), false);
  swell(sections.slice(middleScene), true);
  return song({
    title: `${rand.pick("ashen", "hollow", "lost", "white", "last", "sunless", "silver", "drowned", "cold")} ${rand.pick("vow", "road", "waters", "garden", "wreath", "chapel", "shore", "window", "hours")}`,
    kind: c.name, bpm: rand.int(...c.bpm), key,
    players: {
      drums: drums(c.kit, { level: c.drumLevel ?? 1.5, room: -60, cellar: -5 }), low: wobble(c.mouth, { sub: 0.68, level: -9, duck: 0.95, room: -17 }), bed: c.bed, hook: c.hook,
      hiss: drums("break", { drums: false, level: c.dark.hiss, press: 0, duck: 1, cut: 110, room: -60 }),
      hum: reese({ octave: 3, drive: 5.5, open: c.dark.open, detune: c.dark.detune, sub: 0, level: c.dark.hum, duck: 1, cut: 80 }),
      ...(c.dark.dead != null && { dead: choir({ parts: ["tenor", "bass"], singers: 2, vowel: "u", octave: 3, vibrato: 0, level: c.dark.dead, room: -5, duck: 1 }) }),
      screw: witch({ voiced: 0.75, words: ["down"], octave: 3, level: -4, room: -8, echo: -10, duck: 0.5 }),
    },
    desk: walls(c), master: { loud: 0.5, top: -2 },
  }, function* () { yield* sections; });
}

// The saws in the stone spread apart, then close together. Each growl pushes the
// other way. A hole before the drop takes the sound away but not its place in the swell.
function swell(scenes, home) {
  const line = join(scenes.map((s) => s.hum));
  const hum = through(line.curve({
    rock: home ? [0.85, 0.35, -0.5, -0.9] : [-0.9, -0.25, 0.85],
    bright: home ? [0.35, -0.65, 0.7, -0.8] : [-0.65, 0.2, -0.25, 0.35],
    force: [-0.15, 0.1, -0.25, 0],
  }));
  for (const s of scenes) {
    s.hum = hum;
    if (s.low && s.bars >= 5) s.low = s.low.curve({ grit: home ? [-0.35, 0.6, -0.2] : [0.4, -0.45, 0.3], open: [0.15, -0.3, 0.22, 0] });
  }
}
