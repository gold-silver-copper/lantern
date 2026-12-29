// Living. A tune, and somebody thinking about it. A thought is tried aloud first,
// by one player alone: the bar as it was, the bar as it might be. Then all take it up,
// or it is let fall. With each that is kept somebody more comes in and stays, the beat
// is rewritten a word at a time, and it all goes further from the key it began in.
// Then it remembers. The tune comes home as it was, and what it had become is sung over it.
import { song, chords, hats, hits, join, kicked, low808, notes, rest, riff, riffs, stack, stomped, tape, under, answers } from "../music/index.js";
import { SAYS, cut, fits, heard, hook, hush, legato, phrased, room } from "../music/cut.js";
import { bass, bell, cello, choir, clarinet, clean, drums, epiano, erhu, flute, guitar, harp, haze, marimba, nylon, oboe, piano, pluck, reese, strings, sub808, sweeps, vibraphone, viola, violin } from "../players/index.js";

const each = (t, f) => join(t.bars().map(f)), longest = (b) => b.events.reduce((a, e) => (a && a.dur >= e.dur ? a : e), null);
/** What can be thought of a tune, by what one would call it: of its shape, its time, its height, or how much of it there is. */
const THOUGHTS = {
  "turned over": ["shape", (t) => t.mirror(4)],
  "said backwards": ["shape", (t) => each(t, (b) => b.reverse())],
  "its bars trade places": ["shape", (t) => { const b = t.bars(); return join(b.map((_, i) => b[i ^ 1] ?? b[i])); }],
  "always upwards": ["shape", (t) => each(t, (b, i) => b.map((e, k) => ({ ...e, degree: (b.events[0]?.degree ?? 1) + k + (i % 4 === 3 ? 1 : 0) })))],
  "a third lower": ["height", (t) => t.up(-2)], "a step higher": ["height", (t) => t.up(1)],
  "higher where it was low": ["height", (t) => t.map((e) => ({ ...e, degree: e.degree < 4 ? e.degree + 7 : e.degree }))],
  "each time from higher": ["height", (t) => each(t, (b, i) => b.up([0, 1, 2, 0, 1, 2, 3, 0][i % 8]))],
  "twice as quick": ["time", (t) => join(t.fast(2), t.fast(2))], "half as quick": ["time", (t) => t.fast(1 / 2).take(t.len)],
  "half a beat late": ["time", (t) => each(t, (b) => b.late(1 / 2).take(4))],
  "stammering": ["time", (t) => each(t, (b, i) => (i % 2 ? b : join(b.take(1), b.take(1), b.take(2))))],
  "ornamented": ["much", (t) => join(t.map((e) => (e.dur >= 1 ? { ...e, dur: e.dur.over(2) } : e)).and(t.events.filter((e) => e.dur >= 1).map((e, i) => ({ ...e, at: e.at.plus(e.dur.over(2)), dur: e.dur.over(2), vel: e.vel * 0.85, degree: e.degree + (i % 2 ? -1 : 1) }))))],
  "down to its bones": ["much", (t) => each(t, (b) => { const l = longest(b); return b.map((e) => (e === l ? { ...e, dur: b.len.minus(e.at) } : e.at < (l?.at ?? 0) && e.at.is(0) ? { ...e, dur: l.at } : null)); })],
  "with a hole in it": ["much", (t) => each(t, (b, i) => (i % 2 ? b.take(1).lasting(4) : b))],
};
/** How alike two tunes are: at how many beats they are on the same step. */
const near = (a, b) => { let same = 0; for (let t = 0; t < 32; t++) { const [x, y] = [a, b].map((l) => l.events.find((e) => e.at <= t && t < e.at.plus(e.dur))); if ((!x && !y) || (x && y && (x.degree - y.degree) % 7 === 0)) same++; } return same / 32; };
/** How well one sits: in reach, moving, neither bare nor crowded. */
const sits = (t) => { const d = t.events.map((e) => e.degree), high = Math.max(...d), low = Math.min(...d); return d.length < 8 ? -5 : -Math.max(0, high - low - 11) - 2 * Math.max(0, 4 - high + low) - 2 * Math.max(0, high - 12) - 2 * Math.max(0, -3 - low) - Math.max(0, d.length - 50) / 6; };

