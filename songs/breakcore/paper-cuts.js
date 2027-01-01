// Breakcore: paper cuts, rebuilt deep. The piano and the break live, and one recursive paper-fold drives scissor ticks, glass glints, and the break's cuts as the folds deepen to confetti.

const PAPER = {
  title: "paper cuts",
  code: `
// paper cuts
const bpm = 176
const key = "a minor"
const heat = 0.45
const hall = room({ seconds: 2.8, dark: 0.5 })
const delay = echo({ beats: 3/4, again: 0.4 })
const creases = 2, oct = 0, rev = 0, hi = 2
const line = (a, b, e) => [[a, 3/2], [b, 1/2], [e, 2]]
const verse = () => [line(5, 3, 1), line(6, 5, 3),
  line(5, 7, 8), line(7, 5, 4)].flat()
function* play() { for (;;) for (const x of verse())
  yield oct ? [[x[0] - 7, x[0]], x[1]] : x }
const keys = piano({ octave: 4 }).play(play())
const plan = [[0, 3/8], [4, 3/8], [2, 1/4]]
const fold = (n, d = 1, b = 4) => n === 0 ? [[d, b]]
  : plan.flatMap(([u, p]) => fold(n-1, d+u, b*p))
const edge = drums("tight").hat(fold(creases))
  .level(-9)
const glint = bell("glass").play(fold(2)).level(-12)
const amen = drums("break").ride(n => !(n & 1))
  .kick([0, 2, 10, 11, 16, 18, 26])
  .snare([4, 12, 20, 30]).ghost([7, 9, 15, 23, 25])
  .record(138)
amen.play((i, bar) => i + 8 * (bar % 2)).filter(0.45)
edge.stop(); glint.stop()
`,
  commits: [
    { bars: 4, why: "a drummer in the next room, a piano in this one" },
    { bars: 4, drop: true, why: "open the door", change: [["heat = 0.45", "heat = 1"], ["amen.play((i, bar) => i + 8 * (bar % 2)).filter(0.45)\nedge.stop(); glint.stop()", `function* cuts() { for (;;) {
  const i = 2*now.beat, g = fold(Math.min(3, creases))
  let c = 0, t = 0
  for (const [, b] of g) {
    if (t >= i/2 && t < (i+1)/2) c++; t += b }
  const on = c > 1 || keys.speaks()
  yield show("f" + creases + ":" + c, i && on
    ? slice(keys.speaks() ? 2 : (i + now.bar) % 8, {
      times: Math.min(12, Math.max(2, c * 2)),
      climb: 12*(c>hi), back: rev || (i+now.bar)%2 })
    : i + 8 * (now.bar % 2)) } }
amen.play(cuts())
const way = [1, 6, 3, 7]
const dig = (r, h = 4) => [[r, 3], [r + h, 1, slide]]
const low = reese({ open: 420 })
  .play(way.flatMap(r => dig(r)))`]] },
    { bars: 4, why: "first fold. just the corner", change: [["creases = 2", "creases = 3"]] },
    { bars: 4, why: "deeper", change: [["creases = 3", "creases = 4"]] },
    { bars: 8, why: "the piano stops to look at it", change: [["heat = 1", "heat = 0.52"], ["creases = 4", "creases = 2"], ["amen.play(cuts())", "amen.play(cuts()).filter(0.6)"]], add: `const pad = haze("strings")
  .play(way.map(r => chord(r)))
keys.stop(); edge.stop()` },
    { bars: 4, why: "a girl reads the letter backwards", change: [["rev = 0", "rev = 1"], ["keys.stop(); edge.stop()", `const her = voice("ah", { octave: 4 })
  .play([[8, 3], [7, 1], [5, 4]],
        [[8, 3], [10, 1], [9, 4]]).means("aches")
keys.stop()`]] },
    { bars: 2, why: "hold it up to the light", change: [["heat = 0.52", "heat = 0.42"], ["amen.play(cuts()).filter(0.6)", "amen.play(cuts()).filter(t => 0.8 - t / 2)"]], add: "low.stop(); edge.stop(); glint.stop()" },
    { bars: 1, why: "tear", change: [["creases = 2", "creases = 4"], ["0.8 - t / 2", "0.4 + t / 2"]], add: "her.stop(); pad.stop()" },
    { bars: 1, why: "in two", change: [["keys.stop()", "amen.stop(); hush(2)"]] },
    { bars: 4, drop: true, why: "confetti", change: [["heat = 0.42", "heat = 1"], ["creases = 4", "creases = 3"], ["rev = 1", "rev = 0"], ["amen.play(cuts()).filter(t => 0.4 + t / 2)", "amen.play(cuts())"], ["amen.stop(); hush(2)\nlow.stop(); edge.stop(); glint.stop()\nher.stop(); pad.stop()", `const stomp = drums("gabber")
  .kick(n => n === 0 || n === 6 || n === 10)`]] },
    { bars: 4, why: "octaves. she means it now", change: [["oct = 0", "oct = 1"], ["creases = 3", "creases = 4"]] },
    { bars: 4, why: "the bass starts running", change: [["[[r, 3], [r + h, 1, slide]]", "\n  [r, r+7, r, r+h, r+2, r, r+7, r+h].map(n=>[n,1/2])"], ["n === 0 || n === 6 || n === 10", "n % 4 === 0 || n === 14"]] },
    { bars: 8, why: "half as fast. see what it was", change: [["heat = 1", "heat = 0.45"], ["creases = 4", "creases = 2"], ["amen.play(cuts())", "amen.play(i => slice(i&7, { slow: 2, long: 2 }))\n  .filter(0.6)"]], add: "low.stop(); stomp.stop()\nher.stop(); edge.stop()" },
    { bars: 4, why: "the girl again, forwards", change: [["her.stop()", "amen.stop()"], ["heat = 0.45", "heat = 0.4"]] },
    { bars: 2, why: "where are the scissors", change: [["amen.stop()", "keys.stop()"], ["creases = 2", "creases = 4"], ["  .filter(0.6)", "  .filter(t => 0.35 + t / 2)"]] },
    { bars: 1, why: "quiet, now", change: [["keys.stop(); edge.stop()", "amen.stop(); edge.stop()\nglint.stop(); pad.stop(); hush(3)"]] },
    { bars: 4, drop: true, why: "every piece at once", change: [["heat = 0.4", "heat = 1"], ["creases = 4", "creases = 3"], ["amen.play(i => slice(i&7, { slow: 2, long: 2 }))\n  .filter(t => 0.35 + t / 2)", "amen.play(cuts())"], ["low.stop(); stomp.stop()\namen.stop(); edge.stop()\nglint.stop(); pad.stop(); hush(3)", ""]] },
    { bars: 4, why: "up a third. keep going", change: [["\"a minor\"", "\"c minor\""], ["creases = 3", "creases = 4"]] },
    { bars: 4, why: "no more paper", change: [["n % 4 === 0 || n === 14", "n % 2 === 0"], ["hi = 2", "hi = 1"]] },
    { bars: 4, why: "a clean edge", change: [["\"c minor\"", "\"a minor\""], ["heat = 1", "heat = 0.58"], ["amen.play(cuts())", "amen.play((i, bar) => i + 8 * (bar % 2))"]], add: "stomp.stop(); low.stop(); edge.stop()" },
    { bars: 4, why: "piano, one finger, with a plaster on it", change: [["heat = 0.58", "heat = 0.4"], ["oct = 1", "oct = 0"], ["const keys = piano({ octave: 4 }).play(play())", "const keys = piano({ octave: 4 }).play(play())\n  .filter(t => 0.9 - t / 2)"]], add: "amen.stop(); pad.stop()\nher.stop(); glint.stop()" },
  ],
};

export default PAPER;
