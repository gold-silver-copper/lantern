// The other ways in which an endless song of trap is made: the hook that finds itself (a sort, and one who hears what has changed places), and the clocks (canons that meet on the blow, hats whose pulse becomes
// the beat, and one who strikes only where two agree). Each is a function that says who plays in each scene; what the scenes are follows from when the thing is solved, or when the clocks meet.

import { pitch, readKey } from "../../music/song.js";
import { LOWEST } from "../song.js";
import { dec, num, wrapped } from "./deal.js";
import { Living } from "./trap-pairs.js";
import { sung } from "./tune.js";

/** The seven steps of a bass in these keys, from the lowest on that is no lower than 41 Hz: how a step is laid there (`of`), and how that is written (`row`). */
export function floor(keys) {
  const under = (d) => Math.min(...keys.map((k) => pitch(readKey(k), d, 1)));
  let low = 1; while (under(low - 1) >= LOWEST) low--; while (under(low) < LOWEST) low++;
  const by = (((-low % 7) + 7) % 7) + 7;
  return { low, of: (d) => ((d + by) % 7) + low, row: `const deep = d => (d + ${by}) % 7${low ? ` ${low < 0 ? "-" : "+"} ${Math.abs(low)}` : ""}` };
}
/** How loud an 808 is that lies there: over 52 Hz each step is heard as louder than the one under it. */
const weight = (keys, steps) => -4.2 - 0.3 * Math.max(0, steps.reduce((n, d) => n + Math.min(...keys.map((k) => pitch(readKey(k), d, 1))), 0) / steps.length - 32);

