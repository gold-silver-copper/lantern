// How breakcore rewrites itself. A break is written by a grammar, played, taped,
// and cut: a cut is a line of pieces of tape, `a` to `p` the eighths of its two
// bars, with marks for what is done to them (`c4`, `g<`: see cut.js). So the knife
// is a voice like any other: it has moves, rules, habits it shares with the tune
// and the bass, and a critic. First the rules are a drummer's. After the turning
// point they are a madman's, and the knife has another tape: what it has made of the
// break until then is recorded, and from there on it cuts its own cuts.

import { best } from "./compose.js";
import { cut } from "./cut.js";
import { MOVES, RULES, grown, singable } from "./grow.js";
import { chordAt, hits, inBars, join, phrase, tape } from "./phrase.js";
import { least, mod, q } from "./time.js";

const count = (all, f) => all.filter(f).length, share = (all, f) => (all.length ? count(all, f) / all.length : 0);
const beyond = (x, most) => Math.max(0, x - most), mean = (all) => (all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0);

const LETTERS = "abcdefghijklmnop";

// ---- A break: two bars of sixteenths ----

/** What a kit calls the feet, the time and what falls once; and how fast it is played before it is taped. */
export const KITS = {
  break: { kick: "kick", time: ["hat", "ride", "bell"], once: ["crash", "open"], bpm: [124, 150] },
  studio: { kick: "kick", time: ["hat", "rim", "ride"], once: ["tom", "open", "floor"], bpm: [112, 134] },
  heavy: { kick: "kick", time: ["hat", "ride"], once: ["crash", "china", "floor"], bpm: [118, 130] },
  march: { kick: "bass", time: ["tambourine"], once: ["cymbal"], bpm: [126, 140] },
};
/** What makes one move to a break: feet that talk with the hands, off the beat, never on them; and a second bar that is not the first. */
export function funky({ kick, snare, ghost }) {
  const all = new Set([...kick, ...snare, ...ghost]), hands = new Set(snare), off = count(kick, (i) => i % 4), struck = [...all].sort((a, b) => a - b);
  const talks = count(kick, (i) => hands.has(i + 1) || hands.has(i + 2) || hands.has(i - 2)), hole = Math.max(...struck.map((x, i) => (struck[i + 1] ?? 32) - x));
  const other = count([...Array(16).keys()], (i) => all.has(i) !== all.has(i + 16) || hands.has(i) !== hands.has(i + 16));
  return (kick.includes(0) ? 0 : -4) - 2 * count(kick, (i) => hands.has(i)) - 2 * count(kick, (i) => kick.includes(i + 1) && kick.includes(i + 2))
    + 0.6 * Math.min(3, talks) - 0.8 * Math.abs(off - 4) - beyond(hole, 5) - 0.4 * Math.abs(all.size - 16) - (other ? 0.5 * beyond(other, 6) : 3);
}
/** A break nobody has cut yet: where the hands fall, what the feet say between, what is only breathed on the skin. */
export function breakbeat(rand, kit) {
  const { kick: feet, time, once } = KITS[kit];
  const write = () => {
    // (Hands on two and four, or a little off; or once a bar, on three.)
    const first = rand.pick(4, 4, 4, 4, 6, 8, 2), then = first === 8 ? [] : [first + rand.pick(8, 8, 8, 6, 7, 9)], moved = rand.pick(0, 0, 1, 2, -1, -2);
    const snare = [first, ...then, 16 + first, ...then.map((x) => Math.min(31, 16 + x + moved))];
    const foot = (from, to) => Array.from({ length: to - from }, (_, i) => from + i).filter((i) => rand.chance([0.25, 0.1, 0.4, 0.32][i % 4]));
    const begun = [0, ...foot(1, 8)], kick = [...begun, ...foot(8, 16), ...begun.map((i) => i + 16), ...foot(24, 32)];
    const ghost = snare.flatMap((s) => [s - 1, s + 1, s + 3, s + 5].filter((i) => i > 0 && i < 32 && !snare.includes(i) && !kick.includes(i) && rand.chance(0.32)));
    return { kick, snare, ghost };
  };
  const { kick, snare, ghost } = best(60, write, funky);
  const every = rand.pick(2, 2, 2, 4, 3), fell = rand.pick(0, 14, 26, 30);
  const row = (strokes) => Array.from({ length: 32 }, (_, i) => `${i === 16 ? " " : ""}${strokes(i)}`).join("");
  return hits({
    [feet]: row((i) => (kick.includes(i) ? (i % 16 ? "x" : "X") : "-")), snare: row((i) => (snare.includes(i) ? "X" : ghost.includes(i) ? "o" : "-")),
    [rand.pick(time)]: row((i) => ((i % 16) % every ? "-" : "x")), [rand.pick(once)]: row((i) => (i === fell ? "x" : "-")),
  });
}
/** Two bars of tape told in bars of seven: each is its four beats, and then its first two and its last. */
const inSeven = (two) => join([0, 4].flatMap((at) => [two.slice(at, at + 4), two.slice(at, at + 2), two.slice(at + 3, at + 4)]));
/** When a break is struck hard, each stroke as long as till the next. */
export function strokes(beat, meter, drums = /./) {
  const hard = beat.filter((e) => e.vel > 0.5 && /kick|bass|snare/.test(e.hit) && drums.test(e.hit)), told = meter === 7 ? inSeven(hard) : hard;
  const once = told.events.filter((e, i, all) => !i || !all[i - 1].at.is(e.at));
  return phrase(once.map((e, i) => ({ ...e, dur: (once[i + 1]?.at ?? told.len).minus(e.at) })), told.len);
}
/** The letters under which the knife finds a hand of this break right at the start; and that break turned so that such a hand is on its second beat, where `sings` looks for one. */
export const handsOf = (beat) => beat.events.filter((e) => e.hit === "snare" && e.vel === 1 && e.at % 0.5 === 0).map((e) => LETTERS[2 * e.at]);
export const onTwo = (loop, letter) => { const by = mod(LETTERS.indexOf(letter) / 2 - 1, 8); return by ? join(loop.skip(by), loop.take(by)) : loop; };
/** A bass that stands where the feet do, over whatever chord there is: home first, and in the gaps an octave, a fifth, a step from under. */
export function footing(rand, beat, meter) {
  const told = strokes(beat, meter, /kick|bass/).bars(meter).map((bar) => {
    const at = bar.events.length ? Number(bar.events[0].at) : 0;
    const said = bar.events.map((e, i, all) => {
      const long = Number((all[i + 1]?.at ?? bar.len).minus(e.at)), rings = Math.min(long, rand.pick(1, 3 / 2, 2, 3)), low = i === 0 ? "1" : rand.pick("1", "1", "1'", "1'", "5,", "7,", "3");
      return `^${low}:${q(rings)}${i === 0 ? "!" : ""}${long > rings ? ` -:${q(long - rings)}` : ""}`;
    });
    return `${at ? `-:${q(at)} ` : ""}${said.join(" ")}`;
  });
  return inBars(meter).notes(told.join(" | ")).means("speaks").loop(4 * meter);
}

