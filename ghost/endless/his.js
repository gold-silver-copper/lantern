// Somebody's own song, as those who write songs without end are dealt it: the tune as she sings it, the chords under it, the key, a tempo near hers, and the bars in which it is itself. A generator asks for
// these where it would else have drawn them; all else in it stays as it is. What comes out is a program in which the 808, the break, the walkers and the clocks have her to listen to.

import { NAMES, SCALES } from "../../hear/chords.js";
import { num, wrapped } from "./deal.js";

/** How fast each genre goes, and how far a song may be bent for it (times): further than that the genre gives way, and not the singer. */
const PACES = { trap: [112, 184], "witch-house": [84, 145], dubstep: [122, 178], "black-metal": [120, 212], breakcore: [150, 212] }, BENDS = 1.07;
/** Those that can go in three. */
const THREES = new Set(["witch-house", "black-metal", "breakcore"]);
/** The longest text with her in it, in rows. */
const ROWS = 58;
/** The most seconds a remix has, if she is to come again in the middle. */
const LONGEST = 222;
const mod = (x, n) => ((x % n) + n) % n, TONES = NAMES.map((x) => x.toLowerCase());

/** The song that is being written from, or nothing. (A song is written at one go: nobody else is at it meanwhile.) */
let own = null;
export const hers = () => own;
/** Has `f` write from a song (`his`, what hear/on.js knows of it) in a genre. */
export function from(his, genre, rand, f) { const was = own; own = his && dealt(his, genre, rand); try { return f(); } finally { own = was; } }

/**
 * A tempo of that genre near hers, `{ bpm, each, meter }`: `each` is how many beats of ours one of hers lasts. A song in three is in three here too, where the genre can, or a bar of its three is a bar of our four. And
 * where neither once nor twice her pace will do, breakcore goes three against her two: a bar of hers is two bars of three.
 */
export function paced(his, genre) {
  const [lo, hi] = PACES[genre], three = his.meter === 3, own = three && THREES.has(genre), meter = own ? 3 : 4;
  const ways = (three && !own ? [4 / 3, 8 / 3, 2 / 3] : [1, 2, 1 / 2]).map((each) => ({ each, meter })).concat(genre === "breakcore" && !three ? [{ each: 3 / 2, meter: 3 }] : []);
  const all = ways.map((way, i) => { const is = his.bpm * way.each, to = Math.min(hi, Math.max(lo, is)); return { ...way, is, to, off: Math.abs(Math.log2(to / is)) + (i === 3 ? 0.03 : 0) }; }), { each, is, to, meter: beats } = all.reduce((a, b) => (b.off < a.off - 1e-9 ? b : a));
  return { each, meter: beats, bpm: Math.round(Math.min(is * BENDS, Math.max(is / BENDS, to))) };
}

/** A pitch as a step of the key, 1 the tonic; what is not in the key is the step next to it. */
function stepOf(midi, tonic, scale) { const x = midi - tonic, pc = mod(Math.round(x), 12), oct = Math.floor(Math.round(x) / 12); let k = 0; scale.forEach((s, i) => { if (Math.abs(s - pc) < Math.abs(scale[k] - pc)) k = i; }); return 7 * oct + k + 1; }

/** Her tune over so many beats of ours from one of her beats on, as `[[step, beats], ...]`: on the grid, no rests (each note is held to the next), and no more notes than `most`, the weightiest of them. */
function taleOf(his, from, beats, each, { most = 14, grid = 1 / 4 } = {}) {
  const scale = SCALES[his.mode], end = from + beats / each, put = (x) => Math.round(x / grid) * grid;
  let all = his.tune.filter((e) => e.from >= from - 0.1 && e.from < end - 0.1).map((e) => ({ at: put((e.from - from) * each), long: e.long * each, midi: e.midi, sure: e.sure }));
  all = all.filter((e, i) => e.at < beats && !all.some((o, k) => k < i && o.at === e.at));
  if (!all.length) return [];
  const weight = (e) => 0.6 * Math.min(2, e.long) + (e.at % 4 === 0 ? 1.2 : e.at % 2 === 0 ? 0.7 : e.at % 1 === 0 ? 0.45 : e.at % 0.5 === 0 ? 0.15 : 0) + 0.5 * e.sure;
  if (all.length > most) { const least = all.map(weight).sort((a, b) => b - a)[most - 1]; all = all.filter((e) => weight(e) >= least).slice(0, most); }
  // (A tale begins with its first note, if she comes in late: who listens would not know how long she is silent.)
  const middle = all.reduce((s, e) => s + e.midi, 0) / all.length, tonic = his.tonic + 12 * Math.round((middle - 7 - his.tonic) / 12 - 0.15);
  all[0].at = 0;
  return all.map((e, i) => { let d = stepOf(e.midi, tonic, scale); while (d > 13) d -= 7; while (d < 1) d += 7; return [d, (all[i + 1]?.at ?? beats) - e.at]; });
}
/** The roots of four bars of ours, as steps of the key. */
function wayOf(his, from, each, meter = 4) {
  const scale = SCALES[his.mode];
  return [0, 1, 2, 3].map((bar) => {
    const much = new Map();
    for (let b = Math.round(from + (meter * bar) / each), end = Math.round(from + (meter * (bar + 1)) / each); b < Math.max(end, b + 1) && b < end; b++) { const c = his.chords[b]; if (c) much.set(c[0], (much.get(c[0]) ?? 0) + 0.3 + c[2]); }
    const [root] = [...much].sort((a, b) => b[1] - a[1])[0] ?? [his.tonic];
    return mod(stepOf(root + 12, his.tonic, scale) - 1, 7) + 1;
  });
}

