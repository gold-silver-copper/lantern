// The other ways in which an endless song of trap is made: the hook that finds itself (a sort, and one who hears what has changed places), and the clocks (canons that meet on the blow, hats whose pulse becomes
// the beat, and one who strikes only where two agree). Each is a function that says who plays in each scene; what the scenes are follows from when the thing is solved, or when the clocks meet.

import { pitch, readKey } from "../../music/song.js";
import { LOWEST } from "../song.js";
import { dec, num, wrapped } from "./deal.js";
import { hers } from "./his.js";
import { Living, strokes } from "./trap-pairs.js";
import { sung } from "./tune.js";

/** The seven steps of a bass in these keys, from the lowest on that is no lower than 41 Hz: how a step is laid there (`of`), and how that is written (`row`). */
export function floor(keys) {
  const under = (d) => Math.min(...keys.map((k) => pitch(readKey(k), d, 1)));
  let low = 1; while (under(low - 1) >= LOWEST) low--; while (under(low) < LOWEST) low++;
  const by = (((-low % 7) + 7) % 7) + 7;
  return { low, of: (d) => ((d + by) % 7) + low, row: `const deep = d => (d + ${by}) % 7${low ? ` ${low < 0 ? "-" : "+"} ${Math.abs(low)}` : ""}` };
}
/**
 * An 808 that lets go: round the clap, from `go` to `back` in beats of the bar, he is silent, whatever he has to say; and a note that was held over it comes back after it, and its last half beat is an octave up and slides into what comes next. So there is a hole in which somebody else is heard.
 */
export const LETS = ([go, back]) => `// round the clap he is silent
const lets = (d, b, how = hard, at = now.beat) => {
  const a = Math.max(0, Math.min(b, ${num(go)} - at))
  const z = Math.max(0, Math.min(b, at + b - ${num(back)}))
  const up = a && z > 1/2 && how === hard ? 1/2 : 0
  return [[d, a, how], [rest, b - a - z],
    [d, z - up, how], [d + 7, up, slide]]
    .filter(([, b]) => b > 0) }`;
/** How loud an 808 is that lies there: over 52 Hz each step is heard as louder than the one under it. */
const weight = (keys, steps, less = 0) => -4.2 - less - 0.3 * Math.max(0, steps.reduce((n, d) => n + Math.min(...keys.map((k) => pitch(readKey(k), d, 1))), 0) / steps.length - 32);