/** What all of them have: a song with its names, a tale of so many calls laid over who tells it, and the scenes that come back. */
function stage(rand, cards, words, { head, keys, way, hook, sits, hats, hands, wave, goesTo }, calls, given = null) {
  const s = new Living(rand, cards, words);
  Object.assign(s, { head, way, keys });
  for (const x of ["deep", "tale", "wrong", "finds", "hears", "order", "speed", "clock", "noon", "rate", "both", "agrees", "tick", "long", "all", "still", "was", "rush", "house", "plan", "here", "walks", "steps", "bars", "floor", "digs"]) s.names.add(x);
  let h = given; for (let i = 0; i < 60 && !h; i++) { h = hook(rand.fork(`tale ${i}`)); if (h && calls) { const all = h.calls.slice(0, calls).flatMap((c) => (c.m ?? h.motif).notes(...c.args)); if (all.length < 6 || all.length > 10 || new Set(all.map(([d]) => d)).size < 4) h = null; } else if (h) { const all = h.calls.flatMap((c) => (c.m ?? h.motif).notes(...c.args)); if (all.length < 11 || all.some(([, b]) => (4 * b) % 1)) h = null; } }
  if (!h) return { s: Object.assign(s, { slip: "no tale", seats: [], y: 0 }) };
  h.motif.name = s.name("motif"); if (h.fall) h.fall.name = s.name("second");
  s.motif = h.motif;
  const own = calls ? h.calls.slice(0, calls) : h.calls, seat = sits(s, cards.lead, own), notes = seat.calls.flatMap((c) => s.given(c));
  if (notes.some(([d, b]) => d === null || d < 1 || d > 13 || (b * 16) % 1)) return { s: Object.assign(s, { slip: "a tale that has holes", seats: [], y: 0 }) };
  const names = { her: s.name("lead"), two: s.name("lead"), him: s.name("low"), night: s.name("voice"), beat: s.name("drums") }, base = floor(keys), draws = rand.fork("beat"), curves = rand.fork("curves");
  const tale = () => `${[...new Set(own.map((c) => c.m ?? h.motif))].map((m) => m.rows(m.name, m)).join("\n")}\n${wrapped("const tale = () => [", seat.calls.map((c) => s.spelt(c)), "].flat()", 2)}`;
  const moves = (lo, hi) => curves.pick([], [`  .filter(${wave(curves, lo, hi)})`], [`  .filter(${goesTo(curves, lo, hi)})`], [`  .pan(${wave(curves, -0.6, 0.6)})`]), breathes = [moves(0.3, 0.9), moves(0.4, 0.8)], opens = moves(0.5, 1), leaves = curves.pick([], [`  .filter(${goesTo(curves, 0.9, 0.3)})`], [`  .pan(${wave(curves, -0.8, 0.8)})`]);
  const clicks = draws.chance(0.4) ? draws.shuffle([3, 5, 7, 11, 13, 19, 22, 27, 29]).slice(0, 2).sort((a, b) => a - b) : null, kit = cards.kit, sets = `drive: ${dec(rand.int(20, 32) / 10)}, ring: ${dec(rand.int(15, 21) / 10)}`;
  /** Somebody in a scene. */
  const who = {
    pad: (k = 0) => ({ id: "pad", name: names.night, make: cards.pad[0], way: true, rows: () => "  .play(way.map(at => chord(at)))", loud: 0.1, tail: breathes[k] }),
    low: (fn, call, { soft = false, steps = notes.map(([d]) => base.of(d)) } = {}) => ({ id: "low", name: names.him, octave: 1, make: `sub808({ level: ${dec(weight(keys, steps))}, ${sets} })`, fn: () => fn, rows: () => `  .play(${call})`, lows: () => [base.low], tail: soft ? ["  .level(-13)"] : [], loud: soft ? 0.05 : 0.8 }),
    beat: (kick, { hat = null, hand = hands, perc = clicks, open = false, code = "", loud = 0.8, tail = [] } = {}) => ({ id: "beat", name: names.beat, make: `drums("${kit}", { level: -2.8 })`, fn: () => code, loud, tail, rows: () => [...(kick ? [`  .kick(${kick})`] : []), ...(hand ? [`  .clap(${hand})`, `  .snare(${hand})`] : []), ...(perc ? [`  .${kit === "tight-heavy" ? "rim" : "perc"}([${perc.join(", ")}])`] : []), ...(hat ? [`  .hat(${hat})`] : []), ...(open ? ["  .open([14])"] : [])].join("\n") }),
    /** Feet that come nearer: eight times two strokes in the time of one clock that runs ever faster. */
    rush: (bars) => ({ id: "beat", name: names.beat, make: `drums("${kit}")`, loud: 0.2, fn: () => `const rush = x => ${4 * bars} - (${4 * bars} - x) ** 2 / ${4 * bars}\nconst steps = Array(${4 * bars}).fill([1, 1])`, rows: () => "  .kick(timed(steps, x => rush(x) * 15/16))", tail: [`  .filter(${goesTo(curves, 0.2, 0.7)})`] }),
  };
  /** A commit: who plays in it and what it is called. */
  const say = (what, bars, heat, all, { drop = false, hush = 0 } = {}) => { s.voices = all.filter(Boolean).map((v) => ({ is: "on", tail: [], ...v })); s.heat = heat; s.hush = hush; s.say(what, bars, { drop }); };
  return { s, h, seat, notes, names, base, tale, who, say, draws, curves, opens, leaves, hats, soft: "  .level(-13)" };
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
  const { h, seat, notes, names: n, base, tale, who, say, draws, opens, leaves, hats } = it, many = notes.length, form = rand.fork("form");
  // (A round of it is two bars. It is found when the blow comes: so many exchanges lie before that as there are rounds.)
  const first = form.pick(5, 6, 7, 7, 9), one = Array.from({ length: many }, (_, i) => i), all = (many * (many - 1)) / 2;
  let order = null; for (let i = 0; i < 60 && !order; i++) { const x = rand.shuffle(one); if (exchanges(x, 1) === first) order = x; }
  if (!order) { order = [...one]; for (let i = 0, k = 0; i < first; k++) { const at = k % (many - 1); if (order[at] < order[at + 1] && form.chance(0.6)) { order.splice(at, 2, order[at + 1], order[at]); i++; } } }
  const own = { her: () => ({ id: "lead", name: n.her, make: seat.make, rows: () => "  .play(finds())", loud: 0.15, tail: seat.tail,
    fn: () => `${tale()}\nconst wrong = (a, b) => a ${sign > 0 ? ">" : "<"} b\nfunction* finds() {\n  const order = [${order.join(", ")}]\n  for (;;) {\n    for (const i of order) yield tale()[i]\n    for (let k = 0; k < speed; k++) {\n      const i = order.findIndex((x, i) =>\n        wrong(x, order[i + 1]))\n      if (i >= 0)\n        order.splice(i, 2, order[i + 1], order[i])\n    }\n  }\n}` }) };
  const hears = `${base.row}\n// he strikes what has changed places\nfunction* hears() {\n  for (;;) {\n    const all = ${n.her}.tune, n = tale().length\n    const [d, b] = all.at(-1)\n    const [was] = all.at(-1 - n) ?? []\n    const still = \`\${all.slice(-n)}\` ==\n      \`\${all.slice(-2 * n, -n)}\`\n    const plays = still || was !== d || !now.beat\n    yield show(still ? "right" : "not yet",\n      [plays ? deep(d) : rest, b, hard])\n  }\n}`;
  let sign = 1, asks = 0;
  const him = (soft) => who.low(hears, "hears()", { soft }), kick = `() => ${n.him}.speaks()`, hat = () => `tick(${hats.asks[asks++ % hats.asks.length]})`, her = (tail = []) => { const v = own.her(); return { ...v, tail: [...v.tail, ...tail] }; };
  s.numbers = { speed: 1 };
  // ---- It is looked for ----
  const before = 2 * (first + 1), [a, b] = form.pick([4, 4], [4, 2], [2, 4], [4, 6]), rest_ = before - a - b;
  say("open", a, 0.44, [her(opens)]); say("join", b, 0.5, [her(), him(true)]);
  if (rest_ > 4) say("verse", rest_ - 4, 0.56, [her(), him(true), who.beat(null, { hat: hat(), code: hats.code, hand: null, loud: 0.1 })]);
  if (rest_ > 2) say("rise", Math.min(2, rest_ - 2), 0.5, [her(), who.rush(Math.min(2, rest_ - 2))]);
  // (Here it stands for the first time, and nobody hears it: he knows it when it has stood once, and so he has all of it with the blow.)
  say("hole", 2, 0.42, [her()], { hush: 4 });
  const blow = (what, bars, more = {}) => { for (const [k, x] of parts(form, bars).entries()) { const thin = k % 3 === 2; say(k ? (k === 1 && more.found ? "caught" : "press") : what, x, thin ? 0.78 : k ? 1 : 0.97, [her(), him(), who.beat(kick, { hat: thin ? null : hat(), code: thin ? "" : hats.code, open: k % 3 === 1 }), (thin || more.pad) && who.pad(k % 2)], { drop: !k }); } };
  blow("blow", form.pick(10, 12, 14), { found: true });
  // ---- One letter, and it goes the other way: to the same from behind ----
  sign = -1; s.numbers.speed = form.pick(2, 2, 3);
  const turn = 2 * Math.ceil(all / s.numbers.speed) + 2, quiet = form.pick(2, 4), busy = Math.max(4, turn - quiet - 4);
  say("lost", quiet, 0.5, [her(), him(true), form.chance(0.5) && who.pad()]); say("hole", 2, 0.42, [her()], { hush: form.pick(3, 4) });
  blow("blow", busy, {}); say("alone", 2, 0.42, [her()], { hush: 3 });
  blow("caught", form.pick(8, 10, 12), { found: true, pad: draws.chance(0.5) });
  // ---- All at once it is as it was ----
  sign = 1; s.numbers.speed = all + 1; say("slowly", 4, 0.44, [her(), who.pad(1)]); say("rise", 1, 0.45, [her(), who.rush(1)]);
  say("hole", 1, 0.4, [her()], { hush: 3 });
  blow("lets", form.pick(8, 12), { pad: true });
  say("undo", 4, 0.45, [her(), him(true)]); say("last", 4, 0.4, [her(leaves)]);
  driven(s, notes.length / 2);
  return ready(s, h, seat, { name: "finds", her: n.her, him: n.him, first, turn });
}