/** All that is dealt of a song in a genre. `places` are bars of hers, `whole(name)` how the song's own rows are written. */
export function dealt(his, genre, rand) {
  const { bpm, each, meter } = paced(his, genre), hook = his.places.hook, four = (4 * meter) / each, tone = TONES[his.tonic], key = `${tone} ${his.mode}`;
  // (Of the halves of the hook, and of it sung another time, the one of whose tune one is surest.)
  const sure = (from) => { const all = his.tune.filter((e) => e.from >= from && e.from < from + four); return all.length ? all.reduce((s, e) => s + e.sure * e.long, 0) / (four * 0.8) + Math.min(1, new Set(all.map((e) => e.midi)).size / 5) * 0.4 : 0; };
  const starts = [hook.beat, hook.beat + four, his.places.again.beat].filter((b, i) => i === 0 || b + four <= his.beats), best = starts.reduce((a, b) => (sure(b) > sure(a) + 0.15 ? b : a));
  const known = sure(best), verse = his.places.verse.beat;
  return {
    his, genre, bpm, each, meter, key, tone, mode: his.mode, known, hook: best, measure: his.meter,
    get way() { return wayOf(his, best, this.each, meter); },
    /** Half as fast, for who walks. */
    slowed() { this.bpm = Math.round(this.bpm / 2); this.each /= 2; return this; },
    /** Whether she is an instrument here, or is heard whole beside one that plays her tune. */
    mouth: known > 0.45 && his.tune.length > 12 && rand.chance(his.sung ? 0.72 : 0.5),
    tale(beats = 4 * meter, more = {}) { const all = taleOf(his, best, beats, this.each, more); return all.length > 3 ? all : taleOf(his, verse, beats, this.each, more); },
    /** The weightiest notes of four bars of her, so many, each between 1 and 8: for who has a place for just so many. */
    bones(many, r) { const all = this.tale(4 * meter, { most: many + r.int(0, 3) }).map(([d]) => (d > 8 ? d - 7 : d)), from = r.int(0, Math.max(0, all.length - many)); return all.length ? Array.from({ length: many }, (_, i) => all[(from + i) % all.length]) : null; },
  };
}

// ---- What a generator is given in the place of a motif of its own ----

/** Her tune as a motif (see tune.js): a function of where it goes, and of which half of it. Two bars a half, as she sings them; somebody asks for both, one after the other. */
export function motifOf(deal, rand, { name, meter }) {
  const all = deal.tale(4 * meter, { most: rand.int(10, 15), grid: deal.each === 3 / 2 ? rand.pick(3 / 8, 3 / 4) : rand.pick(1 / 4, 1 / 4, 1 / 2) });
  if (all.length < 4) return null;
  const halves = [[], []], middle = 2 * meter; let at = 0;
  for (const [d, b] of all) { const k = at >= middle - 1e-9 ? 1 : 0, here = k ? b : Math.min(b, middle - at); halves[k].push([d, here]); if (here < b) halves[1].push([d, b - here]); at += b; }
  const [to, half] = [rand.pick("from", "start", "high"), rand.pick("half", "then", "again")], first = halves.map((h) => h[0][0]), cells = halves.map((h, k) => h.map(([d, b]) => [d - first[k], b]));
  return {
    kind: "his", his: true, name, inputs: [[to, first[0]], [half, 0]], goes: 0, moves: 0, even: false, bars: 2, y: 0.9, calls: [[first[0]], [first[1], 1]], head: `(${to} = ${first[0]}, ${half} = 0)`, turned: null,
    notes: (from = first[0], k = 0) => cells[k].map(([d, b]) => [from + d, b]),
    rows: (called) => `const ${called} = (${to} = ${first[0]}, ${half} = 0) => [\n${cells.map((h) => wrapped("  [", h.map(([d, b]) => `[${d}, ${num(b)}]`), "]", 3)).join(",\n")}\n][${half}].map(([n, b]) => [${to} + n, b])`,
  };
}

