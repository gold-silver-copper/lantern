// Living. A song here is a few seeds and what becomes of them: a tune, a beat,
// a low line. Each section is the one before with one thing done to it, and
// says what: the change that would make the best next thing is looked for among
// many. It goes as far from home as it dares, and comes back, while somebody
// else still plays what it had become.
import { song, chords, hits, tape, join, stack, tune, best, under, answers, riffs, stomped, kicked, low808, hats, RHYTHMS } from "../music/index.js";
import { bass, bell, cello, choir, clean, clarinet, drums, epiano, flute, guitar, harp, haze, marimba, piano, pluck, reese, strings, sub808, sweeps, vibraphone, viola, violin } from "../players/index.js";

/** What can be done to a tune, by what one would call it. */
const EDITS = {
  "turned over": (t) => t.mirror(5), "a step higher": (t) => t.up(1), "a third lower": (t) => t.up(-2), "said backwards": (t) => join(t.bars().map((b) => b.reverse())),
  "its bars trade places": (t) => { const b = t.bars(); return join(b.map((_, i) => b[i ^ 1] ?? b[i])); },
  "ornamented": (t) => join(t.map((e) => (e.dur >= 1 && Number(e.at) % 2 === 0 ? { ...e, dur: e.dur.over(2) } : e)).and(t.events.filter((e) => e.dur >= 1 && Number(e.at) % 2 === 0).map((e) => ({ ...e, at: e.at.plus(e.dur.over(2)), dur: e.dur.over(2), degree: e.degree + 1 })))),
  "down to its bones": (t) => join(t.bars().map((b) => { const l = b.events.reduce((a, e) => (a && a.dur >= e.dur ? a : e), null); return b.map((e) => (e === l || (l && e.at.is(l.at)) ? { ...e, dur: b.len.minus(e.at) } : null)); })),
  "stammering": (t) => join(t.bars().map((b, i) => (i % 2 ? join(b.take(1), b.take(1), b.skip(2)) : b))),
  "an echo of itself": (t) => join(t.bars().map((b, i, all) => (i % 4 === 3 ? all[i - 1].up(-1) : b))),
  "twice as quick": (t) => join(t.fast(2), t.fast(2)), "half as quick": (t) => t.fast(1 / 2).take(t.len),
  "higher where it was low": (t) => t.map((e) => ({ ...e, degree: e.degree < 4 ? e.degree + 7 : e.degree })),
};
/** How far one tune is from another: where they agree on a note at a beat, it is near. */
const near = (a, b) => { let same = 0, all = 0; for (let t = 0; t < 32; t++) { const [x, y] = [a, b].map((l) => l.events.find((e) => e.at <= t && t < e.at.plus(e.dur))); if (!x && !y) continue; all++; if (x && y && (x.degree - y.degree) % 7 === 0) same++; } return all ? same / all : 1; };
/** How well a tune sits: within a hand, moving, not all in one place. */
const sits = (t) => { const d = t.events.map((e) => e.degree); if (d.length < 5) return -5; const span = Math.max(...d) - Math.min(...d); return -Math.max(0, span - 11) - 2 * Math.max(0, 4 - span) - (Math.max(...d) > 14 || Math.min(...d) < -4 ? 6 : 0) - (d.length > 70 ? 4 : 0); };

/** So many versions of a tune, each made from the last by one edit, further and further from home; and what was done. */
function lives(rand, theme, times) {
  const out = [{ name: "as it was", tune: theme }];
  const done = new Set();
  for (let i = 1; i <= times; i++) {
    const last = out.at(-1).tune, want = 0.75 - (0.6 * i) / times;
    const names = Object.keys(EDITS).filter((n) => !done.has(n));
    const name = best(names.length, (k) => names[k], (n) => { const t = EDITS[n](last); return sits(t) - 4 * Math.abs(near(t, theme) - want) - (near(t, last) > 0.95 ? 6 : 0) + rand() * 1.4; });
    done.add(name);
    out.push({ name, tune: EDITS[name](last) });
  }
  return out;
}

