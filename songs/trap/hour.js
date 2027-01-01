// The night when the clocks go forward. Two of them tell the same tune and only have it noon together; the 808 falls where they agree. The hat strikes ten in a bar, which fits nobody, until at two it is three:
// the tempo turns by five to four, and the same hat, not a hair quicker, is the beat.

const head = (heat, bpm = 112, key = "f minor") => `// at two it is three
const bpm = ${bpm}
const key = "${key}"
const heat = ${heat}
const hall = room({ seconds: 2.6, dark: 0.5 })
const delay = echo({ beats: 3/4, again: 0.38 })
const way = [1, 6, 3, 4]`;
const tale = (more = "") => `const ask = (end, by = 10) =>
  [[8, 3/2], [by, 1/2], [7, 1], [end, 1]]
const tale = () => [...ask(5), ...ask(6),
  ...ask(5), ...ask(4, 11)]
const kitchen = bell("glass", { octave: 5 })
  .play(tale())${more}`;
const clocks = (rate, more = "") => `// on every clock it is noon at beat sixteen
const noon = 16, rate = ${rate}
const clock = r => x => noon - (noon - x) / r
const hers = musicbox({ octave: 5 })
  .play(timed(tale(), clock(rate)))${more}`;
const falls = (more = "") => `const deep = d => (d + 6) % 7 + 1
const both = t =>
  kitchen.speaks(t) && hers.speaks(t)
function* agrees() {
  for (;;) {
    const t = now.time, root = way[now.bar % 4]
    let long = 1/4
    while (!kitchen.speaks(t + long)) long += 1/4
    yield both(t) ? show("they agree",
      [deep(kitchen.at(t)) + 7, long, bend(-12)])
      : [deep(root), long, hard]
  }
}
const cellar = sub808({ drive: 2.5 })
  .play(agrees())${more}`;
const beat = (hat, hands = "[8]") => `const stairs = drums("tight")
  .kick(() => cellar.speaks())
  .clap(${hands}).snare(${hands})${hat ? `\n  .hat(${hat})` : ""}`;
const pad = (more = "") => `const street = haze("dark")
  .play(way.map(at => chord(at)))${more}`;
const rush = `const rush = x => 4 - (4 - x) ** 2 / 4
const feet = drums("tight")
  .kick(timed(Array(4).fill([1, 1]), rush))
  .filter(0.4)`;
const TEN = "[[1, 2/5], [1, 2/5, soft(0.4)]]", SAME = "[[1, 1/2], [1, 1/2, soft(0.4)]]", SOFT = "\n  .level(-13)", QUICK = "n => n > 13 ? roll(6) : n % 2 < 1", THREES = "(n, b) => (b + n) % 3 < 1", FEW = "n => n === 6 ? roll(4) : n % 4 < 1";
const page = (...all) => all.filter(Boolean).join("\n\n"), G = "g minor";

const HOUR = {
  title: "at two it is three",
  code: page(head(0.42), tale()),
  commits: [
    { bars: 4, why: "the clock in the kitchen. everybody is asleep" },
    { bars: 4, why: "and hers, from the other flat. it is a little quick", text: page(head(0.46), tale(), clocks("3/2"), falls(SOFT)) },
    { bars: 2, why: "where they meet something falls", text: page(head(0.48), tale(), clocks("5/4"), falls(SOFT), pad()) },
    { bars: 1, why: "one minute to", text: page(head(0.46), tale(), clocks("5/4"), rush) },
    { bars: 1, why: "she has sat up", text: page(head(0.42), tale(), "hush(3)") },

    { bars: 4, drop: true, why: "one o'clock, on all of them", text: page(head(0.97), tale(), clocks("1"), falls(), beat(TEN)) },
    { bars: 4, why: "the tap drips ten to the bar. it fits nobody", text: page(head(1), tale(), clocks("7/4"), falls(), beat(TEN, "[8, 28]")) },
    { bars: 4, why: "at two it is three. and the tap was right", text: page(head(1, 140), tale(), clocks("1"), falls(), beat(SAME)) },
    { bars: 4, why: "an hour is missing, and nobody has looked for it", text: page(head(1, 140), tale(), clocks("4/3"), falls(), beat(QUICK)) },
    { bars: 2, why: "she looks under the bed", text: page(head(0.46, 140), tale(), clocks("3/2"), falls(SOFT), pad("\n  .filter(t => 0.3 + 0.5 * t)")) },
    { bars: 1, why: "not there", text: page(head(0.46, 140), tale(), clocks("3/2"), rush) },
    { bars: 1, why: "what would one do with it", text: page(head(0.42, 140), tale(), "hush(3)") },

    { bars: 4, drop: true, why: "one would dance, says the clock in the kitchen", text: page(head(1, 140, G), tale(), clocks("1"), falls(), beat(THREES), pad()) },
    { bars: 4, why: "hers goes twice as fast. she is late for it", text: page(head(1, 140, G), tale(), clocks("2"), falls(), beat(QUICK)) },
    { bars: 4, why: "they only see each other on the stroke", text: page(head(0.8, 140, G), tale(), clocks("7/4"), falls(), beat(null), pad()) },
    { bars: 4, why: "so they make the most of it", text: page(head(1, 140, G), tale(), clocks("4/3"), falls(), beat(FEW, "[8, 24, 30]")) },
    { bars: 4, why: "in october it is given back", text: page(head(0.46, 140, G), tale(), clocks("5/4"), falls(SOFT), pad("\n  .filter(t => 0.8 - 0.4 * t)")) },
    { bars: 2, why: "with the leaves", text: page(head(0.46, 140, G), tale(), clocks("3/2"), falls(SOFT)) },
    { bars: 1, why: "one minute to, again", text: page(head(0.46, 140, G), tale(), clocks("3/2"), rush) },
    { bars: 1, why: "she has stayed up for it", text: page(head(0.42, 140, G), tale(), "hush(3)") },

    { bars: 4, drop: true, why: "at three it is two. the beat is a tap again", text: page(head(1), tale(), clocks("1"), falls(), beat(TEN), pad()) },
    { bars: 4, why: "one whole hour, and nobody knows what it is for", text: page(head(1), tale(), clocks("2"), falls(), beat(TEN, "[8, 28]"), pad()) },
    { bars: 4, why: "he has come over, in his socks", text: page(head(1), tale(), clocks("1"), falls(), beat(TEN), pad()) },
    { bars: 4, why: "they put the two of them on one shelf", text: page(head(0.46), tale(), clocks("7/4"), falls(SOFT)) },
    { bars: 4, why: "they will never agree. but at noon", text: page(head(0.4), tale(), clocks("3/2")) },
  ],
};

export default {
  ...HOUR, look: "trap",
  master: { loud: 0.6, top: 1 },
  house: {
    drums: { level: -3.2, press: 0.45, room: -60 }, sub808: { level: -6, ring: 1.7, grit: 1.15, duck: { by: "kick", under: 120, much: 0.45 } },
    "bell glass": { level: -3, echo: -14, room: -12 }, "haze dark": { level: -12, octave: 3, room: -10, cut: 200 }, musicbox: { level: -6, echo: -14, room: -10 },
  },
};
