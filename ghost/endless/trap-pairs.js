// Trap in which two live: she has the hook, he is the 808 and guesses each of her notes before she plays it, by what followed the last time; and she, who hears whether he was there, does
// something about it. What comes of that nobody has written. So each pair is played out before it is taken, in a model of the two that goes by the same rules as their program
// (test/laws/pairs.test.js holds the one against the other), and where it only goes round, or never comes to anything, it is thrown away.

import { pitch, readKey } from "../../music/song.js";
import { LOWEST } from "../song.js";
import { Held } from "./held.js";
import { WIDE, dec, num, wrapped } from "./deal.js";

/** What she does who was caught: `row`, the function as it is written, and `of`, what it gives: for how often (`n`, whole numbers), a step and its beats. */
const split = (by, parts) => ({
  name: "breaks", down: by < 0 ? 4 : 1, row: `const tell = (n, d, b) => n < 1 || b < 1\n  ? [[d, b]] : [${parts.map((x, i) => `[${i === 1 ? by : 0}, ${num(x)}]`).join(", ")}]\n    .flatMap(([to, x]) => tell(n - 1, d + to, b * x))`,
  of(n, d, b) { return n < 1 || b < 1 ? [[d, b]] : parts.flatMap((x, i) => this.of(n - 1, d + (i === 1 ? by : 0), b * x)); },
});
export const ANSWERS = [
  split(1, [1 / 2, 1 / 4, 1 / 4]), split(2, [1 / 4, 1 / 4, 1 / 2]), split(-1, [1 / 2, 1 / 4, 1 / 4]), split(2, [1 / 2, 1 / 4, 1 / 4]),
  // She comes half a note late.
  { name: "waits", row: "const tell = (n, d, b) => n < 1 || b < 1\n  ? [[d, b]] : [[rest, b / 2], [d, b / 2]]", of: (n, d, b) => (n < 1 || b < 1 ? [[d, b]] : [[null, b / 2], [d, b / 2]]) },
  // She goes up, a third each time, and comes down again.
  { name: "climbs", row: "const tell = (n, d, b) =>\n  [[d + 2 * (Math.floor(n) % 3), b]]", of: (n, d, b) => [[d + 2 * (Math.floor(n) % 3), b]] },
  // She says it upside down.
  { name: "turns", row: "const tell = (n, d, b) =>\n  [[n % 2 < 1 ? d : 14 - d, b]]", of: (n, d, b) => [[n % 2 < 1 ? d : 14 - d, b]] },
];

/** The most notes that he puts together, and how many of hers he goes by: each of them costs, for a page has to know of every one where it came from. */
const KEEPS = 6, RECALLS = 99;
/**
 * The two played out. `parts` are commits, `{ bars, notes, memory, trust, his }`: what she tells (`notes`, no rests), how many notes back he remembers, how often she lets herself be caught, and whether he is there.
 * Gives `{ her, him }`, each `{ from, to, is }` in beats; of her the steps, of him what `deep` makes of them.
 */