// ---- The knife ----

/** Four bars of the break as it was taped: where the knife begins. */
export function whole(meter) {
  const two = phrase([...LETTERS].map((hit, i) => ({ at: q(i / 2), dur: q(1 / 2), hit, vel: 1 })), 8);
  return (meter === 7 ? inSeven(two) : two).loop(4 * meter);
}
const read = (hit, by) => { const low = hit[0].toLowerCase(), next = LETTERS[mod(LETTERS.indexOf(low) + by, 16)]; return (low === hit[0] ? next : next.toUpperCase()) + hit.slice(1); };
/** Whether it is this bar's turn: the last of every so many, or with a minus the first. */
const turn = (bar, every) => mod(bar, Math.abs(every)) === (every > 0 ? every - 1 : 0);
/** One beat of every so many bars written anew: `f` is given its pieces, and gives pieces that follow each other. */
function word(x, meter, beat, every, f) {
  const at = (e) => Math.floor(e.at / meter), here = (e) => turn(at(e), every) && Math.floor(e.at % meter) === beat;
  const bars = [...new Set(x.events.filter(here).map(at))];
  const said = bars.flatMap((b) => { let t = q(b * meter + beat); return f(x.events.filter((e) => here(e) && at(e) === b), b).map((e) => { const o = { ...e, at: t }; t = t.plus(e.dur); return o; }); });
  return phrase([...x.events.filter((e) => !here(e)), ...said].sort((a, b) => a.at - b.at), x.len);
}
/** The pieces on one beat of a bar, made to fit into it. */
const wordOf = (x, meter, bar, beat) => { const said = x.events.filter((e) => e.at >= bar * meter + beat && e.at < bar * meter + beat + 1); return said.map((e) => ({ ...e, dur: least(e.dur, q(1 / said.length)) })); };
const marked = (e, mark) => (e.hit.includes(mark) ? e : { ...e, hit: e.hit + mark });

