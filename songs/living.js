// Living. A tune, and somebody thinking about it. A thought is tried aloud first,
// by one player alone: the bar as it was, the bar as it might be. Then all take it up,
// or it is let fall. With each that is kept somebody more comes in and stays, the beat
// is rewritten a word at a time, and it all goes further from the key it began in.
// Then it remembers. The tune comes home as it was, and what it had become is sung over it.
import { answers, chords, hats, hits, join, kicked, low808, notes, readKey, rest, riff, riffs, song, stack, stomped, tape, under, soundsAt } from "../music/index.js";
import { BREAKS, SAYS, cut, fits, heard, hook, hush, keyUp, legato, phrased, room, told } from "../music/cut.js";
import { bass, bell, cello, choir, clarinet, clean, drums, epiano, erhu, flute, guitar, harp, haze, marimba, nylon, oboe, piano, pluck, reese, strings, sub808, sweeps, vibraphone, viola, violin } from "../players/index.js";

const each = (t, f) => join(t.bars().map(f));
/** What can be thought of a tune, by what one would call it: of its shape, its time, its height, or how much of it there is. What is `thin` is no last thought: that is the greatest. */
const THOUGHTS = {
  "turned over": ["shape", (t) => t.mirror(4)],
  "said backwards": ["shape", (t) => each(t, (b) => b.reverse())],
  "its bars trade places": ["shape", (t) => each(t, (b, i, all) => all[i ^ 1])],
  "always upwards": ["shape", (t) => each(t, (b, i) => b.map((e, k, [first]) => ({ ...e, degree: first.degree + k + (i % 4 === 3 ? 1 : 0) })))],
  "a third lower": ["height", (t) => t.up(-2), "thin"], "a step higher": ["height", (t) => t.up(1)],
  "higher where it was low": ["height", (t) => t.map((e) => ({ ...e, degree: e.degree < 4 ? e.degree + 7 : e.degree }))],
  "each time from higher": ["height", (t) => each(t, (b, i) => b.up([0, 1, 2, 0, 1, 2, 3, 0][i]))],
  "twice as quick": ["time", (t) => t.fast(2).loop(t.len)], "half as quick": ["time", (t) => t.fast(1 / 2).take(t.len), "thin"],
  "half a beat late": ["time", (t) => each(t, (b) => b.late(1 / 2).take(4))],
  "stammering": ["time", (t) => each(t, (b, i) => (i % 2 ? b : join(b.take(1), b.take(1), b.take(2))))],
  "ornamented": ["much", (t) => { const halved = t.map((e) => (e.dur >= 1 ? { ...e, dur: e.dur.over(2) } : e)); return halved.and(t.events.filter((e) => e.dur >= 1).map((e, i) => ({ ...e, at: e.at.plus(e.dur.over(2)), dur: e.dur.over(2), vel: e.vel * 0.85, degree: e.degree + (i % 2 ? -1 : 1) }))); }],
  "down to its bones": ["much", (t) => each(t, (b) => { const long = b.events.reduce((a, e) => (a?.dur >= e.dur ? a : e), null); return b.map((e) => (e === long ? { ...e, dur: b.len.minus(e.at) } : e.at.is(0) ? { ...e, dur: long.at } : null)); }), "thin"],
  "with a hole in it": ["much", (t) => each(t, (b, i) => (i % 2 ? b.take(1).lasting(4) : b)), "thin"],
};
/** How alike two tunes are: at how many of their beats they are on the same step. */
const near = (a, b) => Array.from({ length: 32 }, (_, t) => [a, b].map((line) => soundsAt(line, t))).filter(([x, y]) => (x && y ? (x.degree - y.degree) % 7 === 0 : !x && !y)).length / 32;
/** How well one sits: in reach, moving, neither bare nor crowded. */
const sits = (t) => {
  const d = t.events.map((e) => e.degree), high = Math.max(...d), low = Math.min(...d);
  return d.length < 8 ? -5 : -Math.max(0, high - low - 11) - 2 * Math.max(0, 4 - high + low) - 2 * Math.max(0, high - 12) - 2 * Math.max(0, -3 - low) - Math.max(0, d.length - 50) / 6;
};
/** Kept where it is heard, whatever is done to it. */
const lifted = (t) => { const d = t.events.map((e) => e.degree), middle = d.reduce((a, b) => a + b, 0) / (d.length || 1); return middle < 1.5 ? t.up(7) : middle > 9.5 ? t.up(-7) : t; };