export function play(parts, answer, deep) {
  const her = [], him = [], said = [], mind = new Map(), strikes = new Map(), known = new Map(), past = new Float64Array(9);
  let start = 0, ahers = 0, ahis = 0, caught = 0, queue = [], tale = [], last = null, was = false, seen = 0, played = 0, first = 0;
  for (const { bars, notes, memory, trust, his } of parts) {
    const end = start + 4 * bars;
    if (his && !was) ahis = start;
    was = his;
    for (;;) {
      const hers = ahers < end, his_ = his && ahis < end;
      if (!hers && !his_) break;
      // (Both at once: he stands first in the text, and has not heard her yet.)
      if (his_ && (!hers || ahis <= ahers)) {
        while (seen < said.length && said[seen].from < ahis) {
          const own = said[seen++];
          for (let n = 1; n <= KEEPS && n < seen; n++) mind.set(past[n], seen - 1);
          // (His last one, two, three … notes, each row of them one number.)
          for (let n = KEEPS; n > 0; n--) past[n] = n === 1 ? own.id + 1 : n <= seen ? past[n - 1] * 64 + own.id + 1 : 0;
        }
        while (said[first] && said[first].at < played - RECALLS) first++;
        const now = said[seen - 1], left = now ? now.from + now.b - ahis : 0;
        let to = null, long = 1 / 4;
        if (left > 0) { to = now.d; long = left; }
        else for (let n = Math.min(memory, seen); n > 0; n--) { const k = mind.get(past[n]); if (k !== undefined && k - n >= first) { to = said[k].d; long = said[k].b; break; } }
        if (to !== null) { him.push({ from: ahis, to: ahis + long, is: deep(to) }); strikes.set(ahis, deep(to)); }
        ahis += long;
      } else {
        if (last) { if (last.d !== null) caught = strikes.get(last.from) === deep(last.d) ? caught + 1 : 0; last = null; }
        while (!queue.length) { if (!tale.length) tale = [...notes]; queue = answer.of(caught / trust, ...tale.shift()); }
        const [d, b] = queue.shift();
        last = { from: ahers, d };
        if (d !== null) { her.push({ from: ahers, to: ahers + b, is: d }); const name = 1024 * d + b; if (!known.has(name)) known.set(name, known.size); said.push({ from: ahers, d, b, id: known.get(name), at: played }); }
        played++; ahers += b;
      }
    }
    start = end;
  }
  return { her, him };
}
/** What came of them from bar `from` to bar `to`, in one pass, for twenty of them are tried: the same numbers as in pair.js, `steps`, `often` and `unlike`; and `all`, after how many bars he has every note of hers, to the end. */
export function came({ her, him }, deep, from, to) {
  const at = new Map(him.map((x) => [x.from, x.is])), bars = Array.from({ length: to - from }, () => []), holes = new Set(), inside = (x) => x.from >= 4 * from && x.from < 4 * to;
  let had = 0, hers = 0, his = 0;
  for (const x of her) if (inside(x)) { hers++; if (at.get(x.from) === deep(x.is)) had++; else holes.add(Math.floor(x.from / 4) - from); }
  for (const x of him) if (inside(x)) { his++; const k = Math.floor(x.from / 4); bars[k - from].push(`${x.from - 4 * k}:${x.is}`); }
  return { steps: had / (hers || 1), often: his / (to - from), unlike: new Set(bars.map((x) => x.join(" "))).size, all: Math.max(-1, ...holes) + 1 };
}

/** The rows of a beat: who strikes with the hands stands in one. */
export const strokes = (kick, { hand = null, perc = null, hat = null, open = false, tight = true } = {}) => {
  const hands = [hand && `.clap(${hand}).snare(${hand})`, perc && `.${tight ? "perc" : "rim"}([${perc.join(", ")}])`].filter(Boolean).join(""), hats = hat && `.hat(${hat})`, more = open ? ".open([14])" : "";
  return [kick && `  .kick(${kick})`, hands && `  ${hands}`, ...(hats && more && hats.length + more.length > 50 ? [`  ${hats}`, `  ${more}`] : [hats || more ? `  ${hats ?? ""}${more}` : null])].filter(Boolean).join("\n");
};
/** A song of two who live: no text is cut shorter here, for each of them needs the other's. */
export class Living extends Held {
  say(what, bars, { drop = false } = {}) {
    const text = this.render(), rows = text.split("\n");
    if (rows.some((r) => r.length > WIDE)) this.slip = `a row of ${Math.max(...rows.map((r) => r.length))}: ${rows.find((r) => r.length > WIDE)}`;
    this.long = Math.max(this.long ?? 0, rows.length);
    this.time += (bars * 4 * 60) / this.head.bpm;
    if (text === this.commits.at(-1)?.text) { this.commits.at(-1).bars += bars; return; }
    this.commits.push(this.now({ bars, what, text, drop, unfinished: false })); this.hush = 0; this.came = null;
  }
}

