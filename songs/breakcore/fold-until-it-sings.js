// Breakcore: one recursive bar plan drives a scissor edge down to an audio-rate tone at depth 4, a glass chime, and a living break listening to the koto.

const FOLD = {
  title: "fold until it sings",
  code: `
// fold until it sings
const bpm = 184
const key = "f# minor"
const heat = 0.44
const hall = room({ seconds: 2.7, dark: 0.48 })
const delay = echo({ beats: 3/4, again: 0.38 })
const depth = 2, oct = 0, hi = 2
const line = (a, b, e) => [[a, 3/2], [b, 1/2], [e, 2]]
const verse = () => [line(8, 7, 5), line(6, 5, 3),
  line(4, 6, 8), line(7, 5, 1)].flat()
function* play() { for (;;) for (const x of verse())
  yield oct ? [[x[0] - 7, x[0]], x[1]] : x }
const pluck_ = koto({ octave: 4 }).play(play())
const plan = [[0, 3/8], [4, 3/8], [2, 1/4]]
const fold = (n, d = 1, b = 4) => n === 0 ? [[d, b]]
  : plan.flatMap(([u, p]) => fold(n-1, d+u, b*p))
const edge = drums("tight").hat(fold(depth)).level(-8)
const glint = bell("glass").play(fold(2)).level(-11)
const amen = drums("break").ride(n => !(n & 1))
  .kick([0, 2, 10, 11, 16, 18, 26])
  .snare([4, 12, 20, 30]).ghost([7, 9, 15, 23, 25])
  .record(144)
amen.play((i, bar) => i + 8 * (bar % 2)).filter(0.42)
edge.stop(); glint.stop()
`,
  commits: [
    { bars: 4, why: "one sheet, flat on the table" },
    { bars: 4, drop: true, why: "first crease along the grain", change: [["heat = 0.44", "heat = 1"], ["amen.play((i, bar) => i + 8 * (bar % 2)).filter(0.42)\nedge.stop(); glint.stop()", `function* cuts() { for (;;) {
  const i = 2*now.beat, g = fold(Math.min(3, depth))
  let c = 0, t = 0
  for (const [, b] of g) {
    if (t >= i/2 && t < (i+1)/2) c++; t += b }
  const on = c > 1 || pluck_.speaks()
  yield show("d" + depth + ":" + c, i && on
    ? slice(pluck_.speaks() ? 2 : (i + now.bar) % 8, {
      times: Math.min(12, Math.max(2, c * 2)),
      climb: 12*(c > hi), back: (i + now.bar) % 2 })
    : i + 8 * (now.bar % 2)) } }
amen.play(cuts())
const way = [1, 4, 6, 5]
const dig = (r, h = 4) => [[r, 3], [r + h, 1, slide]]
const low = reese({ open: 440, sub: 1 })
  .play(way.flatMap(r => dig(r)))`]] },
    { bars: 4, why: "fold it into thirds", change: [["depth = 2", "depth = 3"]] },
    { bars: 4, why: "eighty-one edges: the hat becomes a pitch", change: [["depth = 3", "depth = 4"]] },
    { bars: 8, why: "smooth it with a palm", change: [["heat = 1", "heat = 0.5"], ["depth = 4", "depth = 2"], ["amen.play(cuts())", "amen.play(cuts()).filter(0.55)"]], add: `const mist = haze("strings")
  .play(way.map(r => chord(r)))
pluck_.stop(); edge.stop()` },
    { bars: 4, why: "a cello traces the fold line", change: [["pluck_.stop(); edge.stop()", `const bow = cello({ octave: 3 })
  .play([[5, 3], [6, 1], [8, 4]],
        [[7, 3], [5, 1], [4, 4]])
pluck_.stop()`]] },
    { bars: 2, why: "tighten the edge", change: [["heat = 0.5", "heat = 0.42"], ["amen.play(cuts()).filter(0.55)", "amen.play(cuts()).filter(t => 0.4 + 0.45 * t)"]], add: "low.stop(); edge.stop(); glint.stop()" },
    { bars: 1, why: "crease hard", change: [["depth = 2", "depth = 4"]], add: "bow.stop(); mist.stop()" },
    { bars: 1, why: "split", change: [["pluck_.stop()", "amen.stop(); hush(3)"]] },
    { bars: 4, drop: true, why: "folded four times over", change: [["heat = 0.42", "heat = 1"], ["depth = 4", "depth = 3"], ["amen.play(cuts()).filter(t => 0.4 + 0.45 * t)", "amen.play(cuts())"], ["amen.stop(); hush(3)\nlow.stop(); edge.stop(); glint.stop()\nbow.stop(); mist.stop()", `const stomp = drums("gabber")
  .kick(n => n === 0 || n === 6 || n === 10)`]] },
    { bars: 4, why: "octaves on the koto. depth four", change: [["oct = 0", "oct = 1"], ["depth = 3", "depth = 4"]] },
    { bars: 4, why: "the bass runs along the seam", change: [["[[r, 3], [r + h, 1, slide]]", "\n  [r, r+7, r, r+h, r+2, r, r+7, r+h].map(n=>[n,1/2])"], ["n === 0 || n === 6 || n === 10", "n % 4 === 0 || n === 14"]] },
    { bars: 8, why: "unfold at half speed", change: [["heat = 1", "heat = 0.46"], ["depth = 4", "depth = 2"], ["amen.play(cuts())", "amen.play(i => slice(i&7, { slow: 2, long: 2 }))\n  .filter(0.6)"]], add: "low.stop(); stomp.stop()\nbow.stop(); edge.stop()" },
    { bars: 2, why: "score the spine", change: [["heat = 0.46", "heat = 0.42"], ["depth = 2", "depth = 4"], ["  .filter(0.6)", "  .filter(t => 0.35 + t / 2)"]], add: "pluck_.stop()" },
    { bars: 1, why: "hold it still", change: [["pluck_.stop()", "amen.stop(); glint.stop()\nmist.stop(); hush(3)"]] },
    { bars: 4, drop: true, why: "up a minor third, every crease singing", change: [["\"f# minor\"", "\"a minor\""], ["heat = 0.42", "heat = 1"], ["depth = 4", "depth = 3"], ["amen.play(i => slice(i&7, { slow: 2, long: 2 }))\n  .filter(t => 0.35 + t / 2)", "amen.play(cuts())"], ["low.stop(); stomp.stop()\nbow.stop(); edge.stop()\namen.stop(); glint.stop()\nmist.stop(); hush(3)", ""]] },
    { bars: 4, why: "depth four again, climb on every edge", change: [["depth = 3", "depth = 4"], ["hi = 2", "hi = 1"], ["n % 4 === 0 || n === 14", "n % 2 === 0"]] },
    { bars: 4, why: "home key, open the paper", change: [["\"a minor\"", "\"f# minor\""], ["heat = 1", "heat = 0.56"], ["amen.play(cuts())", "amen.play((i, bar) => i + 8 * (bar % 2))"]], add: "stomp.stop(); low.stop(); edge.stop()" },
    { bars: 4, why: "just the koto and the crease left in it", change: [["heat = 0.56", "heat = 0.38"], ["oct = 1", "oct = 0"], ["const pluck_ = koto({ octave: 4 }).play(play())", "const pluck_ = koto({ octave: 4 }).play(play())\n  .filter(t => 0.9 - t / 2)"]], add: "amen.stop(); mist.stop()\nbow.stop(); glint.stop()" },
  ],
};

export default FOLD;
