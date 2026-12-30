// Living. A tune, and somebody thinking about it. He has an idea and says it aloud: the
// bar as it was, the bar as it might be. Those who would have to play it answer one by
// one, with the new bar who is for it, with the old one who is not; and what two of three
// are for is what the tune is from then on. The beat learns from the tune what it did, a
// scene later. Then something breaks, and the rules by which it all went are turned round.
// The tune becomes two, and they fit. At the end it comes home as it was, with what became
// of it over it, and all it ever was goes by once more, a bar each, from both ends at once.
import { answers, chords, hats, hits, join, kicked, low808, notes, readKey, rest, riffs, song, soundsAt, stack, stomped, tape } from "../music/index.js";
import { BREAKS, SAYS, cut, fits, heard, hook, hush, keyUp, lines } from "../music/cut.js";
import { JUDGES, MOVES, STROKES, beside, differ, mind, seated, spoken } from "../music/living.js";
import { visitor } from "../music/invented.js";
import { best } from "../music/compose.js";
import { Phrase, chordAt } from "../music/phrase.js";
import { q } from "../music/time.js";
import { bass, bell, cello, choir, clarinet, clean, drums, epiano, erhu, flute, guitar, harp, haze, marimba, nylon, oboe, piano, pluck, reese, strings, sub808, sweeps, vibraphone, viola, violin } from "../players/index.js";