/** So many thoughts on end, each about something else than the last, each heard at once, and further and further off; and with each another that was let fall. */
function mind(rand, theme, times) {
  const out = [{ name: "a seed", tune: theme }];
  // (Nothing is thought twice.)
  const had = new Set();
  const think = (from, i) => {
    const all = Object.entries(THOUGHTS).filter(([name, [about, , thin]]) => !had.has(name) && about !== from.about && !(thin && i === times)).map(([name, [about, f]]) => {
      const tune = lifted(f(from.tune));
      return { name, about, tune, good: sits(tune) - 5 * Math.abs(near(tune, theme) - (0.6 - (0.45 * i) / times)) - 12 * Math.max(0, near(tune, from.tune) - 0.6) + rand() * 3 };
    });
    const [first] = all.sort((a, b) => b.good - a.good);
    had.add(first?.name);
    return first;
  };
  for (let i = 1; i <= times; i++) { const last = out.at(-1); out.push({ ...think(last, i), instead: think(last, i) }); }
  return out;
}

// ---- What is under it ----
/** Two beats at the end of a line, by who plays them. */
const FILLS = {
  metal: [hits({ snare: "x-xx----", tom: "----xx--", floor: "------Xx" }), hits({ kick: "x-xxx-xx", snare: "-X---X--" }), hits({ snare: "xxxxX---", china: "----X---" })],
  machine: [hits({ snare: "----3-4-", clap: "x-------" }), hits({ kick: "x-xx----", hat: "x-x-3-6-" }), hits({ snare: "x--x--x2", hat: "x-x-x-x-" })],
  hand: [hits({ frame: "x-xxx-X-" }), hits({ darbuka: "x-3-X-xx", frame: "X-------" }), hits({ conga: "x-xx-xX-" })],
  studio: [hits({ rim: "x--x-xx-" }), hits({ snare: "o-oox-x-", kick: "x-----x-" }), hits({ tom: "--x-x---", floor: "------x-", hat: "x-x-x-x-" })],
};
/** Of a list one that is another than it was. */
const swap = (rand, list, i, from) => list.with(i, rand.pick(from.filter((x) => x !== list[i])));
/** Each has a `band`: who plays, and his line over the chords `way`, `i` thoughts from home (0 is home), under the tune `t`; `r` is chance. */
const KINDS = {
  // A break, and each time one word more of it is cut.
  razor: (rand) => {
    const loop = tape(BREAKS[rand.pick("brother", "steamer", "thinker")].beat.without("crash", "open", "bell"), "break", { bpm: rand.int(124, 146), worn: 0.5 });
    const texts = ["ab cd ef gh ij kl mn op".split(" ")];
    for (const [k, i] of rand.shuffle([1, 3, 5, 2, 7]).concat(6).entries()) texts.push(swap(rand, swap(rand, texts.at(-1), i, i % 2 ? ["g4_", "c<_", "c3_", "c6/_", "gc", "g^_"] : ["a2b", "a4_", "ef", "a~_", "ij", "a3_"]), k % 2 ? 0 : 4, ["ab", "aa", "af", "ij"]));
    const turn = rand.pick(["c4_", "g8/_"], ["g2g2", "c3_"], ["c<_", "g12_"]);
    const beat = (way, i, t, r) => {
      const say = (from, ...end) => cut(loop, [...texts[i].slice(0, from), ...end].join(" "));
      return join(say(8), say(6, ...(room(t, 3) >= 1 ? ["gc", "g3g3"] : ["ef", "gd"])), say(4, "ab", ...texts[i].slice(5)), say(6, ...(i % 2 ? turn : r.shuffle(turn))));
    };
    return { bpm: [162, 178], band: { beat: [drums("break", { level: -3 }), beat], low: [reese({ level: -8 }), (way, i) => (i % 2 ? notes`^1:3/2 ^1:1 ^1':1/2 ^5,:1` : way.roots())] } };
  },
  // Guitars, and the feet wherever they are: a hole opens in the riff, or it begins elsewhere. (They cost the most: fewer people lie under them.)
  iron: (rand) => {
    const first = riffs(rand, { long: rand.pick(6, 7, 10), air: 0.3 }).events[0].src.text.replaceAll(" ", ""), texts = [first.slice(0, 48)];
    for (let i = 0; i < 6; i++) { const t = texts.at(-1), k = rand.pick(6, 10, 22, 26, 38, 42); texts.push(rand.pick(`0${t.slice(k + 1)}${t.slice(0, k)}`, [16, 32].reduce((x, a) => `${x.slice(0, a - 5)}.....${x.slice(a)}`, t), t.replaceAll("..", ".x"), t.slice(0, 16).repeat(3))); }
    const plays = texts.map((t) => riff((t + first.slice(48)).replace(/(.{16})/g, "$1 ").trim())), line = (way, i) => plays[i];
    const hands = [hits({ snare: "--------X-------", ride: "x---x---x---x---" }), hits({ snare: "--------X------- --------X-----o-", china: "x-------x-------" }), hits({ snare: "----X-------X---", hat: "x-x-x-x-x-x-x-x-" })];
    return { bpm: [104, 126], mode: ["phrygian", "minor"], people: [2, 4], band: {
      beat: [drums("metal", { level: -4 }), (way, i, t, r) => stack(stomped(plays[i]).loop(32), heard(r, hands[i % 3], t, FILLS.metal))],
      low: [bass({ level: -6 }), line], iron: [guitar("thall", { level: 2 }), line], wall: [guitar("wall", { level: 0 }), (way, i) => (i % 2 ? null : plays[i])],
    } };
  },
  // An 808 that thickens under it.
  night: (rand) => {
    const lows = [0, 1, 2, 3].map((i) => low808(rand.fork(`low${i}`), { busy: 0.2 + 0.15 * i, slide: 0.4 + 0.15 * i })), claps = [hits({ clap: "--------X-------" }), hits({ clap: "--------X-------", rim: "---x------x--x--" }), hits({ clap: "--------X------- --------X-----x-", snap: "--------x-------", perc: "--x--x----x-----" })];
    return { bpm: [124, 146], band: {
      beat: [drums("machine", { level: -4 }), (way, i, t, r) => stack(kicked(lows[i % 4]).loop(32), heard(r, claps[i % 3], t, FILLS.machine), hats(rand.fork(`h${i}`), { busy: 0.15 + 0.1 * i, triplet: i === 3 ? 1 : 0 }).loop(32))],
      low: [sub808({ level: -5, drive: 2.6 }), (way, i) => lows[i % 4]],
    } };
  },
  // Wood and strings, and hands on skins that never say a bar the same way for long.
  tide: (rand) => {
    const [palms, shakes] = [["X-----x-X---x---", "X--x--x-X--x-x--", "X-xx--x-X-xx-xx-", "X--x--X---x-X---"], ["x-o-x-o-x-o-x-o-", "xoxoxoxoxoxoxoxo", "x--x--x-x--x--x-"]].map((s) => rand.shuffle(s));
    const ends = rand.pick("x-x-xxx-X-3-X---", "X---X--xx-xx3-3-", "X-x-X-x-xxxxX---");
    const beat = (way, i, t, r) => {
      const [f, g] = [i, i + 1].map((k) => palms[k % 4]);
      return heard(r, hits({ frame: `${f} ${f} ${g} ${ends}`, ...(i > 1 && { shaker: shakes[i % 3] }), ...(i > 2 && { darbuka: `${g} ${f} ${g} ${ends}` }), ...(i % 2 && { davul: "X-------X-------" }) }), t, FILLS.hand);
    };
    const bows = [(way) => way.roots(), (way) => way.struck("x-----x-x---x---").roots().with({ tone: "pizz" }), (way) => way.arp(1, [0, 2, 1, 2])];
    return { bpm: [84, 110], band: { beat: [drums("hand", { level: -7, room: -14 }), beat], low: [cello({ level: -6, octave: 2 }), (way, i) => bows[i % 3](way)] } };
  },
  // Two mallets on one figure. With each thought the second is a stroke later; at home they are one again.
  clock: (rand) => {
    const order = rand.pick([0, 2, 4, 1, 3, 2], [0, 1, 3, 2, 4, 1], [0, 3, 1, 4, 2]), slip = rand.pick([0, 1, 2, 3, 5, 6], [0, 2, 3, 5, 6, 7]), figure = (way) => way.arp(1 / 4, order).loop(32);
    const ticks = [hits({ rim: "x-----x---x-----" }), hits({ kick: "x-------x-------", rim: "----x-------x--o" }), hits({ kick: "x---x---x---x---", hat: "--x---x---x---x-", rim: "---x--x----x--x-" })];
    return { bpm: [112, 134], band: {
      beat: [drums("studio", { level: -9 }), (way, i, t, r) => heard(r, ticks[i ? Math.min(2, i >> 1) : 2], t, FILLS.studio)],
      low: [bass({ level: -6, grit: 0 }), (way, i) => (i % 2 ? way.struck("x-----x---x-----").roots() : way.roots())],
      mallets: [marimba({ level: -5, octave: 3, pan: -0.35 }), figure], twin: [vibraphone({ level: -8, octave: 3, motor: 0, pan: 0.35 }), (way, i) => join(figure(way).skip(slip[i] / 4), figure(way).take(slip[i] / 4))],
    } };
  },
};
const LEADS = {
  razor: [epiano({ level: -3 }), violin({ level: -3 }), pluck({ level: -4, octave: 4 }), oboe({ level: -4 })], iron: [guitar("lead", { level: -4 }), violin({ level: -3 }), clean({ level: -4 }), erhu({ level: -4, octave: 4 })],
  night: [piano({ level: -3 }), vibraphone({ level: -3 }), flute({ level: -3 }), nylon({ level: -2 })], tide: [clarinet({ level: -3 }), viola({ level: -2 }), flute({ level: -3 }), nylon({ level: -2 })],
  clock: [piano({ level: -2 }), clarinet({ level: -3 }), violin({ level: -3 }), oboe({ level: -4 })],
};
const OTHERS = [marimba({ level: -6, octave: 4 }), harp({ level: -5, octave: 4 }), bell("glass", { level: -7 }), clean({ level: -6, octave: 4 }), cello({ level: -5, octave: 3 }), piano({ level: -6 })];
/** Who may lie under it, with so many singers and so many violas. */
const beds = (singers, violas) => [haze("warm", { level: -11 }), haze("strings", { level: -11 }), haze("glass", { level: -11 }), choir({ level: -12, singers }), strings("viola", { level: -11, octave: 3, players: violas })];