/** (The last thought is the greatest: it is none of these.) */
const THIN = new Set(["down to its bones", "with a hole in it", "half as quick", "a third lower"]);
/** Kept where it is heard, whatever is done to it. */
const lifted = (t) => { const d = t.events.map((e) => e.degree), middle = d.reduce((a, b) => a + b, 0) / (d.length || 1); return middle < 1.5 ? t.up(7) : middle > 9.5 ? t.up(-7) : t; };

/** So many thoughts on end, each about something else than the last, each heard at once, and further and further off. */
function mind(rand, theme, times) {
  const out = [{ name: "a seed", tune: theme, about: "" }], had = new Set();
  const think = (from, i, not) => Object.entries(THOUGHTS).filter(([n, [about]]) => !had.has(n) && n !== not && about !== from.about && !(i === times && THIN.has(n))).map(([name, [about, f]]) => {
    const tune = lifted(f(from.tune));
    return { name, about, tune, good: sits(tune) - 5 * Math.abs(near(tune, theme) - (0.6 - (0.45 * i) / times)) - 12 * Math.max(0, near(tune, from.tune) - 0.6) + rand() * 3 };
  }).sort((a, b) => b.good - a.good)[0];
  for (let i = 1; i <= times; i++) { const last = out.at(-1), next = think(last, i); had.add(next.name); next.instead = think(last, i, next.name); had.add(next.instead?.name); out.push(next); }
  return out;
}