/** What he remembers and how soon she minds, for the parts of a song: `m` and `t` are the numbers with which the two live. */
const LIVES = [
  // First a round, then a life; another tale; and she lets him.
  (m, t) => [{ m: 1, t, as: "round" }, { m, t, as: "life" }, { m, t, as: "life", tale: 1 }, { m, t: 99, as: "lets", tale: 1 }],
  (m, t) => [{ m, t, as: "life" }, { m, t, as: "life", tale: 1 }, { m, t: 99, as: "lets", tale: 1 }],
  (m, t) => [{ m: 1, t, as: "round" }, { m, t, as: "life" }, { m, t: 99, as: "lets" }],
  // First she lets him, and then no more.
  (m, t) => [{ m, t: 99, as: "lets" }, { m, t, as: "life" }, { m, t, as: "life", tale: 1 }],
  // He forgets.
  (m, t) => [{ m, t, as: "life" }, { m: 1, t, as: "round" }, { m, t, as: "life", tale: 1 }, { m, t: 99, as: "lets", tale: 1 }],
];

/**
 * One candidate. `of` is what the genre has to give: `hook(rand)`, a tune as `{ motif, fall, calls, y }` with no rest in it, or nothing; `sits(s, who, calls)`, a tune laid over somebody; `hats`, `kit`, `hands`, `pad`, `tail(names)`.
 */