/** What all of them have: a song with its names, a tale of so many calls laid over who tells it, and the scenes that come back. */
function stage(rand, cards, words, { head, keys, way, hook, sits, hats, hands, wave, goesTo, rests }, calls, given = null) {
  const s = new Living(rand, cards, words);
  Object.assign(s, { head, way, keys });
  for (const x of ["deep", "tale", "wrong", "finds", "hears", "order", "speed", "clock", "noon", "rate", "both", "agrees", "tick", "long", "all", "still", "was", "rush", "house", "plan", "here", "walks", "steps", "bars", "floor", "digs", "lets"]) s.names.add(x);
  let h = given; for (let i = 0; i < 60 && !h; i++) { h = hook(rand.fork(`tale ${i}`), false, calls); if (h && calls) { const all = h.calls.slice(0, calls).flatMap((c) => (c.m ?? h.motif).notes(...c.args)); if (all.length < 6 || all.length > 10 || new Set(all.map(([d]) => d)).size < 4) h = null; } else if (h) { const all = h.calls.flatMap((c) => (c.m ?? h.motif).notes(...c.args)); if (all.length < 11 || all.some(([, b]) => (4 * b) % 1)) h = null; } }
  if (!h) return { s: Object.assign(s, { slip: "no tale", seats: [], y: 0 }) };
  h.motif.name = s.name("motif"); if (h.fall) h.fall.name = s.name("second");
  s.motif = h.motif;
  const own = calls ? h.calls.slice(0, calls) : h.calls, seat = sits(s, cards.lead, own), notes = seat.calls.flatMap((c) => s.given(c));
  if (notes.some(([d, b]) => d === null || d < 1 || d > 13 || (b * 16) % 1)) return { s: Object.assign(s, { slip: "a tale that has holes", seats: [], y: 0 }) };
  const names = { her: s.name("lead"), two: s.name("lead"), him: s.name("low"), night: s.name("voice"), beat: s.name("drums") }, base = floor(keys), draws = rand.fork("beat"), curves = rand.fork("curves");
  const tale = () => `${[...new Set(own.map((c) => c.m ?? h.motif))].map((m) => m.rows(m.name, m)).join("\n")}\n${wrapped("const tale = () => [", seat.calls.map((c) => s.spelt(c)), "].flat()", 2)}`;
  const moves = (lo, hi) => curves.pick([], [`  .filter(${wave(curves, lo, hi)})`], [`  .filter(${goesTo(curves, lo, hi)})`], [`  .pan(${wave(curves, -0.6, 0.6)})`]), breathes = [moves(0.3, 0.9), moves(0.4, 0.8)], opens = moves(0.5, 1), leaves = curves.pick([], [`  .filter(${goesTo(curves, 0.9, 0.3)})`], [`  .pan(${wave(curves, -0.8, 0.8)})`]);
  const clicks = draws.chance(0.4) ? draws.shuffle([3, 5, 7, 11, 13, 19, 22, 27, 29]).slice(0, 2).sort((a, b) => a - b) : null, kit = cards.kit, sets = `drive: ${dec(rand.int(20, 32) / 10)}`;
  /** Somebody in a scene. */
  const who = {
    pad: (k = 0) => ({ id: "pad", name: names.night, make: cards.pad[0], way: true, rows: () => "  .play(way.map(at => chord(at)))", loud: 0.1, tail: breathes[k] }),
    low: (fn, call, { soft = false, less = 0, steps = notes.map(([d]) => base.of(d)) } = {}) => ({ id: "low", name: names.him, octave: 1, make: `sub808({ level: ${dec(weight(keys, steps, less))}, ${sets} })`, fn: () => fn, rows: () => `  .play(${call})`, lows: () => [base.low], tail: soft ? ["  .level(-13)"] : [], loud: soft ? 0.05 : 0.8 }),
    beat: (kick, { hat = null, hand = hands, perc = clicks, open = false, loud = 0.8 } = {}) => ({ id: "beat", name: names.beat, make: `drums("${kit}", { level: -2.8 })`, loud, rows: () => strokes(kick, { hat, hand, perc, open, tight: kit !== "tight-heavy" }) }),
    /** Feet that come nearer: eight times two strokes in the time of one clock that runs ever faster. */
    rush: (bars) => ({ id: "beat", name: names.beat, make: `drums("${kit}")`, loud: 0.2, fn: () => `const rush = x => ${4 * bars} - (${4 * bars} - x) ** 2 / ${4 * bars}\nconst steps = Array(${4 * bars}).fill([1, 1])`, rows: () => "  .kick(timed(steps, x => rush(x) * 15/16))", tail: [`  .filter(${goesTo(curves, 0.2, 0.7)})`] }),
  };
  /** A commit: who plays in it and what it is called. */
  const say = (what, bars, heat, all, { drop = false, hush = 0 } = {}) => { s.voices = all.filter(Boolean).map((v) => ({ is: "on", tail: [], ...v })); s.heat = heat; s.hush = hush; s.say(what, bars, { drop: drop && (!s.commits.length || s.commits.at(-1).heat < 0.6) }); };
  return { s, h, seat, notes, names, base, lets: LETS(rests), tale, who, say, draws, curves, opens, leaves, hats, soft: "  .level(-13)" };
}
const ready = (s, h, seat, more) => Object.assign(s, { seats: [seat], y: h.y, kind: more });
/** The drive of a song whose 808 strikes so often in a bar: who strikes seldom comes out softer. */
const driven = (s, often) => { s.master = { loud: Number(dec(Math.min(3, 0.5 + 1.26 * Math.max(0, 3.4 - often)))), top: 1 }; };
/** Lengths of whole fours and twos that are so many bars together. */
const parts = (r, bars) => { const out = []; for (let left = bars; left > 0;) { const b = Math.min(left, r.pick(4, 4, 2, 4, 8)); out.push(left - b === 2 && b > 2 && r.chance(0.5) ? b - 2 : b); left -= out.at(-1); } return out; };

// ---- The hook finds itself ----

