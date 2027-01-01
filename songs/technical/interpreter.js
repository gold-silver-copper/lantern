// Each remembers the other's last sentence. The bass has no tune but the distance between them.
const pair = `// the interpreter
const bpm = 140
const key = "f phrygian"
const heat = 0.7
const hall = room({ seconds: 2, dark: 0.45 })
const ear = 0
const east = [8, 9, 8, 5, 6, 5, 3, 1]
const west = [1, 3, 5, 3, 1, 2, 3, 1]

function* speak(side) {
  for (let i = 0; ; i++) {
    const t = now.time - 8, k = i % 8
    const a = she.at(t), b = he.at(t)
    const by = side * (Math.floor(i / 8) % 6)
    const j = k && k < 7 ? 1 + (k+5+by) % 6 : k
    const n = (side > 0 ? east : west)[j]
    const near = a && b ? (a + b) / 2 : n
    const d = Math.round(n + ear * (near - n))
    const beats = [1, 1/2, 1/2, 2][k % 4]
    yield show(d, [d, beats])
  }
}
const she = bell("glass").play(speak(1))
const he = voice("oh").play(speak(-1))`;

const booth = `const apart = () => Math.abs(she.at() - he.at())
const speed = d => 2 ** (d - 4)
function* relay(was = 0) {
  for (;;) {
    const d = Math.min(7, apart())
    const rate = [speed(was), speed(d)]
    const into = [was * 2/7, d * 2/7]
    const grit = 0.4 + d / 14
    yield show(d, [1, 1/2, slide,
      { rate, into, grit }])
    was = d
  }
}
const me = wobble("yoi", { into: ["talk", "tear"] })
  .play(relay())
const floor = drums("heavy")
  .kick(n => !n || n === 6 || n === 11 && apart() > 3)
  .snare([8])
const hiss = drums("tight").clap([8])
  .hat(n => n%4 === 2 && apart() > 4
    ? roll(3) : !(n%2))`;

const before = (ear, heat, left, right) => pair.replace("ear = 0", `ear = ${ear}`).replace("heat = 0.7", `heat = ${heat}`).replace("speak(1))", `speak(1)).level(${left})`) + `.level(${right})`;
const quiet = `${before(0, 0.35, -6, -6)}\nshe.stop()\nhe.stop()\nhush(3)`;
const full = `${before(0, 1, -11, -11)}\n${booth}`;
const plugs = full.replace("\n\nfunction* speak", "\nconst db = 3 * ear\nfunction* speak")
  .replaceAll("level(-11)", "level(db-11)")
  .replace(".play(relay())", ".play(relay()).level(0.5 - db)")
  .replace(".snare([8])", ".snare([8]).level(1 - db)")
  .replace(".clap([8])", ".clap([8]).level(-db)");
const words = ["[8, 9, 8, 5, 6, 5, 3, 1]", "[5, 3, 5, 1, 8, 7, 6, 1]"];

export default {
  title: "the interpreter", look: "dubstep",
  master: { loud: 2.5, top: 0.5 },
  house: {
    bell: { octave: 4, room: -9, pan: -0.38 }, voice: { octave: 4, room: -10, cut: 190, pan: 0.38 },
    wobble: { level: 0.5, sub: 0.54, duck: 0.64 }, drums: { level: 1, press: 0.45, room: -21 }, "drums tight": { level: 0, press: 0.25, cut: 185, room: -12 },
  },
  code: before(0, 0.72, -2, -60),
  commits: [
    { bars: 4, why: "she takes the east booth" },
    { bars: 4, why: "he takes the west", text: before(0, 0.72, -60, -2) },
    { bars: 4, why: "two panes of glass between them", text: before(0, 0.74, -4, -5) },
    { bars: 4, why: "i get paid by the word", add: 'const clock = drums("tight").hat([2, 6, 10, 14])' },
    { bars: 2, why: "they both lean in", text: before(0.5, 0.52, -5, -6) },
    { bars: 1, why: "i open my mouth", text: quiet },
    { bars: 4, why: "she says fire and he says ice", text: full, drop: true },
    { bars: 4, why: "i say steam", change: [["ear = 0", "ear = 0.25"]] },
    { bars: 4, why: "she says nearer", change: [["ear = 0.25", "ear = 0.5"], ["speak(1)).level(-11)", "speak(1)).level(-3)"]] },
    { bars: 4, why: "he says enough", change: [["ear = 0.5", "ear = 0.75"], ["speak(-1)).level(-11)", "speak(-1)).level(-4)"]] },
    { bars: 4, why: "they start again at the top", text: full },
    { bars: 4, why: "tea break", text: before(0.35, 0.71, -5, -5) },
    { bars: 4, why: "she asks what he really said", text: before(0, 0.74, -1, -60) },
    { bars: 4, why: "he asks me the same thing", text: before(0, 0.74, -60, -1) },
    { bars: 2, why: "there are two plugs on my desk", text: before(0.6, 0.52, -6, -6) },
    { bars: 1, why: "one fits the other", text: quiet },
    { bars: 6, why: "and here we go again", text: plugs, drop: true },
    { bars: 4, why: "i put the two plugs together", change: [["ear = 0", "ear = 1"]] },
    { bars: 4, why: "she changes her mind", text: `${before(1, 1, -4, -11).replace(...words)}\n${booth}` },
    { bars: 4, why: "the words don't change", change: [["speak(-1)).level(-11)", "speak(-1)).level(-3)"], [".snare([8])", ".snare([])"], [".clap([8])", ".clap([])"]] },
    { bars: 4, why: "i pull out the plug", text: full.replace(...words) },
    { bars: 4, why: "they finish each other's sentence", change: [["ear = 0", "ear = 1"]] },
    { bars: 4, why: "i take off the headphones", text: before(1, 0.72, -3, -4) },
    { bars: 4, why: "they're speaking my language", text: before(1, 0.65, -60, -2) },
  ],
};
