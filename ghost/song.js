// From a program and its commits to a song: every commit is a section, and its text is run and played as it stands. A line that a
// commit leaves as it was goes on through it, held notes and all; one that is changed comes in where the bar has got to.

import * as MAKERS from "../players/index.js";
import { echo, room, song, through } from "../music/index.js";
import { join, phrase } from "../music/phrase.js";
import { mark } from "../music/random.js";
import { asked as made_ } from "../players/dsp.js";
import { q } from "../music/time.js";
import { pitch, readKey, voiced } from "../music/song.js";
import { history } from "./commits.js";
import { DRAWN, Voice, amid, asked, begin, host, metred, placed, points, run, value } from "./kit.js";

/** An instrument as its code names it, on the desk its genre has. */
function player({ who, args }, house) {
  const own = { ...house[who], ...house[`${who} ${args[0]}`] }, last = args.at(-1), named = last && typeof last === "object" && !Array.isArray(last);
  return MAKERS[who](...(named ? args.slice(0, -1) : args), { ...own, ...(named && last) });
}

// ---- How high, and how low ----

/** Who sings, and how high he may (midi); who is a bass, and how low he may: 41 Hz. */
export const SINGS = new Set(["voice", "singer", "choir", "witch", "monks", "shout", "scream", "talkbox"]), BASSES = new Set(["sub808", "reese", "bass", "wobble", "contrabass"]), HIGHEST = 86, LOWEST = 28;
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

/** What a line comes to, whoever wrote it and wherever: two that sound the same are the same. */
const print = (line) => JSON.stringify([`${line.len}`, line.events], (name, x) => (name === "src" ? undefined : name === "tape" ? taped(x) : x));
/** A tape is told once, and is a number from then on: each of its pieces has all of it. */
const TAPES = new WeakMap(), KNOWN = new Map();
function taped(reel) {
  if (!TAPES.has(reel)) { const is = JSON.stringify(reel, (name, x) => (name === "src" ? undefined : x)); if (KNOWN.size > 500) KNOWN.clear(); if (!KNOWN.has(is)) KNOWN.set(is, `${KNOWN.size}/${is.length}`); TAPES.set(reel, KNOWN.get(is)); }
  return TAPES.get(reel);
}
/** The numbers of all that sounds of a line, and of what is on its tapes. */
const numbers = (line) => { const tapes = new Set(line.events.map((e) => e.tape).filter(Boolean)); return [...line.events, ...[...tapes].flatMap((t) => t.beat?.events ?? [])].map((e) => e.src?.from ?? -1); };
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
 * A genre: its programs, `{ title, code, commits }`, and its desk, `{ master, house }`; a program may bring its own, and how it looks (`look`, a name in looks.js). `story(seed)` is what a page shows: the commits, each with its whole text; no
 * text is run for it. Past the programs come the songs of who writes on without end, `endless` (what ghost/endless/endless.js gives); where there is nobody the same come round.
 */
export function genre(kind, programs, { master = {}, house = {}, endless = null } = {}) {
  // (What has been written is asked for again at once, by the page and by who plays it.)
  const written = new Map(), more = (n) => { if (!written.has(n)) { if (written.size > 8) written.delete(written.keys().next().value); written.set(n, endless.write(n)); } return written.get(n); };
  const program = (seed) => { const n = Math.max(1, Number(/\d+/.exec(String(seed).split("/").at(-1))?.[0] ?? 1)) - 1; return endless && n >= programs.length ? more(n - programs.length) : programs[n % programs.length]; };
  const story = (seed) => { const { title, look, code, commits } = program(seed); return { title, look, commits: history(code, commits).map((c) => ({ ...c, hash: mark(`${c.text}/${c.bar}`).slice(-7).padStart(7, "0") })) }; };
  const desk = (seed) => { const own = program(seed); return { master: own.master ?? master, house: own.house ?? house }; };
  const play = (rand) => told(kind, story(rand.seed), desk(rand.seed));
  /** A song that is there already, or that somebody has had his hand in: `{ title, commits, desk }`, with the `desk(seed)` of the one it is of. */
  const from = (what) => () => told(kind, what, what.desk);
  /** The number that comes after another; of songs without end one is drawn that is least like what somebody has just heard: `heard` are numbers, the last first. */
  const next = (n) => (endless ? n + 1 : (n % programs.length) + 1), fresh = endless && ((heard, chance) => programs.length + 1 + endless.fresh(heard.filter((n) => n > programs.length).map((n) => n - programs.length - 1), chance));
  return Object.assign(play, { story, desk, from, next, fresh, many: programs.length, programs, house, endless, usual: { master, house } });
}

