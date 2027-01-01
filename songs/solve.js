// The eight ringers trade ropes, one pair every two bars.
import { genre } from "../ghost/song.js";

const title = "the eighth rope";
const tune = "8, 5, 6, 5, 3, 2, 3, 1", time = "3, 1, 2, 2, 3, 1, 1, 3";
const slow = "n % 4 === 2", quick = "n % 2 === 0", rush = "n > 11 ? roll(3) : n % 2";

// A page begins on an eight-bar boundary. The first three rows after the solo are six bars, their own round.
function score({ start = 16, count = 4, back = false, heat = 1, box, bass, beat, hat, wall, wing, low, hush, extra, slide, high, swing }) {
  const lines = [`// ${title}
const bpm = 144
const key = "f minor"
const heat = ${heat}
const nave = room({ seconds: 4.8, dark: 0.5 })
const stairs = echo({ beats: 3/4, again: 0.39 })

const wrong = row => [...row].${back ? "findLastIndex" : "findIndex"}(
  (x, i) => x > row[i + 1])
const sort = bells => {
  const path = []
  for (;;) {
    path.push(bells.join(""))
    const i = wrong(bells)
    if (i < 0) return path
    const pair = bells.splice(i, 2)
    bells.splice(i, 0, ...pair.reverse())
  }
}
const path = sort([6, 4, 8, 2, 5, 1, 3, 7])
const page = path.slice(${start}${start === 16 ? "" : `, ${start + count}`})`];
  if (bass || wall) lines.push(`const root = id => [0, 1, 3, 4, 5, 6, 5, 4, 1][id]
const way = page.flatMap(s => [s[0], s[4]]).map(root)`);
  if (bass) lines.push(`const floor = sub808({ drive: 3.5, ring: 2.5 })
  .play(way.map(n => [n, 4, ${slide ? "slide" : "hard"}]))${bass === true ? "" : `.level(${bass})`}`);
  lines.push(`
const tune = [0, ${high ? "8, 5, 6, 5, 3, 5, 2, 1" : tune}]
const time = [${swing ? "3, 1, 2, 2, 1, 1, 3, 3" : time}]
const ring = order => {
  const i = wrong(order)
  const pair = order.slice(i, i + 2)
  const sign = i < 0 ? order :
    order.replace(pair, "[" + pair + "]")
  return pin(sign, Array.from(order, (id, k) => [
    tune[id], time[k] / 2,
    pair.includes(id) ? hard : soft(0.75)]))
}
const tower = ${box ? "musicbox()" : 'bell("glass")'}.play(...page.map(ring))`);
  if (low) lines.push("  .and(up(page.flatMap(ring), -7))");
  if (heat < 1) lines.push(`  .level(${box ? -9 : low ? -8 : -6})`);
  if (beat) lines.push(`const pull = (n, b) => {
  const row = page[(b >> 1) % page.length]
  return ${extra ? "n % 12 === 0" : "n === 0"} || n === 4 + +row[4 * (b % 2)]
}
const feet = drums("machine")
  .kick(pull).snare([8])${beat === true ? "" : `.level(${beat})`}${hat ? `\n  .hat(n => ${hat})` : ""}`);
  if (wall) lines.push(`const rafters = supersaw()
  .play(way.map(n => chord(n)))${wall === true ? "" : "\n  .filter(t => 0.2 + t * t * 0.7).level(-12)"}`);
  if (wing) lines.push(`const wings = lead({ octave: 4 })
  .play(${wing === true ? "...page.map(ring)" : `up(page.flatMap(ring), ${wing})`})${heat < 1 ? ".level(-12)" : ""}`);
  if (hush) lines.push(`hush(${hush})`);
  return lines.join("\n");
}

const opening = { heat: 0.48 }, verse = { heat: 0.64, bass: -10, beat: -10 };
const blow = { bass: true, beat: true, hat: rush, wall: true };
const again = { back: true, box: true, heat: 0.42 };
const other = { ...again, heat: 0.6, beat: -11, bass: -11, hat: "n % 4 === 1" };
const last = { ...blow, back: true, wing: 2, extra: true, hat: "n > 12 ? roll(4) : n % 2" };
const part = (bars, why, band, drop = false) => ({ bars, why, text: score(band), drop });
const ROPES = {
  title, code: score(opening),
  commits: [
    { bars: 2, why: "the way dad rang them" },
    part(6, "eight ropes in the tower", { ...opening, start: 0, count: 3 }),
    part(4, "seven of us", { ...opening, start: 3, bass: -10 }),
    part(4, "we took turns running across", { ...verse, start: 3 }),
    part(4, "mind the step", { ...verse, start: 7, hat: slow }),
    part(4, "joe had a better idea", { ...verse, start: 7, hat: slow, wall: "rise" }),
    part(4, "he tied two together", { ...verse, start: 11, hat: quick, wall: "rise", low: true }),
    part(2, "we got as far as the fifth", { ...verse, start: 11, bass: false, hat: rush, wall: "rise", low: true }),
    part(2, "then joe went up", { ...opening, start: 11, low: true }),
    part(3, "we waited", { ...opening, start: 15, count: 1, hush: 4 }),
    part(4, "joe came down", blow, true),
    part(4, "with a pigeon", { ...blow, wing: true }),
    part(4, "we made it an offer", { ...blow, wing: true, high: true, extra: true }),
    part(4, "it declined", { ...opening, box: true }),
    part(4, "so we tried from the other end", { ...again, start: 0, beat: -12, hat: other.hat }),
    part(4, "i had the treble", { ...other, start: 0 }),
    part(4, "joe the tenor", { ...other, start: 4, wing: -2 }),
    part(4, "somebody took the eighth", { ...other, start: 4, wing: -2, hat: "n % 2 === 1" }),
    part(4, "i counted heads", { ...other, start: 8, wing: -2, beat: false }),
    part(4, "once more to be sure", { ...again, start: 8, bass: -11 }),
    part(4, "still seven", { ...again, start: 12 }),
    part(5, "i counted hands", { ...again, start: 12, box: false, hush: 4 }),
    part(4, "sixteen", last, true),
    part(4, "we rang till our palms bled", { ...last, swing: true, slide: true }),
    part(4, "two of us let go", { ...last, slide: true, wing: true, wall: false }),
    part(4, "the eighth rope kept moving", { ...opening, back: true, start: 15, count: 1 }),
  ],
};

export default genre("solve", [ROPES], {
  master: { loud: 2.3, top: 0 },
  house: {
    drums: { level: -0.5, press: 0.2, room: -16 },
    sub808: { level: -4, duck: 0.8 },
    supersaw: { level: -7, octave: 4, detune: 0.72, open: 6600, attack: 0.05, release: 0.4, duck: 0.65, cut: 160, room: -12 },
    "bell glass": { level: -4, octave: 5, room: -7, echo: -14 }, musicbox: { level: -3, room: -8, echo: -12 },
    lead: { level: -6, open: 3000, drive: 1, room: -10, echo: -12, duck: 0.45 },
  },
});
