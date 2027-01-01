// The band rehearses somebody else's song. Only the band changes; the person in front is the same.
import { mark, random } from "../music/random.js";

const pace = { trap: [130, 150], "witch-house": [86, 123], dubstep: [136, 146], "black-metal": [142, 197], breakcore: [160, 206] };

const kits = {
  trap: ["machine", "tight", "dusty"], "witch-house": ["wide", "machine", "dub"], "black-metal": ["metal", "blast"],
  dubstep: ["dub", "heavy", "steel"], breakcore: ["break", "studio", "press"],
};

// Prefer the same steps or twice as many. A dotted pulse keeps the pitch of an awkwardly placed song intact.
function tempo(bpm, genre, rand, seed) {
  const [low, high] = pace[genre], centre = rand.between(low, high);
  const choices = [1, 2, 0.5, 1.5, 0.75, 4/3, 2/3, 3].map((speed, i) => {
    const wanted = speed * bpm, out = Math.round(Math.max(low, Math.min(high, wanted)));
    return { speed, bpm: out, cost: Math.abs(out - wanted) + Math.abs(out - centre) * 0.14 + (i < 3 ? 0 : 5) };
  });
  const best = choices.sort((a, b) => a.cost - b.cost)[0];
  // The next take leans to the other side of the pulse. Stay inside the genre even at its edges.
  const spread = Math.round(best.bpm * 0.018);
  const middle = Math.max(low + spread, Math.min(high - spread, best.bpm));
  return { speed: best.speed, bpm: middle + (seed % 2 ? -1 : 1) * rand.int(1, spread) };
}

// A line of the tune as a shadow. The other half of the mirror is the chord she stands on.
function shadow({ genre, m, rand, timbre, full, sure, bare, late }) {
  const level = full ? -6 : -8;
  if (genre === "witch-house") return `const wait = ${late ? 2 * m : rand.pick(1, 2, m)}
function* reflect() {
  for (let t = -wait;; t += 1/2) {
    const d = song.voice.at(t)
    const back = d == null ? rest : 10 - d
    yield show(d, [back, 1/2])
  }
}
const memory = ${timbre}
  .play(reflect()).anew().echo(-8).level(${level})`;
  if (genre === "black-metal" && !bare) return `const fifth = ${rand.pick(3, 4, 4)}
function* ridge() {
  for (let t = 0;; t += ${full ? "1/2" : "1"}) {
    const d = song.voice.at()
    const n = d ?? song.root(t) + fifth
    yield show(d, [n, ${full ? "1/2" : "1"}])
  }
}
const frost = guitar("cold", { pan: 0.62 })
  .play(ridge()).anew()
  .pick(${full ? 4 : 2}).level(-9)`;
  if (!sure) return `const reply = song.chords.map(n => [n, ${m}])
const light = ${timbre}
  .play(reply).echo(-12).level(-11)`;
  return `const keep = song.${late ? "hook" : "voice"}.tune
const light = ${timbre}
  .play(keep).echo(-13).level(${level})`;
}

