// On her first night somebody has mixed up the books. Each time the tune has been played she exchanges two that stand wrong; the cart strikes what she has moved, and the root under all else. When nothing is
// wrong any more the whole tune stands there. And then she reads the shelf from the other end.

const head = (heat, key = "c# minor") => `// the new librarian
const bpm = 142
const key = "${key}"
const heat = ${heat}
const hall = room({ seconds: 2.8, dark: 0.45 })
const delay = echo({ beats: 3/4, again: 0.36 })
const way = [1, 6, 1, 5]`;
const shelf = ({ sign = ">", speed = 1, order = "2, 0, 1, 5, 3, 7, 4, 6", more = "" } = {}) => `const ask = (end, top = 10) =>
  [[8, 3/2], [top, 1/2], [7, 1], [end, 1]]
const tale = () => [...ask(5), ...ask(10, 12)]

const wrong = (a, b) => a ${sign} b
const speed = ${speed}
function* sorts() {
  const shelf = [${order}]
  for (;;) {
    for (const book of shelf)
      yield show(shelf.join(" "), tale()[book])
    for (let n = 0; n < speed; n++) {
      const i = shelf.findIndex((book, i) =>
        wrong(book, shelf[i + 1]))
      if (i >= 0)
        shelf.splice(i, 2, shelf[i + 1], shelf[i]) }
  }
}
const her = bell("glass", { octave: 5 })
  .play(sorts())${more}`;
const cart = (more = "") => `const deep = d => (d + 11) % 7 + 3
function* hears() {
  for (;;) {
    const all = her.tune, n = tale().length
    const [d, b] = all.at(-1), was = all.at(-1 - n)
    const still =
      \`\${all.slice(-n)}\` == \`\${all.slice(-2 * n, -n)}\`
    yield still || was?.[0] !== d
      ? show(still ? "right" : "moved",
        [deep(d), b, hard])
      : [deep(way[now.bar % 4]), b, soft(0.55)] }
}
const him = sub808({ drive: 2.6 }).play(hears())${more}`;
const beat = (hat, hands = "[8]") => `const beat = drums("tight")
  .kick(() => him.speaks())
  .clap(${hands}).snare(${hands})${hat ? `\n  .hat(${hat})` : ""}`;
const night = (more = "") => `const lamp = haze("strings")
  .play(way.map(at => chord(at)))${more}`;
const SOFT = "\n  .level(-13)", EIGHTHS = "n => n > 13 ? roll(3) : n % 2 < 1", THREES = "(n, b) => (b + n) % 3 < 1", QUICK = "n => n > 12 ? roll(6) : n % 2 < 1", FEW = "n => n === 10 ? roll(6) : n % 4 < 1";
const page = (...all) => all.filter(Boolean).join("\n\n"), BACK = { sign: "<", speed: 2 }, HOME = { sign: ">", speed: 29 };

const SHELF = {
  title: "the new librarian",
  code: page(head(0.42), shelf()),
  commits: [
    { bars: 4, why: "on her first night somebody has mixed up the books" },
    { bars: 4, why: "two at a time, she thinks. it is a long shelf", text: page(head(0.46), shelf(), cart(SOFT)) },
    { bars: 4, why: "where she has been the cart stands", text: page(head(0.5), shelf(), cart(SOFT), night("\n  .filter(t => 0.3 + 0.5 * t)")) },
    { bars: 2, why: "one more, and then one", text: page(head(0.46), shelf(), cart(SOFT)) },
    { bars: 2, why: "she steps back", text: page(head(0.42), shelf(), "hush(4)") },
    { bars: 4, drop: true, why: "so that is the tune", text: page(head(0.97), shelf(), cart(), beat(EIGHTHS)) },
    { bars: 4, why: "it was there all the time. only not in this order", text: page(head(1), shelf(), cart(), beat(QUICK)) },
    { bars: 4, why: "the old man at table four looks up", text: page(head(0.78), shelf(), cart(), beat(null), night()) },
    { bars: 4, why: "he reads from right to left, he says", text: page(head(0.46), shelf(BACK), cart(SOFT), night("\n  .filter(t => 0.8 - 0.4 * t)")) },
    { bars: 2, why: "she looks at the whole wall", text: page(head(0.42), shelf(BACK), "hush(4)") },
    { bars: 4, drop: true, why: "all of them, then. from the other end", text: page(head(1), shelf(BACK), cart(), beat(THREES)) },
    { bars: 4, why: "for a while nobody finds anything", text: page(head(1), shelf(BACK), cart(), beat(FEW)) },
    { bars: 4, why: "b stands in the middle of q", text: page(head(0.8), shelf(BACK), cart(), beat(null), night()) },
    { bars: 4, why: "the cart has a wheel that sings", text: page(head(1), shelf(BACK), cart(), beat(THREES, "[8, 28]")) },
    { bars: 6, why: "two more. she is quite warm now", text: page(head(1), shelf(BACK), cart(), beat(QUICK)) },
    { bars: 2, why: "she puts her hand on the last one", text: page(head(0.42), shelf(BACK), "hush(5)") },
    { bars: 4, drop: true, why: "it is the same tune. it walks towards us", text: page(head(1), shelf(BACK), cart(), beat(EIGHTHS)) },
    { bars: 4, why: "he nods. he has waited for it since march", text: page(head(1), shelf(BACK), cart(), beat(QUICK, "[8, 24, 30]"), night()) },
    { bars: 4, why: "in the morning the others come. they read from the left", text: page(head(0.45), shelf(HOME), night("\n  .filter(t => 0.4 + 0.4 * t)")) },
    { bars: 2, why: "one breath, and all at once", text: page(head(0.42), shelf(HOME), "hush(4)") },
    { bars: 4, drop: true, why: "nobody has noticed anything", text: page(head(1, "d minor"), shelf(HOME), cart(), beat(EIGHTHS), night()) },
    { bars: 4, why: "except the old man, and he hums", text: page(head(1, "d minor"), shelf(HOME), cart(), beat(THREES)) },
    { bars: 4, why: "every book says its line", text: page(head(1, "d minor"), shelf(HOME), cart(), beat(QUICK, "[8, 28]"), night()) },
    { bars: 4, why: "she turns the lamps off, table by table", text: page(head(0.45, "d minor"), shelf(HOME), cart(SOFT)) },
    { bars: 4, why: "one he has taken home. she leaves the gap", text: page(head(0.4, "d minor"), shelf({ ...HOME, more: "\n  .filter(t => 0.9 - 0.5 * t)" })) },
  ],
};

export default {
  ...SHELF, look: "trap",
  master: { loud: 0.9, top: 1 },
  house: {
    drums: { level: -3.2, press: 0.45, room: -60 }, sub808: { level: -5, ring: 1.7, grit: 1.15, duck: { by: "kick", under: 120, much: 0.45 } },
    "bell glass": { level: -3, echo: -14, room: -12 }, "haze strings": { level: -14, octave: 3, room: -10, cut: 200 },
  },
};
