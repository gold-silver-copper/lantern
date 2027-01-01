// The players count the same source bars, even at different tempi. A change of band can therefore take over at any bar.
import { mark, random } from "../music/random.js";

const bands = {
  trap: [139, ["tight", "machine", "dusty"]], "witch-house": [78, ["wide", "heavy", "dusty"]],
  dubstep: [141, ["heavy", "dub", "steel"]], "black-metal": [188, ["blast", "metal", "hall"]], breakcore: [181, ["break", "press", "room"]],
};

function bass(genre, rand, drop, colour, lift) {
  if (genre === "dubstep") return `function* argue(x = 0) {
  for (;;) {
    const a = song.voice.at(), b = song.hook.at()
    const d = a && b ? Math.abs(a-b) : 3
    const y = d / 6
    const rate = [x,y].map(v => 2 ** (7*v-4))
    const into = [2*x, 2*y]
    const n = song.bass.at()
    yield show(d, [n, 1/2, slide, {rate, into}])
    x = y
  }
}
const jaw = wobble("${colour}",
  { into: ["talk", "tear"], duck: 0.6 })
  .play(argue()).level(${lift}).grit(${rand.pick(0.6,0.75,0.9)})`;
  if (genre === "black-metal") return `function* ice() {
  for (;;) {
    const note = song.bass.at() + 7
    yield [note, song.voice.speaks() ? 1/2 : 1]
  }
}
const frost = guitar("cold", {octave: 2})
  .play(ice()).pick(${drop ? 4 : 3}).pan(-0.6).level(${lift-6})
const ash = guitar("wall", {octave: 2})
  .play(ice()).pick(${drop ? 6 : 2}).pan(0.6).level(${lift-7})`;
  if (genre === "witch-house") return `const fog = reese({ drive: ${colour}, open: 620 })
  .play(song.bass.tune).level(${lift-6})
const pale = voice("oo", {octave: 4})
  .play(song.hook.tune).level(${lift-9}).room(-4)`;
  return `function* sink() {
  for (;;) {
    const n = song.bass.at()
    const gap = !song.voice.at()
    const leap = gap && song.hook.speaks()
    yield [leap ? n+7 : n, ${rand.pick("1", "3/2", "1/2")},
      leap ? slide : hard]
  }
}
const sub = sub808({drive: ${colour}, ring: 1.7})
  .play(sink()).level(${lift-5})`;
}

function feet(genre, rand, kit, meter, heavy, lift) {
  const bar = 4 * meter, crack = 4 * Math.floor(meter / 2), free = Array.from({ length: bar - 3 }, (_, i) => i+2).filter((x) => Math.abs(x-crack) > 1);
  const kicks = [0, ...rand.shuffle(free).slice(0, heavy ? Math.ceil(meter*0.6) : 1).sort((a,b) => a-b)];
  const roll = rand.pick(2, 3, 4), place = bar - rand.pick(2, 3, 4);
  const shell = `const feet = drums("${kit}")
  .filter(${heavy ? 0.93 : 0.84}).level(${heavy ? lift-4 : -8})`;
  if (genre === "breakcore") return `${shell}
  .kick([${kicks.join(", ")}])
  .snare((n,b) => n % 8 === 4 ||
    (b % 2 && n === ${place} ? roll(${roll}) :
    song.voice.speaks() && n % 4 ? 0.35 : 0))
  .hat(n => n%2 ? ${heavy ? "0.44" : "0"} : true)`;
  if (genre === "black-metal") return `${shell}
  .kick(n => n % ${heavy ? 2 : 4} === 0)
  .snare(n => n % ${heavy ? 2 : 8} === ${heavy ? 1 : 4})
  .hat(n => !(n % ${heavy ? 2 : 4}))`;
  return `${shell}
  .kick([${kicks.join(", ")}]).snare([${crack}])
  .hat(n => n === ${place} && song.voice.at()
    ? roll(${roll}) : !(n % ${genre === "witch-house" ? 4 : 2}))${genre === "trap" ? `\n  .clap([${crack}])` : ""}`;
}