// ---- The song itself, in the program ----

/** Rows that the song's own tape needs at the top: how long one of her beats lasts, and how many her bar has. */
const heads = ({ each, measure }) => [...(each !== 1 ? [`const each = ${num(each)}`] : []), ...(measure !== 4 ? [`const measure = ${measure}`] : [])];
/** So many beats of ours of her, from one of her beats on, `gone` beats in, round and round after `span`: what `.play` is given. */
function runs({ each, measure }, beat, gone, beats, span) {
  const out = [], short = (x) => String(Math.round(x * 1000) / 1000); let at = gone % span;
  for (let left = beats; left > 0;) { const n = Math.min(left, span - at); out.push(`run(bar(${short((beat + at / each) / measure + 1)}), ${short(2 * n)})`); left -= n; at = 0; }
  return wrapped("  .play(", out, ")");
}
/** How far a text stands from the song's own key, in semitones: as far as that her tape is moved. */
const moved = (text, { his }) => { const [, tone] = /^const key = "(\S+)/m.exec(text) ?? []; return tone && TONES.includes(tone) ? mod(TONES.indexOf(tone) - his.tonic + 6, 12) - 6 : 0; };
/** A tape of hers, as it is asked for there. */
const taped = (part, up) => `tape("${part}"${up ? `, { up: ${up} }` : ""})`;
/** A program's text with rows more: at its head, and a player behind all others (but before who is silenced). */
function with_(text, head, block) {
  const rows = text.split("\n"), i = rows.findIndex((r) => r.startsWith("const heat")), k = (() => { let j = rows.length; while (j > 0 && (/^\w+\.stop\(\)$|^hush\(/.test(rows[j - 1]) || !rows[j - 1])) j--; return j; })();
  const body = [...rows.slice(0, k), ...(block ? ["", ...block.split("\n")] : []), ...rows.slice(k)];
  body.splice(i + 1, 0, ...head);
  return body.join("\n");
}

/** How much she sings in so many beats of hers, 0 to 1. */
const singing = ({ sings }, from, beats) => { const all = sings.slice(Math.round(from), Math.round(from + beats)); return all.length ? all.reduce((x, y) => x + y, 0) / all.length : 0; };
/** Where else in her song she may be listened to while somebody plays: bars that stand on the same chords as ours, and where she sings; the best first, and none near another. */
function others({ his, hook, each, meter, measure, way }, beats) {
  const scale = SCALES[his.mode], own = beats / each, all = [];
  for (let b = 0; b + own <= his.beats; b += measure) {
    let fits = 0, many = 0;
    for (let k = 0; k < own; k++) { const c = his.chords[b + k]; if (c) { many++; if (mod(stepOf(c[0] + 12, his.tonic, scale) - 1, 7) + 1 === way[Math.floor((k * each) / meter) % 4]) fits++; } }
    all.push({ b, y: (1.2 * fits) / (many || 1) + (his.sung ? 1 : 0.2) * singing(his, b, own) + ([his.places.verse.beat, his.places.other.beat].includes(b) ? 0.25 : 0) });
  }
  const out = [];
  for (const { b } of all.sort((p, q) => q.y - p.y)) if (Math.abs(b - hook) >= own / 2 && out.every((o) => Math.abs(o - b) >= own / 2)) out.push(b);
  return out.length ? out.slice(0, 4) : [hook];
}

/**
 * A finished song with hers in it: `commits` are `{ bars, text, what, drop }`. She is heard before anybody else is, and then goes on, uncut, while the others come in, up to the blow; there it is her hook; and after it she
 * is somewhere else in her song, and goes on again. Where she is an instrument and plays, her own band is under her. Of a song that nobody sings all but its drums is heard in her place.
 */
export function joined(s, deal, rand) {
  const { his, hook, each, meter } = deal, head = heads(deal), { quiet } = his.places, out = [], texts = s.commits.map((c) => c.text).join("\n");
  const span = [8 * meter, 4 * meter].find((n) => hook + n / each <= his.beats) ?? 4 * meter, free = (...names) => names.find((x) => !new RegExp(`\\b${x}\\b`).test(texts)) ?? names[0];
  const [whole, band, she] = [free("song", "record", "original"), free("band", "others", "record2"), free("she", "her", "singer2")], per = (text) => Number(/^const meter = (\d+)/m.exec(text)?.[1] ?? 4), long = (text) => text.split("\n").length;
  const left = others(deal, 8 * meter), elsewhere = () => { const b = left.shift(); left.push(b); return b; };
  /** Where she is in her song: `from`, one of her beats, and how many of ours she has gone on since; round again after `span`, if at all. */
  let place = { from: elsewhere(), gone: 0, span: Infinity };
  const goes = (beats, { from, gone, span } = place) => (span < Infinity ? runs(deal, from, gone, beats, span) : runs(deal, from + gone / each, 0, beats, Infinity));
  /** She goes on; where her song ends she begins again. */
  const gone = (beats) => { place.gone += beats; if (place.span === Infinity && place.from + (place.gone + 8 * meter) / each > his.beats) place = { from: elsewhere(), gone: 0, span: Infinity }; };
  // (Alone she is in her own key and at her own pace, whatever becomes of her after that.)
  const alone = (c, bars, heat, part, tail = "") => {
    const rows = c.text.split("\n"), till = rows.findIndex((r) => r.startsWith("const heat")), top = rows.slice(0, till).filter((r) => !/^const (meter|bpm|key)/.test(r)), own = [`const bpm = ${deal.bpm}`, `const key = "${deal.key}"`, ...(meter !== 4 ? [`const meter = ${meter}`] : [])];
    const text = [...top, ...own, `const heat = ${heat}`, ...head, ...rows.filter((r) => /^const (hall|delay) = /.test(r)), "", `const ${whole} = ${taped(part, 0)}`, `${goes(bars * meter)}${tail}`].join("\n");
    out.push({ ...c, bars, drop: false, anew: false, unfinished: false, heat, text }); gone(bars * meter);
  };
  // ---- Before anything is done to it ----
// (Her opening comes to what is there: where all of it would be too long the longest stretches are shorter, but for the blows.)
  const all = s.commits.map((c) => ({ ...c })), seconds = (c) => (c.bars * per(c.text) * 60) / Number(/^const bpm = ([\d.]+)/m.exec(c.text)?.[1] ?? deal.bpm), sum = () => all.reduce((n, c) => n + seconds(c), 0), opens = deal.bpm >= 100 ? 8 : 4, opening = (opens * meter * 60) / deal.bpm;
  for (let i = 0; i < 20 && sum() + opening > LONGEST; i++) { const c = all.filter((c) => !c.drop && !c.unfinished && c.bars >= 8).sort((a, b) => seconds(b) - seconds(a))[0]; if (!c) break; c.bars -= 4; }
  alone(all[0], opens, 0.5, "all", "\n  .filter(t => 0.35 + 0.65 * t)");
  const drops = s.commits.filter((c) => c.drop).length, lasts = sum() + opening + (4 * meter * 60) / deal.bpm;
  let blows = 0, middle = false, hot = false;
  for (const [i, c] of all.entries()) {
    if (c.unfinished) { out.push(c); continue; }
    const heat = Number(/^const heat = ([\d.]+)/m.exec(c.text)?.[1] ?? 0.7), still = /^hush\(/m.test(c.text), beats = c.bars * per(c.text), up = moved(c.text, deal), loud = c.drop || (hot && heat >= 0.7);
    if (c.drop) { blows++; place = { from: hook, gone: 0, span }; } else if (hot && !loud) place = { from: elsewhere(), gone: 0, span: Infinity };
    hot = loud;
    // ---- In the middle it is itself again ----
    if (!middle && lasts < LONGEST && i && blows >= Math.max(1, Math.floor(drops / 2)) && heat < 0.7 && !still && !c.drop) { middle = true; if (singing(his, quiet.beat, 8) > 0.1) place.from = quiet.beat; alone(c, 4, 0.45, rand.pick("all", "all", "groove")); }
    const mouths = [...c.text.matchAll(/^const (\w+) = words\(/gm)].some(([, name]) => !new RegExp(`^${name}\\.stop\\(\\)`, "m").test(c.text)), sings = his.sung && singing(his, place.from + (place.gone % place.span) / each, beats / each) > 0.15;
    const low = (level, part = "bed", at = place) => [`const ${band} = ${taped(part, up)}`, goes(beats, at), `  .level(${level})`], high = (level) => [`const ${she} = ${taped("voice", up)}`, goes(beats), ...(level ? [`  .level(${level})`] : [])], both = (a, b) => [...a, "", ...b];
    // (What is heard of her there, the most first; the first that the text has room for is taken.)
    const ways = still && !c.drop ? [] : loud ? (!his.sung ? [low(mouths ? -7 : -4, mouths ? "bed" : "groove")] : mouths && !(blows === drops && place.gone < span) ? [low(-8)] : [both(low(-9), high(2)), high(2)])
      : mouths ? [low(-7, "bed", { from: hook, gone: place.gone, span })] : sings ? [both(low(-10), high(0)), high(0)] : [low(-4, "groove")];
    const room = (all) => long(c.text) + head.length + 1 + long(all.join("\n")) <= ROWS, own = ways.find(room) ?? (!mouths || c.drop ? ways.at(-1) : null);
    out.push({ ...c, text: with_(c.text, head, own?.join("\n") ?? null) });
    gone(beats);
  }
  return out;
}
export const MOUTH = (octave = 4, more = []) => ["words", "", octave, 45, 90, ...more];
