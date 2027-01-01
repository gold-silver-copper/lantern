// From a program and its commits to a song: every commit is a section, and its text is run and played as it stands. A line that a
// commit leaves as it was goes on through it, held notes and all; one that is changed comes in where the bar has got to.

import * as MAKERS from "../players/index.js";
import { echo, room, song, through } from "../music/index.js";
import { join } from "../music/phrase.js";
import { mark } from "../music/random.js";
import { pitch, readKey, voiced } from "../music/song.js";
import { history, order } from "./commits.js";
import { DRAWN, Voice, begin, placed, points, run } from "./kit.js";

/** An instrument as its code names it, on the desk its genre has. */
function player({ who, args }, house) {
  const own = { ...house[who], ...house[`${who} ${args[0]}`] }, last = args.at(-1), named = last && typeof last === "object" && !Array.isArray(last);
  return MAKERS[who](...(named ? args.slice(0, -1) : args), { ...own, ...(named && last) });
}
const TONICS = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"], KEY = /^(const key = ")(\S+)/m;
/** A fork's text: so many times as fast, and so many semitones away. */
const PACES = [1, 1.04, 0.96, 1.02, 0.98];
const forked = (text, fork, moves) => (fork ? text.replace(/^(const bpm = )(\d+)/m, (_, a, n) => a + Math.round(n * PACES[fork % 5])).replace(KEY, (all, a, tonic) => (moves ? a + TONICS[readKey(tonic).tonic + moves] : all)) : text);

// ---- Which key a fork may have ----
/** Who sings, and how high he may (midi); who is a bass, and how low he may: 41 Hz. */
export const SINGS = new Set(["voice", "singer", "choir", "witch", "monks", "shout", "scream", "talkbox"]), BASSES = new Set(["sub808", "reese", "bass", "wobble", "contrabass"]), HIGHEST = 86, LOWEST = 28;
/** Semitones a fork may be away, those one hears best first; another fork begins with another. */
const WAYS = [3, -2, 5, -4, 2, -5, 4, -3, 1, -1];
/** A chord that lies near the one before may lie so much higher than it would alone. */
const NEARLY = 3;
/** How high anybody sings in these texts, and how low a bass goes: by the notes that are written there. */
export function reach(commits, house) {
  let high = -Infinity, low = Infinity;
  for (const c of commits) {
    if (c.unfinished) continue;
    begin();
    const { names } = run(c.text), key = readKey(names.key ?? "a minor");
    for (const x of Object.values(names)) {
      if (!(x instanceof Voice) || x.stopped || !x.notes || !(SINGS.has(x.who) || BASSES.has(x.who))) continue;
      const { octave = 4 } = player(x, house);
      for (const e of x.notes.events) {
        const at = octave + (e.oct ?? 0), one = (d) => pitch(key, d, at) + (e.semis ?? 0), all = e.chord ? (e.spelt ? e.chord.map(one) : voiced(e.chord.map(one), null, 12 * (at + 1) + 6)) : [one(e.degree)], off = e.chord && !e.spelt ? NEARLY : 0;
        if (SINGS.has(x.who)) high = Math.max(high, ...all.map((m) => m + off)); else low = Math.min(low, ...all.map((m) => m - off));
      }
    }
  }
  return { high, low };
}
/** How far away a fork is: the first of the ways on which nobody sings too high and no bass is too low (nor lower than it was, if it was), and on which no key goes round past its b. 0, if there is none. */
export function away(commits, house, fork) {
  const { high, low } = reach(commits, house), tonics = commits.filter((c) => !c.unfinished).map((c) => { const m = KEY.exec(c.text); return m && readKey(m[2]).tonic; });
  if (tonics.includes(null)) return 0;
  const from = (fork - 1) % WAYS.length;
  return [...WAYS.slice(from), ...WAYS.slice(0, from)].find((by) => tonics.every((t) => t + by >= 0 && t + by < 12) && (by < 0 || high + by <= HIGHEST) && (by > 0 || low + by >= LOWEST)) ?? 0;
}