function floor({ genre, m, rand, full, late, throat }) {
  if (genre === "black-metal") return `const ground = song.chords.map(n => [n, ${m}])
const coals = bass({ octave: 1 })
  .play(ground).level(-5)
const ash = guitar("wall", { pan: -0.62 })
  .play(ground).pick(${full ? 4 : 2}).level(-8)`;
  if (genre === "witch-house") return `const roots = song.chords.map(d => [d, ${m}])
const floor = reese({ open: ${rand.pick(420, 650, 820)} })
  .play(roots).level(${full ? -5 : -10})
const mist = supersaw({ detune: 0.71 })
  .play(song.chords.map(n => chord(n, ${m})))
  .level(${full ? -7 : -14})`;
  if (genre === "dubstep") return `const snarl = ${rand.pick(2, 3, 4, 6)}
function* trade() {
  for (let i = 0;; i++) {
    const d = song.root(i)
    const gap = song.voice.since() > 1/2
    const rate = gap ? snarl : 1/2
    yield show(rate, [d, 1, { rate }])
  }
}
const throat = wobble("${throat}", {
  into: ["${late ? "tear" : "growl"}"]
})
  .play(trade()).anew()
  .into(t => 0.5 - 0.5 * Math.cos(12*t))
  .level(${full ? -3 : -9})`;
  if (genre === "breakcore" && late) return `const floor = reese({ drive: 3.1, open: 930 })
  .play(song.chords.map(n => [n, ${m}])).level(-6)`;
  return `const ahead = ${rand.pick("1/2", "1", "3/2")}
function* slideTo() {
  for (let i = 0;; i += ${m}) {
    const n = song.root(i)
    yield [n, ${m} - ahead, hard]
    const d = song.voice.at(i + ${m})
    const to = d ?? song.root(i + ${m})
    yield show(to, [to, ahead, slide])
  }
}
const floor = sub808({ drive: 3.2, glide: 0.12 })
  .play(slideTo()).anew()
  .level(${full ? -3 : -9})`;
}

function drums({ genre, m, kit, full, late, rand, foot, roll, busy }) {
  const steps = m * 4, back = m === 3 ? 4 : 8;
  if (genre === "black-metal" && full) return `const blast = drums("${kit}")
  .kick(n => n % 2 === 0)
  .snare(n => n % 2 === 1)
  .${late ? "ride" : "crash"}(n => n % ${late ? 2 : 4} === 0)
  .level(-3)`;
  if (genre === "breakcore" && busy && full) return `const amen = drums("${kit}")
  .kick([0, 2, ${steps - 6}, ${steps}, ${steps + 2}, ${2 * steps - 6}])
  .snare([4, ${steps - 4}, ${steps + 4}, ${2 * steps - 2}])
  .ghost([7, 9, ${steps - 1}, ${steps + 1}, ${steps + 7}])
  .ride(n => !(n & 1)).record(${rand.pick(137, 144, 153)})
const blade = (i, bar) => {
  const mark = i + (bar % 2) * ${2 * m}
  if (i === ${2 * m - 1}) return slice(2, {
    times: ${roll}, climb: ${rand.pick(7, 12, -12)}, back: bar % 2 })
  if (i && song.voice.speaks()) return slice(i, {
    times: 2, back: i % 2 })
  return mark
}
amen.play(blade).level(-2)`;
  if (genre === "breakcore" && full) return `const teeth = ${roll}
const wound = n => n >= ${steps - 2} ? roll(teeth) :
  song.voice.speaks() && n % 4 === 2
const breakbeat = drums("${kit}")
  .kick([0, ${rand.pick(3, 6)}, ${steps - 3}, ${steps}, ${steps + 2}, ${2 * steps - 6}])
  .snare([4, ${steps - 4}, ${steps + 4}, ${2 * steps - 3}])
  .ghost(wound)
  .ride(n => n % 4 === 0)
  .hat(n => n % 2 === 0).level(-2)`;
  const kicks = [...new Set([0, foot, steps, rand.pick(steps + 3, steps + 5, steps + 6), ...(busy ? [steps - 2, steps * 2 - 2] : [])])].sort((a, b) => a - b);
  return `const teeth = ${roll}
const sparks = n => n === ${steps - 2} ? roll(teeth) :
  n % ${genre === "trap" || busy ? 2 : 4} === 0 || song.voice.speaks()
const beat = drums("${kit}")
  .kick([${kicks.join(", ")}])
  .${genre === "trap" ? "clap" : "snare"}([${back}])
  .hat(sparks).level(${full ? genre === "trap" ? 0 : -1 : -8})`;
}