/** Moves that go by the bar, in bars of so many beats, for tune and knife alike. */
const barred = (meter) => ({
  ...MOVES,
  sticks: { terms: 1, make: (_, x, beats) => { const at = x.len.minus(meter); return join(x.take(at), x.skip(at).take(beats).loop(meter)); } },
  breathes: { terms: 1, make: (_, x) => join(x.bars(meter).map((b, i) => (i % 2 ? b.take(meter - 2).lasting(meter) : b))) },
  // Every so many bars are another line's.
  mixes: { terms: 2, make: (_, x, y, every) => { const other = y.bars(meter); return join(x.bars(meter).map((b, i) => (turn(i, every) ? other[i % other.length] : b))); } },
  answers: { terms: 2, make: (_, x, y, up) => join(x.bars(meter).map((b, i) => (i % 2 ? join(b.take(meter - 2), y.loop(x.len).slice(meter * (i - 1), meter * (i - 1) + 2).up(up)) : b))) },
});
/** What a knife can do: to `beat` of every so many bars, what is `done` a mark. */
export const knifeMoves = (meter) => ({
  ...barred(meter),
  // aa: the first of it, and again.
  trips: { terms: 1, make: (_, x, beat, every) => word(x, meter, beat, every, ([e]) => [{ ...e, dur: q(1 / 2) }, { ...e, dur: q(1 / 2) }]) },
  // c4_: one piece as long as the beat, so many times.
  rolls: { terms: 1, make: (_, x, beat, every, done) => word(x, meter, beat, every, ([e]) => [{ ...e, dur: q(1), hit: e.hit[0] + done }]) },
  marks: { terms: 1, make: (_, x, beat, every, done) => word(x, meter, beat, every, (all) => all.map((e) => marked(e, done))) },
  // One beat is said again on another.
  copies: { terms: 1, make: (_, x, from, to, every) => word(x, meter, to, every, (all, b) => { const said = wordOf(x, meter, b, from); return said.length ? said : all; }) },
  reads: { terms: 1, make: (_, x, beat, every, by) => word(x, meter, beat, every, (all) => all.map((e) => ({ ...e, hit: read(e.hit, by) }))) },
  // The same place on the other tape.
  turns: { terms: 1, make: (_, x, beat, every) => word(x, meter, beat, every, (all) => all.map((e) => ({ ...e, hit: (/[a-p]/.test(e.hit[0]) ? e.hit[0].toUpperCase() : e.hit[0].toLowerCase()) + e.hit.slice(1) }))) },
  holes: { terms: 1, make: (_, x, every) => word(x, meter, meter - 1, every, () => []) },
  // This, this, this, and that.
  jokes: { terms: 1, make: (_, x, beat, every) => Array.from({ length: meter - 1 }, (_, to) => to).filter((to) => to !== beat).reduce((y, to) => word(y, meter, to, every, (_, b) => wordOf(x, meter, b, beat)), x) },
  // What only the last bar did every other bar does.
  learns: { terms: 1, make: (_, x) => { const bars = x.bars(meter); return join(bars.map((b, i) => (i % 2 ? bars.at(-1) : b))); } },
});
/** What a tune can do besides what every tune can: trip where the break trips, and tell the joke. */
export const tuneMoves = (meter) => ({
  ...barred(meter),
  trips: { terms: 1, make: (_, x, every) => join(x.bars(meter).map((b, i) => (i % every === every - 1 ? join(b.take(1), b.take(1), b.skip(2)) : b))) },
  jokes: { terms: 1, make: (_, x) => { const bars = x.bars(meter); return join(bars.map((b, i) => (i % 4 === 3 ? b : bars[i - (i % 4)]))); } },
});
export const lowMoves = (meter) => ({
  ...barred(meter),
  jumps: { terms: 1, make: (_, x, every) => { let n = 0; return x.map((e) => (e.at % meter && n++ % every === 0 ? { ...e, oct: (e.oct ?? 0) > 0 ? 0 : 1 } : e)); } },
  trips: { terms: 1, make: (_, x, every) => join(x.bars(meter).map((b, i) => (i % every === every - 1 ? join(b.take(1 / 2), b.take(1 / 2), b.skip(1)) : b))) },
});

