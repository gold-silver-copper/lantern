// She tells the one about the train, and he, who has heard it for forty years, guesses each of her notes before she plays it. Who is caught three times running has to put something in:
// the whole hook, small, in the place of a note. Nobody has written what comes of that. Form, holes, clap and hats are written, and never move.

const head = (heat, key = "f minor") => `// he knows how it ends
const bpm = 140
const key = "${key}"
const heat = ${heat}
const hall = room({ seconds: 2.6, dark: 0.5 })
const delay = echo({ beats: 3/4, again: 0.38 })`;
const OLD = "[7, 6, 7, 5]", NEW = "[11, 6, 10, 5]";
/** What she tells. Before he is there nobody can catch her. */
const tale = (ends, top = 10) => `const ends = ${ends}
const ask = end => [[8, 3/2], [${top}, 1/2], [end, 2]]`;
/** He stands first: when he guesses she has not played yet. */
const pair = (memory, trust, him = "", her = "") => `const memory = ${memory}, trust = ${trust}
const guess = (all, n) => {
  const i = all.findLastIndex((_, i) => n && i >= n
    && \`\${all.slice(i - n, i)}\` == \`\${all.slice(-n)}\`)
  return n && i < 0 ? guess(all, n - 1) : all[i]
}
const deep = d => d && (d + 6) % 7 + 1
const right = t => him.speaks(t)
  && him.at(t) === deep(her.at(t))
function* knows() {
  for (;;) {
    const all = her.tune.filter(([d]) => d)
    const [d, b] = all.at(-1) ?? []
    const left = b - her.since()
    const [to, long] = left > 0 ? [d, left]
      : guess(all, memory) ?? [rest, 1/4]
    yield show(left > 0 ? "late" : \`then \${to}\`,
      [deep(to), long, hard]) }
}
const him = sub808().play(knows())${him}

const tell = (n, d, b) => n < 1 || b < 1 || b % 1
  ? [[d, b]] : up(ask(8), d - 8).flatMap(
    ([to, part]) => tell(n - 1, to, b * part / 4))
function* tells() {
  for (let i = 0, caught = 0;; i++)
    for (const [d, b] of ask(ends[i % 4]))
      for (const note of tell(caught / trust, d, b)) {
        const at = now.time
        yield show(caught ? "caught" : "missed", note)
        caught = right(at) ? caught + 1 : 0 }
}
const her = bell("glass", { octave: 5 }).play(tells())${her}`;
const beat = (hat = "n => n % 2 === 0", more = "", hands = "[8]") => `const beat = drums("tight")
  .kick(() => him.speaks())
  .clap(${hands})
  .snare(${hands})
  .hat(${hat})${more}`;
const NODS = `function* nods() {
  for (;;) yield [right(now.time)
    ? her.at() + 7 : rest, 1/8] }
const mhm = musicbox({ octave: 5 }).play(nods())`;
const pad = (how = "") => `const night = haze("strings")
  .play([1, 6, 3, 1].map(root => chord(root)))${how}`;
const ROLL = "(n, bar) =>\n    bar % 2 && n > 11 ? roll(3, 1) : n % 2 === 0", QUICK = "n =>\n    n > 13 ? roll(6, 1) : n % 4 !== 1", THREES = "(n, bar) =>\n    (16 * bar + n) % 3 === 0 && (n > 9 ? roll(2) : 1)";
const page = (...all) => all.filter(Boolean).join("\n\n");
/** The two of them, and whoever is with them. */
const both = (heat, { ends = OLD, top, key, memory = 1, trust = 3, him, her } = {}, ...others) => page(head(heat, key), tale(ends, top), pair(memory, trust, him, her), ...others);
const SOFT = "\n  .level(-13)", FOUR = { memory: 4 }, OTHER = { ends: NEW, top: 12, key: "g minor", memory: 4 }, LETS = { ...OTHER, trust: 99 };