// A search through the last bar: each wrong pair is heard before it is put back.
function tape({ genre, m, rand, full, bare, busy, late, mix, remove, sure, phone, teeth }) {
  const level = phone && m === 3 ? -11 : full ? (sure ? -2 : -1) : bare ? -6 : -4;
  const play = `const singer = song.tape(${mix}, ${remove})`, gain = `  .level(${level})${phone ? ".filter(0.31).echo(-8)" : ""}`;
  if (genre === "breakcore" && busy && rand.chance(0.52)) return `const pieces = [${rand.pick([3, 2, 0, 1], [2, 1, 3, 0], [1, 3, 2, 0], [3, 2, 1, 0]).join(", ")}]
const ribbon = t => {
  if (t % ${m} !== ${m - 1}) return [song.cut(t)]
  const bits = pieces.map(i => song.cut(t+i/4, 1/4))
  const wrong = (v,i) => v > pieces[i+1]
  const j = pieces.findIndex(wrong)
  if (j >= 0) pieces.splice(j,2,pieces[j+1],pieces[j])
  return bits
}
${play}
  .play(song.beats.flatMap(ribbon))
${gain}`;
  if (busy || (late && !bare && rand.chance(0.35))) return `const repeat = ${teeth}
const cut = t => {
  if (t % ${2 * m} === ${2 * m - 1})
    return Array.from({ length: repeat }, (_, i) =>
      song.cut(t, 1/repeat, i * ${rand.pick(0, 1, -1, 2)}))
  const turn = t % ${2 * m} === ${m - 1}
  return [song.cut(t, 1, 0, turn)]
}
${play}
  .play(song.beats.flatMap(cut))
${gain}`;
  return `${play}
  .play(${phone ? "song.beats.map(t => song.cut(t))" : "song.whole()"})
${gain}`;
}

// Different shapes from the same refrain. A capital is a blow, a dash is a pickup with the last beat cut away.
const shapes = {
  trap: ["hvvb-HHAVqvba-HHABvh", "hv-HAABvvbqva-HHAvh"],
  "witch-house": ["hvbva-HHAqvbbva-HHAh", "hvvbqahva-HHABHAqvh"],
  dubstep: ["hvb-HHABvqb-HAVAHqh", "hvba-HAAvqbva-HHBAqh"],
  "black-metal": ["hv-HHAVBqvva-HHAVBvh", "hvvvba-HHAVBvqa-HHAvh"],
  breakcore: ["hv-HHABva-HAqvb-HHAh", "h-HAVBHqvba-HHABvHqh"],
};
function route(h, genre, seed, rand, bpm, speed) {
  const letters = shapes[genre][Math.abs(seed) % 2], m = h.meter;
  const target = rand.int(108, 149) * bpm / (60 * m);
  const weights = [...letters].map((c, i) => c === "-" ? 0 : !i ? 0.65 : rand.pick(0.5, 1, 1, 1.5));
  const unit = target / weights.reduce((x, y) => x + y, 0), end = h.beats.length - 1;
  let from = 0;
  return [...letters].map((c, i) => {
    const drop = letters[i - 1] === "-", phone = c === "-", full = /[A-Z]/.test(c), bare = !i || i === letters.length - 1 || phone || c === "q";
    const part = ({ h: "hook", b: "other", a: "again", q: "quiet", v: "verse", "-": "other" })[c.toLowerCase()];
    const wanted = phone ? 1 : Math.max(2, 2 * Math.round(weights[i] * unit / 2));
    // Never back up a blow to fit the tail: the first word of the hook is the downbeat.
    const fits = Math.floor((end - h.form.hook.beat) * speed / m);
    const bars = (!i || drop) && fits > 0 ? Math.min(fits, wanted) : wanted;
    const length = m * bars, max = end - length / speed;
    // Walk straight on through a repeated letter. Never move an entry off the singer's downbeat to make it fit.
    let entry = c === letters[i - 1] && from <= max ? from : h.form[part].beat;
    if (c === "q" && h.sung) {
      const leads = b => h.sings.subarray(b, Math.ceil(b + length / speed)).reduce((s, x) => s + x, 0);
      entry = h.bars.reduce((best, b) => b <= max && leads(b) > leads(best) ? b : best, 0);
    }
    const start = h.bars.findLast(b => b <= entry && b <= max) ?? 0;
    from = start + length / speed;
    const notes = h.tune.filter(e => e.at >= start * h.grid && e.at < from * h.grid);
    const sure = notes.filter(e => e.sure >= 0.42).length >= Math.max(2, bars);
    const singing = h.sung && h.sings.subarray(start, Math.ceil(from)).some(s => s > 0.36);
    const late = i > letters.length / 2, busy = !bare && !drop && (letters[i + 1] === "-" || rand.chance(genre === "breakcore" ? 0.9 : 0.24));
    return { bars, length, start, part, sure, singing, late, drop, full, bare, busy, phone };
  });
}