// ---- Rules. What has one name is one habit, whoever has it ----

const any = (...all) => ["one of", ...all];
const common = (...names) => RULES.filter((r) => names.includes(r.name));

/** A drummer's: he can still be danced to. */
export const DRUMMER = [
  { name: "stutters", from: "?x", to: ["trips", "?x", any(0, 1, 2, 3), any(1, 2, 2)] },
  { name: "rolls", from: "?x", to: ["rolls", "?x", any(1, 2, 3), any(1, 2, 2), any("3", "4", "4", "6")] },
  { name: "says it again", from: "?x", to: ["copies", "?x", any(0, 0, 1), any(2, 3), any(1, 2, 2)] },
  { name: "reads on", from: "?x", to: ["reads", "?x", any(1, 2, 3), any(1, 2, 2), any(2, 4, 8, -2)] },
  { name: "goes backwards", from: "?x", to: ["marks", "?x", any(1, 2, 3), 2, "<"], weight: 0.7 },
  { name: "holds its breath", from: "?x", to: ["holes", "?x", 2] },
  { name: "answers itself", from: "?x", to: ["mixes", "?x", ["swap", "?x"], any(2, 4)] },
  { name: "comes late", from: "?x", to: ["mixes", "?x", ["late", "?x", any(1 / 2, 1, 3 / 2)], any(2, 4)] },
  ...common("changes its end"),
];
/** A madman's: each is a drummer's gone too far, and he does not leave the first bar alone, by which one knows a break. */
export const MADMAN = [
  { name: "rolls uphill", from: "?x", to: ["rolls", "?x", any(1, 2, 3), any(1, 2, -2, -2), any("6/", "8/", "12\\", "4\\")] },
  { name: "rolls harder", from: ["rolls", "?x", "?b", "?e", "?n"], to: ["rolls", ["rolls", "?x", "?b", "?e", "8"], any(1, 2, 3), "?e", any("12", "16", "6/")] },
  { name: "tells a joke", from: "?x", to: ["jokes", "?x", any(0, 1, 2), any(2, -2, 4)] },
  { name: "looks next door", from: "?x", to: ["turns", "?x", any(0, 1, 2, 3), any(1, 2, -2)] },
  { name: "jumps", from: "?x", to: ["marks", "?x", any(0, 1, 2, 3), any(1, 2, -2), any("^", "^", "v")] },
  { name: "wears out", from: "?x", to: ["marks", "?x", any(0, 1, 2, 3), any(1, 2, -2), "#"] },
  { name: "drags", from: "?x", to: ["marks", "?x", any(1, 2, 3), any(1, 2, -2), "~"] },
  { name: "hurries", from: "?x", to: ["mixes", "?x", ["twice", "?x"], any(-2, -4, 4)] },
  { name: "learns its own mistake", from: "?x", to: ["learns", "?x"], weight: 1.4 },
  { name: "takes the other's rhythm", from: "?x", to: ["mixes", "?x", ["sung", "?x", "other"], any(-2, -4, 2)], weight: 1.6 },
  ...common("is stood on its head"),
];
export const SINGER = [
  ...common("answers itself", "asks higher", "changes its end", "is dressed", "holds its breath", "is answered"),
  { name: "stutters", from: "?x", to: ["trips", "?x", any(2, 2, 4)] },
  { name: "comes late", from: "?x", to: ["then", "?x", ["late", "?x", any(1 / 2, 1)]] },
  { name: "says it again", from: "?x", to: ["mixes", "?x", ["late", "?x", -4], any(2, 4)] },
];
/** What a singer does who has listened to that knife for too long. */
export const POSSESSED = [
  ...common("is stood on its head", "goes backwards at the end", "is laid bare", "takes another's rhythm"),
  { name: "takes the other's rhythm", from: "?x", to: ["mixes", "?x", ["sung", "?x", "other"], any(2, 2, 4)], weight: 1.6 },
  { name: "hurries", from: "?x", to: ["mixes", "?x", ["twice", "?x"], any(2, 4)] },
  { name: "tells a joke", from: "?x", to: ["mixes", "?x", ["jokes", "?x"], any(2, 4)] },
  { name: "goes backwards", from: "?x", to: ["mixes", "?x", ["back", "?x"], any(2, 4)] },
];
export const WALKER = [
  ...common("changes its end", "holds its breath", "is laid bare", "forgets"),
  { name: "stutters", from: "?x", to: ["trips", "?x", any(1, 2)] },
  { name: "jumps", from: "?x", to: ["jumps", "?x", any(2, 3)] },
  { name: "comes late", from: "?x", to: ["then", "?x", ["late", "?x", any(1 / 2, 1)]] },
];
export const RUNNER = [
  { name: "hurries", from: "?x", to: ["then", "?x", ["twice", "?x"]] },
  { name: "takes the other's rhythm", from: "?x", to: ["then", "?x", ["sung", "?x", "other"]], weight: 1.4 },
];
/**
 * So many steps more of a voice's life. `before` is what it has lived: then this is the turning point, and the rules
 * change. Those it never used are gone, those the whole song has got used to weigh more, the wilder ones come in, and
 * what it learnt by itself (`learnt`, which it keeps) it goes on with. `other` is whom it listens to from there on,
 * `home` how far a line is from where the song began: near is good before, and far after.
 */
