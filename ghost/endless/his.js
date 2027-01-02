// Somebody's own song, as those who write songs without end are dealt it: her tune, the chords under it, her key, a tempo of hers, and the bars in which she is heard herself. A generator asks for these where it would
// else have drawn them (`hers()`); all else in it stays as it is. So the bass that guesses guesses her next note, and the tune that sorts itself is her hook.

import { SCALES } from "../../ear/listen.js";
import * as MAKERS from "../../players/index.js";
import { GENRES } from "../guest/genres.js";
import { tempi } from "../guest/plan.js";
import { mark, random } from "../../music/random.js";
import { WIDE, num, wrapped } from "./deal.js";

/** Who can go across her beat: three against two or four, `threes` in bars of three, so that a bar of hers is two of ours, or one; `fours` in bars of four, where the bass stands on one note. And how often her own syllables have the tune, if not in six of ten. */
const WAYS = { trap: {}, "witch-house": { threes: true }, dubstep: { fours: true }, "black-metal": { threes: true }, breakcore: { threes: true, wild: 1 / 6, mouth: 0.3 } };
/**
 * How loud she is, and how much softer the others are beside her than without her, in dB, `[in a blow, where it is cool]`: who has a tune of his own, who strikes, and who has the bass. `sings`: her voice by itself over that; `lows`: under how many Hz her band is silent in a blow. (Measured by how much of a remix is surely hers: a song is known by its band more than by its voice, and a
 * filtered break covers a whole band.)
 */
const BESIDE = {
  trap: { her: [7, 2], lows: 150, tunes: [-8, -11], drums: [0, -6], bass: [-1, -6] }, "witch-house": { her: [6, 2], sings: [1, 0], tunes: [-8, -11], drums: [0, -7], bass: [-3, -6] }, dubstep: { her: [3, -1], tunes: [-8, -10], drums: [0, -6], bass: [0, -5] },
  "black-metal": { her: [4, 0], tunes: [-4, -8], drums: [-1, -7], bass: [-2, -5] }, breakcore: { her: [7, 1], sings: [3], lows: 70, tunes: [-12, -12], drums: [2, -10], bass: [-5, -8] },
};
const PLAYERS = new Set(Object.keys(MAKERS));
const TONES = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"], mod = (x, n) => ((x % n) + n) % n;
/** The longest text with her in it, in rows; and the most seconds there may be, before she comes again in the middle. */
const ROWS = 58, LONGEST = 200;

/** The song that is being written from, or nothing. (A song is written at one go: nobody else is at it meanwhile.) */
let own = null;
export const hers = () => own;
/** Has `f` write from a song, `{ heard, who }` as ear/guest.js gives it, in a genre. */
export function from(song, genre, rand, n, f) { const was = own; own = song && dealt(song, genre, rand, random(`${genre}/${n}/wild`)()); try { return f(); } finally { own = was; } }

/**
 * A tempo of that genre at which she is as she was sung: `{ bpm, each, up, meter }`. All there are, and how far she may be moved, `tempi` of plan.js says. Who cannot go across her beat takes the nearest that is straight; if there is none the genre gives way, and not she. `luck`, 0 to 1, is thrown once for a song and not for each of its drafts: the few who have her far faster are few.
 */
export function paced(heard, genre, rand = null, luck = 1) {
  const { threes, fours, wild = 0 } = WAYS[genre], own = GENRES[genre], [low, high] = own.range;
  const fit = (all) => all.filter((x) => x.each < 4 && x.each > 1 / 4).flatMap(({ bpm, each, up, off }) => (Number.isInteger(Math.log2(each)) ? [{ bpm, each, up, meter: 4, off }] : threes && [3 / 2, 3 / 4].includes(each) ? [{ bpm, each, up, meter: 3, off }] : fours ? [{ bpm, each, up, meter: 4, off }] : []));
  let all = luck < wild ? fit(tempi(heard, own, true)) : [];
  for (let wide = 1; !all.length; wide += 0.05) all = fit(tempi(heard, { ...own, range: [low / wide, high * wide] }));
  const near = all.filter((x) => x.off <= all[0].off + 1), { off, ...it } = rand ? rand.pick(near) : near[0];
  return it;
}