const pickOne = (rand, ...makers) => rand.pick(makers)();
const KINDS = {
  // A break cut by hand under it.
  razor: (rand) => {
    const loop = tape(rand.pick(hits({ kick: "X-x-------xx----", snare: "----X--o-o--X--o", ride: "x-x-x-x-x-x-x-x-" }), hits({ kick: "X--x--x---x-----", snare: "----X--o----X--o", hat: "x-xxx-x-x-xxx-x-" })), "break", { bpm: 142, worn: 0.5 });
    const cut = (wild) => join(Array.from({ length: 8 }, (_, b) => join(loop.slices(8).map((c, i) => (i % 4 === 0 || !rand.chance(wild) ? c : rand.pick(c.reverse(), c.again(2), c.again(3), c.pitch(5), c.slow(2), c.crush(10)))))));
    return { bpm: [164, 178], players: { beat: drums("break", { level: -3 }), low: reese({ level: -8 }) }, beat: (i, n) => cut((0.7 * i) / n), low: (way) => way.roots() };
  },
  // Guitars wherever its kick is.
  iron: (rand) => {
    const line = riffs(rand, { long: rand.pick(6, 7, 10), air: 0.3 }), other = riffs(rand.fork("b"), { long: rand.pick(5, 9, 11), air: 0.36 });
    const hands = hits({ snare: "--------X-------", ride: "x---x---x---x---" });
    return { bpm: [104, 124], mode: "phrygian", players: { beat: drums("metal", { level: -4 }), low: bass({ level: -6 }), iron: guitar("thall", { level: -6 }), wall: guitar("wall", { level: -8 }) }, beat: (i) => stack(stomped(i % 2 ? other : line), hands.loop(16)), low: (way, i) => (i % 2 ? other : line), iron: (way, i) => (i % 2 ? other : line), wall: (way, i) => (i > 1 ? (i % 2 ? other : line) : null) };
  },
  // An 808 that thickens under it.
  night: (rand) => {
    const low = low808(rand, { busy: 0.3, slide: 0.6 }), deeper = low808(rand.fork("b"), { busy: 0.6, slide: 0.8 });
    return { bpm: [124, 142], players: { beat: drums("machine", { level: -4 }), low: sub808({ level: -5, drive: 2.6 }) }, beat: (i) => stack(kicked(i % 2 ? deeper : low), hits({ clap: "--------X-------" }).loop(16), hats(rand.fork(`h${i}`), { busy: 0.2 + 0.12 * i }).loop(16)), low: (way, i) => (i % 2 ? deeper : low) };
  },
  // Wood and strings, and a hand on a skin.
  tide: (rand) => {
    const palms = [hits({ frame: "X-----x-X---x---" }), hits({ frame: "X--x--x-X--x-x--", shaker: "x-o-x-o-x-o-x-o-" }), hits({ frame: "X-xx--x-X-xx-xx-", shaker: "xoxoxoxoxoxoxoxo", davul: "X-------X-------" })];
    return { bpm: [84, 108], players: { beat: drums("hand", { level: -7, room: -14 }), low: cello({ level: -6, octave: 2 }) }, beat: (i) => palms[Math.min(2, i >> 1)], low: (way) => way.roots() };
  },
};
const LEADS = {
  razor: (r) => pickOne(r, () => epiano({ level: -3 }), () => violin({ level: -3 }), () => pluck({ level: -4, octave: 4 })), iron: (r) => pickOne(r, () => guitar("lead", { level: -4 }), () => violin({ level: -3 }), () => clean({ level: -4 })),
  night: (r) => pickOne(r, () => piano({ level: -3 }), () => vibraphone({ level: -3 }), () => flute({ level: -3 })), tide: (r) => pickOne(r, () => clarinet({ level: -3 }), () => viola({ level: -2 }), () => flute({ level: -3 })),
};
const OTHERS = (r) => pickOne(r, () => marimba({ level: -7, octave: 3 }), () => harp({ level: -6, octave: 3 }), () => bell("glass", { level: -8 }), () => clean({ level: -7, octave: 3 }));

export default function living(rand) {
  const kind = rand.pick(Object.keys(KINDS));
  const k = KINDS[kind](rand);
  const home = rand.pick(chords`i | VI | III | VII`, chords`i7 | iv7 | VI7 | v7`, chords`VI | VII | i | i`, chords`i | v | VI | iv`);
  const theme = tune(rand, home, { rhythms: rand.pick(RHYTHMS.sung, RHYTHMS.broad, RHYTHMS.sparse), leap: 0.3 });
  const grown = lives(rand, theme, 5);
  const ground = (t) => under(t, { each: 4, taste: { 6: rand.between(-0.4, 0.4), 4: rand.between(-0.4, 0.4) } });
  const ways = grown.map(({ tune: t }) => ground(t));
  const first = ways[0], far = grown.at(-1).tune;
  const parts = (way, i) => Object.fromEntries(Object.entries(k).filter(([w, f]) => typeof f === "function" && w !== "players").map(([w, f]) => [w, w === "beat" ? f(i, 5) : f(way, i)]).filter(([, l]) => l));

  return song({
    title: `${rand.pick("a", "the", "one", "every")} ${rand.pick("slow", "small", "second", "patient", "salt", "green", "moving", "borrowed", "restless", "seventh", "quiet", "glad", "unfinished")} ${rand.pick("animal", "river", "garden", "engine", "weather", "letter", "tooth", "tide", "window", "machine", "orchard", "mirror", "ladder", "season", "stranger", "question")}`,
    kind, bpm: rand.int(...k.bpm), key: `${rand.pick("c", "d", "e", "f", "g", "a")} ${k.mode ?? rand.pick("minor", "dorian", "minor", "mixolydian")}`,
    players: { ...k.players, tune: LEADS[kind](rand), other: OTHERS(rand), bed: rand.pick(() => haze(rand.pick("warm", "strings", "glass"), { level: -11 }), () => choir({ level: -12 }), () => strings("viola", { level: -11, octave: 3 }))(), air: sweeps({ level: -8 }) },
    master: { loud: 0, room: 2.8, dark: 0.38, echo: 0.75, top: -2 },
  }, function* () {
    yield { name: "a seed", bars: 8, heat: 0.4, over: first, tune: theme, bed: first };
    for (const [i, { name, tune: t }] of grown.entries()) {
      if (!i) continue;
      const way = ways[i];
      yield { name, bars: 8, heat: [0, 0.6, 0.74, 0.86, 0.94, 1][i], over: way, tune: t, ...parts(way, i - 1), bed: i % 2 ? way : null, other: i > 1 ? answers(rand.fork(`a${i}`), t, way, { step: 1 / 2, up: i % 2 ? 0 : 7 }) : null, air: i === 3 ? hits({ boom: "x" }, 32) : null };
      if (i === 3) yield { name: "alone with it", bars: 4, heat: 0.38, over: way, other: way.arp(1 / 2, [0, 2, 1, 3]), bed: way, air: hits({ rise: "x" }, 16), gap: 1 };
    }
    yield { name: "home, and what it became", bars: 16, heat: 1, over: first, tune: stack(theme, theme.octave(1).loud(0.5)), other: far, ...parts(first, 4), bed: first, air: hits({ boom: "x", fall: "x" }, 32) };
    yield { name: "a seed", bars: 4, heat: 0.36, over: first, tune: theme.take(16), bed: first, pace: [0.96, 0.7] };
  });
}
