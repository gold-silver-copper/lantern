// Living. A tune, and somebody thinking about it. It is sung once, and from the ninth bar on
// all of them play. Every eight bars it is something else, and the beat learns from it what it
// did. Once he asks: the bars as they were, the bars as they might be; and those who have to
// play it answer one by one, with the new one who is for it, with the old one who is not.
// The rules by which it goes are turned round, and what was added goes. The tune becomes two,
// and they fit. Then it comes home as it was, and what became of it is sung over it.
import { answers, chords, hats, hits, join, kicked, low808, notes, readKey, rest, riffs, song, soundsAt, stack, stomped, tape } from "../music/index.js";
import { BREAKS, SAYS, cut, fits, heard, hook, keyUp } from "../music/cut.js";
import { JUDGES, MOVES, STROKES, beside, differ, mind, seated, spoken } from "../music/living.js";
import { visitor } from "../music/invented.js";
import { best } from "../music/compose.js";
import { chordAt } from "../music/phrase.js";
import { bass, bell, cello, choir, clarinet, clean, drums, epiano, erhu, flute, guitar, harp, haze, marimba, nylon, oboe, piano, pluck, reese, strings, sub808, sweeps, vibraphone, viola, violin } from "../players/index.js";

// ---- How it may go ----
const STORY = {
  song: ["opens kept gains two turns home seed", "opens kept two gains turns home seed", "opens kept gains turns two home seed", "opens kept two turns gains home seed"],
  opens: ["seed", "hums"],
  gains: ["ask kept", "kept ask kept", "ask kept kept", "kept ask kept kept"],
  two: ["parted met"],
  turns: ["turned", "turned born", "turned kept born", "turned born kept kept"],
};

// ---- What is under it ----
/** Two beats at the end of a line, by who plays them. */
const FILLS = {
  metal: [hits({ snare: "x-xx----", tom: "----xx--", floor: "------Xx" }), hits({ kick: "x-xxx-xx", snare: "-X---X--" }), hits({ snare: "xxxxX---", china: "----X---" })],
  machine: [hits({ snare: "----3-4-", clap: "x-------" }), hits({ kick: "x-xx----", hat: "x-x-3-6-" }), hits({ snare: "x--x--x2", hat: "x-x-x-x-" })],
  hand: [hits({ frame: "x-xxx-X-" }), hits({ darbuka: "x-3-X-xx", frame: "X-------" }), hits({ conga: "x-xx-xX-" })],
  studio: [hits({ rim: "x--x-xx-" }), hits({ snare: "o-oox-x-", kick: "x-----x-" }), hits({ tom: "--x-x---", floor: "------x-", hat: "x-x-x-x-" })],
};
/** Four bars of a low end that stays with its chords, `a b a c`: it is cut up later. */
const floor = (rand) => { const [a, b, c] = rand.shuffle(["^1:4", "^1:3 ^5:1", "^1:3/2 ^1:5/2", "^1:2 ^3:1 ^5:1", "^1:5/2 ^5:1/2 ^1':1"]); return notes(`${a} | ${b} | ${a} | ${c}`); };
/** That on the chords there are, for who cannot go under his lowest string. */
const grounded = (low, way) => low.loop(32).map(({ over, ...e }) => ({ ...e, degree: chordAt(way, e.at)[0] + e.degree - 1 }));
const also = (name, ...to) => ({ name, from: "?x", to });

/**
 * Each has its `players`, the `seeds` of what they play, `strokes` that only it knows, and what
 * they `plays` of a generation: `v` are its lines, `way` its chords, `t` the tune, `n` how many
 * thoughts it is from home; `r` is chance.
 */