/** Ways to come to a thought and back. `?` is done by some and left out by others. */
const WAYS = {
  "one thing leads to another": "seed yes yes ask yes alone yes yes? remembers softly home seed",
  "it asks first": "seed ask yes no? ask yes doubts yes ask yes remembers home after",
  "it takes it all back": "seed yes yes yes yes? undoes softly home after",
  "it argues with itself": "seed yes argues yes no yes alone? argues home after",
  "it changes its mind": "seed no yes no yes doubts yes yes? undoes home seed",
  "it had it all along": "alone yes yes ask yes yes? alone overlaid home after",
};
/** A thought's name in a question. */
const asked = (name) => name.replace(/^its bars trade places$/, "in another order").replace(/^each time/, "said each time").replace(/^down/, "worn down");
/** A slow line that goes the other way: of each chord the note nearest to the last, and not the tune's. */
const counter = (way, t) => {
  let last = 5;
  return way.loop(t.len).map(({ chord, ...e }) => {
    const sung = soundsAt(t, e.at)?.degree, far = (d) => Math.abs(d - last) + (d === last ? 1.5 : 0);
    last = chord.flatMap((d) => [d - 7, d, d + 7]).filter((d) => sung === undefined || (d - sung) % 7 !== 0).reduce((a, d) => (far(d) < far(a) ? d : a));
    return { ...e, degree: last, vel: 0.65 };
  });
};