/** How many exchanges it takes until nothing is wrong any more; `sign` is what is wrong between two. */
const exchanges = (order, sign) => { let n = 0; order.forEach((a, i) => order.slice(i + 1).forEach((b) => { if (sign > 0 ? a > b : a < b) n++; })); return n; };
/** A hook whose notes are shuffled is put right, two of them at a time, each time it has been played; the 808 strikes what has changed places, and once all stands still he has the whole of it. */
export function finds(rand, cards, words, tools) {
  const it = stage(rand, cards, words, tools, 2), { s } = it;
  if (s.slip) return s;
  const { h, seat, notes, names: n, base, lets, tale, who, say, draws, opens, leaves, hats } = it, many = notes.length, form = rand.fork("form");
  // (A round of it is two bars. Where every note stands is known at any time, and so how many bars it takes until he has all of it: it is right, and has been played once.)
  const one = Array.from({ length: many }, (_, i) => i), all = (many * (many - 1)) / 2;
  let sign = 1, now = [...one], order = now;
  const put = () => { for (let k = 0; k < s.numbers.speed; k++) { const i = now.findIndex((x, i) => (sign > 0 ? x > now[i + 1] : x < now[i + 1])); if (i < 0) return false; now = [...now]; now.splice(i, 2, now[i + 1], now[i]); } return true; }, passes = (bars) => { for (let k = 0; k < bars / 2; k++) put(); };
  const left = () => 2 * (Math.ceil(exchanges(now, sign) / s.numbers.speed) + 1);
  /** All of it falls on the floor: an order from which so many exchanges are wanted. */
  const spills = (wanted) => { let best = null; for (let i = 0; i < 80; i++) { const x = rand.shuffle(one), off = Math.abs(exchanges(x, sign) - wanted); if (!best || off < best.off) best = { x, off }; } now = order = best.x; };
  const own = { her: () => ({ id: "lead", name: n.her, make: seat.make, rows: () => "  .play(finds())", loud: 0.15, tail: seat.tail,
    fn: () => `${tale()}\nconst wrong = (a, b) => a ${sign > 0 ? ">" : "<"} b\nfunction* finds() {\n  const order = [${order.join(", ")}]\n  for (;;) {\n    for (const i of order) yield tale()[i]\n    for (let k = 0; k < speed; k++) {\n      const i = order.findIndex((x, i) =>\n        wrong(x, order[i + 1]))\n      if (i >= 0)\n        order.splice(i, 2, order[i + 1], order[i]) }\n  }\n}` }) };
  const hears = `${base.row}\n${lets}\nfunction* hears() {\n  for (;;) {\n    const all = ${n.her}.tune, n = tale().length\n    const [d, b] = all.at(-1)\n    const [was] = all.at(-1 - n) ?? []\n    const still =\n      \`\${all.slice(-n)}\` == \`\${all.slice(-2 * n, -n)}\`\n    yield* show(still ? "right" : "not yet",\n      still || was !== d ? lets(deep(d), b)\n        : lets(deep(way[now.bar%4]), b, soft(0.6))) }\n}`;
  let asks = 0;
  const him = (soft) => ({ ...who.low(hears, "hears()", { soft }), way: true }), kick = `() => ${n.him}.speaks()`, hat = () => hats[asks++ % hats.length], her = (tail = []) => { const v = own.her(); return { ...v, tail: [...v.tail, ...tail] }; };
  s.numbers = { speed: 1 };
  const tell = (what, bars, ...rest) => { say(turns && !["found", "hole", "rise", "last"].includes(what) ? "turned" : what, bars, ...rest); turns = false; passes(bars); }, habit = form.pick([4, 4, 2], [4, 2, 4], [6, 4], [2, 2, 4], [8, 4], [4, 6, 2]);
  /** It is looked for, and nobody strikes: to the bar in which he knows it. */
  const quiet = () => {
    let bars = left(), first = !s.commits.length; const end = bars > 6 ? form.pick(["hole"], ["rise", "hole"], ["rise", "hole"]) : ["hole"]; bars -= 2 * end.length;
    for (let k = 0; bars > 0; k++) {
      const b = Math.min(bars, form.pick(2, 4, 4, 6)), how = first ? "open" : form.pick(k ? ["join", "verse", "verse", "night"] : ["lost", "night", "verse", "alone"]); bars -= b;
      tell(how === "night" ? "slowly" : how, b, 0.44 + 0.02 * Math.min(4, k), [her(first ? opens : []), !first && how !== "alone" && him(true), how === "night" && who.pad(k % 2), how === "verse" && form.chance(0.7) && who.beat(null, { hat: hat(), hand: null, loud: 0.1 })]); first = false;
    }
    for (const x of end) tell(x, 2, 0.43, [her(), x === "rise" && who.rush(2)], x === "hole" ? { hush: form.pick(3, 4, 5) } : {});
  };
  /** Somebody strikes meanwhile, or it is right: so many bars. */
  const blow = (what, bars, { pad = false, drop = true } = {}) => {
    for (let k = 0, rest = bars; rest > 0; k++) {
      let b = Math.min(rest, habit[k % habit.length]); if (rest - b === 1) b = rest; rest -= b;
      const thin = k > 0 && (k + habit.length) % 3 === 2, knows = !exchanges(now, sign);
      tell(k ? (knows && k === 1 ? "caught" : "press") : knows && what !== "lost" ? "found" : what, b, thin ? 0.78 : k ? 1 : 0.97, [her(), him(), who.beat(kick, { hat: thin ? null : hat(), open: k % 3 === 1 }), (thin || pad) && who.pad(k % 2)], { drop: !k && drop });
    }
  };
  const breath = () => { const b = form.pick(2, 2, 4); if (b > 2) tell("alone", 2, 0.44, [her(), him(true)]); tell("hole", 2, 0.42, [her()], { hush: form.pick(3, 4, 5) }); };
  /** It is looked for with all that there is; the last of it in silence. */
  const loud = (what) => { const bars = left(); if (bars > 6) { blow(what, bars - 2); tell("hole", 2, 0.42, [her()], { hush: form.pick(3, 4, 5) }); } else quiet(); };
  let turns = false; const flip = (speed) => { sign = -sign; s.numbers.speed = speed; turns = true; }, found = (k = 0) => blow(k ? "caught" : "blow", form.pick(8, 8, 10, 12), { pad: k > 1 }), home = () => { flip(all + 1); tell("slowly", 4, 0.44, [her(), who.pad(1)]); breath(); };
  const ways = {
    found: () => { spills(form.int(5, 9)); quiet(); found(); flip(form.pick(2, 3)); if (form.chance(0.5)) breath(); loud("blow"); found(1); home(); found(2); },
    first: () => { found(); flip(form.pick(2, 3)); quiet(); found(1); s.numbers.speed = form.pick(1, 2); spills(form.int(5, 8)); loud("lost"); found(2); },
    loud: () => { s.numbers.speed = 1; spills(form.int(8, 11)); tell("open", 4, 0.44, [her(opens)]); tell("hole", 2, 0.42, [her()], { hush: 4 }); loud("blow"); found(1); flip(form.pick(4, 5)); quiet(); found(2); },
    twice: () => { spills(form.int(4, 6)); quiet(); found(); spills(form.int(4, 7)); s.numbers.speed = 1; quiet(); found(1); flip(form.pick(3, 4)); loud("blow"); found(2); },
    again: () => { found(); breath(); s.numbers.speed = 1; spills(form.int(6, 9)); loud("blow"); found(1); flip(form.pick(3, 4)); quiet(); found(2); },
    never: () => { spills(form.int(6, 8)); quiet(); found(); flip(1); blow("lost", form.pick(12, 16), { drop: false }); breath(); s.numbers.speed = 3; loud("blow"); found(2); },
  };
  const course = form.pick(Object.keys(ways)); ways[course]();
  // (A song that is over too soon has it once more, from the other side.)
  if (s.time < 118) { flip(form.pick(3, 4)); quiet(); found(2); }
  // ---- The end: it stands; or it begins to fall apart ----
  if (form.chance(0.5)) { tell("undo", 4, 0.45, [her(), him(true)]); tell("last", 4, 0.4, [her(leaves)]); } else { flip(1); tell("undo", 4, 0.45, [her(), him(true)]); tell("last", 4, 0.4, [her()]); }
  // (The slower it is the softer it comes out: he strikes as often, but not as often in a second.)
  s.master = { loud: Number(dec(1 + Math.min(2, Math.max(0, 145 - s.head.bpm) * 0.1))), top: 1 };
  return ready(s, h, seat, { name: "finds", her: n.her, him: n.him, course });
}