/** How much of so many beats she sings, 0 to 1. */
const singing = ({ heard: { voice } }, from, beats) => voice.reduce((n, [a, b]) => n + Math.max(0, Math.min(from + beats, a + b) - Math.max(from, a)), 0) / beats;

/** Her tune over so many beats of ours from one of her beats on, as `[[step, beats], ...]`: on the grid, no rests (each note is held to the next), and no more notes than `most`, the weightiest of them. */
function taleOf(who, from, beats, each, { most = 14, grid = 1 / 4 } = {}) {
  const end = from + beats / each, put = (x) => Math.round(x / grid) * grid;
  let all = who.heard.voice.filter(([a, , d]) => a >= from - 0.1 && a < end - 0.1 && d !== null).map(([a, b, d]) => ({ at: put((a - from) * each), long: b * each, d }));
  all = all.filter((e, i) => e.at < beats && !all.some((o, k) => k < i && o.at === e.at));
  if (!all.length) return [];
  const weight = (e) => 0.6 * Math.min(2, e.long) + (e.at % 4 === 0 ? 1.2 : e.at % 2 === 0 ? 0.7 : e.at % 1 === 0 ? 0.45 : e.at % 0.5 === 0 ? 0.15 : 0);
  if (all.length > most) { const least = all.map(weight).sort((a, b) => b - a)[most - 1]; all = all.filter((e) => weight(e) >= least).slice(0, most); }
  // (A tale begins with its first note, if she comes in late: who listens would not know how long she is silent.)
  const by = 7 * Math.round((6 - all.reduce((s, e) => s + e.d, 0) / all.length) / 7);
  all[0].at = 0;
  return all.map((e, i) => { let d = e.d + by; while (d > 13) d -= 7; while (d < 1) d += 7; return [d, (all[i + 1]?.at ?? beats) - e.at]; });
}

/** All that is dealt of a song in a genre. (While her voice is only guessed at, `how` is not "net": then she is no instrument, and is never left alone. What was taken for her may be silence once she is known.) */
function dealt({ heard, who, how = "net" }, genre, rand, luck) {
  const { bpm, each, up, meter } = paced(heard, genre, rand, luck), { mode } = heard.key, tonic = mod(heard.key.tonic + up, 12), tone = TONES[tonic], four = (4 * meter) / each, hook = who.places.hook, beat = (bar) => 4 * (bar - 1), sings = heard.somebody > 0.35;
  // (Of the halves of the hook the one in which there is more of a tune.)
  const much = (bar) => { const all = who.heard.voice.filter(([a]) => a >= beat(bar) && a < beat(bar) + four); return singing(who, beat(bar), four) + 0.12 * Math.min(6, new Set(all.map(([, , d]) => d)).size); };
  const half = hook + four / 4, best = half + four / 4 <= who.bars + 1 && much(half) > much(hook) + 0.25 ? half : hook;
  const deal = {
    // (As those who write know a song: its key is the one it is lifted to.)
    his: { tonic, mode, meter }, who, genre, bpm, each, up, meter, speed: bpm / (heard.bpm * each), tone, mode, key: `${tone} ${mode}`, hook: best, sings, known: how === "net",
    /** How loud so many of her bars are against the loudest of her song, dB. */
    loud: (bar, many) => { const all = (heard.each ?? []).slice(Math.floor(bar - 1), Math.ceil(bar - 1 + many)); return all.length ? Math.min(0, all.reduce((n, x) => n + (x.loud ?? 0), 0) / all.length) : 0; },
    get way() { return [0, 1, 2, 3].map((b) => who.chords[mod(Math.floor(best - 1 + (b * meter) / 4 / this.each + 1e-6), who.chords.length)]); },
    /** Half as fast, for who walks. */
    slowed() { this.bpm = Math.round(50 * this.bpm) / 100; this.each /= 2; return this; },
    /** Whether she is an instrument here, or is heard whole beside one that plays her tune. */
    mouth: sings && how === "net" && who.tuned !== false && much(best) > 0.7 && !(each % 1 && each !== 1 / 2 && meter === 4) && rand.chance(WAYS[genre].mouth ?? 0.6),
    tale(beats = 4 * meter, more = {}) { const all = taleOf(who, beat(best), beats, this.each, more); return all.length > 3 ? all : taleOf(who, beat(who.places.verse), beats, this.each, more); },
    /** Of holes, `[from, to]` in beats of a bar of ours, one of those with the fewest words of hers in four bars. */
    holes(all, r) { const words = (h) => who.words[mod(Math.round(8 * (best - 1) + h / this.each), who.words.length)] ?? 0, much = all.map(([a, z]) => { let n = 0; for (let bar = 0; bar < 4; bar++) for (let h = 2 * a; h < 2 * z; h++) n += words(8 * bar + h); return n / (z - a); }), least = Math.min(...much); return r.pick(all.filter((_, i) => much[i] <= least + 0.3)); },
    /** The weightiest notes of four bars of her, so many, each between 1 and 8: for who has a place for just so many. */
    bones(many, r) { const all = this.tale(4 * meter, { most: many + r.int(0, 3) }).map(([d]) => (d > 8 ? d - 7 : d)), from = r.int(0, Math.max(0, all.length - many)); return all.length ? Array.from({ length: many }, (_, i) => all[(from + i) % all.length]) : null; },
  };
  return deal;
}

