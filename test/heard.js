// node test/heard.js: what each gesture is worth, and that none is there that cannot be heard. Every passage as it is performed
// against the same without that gesture, equally loud: how many dB a band they differ, he
// alone and in the whole. Beside it what is known not to be heard and what is.
//
// node test/heard.js @flute @organ:reed ...: the same for one player and a line of his own,
// alone; twelve times, each time somebody of another temper. (A player asked for by more than
// a kind: @strange:{"by":"pluck","on":"throat"}.)

import { passages, render, unlike } from "./passages.js";
import { hits, notes } from "../music/phrase.js";
import { BEATS } from "../music/groove.js";
import { MEANS } from "../music/play.js";
import { perform, song } from "../music/song.js";
import { Biquad } from "../players/dsp.js";
import * as PLAYERS from "../players/index.js";

const shelf = (s, db) => Object.fromEntries(["L", "R"].map((k) => { const q = new Biquad(48000, "shelf", 2000, 0.6, db); return [k, s[k].map((x) => q.run(x))]; }));
const quiet = (s) => { let a = 1; const r = () => (a = (a * 48271) % 2147483647) / 2147483647 - 0.5; return { L: s.L.map((x) => x + r() * 2e-5), R: s.R.map((x) => x + r() * 2e-5) }; };
/** A line with long notes and quick ones, a leap and a sigh, for each thing it may mean. */
const LINE = notes`5:3/2 6:1/2 8:2 | 7:1/2 6:1/2 5:1 3:2 | 4:1 5:1/2 6:1/2 9:3/2 8:1/2 | 7:3 -:1`;
/** And for who drums: a beat with ghosts, a fill and a crash. */
const BEAT = hits({ kick: "X-----x-X-x-----", snare: "----X--o-o--X--o", hat: "x-x-x-x-x-x-x-x-", crash: "X--------------- ----------------" });
const own = (said) => {
  const [, name, kind] = /^@(\w+):?(.*)$/.exec(said), x = PLAYERS[name](...(kind ? [kind[0] === "{" ? JSON.parse(kind) : kind] : [])), can = Object.keys(x.can ?? {}).filter((g) => g !== "tone");
  const beats = name === "drums", line = beats ? BEAT : LINE, words = beats ? Object.keys(BEATS) : Object.keys(MEANS).filter((word) => can.some((g) => g in MEANS[word])), wide = { ...x, room: -60, echo: -60 };
  return Array.from({ length: 12 }, (_, i) => ({ genre: said, n: i + 1, scene: words[i % words.length], name, who: "x", start: 0, long: 9 * 48000, made: { ...song({ bpm: 108, players: { x: wide } }, function* () { yield { bars: 4, heat: beats ? 0.5 + 0.5 * (i % 2) : 0.7, x: line.means(words[i % words.length]) }; }), seed: `heard/${i}` } }));
};
const said = process.argv.slice(2), about = said.length ? said.flatMap(own) : await passages();
const show = ({ mean, most, louder, cents }) => `${mean.toFixed(2)} (${most.toFixed(1)}) ${louder >= 0 ? "+" : ""}${louder.toFixed(1)} ${cents.toFixed(0)}c`.padEnd(23), sums = new Map(), cents = new Map(), most = new Map();
const note = (key, x) => { sums.set(key, [...(sums.get(key) ?? []), x.mean]); cents.set(key, [...(cents.get(key) ?? []), x.cents]); most.set(key, [...(most.get(key) ?? []), x.most]); };
/** The same with a hand that rocks so many cents either way, five and a half times a second: anybody hears thirty, few hear three. */
const rocked = (s, wide) => Object.fromEntries(["L", "R"].map((k) => [k, s[k].map((_, i) => { const p = Math.max(0, Math.min(s[k].length - 2, i + (wide / 1200) * Math.LN2 * (48000 / (2 * Math.PI * 5.5)) * Math.sin((2 * Math.PI * 5.5 * i) / 48000))), j = p | 0; return s[k][j] + (s[k][j + 1] - s[k][j]) * (p - j); })]));
let [spent, plain] = [0, 0];
for (const p of about) {
  const can = Object.keys(p.made.players[p.who].can).filter((g) => g !== "tone"), it = render(p, { alone: true }), all = render(p);
  console.log(`${p.genre} ${p.n} ${p.scene}: ${p.who}, a ${p.name}, from ${(p.start / 48000).toFixed(0)} s, ${(p.long / 48000).toFixed(0)} s; dB a band (the most tenth), and louder by`);
  const rows = [["all of it", (how) => render(p, { flat: true, ...how })], ...["time", ...can].map((g) => [g, (how) => render(p, { without: g, ...how })])];
  for (const [g, f] of rows) { const [a, b] = [unlike(it, f({ alone: true })), unlike(all, f({}))]; note(`${p.name} ${g}, alone`, a); note(`${p.name} ${g}, in the whole`, b); console.log(`   ${g.padEnd(10)} alone ${show(a)} in the whole ${show(b)}`); }
  // (What moves in time is unlike itself however it is played: so what is left without that, too.)
  { const a = unlike(render(p, { still: true, alone: true }), render(p, { flat: true, alone: true })), b = unlike(render(p, { still: true }), render(p, { flat: true })); note(`${p.name} all but time, alone`, a); note(`${p.name} all but time, in the whole`, b); }
  for (const [g, x] of [["noise at -100 dB", quiet(it)], ["0.5 dB of treble", shelf(it, 0.5)], ["2 dB of treble", shelf(it, 2)], ["rocked by 3 cents", rocked(it, 3)], ["rocked by 30 cents", rocked(it, 30)]]) { const a = unlike(it, x); note(`known: ${g}`, a); console.log(`   ${g.padEnd(18)} ${show(a)}`); }
  for (let i = 0; i < 4; i++) { const order = i % 2 ? [false, true] : [true, false]; for (const flat of order) { const { ms } = render(p, { flat }); if (flat) plain += ms; else spent += ms; } }
}
const mean = (all) => (all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0);
console.log("\nMEANS");
for (const [key, all] of [...sums].sort()) console.log(`${key.padEnd(36)} ${mean(all).toFixed(2)}  least ${Math.min(...all).toFixed(2)}  ${mean(cents.get(key)).toFixed(1).padStart(5)} cents  of ${all.length}`);
// (Where it is asked for at all, a gesture has to do more than two decibels of treble, which one just hears; or move the
// pitch by more than eight cents, about twice what a trained ear can tell in a rocking note; or, where it is an event
// and not a colour, make the tenth of the passage it changes most four times as unlike as that.)
const least = mean(sums.get("known: 2 dB of treble").filter((x) => x > 0.4)), used = (all) => mean(all.filter((x) => x > 0));
for (const [key, all] of sums) if (key.endsWith(", alone") && !(used(all) >= least) && !(used(cents.get(key)) >= 8) && !(used(most.get(key)) >= 4 * least)) { console.log(`NOT HEARD: ${key}, ${(used(all) || 0).toFixed(2)} dB where ${least.toFixed(2)} is asked, and ${(used(cents.get(key)) || 0).toFixed(1)} cents`); process.exitCode = 1; }
console.log(`performed against flat: ${(spent / plain).toFixed(3)} of the time`);