const KNOWS = {
  title: "he knows how it ends",
  code: page(head(0.42), tale(OLD), `const her = bell("glass", { octave: 5 })
  .play(ends.flatMap(end => ask(end)))`),
  commits: [
    { bars: 4, why: "she is telling the one about the train" },
    { bars: 4, why: "he has been sitting next to her for forty years", text: both(0.5, { him: SOFT }) },
    { bars: 3, why: "she waits until it is quiet", text: both(0.45, {}, pad("\n  .filter(t => 0.3 + 0.5 * t)"), "him.stop()") },
    { bars: 1, why: "as one does, before a good story", text: both(0.42, {}, "him.stop()\nhush(3)") },

    { bars: 4, drop: true, why: "he joins in. always at the same places", text: both(0.95, {}, beat()) },
    { bars: 4, why: "the middle he has. the end he gets wrong", text: both(0.97, {}, beat(ROLL)) },
    { bars: 4, why: "so she says the end again, for him alone", text: both(0.75, {}, beat("[]"), pad()) },
    { bars: 4, why: "he nods, and gets off at the wrong station", text: both(1, {}, beat(QUICK)) },
    { bars: 3, why: "who is telling this", text: both(0.42, {}, pad("\n  .filter(t => 0.7 - 0.3 * t)"), "him.stop()") },
    { bars: 1, why: "you, he says. go on", text: both(0.4, {}, "him.stop()\nhush(3)") },

    { bars: 4, drop: true, why: "tonight he remembers all of it", text: both(1, FOUR, beat(ROLL)) },
    { bars: 4, why: "she puts her sister in, and a dog", text: both(1, FOUR, beat(QUICK)) },
    { bars: 4, why: "he has met the dog", text: both(0.78, FOUR, beat("[14]"), pad()) },
    { bars: 4, why: "the dog had a dream, and in it there was a train", text: both(1, FOUR, beat(THREES)) },
    { bars: 4, why: "where were we", text: both(1, FOUR, beat(QUICK, "", "[8, 28]")) },

    { bars: 4, why: "in bed they go on, without the lamp", text: both(0.5, { ...FOUR, him: SOFT }, NODS) },
    { bars: 4, why: "mhm, says he. only where it is right", text: both(0.48, { ...FOUR, him: SOFT }, NODS, pad("\n  .level(-4)")) },
    { bars: 3, why: "it gets very fine in places", text: both(0.45, { ...FOUR, him: SOFT }, NODS) },
    { bars: 1, why: "and then?", text: both(0.42, FOUR, "him.stop()\nhush(3)") },

    { bars: 4, drop: true, why: "and then it ends otherwise", text: both(1, OTHER, beat(ROLL)) },
    { bars: 4, why: "he sits up", text: both(1, OTHER, beat(THREES)) },
    { bars: 4, why: "forty years, and now there is a lake", text: both(0.78, OTHER, beat("[14]"), pad()) },
    { bars: 4, why: "he is learning. he is eighty one", text: both(1, OTHER, beat(QUICK)) },
    { bars: 4, why: "she sees it, and hurries", text: both(1, OTHER, beat(QUICK, "", "[8, 24, 30]")) },
    { bars: 3, why: "she takes his hand", text: both(0.42, { ...OTHER, him: SOFT }, pad("\n  .filter(t => 0.3 + 0.5 * t)")) },
    { bars: 1, why: "all right, she says", text: both(0.4, OTHER, "him.stop()\nhush(3)") },

    { bars: 4, drop: true, why: "she lets him", text: both(1, LETS, beat(ROLL), NODS) },
    { bars: 4, why: "word for word, the two of them", text: both(1, LETS, beat(QUICK), NODS) },
    { bars: 4, why: "over the lake, with the sister and the dog", text: both(1, LETS, beat(THREES, "", "[8, 28]"), NODS) },
    { bars: 4, why: "she says it more and more softly", text: both(0.45, { ...LETS, him: SOFT, her: "\n  .level(t => -6 * t)" }, NODS) },
    { bars: 4, why: "she is asleep. he begins it for her", text: both(0.42, { ...LETS, him: SOFT }, "her.stop()") },
    { bars: 2, why: "and waits", text: both(0.38, { ...LETS, him: "\n  .level(t => -13 - 8 * t)" }, "her.stop()") },
  ],
};

export default {
  ...KNOWS, look: "trap",
  master: { loud: 0.7, top: 1 },
  house: {
    drums: { level: -3.5, press: 0.45, room: -60 }, sub808: { level: -5.5, drive: 2.6, ring: 1.9, grit: 1.15, duck: { by: "kick", under: 120, much: 0.45 } },
    "bell glass": { level: -3, echo: -14, room: -12 }, "haze strings": { level: -14, octave: 3, room: -10, cut: 200 }, musicbox: { level: -9, echo: -16, room: -9 },
  },
};