// ---- What a generator is given in the place of a motif of its own ----

/** Her tune as a motif (see tune.js): a function of where it goes, and of which half of it. Two bars a half, as she sings them; somebody asks for both, one after the other. */
export function motifOf(deal, rand, { name, meter }) {
  const all = deal.tale(4 * meter, { most: rand.int(10, 15), grid: [4 / 3, 2 / 3].includes(deal.each) ? rand.pick(1 / 3, 2 / 3) : [3 / 2, 3 / 4].includes(deal.each) ? rand.pick(3 / 8, 3 / 4) : rand.pick(1 / 4, 1 / 4, 1 / 2) });
  if (all.length < 4) return null;
  const halves = [[], []], middle = 2 * meter; let at = 0;
  for (const [d, b] of all) { const k = at >= middle - 1e-9 ? 1 : 0, here = k ? b : Math.min(b, middle - at); halves[k].push([d, here]); if (here < b) halves[1].push([d, b - here]); at += b; }
  const [to, half] = [rand.pick("from", "start", "high"), rand.pick("half", "then", "again")], first = halves.map((h) => h[0][0]), cells = halves.map((h, k) => h.map(([d, b]) => [d - first[k], b]));
  return {
    kind: "his", his: true, name, inputs: [[to, first[0]], [half, 0]], goes: 0, moves: 0, even: false, bars: 2, y: 0.9, calls: [[first[0]], [first[1], 1]], head: `(${to} = ${first[0]}, ${half} = 0)`, turned: null,
    notes: (from = first[0], k = 0) => cells[k].map(([d, b]) => [from + d, b]),
    rows: (called) => `const ${called} = (${to} = ${first[0]}, ${half} = 0) => [\n${cells.map((h, k) => wrapped("  [", h.map(([d, b]) => `[${d}, ${num(b)}]`), k ? "]" : "],", 3)).join("\n")}\n][${half}].map(([n, b]) => [${to} + n, b])`,
  };
}

// ---- The song itself, in the program ----

