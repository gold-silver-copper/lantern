// From the code on the screen to a song: every commit is a section, and its text is read and played as it stands. A line that an
// edit does not touch goes on through it, held notes and all; one that is changed comes in where the bar has got to.

import { chords, cut, echo, hits, join, notes, riff, room, song, stack, tape, through } from "./base.js";
import * as MAKERS from "../../players/index.js";
import { mark } from "../../music/random.js";
import { history, read } from "./code.js";

/** What changes a line, by the names a phrase has for it. */
const SHAPES = new Set(["up", "octave", "loud", "short", "fast", "late", "reverse", "again", "pitch", "crush", "means", "mirror", "take", "skip", "slow", "arp", "roots"]);
/** What is drawn over a whole line. */
const DRAWN = new Set(["open", "grit", "turn", "rate", "ratio", "glide", "into", "bright", "force", "rock", "air", "rings"]);
/** What is done at the desk: it changes no note. */
const DESK = new Set(["level", "pan", "room", "echo", "filter"]);
const TUNES = { plays: notes, then: notes, and: notes, chords };
/** One piece of a cut, as music/cut.js reads them. */
const PIECE = /([a-pA-P.])((?:~\.\d+|[:+%',]\d+(?:\.\d+)?(?:\/\d+)?|[^a-pA-P.\s|])*)/g;

/** A tape cut by a text; each piece knows the letter it was cut by. */
const pieces = (loop, text) => join([...text.matchAll(PIECE)].map((m) => cut(loop, m[0]).with({ src: { by: "cut", text, from: m.index, to: m.index + m[0].trimEnd().length } })));

/** The line that a chain writes, or nothing if none of it is awake. */
function line({ args, chain }) {
  let out = null, rows = null, taped = null;
  const beaten = () => { if (rows) { const beat = hits(rows); out = out ? stack(out, beat) : beat; rows = null; } return out; };
  for (const { who, args: said, text } of chain) {
    if (DESK.has(who)) continue;
    if (text !== undefined) {
      if (who === "cut") { taped = beaten(); if (taped) out = pieces(taped, text); }
      else if (who === "strums") out = out?.struck(text) ?? null;
      else if (who === "riff") { const x = riff(text.replaceAll("\n", " ")).map((e) => ({ ...e, src: { ...e.src, text } })); out = out ? join(out, x) : x; }
      else if (TUNES[who]) { const x = TUNES[who](text); out = !out ? x : who === "and" ? stack(out, x.loop(out.len)) : join(out, x); }
      else (rows ??= {})[who] = text;
      continue;
    }
    if (!beaten()) continue;
    if (who === "tape") out = tape(out, args[0], { bpm: said[0] ?? null, ...said[1] });
    else if (who === "how") out = out.curve(said[0]);
    else if (DRAWN.has(who)) out = who === "ratio" ? out.how({ [who]: said }) : out.curve({ [who]: said });
    else if (who === "tremolo") out = out.with({ tone: "tremolo", wob: said[0] ?? 4, means: "storms" });
    else if (SHAPES.has(who)) out = out[who](...said);
    else throw new TypeError(`no line can be asked to "${who}"`);
  }
  return beaten();
}

/** Where a knob stands that is turned along `points` in so many bars, `x` bars after somebody began to. */
const turned = (points, x, bars) => { const at = Math.min(1, Math.max(0, x / bars)) * (points.length - 1), i = Math.min(points.length - 2, Math.floor(at)); return points[i] + (points[i + 1] - points[i]) * (at - i); };

/** An instrument as its code names it, on the desk its genre has. */
function player({ who, args }, house) {
  if (!Object.hasOwn(MAKERS, who)) throw new ReferenceError(`nobody makes a ${who}`);
  const own = { ...house[who], ...house[`${who} ${args[0]}`] }, last = args.at(-1), kinds = typeof last === "object" && !Array.isArray(last) ? args.slice(0, -1) : args;
  return MAKERS[who](...kinds, { ...own, ...(kinds === args ? {} : last) });
}

const TONICS = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"];
/** The same program, forked: some keys away and a little faster or slower. */
const forked = (source, by) => (by ? source.replace(/(const key = ")(\S+)/, (_, a, tonic) => a + TONICS[(TONICS.indexOf(tonic) + [0, 3, 10, 5, 8][by % 5]) % 12]).replace(/(const bpm = )(\d+)/, (_, a, n) => a + Math.round(n * [1, 1.04, 0.96, 1.02, 0.98][by % 5])) : source);

/** A program as it is written down: the rows that every one begins with, and what is said after them. */
export const file = (title, [bpm, key, heat, way], [seconds, dark], [beats, again], code) => `// ${title}
const bpm = ${bpm}
const key = "${key}"
const heat = ${heat}
const way = chords\`${way}\`
const hall = room({ seconds: ${seconds}, dark: ${dark} })
const delay = echo({ beats: ${beats}, again: ${again} })

${code.trim()}`;

/** A genre: its programs, `{ title, code, edits }`, and its desk, `{ master, house }`. `story(seed)` is what a page shows: the commits, each with its whole text. */
export function genre(kind, programs, { master = {}, house = {} } = {}) {
  const story = (seed) => {
    const n = Math.max(1, Number(/\d+/.exec(String(seed).split("/").at(-1))?.[0] ?? 1)) - 1, it = programs[n % programs.length], fork = Math.floor(n / programs.length);
    const commits = history(forked(it.code, fork), it.edits);
    let bar = 0;
    for (const c of commits) { c.bar = bar; bar += c.bars; c.hash = mark(`${c.text}/${c.bar}`).slice(-7).padStart(7, "0"); }
    return { title: it.title + (fork ? `, fork ${fork}` : ""), commits };
  };
  const play = (rand) => {
    const { title, commits } = story(rand.seed), all = commits.map((c) => ({ ...c, ...read(c.text) }));
    // Each instrument has a strip of its own: who is exchanged for another leaves his and it rings on.
    const players = {}, strips = new Map(), voices = ({ names }) => [...names].filter(([, x]) => x?.chain && !["chords", "room", "echo"].includes(x.who));
    const strip = (name, x) => {
      const key = JSON.stringify([name, x.who, x.args]);
      if (!strips.has(key)) { let own = name; for (let i = 2; own in players; i++) own = `${name}_${i}`; players[own] = player(x, house); strips.set(key, own); }
      return strips.get(key);
    };
    for (const c of all) for (const [name, x] of voices(c)) if (x.chain.some((y) => y.text !== undefined)) strip(name, x);
    const first = all[0].names, bpm = first.get("bpm"), key = first.get("key"), called = (names, who) => [...names.values()].find((x) => x?.who === who)?.args[0];
    const space = called(first, "room"), delay = called(first, "echo");
    const desk = { ...(space && { room: room({ over: 180, ...space }) }), ...(delay && { echo: echo({ ...delay, ...(space && { into: { room: -12 } }) }) }) };

    return song({ title, kind, bpm, key, players, master, ...((space || delay) && { desk }) }, function* () {
      let base = 0;
      /** What each voice plays and since when; and since when each knob is turned as it is. */
      const playing = new Map(), knobs = new Map();
      for (const c of all) {
        if (c.drop) { base = c.bar; playing.clear(); }
        const { names, loose, bar, bars } = c, scene = {}, sweep = {}, move = {}, awake = new Set();
        const come = (x) => (bar - base) * 4 % x.len, way = names.get("way");
        for (const [name, x] of voices(c)) {
          const print = JSON.stringify([x.who, x.args, x.chain.filter((y) => !DESK.has(y.who)).map(({ at, ...y }) => y)]);
          let it = playing.get(name);
          if (it?.print !== print) {
            const own = line(x);
            // (Who sweeps begins as he is asked; and so does a line of a length of its own, for it has no place in the round.)
            const round = own && x.who !== "sweeps" && [1, 2, 4, 8, 16].includes(own.len / 4), gone = round ? come(own) : 0;
            it = { print, line: own && through(gone ? join(own.skip(gone), own.take(gone)) : own) };
          }
          if (!it.line) continue;
          const own = strip(name, x);
          playing.set(name, it); awake.add(name); scene[own] = it.line;
          for (const { who, args } of x.chain) if (DESK.has(who)) {
            const [points, long] = args, id = `${name}.${who}`, said = JSON.stringify(args);
            if (knobs.get(id)?.said !== said) knobs.set(id, { said, bar, long: long ?? bars });
            const { bar: from, long: takes } = knobs.get(id), many = Math.min(63, 2 * bars);
            const goes = Array.isArray(points) ? Array.from({ length: many + 1 }, (_, i) => turned(points, bar - from + (bars * i) / many, takes)) : [points];
            if (who === "filter") sweep[own] = goes; else (move[own] ??= {})[who] = goes;
          }
        }
        for (const name of playing.keys()) if (!awake.has(name)) playing.delete(name);
        const again = called(names, "echo")?.again;
        if (delay && again !== delay.again) (move.echo ??= {}).again = [again];
        const over = way && chords(way.text), gone = over ? come(over) : 0;
        yield {
          name: c.why.slice(0, 40), bars, heat: names.get("heat"), key: names.get("key"), pace: names.get("bpm") / bpm, gap: loose.find((x) => x.who === "hush")?.args[0] ?? 0,
          ...(over && { over: gone ? join(over.skip(gone), over.take(gone)) : over }), sweep, move, ...scene,
        };
      }
    });
  };
  return Object.assign(play, { story });
}