// ---- The clocks ----

/** So many in the time of four: what the tempo is multiplied by, and how long one hat lasts before and after. */
export const TURNS = [[5, 4], [4, 3], [6, 5], [7, 5], [5, 4]];
/** Clocks that run side by side and have it noon together. */
const RATES = ["3/2", "4/3", "5/4", "7/4", "2"];
/** A hook and its copy by another clock: he strikes where the two agree. And the hats, in a time of their own, are the next tempo. */
export function clocks(rand, cards, words, tools) {
  const form = rand.fork("form"), [up, down] = form.pick(TURNS), slow = down * Math.round((hers() ? hers().bpm : form.int(136, 154)) / up), it = stage(rand, cards, words, { ...tools, head: { ...tools.head, bpm: slow } }, 0), { s } = it;
  if (s.slip) return s;
  const { h, seat, notes, names: n, base, lets, tale, who, say, draws, opens, leaves, hats } = it, rates = form.shuffle(RATES);
  if (notes.reduce((x, [, b]) => x + b, 0) !== 16) return Object.assign(s, { slip: "not four bars", seats: [], y: 0 });
  // (The same pulse in the one tempo and in the other.)
  const pulse = { slow: down % 2 ? `${down}/${2 * up}` : `${down / 2}/${up}`, fast: "1/2" }, times = (x) => `[[1, ${x}], [1, ${x}, soft(0.4)]]`;
  let rate = rates[0], asks = 0, moved = 0;
  // (The copy is another player, and a little softer.)
  const two = tools.sits(s, cards.second, h.calls), softer = two.make.replace(/level: (-?[\d.]+)/, (_, x) => `level: ${Number(x) - 2}`);
  const one = (tail = []) => ({ id: "lead", name: n.her, make: seat.make, rows: () => "  .play(tale())", loud: 0.15, tail: [...seat.tail, ...tail], fn: tale });
  const other = () => ({ id: "two", name: n.two, make: softer, tail: two.tail, loud: 0.06, fn: () => `// at beat ${16} it is noon on every clock\nconst noon = 16, rate = ${rate}\nconst clock = r => x => noon - (noon - x) / r`, rows: () => "  .play(timed(tale(), clock(rate)))" });
  const agrees = `${base.row}\n${lets}\nconst both = t =>\n  ${n.her}.speaks(t) && ${n.two}.speaks(t)\nfunction* agrees() {\n  for (;;) {\n    const t = now.time, root = way[now.bar % 4]\n    let long = 1/4\n    while (!${n.her}.speaks(t + long)) long += 1/4\n    yield* both(t) ? show("they agree", lets(\n      deep(${n.her}.at(t)) + 7, long, bend(-12)))\n      : lets(deep(root), long)\n  }\n}`;
  const him = (soft) => ({ ...who.low(agrees, "agrees()", { soft, less: 1 }), way: true }), kick = `() => ${n.him}.speaks()`, tick = () => hats[asks++ % hats.length];
  const quiet = (what, bars, more = []) => { rate = rates[++moved % rates.length]; say(what, bars, 0.46, [one(), other(), him(true), ...more]); };
  /** Three bars by themselves and one in which nobody is left. */
  const rests = (i) => { quiet("slowly", 3, [who.pad(i)]); say("hole", 1, 0.4, [one()], { hush: 3 }); };
  /** Before a blow: whole fours of bars, the last of them goes still. */
  const away = (i) => { const bars = form.pick([4], [4], [4, 4]); bars.forEach((b, k) => { const end = k === bars.length - 1; if (!end) quiet("slowly", b, [who.pad(i % 2)]); else { quiet("alone", 2); rate = rates[moved % rates.length]; say("rise", 1, 0.46, [one(), other(), who.rush(1)]); say("hole", 1, 0.4, [one()], { hush: 3 }); } }); };
  const tempo = (x) => { s.head.bpm = x; };
  const at = { slow, fast: (slow / down) * up };
  /** So many bars in one of the two tempi; `own`: the hats keep the pulse of the other. */
  const goes = (which, own, bars, { drop = true, pad = false, turns = false } = {}) => {
    tempo(at[which]);
    const all = parts4(form, bars);
    for (const [k, x] of all.entries()) {
      const thin = k > 0 && (k + all.length) % 3 === 2, kept = own || (turns && !k);
      // (All have it noon as it begins; then each goes its own way again.)
      rate = k ? rates[(moved + k) % rates.length] : "1";
      say(k ? (thin ? "lost" : "press") : turns ? "turned" : form.chance(0.6) ? "noon" : "blow", x, thin ? 0.8 : k ? 1 : 0.97, [one(), other(), him(), who.beat(kick, { hat: kept ? times(pulse[which]) : tick(), open: k % 3 === 1 }), (pad || thin) && who.pad(k % 2)], { drop: !k && drop });
    }
  };
  const opening = form.pick(0, 1, 2), begins = form.pick("slow", "fast"), long = () => form.pick(8, 8, 12);
  if (opening) { tempo(at[begins]); say("open", 4, 0.44, [one(opens)]); if (opening > 1) quiet("join", 4); away(0); }
  const lift = () => { if (s.keys[1]) s.head.key = s.keys[1]; }, falls = () => { s.head.key = s.keys[0]; }, over = begins === "slow" ? "fast" : "slow";
  const ways = {
    // The turn stands in the middle of a blow, with no breath before it.
    through: () => { goes(begins, true, 8); goes(over, false, 8, { turns: true, drop: false }); away(1); lift(); goes(over, false, long(), { pad: true }); rests(1); falls(); goes(begins, true, long(), { turns: true }); },
    // A breath before each.
    breath: () => { goes(begins, true, long()); away(1); goes(over, false, 12, { turns: true }); away(0); lift(); goes(begins, true, long(), { turns: true, pad: true }); },
    // There and back and there again, each only a moment.
    wheel: () => { goes(begins, true, 8); goes(over, false, 4, { turns: true, drop: false }); goes(begins, true, 4, { turns: true, drop: false }); away(0); lift(); goes(over, false, long(), { turns: true }); away(1); falls(); goes(begins, true, long(), { turns: true, pad: true }); },
    // Each tempo once by itself, and then the one in the other.
    moments: () => { goes(begins, false, 8); away(0); goes(over, false, 8); away(1); lift(); goes(begins, true, 8); goes(over, false, long(), { turns: true, drop: false, pad: true }); },
    // Nobody strikes for long, and the clocks have the time to themselves.
    empty: () => { quiet("slowly", 4, [who.pad(1)]); quiet("verse", 4); away(0); goes(over, true, long()); quiet("slowly", 4, [who.pad(0)]); away(1); lift(); goes(begins, false, long(), { turns: true, pad: true }); },
    // It is long in coming.
    late: () => { rests(0); goes(begins, true, 12); away(0); lift(); goes(begins, false, 8); goes(over, false, 12, { turns: true, drop: false, pad: true }); },
  };
  const course = form.pick(Object.keys(ways)); ways[course]();
  if (s.time < 112) { away(1); falls(); goes(over, s.time < 90, s.time < 90 ? 12 : 8, { pad: true }); }
  tempo(at[form.pick("slow", "fast")]); falls();
  rate = rates[moved % rates.length]; say("undo", 4, 0.46, [one(), other(), him(true)]);
  // (The last time each clock comes to its noon: one end for all.)
  rate = rates[(moved + 1) % rates.length]; say("last", 4, 0.42, [one(leaves), other()]);
  driven(s, notes.length / 4);
  return ready(s, h, seat, { name: "clocks", her: n.her, two: n.two, him: n.him, turn: `${up}/${down}`, course });
}
/** Whole fours only: where the clocks have to have begun together. */
const parts4 = (r, bars) => { const out = []; for (let left = bars; left > 0;) { const b = left >= 8 && r.chance(0.3) ? 8 : 4; out.push(b); left -= b; } return out; };