/** The texts of a song run one after another in their one world: what each has come to, who has lived (`lives`), and how many beats it all was. */
export function gone(commits) {
  const sounds = begin(), all = [], lives = new Map();
  let time = 0, bar = 0, beats = null, anew = null;
  for (const [k, c] of commits.entries()) {
    // (What is only typed is not run: the text before it plays on.)
    const text = c.unfinished ? all.at(-1).text : c.text, meter = metred(text);
    // (Where a bar has other beats from here on all rounds begin anew: a round of the old ones is none of the new.)
    if (!anew || c.drop || c.anew || meter !== beats) anew = { time, bar };
    beats = meter;
    try { all.push({ ...c, bar, k, text, beats, anew, ...run(text, `commit-${k + 1}`, { time, bar, bars: c.bars, anew }, lives), ...(c.unfinished && { sites: [], sights: [], hush: 0 }) }); }
    catch (e) { throw Object.assign(e, { message: `${commits.length > 1 ? `"${c.why}", ` : ""}${e.row ? `row ${e.row}: ` : ""}${e.message}` }); }
    time += beats * c.bars; bar += c.bars;
  }
  return { sounds, all, lives, time };
}
/** What those who live do in a song, played out without a sound or a score: by each name his past, `[{ from, to, is }, ...]`, in beats of the song (`is` a step, `null`, or a drummer's strokes). `commits` are `{ bars, text, drop }`. */
export const lived = (commits) => Object.fromEntries([...gone(commits).lives].map(([name, { past }]) => [name, past.map(({ from, to, is }) => ({ from, to, is }))]));