const KINDS = {
  // A break, and a knife that never cuts it twice the same.
  razor: (rand) => {
    const loop = tape(BREAKS[rand.pick("brother", "steamer", "thinker")].beat.without("crash", "open", "bell"), "break", { bpm: rand.int(124, 146), worn: 0.5 });
    return {
      bpm: [162, 178], players: { beat: drums("break", { level: -3 }), low: reese({ level: -8 }) }, seeds: { beat: cut(loop, "ab cd ef gh ij kl mn op").loop(16), low: floor(rand) },
      strokes: [also("turns a beat round", "other", "?x", "flips", ["one of", 1, 2, 3]), also("falls an octave", "other", "?x", "sinks", ["one of", 1, 3], ["one of", -12, -5, 5]), also("tears the last beat", "sticks", "?x", ["one of", 1 / 2, 1]), also("tears every bar", "each", "?x", "stutters", 3, ["one of", 2, 4])],
      plays: ({ v }) => ({ beat: join(v.beat.loop(28), MOVES.stutters.make(null, v.beat.skip(12), 3, 4)), low: v.low.means("storms") }),
    };
  },
  // Guitars, and the feet wherever they are: a hole opens in the riff, or it begins elsewhere.
  iron: (rand) => ({
    bpm: [104, 126], mode: ["phrygian", "minor"], players: { beat: drums("metal", { level: -4 }), low: bass({ level: -6 }), iron: guitar("thall", { level: 2 }), wall: guitar("wall", { level: 0 }) },
    seeds: { beat: hits({ snare: "--------X-------", [rand.pick("ride", "china", "hat")]: rand.pick("x---x---x---x---", "x-x-x-x-x-x-x-x-", "x-------x-------") }).loop(16), low: riffs(rand, { long: rand.pick(6, 7, 10), air: 0.3 }) },
    strokes: [also("opens a hole", "each", "?x", "shuts", ["one of", 1, 2, 3]), also("falls to half its pace", "half", "?x"), also("begins elsewhere", "late", "?x", ["one of", 3 / 4, 5 / 4, 7 / 4])],
    plays: ({ v, t, n, r }) => { const riff = v.low.means("storms"); return { beat: stack(stomped(riff).loop(32), heard(r, v.beat, t, FILLS.metal)).means("locks"), low: riff, iron: riff, wall: n % 2 ? null : riff }; },
  }),
  // An 808, and hats that stumble over it.
  night: (rand) => ({
    bpm: [124, 146], players: { beat: drums("machine", { level: -4 }), low: sub808({ level: -5, drive: 2.6 }) },
    seeds: { beat: stack(hits({ clap: "--------X-------", ...(rand.chance(0.5) && { rim: "---x------x--x--" }) }).loop(16), hats(rand.fork("hats"), { busy: 0.2 })), low: low808(rand.fork("low"), { busy: 0.3, slide: 0.5 }) },
    strokes: [also("rolls in threes", "other", "?x", "stutters", ["one of", 1, 3], ["one of", 3, 6]), also("falls to half its pace", "half", "?x")],
    plays: ({ v, t, r }) => ({ beat: stack(kicked(v.low).loop(32), heard(r, v.beat, t, FILLS.machine)), low: v.low.means("storms") }),
  }),
  // Wood and strings, and hands on skins that never say a bar the same way for long.
  tide: (rand) => ({
    bpm: [84, 110], players: { beat: drums("hand", { level: -7, room: -14 }), low: cello({ level: -6, octave: 2 }) },
    seeds: { beat: hits({ frame: `${rand.pick("X-----x-X---x---", "X--x--x-X--x-x--", "X--x--X---x-X---")} ${rand.pick("X-xx--x-X-xx-xx-", "x-x-xxx-X-3-X---")}`, shaker: rand.pick("x-o-x-o-x-o-x-o-", "xoxoxoxoxoxoxoxo", "x--x--x-x--x--x-"), darbuka: "--x---x---x-x-x-", davul: "X-------X-------" }).loop(16), low: floor(rand) },
    strokes: [also("leans over the bar", "late", "?x", ["one of", 1 / 2, 3 / 2]), also("claps for two", "other", "?x", "stutters", 2, 3)],
    plays: ({ v, way, t, r }) => ({ beat: heard(r, v.beat, t, FILLS.hand), low: grounded(v.low, way).means("speaks") }),
  }),
  // Two mallets on one figure. With each thought the second is a stroke later; at home they are one again.
  clock: (rand) => {
    const order = rand.pick([0, 2, 4, 1, 3, 2], [0, 1, 3, 2, 4, 1], [0, 3, 1, 4, 2]), figure = (way, ahead = 0) => way.arp(1 / 4, order.map((_, i) => order[(i + ahead) % order.length])).loop(32).means("speaks");
    return {
      bpm: [112, 134], players: { beat: drums("studio", { level: -9 }), low: bass({ level: -6, grit: 0 }), mallets: marimba({ level: -5, octave: 3, pan: -0.35 }), twin: vibraphone({ level: -8, octave: 3, motor: 0, pan: 0.35 }) },
      seeds: { beat: hits({ kick: "x-------x-------", rim: rand.pick("x-----x---x-----", "----x-------x--o", "---x--x----x--x-"), hat: "--x---x---x---x-" }).loop(16), low: floor(rand) },
      strokes: [also("is a stroke later", "late", "?x", ["one of", 1 / 4, 1 / 2]), also("drops a stroke", "each", "?x", "shuts", ["one of", 1, 3])],
      plays: ({ v, way, t, n, r }) => ({ beat: heard(r, v.beat, t, FILLS.studio), low: grounded(v.low, way).means("speaks"), mallets: figure(way), twin: figure(way, n) }),
    };
  },
};
/** Who has the tune: a player, and his lowest and highest note. */
const LEADS = {
  razor: [[epiano({ level: -3 }), 40, 96], [violin({ level: -3 }), 55, 98], [pluck({ level: -4, octave: 4 }), 40, 96], [oboe({ level: -4 }), 58, 91]],
  iron: [[guitar("lead", { level: -4 }), 40, 86], [violin({ level: -3 }), 55, 98], [clean({ level: -4 }), 40, 86], [erhu({ level: -4, octave: 4 }), 62, 93]],
  night: [[piano({ level: -3 }), 36, 100], [vibraphone({ level: -3 }), 53, 89], [flute({ level: -3 }), 60, 96], [nylon({ level: -2 }), 40, 83]],
  tide: [[clarinet({ level: -3 }), 50, 91], [viola({ level: -2 }), 48, 88], [flute({ level: -3 }), 60, 96], [nylon({ level: -2 }), 40, 83]],
  clock: [[piano({ level: -2 }), 36, 100], [clarinet({ level: -3 }), 50, 91], [violin({ level: -3 }), 55, 98], [oboe({ level: -4 }), 58, 91]],
};
const OTHERS = [[marimba({ level: -6, octave: 4 }), 45, 96], [harp({ level: -5, octave: 4 }), 36, 100], [bell("glass", { level: -7 }), 48, 100], [clean({ level: -6, octave: 4 }), 40, 88], [cello({ level: -5, octave: 3 }), 36, 81], [piano({ level: -6 }), 36, 100]];
const BEDS = [haze("warm", { level: -11 }), haze("strings", { level: -11 }), haze("glass", { level: -11 }), choir({ level: -10.5, singers: 2 }), strings("viola", { level: -11, octave: 3 })];