// ---- The house ----

/** Plans of a house: how long each room is, as parts of the whole. A room is a house again. */
const ROOMS = [[3 / 8, 3 / 8, 1 / 4], [1 / 4, 3 / 8, 3 / 8], [3 / 8, 1 / 4, 3 / 8], [3 / 8, 1 / 8, 1 / 4, 1 / 4], [1 / 4, 1 / 4, 3 / 8, 1 / 8], [1 / 2, 1 / 4, 1 / 4], [1 / 4, 1 / 8, 3 / 8, 1 / 4], [1 / 8, 3 / 8, 1 / 4, 1 / 4]];
/** How far the rooms lie over the first. */
const STAIRS = [[0, 4, 2], [0, 5, 2], [0, 2, 4], [0, 4, 5], [0, 3, 1], [0, 2, -2], [0, 4, -3], [0, 1, 4], [0, 2, 5]], LAST = [0, 2, 4, 1, 5, -2];
/** One plan is the hook, the 808, the kick, the hats and the parts of the song; and somebody walks in it, a floor deeper each time the 808 is struck with him, and from the lowest back to the top. */
export function house(rand, cards, words, tools) {
  const form = rand.fork("form"), draw = rand.fork("plan"), LONG = form.pick(64, 96, 96), habit = form.pick([4, 4, 8], [8, 4, 4], [4, 4, 4], [8, 8, 4]), events = form.shuffle(["stairs", "reverse", "walk", "depth", null]), starts = form.pick("grows", "grows", "at once");
  // (Of many houses the one that is sung best.)
  let best = null;
  for (let i = 0; i < 40; i++) {
    const rooms = draw.pick(ROOMS), up = [...draw.pick(STAIRS), draw.pick(LAST)].slice(0, rooms.length), root = draw.pick(1, 3, 4, 5, 6, 8), plan = rooms.map((x, k) => [up[k], x]), of = (n, d, b) => (n < 1 ? [[d, b]] : plan.flatMap(([to, x]) => of(n - 1, d + to, b * x))), all = plan.flatMap(([to]) => of(2, root + to, 16));
    if (all.some(([d]) => d < 1 || d > 15) || new Set(all.map(([d]) => d)).size < 4) continue;
    const y = sung(of(2, root, 16), tools.way, 4) + 0.1 * draw();
    if (!best || y > best.y) best = { y, plan, root, of };
  }
  if (!best) return Object.assign(new Living(rand, cards, words), { slip: "no plan", seats: [], y: 0 });
  const { plan, root, of } = best, motif = { name: "house", inputs: [], notes: () => plan.flatMap(([to]) => of(2, root + to, 16)), rows: () => "" };
  const it = stage(rand, cards, words, tools, 0, { motif, calls: [{ args: [] }], y: Math.min(1, best.y) }), { s } = it;
  if (s.slip) return s;
  const { h, seat, names: n, base, lets, who, say, draws, opens, leaves } = it, four = plan.length > 3, fine = four ? 3 : 4, other = tools.sits(s, cards.second, h.calls);
  if (seat.calls[0].wrap || other.calls[0].wrap) return Object.assign(s, { slip: "nobody lives at that height", seats: [], y: 0 });
  s.names.add("walks"); let back = false, room = 0, to = null, hat = fine, stride = form.pick(6, 12), floors = four ? 2 : 3;
  // (One number of the plan, where the ghost has changed it.)
  const written = () => plan.map(([x, b], k) => [to && k === to[0] ? to[1] : x, b]);
  const text = () => `const plan = [${written().map(([x, b]) => `[${x}, ${num(b)}]`).join(", ")}]${back ? "\n  .reverse()" : ""}\nconst house = (n, d = here, b = 16) =>\n  n < 1 ? [[d, b]] : plan.flatMap(([to, x]) =>\n    house(n - 1, d + to, b * x))\n// ${LONG} bars are a house too. we are in room ${room}\nconst [here, bars] = house(1, ${root}, ${LONG})[${room}]`;
  const her = (depth = 2, tail = []) => ({ id: "lead", name: n.her, make: seat.make, fn: text, rows: () => `  .play(house(${depth}))`, loud: 0.15, tail: [...seat.tail, ...tail] });
  // (He goes through the same rooms; where she who walks there is high up he lets one ring, and else he furnishes it. So each of the two decides what the other will meet. Who has been silent begins at the first room.)
  let away = true;
  const digs = `${base.row}\n${lets}\nfunction* digs() {\n  for (;;) for (const [d, b] of house(1)) {\n    const n = ${n.two}.at() > here + 3 ? 0 : 1\n    for (const [to, x] of house(n, d, b))\n      yield* lets(deep(to), x)\n  }\n}`;
  const low = (soft) => { const fresh = away; away = false; return { ...who.low(digs, "", { soft, steps: motif.notes().map(([d]) => base.of(d)) }), rows: () => `  .play(digs())${fresh ? ".anew()" : ""}` }; };
  // (Who is listened to, or has the plan, stands in the text though he is silent.)
  const still = (v) => { if (v.id === "low") away = true; return { ...v, is: "off" }; };
  const two = (tail = []) => ({ id: "two", name: n.two, make: other.make, tail: [...other.tail, ...tail], loud: 0.06, rows: () => "  .play(walks())", fn: () => `// with each stroke of the 808 a floor deeper\nfunction* walks() {\n  for (let n = 1;;)\n    for (const [d, b] of house(1, here, ${stride})) {\n      if (${n.him}.speaks()) n = n % ${floors} + 1\n      yield* show(\`floor \${n}\`,\n        house(b < 1 ? 0 : n - 1, d, b))\n    }\n}` });
  const beat = (own = {}) => who.beat(`() => ${n.him}.speaks()`, { hat: own.hat === null ? null : `house(${own.hat ?? hat})`, open: own.open, hand: own.hand ?? undefined });
  const tin = (depth) => ({ id: "beat", name: n.beat, make: `drums("${cards.kit}")`, loud: 0.1, fn: () => "", rows: () => `  .hat(house(${depth}))` });
  /** From one note to all of them; or what comes between two rooms. */
  const comes = (long) => {
    if (!room) {
      if (starts === "at once") return 0;
      const all = form.pick(...(long >= 24 ? [[4, 4, 3], [2, 2, 3], [4, 3], [2, 2, 2, 1]] : [[2, 1], [3]])); all.forEach((b, k) => { const deep = Math.min(2, k + (all.length > 2 ? 0 : 1)); say(k ? "join" : "open", b, 0.42 + 0.03 * k, [her(deep, k ? [] : opens), ...(k > 1 ? [still(low()), two()] : [])]); }); say("hole", 1, 0.45, [still(her()), tin(fine + 1)], { hush: 2 }); return all.reduce((a, b) => a + b, 1); }
    const all = long < 16 ? [["alone", 3]] : form.pick([["slowly", 3]], [["alone", 3]], [["verse", 4], ["rise", 3]], [["alone", 2], ["rise", 1]], [["slowly", 4], ["alone", 3]], [["verse", 3]], [["alone", 4], ["slowly", 2], ["rise", 1]]);
    for (const [what, b] of all) say(what, b, 0.46, what === "alone" ? [her(form.pick(1, 2))] : what === "rise" ? [her(), tin(fine)] : [her(), what === "verse" ? low(true) : still(low()), two(), who.pad(room % 2)]);
    say("hole", 1, 0.42, [still(her()), tin(fine + 1)], { hush: form.pick(2, 5 / 2) }); return all.reduce((a, [, b]) => a + b, 1);
  };
  let higher = form.int(0, plan.length - 1);
  for (room = 0; room < plan.length; room++) {
    const long = LONG * plan[room][1], event = events[room];
    s.head.key = room === higher && s.keys[1] ? s.keys[1] : s.keys[0];
    let left = long - comes(long); const at = left > 8 ? form.pick(1, 1, 2) : 1;
    for (let k = 0; left > 0; k++) {
      let b = Math.min(left, habit[(k + room) % habit.length]); if (left - b < 2) b = left; left -= b;
      const thin = k > 0 && (k + room) % 3 === 2, now = k === at ? event : null;
      // (One letter, and every house is another: a stair, the order of the rooms, how long she walks, how deep she goes.)
      if (now === "stairs") { const x = form.int(1, plan.length - 1); to = [x, plan[x][0] + form.pick(1, -1)]; } else if (now === "reverse") back = !back; else if (now === "walk") stride = stride === 6 ? 12 : 6; else if (now === "depth") floors = floors === 2 ? 3 : 2;
      hat = thin ? fine - 1 : fine;
      say(!k ? "blow" : now ? (now === "reverse" ? "turned" : now === "stairs" ? "body" : "deeper") : thin ? "undo" : k % 2 ? "deeper" : "press", b, thin ? 0.78 : k ? 1 : 0.97, [her(), thin ? still(low()) : low(), two(), beat({ hat: thin && form.chance(0.4) ? null : undefined, open: k % 3 === 1 }), (thin || room > 1) && who.pad(k % 2)], { drop: !k });
    }
  }
  room = plan.length - 1;
  say("slowly", 4, 0.44, [her(2), still(low()), two()]); say("undo", 2, 0.42, [her(1)]); say("last", 2, 0.4, [her(0, leaves)]);
  driven(s, (four ? 16 : 9) / 4);
  return ready(s, h, seat, { name: "house", her: n.her, two: n.two, him: n.him, plan });
}