// ---- The clocks ----

/** So many in the time of four: what the tempo is multiplied by, and how long one hat lasts before and after. */
export const TURNS = [[5, 4], [4, 3], [6, 5], [7, 5], [5, 4]];
/** Clocks that run side by side and have it noon together. */
const RATES = ["3/2", "4/3", "5/4", "7/4", "2"];
/** A hook and its copy by another clock: he strikes where the two agree. And the hats, in a time of their own, are the next tempo. */
export function clocks(rand, cards, words, tools) {
  const form = rand.fork("form"), [up, down] = form.pick(TURNS), slow = down * Math.round(form.int(136, 154) / up), it = stage(rand, cards, words, { ...tools, head: { ...tools.head, bpm: slow } }, 0), { s } = it;
  if (s.slip) return s;
  const { h, seat, notes, names: n, base, tale, who, say, draws, opens, leaves, hats } = it, rates = form.shuffle(RATES);
  if (notes.reduce((x, [, b]) => x + b, 0) !== 16) return Object.assign(s, { slip: "not four bars", seats: [], y: 0 });
  // (The same pulse in the one tempo and in the other.)
  const pulse = { slow: down % 2 ? `${down}/${2 * up}` : `${down / 2}/${up}`, fast: "1/2" }, times = (x) => `[[1, ${x}], [1, ${x}, soft(0.4)]]`;
  let rate = rates[0], asks = 0, moved = 0;
  // (The copy is another player, and a little softer.)
  const two = tools.sits(s, cards.second, h.calls), softer = two.make.replace(/level: (-?[\d.]+)/, (_, x) => `level: ${Number(x) - 2}`);
  const one = (tail = []) => ({ id: "lead", name: n.her, make: seat.make, rows: () => "  .play(tale())", loud: 0.15, tail: [...seat.tail, ...tail], fn: tale });
  const other = () => ({ id: "two", name: n.two, make: softer, tail: two.tail, loud: 0.06, fn: () => `// at beat ${16} it is noon on every clock\nconst noon = 16, rate = ${rate}\nconst clock = r => x => noon - (noon - x) / r`, rows: () => "  .play(timed(tale(), clock(rate)))" });
  const agrees = `${base.row}\nconst both = t =>\n  ${n.her}.speaks(t) && ${n.two}.speaks(t)\n// where two clocks agree he falls into the note\nfunction* agrees() {\n  for (;;) {\n    const t = now.time, d = deep(${n.her}.at(t))\n    let long = 1/4\n    while (!${n.her}.speaks(t + long)) long += 1/4\n    yield both(t) ? show("they agree",\n      [d + 7, long, hard, bend(-12)])\n      : [d, long, hard]\n  }\n}`;
  const him = (soft) => who.low(agrees, "agrees()", { soft }), kick = `() => ${n.him}.speaks()`, tick = () => `tick(${hats.asks[asks++ % hats.asks.length]})`;
  const quiet = (what, bars, more = []) => { rate = rates[++moved % rates.length]; say(what, bars, 0.46, [one(), other(), him(true), ...more]); };
  /** Before a blow: whole fours of bars, the last of them goes still. */
  const away = (i) => { const bars = form.pick([4], [4], [4, 4]); bars.forEach((b, k) => { const end = k === bars.length - 1; if (!end) quiet("slowly", b, [who.pad(i % 2)]); else { quiet("alone", 2); rate = rates[moved % rates.length]; say("rise", 1, 0.46, [one(), other(), who.rush(1)]); say("hole", 1, 0.4, [one()], { hush: 3 }); } }); };
  const blow = (what, bars, own, { pad = false } = {}) => {
    for (const [k, x] of parts4(form, bars).entries()) {
      const thin = k % 3 === 1 && bars > 8;
      // (All have it noon as it begins; then each goes its own way again.)
      rate = k ? rates[(moved + k) % rates.length] : "1";
      say(k ? (thin ? "lost" : "press") : what, x, thin ? 0.8 : k ? 1 : 0.97, [one(), other(), him(), who.beat(kick, own ? { hat: times(pulse[own]), open: k > 1 } : { hat: tick(), code: hats.code, open: k > 1 }), (pad || thin) && who.pad(k % 2)], { drop: !k });
    }
  };
  const tempo = (x) => { s.head.bpm = x; };
  const opening = form.pick(0, 1, 2);
  if (opening) { say("open", 4, 0.44, [one(opens)]); if (opening > 1) quiet("join", 4); away(0); }
  // ---- Slow, and the hats already know better ----
  blow("blow", opening ? 8 : 12, "slow"); away(1);
  // ---- The same hat, and it is the beat ----
  tempo((slow / down) * up); blow("count", 4, "fast"); blow2();
  function blow2() { for (const [k, x] of parts4(form, 12).entries()) { const thin = k === 1; rate = rates[(moved + k + 1) % rates.length]; say(thin ? "lost" : "press", x, thin ? 0.8 : 1, [one(), other(), him(), who.beat(kick, { hat: tick(), code: hats.code, open: k > 1 }), thin && who.pad(0)]); } }
  away(0);
  const key = s.keys[1]; if (key) s.head.key = key;
  blow("blow", form.pick(8, 12), null, { pad: draws.chance(0.6) });
  // ---- And back: the beat is a hat again ----
  quiet("slowly", 4, [who.pad(1)]); tempo(slow); s.head.key = s.keys[0];
  blow("count", form.pick(8, 12), "slow", { pad: true });
  rate = rates[moved % rates.length]; say("undo", 4, 0.46, [one(), other(), him(true)]);
  // (The last time each clock comes to its noon: one end for all.)
  rate = rates[(moved + 1) % rates.length]; say("last", 4, 0.42, [one(leaves), other()]);
  driven(s, notes.length / 4);
  return ready(s, h, seat, { name: "clocks", her: n.her, two: n.two, him: n.him, turn: `${up}/${down}` });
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
  const form = rand.fork("form"), draw = rand.fork("plan"), LONG = 96;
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
  const { h, seat, names: n, base, who, say, draws, opens, leaves } = it, four = plan.length > 3, fine = four ? 3 : 4, other = tools.sits(s, cards.second, h.calls);
  if (seat.calls[0].wrap || other.calls[0].wrap) return Object.assign(s, { slip: "nobody lives at that height", seats: [], y: 0 });
  s.names.add("walks"); let back = false, room = 0, to = null, hat = fine;
  // (One number of the plan, where the ghost has changed it.)
  const written = () => plan.map(([x, b], k) => [to && k === to[0] ? to[1] : x, b]);
  const text = () => `const plan = [${written().map(([x, b]) => `[${x}, ${num(b)}]`).join(", ")}]${back ? "\n  .reverse()" : ""}\nconst house = (n, d = here, b = 16) =>\n  n < 1 ? [[d, b]] : plan.flatMap(([to, x]) =>\n    house(n - 1, d + to, b * x))\n// ${LONG} bars are a house too. we are in room ${room}\nconst [here, bars] = house(1, ${root}, ${LONG})[${room}]`;
  const her = (depth = 2, tail = []) => ({ id: "lead", name: n.her, make: seat.make, fn: text, rows: () => `  .play(house(${depth}))`, loud: 0.15, tail: [...seat.tail, ...tail] });
  // (He goes through the same rooms; where she who walks there is high up he lets one ring, and else he furnishes it. So each of the two decides what the other will meet. Who has been silent begins at the first room.)
  let away = true;
  const digs = `${base.row}\nfunction* digs() {\n  for (;;) for (const [d, b] of house(1)) {\n    const n = ${n.two}.at() > here + 3 ? 0 : 1\n    for (const [to, x] of house(n, d, b))\n      yield [deep(to), x, hard]\n  }\n}`;
  const low = (soft) => { const fresh = away; away = false; return { ...who.low(digs, "", { soft, steps: motif.notes().map(([d]) => base.of(d)) }), rows: () => `  .play(digs())${fresh ? ".anew()" : ""}` }; };
  // (Who is listened to, or has the plan, stands in the text though he is silent.)
  const still = (v) => { if (v.id === "low") away = true; return { ...v, is: "off" }; };
  const two = (tail = []) => ({ id: "two", name: n.two, make: other.make, tail: [...other.tail, ...tail], loud: 0.06, rows: () => "  .play(walks())", fn: () => `// with each stroke of the 808 a floor deeper\nfunction* walks() {\n  for (let n = 1;;)\n    for (const [d, b] of house(1, here, 4)) {\n      if (${n.him}.speaks()) n = n % ${four ? 2 : 3} + 1\n      yield* show(\`floor \${n}\`,\n        house(b < 1 ? 0 : n - 1, d, b))\n    }\n}` });
  const beat = (own = {}) => who.beat(`() => ${n.him}.speaks()`, { hat: own.hat === null ? null : `house(${own.hat ?? hat})\n    .map(([d, b]) => [d, b, soft(0.35 + b / 2)])`, open: own.open, hand: own.hand ?? undefined });
  const tin = (depth) => ({ id: "beat", name: n.beat, make: `drums("${cards.kit}")`, loud: 0.1, fn: () => "", rows: () => `  .hat(house(${depth}))` });
  /** From one note to all of them; or what comes between two rooms. */
  const comes = (long) => {
    if (!room) { const all = long >= 24 ? [4, 4, 3] : [2, 1]; all.forEach((b, k) => say(k ? "join" : "open", b, 0.42 + 0.04 * k, [her(all.length > 2 ? k : k + 1, k ? [] : opens), ...(k > 1 ? [still(low()), two()] : [])])); say("hole", 1, 0.45, [still(her()), tin(fine + 1)], { hush: 2 }); return all.reduce((a, b) => a + b, 1); }
    const quiet = form.pick([["slowly", 3]], [["alone", 3]], [["verse", 4], ["rise", 3]], [["alone", 2], ["rise", 1]]);
    for (const [what, b] of long < 20 ? [["alone", 3]] : quiet) say(what, b, 0.46, what === "alone" ? [her(form.pick(1, 2))] : what === "rise" ? [her(), tin(fine)] : [her(), what === "verse" ? low(true) : still(low()), two(), who.pad(room % 2)]);
    say("hole", 1, 0.42, [still(her()), tin(fine + 1)], { hush: form.pick(2, 5 / 2) }); return (long < 20 ? 3 : quiet.reduce((a, [, b]) => a + b, 0)) + 1;
  };
  const turned = form.int(1, plan.length - 1);
  for (room = 0; room < plan.length; room++) {
    const long = LONG * plan[room][1];
    s.head.key = room === turned && s.keys[1] ? s.keys[1] : s.keys[0];
    const gone = comes(long); let left = long - gone;
    for (let k = 0; left > 0; k++) {
      const b = left <= 6 ? left : left % 4 ? 4 : form.pick(4, 4, 8), thin = k % 3 === 2; left -= b;
      // (In the room where it happens one number of the plan is another: one wall is moved in every house at once.)
      if (room === turned && k === 1) to = [turned, plan[turned][0] + form.pick(1, -1)];
      const what = !k ? "blow" : room === turned && k === 1 ? "body" : thin ? "undo" : "press";
      if (k) hat = thin ? fine - 1 : fine;
      say(what, b, thin ? 0.78 : k ? 1 : 0.97, [her(), thin ? still(low()) : low(), two(), beat({ hat: thin && k > 3 ? null : undefined, open: k % 3 === 1 }), (thin || room > 1) && who.pad(k % 2)], { drop: !k });
    }
  }
  room = plan.length - 1;
  say("slowly", 4, 0.44, [her(2), still(low()), two()]); say("undo", 2, 0.42, [her(1)]); say("last", 2, 0.4, [her(0, leaves)]);
  driven(s, (four ? 16 : 9) / 4);
  return ready(s, h, seat, { name: "house", her: n.her, two: n.two, him: n.him, plan });
}