export function pair(rand, cards, words, { head, way, hook, sits, hats, hands, other, wave, goesTo, rests: [go] }) {
  const s = new Living(rand, cards, words), answer = cards.pair, slip = (why) => Object.assign(s, { slip: why, seats: [], y: 0 });
  Object.assign(s, { head: { ...head, echo: null }, way, keys: [head.key, ...(other ? [other] : [])] });
  for (const x of ["guess", "deep", "right", "knows", "tells", "tell", "tale", "nods", "memory", "trust", "tick", "all", "left", "long", "caught", "note", "mhm", "yell"]) s.names.add(x);
  const some = (what) => { for (let i = 0; i < 24; i++) { const h = hook(rand.fork(`${what} ${i}`), true); if (h) return h; } return null; }, one = some("tale"), two = some("other tale");
  if (!one || !two) return slip("no tale");
  one.motif.name = s.name("motif"); two.motif.name = one.motif.name; for (const h of [one, two]) if (h.fall) h.fall.name = s.name("second");
  s.motif = one.motif;
  const seats = [one, two].map((h) => { s.motif = h.motif; return sits(s, cards.lead, h.calls); }), notes = [one, two].map((h, i) => { s.motif = h.motif; return seats[i].calls.flatMap((c) => s.given(c)); });
  if (notes.some((all) => all.some(([d, b]) => d === null || d < (answer.down ?? 1) || d > 13 || b * 16 % 1) || all.length < 8)) return slip("a tale that has holes");
  // (Where he lies: the seven steps from the lowest on that is no lower than 41 Hz in every key.)
  let low = 1; while (Math.min(...s.keys.map((k) => pitch(readKey(k), low - 1, 1))) >= LOWEST) low--; while (Math.min(...s.keys.map((k) => pitch(readKey(k), low, 1))) < LOWEST) low++;
  const by = (((-low % 7) + 7) % 7) + 7, deep = (d) => d && ((d + by) % 7) + low;

  // ---- What stands between ----
  const form = rand.fork("form"), quiet = () => form.pick([["alone", 2]], [["alone", 4]], [["bed", 4], ["alone", 2]], [["bed", 4]], [["night", 4]], [["night", 2], ["alone", 2]]), calm = (i) => [...quiet(), ...form.pick([], [], [["rise", 2]], [["rise", 1]]), ["hole", 1]];
  const habit = form.pick([4, 4, 4], [4, 2, 4, 8], [2, 4, 4], [8, 4, 4], [4, 6, 2]), lively = form.pick(LIVES), want = (form.between(125, 168) * head.bpm) / 240, opens = form.pick([["alone", 4]], [["alone", 4], ["near", 4]], [["alone", 2], ["near", 4]], [], [["alone", 4], ["night", 4]]);
  const shape = lively(4, 3), whole = (all, more = 0) => { const gone = all.reduce((n, [, b]) => n + b, more) % 4; return gone ? all.map(([x, b], k) => [x, k ? b : b + 4 - gone]) : all; };
  // (Her tale lasts four bars and goes on through holes: whoever comes in comes in where it begins.)
  const between = shape.map((_, i) => (i ? whole(calm(i)) : opens.length ? whole(form.pick([["night", 1], ["hole", 1]], [["rise", 1], ["hole", 1]], [["alone", 1], ["rise", 1], ["hole", 1]]), opens.reduce((n, [, b]) => n + b, 0)) : []));
  const many = shape.map((x) => ({ round: form.int(8, 14), life: form.int(16, 26), lets: form.int(7, 11) })[x.as]), rest_ = opens.concat(...between).reduce((n, [, b]) => n + b, 0) + 6, room = (want - rest_) / many.reduce((a, b) => a + b, 0);
  const long = many.map((x, i) => shape[i].as === "lets" ? Math.min(12, Math.max(8, 4 * Math.round((x * room) / 4))) : Math.max(8, 4 * Math.round((x * room) / 4)));
  const lay = (m, t) => {
    const out = [], parts = lively(m, t), put = (scene, bars, p, i) => out.push({ scene, bars, ...p, i });
    for (const [scene, bars] of opens) put(scene, bars, parts[0], -1);
    parts.forEach((p, i) => {
      for (const [scene, bars] of between[i]) put(scene, bars, i ? { ...parts[i - 1], m: parts[i - 1].m } : p, -1);
      for (let left = long[i], k = 0; left > 0; k++) { let b = Math.min(left, habit[k % habit.length]); if (left - b === 1) b = left; put(k ? "goes" : "blow", b, p, i); left -= b; }
    });
    return out;
  };
  const his = { alone: false, hole: false, rise: false, night: false }, ran = (all) => play(all.map((c) => ({ bars: c.bars, notes: notes[c.tale ?? 0], memory: c.m, trust: c.t, his: his[c.scene] ?? true })), answer, deep);
  // ---- Two numbers with which they live ----
  let best = null;
  // (A third of a beat is no number that stays what it is when it is reckoned with: two notes that are alike would not be.)
  let found = 0, asked = 0;
  const tries = rand.fork("numbers").shuffle([2, 3, 4, 5, 6].flatMap((m) => [2, 3, 4, 5].map((t) => [m, t])));
  for (const [m, t] of tries) {
    if (found || ++asked > 7) break;
    const all = lay(m, t), it = ran(all), starts = []; let at = 0;
    for (const c of all) { c.at = at; at += c.bars; if (c.scene === "blow") starts.push(at - c.bars); }
    const is = shape.map((x, i) => came(it, deep, starts[i], starts[i] + long[i])), good = shape.every((x, i) => { const { steps: had, often, unlike, all } = is[i]; return often >= 2 && often <= 8 && (x.as === "life" ? had >= 0.45 && had <= 0.9 && unlike >= 0.4 * long[i] : x.as === "round" ? had >= 0.3 && had < 0.95 && unlike <= 0.75 * long[i] : all <= Math.min(5, long[i] - 4)); });
    if (good) { found++; const y = is.reduce((n, x, i) => n + (shape[i].as === "life" ? 1 - Math.abs(x.steps - 0.66) + (0.3 * x.unlike) / long[i] : 0.5), 0) / is.length; if (!best || y > best.y) best = { y, m, t, all, it }; }
  }
  if (!best) return slip("nothing comes of these two");

  // ---- As a text ----
  const him = s.name("low"), her = s.name("lead"), night = s.name("voice"), beat = s.name("drums"), h = [one, two], tone = cards.lead;
  const knows = () => `const memory = ${s.life.memory}, trust = ${s.life.trust}
const guess = (all, n) => {
  const end = all.slice(-n).map(String)
  const i = all.findLastIndex((_, i) => n && i >= n
    && end.every((x, k) => x == all[i - n + k]))
  return n && i < 0 ? guess(all, n - 1) : all[i] }
const deep = d => d && (d + ${by}) % 7 ${low < 0 ? "-" : "+"} ${Math.abs(low)}
const right = t => ${him}.speaks(t)
  && ${him}.at(t) === deep(${her}.at(t))
function* knows() {
  for (;;) {
    const said = ${her}.tune.slice(-${RECALLS})
    const all = said.filter(([d]) => d)
    const [d, b] = all.at(-1) ?? []
    const left = b - ${her}.since()
    const [to, long] = left > 0 ? [d, left]
      : guess(all, memory) ?? [rest, 1/4]
    const clap = ${num(go)} - now.beat // he lets go
    const on = Math.min(clap > 0 ? clap : long,
      long > 1/2 ? long - 1/4 : long)
    yield show(left > 0 ? "late" : \`then \${to}\`,
      [deep(to), on, hard])
    if (on < long) yield [rest, long - on] } }`.replace(/%\s7 \+ 0/, "% 7");
  const tells = (i) => `${[...new Set(h[i].calls.map((c) => c.m ?? h[i].motif))].map((m) => m.rows(m.name, m)).join("\n")}
${wrapped("const tale = () => [", seats[i].calls.map((c) => s.spelt(c)), "].flat()", 2)}
${answer.row}
function* tells() {
  for (let caught = 0;;)
    for (const [d, b] of tale())
      for (const note of tell(caught / trust, d, b)) {
        const at = now.time
        yield show(caught ? "caught" : "missed", note)
        if (note[0]) caught = right(at) && caught + 1
      } }`;
  // (Over 52 Hz each step is heard as louder than the one under it.)
  const lies = best.it.him.reduce((n, x) => n + Math.min(...s.keys.map((k) => pitch(readKey(k), x.is, 1))), 0) / best.it.him.length;
  // (Who strikes seldom, in the blow where he does least, and lies low comes out softer, for the weight of it goes into the glue: such a song is driven harder.)
  const often = Math.min(...best.all.filter((c) => c.scene === "blow").map((c) => came(best.it, deep, c.at, c.at + c.bars).often));
  s.master = { loud: Number(dec(Math.min(3.2, 0.5 + 1.8 * (0.7 * Math.max(0, 3.6 - often) + 0.35 * Math.max(0, 33 - lies))))), top: 1 };
  const sets = { level: dec(-4.2 - 0.3 * Math.max(0, lies - 32)), drive: dec(rand.int(20, 32) / 10) }, soft = "  .level(-13)";
  const his_ = (tail = [], loud = 0.8) => s.put({ id: "low", name: him, octave: 1, make: `sub808({ level: ${sets.level}, drive: ${sets.drive} })`, fn: knows, rows: () => "  .play(knows())", lows: () => [low], tail, loud });
  const hers = (tail = []) => s.put({ id: "lead", name: her, make: seats[0].make, fn: (x) => { const was = x.motif; x.motif = h[x.tale].motif; try { return tells(x.tale); } finally { x.motif = was; } }, rows: () => "  .play(tells())", tail: [...seats[0].tail, ...tail], loud: 0.15 });
  const pad = (tail = []) => s.put({ id: "pad", name: night, make: cards.pad[0], way: true, rows: () => "  .play(way.map(at => chord(at)))", loud: 0.1, tail });
  const nods = () => s.put({ id: "nods", name: "mhm", make: "musicbox({ octave: 5, level: -7 })", fn: () => `function* nods() {\n  for (;;) yield [right(now.time)\n    ? ${her}.at() + 7 : rest, 1/8] }`, rows: () => "  .play(nods())", place: "after", loud: 0.03 });
  const kit = (hat, more = {}) => s.put({ id: "beat", name: beat, make: `drums("${cards.kit}", { level: -2.8 })`, place: "after", rows: () => strokes(`() => ${him}.speaks()`, { hand: hands, hat, tight: cards.kit !== "tight-heavy", ...more }), loud: 0.8, tail: [] });
  const gone = (...but) => { for (const v of s.voices) if (!but.includes(v.id)) { if (["low", "lead"].includes(v.id)) s.off(v.id); else v.is = "gone"; } };
  // (Who was soft is as loud as ever, and the other way round.)
  const loud = (heat) => { s.heat = heat; };
  let asks = 0, turn = 0, was = null, knew = false;
  const draws = rand.fork("beat"), curves = rand.fork("curves"), moves = (lo, hi) => curves.pick([], [`  .filter(${wave(curves, lo, hi)})`], [`  .filter(${goesTo(curves, lo, hi)})`], [`  .pan(${wave(curves, -0.6, 0.6)})`], [`  .pan(${goesTo(curves, -0.6, 0.6)})`]), breathes = [moves(0.3, 0.9), moves(0.4, 0.8)], comes = moves(0.5, 1), leaves = curves.pick([], [`  .filter(${goesTo(curves, 0.9, 0.3)})`], [`  .filter(${wave(curves, 0.3, 0.8)})`], [`  .pan(${wave(curves, -0.8, 0.8)})`]), opening = [goesTo(curves, 0.2, 0.7), wave(curves, 0.2, 0.6)], clicks = draws.chance(0.4) ? draws.shuffle([3, 5, 7, 11, 13, 19, 22, 27, 29]).slice(0, 2).sort((a, b) => a - b) : null, follows = draws.chance(0.4), says = draws.chance(0.6);
  s.life = { memory: best.all[0].m, trust: best.all[0].t }; s.tale = 0;
  for (const c of best.all) {
    const { scene, bars, at, i } = c;
    if (scene === "blow" || scene === "goes") {
      Object.assign(s.life, { memory: c.m, trust: c.t }); if ((c.tale ?? 0) !== s.tale) { s.tale = c.tale ?? 0; s.head.key = s.keys[s.tale] ?? s.keys[0]; }
    }
    if (scene === "alone") { gone("lead"); loud(0.44); his_(); hers(at ? [] : comes); s.off("low"); s.say(at ? "alone" : "open", bars); }
    else if (scene === "near") { gone("low", "lead"); loud(0.48); his_([soft], 0.05); hers(); s.say("join", bars); }
    else if (scene === "bed") { gone("low", "lead"); loud(0.5); his_([soft], 0.05); hers(); nods(); s.say("verse", bars); }
    else if (scene === "night") { gone("lead"); loud(0.44); his_(); s.off("low"); hers(); pad(breathes[0]); s.say("slowly", bars); }
    else if (scene === "rise") { gone("lead"); loud(0.45); his_(); s.off("low"); hers(); s.put({ id: "beat", name: beat, make: `drums("${cards.kit}")`, place: "after", rows: () => `  .kick(n => n % ${bars > 1 ? 4 : 2} === 0)\n  .filter(${curves.pick(opening)})`, loud: 0.2, tail: [] }); s.say("rise", bars); }
    else if (scene === "hole") { gone("lead"); loud(0.4); his_(); s.off("low"); hers(); s.hush = 3; s.say("hole", 1); }
    else {
      // (What he does is told by what came of it: he has her, or has lost her.)
      const first = scene === "blow", { steps: had } = came(best.it, deep, at, at + bars), thin = !first && turn % 3 === 2, now = c.as === "lets" ? (had > 0.95 && !knew ? "caught" : "press") : had > 0.85 && !knew ? "caught" : was !== null && had < was - 0.15 ? "lost" : "press";
      turn++; knew = first ? had > 0.85 : knew || now === "caught"; if (!first) asks = (asks + 1) % hats.length;
      gone("low", "lead"); loud(thin ? 0.78 : i || first ? 1 : 0.97); his_(); hers();
      if (thin) { kit(draws.pick(null, hats[0])); if (draws.chance(0.5)) pad(breathes[1]); } else kit(hats[asks], { perc: clicks, open: turn % 4 === 1 });
      if (c.as === "lets" && says && !thin) nods(); else if (follows && i === shape.length - 1 && !thin) pad();
      s.say(first ? (c.as === "lets" ? "lets" : "blow") : now, bars, { drop: first }); was = had;
    }
  }
  // ---- The end ----
  gone("low", "lead"); loud(0.44);
  if (shape.at(-1).as === "lets") { his_([soft], 0.05); hers(); s.say("undo", 4); s.off("lead"); loud(0.4); s.say("asleep", 4); }
  else { his_([soft], 0.05); hers(); s.off("low"); s.say("alone", 2); hers(leaves); s.off("low"); s.say("last", 4); }
  return Object.assign(s, { duet: { her, him, parts: best.all, played: best.it, ...(({ m, t }) => ({ memory: m, trust: t }))(best), answer: answer.name }, seats, y: Math.min(1, 0.5 * (one.y + two.y) + 0.1 * best.y) });
}