export function lived(rand, { start, env, way, moves, rules, wilder, good, learnt, apart, home }, many, { habits, before = [], other = null }) {
  const used = new Set(before.map((x) => x.by)), wild = before.length > 0;
  const now = wild ? [...rules.filter((r) => used.has(r.name)), ...wilder].map((r) => ({ ...r, weight: (r.weight ?? 1) + 0.4 * Math.min(3, habits.get(r.name) ?? 0) })) : rules;
  const life = grown(rand, start, { env: { ...env, other }, way, moves, rules: now, many: many + 1, reach: wild ? 0.85 : 0.45, near: wild ? [0.1, 0.42] : [0.08, 0.4], habits, learnt, apart, falls: 1.6, tries: 20, most: 40,
    good: (x, ctx) => good(x, ctx, wild) + (wild ? 2 * home(x) : 0) });
  return [...before, ...life.slice(wild ? 1 : 0)];
}

// ---- The critics ----

const times = (hit) => Number(/\d+/.exec(hit)?.[0] ?? 1);
/** What is done to a piece, by kinds: turned round, rolled, drawn out, tuned, worn, from the other tape. */
const DONE = [/</, /\d/, /~/, /[\^v]/, /#/, /^[A-P]/];
/**
 * Of a cut: the snare is heard where a foot waits for it; one bar is said twice so that the third time can be
 * otherwise, and the fourth is not the second again; what is done to it is done in more ways than one; and it is
 * neither a machine gun nor a hole. `wild` is how much of it ought not to be as it was taped.
 */
export const cutWell = ({ meter, snares }) => {
  const words = (x) => Array.from({ length: Number(x.len) }, (_, t) => x.events.filter((e) => e.at >= t && e.at < t + 1)), said = (b) => b.map((e) => `${e.at % 1}${e.hit}`).join(), taped = words(whole(meter)).map(said);
  return (x, wild) => {
    const beats = words(x), now = beats.map(said), bars = Array.from({ length: x.len / meter }, (_, i) => now.slice(i * meter, (i + 1) * meter).join(" ")), again = bars.length - new Set(bars).size;
    const back = beats.filter((_, t) => (t % meter) % 2 === 1), held = share(back, (b) => b.some((e) => snares.includes(e.hit[0].toLowerCase())));
    // (The same word on and on: twice is a phrase, three times a joke, five a fault.)
    const stuck = Math.max(...now.map((b, i) => { let n = 1; while (b && now[i + n] === b) n++; return n; }));
    const ways = DONE.map((mark) => share(x.events, (e) => mark.test(e.hit)));
    return -2 * Math.abs(share(now, (b, t) => b !== taped[t]) - wild) + Math.min(held, 0.6) - 4 * beyond(share(beats, (b) => !b.length), 0.13) - 0.6 * beyond(x.events.reduce((n, e) => n + times(e.hit), 0) / x.len, 5)
      + (again === 1 ? 0.8 : again === 3 ? -0.8 : 0) - (bars[1] === bars[3] ? 0.5 : 0) - 0.8 * beyond(stuck, 4) - 0.5 * beyond(5, new Set(x.events.map((e) => e.hit[0].toLowerCase())).size)
      - (wild > 0.5 ? 1.6 * share(bars, (b, i) => b === taped.slice(i * meter, (i + 1) * meter).join(" ")) : 0) + 0.25 * Math.min(4, count(ways, (w) => w > 0)) - 3 * ways.reduce((n, w) => n + beyond(w, 0.3), 0);
  };
};
/** The most times one note is said in a row. */
const run = (x) => { let [n, most, was] = [0, 0, null]; for (const { degree } of x.events) { n = degree === was ? n + 1 : 1; was = degree; most = Math.max(most, n); } return most; };
const rests = (x, way) => { const last = x.events.reduce((a, e) => (a && a.at >= e.at ? a : e), null); return last && last.dur >= 1 && (!way || chordAt(way, last.at).some((c) => mod(c - last.degree, 7) === 0)); };
/** Of a tune that began as `seed`: it can be sung, one bar of it is still said in the rhythm it was known by, it leans on its chords, does not nag, is more than one bar, and has a place to rest at its end. */
export const hummed = (seed, meter) => {
  const beaten = (bar) => bar.events.map((e) => `${e.at}/${e.dur}`).join(), first = beaten(seed.bars(meter)[0]);
  return (x, { way }) => {
    const strong = x.events.filter((e) => e.dur >= 1), leans = way ? share(strong, (e) => chordAt(way, e.at).some((c) => mod(c - e.degree, 7) === 0)) : 1;
    const nags = share(x.events, (e, i, all) => i > 1 && e.degree === all[i - 1].degree && e.degree === all[i - 2].degree), short = share(x.events, (e) => e.dur < 1 / 2);
    return singable(x) + 0.5 * Math.min(2, count(x.bars(meter), (b) => beaten(b) === first)) + 1.2 * leans - 4 * beyond(nags, 0.1) - 0.7 * beyond(run(x), 3) - 1.5 * beyond(short, 0.4) - 0.5 * beyond(5, new Set(x.bars(meter).map((b) => b.events.map((e) => `${e.at}${e.degree}`).join())).size * (8 / x.bars(meter).length)) - (x.events.length < 8 ? 3 : 0) + (rests(x, way) ? 0.7 : 0);
  };
};
/** Of a bass: it is there on the first beat, and leaves the feet room. */
export const footed = (meter) => (x) => {
  const bars = x.bars(meter);
  return 2 * share(bars, (b) => b.events[0]?.at.is(0)) - 1.5 * beyond(x.events.length / x.len, 1.8) - 3 * beyond(0.35, x.events.length / x.len) - 0.3 * share(x.events, (e) => e.oct > 0);
};

// ---- From lines to sound ----

/** Two beats of every four begin with a stroke whatever is done: a foot has to find the floor. */
const floors = (len, meter) => Array.from({ length: Number(len) }, (_, t) => t).filter((t) => t % meter < 2 || t % 4 < 2);
function grounded(x, meter, plain) {
  const under = floors(x.len, meter).filter((t) => !x.events.some((e) => e.at.is(t))).map((t) => { const e = x.events.findLast((o) => o.at < t && t < o.at.plus(o.dur)); return e ? { ...e, at: q(t), dur: e.at.plus(e.dur).minus(t) } : plain.events.find((o) => o.at.is(t)); });
  return phrase([...x.events, ...under].sort((a, b) => a.at - b.at), x.len);
}
/** Who is struck in some tape, on which sixteenth, and whether he is higher, lower or worn: what an ear goes by. */
function struck(line) {
  const out = [];
  for (const { at, dur, tape: { beat }, from, rate, slow = 1, rev, crush } of line.events) {
    const speed = rate / slow, span = dur * speed, how = [rate > 1.2 && "^", rate < 0.85 && "v", crush && "#"].filter(Boolean);
    for (const h of beat.events) { const d = h.at - from; if (h.vel > 0.5 && /kick|bass|snare/.test(h.hit) && d > -0.01 && d < span - 0.01) out.push([at + (rev ? Math.max(0, span - d - speed / 4) : d) / speed, [h.hit === "bass" ? "kick" : h.hit, ...how]]); }
  }
  return out;
}
/** Tape drawn out to twice its length: on one that was cut before a piece is several, and each begins twice as late too. */
const drawnOut = (line) => line.slow(2, 0.04).map((e) => ({ ...e, at: e.at.times(2), dur: e.dur.times(2) })).lasting(line.len.times(2));
/**
 * Two tapes under a knife. `sound` is a line of pieces as tape, each until the next; `hear` is who is struck in it and
 * when. (A piece is cut once and kept: the same few come again and again.)
 */
export function deck([loop, other], meter) {
  const plain = whole(meter), kept = new Map(), heard = new Map(), floor = cut(loop, "a");
  const pieces = (x) => { const { events, len } = grounded(x, meter, plain); return events.flatMap((e, i) => {
    const long = least(e.dur, (events[i + 1]?.at ?? len).minus(e.at)), slow = e.hit.includes("~"), said = slow ? long.over(2) : long, wide = Math.ceil(2 * said), key = `${e.hit}:${long}`;
    if (!wide) return [];
    if (!kept.has(key)) { const piece = cut(loop, `${e.hit[0]}${"_".repeat(wide - 1)}${e.hit.slice(1).replace("~", "")}`, other).take(said), line = slow ? drawnOut(piece) : piece; kept.set(key, { line, strokes: struck(line) }); }
    return [{ at: e.at, ...kept.get(key) }];
  }); };
  const sound = (x) => {
    const all = pieces(x).flatMap(({ at, line }) => line.events.map((o) => ({ ...o, at: o.at.plus(at) })));
    // (On a tape that was cut before there may be a hole where a foot has to be.)
    const under = floors(x.len, meter).filter((t) => !all.some((e) => e.at.is(t))).flatMap((t) => { const next = all.find((e) => e.at > t)?.at ?? x.len; return floor.take(least(q(1 / 2), next.minus(t))).events.map((o) => ({ ...o, at: q(t) })); });
    return phrase([...all, ...under].sort((a, b) => a.at - b.at), x.len);
  };
  const hear = (x) => {
    if (!heard.has(x)) { const out = new Map(); for (const { at, strokes } of pieces(x)) for (const [d, what] of strokes) { const k = Math.floor(4 * (at + d) + 0.01); out.set(k, new Set([...(out.get(k) ?? []), ...what])); } heard.set(x, out); }
    return heard.get(x);
  };
  return { sound, hear };
}
/** How far apart two cuts are to an ear, 0 to 1: `x` and `y` are what is heard of them. */
export const differ = (x, y) => { const none = new Set(); return mean([...new Set([...x.keys(), ...y.keys()])].map((k) => { const [p, r] = [x.get(k) ?? none, y.get(k) ?? none]; return 1 - count([...p], (v) => r.has(v)) / Math.max(p.size, r.size); })); };
/** What is left to dance to in a cut once it is on the tape: a hand in every bar, and no half bar in which nobody is struck. */
export const danced = (x, meter, bars = 4) => {
  const at = (from, to, who) => [...x].some(([k, what]) => k >= from && k < to && (!who || what.has(who))), halves = Array.from({ length: 2 * bars }, (_, i) => i * 2 * meter);
  return -1.6 * share([...Array(bars).keys()], (b) => !at(4 * meter * b, 4 * meter * (b + 1), "snare")) - 3 * share(halves, (k) => !at(k, k + 2 * meter));
};
/** The letters under which a hand is struck at once, on whatever tape. */
export const handsOn = ({ hear }, meter) => { const x = hear(whole(meter)), all = whole(meter).events.filter((e) => x.get(4 * e.at)?.has("snare")).map((e) => e.hit); return [...new Set(all)]; };
/** A line in the rhythm of another, as the tape would be if it were played so. */
export const timed = (line, len) => line.loop(len).map(({ at, dur }) => ({ at, dur, vel: 1, hit: LETTERS[Math.floor(2 * at) % 16] }));
/** The tapes of some breaks, for a knife: near, and hardly any room on them. */
export const recorded = (rand, beats) => beats.map(({ beat, kit, bpm }, i) => tape(beat, kit, { bpm, worn: i ? 0.9 : rand.between(0.3, 0.8), room: rand.between(0.02, 0.08) }));
/** The tape on which one hears where he sat who played it. */
export const inRoom = ({ beat, kit, bpm }) => tape(beat, kit, { bpm, worn: 0.15, room: 1 });

/** A bar that runs out of the scene: a hand or two of this break, quicker and quicker. */
export function rush(rand, snares) {
  const [a, b] = [rand.pick(snares), rand.pick([...snares, "a"])], n = rand.pick([1, 2, 4, 8], [2, 3, 4, 6], [4, 6, 8, 12], [3, 3, 6, 24], [2, 4, 3, 16]);
  return n.map((k, i) => `${i % 2 ? b : a}_${k}${i === 3 ? rand.pick("/", "\\", "<", "") : ""}`).join(" ");
}
/** A line in reach: what is over or under it is sung an octave nearer. */
export const reached = (x, low, high) => x.map((e) => ({ ...e, degree: e.degree > high ? e.degree - 7 * Math.ceil((e.degree - high) / 7) : e.degree < low ? e.degree + 7 * Math.ceil((low - e.degree) / 7) : e.degree }));
/** Turn about: so many beats of one and as many of the other, each where it is. */
export const byTurns = (a, b, each) => join(Array.from({ length: Math.ceil(a.len / each) }, (_, i) => (i % 2 ? b : a).slice(each * i, each * (i + 1))));
/** Four bars of four told in laps of so many beats, each from the head of the next bar on: against the bar, till all is over. */
export const laps = (line, each, len) => join(Array.from({ length: Math.ceil(len / each) }, (_, i) => line.loop(16).slice(4 * (i % 4), 4 * (i % 4) + each))).take(len);
/** Whether one piece of tape goes on where another stops, as if nobody had cut there. */
const goesOn = (a, b) => a.tape === b.tape && a.at.plus(a.dur).is(b.at) && [a, b].every((e) => e.rate === 1 && !e.rev && !e.slow && !e.crush) && Math.abs(mod(b.from - a.from - a.dur + 1, 8) - 1) < 0.01;
/** A cut in which nobody hears the two bars of the break from end to end: where they would be, the tape sticks. */
export const torn = (line) => {
  let [since, was] = [0, null];
  return line.map((e) => {
    const goes = was && goesOn(was, e);
    if (!goes) since = e.at;
    return (was = goes && e.at.plus(e.dur) - since > 7 ? { ...e, from: was.from } : e);
  });
};
/** How often a chord has the root that the two before it had. */
export const stands = (over) => count(over.events, ({ chord: [root] }, i, all) => i > 1 && root === all[i - 1].chord[0] && root === all[i - 2].chord[0]);