// ---- How it may go ----
const STORY = {
  song: ["opens gains breaks news parts ends", "opens gains parts breaks news ends", "opens gains breaks parts news ends", "opens parts gains breaks news ends"],
  opens: ["seed", "hums"],
  gains: ["asked", "kept asked", "asked kept", "refused kept", "regret kept", "kept regret asked", "asked refused kept", "kept kept"],
  news: ["born rush kept", "born asked rush", "rush born asked", "refused born rush", "born regret rush kept", "rush born"],
  rush: ["quick quick quick", "quick quick quick quick"],
  asked: ["ask yes kept"], refused: ["ask no"],
  breaks: ["stuck turned", "forgets turned", "undoes turned", "doubts turned", "stuck forgets turned"],
  parts: ["parted met"],
  ends: ["home all after", "all home after", "home all seed", "alone home all after"],
};
/** Bars of each word, where a bar is long and where it is short. */
const BARS = { seed: [8, 8], hums: [8, 8], ask: [2, 4], yes: [4, 4], no: [4, 4], kept: [4, 8], born: [4, 8], quick: [2, 2], regret: [4, 4], stuck: [4, 4], forgets: [6, 6], undoes: [5, 6], doubts: [4, 4], turned: [4, 8], parted: [4, 8], met: [8, 8], alone: [4, 4], home: [8, 16], all: [8, 8], after: [4, 4] };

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
 * thoughts it is from home, `crowd` how many are there; `r` is chance.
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
    // Where others sing, the riff has the tune's notes in it.
    sings: (t, { low }) => low.loop(32).map(({ bend, tone, semis, ...e }) => { const sung = soundsAt(t, e.at); return sung ? { ...e, degree: sung.degree, oct: 1, mute: false } : e; }),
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
    // (They come one by one.)
    plays: ({ v, way, t, crowd, r }) => ({ beat: heard(r, v.beat.without(...["davul", "shaker", "darbuka"].slice(Math.max(0, crowd - 1))), t, FILLS.hand), low: grounded(v.low, way).means("speaks") }),
  }),
  // Two mallets on one figure. With each thought the second is a stroke later; at home they are one again.
  clock: (rand) => {
    const order = rand.pick([0, 2, 4, 1, 3, 2], [0, 1, 3, 2, 4, 1], [0, 3, 1, 4, 2]), figure = (way) => way.arp(1 / 4, order).loop(32).means("speaks");
    return {
      bpm: [112, 134], players: { beat: drums("studio", { level: -9 }), low: bass({ level: -6, grit: 0 }), mallets: marimba({ level: -5, octave: 3, pan: -0.35 }), twin: vibraphone({ level: -8, octave: 3, motor: 0, pan: 0.35 }) },
      seeds: { beat: hits({ kick: "x-------x-------", rim: rand.pick("x-----x---x-----", "----x-------x--o", "---x--x----x--x-"), hat: "--x---x---x---x-" }).loop(16), low: floor(rand) },
      strokes: [also("is a stroke later", "late", "?x", ["one of", 1 / 4, 1 / 2]), also("drops a stroke", "each", "?x", "shuts", ["one of", 1, 3])],
      plays: ({ v, way, t, n, r }) => { const one = figure(way); return { beat: heard(r, v.beat, t, FILLS.studio), low: grounded(v.low, way).means("speaks"), mallets: one, twin: MOVES.late.make(null, one, n / 4) }; },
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
/** Three hum while they are asked, their mouths a little wider for each who is for it: at the end they say it out loud, or shut them. If they are not of one mind they drift apart till then.
 * `aloud`: what they say is a word: yes, all of them; or no, and it is one alone. */
const hummed = (chord, votes, passes, aloud) => {
  let open = -1;
  const all = Object.values(votes), mouth = all.map((yes) => (open += yes ? 0.35 : 0)), split = new Set(all).size > 1;
  return new Phrase([{ ...chord, at: q(0), dur: q(12) }, { ...chord, ...(aloud && (passes ? { tone: "yes" } : { chord: undefined, degree: chord.chord[0], tone: "no" })), at: q(12), dur: q(4) }], 16).how({ open: passes ? [-1, ...mouth, 1] : [-1, ...mouth.slice(0, 2), ...(aloud ? [0, 0] : [-1, -1])], force: passes ? [-0.6, -0.4, 0, 1, 0.6] : [-0.6, -0.4, -0.3, ...(aloud ? [0.3, 0] : [-0.8, -1])], ...(split && { apart: [0, 0.7, 1, -0.5, -0.5] }) });
};
/** Eight bars, each out of another line. */
const barwise = (line) => join(Array.from({ length: 8 }, (_, i) => line(i).loop(32).slice(4 * i, 4 * i + 4)));

/** All that is drawn for a song, and `think`, which is what then happens in it. */
export function begun(rand) {
  const name = rand.pick(Object.keys(KINDS)), kind = KINDS[name](rand.fork("under")), bpm = rand.int(...kind.bpm), small = bpm < 136 ? 0 : 1;
  const thing = rand.pick("animal", "river", "garden", "engine", "weather", "letter", "tooth", "tide", "window", "machine", "orchard", "mirror", "ladder", "season", "stranger", "question");
  const title = `${rand.pick("a", "the", "one", "every")} ${rand.pick("slow", "small", "second", "patient", "salt", "green", "moving", "borrowed", "restless", "seventh", "quiet", "glad", "unfinished")} ${thing}`;
  const key = `${rand.pick("c", "d", "e", "f", "g", "a")} ${rand.pick(kind.mode ?? ["minor", "dorian", "minor", "mixolydian"])}`, { tonic } = readKey(key);
  const home = rand.pick(chords`i | VI | III | VII`, chords`i7 | iv7 | VI7 | v7`, chords`VI | VII | i | i`, chords`i | v | VI | iv`, chords`i | VII | iv7 | VI`, chords`VI7 | III | iv7 | i`);
  const theme = hook(rand.fork("tune"), home, { says: SAYS[rand.pick("sung", "sung", "broad", "holes")], middle: tonic > 5 ? 3 : 4, high: tonic > 5 ? 9 : 10 });
  // A story as long as it is to be, in which something is asked and something refused.
  const tale = rand.fork("story"), beats = (tale.between(125, 205) * bpm) / 60, long = (words) => words.reduce((n, w) => n + 4 * BARS[w][small], 0);
  const words = best(40, () => spoken(tale, STORY), (all) => -Math.abs(long(all) - beats) - (all.includes("yes") ? 0 : 500) - (all.includes("no") || all.includes("regret") ? 0 : 500));
  const think = () => mind(rand.fork("mind"), words, { theme, home, seeds: kind.seeds, strokes: [...STROKES, ...kind.strokes, ...kind.strokes], does: `does as the ${thing} does` });
  return { name, kind, bpm, small, title, key, home, theme, words, think };
}

export default function living(rand) {
  const { name, kind, bpm, small, title, key: begins, home, theme, think } = begun(rand), { tonic } = readKey(begins);
  const [lead, other, bed] = [rand.pick(LEADS[name]), rand.pick(OTHERS), rand.pick(BEDS)], guest = visitor(rand), seats = { tune: lead, other, ...guest.seats };
  const band = Object.keys(kind.players), low = ["low", ...rand.shuffle(band.filter((w) => w !== "beat" && w !== "low"))];
  // Who comes when: hands and low end first or one by one, then the others.
  const arrive = [...(rand.chance(0.5) ? [low, ["beat"]] : [["beat", ...low]]), ...rand.shuffle(["other", "bed", ...(rand.chance(0.5) ? ["second"] : [])])];

  /** A section in its key, `up` from home, with everybody where he can play it. (A key counted past the top begins again below: who sings goes up for it.) */
  const placed = ({ up = 0, ...section }) => {
    const key = keyUp(begins, up);
    return { ...section, key, ...Object.fromEntries(Object.entries(seats).filter(([who]) => section[who]).map(([who, [player, ...reach]]) => [who, seated(section[who].octave(tonic + up > 11 ? 1 : 0), key, player, reach)])) };
  };
  /** What is under the tune in a generation. */
  const beneath = (g, { way, tune, crowd, n = g.n }) => kind.plays({ v: Object.fromEntries(Object.entries(g.voices).map(([who, { line }]) => [who, line])), way, t: tune, n, crowd, r: rand.fork(`hands${g.n}`) });
  /** Those who are there in a generation, and what they play. */
  const together = (g, { way = g.way, tune = g.line, crowd = g.crowd, n } = {}) => {
    const under = beneath(g, { way, tune, crowd, n });
    const all = { other: () => answers(rand.fork(`a${g.n}`), tune, way, { step: g.n % 2 ? 1 / 2 : 1 / 4, up: g.n % 3 ? 7 : 0 }).means("speaks"), bed: () => way, second: () => counter(way, tune) };
    return { over: way, up: g.up, tune: played(tune), ...Object.fromEntries(arrive.slice(0, Math.max(1, crowd)).flat().map((who) => [who, who in all ? all[who]() : under[who]])) };
  };
  /** Those without whom it moves faster, or two can be told apart. */
  const bare = { bed: null, second: null };
  /** The tune where the bass is. */
  const deep = (t, g) => (kind.sings ? kind.sings(t, { low: g.voices.low.line }) : t.octave(1)).means("speaks");

  const players = { ...kind.players, tune: lead[0], other: other[0], bed, second: strings("violin", { level: -9, players: 3 }), jury: choir({ level: -8, singers: 1 }), air: sweeps({ level: -8 }), ...guest.players };
  return song({ title, kind: name, bpm, key: begins, master: { loud: 0, room: 2.8, dark: 0.38, echo: 0.75, top: -2 }, players }, function* () {
    const told = think(), life = told.map((x) => x.now).filter((g, i, all) => all.findIndex((o) => o.line === g.line) === i), last = told.at(-1).now, many = Math.max(...life.map((g) => g.n));
    const boom = hits({ boom: "x" }, 32), rise = (from) => join(rest(from), hits({ rise: "x" }, from ? 8 : 16));
    const heat = (g) => Math.min(0.97, 0.48 + 0.08 * Math.min(4, g.crowd) + (0.15 * g.n) / many);
    /** Chords, and somebody over them. */
    const quiet = (over, more) => ({ bars: 4, heat: 0.36, over, bed: over, ...more });
    /** Of a scene of eight bars so many, those where what is new is. */
    const newest = (section, bars, was, now) => { const from = bars < 8 ? differ(was.line, now.line, 4 * bars) : 0; return { ...lines(section, (line) => line.loop(32).slice(from, from + 4 * bars)), bars }; };
    /** So many beats of two lines from the same place, one after the other. */
    const compared = (a, b, beats) => { const at = differ(a.line, b.line, beats), both = (what) => join(what(a).loop(32).slice(at, at + beats), what(b).loop(32).slice(at, at + beats)); return { line: both((x) => x.line), way: both((x) => x.way) }; };
    /** Three are asked: each has the bar, as he would have it; and what most want they say together. */
    let word = rand.fork("word").pick("yes", "no", null);
    const vote = ({ now, may }, passes) => {
      const aloud = word === (passes ? "yes" : "no");
      if (aloud) word = null;
      const at = differ(now.line, may.line, 4), [old, new_] = [now, may].map((x) => x.line.slice(at, at + 4)), won = passes ? new_.loud(1.3) : old.take(2).lasting(4);
      const says = (who) => { const k = Object.keys(may.votes).indexOf(who), own = join(rest(4 * k), may.votes[who] ? new_ : old, rest(4 * (2 - k)), won).means("speaks"); return who === "low" ? own.octave(1) : own; };
      const against = Object.keys(may.votes).find((who) => !may.votes[who]), over = [now, may][passes ? 1 : 0].way.loop(32).slice(at, at + 4);
      const no = JUDGES[against]?.no;
      return { name: passes ? (against ? `two for it, though ${no}` : "all three would have it") : `no: ${no ?? "not today"}`, bars: 4, heat: 0.52, over, up: now.up, tune: says("tune"), second: says("second"), low: says("low"), jury: hummed(over.events[0], may.votes, passes, aloud), other: join(rest(12), won.means("speaks")), beat: passes ? join(rest(12), now.voices.beat.line.slice(12, 16)) : null, air: passes ? rise(8) : null, gap: passes ? 0 : 2 };
    };

    const scenes = {
      seed: (_, i) => quiet(home, i ? { name: "a seed", tune: join(theme.take(8), theme.skip(24)), pace: [0.96, 0.6] } : { name: "a seed", bars: 8, heat: 0.38, tune: theme }),
      hums: () => quiet(home, { name: "somebody hums", bars: 8, other: theme }),
      // Tried aloud by one alone: as it was, the same as it might be.
      ask: ({ now, may }) => { const bars = BARS.ask[small], { line, way } = compared(now, may, 2 * bars); return { name: `what if it ${may.by.name}?`, bars, heat: 0.42, over: way, up: now.up, other: line.means("speaks"), bed: way, gap: 1 / 2 }; },
      yes: (step) => vote(step, true), no: (step) => vote(step, false),
      kept: ({ was, now }) => ({ ...newest({ name: now.name, heat: heat(now), ...together(now) }, BARS.kept[small], was, now), air: now.crowd > 3 ? boom : null }),
      born: ({ was, now }) => ({ ...newest({ name: now.name, heat: heat(now), ...together(now) }, BARS.born[small], was, now), air: boom }),
      quick: ({ was, now }) => { const all = together(now); return newest({ name: now.name, heat: heat(now), ...all, ...bare, beat: all.beat?.means("drives") }, BARS.quick[small], was, now); },
      // All of them go along with it for two bars, and stop.
      regret: ({ now, may }) => { const { line, way } = compared(now, may, 8); return hush({ name: `it ${may.by.name}? no`, bars: 4, heat: Math.max(0.5, heat(now)), ...together(now, { tune: line.loop(32), way }) }, 14, 2); },
      // A beat of it again and again, then half of it, then less.
      stuck: ({ was }) => { const { over, bed, ...all } = lines(together(was), (line) => join([4, 2, 2, 1, 1, 1, 1].map((beats) => line.take(beats)), line.take(1 / 2).loop(2), line.take(1 / 4).loop(1), rest(1))), way = was.way.take(4).loop(16); return { ...all, name: "it is stuck", bars: 4, heat: 0.8, over: way, air: rise(0) }; },
      // One note of it, two, and then, quite sure of himself, he has it wrong.
      forgets: ({ now }) => { const [, second, third] = theme.events; return quiet(join(chords`VI | VI | iv | iv`, now.way.take(8)), { name: "how did it go", bars: 6, heat: 0.34, other: join(theme.take(second.at).lasting(8), theme.take(third.at).lasting(8), now.line.take(8).loud(1.2)).means("aches"), air: rise(16), gap: 1 }); },
      // Every thought unthought, the last first, quicker and quicker.
      undoes: ({ back }) => back.map((g, i) => { const bars = i < 2 ? 2 : 1; return { ...together(g, { crowd: 5 - i }), name: g.n === 1 ? "only one thing left" : `take back that it ${g.name}`, bars, heat: 0.75 - 0.08 * i }; }),
      doubts: () => ({ name: "it was simpler before", bars: 4, heat: 0.4, over: home, tune: theme.take(16).means("aches"), other: home.arp(1, [0, 2, 1, 2]).means("speaks") }),
      // The rules are turned round, and so is the band: the tune is where the bass was, and who had it plays the bass's part; till he takes it back.
      turned: ({ was, now }) => {
        const bars = BARS.turned[small], { low: floor_, ...all } = together(now, { crowd: Math.max(3, now.crowd) }), from = bars < 8 ? differ(was.line, now.line, 16) : 0, till = bars < 8 ? 32 : 16;
        const sung = deep(now.line, now), slow = counter(now.way, now.line), upper = now.voices.low.line.loop(32).map(({ at, dur, vel, src }) => ({ at, dur, vel, src, degree: soundsAt(slow, at).degree, means: "speaks" }));
        const swapped = Object.fromEntries(band.filter((who) => who !== "beat" && (who === "low" || all[who] === floor_)).map((who) => [who, join(sung.take(till), floor_.loop(32).skip(till))]));
        return { ...lines({ ...all, ...bare, ...swapped, tune: join(upper.take(till), all.tune.skip(till)), beat: all.beat?.means("drags"), other: null }, (line) => line.loop(32).slice(from, from + 4 * bars)), name: `the other way round: ${now.name}`, bars, heat: 0.78, air: boom };
      },
      // The one, the other, in turns, and in shorter and shorter ones, until they speak at once.
      parted: ({ was, two }) => {
        const [a, b] = two, turns = small ? [[0, 8], [8, 12], [12, 14]] : [[0, 4], [4, 6]], still = (line, from, to) => rest(to - from), of = (line, from, to) => line.slice(from, to);
        const trade = (one, two_) => join(turns.map(([from, to]) => [one(a.line, from, to), two_(b.line, from, to)]), (one === of ? a : b).line.skip(28)), way = join(turns.map(([from, to]) => [a.way.slice(from, to), a.way.slice(from, to)]), a.way.skip(28));
        return { ...together(was, { way, tune: trade(of, still).loop(32), crowd: Math.max(2, was.crowd) }), name: `it ${a.by.name}; it ${b.by.name}`, bars: BARS.parted[small], heat: 0.68, other: trade(still, of).means("sings"), ...bare, air: rise(4 * BARS.parted[small] - 16) };
      },
      met: ({ now, two: [a, b] }) => ({ ...together(now, { tune: a.line }), name: "and they fit", bars: 8, heat: 0.94, other: played(b.line), second: null, air: boom }),
      alone: ({ now }) => { const ends = (line) => join(line.take(8), line.skip(24)); return quiet(ends(now.way), { name: "alone with it", up: now.up, bed: null, other: ends(now.line).means("aches"), air: rise(0), gap: 1 }); },
      // As it was, in the world it has made; and then what it became over it.
      home: () => {
        const bars = BARS.home[small], there = beside(fits(last.line, home), theme, home).means("sings"), whole = bars > 8, then = (one, both) => (whole ? join(one, both) : both), doubled = stack(theme, theme.octave(lead[0].octave > 4 ? -1 : 1).loud(0.55));
        return { ...together(last, { way: home, tune: theme, crowd: 9, n: 0 }), up: 0, name: "home, and what it became", bars, heat: 1, tune: then(theme, whole ? doubled : theme), other: then(rest(32), there), second: then(rest(32), counter(home, theme)), air: hits({ boom: "x", fall: "x" }, 32) };
      },
      // A bar of each generation, the first to the last; and over it the last to the first. In the middle they are one.
      all: () => {
        const at = (i) => life[Math.round((i * (life.length - 1)) / 7)], under = Array.from({ length: 8 }, (_, i) => beneath(at(i), { way: home, tune: at(i).line, crowd: 9 }));
        const there = fits(barwise((i) => at(i).line), home), back = beside(fits(barwise((i) => at(7 - i).line), home), there, home);
        return { ...Object.fromEntries(band.map((who) => [who, barwise((i) => under[i][who] ?? rest(32))])), over: home, bed: home, name: "all it ever was, from both ends", bars: 8, heat: 1, tune: played(there), other: played(back), second: counter(home, there), jury: home.loop(32).how({ open: [-1, 0.2, 1], force: [-0.5, 0.6] }), air: boom };
      },
      // It is the seed again; but one bar of it has been somewhere.
      after: () => quiet(join(home.take(12), chords`i`), { name: "a seed that has been somewhere", [rand.fork("last").pick("tune", "other")]: join(theme.take(8), fits(last.line, home).slice(8, 12), theme.skip(28)), pace: [0.96, 0.6] }),
    };
    // (Who comes by comes while the tune goes on, and not where something else happens to it.)
    const all = told.flatMap((step, i) => [scenes[step.word](step, i)].flat().map((section) => (["kept", "born"].includes(step.word) ? { ...section, sings: "tune" } : section)));
    for (const { sings, ...section } of guest.comes(all)) yield placed(section);
  });
}