/** Commits, each `{ bars, bar, why, drop, text }`, as a song. One that is `unfinished` is seen and not run: what was there before it plays on. */
export function told(kind, { title, commits, guest = null }, { master, house }) {
  host(guest);
  const { sounds, all, time } = gone(commits);
  /** Who plays in a text, each by his first name. */
  const voices = ({ names }) => { const seen = new Set(); return Object.entries(names).filter(([, x]) => x instanceof Voice && (x.notes || x.rule || x.stream || x.drums.length) && !seen.has(x) && seen.add(x)); };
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

  // ---- Who lives plays one line from where he came in, over all borders ----
  const lived = new Map();
  for (const c of all) for (const [name, x] of voices(c)) {
    if (!x.life || x.stopped) continue;
    const lane = strip(name, x), { time, bars, meter } = c.world, it = lived.get(lane) ?? lived.set(lane, { from: time, events: [], said: new Map() }).get(lane), said = [];
    amid(c.world, () => it.events.push(...drawn(x, phrase(x.played.map((e) => ({ ...e, at: e.at.minus(time) })), meter * bars), said).events.map((e) => ({ ...e, at: e.at.plus(time - it.from) }))));
    it.said.set(c.k, said);
  }
  for (const it of lived.values()) { const at = it.events.map((e) => Number(e.at)); it.line = through(phrase(it.events.map((e, i) => { const next = at.find((t) => t > at[i] + 1e-9); return e.hit || next === undefined || at[i] + Number(e.dur) <= next + 1e-9 ? e : { ...e, dur: q(next).minus(e.at) }; }), q(time).minus(it.from))); }
  /** The place in text `k` of what was written in text `j`. */
  const moved = (site, j, k) => { const a = all[j].sites[site]; return a && all[k].sites.findIndex((b) => b.kind === a.kind && all[k].text.slice(b.at, b.end) === all[j].text.slice(a.at, a.end)); };

  // How long each knob stands as it is: its t goes from 0 to 1 over just that.
  const standing = new Map();
  for (const c of all) for (const [name, x] of voices(c)) for (const [what, { how }] of x.knobs) amid(c.world, () => {
    const id = `${name}.${what}`, is = typeof how === "function" ? JSON.stringify(points(how, 8)) : JSON.stringify(how), runs = standing.get(id) ?? standing.set(id, []).get(id), last = runs.at(-1);
    if (last?.is === is && last.to === c.bar) last.to = c.bar + c.bars; else runs.push({ is, from: c.bar, to: c.bar + c.bars });
  });

  // ---- What a page may light: places in each text, by the number a sound has ----
  const marks = [], known = new Map(), at = all.map(() => []), curves = [], dials = [], trees = [], sights = [];
  const place = (k, mark) => {
    const { sites } = all[k], spot = (s) => { const site = sites[Array.isArray(s) ? s[0] : s]; if (!site) return null; const part = Array.isArray(s) ? site.parts?.[s[1]] : null; return part ?? [site.at, site.end]; }, input = (f, i) => { const x = sites[f]?.inputs?.[i]; return x ? [x.at, x.end] : null; };
    const { at, by, has, ears } = placed(mark), is = { l: at.map(spot).filter(Boolean), c: by.map(spot).filter(Boolean), v: has.map(([f, i, v]) => { const p = input(f, i); return p && [...p, value(v).slice(0, 24)]; }).concat([...ears].map(([i, is]) => spot(i) && [...spot(i), is === null ? "–" : typeof is === "object" ? Object.keys(is).filter((x) => is[x]).join(" ") || "–" : value(is)])).filter(Boolean) };
    if (mark.show && sites[mark.show[0]]) is.w = [sites[mark.show[0]].at, sites[mark.show[0]].end, mark.show[1], ...(mark.lives ? [mark.lives] : [])];
    if (mark.step) Object.assign(is, { s: mark.step, i: [input(mark.site, 0), input(mark.site, 1)] });
    const key = JSON.stringify(is);
    if (!known.has(key)) known.set(key, marks.push(is) - 1);
    return known.get(key);
  };
  const shown = all.map(() => new Set()), shows = (k, slot, now) => { if (slot >= 0 && now >= 0 && sounds[now] && !shown[k].has(slot)) { shown[k].add(slot); at[k].push(slot, place(k, sounds[now])); } };

  // ---- The sections ----
  /** What each voice plays, and since which bar; and what each drum does that goes by a line. */
  const playing = new Map(), struck = new Map(), sections = [];
  /** Who keeps a time of his own has a dial beside his name (`timed`, and in such a song any line that is no whole bars long): `a` and `n` the bar his round began at and how many it lasts, `w` his hours, `[how far round, turns]`. */
  let timely = false;
  const dial = (k, v, from, len, time, beats) => { if (time || !Number.isInteger(len / beats)) dials.push({ k, v, a: from, n: len / beats, w: time ? time.map(([t, x]) => [t / len, x / beats]) : [[0, 0], [1, 1]] }); };
  for (const c of all) amid(c.world, () => {
    const { names, bar, bars, k, beats, anew } = c, base = anew.bar, scene = {}, sweep = {}, move = {}, awake = new Set();
    if (base === bar) { playing.clear(); struck.clear(); }
    for (const [name, x] of voices(c)) {
      if (x.stopped) continue;
      const lane = strip(name, x), said = [];
      awake.add(name);
      if (x.life) {
        const it = lived.get(lane), { time, meter } = c.world;
        scene[lane] = it.line; said.push(...it.said.get(k));
        if (!c.unfinished) for (const e of it.line.events) {
          const from = Number(e.at) + it.from, n = e.src?.from ?? -1;
          if (from >= time + meter * bars || n < 0) continue;
          if (from >= time) shows(k, n, n);
          // (What is held from before is lit where it stands now.)
          else if (from + Number(e.dur) > time) { const j = all.findLastIndex((b) => b.world.time <= from), site = moved(sounds[n].site, j, k); if (site >= 0) at[k].push(n, place(k, { site })); }
        }
        for (const { site, all: pts } of said) { const s = c.sites[site]; if (s) curves.push({ k, p: [s.at, s.end], t: s.inputs[0] && [s.inputs[0].at, s.inputs[0].end], a: bar, n: bars, y: thin(pts) }); }
      } else if (x.drums.length || x.rule) {
        const line = x.line(bar - base, bars, (what, notes, len, time) => {
          const id = JSON.stringify([name, what, notes]), was = struck.get(id), from = was?.to === bar ? was.from : ROUNDS.includes(len / beats) ? base : bar;
          struck.set(id, { from, to: bar + bars });
          timely = true;
          if (notes.length > 1) dial(k, name, from, len, time, beats);
          return from - base;
        });
        scene[lane] = line;
        if (!c.unfinished) for (const n of numbers(line)) shows(k, n, n);
      }
      else {
        const line = drawn(x, x.line(), said), is = JSON.stringify([x.who, x.args, print(line)]);
        let it = playing.get(name);
        if (it?.is !== is) {
          const round = ROUNDS.includes(line.len / beats), gone = round ? ((bar - base) * beats) % line.len : 0;
          it = { is, line: through(gone ? join(line.skip(gone), line.take(gone)) : line), numbers: numbers(line), from: round ? base : bar };
          playing.set(name, it);
        }
        scene[lane] = it.line;
        const own = x.hours;
        timely ||= !!own;
        dial(k, name, it.from, Number(line.len), own, beats);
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
    // (Of all that was made by a function that calls itself what went deepest: it is the page's rooms.)
    const tree = voices(c).filter(([, x]) => !x.stopped).map(([, x]) => x.tree).filter(Boolean).reduce((a, b) => ((b?.rows.length ?? 0) > (a?.rows.length ?? 0) ? b : a), null);
    if (tree) trees.push({ k, a: base, n: tree.beats / beats, y: tree.rows.map((row) => row.map((x) => x.map((y) => Math.round(1e4 * y) / 1e4))) });
    for (const { site, fn, what } of c.sights) {
      const s = c.sites[site], many = (c.sites[fn]?.inputs?.length ?? what.length) > 1 ? 4 * beats : 1;
      if (s) sights.push({ k, p: [s.at, s.end], a: bar, s: many, v: Array.from({ length: many * bars }, (_, i) => { const own = bar - base + Math.floor(i / many), is = asked(anew.time + (beats * (own * many + (i % many))) / many, () => (many > 1 ? what(i % many, own) : what(own))); return Array.isArray(is) ? [String(is[0]), Number(is[1])] : String(is); }) });
    }
    const again = desked(names, "echo")?.again;
    if (delay && again !== undefined && again !== delay.again) (move.echo ??= {}).again = [again];
    sections.push({ name: c.why.slice(0, 40), bars, heat: names.heat ?? 0.7, key: names.key ?? key, pace: (names.bpm ?? bpm) / bpm, gap: c.hush, ...(c.gain && { gain: c.gain }), sweep, move, ...((names.meter ?? 4) !== 4 || meter !== 4 ? { meter: names.meter ?? 4 } : {}), ...scene });
  });
  return song({ title, kind, bpm, key, meter, players, master, light: JSON.stringify({ marks, at, curves, trees, sights, dials: timely ? dials : [], born: all.map((c) => c.born) }), ...((space || delay) && { desk }), ...(guest && { tail: 1.6 }) }, function* () { yield* sections; });
}
/** A curve with no more points than an eye needs. */
const thin = (all) => { const many = Math.min(48, all.length - 1); return Array.from({ length: many + 1 }, (_, i) => Math.round(100 * along(all, many ? i / many : 0)) / 100); };

// ---- For whoever plays it where the song is, and no text ever comes ----

/** Tapes of drums as plain numbers. */
const bare = (all) => { const known = new Map(); return all.map(({ src, ...e }) => { if (!e.tape || e.tape.song) return e; if (!known.has(e.tape)) { const { beat, player: _, ...more } = e.tape; known.set(e.tape, { ...more, beat: { len: Number(beat.len), events: beat.events.map(({ src, ...s }) => ({ ...s, at: Number(s.at), dur: Number(s.dur) })) } }); } return { ...e, tape: known.get(e.tape) }; }); };
/** A score, and who plays in it, as nothing but numbers and words. */
export const plain = (made, { light, ...score }) => ({ ...score, events: bare(score.events), who: Object.fromEntries(score.players.map((name) => { const { name: maker, given } = made_.get(made.players[name].make); return [name, [maker, given]]; })), master: made.master });
/** A section by what it is called and how hot it is: once somebody has typed into a song its bars lie elsewhere. */
export const called = (s) => `${s.heat} ${s.name}`;
/** That as the renderer takes it, `[score, song]`. `tape` is the song that was dropped; `trims` how many dB louder each player of it is than he was asked for, `top` and `loud` how much brighter and louder all of it, and `under` how much softer a section comes out (see engine/balance.js). */
export function staged(score, tape, { trims = {}, top = 0, loud = 0, under = null } = {}) {
  // (Behind his fader: a text that says how loud he is says it against how loud he was.)
  const players = Object.fromEntries(score.players.map((name) => { const [maker, given] = score.who[name]; if (!Object.hasOwn(MAKERS, maker) || ["player", "Poly"].includes(maker)) throw new TypeError(`nobody is called ${maker}`); const one = MAKERS[maker](...given); return [name, trims[name] ? { ...one, trim: one.trim + trims[name] } : one]; }));
  // (What somebody has typed is nobody we know: it is as loud as what it took the place of.)
  let by = 0; const sections = !under ? score.sections : score.sections.map((s) => { by = under[called(s)] ?? by; return by ? { ...s, gain: (s.gain ?? 0) + by } : s; });
  return [{ ...score, sections, tape }, { players, master: { ...score.master, top: (score.master?.top ?? 0) + top, loud: (score.master?.loud ?? 0) + loud } }];
}