// ---- What is under it, and how that is rewritten: `i` thoughts from home, 0 is home ----
/** Two beats at the end of a line, by who plays them. */
const FILLS = {
  metal: [hits({ snare: "x-xx----", tom: "----xx--", floor: "------Xx" }), hits({ kick: "x-xxx-xx", snare: "-X---X--" }), hits({ snare: "xxxxX---", china: "----X---" })],
  machine: [hits({ snare: "----3-4-", clap: "x-------" }), hits({ kick: "x-xx----", hat: "x-x-3-6-" }), hits({ snare: "x--x--x2", hat: "x-x-x-x-" })],
  hand: [hits({ frame: "x-xxx-X-" }), hits({ darbuka: "x-3-X-xx", frame: "X-------" }), hits({ conga: "x-xx-xX-" })],
  studio: [hits({ rim: "x--x-xx-" }), hits({ snare: "o-oox-x-", kick: "x-----x-" }), hits({ tom: "--x-x---", floor: "------x-", hat: "x-x-x-x-" })],
};
const swap = (rand, list, i, from) => list.map((x, k) => (k === i ? rand.pick(from.filter((y) => y !== x)) : x));
const KINDS = {
  // A break, and each time one word more of it is cut.
  razor: (rand) => {
    const loop = tape(rand.pick(hits({ kick: "X-x-------xx---- X-x-------x-----", snare: "----X--o-o--X--o -o--X--o-o----X-", ride: "x-x-x-x-x-x-x-x-" }), hits({ kick: "X--x--x---x----- X-x---x--x------", snare: "----X--o----X--o ----X--o-o--X-oo", hat: "x-xxx-x-x-xxx-x-" }), hits({ kick: "X-----x--xx----- X--x--x---x-----", snare: "----X--x-o--X--- ----X--o-x--X-o-", hat: "x-x-x-x-x-x-x-x-" })), "break", { bpm: rand.int(124, 146), worn: 0.5 });
    let said = "ab cd ef gh ij kl mn op".split(" ");
    const texts = [said];
    for (const [k, i] of rand.shuffle([1, 3, 5, 2, 7]).concat(6).entries()) texts.push(said = swap(rand, swap(rand, said, i, i % 2 ? ["g4_", "c<_", "c3_", "c6/_", "gc", "g^_"] : ["a2b", "a4_", "ef", "a~_", "ij", "a3_"]), k % 2 ? 0 : 4, ["ab", "aa", "af", "ij"]));
    const turn = rand.pick(["c4_", "g8/_"], ["g2g2", "c3_"], ["c<_", "g12_"]);
    return { bpm: [162, 178], players: { beat: drums("break", { level: -3 }), low: reese({ level: -8 }) }, beat: (i, t, r) => { const now = texts[Math.min(i, texts.length - 1)], say = (from, ...end) => cut(loop, [...now.slice(0, from), ...end].join(" ")); return join(say(8), say(6, ...(room(t, 3) >= 1 ? ["gc", "g3g3"] : ["ef", "gd"])), say(4, "ab", ...now.slice(5)), say(6, ...(i % 2 ? turn : r.shuffle(turn)))); }, low: (way, i) => (i % 2 ? notes`^1:3/2 ^1:1 ^1':1/2 ^5,:1` : way.roots()) };
  },
  // Guitars, and the feet wherever they are: a hole opens in the riff, or it begins elsewhere.
  iron: (rand) => {
    const first = riffs(rand, { long: rand.pick(6, 7, 10), air: 0.3 }).events[0].src.text.replaceAll(" ", ""), line = [first];
    for (let i = 0; i < 6; i++) { const t = line.at(-1), k = rand.pick(6, 10, 22, 26, 38, 42); line.push(rand.pick(() => `0${t.slice(k + 1, 48)}${t.slice(0, k)}`.slice(0, 48) + t.slice(48), () => [16, 32].reduce((x, a) => `${x.slice(0, a - 5)}.....${x.slice(a)}`, t), () => t.slice(0, 48).replaceAll("..", ".x") + t.slice(48), () => t.slice(0, 16).repeat(3) + t.slice(48))()); }
    const plays = line.map((t) => riff(t.replace(/(.{16})/g, "$1 ").trim())), at = (i) => plays[i % plays.length];
    const hands = [hits({ snare: "--------X-------", ride: "x---x---x---x---" }), hits({ snare: "--------X------- --------X-----o-", china: "x-------x-------" }), hits({ snare: "----X-------X---", hat: "x-x-x-x-x-x-x-x-" })];
    return { bpm: [104, 126], mode: ["phrygian", "minor"], players: { beat: drums("metal", { level: -4 }), low: bass({ level: -6 }), iron: guitar("thall", { level: 2 }), wall: guitar("wall", { level: 0 }) }, beat: (i, t, r) => stack(stomped(at(i)).loop(32), heard(r, hands[i % 3], t, FILLS.metal)), low: (way, i) => at(i), iron: (way, i) => at(i), wall: (way, i) => (i % 2 === 0 ? at(i) : null) };
  },
  // An 808 that thickens under it.
  night: (rand) => {
    const lines = [0, 1, 2, 3].map((i) => low808(rand.fork(`low${i}`), { busy: 0.2 + 0.15 * i, slide: 0.4 + 0.15 * i })), claps = [hits({ clap: "--------X-------" }), hits({ clap: "--------X-------", rim: "---x------x--x--" }), hits({ clap: "--------X------- --------X-----x-", snap: "--------x-------", perc: "--x--x----x-----" })];
    return { bpm: [124, 146], players: { beat: drums("machine", { level: -4 }), low: sub808({ level: -5, drive: 2.6 }) }, beat: (i, t, r) => stack(kicked(lines[i % 4]).loop(32), heard(r, claps[i % 3], t, FILLS.machine), hats(rand.fork(`h${i}`), { busy: 0.15 + 0.1 * i, triplet: i === 3 ? 1 : 0 }).loop(32)), low: (way, i) => lines[i % 4] };
  },
  // Wood and strings, and hands on skins that never say a bar the same way for long.
  tide: (rand) => {
    const skins = [["X-----x-X---x---", "X--x--x-X--x-x--", "X-xx--x-X-xx-xx-", "X--x--X---x-X---"], ["x-o-x-o-x-o-x-o-", "xoxoxoxoxoxoxoxo", "x--x--x-x--x--x-"]].map((s) => rand.shuffle(s));
    const ends = rand.pick("x-x-xxx-X-3-X---", "X---X--xx-xx3-3-", "X-x-X-x-xxxxX---");
    return { bpm: [84, 110], players: { beat: drums("hand", { level: -7, room: -14 }), low: cello({ level: -6, octave: 2 }) }, beat: (i, t, r) => { const f = skins[0][i % 4], g = skins[0][(i + 1) % 4], s = skins[1][i % 3]; return heard(r, hits({ frame: `${f} ${f} ${g} ${ends}`, ...(i > 1 && { shaker: s }), ...(i > 2 && { darbuka: `${g} ${f} ${g} ${ends}` }), ...(i % 2 && { davul: "X-------X-------" }) }), t, FILLS.hand); }, low: (way, i) => (i % 3 === 1 ? way.struck("x-----x-x---x---").roots().with({ tone: "pizz" }) : i % 3 === 2 ? way.arp(1, [0, 2, 1, 2]) : way.roots()) };
  },
  // Two mallets on one figure. With each thought the second is a stroke later; at home they are one again.
  clock: (rand) => {
    const order = rand.pick([0, 2, 4, 1, 3, 2], [0, 1, 3, 2, 4, 1], [0, 3, 1, 4, 2]), slip = rand.pick([0, 1, 2, 3, 5, 6], [0, 2, 3, 5, 6, 7]), figure = (way) => way.arp(1 / 4, order);
    const ticks = [hits({ rim: "x-----x---x-----" }), hits({ kick: "x-------x-------", rim: "----x-------x--o" }), hits({ kick: "x---x---x---x---", hat: "--x---x---x---x-", rim: "---x--x----x--x-" })];
    return { bpm: [112, 134], players: { beat: drums("studio", { level: -9 }), low: bass({ level: -6, grit: 0 }), mallets: marimba({ level: -5, octave: 3, pan: -0.35 }), twin: vibraphone({ level: -8, octave: 3, motor: 0, pan: 0.35 }) }, beat: (i, t, r) => heard(r, i ? ticks[Math.min(2, i >> 1)] : ticks[2], t, FILLS.studio), low: (way, i) => (i % 2 ? way.struck("x-----x---x-----").roots() : way.roots()), mallets: (way) => figure(way), twin: (way, i) => { const f = figure(way).loop(32), k = slip[i % 6] / 4; return k ? join(f.skip(k), f.take(k)) : f; } };
  },
};
const LEADS = {
  razor: [() => epiano({ level: -3 }), () => violin({ level: -3 }), () => pluck({ level: -4, octave: 4 }), () => oboe({ level: -4 })], iron: [() => guitar("lead", { level: -4 }), () => violin({ level: -3 }), () => clean({ level: -4 }), () => erhu({ level: -4, octave: 4 })],
  night: [() => piano({ level: -3 }), () => vibraphone({ level: -3 }), () => flute({ level: -3 }), () => nylon({ level: -2 })], tide: [() => clarinet({ level: -3 }), () => viola({ level: -2 }), () => flute({ level: -3 }), () => nylon({ level: -2 })],
  clock: [() => piano({ level: -2 }), () => clarinet({ level: -3 }), () => violin({ level: -3 }), () => oboe({ level: -4 })],
};
const OTHERS = [() => marimba({ level: -6, octave: 4 }), () => harp({ level: -5, octave: 4 }), () => bell("glass", { level: -7 }), () => clean({ level: -6, octave: 4 }), () => cello({ level: -5, octave: 3 }), () => piano({ level: -6 })];
const BEDS = [() => haze("warm", { level: -11 }), () => haze("strings", { level: -11 }), () => haze("glass", { level: -11 }), () => choir({ level: -12 }), () => strings("viola", { level: -11, octave: 3 })];