/** One seed makes one band. Root, time and all quoted material come from the record. */
export function arrange(h, genre, seed) {
  if (!Object.hasOwn(pace, genre)) throw new RangeError(`no band called ${genre}`);
  const rand = random(`${genre}/${seed}`), m = h.meter, { bpm, speed } = tempo(h.bpm, genre, rand, seed);
  const bag = random(`${genre}/${h.key.name}/${h.form.hook.beat}`).shuffle(kits[genre]);
  const kit = bag[Math.abs(seed - 1) % bag.length];
  const timbre = rand.pick('bell("dark")', 'bell("glass")', "piano()", "musicbox()", "harp()"), throat = rand.pick("deep", "horn", "hollow");
  const steps = m * 4, low = h.pattern.kick.map((x, i) => ({ x, step: Math.round(i * speed) % steps })).filter(({ step }) => step > 2 && step !== 8);
  const foot = rand.pick(3, 5, 6, steps - 3, low.sort((a, b) => b.x - a.x)[0]?.step ?? 3), roll = rand.pick(3, 4, 6);
  const order = route(h, genre, seed, rand, bpm, speed), commits = [];
  let bar = 0;
  for (const [k, scene] of order.entries()) {
    const { drop, full, bare, busy, late, part, bars, start, length, sure, singing, phone } = scene;
    const mix = !k ? 0 : singing && bare ? 0.91 : !sure ? 0 : !singing ? 0.12 : full ? 0.58 : 0.33;
    const remove = bare ? 0 : h.guess ? 0.32 : 0.8;
    const state = { ...scene, genre, rand, m, kit, foot, timbre, throat, roll, mix, remove, teeth: rand.pick(2, 3, 4, 6) };
    const code = [`// ${part} · beat ${start}
const bpm = ${bpm}
const meter = ${m}
const key = "${h.key.name.toLowerCase()}"
const heat = ${full ? 1 : bare ? 0.32 : 0.62}
const hall = room({ seconds: ${genre === "witch-house" ? 5.1 : 2.6}, dark: 0.55 })
const delay = echo({ beats: 3/4, again: 0.42 })
const song = record(${start}, ${length}, ${speed === 4/3 ? "4/3" : speed === 2/3 ? "2/3" : speed})`, tape(state)];
    if (!phone && (!k || !bare && (!busy || full))) code.push(shadow(state));
    if (!bare && (full || k % 2)) code.push(floor(state));
    if (!bare) code.push(drums(state));
    if (phone) code.push(`hush(${m === 3 ? 2 : 1})`);
    const text = code.join("\n\n"), why = phone ? "hold the line" : drop ? "all together" : busy ? "cut along the breaths" : bare ? "just the record" : `${part} from beat ${start}`;
    commits.push({ text, bars, bar, drop, anew: true, why, hash: mark(text).slice(-7) }); bar += bars;
  }
  return { genre, seed, commits, title: `by ear · take ${seed}`, notes: `${h.key.name}, ${h.bpm.toFixed(1)} to ${bpm} bpm (${speed.toFixed(3)} band beats per original beat), hook at beat ${h.form.hook.beat}. ${h.sung ? "Voice isolated" : "Lead estimated"}. ${kit} drums.` };
}