/** A slow line that goes the other way: of each chord the note nearest to the last, and not the tune's. */
const counter = (way, t) => {
  let last = 5;
  return way.loop(t.len).map(({ chord, ...e }) => {
    const sung = soundsAt(t, e.at)?.degree, far = (d) => Math.abs(d - last) + (d === last ? 1.5 : 0);
    last = chord.flatMap((d) => [d - 7, d, d + 7]).filter((d) => sung === undefined || (d - sung) % 7 !== 0).reduce((a, d) => (far(d) < far(a) ? d : a));
    return { ...e, degree: last, vel: 0.65, means: "sings" };
  });
};
/** What is quick is for the fingers, and what is not for the breath. */
const played = (t) => t.means(t.events.length > 1.4 * t.len ? "shines" : "sings");
/** Three hum over the chords while they are asked, their mouths a little wider for each who is for it; at the end they open them, and maybe say so `aloud`. If they are not of one mind they drift apart till then. */
const hummed = (way, votes, aloud) => {
  const all = Object.values(votes), mouth = all.map((_, i) => 0.35 * all.slice(0, i + 1).filter(Boolean).length - 1);
  return way.map((e) => (aloud && e.at >= 12 ? { ...e, tone: "yes" } : e)).how({ open: [-1, ...mouth, 1], force: [-0.6, -0.4, 0, 1, 0.6], ...(all.includes(false) && { apart: [0, 0.7, 1, -0.5, -0.5] }) });
};

