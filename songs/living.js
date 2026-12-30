// Living. An argument about how a tune ends. It is sung once, and stops before its last
// note. So he has an idea, and says it aloud: the bar as it was, the bar as it might be, each
// with the chords that speak for it. Those who would have to play it answer one by one, and
// who is for it is won over and stays; who is not is missed. What is refused is left at
// somebody else's door. Then something breaks, and the rules by which it all went are turned
// round, the metre with them. The tune becomes two, and they fit, and that is no answer either.
// Nobody says anything. Then it is sung as it was at first; one after the other they come
// back; and it ends, on the note that was missing, over the chord that leads there and that
// nobody had played till then. It had been so simple.
import { answers, chords, hats, hits, join, kicked, low808, notes, readKey, rest, riffs, song, soundsAt, stack, stomped, tape } from "../music/index.js";
import { BREAKS, SAYS, cut, fits, heard, hook, hush as silent, keyUp, lines } from "../music/cut.js";
import { JUDGES, MOVES, STROKES, askew, beside, differ, door, leadsHome, mind, putsIn, seated, spoken, stepped, unsaid, whole } from "../music/living.js";
import { visitor } from "../music/invented.js";
import { best } from "../music/compose.js";
import { chordAt } from "../music/phrase.js";
import { bass, bell, cello, choir, clarinet, clean, drums, epiano, erhu, flute, guitar, harp, haze, marimba, nylon, oboe, piano, pluck, reese, strings, sub808, sweeps, vibraphone, viola, violin } from "../players/index.js";

// ---- How it may go ----
/** What all stories are made of; and how each kind's goes, for each breaks in its own way: a machine jams, hands forget, late at night it was simpler before, a clock runs backwards, and iron will have none of it. */
const STORY = {
  opens: ["seed", "hums"],
  gains: ["asked", "kept asked", "asked kept", "refused kept", "regret kept", "kept regret asked", "asked refused kept", "kept kept"],
  news: ["born rush kept", "born asked rush", "rush born asked", "refused born rush", "born regret rush kept", "rush born"],
  rush: ["quick quick quick", "quick quick quick quick"],
  asked: ["ask yes kept"], refused: ["ask no"],
  parts: ["parted met"],
  ends: ["all hush home crown after", "all hush home crown seed"],
};
/** What is said where bars are long and time is short: one no, one yes. */
const SHORT = { gains: ["regret asked", "refused asked"], news: ["born rush", "rush born"] };
const STORIES = {
  razor: ["opens gains stuck turned news parts ends", "opens gains parts stuck turned news ends", "opens parts gains stuck turned news ends"],
  iron: ["opens gains refused refused turned news parts ends", "opens gains parts refused refused turned news ends", "opens asked regret refused refused turned news parts ends"],
  night: ["opens gains doubts turned news parts ends", "opens parts gains doubts turned news ends", "opens gains parts doubts turned news ends"],
  tide: ["opens gains forgets turned news parts ends", "opens gains parts forgets turned news ends", "opens gains forgets turned born quick quick parts ends"],
  clock: ["opens kept gains undoes turned news parts ends", "opens gains parts kept undoes turned news ends"],
};
/** Bars of each word, where a bar is long, where it is short, and where it is shortest. */
const BARS = { seed: [8, 8, 8], hums: [8, 8, 8], ask: [2, 2, 4], yes: [4, 4, 4], no: [4, 4, 4], kept: [4, 4, 8], born: [4, 4, 8], quick: [2, 2, 2], regret: [4, 4, 4], stuck: [4, 4, 4], forgets: [6, 6, 6], undoes: [5, 5, 6], doubts: [4, 4, 4], turned: [8, 8, 8], parted: [4, 4, 8], met: [4, 8, 8], all: [4, 4, 8], hush: [1, 2, 2], home: [8, 8, 8], crown: [8, 8, 16], after: [4, 4, 4] };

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
const grounded = (low, way) => stepped(low, way).map(({ over, ...e }) => ({ ...e, degree: chordAt(way, e.at)[0] + e.degree - 1 }));
const also = (name, ...to) => ({ name, from: "?x", to });