const short = (x) => String(Math.round(x * 1000) / 1000);
/** So many fours of our beats of her, `gone` fours after one of hers, round and round after `span`: what `.play` is given. */
function runs(deal, bar, gone, bars, span) {
  const out = [], hook = bar === deal.who.places.hook; let at = gone % span;
  for (let left = bars; left > 1e-6;) { const n = Math.min(left, span - at); out.push(hook ? `song.hook(${short(at)}, ${short(n)})` : `song.bar(${short(bar + at / deal.each)}, ${short(n)})`); left -= n; at = 0; }
  return wrapped("  .play(", out, ")");
}
/** A program's text with rows more: at its head, and a player behind all others (but before who is silenced). */
function with_(text, block) {
  const rows = text.split("\n"); let k = rows.length;
  while (k > 0 && (/^\w+\.stop\(\)$|^hush\(/.test(rows[k - 1]) || !rows[k - 1])) k--;
  return block ? [...rows.slice(0, k), "", ...block.split("\n"), ...(k < rows.length ? ["", ...rows.slice(k).filter((r, i) => r || i)] : [])].join("\n") : text;
}
/** Who has the bass; and what is hers, or is nobody. */
const BASS = new Set(["sub808", "reese", "wobble", "bass"]), HERS = new Set(["room", "echo", "words"]);
/** A text in which whoever has a tune or a chord of his own is `tunes` dB softer, who strikes `drums` and who has the bass `bass`: they go on, and the others hear them as before. Two tunes at once are neither. */
function hushed(text, tunes, drums, bass, words = 0) {
  const rows = text.split("\n"), out = [];
  for (let i = 0; i < rows.length;) {
    const [, name, maker] = /^(?:const (\w+) = )?(\w+)[.(]/.exec(rows[i]) ?? [], from = i++;
    while (i < rows.length && /^[\s)]/.test(rows[i])) i++;
    const block = rows.slice(from, i), by = name && maker === "words" ? words : !name || HERS.has(maker) || !PLAYERS.has(maker) ? 0 : maker === "drums" ? drums : BASS.has(maker) ? bass : tunes;
    if (!by) { out.push(...block); continue; }
    const said = /\.level\((-?[\d.]+)\)/.exec(block.join("\n")), more = `.level(${Number(((said ? Number(said[1]) : 0) + by).toFixed(1))})`;
    if (said) { out.push(...block.flatMap((r) => { const row = r.replace(said[0], more); return row.length <= WIDE ? [row] : [r.replace(said[0], ""), `  ${more}`]; })); continue; }
    while (block.length && !block.at(-1).trim()) { block.pop(); i--; }
    if (block.at(-1).length + more.length <= WIDE) block[block.length - 1] += more; else block.push(`  ${more}`);
    out.push(...block);
  }
  return out.join("\n");
}
/** Where else in her song she may be listened to while somebody plays: bars that stand on the same chords as ours, where she sings and where her song is not too quiet to be heard; the best first, and none near another. */
function others({ who, hook, each, way, sings, meter, loud }) {
  const own = (2 * meter) / each, all = [], { verse, other } = who.places;
  for (let b = 1; b + own <= who.bars + 1; b++) {
    let fits = 0; for (let k = 0; k < 8; k++) if (who.chords[Math.floor(b - 1 + (k * meter) / 4 / each + 1e-6)] === way[k % 4]) fits++;
    all.push({ b, y: (1.2 * fits) / 8 + (sings ? 1 : 0.2) * singing(who, 4 * (b - 1), 4 * own) + ([verse, other].includes(b) ? 0.25 : 0) + (b % 4 === hook % 4 ? 0.15 : 0) + 0.06 * Math.max(-15, loud(b, own)) });
  }
  const out = [];
  for (const { b } of all.sort((p, q) => q.y - p.y)) if (Math.abs(b - hook) >= own / 2 && out.every((o) => Math.abs(o - b) >= own / 2)) out.push(b);
  return out.length ? out.slice(0, 4) : [hook];
}

/** Somebody who speaks into the gaps of another: a note of his phrase each half beat, for as long as the other has begun none for a beat. */
function answers({ who: [kind, more, octave, , , , { level }], phrase }, her, free, rings) {
  const chime = free("chime", "glint", "spark");
  return `const says = [${phrase.join(", ")}]\nfunction* answers(i = 0) { for (;;) yield [\n  ${her}.since() < 1 ? rest : says[i++ % ${phrase.length}], 1/2] }\nconst ${chime} = ${kind}(${more ? `${more}, ` : ""}{ octave: ${Math.min(5, octave)}, level: ${level - 3} })\n  .play(answers())${rings ? ".echo(-12)" : ""}`;
}

/**
 * A finished song with hers in it: `commits` are `{ bars, text, what, drop }`. She is heard before anybody else is, and then goes on, uncut, while the others come in, up to the blow; there it is her hook; and after it she
 * is somewhere else in her song, and goes on again. Where she is an instrument and plays, her own band is under her, and after the first blow all of her is heard for eight bars. Of a song that nobody sings all but its drums is
 * heard in her place.
 */
export function joined(s, deal, rand) {
  const { who, hook, sings, known, genre } = deal, { meter } = deal, out = [], texts = s.commits.map((c) => c.text).join("\n"), free = (...names) => names.find((x) => !new RegExp(`\\b${x}\\b`).test(texts)) ?? names[0];
  const [whole, band, she] = [free("all", "record", "original"), free("band", "others", "behind"), free("lead", "voice_", "melody")], per = (text) => Number(/^const meter = (\d+)/m.exec(text)?.[1] ?? 4), long = (text) => text.split("\n").length;
  // (What goes round is whole bars of hers and of ours: eight of hers, or four where they are long here.)
  const turns = deal.each >= 2 ? 4 : deal.each === 3 / 2 && meter === 3 ? 4 : deal.each === 4 / 3 ? 6 : deal.each === 2 / 3 ? 12 : deal.each <= 1 / 2 ? 16 : 8, span = (hook + turns <= who.bars + 1 ? turns : turns / 2) * deal.each, left = others(deal), elsewhere = () => { const b = left.shift(); left.push(b); return b; };
  /** Where she is in her song: one of her bars, and how many fours of our beats she has gone on since; round again after `span`, if at all. */
  let place = { bar: elsewhere(), gone: 0, span: Infinity };
  /** She goes on; where her song ends she begins again. */
  const gone = (bars) => { place.gone += bars; if (place.span === Infinity && place.bar + (place.gone + 8) / deal.each > who.bars + 1) place = { bar: elsewhere(), gone: 0, span: Infinity }; };
  // (Alone she is in her own key and at her own pace, whatever becomes of her after that.)
  const alone = (c, bars, heat, part, tail = "") => {
    const rows = c.text.split("\n"), head = [rows[0], `const bpm = ${deal.bpm}`, `const key = "${deal.key}"`, ...(meter !== 4 ? [`const meter = ${meter}`] : []), `const heat = ${heat}`, ...rows.filter((r) => /^const (hall|delay) = /.test(r))];
    out.push({ ...c, bars, drop: false, anew: false, unfinished: false, heat, text: `${head.join("\n")}\n\nconst ${whole} = song.${part}\n${runs(deal, place.bar, place.gone, (bars * meter) / 4, place.span)}${tail}` }); gone((bars * meter) / 4);
  };
  // (Her opening comes to what is there: where all of it would be too long the longest stretches are shorter, but for the blows. And what is meant as a meeting, and not as a blow, is none: there all only begin anew.)
  const heatOf = (c) => Number(/^const heat = ([\d.]+)/m.exec(c.text)?.[1] ?? 0.7), all = s.commits.map((c) => (c.drop && heatOf(c) < 0.7 ? { ...c, drop: false, anew: true } : { ...c })), seconds = (c) => (c.bars * per(c.text) * 60) / Number(/^const bpm = ([\d.]+)/m.exec(c.text)?.[1] ?? deal.bpm), sum = () => all.reduce((n, c) => n + seconds(c), 0);
  const opens = deal.bpm >= 100 ? 8 : 4, again = deal.mouth ? 8 : 4, opening = (opens * 60 * meter) / deal.bpm, more = (again * 60 * meter) / deal.bpm;
  for (let i = 0; i < 60 && sum() + opening + (deal.mouth ? more : 0) > LONGEST; i++) { const c = all.filter((c) => !c.drop && !c.unfinished && c.bars >= 4).sort((a, b) => seconds(b) - seconds(a))[0]; if (!c) break; c.bars -= c.bars >= 8 ? 4 : 2; }
  const comes = deal.mouth || sum() + opening + more < LONGEST + 10;
  // ---- Before anything is done to it ----
  alone(all[0], opens, 0.5, "all", "\n  .filter(t => 0.3 + 0.6 * t).level(-8)");
  const drops = all.filter((c) => c.drop).length;
  let blows = 0, middle = false, hot = 0;
  for (const [i, c0] of all.entries()) {
    const at = Number(/^const heat = ([\d.]+)/m.exec(c0.text)?.[1] ?? 1) < 0.7 ? 1 : 0, { her, sings: alone_, lows, tunes, drums: strikes, bass } = BESIDE[genre], over = (loud, at) => alone_?.[loud || !at ? 0 : 1], c = c0.unfinished ? c0 : { ...c0, text: hushed(c0.text, tunes[at], strikes[at], bass[at]) };
    if (c.unfinished) { out.push(c); continue; }
    const heat = heatOf(c), still = /^hush\(/m.test(c.text), bars = (c.bars * per(c.text)) / 4, loud = c.drop || (hot && heat >= hot - 0.12);
    if (c.drop) { blows++; hot = heat; place = { bar: hook, gone: 0, span }; } else if (hot && !loud) { hot = 0; place = { bar: elsewhere(), gone: 0, span: Infinity }; }
    // ---- In the middle it is itself again ----
    if (!middle && comes && i && blows >= (deal.mouth ? 1 : Math.max(1, Math.floor(drops / 2))) && !loud && !still) { middle = true; alone(c, again, 0.45, deal.mouth ? "all" : rand.pick("all", "all", "groove"), "\n  .level(-8)"); }
    const mouths = [...c.text.matchAll(/^const (\w+) = words\(/gm)].some(([, name]) => !new RegExp(`^${name}\\.stop\\(\\)`, "m").test(c.text)), now = sings && singing(who, 4 * (place.bar - 1 + (place.gone % place.span) / deal.each), (4 * bars) / deal.each) > 0.15;
    const player = (name, part, at, level) => { const head = `const ${name} = song.${loud && lows && part !== "voice" ? `tape("${part}", { cut: ${lows} })` : part}`, plays = runs(deal, at.bar, at.gone, bars, at.span), one = head + plays.trim(), rows = plays.includes("\n") || one.length > WIDE ? [head, plays] : [one], how = level ? `.level(${level})` : ""; return rows.length < 2 && one.length + how.length <= WIDE ? [one + how] : [...rows, ...(how ? [`  ${how}`] : [])]; };
    // (Who is to know a song has to hear it as it is: voice and band together, and no softer than who plays beside them. A tape does not play softer because the others do: so it is told to, a little, where it is cool.)
    const level = loud || !at ? her[0] : her[1] - Math.round(4 * Math.max(0, 0.5 - heat));
    const low = (level, part = "groove", at = place) => player(band, part, at, level);
    // (Where her syllables have the tune her band is under them, where that tune is from; everywhere else she is there herself.)
    // (In the last blow she sings her hook herself, whole, and her syllables are only just there.)
    const herself = loud && mouths && blows === drops && place.gone < span;
    const ways = still && !loud && heat < 0.9 ? [] : herself ? [low(level)] : mouths ? [low(level, "bed", loud ? place : { bar: hook, gone: place.gone, span })] : known && now && over(loud, at) !== undefined ? [[...low(level), "", ...player(she, "voice", place, over(loud, at))], low(level)] : [low(level)];
    // (A text that is long already has its players closer together: each empty row less is one for somebody.)
    const bell = loud && mouths && deal.bell ? answers(deal.bell, /^const (\w+) = words\(/m.exec(c.text)[1], free, /^const delay = /m.test(c.text)) : null, close = (text) => text.replace(/\n\n+/g, "\n"), own_ = herself ? hushed(c.text, 0, 0, 0, -16) : c.text, base = long(own_) + (bell ? long(bell) + 6 : ways.length ? 4 : 0) > ROWS ? close(own_) : own_;
    const room = (rows) => long(base) + 1 + long(rows.join("\n")) <= ROWS, own = ways.find(room) ?? (!mouths || heat >= 0.9 ? ways.at(-1)?.filter((r) => !r.startsWith("  .level")) : null);
    let text = with_(base, own?.join("\n"));
    // ---- Who would have played the tune: a phrase of his own, an octave over her, as soon as she holds a note or is silent ----
    if (bell) { const more = with_(text, bell); text = long(more) <= ROWS + 2 ? more : long(close(more)) <= ROWS + 2 ? close(more) : text; }
    if (long(text) > ROWS + 2) text = close(text);
    out.push({ ...c, text });
    gone(bars);
  }
  return out;
}
export const MOUTH = (octave = 4, more = []) => ["words", "", octave, 45, 90, ...more];

/** Where in the songs without end a song's first remix lies: two songs have not the same. (It goes by what is known before her voice is told from the band, so that a remix is the same once that is done.) */
export const firstOf = ({ heard, who }) => [...mark(JSON.stringify([heard.bpm.toFixed(1), heard.key.tonic, heard.key.mode, who.bars]))].reduce((x, c) => (x * 31 + c.charCodeAt(0)) % 899000, 7);