/** What a line comes to, whoever wrote it and wherever: two that sound the same are the same. */
const print = (line) => JSON.stringify([`${line.len}`, line.events], (name, x) => (name === "src" ? undefined : x));
/** The numbers of all that sounds of a line, and of what is on its tapes. */
const numbers = (line) => line.events.flatMap((e) => [e.src?.from ?? -1, ...(e.tape ? e.tape.beat.events.map((s) => s.src?.from ?? -1) : [])]);
/** A number as one writes it: a third is 1/3. */
const written = (x) => { if (typeof x !== "number" || Number.isInteger(x)) return String(x).slice(0, 12); for (let d = 2; d <= 16; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return `${Math.round(x * d)}/${d}`; return x.toFixed(2); };
/** Where points stand `x` of the way through them. */
const along = (all, x) => { const at = Math.min(1, Math.max(0, x)) * (all.length - 1), i = Math.max(0, Math.min(all.length - 2, Math.floor(at))); return all.length > 1 ? all[i] + (all[i + 1] - all[i]) * (at - i) : all[0]; };
/** Bars that a line of its own length may have to be in the round: any other begins as it is asked for. */
const ROUNDS = [1, 2, 4, 8, 16];

/** What plays a voice's line, with all that is drawn over it. */
function drawn(voice, line, curves) {
  if (Object.keys(voice.said).length) line = line.map((e) => (e.hit || e.tape ? e : { ...e, ...voice.said, ...(e.tone && { tone: e.tone }) }));
  for (const { what, how, site } of voice.drawn) {
    const all = points(typeof how[0] === "function" ? how[0] : how.flat(), Math.min(128, Math.max(8, Math.ceil(2 * line.len))));
    line = typeof how[0] === "function" ? line.how({ [what]: all }) : line.curve({ [what]: all });
    if (site !== undefined) curves.push({ site, all, long: Number(line.len), round: true });
  }
  return line;
}

/**
 * A genre: its programs, `{ title, code, commits }`, and its desk, `{ master, house }`. `story(seed)` is what a page shows: the commits, each with its whole text; no
 * text is run for it. A fork's key it learns from its score (`moves` in `light`), and is asked again with that. Where somebody writes on without end, `endless`:
 * what ghost/endless/endless.js gives, no number comes back to those programs, and there are no forks.
 */
export function genre(kind, programs, { master = {}, house = {}, endless = null } = {}) {
  // (What has been written is asked for again at once, by the page and by who plays it.)
  const written = new Map(), more = (n) => { if (!written.has(n)) { if (written.size > 8) written.delete(written.keys().next().value); written.set(n, endless.write(n)); } return written.get(n); };
  // (How far away a fork is only he can say who runs the texts: until then its key is that of the song it is of.)
  const story = (seed, moves = 0) => {
    const n = Math.max(1, Number(/\d+/.exec(String(seed).split("/").at(-1))?.[0] ?? 1)) - 1, beyond = endless && n >= programs.length, it = beyond ? more(n - programs.length) : programs[n % programs.length], fork = beyond ? 0 : Math.floor(n / programs.length);
    // (Forked is what the changes have made: they are written for the keys that stand in the program.)
    const commits = history(it.code, it.commits).map((c) => ({ ...c, text: forked(c.text, fork, moves) })).map((c) => ({ ...c, hash: mark(`${c.text}/${c.bar}`).slice(-7).padStart(7, "0") }));
    return { title: it.title + (fork ? `, fork ${fork}` : ""), commits, fork };
  };
  const play = (rand) => {
    const as = story(rand.seed), moves = as.fork ? away(as.commits, house, as.fork) : 0;
    return told(kind, moves ? { ...story(rand.seed, moves), moves } : as, { master, house });
  };
  /** The same genre's desk under commits that somebody else has had his hand in: `{ title, commits }`. */
  const from = (what) => () => told(kind, what, { master, house });
  /** The number that comes after another: all programs once, no two alike together, and then all of them forked. */
  const round = order(programs), next = (n) => { const many = programs.length, i = round.indexOf((n - 1) % many) + 1, fork = Math.floor((n - 1) / many) + (i === many ? 1 : 0); return fork * many + round[i % many] + 1; };
  // (Of those without end one is drawn that is least like what somebody has just heard: `heard` are numbers, the last first.)
  const on = endless && { next: (n) => n + 1, fresh: (heard, chance) => programs.length + 1 + endless.fresh(heard.filter((n) => n > programs.length).map((n) => n - programs.length - 1), chance) };
  return Object.assign(play, { story, from, next, many: programs.length, programs, house, endless, ...on });
}

/** Commits, each `{ bars, bar, why, drop, text }`, as a song. One that is `unfinished` is seen and not run: what was there before it plays on. */
export function told(kind, { title, commits, moves = 0 }, { master, house }) {
  const sounds = begin(), all = [];
  for (const [k, c] of commits.entries()) {
    try { all.push({ ...c, k, ...(c.unfinished ? all.at(-1) && { names: all.at(-1).names, sites: [], hush: 0 } : run(c.text, `commit-${k + 1}`)) }); }
    catch (e) { throw Object.assign(e, { message: `${commits.length > 1 ? `"${c.why}", ` : ""}${e.row ? `row ${e.row}: ` : ""}${e.message}` }); }
  }
  /** Who plays in a text, each by his first name. */
  const voices = ({ names }) => { const seen = new Set(); return Object.entries(names).filter(([, x]) => x instanceof Voice && (x.notes || x.drums.length) && !seen.has(x) && seen.add(x)); };
  // Each instrument has a strip of its own: who is exchanged for another leaves his and it rings on.
  const players = {}, strips = new Map(), strip = (name, x) => {
    const key = JSON.stringify([name, x.who, x.args]);
    if (!strips.has(key)) { let own = name; for (let i = 2; own in players; i++) own = `${name}_${i}`; players[own] = player(x, house); strips.set(key, own); }
    return strips.get(key);
  };
  for (const c of all) for (const [name, x] of voices(c)) strip(name, x);
  const [{ names: first }] = all, { bpm = 120, key = "a minor", meter = 4 } = first, desked = (names, kind) => Object.values(names).find((x) => x?.desk === kind)?.is;
  const space = desked(first, "room"), delay = desked(first, "echo");
  const desk = { ...(space && { room: room({ over: 180, ...space }) }), ...(delay && { echo: echo({ ...delay, ...(space && { into: { room: -12 } }) }) }) };

  // How long each knob stands as it is: its t goes from 0 to 1 over just that.
  const standing = new Map();
  for (const c of all) for (const [name, x] of voices(c)) for (const [what, { how }] of x.knobs) {
    const id = `${name}.${what}`, is = typeof how === "function" ? JSON.stringify(points(how, 8)) : JSON.stringify(how), runs = standing.get(id) ?? standing.set(id, []).get(id), last = runs.at(-1);
    if (last?.is === is && last.to === c.bar) last.to = c.bar + c.bars; else runs.push({ is, from: c.bar, to: c.bar + c.bars });
  }

  // ---- What a page may light: places in each text, by the number a sound has ----
  const marks = [], known = new Map(), at = all.map(() => []), curves = [];
  const place = (k, mark) => {
    const { sites } = all[k], spot = (s) => { const site = sites[Array.isArray(s) ? s[0] : s]; if (!site) return null; const part = Array.isArray(s) ? site.parts?.[s[1]] : null; return part ?? [site.at, site.end]; }, input = (f, i) => { const x = sites[f]?.inputs?.[i]; return x ? [x.at, x.end] : null; };
    const { at, by, has } = placed(mark), is = { l: at.map(spot).filter(Boolean), c: by.map(spot).filter(Boolean), v: has.map(([f, i, v]) => { const p = input(f, i); return p && [...p, written(v)]; }).filter(Boolean) };
    if (mark.step) Object.assign(is, { s: mark.step, i: [input(mark.site, 0), input(mark.site, 1)] });
    const key = JSON.stringify(is);
    if (!known.has(key)) known.set(key, marks.push(is) - 1);
    return known.get(key);
  };
  const shows = (k, slot, now) => { if (slot >= 0 && now >= 0 && sounds[now]) at[k].push(slot, place(k, sounds[now])); };

  // ---- The sections ----
  let base = 0, beats = meter;
  /** What each voice plays, and since which bar. */
  const playing = new Map(), sections = [];
  for (const c of all) {
    const { names, bar, bars, k } = c, scene = {}, sweep = {}, move = {}, awake = new Set();
    // (Where a bar has other beats from here on all begins anew as well: a round of the old ones is none of the new.)
    const own = names.meter ?? 4;
    if (c.drop || own !== beats) { base = bar; beats = own; playing.clear(); }
    for (const [name, x] of voices(c)) {
      if (x.stopped) continue;
      const lane = strip(name, x), said = [];
      awake.add(name);
      if (x.drums.length) { const line = x.line(bar - base, bars); scene[lane] = line; if (!c.unfinished) for (const n of numbers(line)) shows(k, n, n); }
      else {
        const line = drawn(x, x.line(), said), is = JSON.stringify([x.who, x.args, print(line)]);
        let it = playing.get(name);
        if (it?.is !== is) {
          const round = ROUNDS.includes(line.len / beats), gone = round ? ((bar - base) * beats) % line.len : 0;
          it = { is, line: through(gone ? join(line.skip(gone), line.take(gone)) : line), numbers: numbers(line), from: round ? base : bar };
          playing.set(name, it);
        }
        scene[lane] = it.line;
        if (!c.unfinished) numbers(line).forEach((n, i) => shows(k, it.numbers[i], n));
        for (const { site, all: pts, long } of said) { const s = c.sites[site]; if (s) curves.push({ k, p: [s.at, s.end], t: s.inputs[0] && [s.inputs[0].at, s.inputs[0].end], a: it.from, n: long / beats, round: 1, y: thin(pts) }); }
      }
      for (const [what, { how, site }] of x.knobs) {
        const own = standing.get(`${name}.${what}`).find((r) => r.from <= bar && r.to > bar), long = own.to - own.from, many = Math.min(63, 2 * bars);
        const curve = typeof how === "function" ? points(how, Math.min(256, 8 * long)) : points(how, 1);
        const goes = curve.length > 1 ? Array.from({ length: many + 1 }, (_, i) => along(curve, (bar - own.from + (bars * i) / many) / long)) : curve;
        if (what === "filter") sweep[lane] = goes; else (move[lane] ??= {})[what] = goes;
        const s = c.sites[site];
        if (s) curves.push({ k, p: [s.at, s.end], t: s.inputs[0] && [s.inputs[0].at, s.inputs[0].end], a: own.from, n: long, y: thin(curve) });
      }
    }
    for (const name of playing.keys()) if (!awake.has(name)) playing.delete(name);
    const again = desked(names, "echo")?.again;
    if (delay && again !== undefined && again !== delay.again) (move.echo ??= {}).again = [again];
    sections.push({ name: c.why.slice(0, 40), bars, heat: names.heat ?? 0.7, key: names.key ?? key, pace: (names.bpm ?? bpm) / bpm, gap: c.hush, sweep, move, ...((names.meter ?? 4) !== 4 || meter !== 4 ? { meter: names.meter ?? 4 } : {}), ...scene });
  }
  return song({ title, kind, bpm, key, meter, players, master, light: JSON.stringify({ moves, marks, at, curves }), ...((space || delay) && { desk }) }, function* () { yield* sections; });
}
/** A curve with no more points than an eye needs. */
const thin = (all) => { const many = Math.min(48, all.length - 1); return Array.from({ length: many + 1 }, (_, i) => Math.round(100 * along(all, many ? i / many : 0)) / 100); };