/**
 * Each has its `players`, the `seeds` of what they play, `strokes` that only it knows, the `taste` of
 * its harmony (music/harmony.js; none knows the chord that leads home), and what they `plays` of a
 * generation: `v` are its lines, `way` its chords, `t` the tune, `n` how many thoughts it is from home,
 * `full` whether all of it is there; `r` is chance. `turns`: its lines where the rules are turned round,
 * and `apart` is true: somebody goes in a metre of his own, and is where the others are in the last bar.
 */
const KINDS = {
  // A break, and a knife that never cuts it twice the same.
  razor: (rand) => {
    const loop = tape(BREAKS[rand.pick("brother", "steamer", "thinker")].beat.without("crash", "open", "bell"), "break", { bpm: rand.int(124, 146), worn: 0.5 });
    return {
      bpm: [162, 178], players: { beat: drums("break", { level: -3 }), low: reese({ level: -8 }) }, seeds: { beat: cut(loop, "ab cd ef gh ij kl mn op").loop(16), low: floor(rand) },
      // (A step round a chord's fifth, or a semitone down to it: what was sampled was jazz.)
      taste: { others: 0.2, borrowed: 0.6, low: 0.3, moves: { 5: -0.5, 11: -0.4, 8: -0.1, 2: -0.1 } },
      strokes: [also("turns a beat round", "other", "?x", "flips", ["one of", 1, 2, 3]), also("falls an octave", "other", "?x", "sinks", ["one of", 1, 3], ["one of", -12, -5, 5]), also("tears the last beat", "sticks", "?x", ["one of", 1 / 2, 1]), also("tears every bar", "each", "?x", "stutters", 3, ["one of", 2, 4])],
      plays: ({ v, way }) => ({ beat: join(v.beat.loop(28), MOVES.stutters.make(null, v.beat.skip(12), 3, 4)), low: stepped(v.low, way).means("storms") }),
    };
  },
  // Guitars, and the feet wherever they are: a hole opens in the riff, or it begins elsewhere.
  iron: (rand) => ({
    bpm: [104, 126], mode: ["phrygian", "minor"], players: { beat: drums("metal", { level: -4 }), low: bass({ level: -6 }), iron: guitar("thall", { level: 2 }), wall: guitar("wall", { level: 0 }) },
    seeds: { beat: hits({ snare: "--------X-------", [rand.pick("ride", "china", "hat")]: rand.pick("x---x---x---x---", "x-x-x-x-x-x-x-x-", "x-------x-------") }).loop(16), low: riffs(rand, { long: rand.pick(6, 7, 10), air: 0.3 }) },
    taste: { low: 0, thirds: 0.6, borrowed: 1, moves: { 11: -0.5, 1: -0.5, 8: -0.2 } },
    strokes: [also("opens a hole", "each", "?x", "shuts", ["one of", 1, 2, 3]), also("falls to half its pace", "half", "?x"), also("begins elsewhere", "late", "?x", ["one of", 3 / 4, 5 / 4, 7 / 4])],
    turns: (v) => ({ ...v, low: askew(v.low.take(7 / 4), 28, v.low) }),
    // (The open string is all it knows, till the chord comes that leads home: there it goes up a fifth.)
    plays: ({ v, way, t, n, full, apart, r }) => { const riff = v.low.loop(32).map((e) => (leadsHome(soundsAt(way.loop(32), e.at)) && !(e.semis > 12) ? { ...e, semis: (e.semis ?? 0) + 7 } : e)).means("storms"); return { beat: stack(stomped(riff), apart ? v.beat.loop(32) : heard(r, v.beat, t, FILLS.metal)).means("locks"), low: riff, iron: riff, wall: full && n % 2 === 0 ? riff : null }; },
    // Where others sing, the riff has the tune's notes in it, and is silent where that is.
    sings: (t, { low }) => low.loop(32).map(({ bend, tone, semis, ...e }) => { const sung = soundsAt(t, e.at); return sung ? { ...e, degree: sung.degree, oct: 1, mute: false } : null; }),
  }),
  // An 808, and hats that stumble over it.
  night: (rand) => ({
    bpm: [124, 146], players: { beat: drums("machine", { level: -4 }), low: sub808({ level: -5, drive: 2.6 }) },
    seeds: { beat: stack(hits({ clap: "--------X-------", ...(rand.chance(0.5) && { rim: "---x------x--x--" }) }).loop(16), hats(rand.fork("hats"), { busy: 0.2 })), low: low808(rand.fork("low"), { busy: 0.3, slide: 0.5 }) },
    taste: { borrowed: 0.3, others: 0.6, thirds: 0.9, moves: { 9: -0.3, 8: -0.4, 5: -0.3, 2: -0.1 } },
    turns: (v) => ({ ...v, low: askew(v.low.take(3), 24, v.low) }),
    strokes: [also("rolls in threes", "other", "?x", "stutters", ["one of", 1, 3], ["one of", 3, 6]), also("falls to half its pace", "half", "?x")],
    plays: ({ v, way, t, apart, r }) => ({ beat: stack(kicked(v.low).loop(32), apart ? v.beat.loop(32) : heard(r, v.beat, t, FILLS.machine)), low: stepped(v.low, way).means("storms") }),
  }),
  // Wood and strings, and hands on skins that never say a bar the same way for long.
  tide: (rand) => ({
    bpm: [84, 110], players: { beat: drums("hand", { level: -7, room: -14 }), low: cello({ level: -6, octave: 2 }) },
    seeds: { beat: hits({ frame: `${rand.pick("X-----x-X---x---", "X--x--x-X--x-x--", "X--x--X---x-X---")} ${rand.pick("X-xx--x-X-xx-xx-", "x-x-xxx-X-3-X---")}`, shaker: rand.pick("x-o-x-o-x-o-x-o-", "xoxoxoxoxoxoxoxo", "x--x--x-x--x--x-"), darbuka: "--x---x---x-x-x-", davul: "X-------X-------" }).loop(16), low: floor(rand) },
    // (In villages the seventh step is low, and a chord is the neighbour of another.)
    taste: { borrowed: 0.2, thirds: 1.2, moves: { 10: -0.4, 2: -0.4, 5: -0.2, 3: -0.1 } },
    // Two and two and three, under a tune in four.
    turns: (v) => ({ ...v, beat: askew(hits({ davul: "X-------X-----", frame: "X-x-X-x-X-xx3-", shaker: "x-o-x-o-x-o-o-" }), 28, v.beat) }),
    strokes: [also("leans over the bar", "late", "?x", ["one of", 1 / 2, 3 / 2]), also("claps for two", "other", "?x", "stutters", 2, 3)],
    plays: ({ v, way, t, full, apart, r }) => ({ beat: apart ? v.beat.loop(32) : heard(r, full ? v.beat : v.beat.without("davul", "darbuka"), t, FILLS.hand), low: grounded(v.low, way).means("speaks") }),
  }),
  // Two mallets on one figure. With each thought the second is a stroke later; where the rules are turned he goes too fast, and drifts; at home they are one again.
  clock: (rand) => {
    const order = rand.pick([0, 2, 4, 1, 3, 2], [0, 1, 3, 2, 4, 1], [0, 3, 1, 4, 2]), 
      // (He is so many strokes `ahead` in the figure; its notes are those of the chord there is.)
      figure = (way, ahead) => way.arp(1 / 4, [0]).loop(32).map((e, i) => { const { at, chord } = soundsAt(way.loop(32), e.at), n = order[(Math.round(4 * (e.at - at)) + ahead(i)) % order.length]; return { ...e, degree: chord[n % chord.length] + 7 * Math.floor(n / chord.length) }; }).means("speaks");
    return {
      bpm: [112, 134], players: { beat: drums("studio", { level: -9 }), low: bass({ level: -6, grit: 0 }), mallets: marimba({ level: -5, octave: 3, pan: -0.35 }), twin: vibraphone({ level: -8, octave: 3, motor: 0, pan: 0.35 }) },
      seeds: { beat: hits({ kick: "x-------x-------", rim: rand.pick("x-----x---x-----", "----x-------x--o", "---x--x----x--x-"), hat: "--x---x---x---x-" }).loop(16), low: floor(rand) },
      // (Chords a third away, that share a note and no key: it changes as a pattern does, by one.)
      taste: { thirds: 0.2, borrowed: 0.6, moves: { 4: -0.5, 8: -0.5, 3: -0.3, 9: -0.3 } },
      strokes: [also("is a stroke later", "late", "?x", ["one of", 1 / 4, 1 / 2]), also("drops a stroke", "each", "?x", "shuts", ["one of", 1, 3])],
      plays: ({ v, way, t, n, apart, r }) => ({ beat: heard(r, v.beat, t, FILLS.studio), low: grounded(v.low, way).means("speaks"), mallets: figure(way, () => 0), twin: figure(way, (i) => (!apart ? n : i < 120 ? Math.floor(i / 15) : 0)) }),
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
  return way.loop(t.len).map(({ chord, turns, ...e }) => {
    const sung = soundsAt(t, e.at)?.degree, far = (d) => Math.abs(d - last) + (d === last ? 1.5 : 0);
    last = chord.flatMap((d) => [d - 7, d, d + 7]).filter((d) => sung === undefined || (d - sung) % 7 !== 0).reduce((a, d) => (far(d) < far(a) ? d : a));
    return { ...e, degree: last, vel: 0.65, means: "sings" };
  });
};
/** What is quick is for the fingers, and what is not for the breath. */
const played = (t) => t.means(t.events.length > 1.4 * t.len ? "shines" : "sings");
/** Three hum while they are asked, on the chords each speaks over, their mouths a little wider for each who is for it: in the last bar they say it out loud, or shut them. If they are not of one mind they drift apart till then.
 * `aloud`: what they say is a word: yes, all of them; or no, and it is one alone. */
const hummed = (over, votes, passes, aloud) => {
  let open = -1;
  const all = Object.values(votes), mouth = all.map((yes) => (open += yes ? 0.35 : 0)), split = new Set(all).size > 1, one = ({ at, dur, vel, chord }) => ({ at, dur, vel, degree: chord[0], tone: "no" });
  const said = over.map((e) => (!aloud || e.at < 12 ? e : passes ? { ...e, tone: "yes" } : one(e)));
  return said.how({ open: passes ? [-1, ...mouth, 1] : [-1, ...mouth.slice(0, 2), ...(aloud ? [0, 0] : [-1, -1])], force: passes ? [-0.6, -0.4, 0, 1, 0.6] : [-0.6, -0.4, -0.3, ...(aloud ? [0.3, 0] : [-0.8, -1])], ...(split && { apart: [0, 0.7, 1, -0.5, -0.5] }) });
};
/** So many bars, each out of another line: `line(i)`, its bar `at[i]`. */
const barwise = (at, line) => join(at.map((bar, i) => line(i).loop(32).slice(4 * bar, 4 * bar + 4)));

/** All that is drawn for a song, and `think`, which is what then happens in it. */
export function begun(rand) {
  const name = rand.pick(Object.keys(KINDS)), kind = KINDS[name](rand.fork("under")), bpm = rand.int(...kind.bpm), quick = bpm < 112 ? 0 : bpm < 136 ? 1 : 2;
  const thing = rand.pick("animal", "river", "garden", "engine", "weather", "letter", "tooth", "tide", "window", "machine", "orchard", "mirror", "ladder", "season", "stranger", "question");
  const title = `${rand.pick("a", "the", "one", "every")} ${rand.pick("slow", "small", "second", "patient", "salt", "green", "moving", "borrowed", "restless", "seventh", "quiet", "glad", "unfinished")} ${thing}`;
  const key = `${rand.pick("c", "d", "e", "f", "g", "a")} ${rand.pick(kind.mode ?? ["minor", "dorian", "minor", "mixolydian"])}`, { tonic } = readKey(key);
  const home = rand.pick(chords`i | VI | III | VII`, chords`i7 | iv7 | VI7 | v7`, chords`VI | VII | i | i`, chords`i | v | VI | iv`, chords`i | VII | iv7 | VI`, chords`VI7 | III | iv7 | i`);
  const theme = hook(rand.fork("tune"), home, { says: SAYS[rand.pick("sung", "sung", "broad", "holes")], middle: tonic > 5 ? 3 : 4, high: tonic > 5 ? 9 : 10 });
  // A story as long as it is to be, in which something is asked and something refused.
  const tale = rand.fork("story"), beats = (tale.between(125, 205) * bpm) / 60, long = (words) => words.reduce((n, w) => n + 4 * BARS[w][quick], 0);
  const told = (many, most, short) => best(many, () => spoken(tale, { ...STORY, ...short, song: STORIES[name] }), (all) => -Math.abs(long(all) - Math.min(beats, (most * bpm) / 60)) - (all.includes("yes") ? 0 : 500) - (all.includes("no") || all.includes("regret") ? 0 : 500)), once = told(40, 205);
  // (Where a bar is long it is told again, with less said for and against.)
  const words = (long(once) * 60) / bpm > 208 ? told(200, 190, SHORT) : once;
  const think = () => mind(rand.fork("mind"), words, { theme, home, seeds: kind.seeds, strokes: [...STROKES, ...kind.strokes, ...kind.strokes], mode: key.split(" ")[1], taste: kind.taste, does: `does as the ${thing} does` });
  return { name, kind, bpm, quick, title, key, home, theme, words, think };
}

export default function living(rand) {
  const { name, kind, bpm, quick, title, key: begins, home, theme, think } = begun(rand), { tonic } = readKey(begins);
  const [lead, other, bed] = [rand.pick(LEADS[name]), rand.pick(OTHERS), rand.pick(BEDS)], guest = visitor(rand), seats = { tune: lead, other, ...guest.seats };
  const mode = begins.split(" ")[1], band = Object.keys(kind.players);

  /** A section in its key, `up` from home, with everybody where he can play it. (A key counted past the top begins again below: who sings goes up for it.) */
  const placed = ({ up = 0, ...section }) => {
    const key = keyUp(begins, up);
    // (The violins as low as they are written, but for what a chord turns down under them.)
    return { ...section, key, ...Object.fromEntries(Object.entries(seats).filter(([who]) => section[who]).map(([who, [player, ...reach]]) => [who, seated(section[who].octave(tonic + up > 11 ? 1 : 0), key, player, reach)])), ...(section.second && { second: seated(section.second, key, { octave: players.second.octave ?? 4 }, [51, 98]) }) };
  };
  /** What is under the tune in a generation. */
  const beneath = (g, { way, tune, n = g.n, full = g.round, apart = false }) => { const v = Object.fromEntries(Object.entries(g.voices).map(([who, { line }]) => [who, line])); return kind.plays({ v: apart && kind.turns ? kind.turns(v) : v, way, t: tune, n, full, apart, r: rand.fork(`hands${g.n}`) }); };
  /**
   * Those who are there in a generation, and what they play: who has been won over, and till there are two of them somebody at the chords. If he whose the tune
   * is will not have it, he sings it who thought of it. Till the rules have been turned round the drummer only puts in a word.
   */
  const together = (g, { way = g.way, tune = g.line, n = g.n, all = false, apart = false } = {}) => {
    const here = (who) => all || g.won.includes(who), full = all || g.round, sings = here("tune") ? "tune" : "other", { beat, low, ...more } = beneath(g, { way, tune, n, full, apart });
    return {
      over: way, up: g.up, bed: all || !(here("low") && here("second")) ? way : null, ...(full && sings === "tune" && { other: answers(rand.fork(`a${g.n}`), tune, way, { step: g.n % 2 ? 1 / 2 : 1 / 4, up: g.n % 3 ? 7 : 0 }).means("speaks") }), [sings]: played(tune),
      ...(here("low") && { low, ...Object.fromEntries(Object.entries(more).slice(0, full ? 9 : 1)) }), ...((full || here("low")) && { beat: full ? beat : putsIn(beat, tune) }), ...(here("second") && { second: counter(way, tune) }),
    };
  };
  /** Those without whom it moves faster. */
  const bare = { bed: null, second: null };

  const players = { ...kind.players, tune: lead[0], other: other[0], bed, second: strings("violin", { level: -9, players: 3 }), jury: choir({ level: -8, singers: 1 }), air: sweeps({ level: -8 }), ...guest.players };
  return song({ title, kind: name, bpm, key: begins, master: { loud: 0, room: 2.8, dark: 0.38, echo: 0.75, top: -2 }, players }, function* () {
    const thought = think(), last = thought.at(-1).now, lives = thought.map((x) => x.now).filter((g, i, all) => all.findIndex((o) => o.line === g.line) === i), many = Math.max(...lives.map((g) => g.n));
    // (What it was thought of has an end. Nobody says so.)
    const open = (x) => x && { ...x, line: unsaid(x.line) }, told = thought.map(({ was, now, may, two, back, ...step }) => ({ ...step, was: open(was), now: open(now), may: open(may), two: two?.map(open), back: back?.map(open) })), life = lives.map(open), asks = unsaid(theme);
    const boom = hits({ boom: "x" }, 32), rise = (from) => join(rest(from), hits({ rise: "x" }, from ? 8 : 16)), ways = whole(theme, home, mode), hummer = thought[0].word === "hums" ? "other" : "tune";
    const heat = (g) => 0.46 + 0.06 * g.won.length + (0.14 * g.n) / many + (g.round ? 0.08 : 0);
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
      const at = differ(now.line, may.line, 4), bar = (x) => x.loop(32).slice(at, at + 4), votes = Object.entries(may.votes), says = (yes) => (yes ? may : now), doorway = door(rand.fork(`door ${now.n}`), bar(now.line).take(2), mode);
      // (What is refused stands before a door that is not theirs, all of them at once.)
      const won = passes ? bar(may.line).loud(1.3) : fits(bar(now.line).take(2), doorway).lasting(4), over = join(votes.map(([, yes]) => bar(says(yes).way)), passes ? bar(may.way) : doorway);
      const said = (who) => { const k = votes.findIndex(([name]) => name === who), own = join(rest(4 * k), bar(says(may.votes[who]).line), rest(4 * (2 - k)), won).means("speaks"); return who === "low" ? own.octave(1) : own; };
      const [against] = votes.find(([, yes]) => !yes) ?? [], no = JUDGES[against]?.no;
      return { name: passes ? (against ? `two for it, though ${no}` : "all three would have it") : `no: ${no ?? "not today"}`, bars: 4, heat: 0.52, over, up: now.up, tune: said("tune"), second: said("second"), low: said("low"), jury: hummed(over, may.votes, passes, aloud), beat: passes ? join(rest(12), now.voices.beat.line.slice(12, 16)) : null, gap: passes ? 0 : 2 };
    };

    const scenes = {
      seed: (_, i) => quiet(home, i ? { name: "a seed", over: join(ways.take(8), ways.skip(24)), bed: join(ways.take(8), ways.skip(24)), tune: join(theme.take(8), theme.skip(24)), pace: [0.96, 0.6] } : { name: "a seed", bars: 8, heat: 0.38, tune: asks }),
      hums: () => quiet(home, { name: "somebody hums", bars: 8, other: asks }),
      // Tried aloud by one alone: as it was, the same as it might be.
      ask: ({ now, may }) => { const bars = BARS.ask[quick], { line, way } = compared(now, may, 2 * bars); return { name: `what if it ${may.by.name}?`, bars, heat: 0.42, over: way, up: now.up, other: line.means("speaks"), bed: way, gap: 1 / 2 }; },
      yes: (step) => vote(step, true), no: (step) => vote(step, false),
      kept: ({ was, now }) => ({ ...newest({ name: now.name, heat: heat(now), ...together(now) }, BARS.kept[quick], was, now), air: now.round ? boom : null }),
      born: ({ was, now }) => ({ ...newest({ name: now.name, heat: heat(now), ...together(now) }, BARS.born[quick], was, now), air: boom }),
      quick: ({ was, now }) => { const all = together(now); return newest({ name: now.name, heat: heat(now), ...all, ...bare, beat: all.beat?.means("drives") }, BARS.quick[quick], was, now); },
      // All of them go along with it for two bars, and stop: at the wrong door.
      regret: ({ now, may }) => { const { line, way: went } = compared(now, may, 8), way = join(went.take(12), door(rand.fork(`door ${now.n}`), line.skip(12).take(2), mode)); return silent({ name: `it ${may.by.name}? no`, bars: 4, heat: Math.max(0.5, heat(now)), ...together(now, { tune: line.loop(32), way }) }, 14, 2); },
      // A beat of it again and again, then half of it, then less.
      stuck: ({ was }) => { const { over, bed, ...all } = lines(together(was), (line) => join([4, 2, 2, 1, 1, 1, 1].map((beats) => line.take(beats)), line.take(1 / 2).loop(2), line.take(1 / 4).loop(1), rest(1))), way = was.way.take(4).loop(16); return { ...all, name: "it is stuck", bars: 4, heat: 0.8, over: way, air: rise(0) }; },
      // One note of it, two, and then, quite sure of himself, he has it wrong.
      forgets: ({ now }) => { const [, second, third] = theme.events; return quiet(join(chords`VI | VI | iv | iv`, now.way.take(8)), { name: "how did it go", bars: 6, heat: 0.34, other: join(theme.take(second.at).lasting(8), theme.take(third.at).lasting(8), now.line.take(8).loud(1.2)).means("aches"), air: rise(16), gap: 1 }); },
      // Every thought unthought, the last first, quicker and quicker.
      undoes: ({ back }) => back.map((g, i) => { const bars = i < 2 ? 2 : 1; return { ...together(g), name: g.n === 1 ? "only one thing left" : `take back that it ${g.name}`, bars, heat: 0.75 - 0.08 * i }; }),
      doubts: () => ({ name: "it was simpler before", bars: 4, heat: 0.4, over: home, tune: asks.take(16).means("aches"), other: home.arp(1, [0, 2, 1, 2]).means("speaks") }),
      // The rules are turned round, and so is the band: the tune is where the bass was, and who had it plays the bass's part; till he takes it back. And somebody is in a metre of his own.
      turned: ({ now }) => {
        const { low, bed, second, other, ...all } = together(now, { all: true, apart: true }), v = Object.fromEntries(Object.entries(now.voices).map(([who, { line }]) => [who, line])), steady = (kind.turns?.(v) ?? v).low.loop(32);
        const sung = (kind.sings ? kind.sings(now.line, { low: steady }) : now.line.octave(1)).means("speaks"), slow = counter(now.way, now.line), upper = steady.map(({ at, dur, vel, src }) => ({ at, dur, vel, src, degree: soundsAt(slow, at).degree, means: "speaks" }));
        const swapped = Object.fromEntries(band.filter((who) => who === "low" || all[who] === low).map((who) => [who, join(sung.take(16), low.loop(32).skip(16))]));
        return { ...all, ...swapped, tune: join(upper.take(16), all.tune.skip(16)), beat: all.beat.means("drags"), name: `the other way round: ${now.name}`, bars: BARS.turned[quick], heat: 0.76, air: boom };
      },
      // The one, the other, in turns, and in shorter and shorter ones, until they speak at once. Nobody else says a word. In razor they do not wait for each other:
      // one goes in four and the other in three, till they are at one in the last two bars.
      parted: ({ was, two }) => {
        const [a, b] = two, says = { name: `it ${a.by.name}; it ${b.by.name}`, bars: BARS.parted[quick], heat: 0.6, up: was.up, air: rise(4 * BARS.parted[quick] - 16) };
        if (name === "razor") { const three = [0, 4, 8].map((at) => b.line.slice(at, at + 3)).find((x) => x.events.length > 1) ?? b.line.take(3); return { ...says, over: a.way, bed: a.way, tune: played(a.line), other: beside(askew(three, 24, b.line), a.line, a.way, mode).means("sings") }; }
        const turns = quick > 1 ? [[0, 8], [8, 12], [12, 14]] : [[0, 4], [4, 6]], still = (line, from, to) => rest(to - from), of = (line, from, to) => line.slice(from, to);
        const trade = (one, two_) => join(turns.map(([from, to]) => [one(a.line, from, to), two_(b.line, from, to)]), (one === of ? a : b).line.skip(28)), way = join(turns.map(([from, to]) => [a.way.slice(from, to), a.way.slice(from, to)]), a.way.skip(28));
        return { ...says, over: way, bed: way, tune: played(trade(of, still)), other: trade(still, of).means("sings") };
      },
      met: ({ now, two: [a, b] }) => { const bars = BARS.met[quick], at = bars < 8 ? differ(a.line, b.line, 16) : 0; return { ...lines({ over: a.way, bed: a.way, tune: played(a.line), other: played(b.line), low: a.way.roots().means("speaks") }, (line) => line.slice(at, at + 4 * bars)), name: "and they fit", bars, heat: 0.7, up: now.up }; },
      // A bar of each generation with the chords it had, the first to the last; and over it the last to the first. In the middle they are one. It leads nowhere.
      all: () => {
        const at = quick > 1 ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 2, 5, 7], n = at.length, of = (i) => life[Math.round((i * (life.length - 1)) / (n - 1))], way = barwise(at, (i) => of(i).way), under = at.map((_, i) => beneath(of(i), { way: of(i).way, tune: of(i).line, full: true }));
        const there = barwise(at, (i) => of(i).line), back = beside(barwise(at, (i) => of(n - 1 - i).line), there, way, mode);
        return { ...Object.fromEntries(["low", "beat"].map((who) => [who, barwise(at, (i) => under[i][who])])), over: way, name: "all it ever was, from both ends", bars: n, heat: 0.84, up: last.up, tune: played(there), other: played(back) };
      },
      // Nobody has anything to say. Then somebody breathes in.
      hush: () => { const bars = BARS.hush[quick], [{ degree }] = theme.events; return { name: "nobody says anything", bars, heat: 0.36, over: home.take(4), [hummer]: join(rest(4 * bars - 1), notes(`${[-2, 5].reduce((a, d) => (Math.abs(d - degree) < Math.abs(a - degree) ? d : a))}:1%40`)) }; },
      // It is sung as it was at first. They come back one by one, in the order in which they were won. And it ends.
      home: () => {
        const from = (at, line) => join(rest(at), line.loop(32).skip(at)), [one, two] = [...new Set([...thought.flatMap((x) => x.now.won), "low", "second"])].filter((who) => who !== "tune"), when = { [one]: 8, [two]: 16 }, { beat, low, ...more } = beneath(last, { way: ways, tune: theme, n: 0, full: true });
        return {
          name: "one by one", bars: 8, heat: 0.7, over: ways, bed: from(8, ways), low: from(when.low, low), second: from(when.second, counter(ways, theme)), beat: join(rest(16), putsIn(beat, theme).slice(16, 24), beat.loop(32).skip(24)),
          ...Object.fromEntries(Object.entries(more).filter(([, line]) => line).map(([who, line]) => [who, from(24, line)])), [hummer === "tune" ? "other" : "tune"]: from(24, theme), [hummer]: theme, air: rise(24),
        };
      },
      // (The bed has the sevenths of these chords, and they are meant; who sings has what is between.)
      // As it was, in the world it has made, and it has an end; and then what it became over it, and that has one too.
      crown: () => {
        const bars = BARS.crown[quick], there = beside(fits(last.line, ways), theme, ways, mode).means("sings"), then = (one, both) => (bars > 8 ? join(one, both) : both), all = together(last, { way: ways, tune: theme, all: true, n: 0 }), sung = kind.sings?.(theme, { low: all.low });
        return { ...all, ...(sung && { iron: sung }), up: 0, name: "home, and what it became", bars, heat: 1, tune: then(theme, stack(theme, theme.octave(lead[0].octave > 4 ? -1 : 1).loud(0.55))), other: then(all.other, there), jury: ways.loop(32).map(({ chord: [, third, fifth], ...e }) => ({ ...e, chord: [third, fifth, third + 7] })).how({ open: [-0.3, 0.2, 1], force: [-0.2, 0.6] }), air: hits({ boom: "x", fall: "x" }, 32) };
      },
      // It is the seed again; but one bar of it has been somewhere.
      after: () => { const way = join(ways.take(12), ways.skip(28)); return quiet(way, { name: "a seed that has been somewhere", [rand.fork("last").pick("tune", "other")]: join(theme.take(8), fits(last.line, ways).slice(8, 12), theme.skip(28)), pace: [0.96, 0.6] }); },
    };
    // (Who comes by comes while the tune goes on, and not where something else happens to it.)
    const all = told.flatMap((step, i) => [scenes[step.word](step, i)].flat().map((section) => (["kept", "born"].includes(step.word) ? { ...section, sings: section.tune ? "tune" : "other" } : section)));
    for (const { sings, ...section } of guest.comes(all)) yield placed(section);
  });
}