/** Ways to come to a thought and back. `?` is done by some and left out by others. */
const WAYS = {
  "one thing leads to another": "seed yes yes ask yes alone yes yes? remembers softly home seed",
  "it asks first": "seed ask yes no? ask yes doubts yes ask yes remembers home after",
  "it takes it all back": "seed yes yes yes yes? undoes softly home after",
  "it argues with itself": "seed yes argues yes no yes alone? argues home after",
  "it changes its mind": "seed no yes no yes doubts yes yes? undoes home seed",
  "it had it all along": "alone yes yes ask yes yes? alone overlaid home after",
};
const TONICS = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];

export default function living(rand) {
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind](rand.fork("under")), story = rand.pick(Object.keys(WAYS));
  const tonic = rand.pick("c", "d", "e", "f", "g", "a"), mode = rand.pick(k.mode ?? ["minor", "dorian", "minor", "mixolydian"]), lying = TONICS.indexOf(tonic);
  const home = rand.pick(chords`i | VI | III | VII`, chords`i7 | iv7 | VI7 | v7`, chords`VI | VII | i | i`, chords`i | v | VI | iv`, chords`i | VII | iv7 | VI`, chords`VI7 | III | iv7 | i`);
  const theme = hook(rand.fork("tune"), home, { says: SAYS[rand.pick("sung", "sung", "broad", "holes")], middle: lying > 5 ? 3 : 4, high: lying > 5 ? 9 : 10 });
  const steps = WAYS[story].split(" ").filter((s) => !s.endsWith("?") || rand.chance(0.5)).map((s) => s.replace("?", "")), times = steps.filter((s) => s === "yes").length;
  const grown = mind(rand.fork("mind"), theme, times), far = grown.at(-1).tune;
  // (Each thought has chords of its own, found from its notes.)
  const ways = grown.map(({ tune: t }, i) => (i ? under(t, { each: 4, taste: { 1: rand.between(0, 0.8), 6: rand.between(-0.4, 0.4), 4: rand.between(-0.4, 0.4), 3: rand.between(-0.4, 0.4) } }) : home));
  // How far off the key is after so many thoughts: near at first.
  const road = rand.pick([0, 0, 3, 3, 5, 5, 5], [0, 0, 0, 2, 2, 5, 5], [0, 0, 5, 5, 3, 3, 3], [0, 0, 0, 3, 3, 3, 3]), key = (i) => `${TONICS[(lying + road[i]) % 12]} ${mode}`;
  // (A key counted past the top begins again below: who sings goes up for it.)
  const reach = (i) => (lying + road[i] > 11 && grown[i].tune.events.every((e) => e.degree < 10) ? 1 : 0);
  const under_ = Object.keys(k.players), later = rand.shuffle(["other", "bed", ...(rand.chance(0.5) ? ["second"] : [])]), coming = rand.shuffle(under_.filter((w) => w !== "beat" && w !== "low"));
  // Who is there after so many thoughts: hands and low end first or one by one, then the others.
  const arrive = [...(rand.chance(0.5) ? [["low", ...coming], ["beat"]] : [["beat", "low", ...coming]]), ...later.map((w) => [w])];
  const there = (i) => arrive.slice(0, i).flat();
  // How long it stays with each.
  const pace = rand.pick([8, 8, 8, 8, 8], [8, 8, 4, 4, 8], [4, 8, 8, 4, 8], [8, 4, 8, 4, 8]), stay = rand.pick(8, 16, 16);
  const sung = (t) => legato(phrased(t)), call = hits({ boom: "x" }, 32);

  // (Who is high already is joined from below.)
  const lead = rand.pick(LEADS[kind])(), apart = lead.octave > 4 ? -1 : 1;

  return song({
    title: `${rand.pick("a", "the", "one", "every")} ${rand.pick("slow", "small", "second", "patient", "salt", "green", "moving", "borrowed", "restless", "seventh", "quiet", "glad", "unfinished")} ${rand.pick("animal", "river", "garden", "engine", "weather", "letter", "tooth", "tide", "window", "machine", "orchard", "mirror", "ladder", "season", "stranger", "question")}`,
    kind, bpm: rand.int(...k.bpm), key: `${tonic} ${mode}`,
    players: { ...k.players, tune: lead, other: rand.pick(OTHERS)(), bed: rand.pick(BEDS)(), second: strings("violin", { level: -9, players: 3 }), air: sweeps({ level: -8 }) },
    master: { loud: 0, room: 2.8, dark: 0.38, echo: 0.75, top: -2 },
  }, function* () {
    let i = 0;
    const lines = (n, t = grown[n].tune, way = ways[n], who = there(n)) => ({
      over: way, key: key(n), tune: sung(t).octave(reach(n)),
      ...Object.fromEntries(who.filter((w) => k[w]).map((w) => [w, w === "beat" ? k.beat(n, t, rand.fork(`hands${n}`)) : k[w](way, n)])),
      other: who.includes("other") ? answers(rand.fork(`a${n}`), t, way, { step: n % 2 ? 1 / 2 : 1 / 4, up: n % 3 ? 7 : 0 }) : null, bed: who.includes("bed") ? way : null, second: who.includes("second") ? counter(t, way) : null,
    });
    const heat = (n) => Math.min(1, 0.52 + (0.46 * n) / times);
    const scenes = {
      seed: () => ({ name: "a seed", bars: i ? 4 : 8, heat: i ? 0.36 : 0.38, over: home, bed: home, tune: i ? sung(theme.take(8)).lasting(16).and(sung(theme.skip(24)).late(8).events) : sung(theme), pace: i ? [0.96, 0.6] : 1 }),
      // Tried aloud: two bars as they were, the same two as they might be.
      ask: () => ({ name: `what if it were ${plainly(grown[i + 1].name)}?`, bars: 4, heat: 0.42, over: ways[i], key: key(i), other: join(grown[i].tune.take(8), grown[i + 1].tune.take(8)).octave(reach(i)), bed: join(ways[i].take(8), ways[i + 1].take(8)), gap: 1 }),
      yes: () => { i++; const last = i === times; return { name: grown[i].name, bars: pace[(i - 1) % 5], heat: last ? Math.max(0.92, heat(i)) : heat(i), ...lines(i), air: last ? call : null }; },
      // All of them go along with it for two bars, and stop.
      no: () => { const { instead, tune } = grown[Math.min(i + 1, times)], was = grown[i].tune; return hush({ name: `${instead?.name ?? "again"}? no`, bars: 4, heat: Math.max(0.5, heat(i)), ...lines(i, join(was.take(8), (instead?.tune ?? tune).slice(8, 16)), ways[i], i ? there(i) : ["low", ...coming]) }, 14, 2); },
      doubts: () => ({ name: "it was simpler before", bars: 4, heat: 0.4, over: home, tune: sung(theme.take(16)), other: home.arp(1, [0, 2, 1, 2]) }),
      argues: () => { const [a, b] = [grown[i], grown[Math.max(0, i - 1)]].map((g) => g.tune.bars()), who = (n) => join([0, 1, 2, 3].map((x) => (x % 2 === n ? (n ? b : a)[x] : rest(4))), [4, 5, 6, 7].map((x) => (n ? rest(2) : a[x].take(2)).lasting(2)).flatMap((x, m) => (n ? [x, b[m + 4].take(2)] : [x, rest(2)]))); return { name: "two of one mind", bars: 8, heat: Math.max(0.66, heat(i)), ...lines(i), tune: who(0).octave(reach(i)), other: who(1).octave(reach(i)), second: null }; },
      alone: () => ({ name: i ? "alone with it" : "somebody hums", bars: i ? 4 : 8, heat: 0.36, over: ways[i], key: key(i), other: i ? join(grown[i].tune.take(8), theme.skip(24)).take(16).octave(reach(i)) : theme, bed: ways[i], air: i ? hits({ rise: "x" }, 16) : null, gap: 1 }),
      // One note of it, three, a bar, and then it knows.
      remembers: () => { const t = theme.events.slice(0, 3), upto = t[1].at; return { name: "how did it go", bars: 6, heat: 0.34, over: chords`VI | VI | iv | iv | v | v`, other: join(theme.take(upto).lasting(4), rest(4), theme.take(t[2].at).lasting(4), rest(4), theme.take(4), theme.take(4).loud(1.2)), bed: chords`VI | VI | iv | iv | v | v`, air: join(rest(16), hits({ rise: "x" }, 8)), gap: 1 }; },
      // Every thought unthought, the last first, quicker and quicker.
      undoes: () => { const back = grown.slice(1).reverse(), long = back.map((_, n) => (n < 2 ? 8 : 4)); const bars = long.reduce((a, b) => a + b, 0) / 4, n = i; return { name: "and take it all back", bars, heat: 0.72, over: join(back.map((_, m) => ways[n - m].take(long[m]))), tune: join(back.map((g, m) => g.tune.take(long[m]))), low: under_.includes("iron") ? null : join(back.map((_, m) => ways[n - m].take(long[m]))).roots(), beat: join(back.map((_, m) => k.beat(n - m, theme, rand).loop(32).take(long[m]))), bed: join(back.map((_, m) => ways[n - m].take(long[m]))), gap: 2 }; },
      softly: () => ({ name: "home", bars: 8, heat: 0.4, over: home, bed: home, tune: sung(theme), other: home.arp(1 / 2, [0, 2, 1, 3]) }),
      // What it became goes on, and under it the old tune begins.
      overlaid: () => ({ name: "under it all the time", bars: 8, heat: 0.7, over: home, bed: home, other: fits(far, home), tune: join(rest(16), sung(theme).skip(16)), beat: k.beat(1, theme, rand), gap: 1 }),
      home: () => { const both = stack(sung(theme), theme.octave(apart).loud(0.55)), n = lines(0, theme, home, [...arrive.flat()]); return { name: "home, and what it became", bars: stay, heat: 1, ...n, tune: stay > 8 ? join(sung(theme), both) : both, other: join(fits(far, home), fits(grown[Math.ceil(times / 2)].tune, home)), bed: home, second: stay > 8 ? join(rest(32), counter(theme, home)) : counter(theme, home), air: hits({ boom: "x", fall: "x" }, 32) }; },
      // It is the seed again; but one bar of it has been somewhere.
      after: () => { const t = join(theme.take(8), fits(far, home).slice(8, 12), theme.skip(28)); return { name: "a seed that has been somewhere", bars: 4, heat: 0.36, over: join(home.take(12), chords`i`), [rand.pick("tune", "other")]: sung(t), bed: join(home.take(12), chords`i`), pace: [0.96, 0.6] }; },
    };
    for (const step of steps) yield Object.fromEntries(Object.entries(scenes[step]()).filter(([, x]) => x !== null && x !== undefined));
  });
}
/** A thought's name in a question. */
const plainly = (name) => name.replace(/^its bars trade places$/, "in another order").replace(/^each time/, "said each time").replace(/^down/, "worn down");
/** A slow line that goes the other way: of each chord the note nearest to the last, and not the tune's. */
function counter(t, way) {
  let last = 5;
  return way.loop(t.len).map(({ chord, ...e }) => {
    const sung = t.events.find((x) => x.at <= e.at && e.at < x.at.plus(x.dur))?.degree;
    const all = chord.slice(0, 4).flatMap((d) => [d - 7, d, d + 7]).filter((d) => sung === undefined || (d - sung) % 7 !== 0);
    last = all.reduce((a, d) => (Math.abs(d - last) + (d === last ? 1.5 : 0) < Math.abs(a - last) + (a === last ? 1.5 : 0) ? d : a));
    return { ...e, degree: last, vel: 0.65 };
  });
}