export default function living(rand) {
  const kind = rand.pick(Object.keys(KINDS)), { bpm, mode = ["minor", "dorian", "minor", "mixolydian"], people = [3, 8], band } = KINDS[kind](rand.fork("under")), story = rand.pick(Object.keys(WAYS));
  const begins = `${rand.pick("c", "d", "e", "f", "g", "a")} ${rand.pick(mode)}`, { tonic } = readKey(begins);
  const home = rand.pick(chords`i | VI | III | VII`, chords`i7 | iv7 | VI7 | v7`, chords`VI | VII | i | i`, chords`i | v | VI | iv`, chords`i | VII | iv7 | VI`, chords`VI7 | III | iv7 | i`);
  const theme = hook(rand.fork("tune"), home, { says: SAYS[rand.pick("sung", "sung", "broad", "holes")], middle: tonic > 5 ? 3 : 4, high: tonic > 5 ? 9 : 10 });
  const steps = [...told(WAYS[story], rand)], times = steps.filter((s) => s === "yes").length;
  const grown = mind(rand.fork("mind"), theme, times), far = grown.at(-1).tune;
  // (Each thought has chords of its own, found from its notes.)
  const ways = grown.map(({ tune }, i) => (i ? under(tune, { each: 4, taste: { 1: rand.between(0, 0.8), 6: rand.between(-0.4, 0.4), 4: rand.between(-0.4, 0.4), 3: rand.between(-0.4, 0.4) } }) : home));
  // How far off the key is after so many thoughts: near at first.
  const road = rand.pick([0, 0, 3, 3, 5, 5, 5], [0, 0, 0, 2, 2, 5, 5], [0, 0, 5, 5, 3, 3, 3], [0, 0, 0, 3, 3, 3, 3]), key = (n) => keyUp(begins, road[n]);
  // (A key counted past the top begins again below: who sings goes up for it.)
  const reach = (n) => (tonic + road[n] > 11 && grown[n].tune.events.every((e) => e.degree < 10) ? 1 : 0);
  // Who is there after so many thoughts: hands and low end first or one by one, then the others.
  const later = rand.shuffle(["other", "bed", ...(rand.chance(0.5) ? ["second"] : [])]), low = ["low", ...rand.shuffle(Object.keys(band).filter((w) => w !== "beat" && w !== "low"))];
  const arrive = [...(rand.chance(0.5) ? [low, ["beat"]] : [["beat", ...low]]), ...later];
  // How long it stays with each, and at home.
  const pace = rand.pick([8, 8, 8, 8, 8], [8, 8, 4, 4, 8], [4, 8, 8, 4, 8], [8, 4, 8, 4, 8]), stay = rand.pick(8, 16, 16);
  const sung = (t) => legato(phrased(t));
  // (Who is high already is joined from below.)
  const lead = rand.pick(LEADS[kind]), both = stack(sung(theme), theme.octave(lead.octave > 4 ? -1 : 1).loud(0.55));

  const about = {
    title: `${rand.pick("a", "the", "one", "every")} ${rand.pick("slow", "small", "second", "patient", "salt", "green", "moving", "borrowed", "restless", "seventh", "quiet", "glad", "unfinished")} ${rand.pick("animal", "river", "garden", "engine", "weather", "letter", "tooth", "tide", "window", "machine", "orchard", "mirror", "ladder", "season", "stranger", "question")}`,
    kind, bpm: rand.int(...bpm), key: begins, master: { loud: 0, room: 2.8, dark: 0.38, echo: 0.75, top: -2 },
  };
  const everyone = {
    ...band, tune: [lead, (way, n, t) => sung(t).octave(reach(n))],
    other: [rand.pick(OTHERS), (way, n, t) => answers(rand.fork(`a${n}`), t, way, { step: n % 2 ? 1 / 2 : 1 / 4, up: n % 3 ? 7 : 0 })],
    bed: [rand.pick(beds(...people)), (way) => way], second: [strings("violin", { level: -9, players: 3 }), (way, n, t) => counter(way, t)],
  };
  /** Those who are there, `n` thoughts from home, and what they play. */
  const together = (n, { tune = grown[n].tune, who = arrive.slice(0, n).flat() } = {}) => ({ over: ways[n], key: key(n), ...Object.fromEntries(["tune", ...who].map((w) => [w, everyone[w][1](ways[n], n, tune, rand.fork(`hands${n}`))])) });

  return song({ ...about, players: { ...Object.fromEntries(Object.entries(everyone).map(([who, [player]]) => [who, player])), air: sweeps({ level: -8 }) } }, function* () {
    // How many thoughts it has had so far.
    let i = 0;
    const heat = () => Math.min(1, 0.52 + (0.46 * i) / times);
    /** Chords, and somebody over them. */
    const quiet = (over, more) => ({ bars: 4, heat: 0.36, over, bed: over, ...more });
    const rise = (from) => join(rest(from), hits({ rise: "x" }, from ? 8 : 16));
    const scenes = {
      seed: () => quiet(home, i ? { name: "a seed", tune: join(sung(theme.take(8)), sung(theme.skip(24))), pace: [0.96, 0.6] } : { name: "a seed", bars: 8, heat: 0.38, tune: sung(theme) }),
      // Tried aloud: two bars as they were, the same two as they might be.
      ask: () => { const [was, may] = [0, 1].map((k) => [grown[i + k].tune, ways[i + k]].map((x) => x.take(8))); return { name: `what if it were ${asked(grown[i + 1].name)}?`, bars: 4, heat: 0.42, over: ways[i], key: key(i), other: join(was[0], may[0]).octave(reach(i)), bed: join(was[1], may[1]), gap: 1 }; },
      yes: () => { i++; const last = i === times; return { name: grown[i].name, bars: pace[i - 1], heat: last ? Math.max(0.92, heat()) : heat(), ...together(i), air: last ? hits({ boom: "x" }, 32) : null }; },
      // All of them go along with it for two bars, and stop.
      no: () => { const { instead } = grown[i + 1], tune = join(grown[i].tune.take(8), instead.tune.slice(8, 16)); return hush({ name: `${instead.name}? no`, bars: 4, heat: Math.max(0.5, heat()), ...together(i, i ? { tune } : { tune, who: low }) }, 14, 2); },
      doubts: () => ({ name: "it was simpler before", bars: 4, heat: 0.4, over: home, tune: sung(theme.take(16)), other: home.arp(1, [0, 2, 1, 2]) }),
      // One has a bar and the other the next, and then half a bar each.
      argues: () => { const says = (n) => each(grown[i - n].tune, (b, k) => (k > 3 ? (n ? join(rest(2), b.take(2)) : b.take(2).lasting(4)) : k % 2 === n ? b : rest(4))).octave(reach(i)); return { name: "two of one mind", bars: 8, heat: Math.max(0.66, heat()), ...together(i), tune: says(0), other: says(1), second: null }; },
      alone: () => quiet(ways[i], { key: key(i), gap: 1, ...(i ? { name: "alone with it", other: join(grown[i].tune.take(8), theme.skip(24)).octave(reach(i)), air: rise(0) } : { name: "somebody hums", bars: 8, other: theme }) }),
      // One note of it, two, a bar, and then it knows.
      remembers: () => { const [, second, third] = theme.events; return quiet(chords`VI | VI | iv | iv | v | v`, { name: "how did it go", bars: 6, heat: 0.34, other: join(theme.take(second.at).lasting(8), theme.take(third.at).lasting(8), theme.take(4), theme.take(4).loud(1.2)), air: rise(16), gap: 1 }); },
      // Every thought unthought, the last first, quicker and quicker.
      undoes: () => { const back = (f) => join(grown.slice(1).map((_, k) => f(i - k).take(k < 2 ? 8 : 4))), over = back((n) => ways[n]); return quiet(over, { name: "and take it all back", bars: over.len / 4, heat: 0.72, tune: back((n) => grown[n].tune), low: band.iron ? null : over.roots(), beat: back((n) => band.beat[1](ways[n], n, theme, rand)), gap: 2 }); },
      softly: () => quiet(home, { name: "home", bars: 8, heat: 0.4, tune: sung(theme), other: home.arp(1 / 2, [0, 2, 1, 3]) }),
      // What it became goes on, and under it the old tune begins.
      overlaid: () => quiet(home, { name: "under it all the time", bars: 8, heat: 0.7, other: fits(far, home), tune: join(rest(16), sung(theme).skip(16)), beat: band.beat[1](home, 1, theme, rand), gap: 1 }),
      home: () => { const first = (one, then) => (stay > 8 ? join(one, then) : then); return { name: "home, and what it became", bars: stay, heat: 1, ...together(0, { who: arrive.flat() }), tune: first(sung(theme), both), other: join(fits(far, home), fits(grown[Math.ceil(times / 2)].tune, home)), bed: home, second: first(rest(32), counter(home, theme)), air: hits({ boom: "x", fall: "x" }, 32) }; },
      // It is the seed again; but one bar of it has been somewhere.
      after: () => quiet(join(home.take(12), chords`i`), { name: "a seed that has been somewhere", [rand.pick("tune", "other")]: sung(join(theme.take(8), fits(far, home).slice(8, 12), theme.skip(28))), pace: [0.96, 0.6] }),
    };
    for (const step of steps) yield scenes[step]();
  });
}