/** All that is drawn for a song, and `think`, which is what then happens in it. */
export function begun(rand) {
  const name = rand.pick(Object.keys(KINDS)), kind = KINDS[name](rand.fork("under")), bpm = rand.int(...kind.bpm), quick = bpm >= 136;
  const thing = rand.pick("animal", "river", "garden", "engine", "weather", "letter", "tooth", "tide", "window", "machine", "orchard", "mirror", "ladder", "season", "stranger", "question");
  const title = `${rand.pick("a", "the", "one", "every")} ${rand.pick("slow", "small", "second", "patient", "salt", "green", "moving", "borrowed", "restless", "seventh", "quiet", "glad", "unfinished")} ${thing}`;
  const key = `${rand.pick("c", "d", "e", "f", "g", "a")} ${rand.pick(kind.mode ?? ["minor", "dorian", "minor", "mixolydian"])}`, { tonic } = readKey(key);
  const home = rand.pick(chords`i | VI | III | VII`, chords`i7 | iv7 | VI7 | v7`, chords`VI | VII | i | i`, chords`i | v | VI | iv`, chords`i | VII | iv7 | VI`, chords`VI7 | III | iv7 | i`);
  const theme = hook(rand.fork("tune"), home, { says: SAYS[rand.pick("sung", "sung", "broad", "holes")], middle: tonic > 5 ? 3 : 4, high: tonic > 5 ? 9 : 10 });
  // A story as long as it is to be. (All scenes have eight bars; the last has four, and home twice as many where they are short.)
  const tale = rand.fork("story"), bars = (tale.between(125, 205) * bpm) / 240, words = best(40, () => spoken(tale, STORY), (all) => -Math.abs(8 * all.length + (quick ? 4 : -4) - bars));
  const think = () => mind(rand.fork("mind"), words, { theme, home, seeds: kind.seeds, strokes: [...STROKES, ...kind.strokes, ...kind.strokes], does: `does as the ${thing} does` });
  return { name, kind, bpm, quick, title, key, home, theme, words, think };
}