function tape(rand, genre, id, hook, meter, chop, heavy, rise, lift) {
  const lead = `const song = listen(${id}, ${hook}, meter, key)
const cut = song.cut
const bars = 4 * meter
const words = reel("voice")
  .play(show(${id+1}, cut(0, bars)))`;
  const level = rise ? -10 : heavy ? Math.min(0, lift-1) : -3;
  if (!chop) return `${lead}
const band = reel("band")
  .play(show(${id+1}, cut(0, bars))).level(${level})
  .filter(0.92)`;
  const beat = rand.pick(1, 2), slices = genre === "breakcore" ? rand.pick(3,4,6,8) : rand.pick(2,3,4);
  const rule = rand.pick("j % 2 ? -1 : 1", "1 + j / 4", "1 - j / 12", "j % 3 ? 1 : -1");
  return `${lead}
const teeth = ${slices}
function* splice() {
  for (;;) {
    for (let i = 0; i < bars; i += ${beat}) {
      const hole = !song.voice.at()
      if (i % meter < ${meter - beat} && !hole) {
        yield show(i, cut(i, ${beat}))
        continue
      }
      for (let j = 0; j < teeth; j++) {
        const speed = ${rule}
        yield show(speed, cut(i, ${beat}/teeth, speed))
      }
    }
  }
}
const band = reel("band")
  .play(splice()).level(${level})
  .filter(0.92)`;
}

/** A phrase is four source bars. The downbeat stays put when another band takes the stage. */
export function arrange(memories, genre, seed, complete = true) {
  const [aim, kits] = bands[genre], rand = random(`${genre}/${seed}`), kit = rand.pick(kits), home = memories[0];
  const target = aim + rand.int(-5, 5), ratio = target / home.bpm;
  const scale = ratio >= 0.8 && ratio <= 1.21 ? 1 : ratio >= 0.42 && ratio <= 0.65 ? 0.5 : ratio;
  const meter = Math.max(2, Math.min(12, Math.round(home.meter * scale)));
  const natural = home.bpm * meter / home.meter;
  const bpm = Math.round(Math.max(natural * 0.94, Math.min(natural * 1.06, natural * 0.52 + target * 0.48)) * 100) / 100;
  const seconds = 240 * meter / bpm, many = complete ? Math.min(Math.floor(224 / seconds), Math.max(Math.ceil(90 / seconds), memories.length)) : memories.length;
  const colour = genre === "dubstep" ? rand.pick("growl", "horn", "yoi", "water") : rand.pick(2.3, 2.8, 3.5);
  const commits = [], blow = rand.pick(2, 3), cycle = rand.pick(7,8,9);
  for (let k = 0; k < many; k++) {
    const at = k % memories.length, heard = memories[at], phase = (k - blow + cycle) % cycle, drop = !phase, rise = phase === cycle-1;
    const heavy = phase < 3, end = complete && k === many-1 && !drop, hook = k >= memories.length ? memories.at(-1).hook : heard.hook, id = drop ? hook : at;
    const lift = drop ? (k === blow ? 0 : 1) : phase === 1 ? -5 : -2;
    const heat = end ? 0.48 : rise ? 0.38 : drop ? 1 : heavy ? (phase === 1 ? 0.78 : 0.9) : k ? (phase % 2 ? 0.52 : 0.69) : 0.6;
    const chop = !end && !drop && k > 0 && (rise || heavy && (genre === "breakcore" || rand.chance(0.55)));
    const lines = [`// ${genre} / take ${seed}
const bpm = ${bpm}
const meter = ${meter}
const key = "${memories[id].key}"
const heat = ${heat}
const hall = room({seconds: ${genre === "witch-house" ? 5 : 2}, dark: 0.5})`, tape(rand, genre, id, hook, meter, chop, heavy, rise, lift)];
    if (rise) lines.push(`const rush = drums("${kit}")
  .snare((n,b) => !(n % (b < 3 ? 4 : 2)))
  .level(-10)
hush(${rand.pick(1, 1.5, 2)})`);
    else if (!end) {
      lines.push(feet(genre, rand, kit, meter, heavy, lift));
      if (heavy) lines.push(bass(genre, rand, drop, colour, lift));
      else if (k) lines.push(`const shadow = ${rand.pick("epiano()", "bell(\"glass\")", "pluck()")}
  .play(${genre === "witch-house" ? "song.chords" : "song.hook.tune"}).level(-9).filter(0.88)`);
    }
    const why = !k ? "catch her beat" : end ? "let her finish" : drop ? `back to phrase ${hook+1}` : rise ? "take a breath" : chop ? "cut between the words" : heavy ? "answer her" : `in ${heard.key}`;
    const text = lines.join("\n\n");
    commits.push({ bar: k*4, bars: 4, why, text, anew: true, drop, hash: mark(text).slice(-7) });
  }
  return { genre, title: `${genre} / take ${seed}`, commits };
}