export default function living(rand) {
  const { name, kind, bpm, quick, title, key: begins, home, theme, think } = begun(rand), { tonic } = readKey(begins);
  const [lead, other, bed] = [rand.pick(LEADS[name]), rand.pick(OTHERS), rand.pick(BEDS)], guest = visitor(rand), seats = { tune: lead, other, ...guest.seats };

  /** A section in its key, `up` from home, with everybody where he can play it. (A key counted past the top begins again below: who sings goes up for it.) */
  const placed = ({ up = 0, ...section }) => {
    const key = keyUp(begins, up);
    return { ...section, key, ...Object.fromEntries(Object.entries(seats).filter(([who]) => section[who]).map(([who, [player, ...reach]]) => [who, seated(section[who].octave(tonic + up > 11 ? 1 : 0), key, player, reach)])) };
  };
  /** A generation as all of them play it. From the second on somebody answers the tune. */
  const together = (g, { way = g.way, tune = g.line, n = g.n } = {}) => ({
    over: way, bed: way, up: g.up, tune: played(tune), ...kind.plays({ v: Object.fromEntries(Object.entries(g.voices).map(([who, { line }]) => [who, line])), way, t: tune, n, r: rand.fork(`hands${g.n}`) }),
    ...(g.n > 1 && { other: answers(rand.fork(`a${g.n}`), tune, way, { step: g.n % 2 ? 1 / 2 : 1 / 4, up: g.n % 3 ? 7 : 0 }).means("speaks") }),
  });

  const players = { ...kind.players, tune: lead[0], other: other[0], bed, second: strings("violin", { level: -9, players: 3 }), jury: choir({ level: -8, singers: 1 }), air: sweeps({ level: -8 }), ...guest.players };
  return song({ title, kind: name, bpm, key: begins, master: { loud: 0, room: 2.8, dark: 0.38, echo: 0.75, top: -2 }, players }, function* () {
    const told = think(), last = told.at(-1).now, boom = hits({ boom: "x" }, 32), rise = join(rest(24), hits({ rise: "x" }, 8));
    const heat = (g) => 0.62 + (0.2 * g.n) / last.n, goesOn = ({ now }) => ({ name: now.name, bars: 8, heat: heat(now), ...together(now) });
    const scenes = {
      seed: (_, i) => (i ? { name: "a seed", bars: 4, heat: 0.36, over: home, bed: home, tune: join(theme.take(8), theme.skip(24)), pace: [0.96, 0.6] } : { name: "a seed", bars: 8, heat: 0.38, over: home, bed: home, tune: theme }),
      hums: () => ({ name: "somebody hums", bars: 8, heat: 0.36, over: home, bed: home, other: theme }),
      kept: goesOn, born: goesOn,
      // The one quiet place. Tried aloud by one alone: two bars as they were, the same as they might be. Then three are asked: each has one of them, as he would have it; and they say it together.
      ask: ({ now, may }) => {
        const at = differ(now.line, may.line, 4), from = at - (at % 8), of = (line, from, to) => line.loop(32).slice(from, to), votes = Object.entries(may.votes), says = (yes) => (yes ? may : now), [against] = votes.find(([, yes]) => !yes) ?? [];
        const way = join(votes.map(([, yes]) => of(says(yes).way, at, at + 4)), of(may.way, at, at + 4)), tried = (what) => join([now, may].map((x) => of(what(x), from, from + 8)));
        const said = (who) => { const k = votes.findIndex(([name]) => name === who); return join(rest(16 + 4 * k), of(says(may.votes[who]).line, at, at + 4), rest(4 * (2 - k)), of(may.line, at, at + 4).loud(1.3)).means("speaks"); };
        return {
          name: `what if it ${may.by.name}? ${against ? `two for it, though ${JUDGES[against].no}` : "all three would have it"}`, bars: 8, heat: 0.42, over: join(tried((x) => x.way), way), up: now.up,
          other: tried((x) => x.line).means("speaks").lasting(32), bed: tried((x) => x.way).lasting(32), tune: said("tune"), second: said("second"), low: said("low").octave(1), jury: join(rest(16), hummed(way, may.votes, rand.fork("word").chance(1 / 3))),
          beat: join(rest(28), now.voices.beat.line.slice(12, 16)), air: rise,
        };
      },
      turned: (step) => ({ ...goesOn(step), name: `the other way round: ${step.now.name}`, air: boom }),
      // The one, the other, in turns, and in shorter and shorter ones, until they speak at once.
      parted: ({ was, two: [a, b] }) => {
        const turns = [[0, 8], [8, 12], [12, 14]], still = (line, from, to) => rest(to - from), of = (line, from, to) => line.slice(from, to), way = join(turns.map(([from, to]) => [a.way.slice(from, to), a.way.slice(from, to)]), a.way.skip(28));
        const trade = (one, other) => join(turns.map(([from, to]) => [one(a.line, from, to), other(b.line, from, to)]), (one === of ? a : b).line.skip(28));
        return { ...together(was, { way, tune: trade(of, still) }), name: `it ${a.by.name}; it ${b.by.name}`, bars: 8, heat: 0.7, other: trade(still, of).means("sings"), air: rise };
      },
      met: ({ now, two: [a, b] }) => ({ ...together(now, { tune: a.line }), name: "and they fit", bars: 8, heat: 0.88, other: played(b.line), air: boom }),
      // As it was, in the world it has made; and what it became over it, and the violins.
      home: () => {
        const all = together(last, { way: home, tune: theme, n: 0 }), then = (one, both) => (quick ? join(one, both) : both);
        return { ...all, up: 0, name: "home, and what it became", bars: quick ? 16 : 8, heat: 1, tune: then(theme, stack(theme, theme.octave(lead[0].octave > 4 ? -1 : 1).loud(0.55))), other: then(all.other, beside(fits(last.line, home), theme, home).means("sings")), second: then(rest(32), counter(home, theme)), air: hits({ boom: "x", fall: "x" }, 32) };
      },
    };
    // (Who comes by comes while the tune goes on, but not before they have all been heard.)
    const all = told.map((step, i) => ({ ...scenes[step.word](step, i), ...(["kept", "born"].includes(step.word) && step.now.n > 1 && { sings: "tune" }) }));
    for (const { sings, ...section } of guest.comes(all)) yield placed(section);
  });
}
