// Breakcore: metric modulation to 200 bpm (150 * 4/3), converging timed canons meeting on the blow, a 17/16 riff shared by kick and bell, and a living break riding the crossing pulse.

const WIRE = {
  title: "two hundred on the wire",
  code: `
// two hundred on the wire
const bpm = 150
const key = "d minor"
const heat = 0.44
const hall = room({ seconds: 2.9, dark: 0.5 })
const delay = echo({ beats: 3/4, again: 0.38 })
const gear = 4/3, oct = 0, bend = 0
const peal = [[5, 3/2], [6, 1/2], [8, 1], [7, 1]]
const tune = () => [...peal, [5, 3/2], [4, 1/2],
  [3, 1], [1, 1]]
function* sing() { for (;;) for (const x of tune()) {
  const k = bend && amen.at() === 2 ? x[0] + 2 : x[0]
  yield oct ? [[k - 7, k], x[1]] : [k, x[1]] } }
const wire = harpsichord({ octave: 4 }).play(sing())
const tick = drums("tight").hat([[1, 3/4]]).level(-6)
const amen = drums("break").ride(n => !(n & 1))
  .kick([0, 2, 10, 11, 16, 18, 26])
  .snare([4, 12, 20, 30]).ghost([7, 9, 15, 23, 25])
  .record(142)
amen.play((i, bar) => i + 8 * (bar % 2)).filter(0.42)
tick.stop()
`,
  commits: [
    { bars: 4, why: "one hundred and fifty, straight on the rail" },
    { bars: 4, why: "three quarters against the bar. listen to it", change: [["heat = 0.44", "heat = 0.5"], ["tick.stop()", ""]] },
    { bars: 3, anew: true, why: "two clocks race for bar four", change: [["heat = 0.5", "heat = 0.54"], ["amen.play((i, bar) => i + 8 * (bar % 2)).filter(0.42)", `const noon = 16
const clock = r => x => noon - (noon - x) / r
const dial = bell("glass").level(-9)
  .play(timed([...peal, ...peal], clock(1)))
const twin = musicbox().level(-9)
  .play(timed([...peal, ...peal], clock(gear)))
amen.play((i, bar) => i + 8 * (bar % 2)).filter(0.42)
amen.stop()`]] },
    { bars: 1, why: "hold your breath before noon", change: [["heat = 0.54", "heat = 0.42"]], add: "dial.stop(); twin.stop(); tick.stop(); hush(3)" },
    { bars: 8, drop: true, why: "the pulse becomes the beat: two hundred", change: [["bpm = 150", "bpm = 150 * 4/3"], ["heat = 0.42", "heat = 1"], ["hat([[1, 3/4]])", "hat([[1, 4/3]])"], ["amen.play((i, bar) => i + 8 * (bar % 2)).filter(0.42)\namen.stop()\ndial.stop(); twin.stop(); tick.stop(); hush(3)", `function* cuts() { for (;;) {
  const i = 2*now.beat, d = wire.at() ?? 0
  const hit = now.time % (1 / gear) < .26
  const on = hit || wire.speaks()
  yield show(gear.toFixed(2), i && on ? slice(
    hit ? 2 : (i + d + now.bar + 56) % 8, {
      times: hit ? 2 + (i + now.bar) % 4 : 2 + i % 3,
      climb: 12 * (hit && i > 4), back: !hit })
    : i + 8 * (now.bar % 2)) } }
amen.play(cuts())
const way = [1, 6, 4, 5]
const low = sub808({ drive: 1.9, ring: 2.2 })
  .play(way.flatMap(r => [[hard(r), 3], [r + 4, 1]]))`]] },
    { bars: 4, why: "shift the gear to three over two", change: [["gear = 4/3", "gear = 3/2"]] },
    { bars: 4, why: "seventeen sixteenths over sixteen, kick and bell", change: [["  .play(way.flatMap(r => [[hard(r), 3], [r + 4, 1]]))", `  .play(way.flatMap(r => [[hard(r), 3], [r + 4, 1]]))
const riff = (r = 1) => [[r, 3/4], [r, 1/2], [r, 3/4],
  [r, 1/2], [r, 3/4], [r, 1/2], [rest, 1/2]]
const stab = bell("glass").play(riff(5)).level(-9)
const kick = drums("gabber").kick(riff()).level(-2)`]] },
    { bars: 8, why: "the four-thirds pulse pulls it back to 150", change: [["bpm = 150 * 4/3", "bpm = 200 * 3/4"], ["heat = 1", "heat = 0.45"], ["amen.play(cuts())", "amen.play(i => slice(i & 7, { slow: 2, long: 2 }))\n  .filter(0.55)"]], add: `const loft = choir({ octave: 3, singers: 3 })
  .play(way.map(r => chord(r))).means("breathes")
low.stop(); kick.stop(); stab.stop()
dial.stop(); twin.stop(); tick.stop()` },
    { bars: 3, anew: true, why: "set the cross-pulse again. race for the drop", change: [["heat = 0.45", "heat = 0.52"], ["gear = 3/2", "gear = 5/4"], ["hat([[1, 4/3]])", "hat([[1, 3/4]])"], ["dial.stop(); twin.stop(); tick.stop()", "amen.stop()"]] },
    { bars: 1, why: "cut the rails", change: [["heat = 0.52", "heat = 0.4"]], add: "dial.stop(); twin.stop(); tick.stop()\nloft.stop(); hush(3)" },
    { bars: 8, drop: true, why: "two hundred again, up a minor third", change: [["bpm = 200 * 3/4", "bpm = 150 * 4/3"], ["\"d minor\"", "\"f minor\""], ["heat = 0.4", "heat = 1"], ["oct = 0", "oct = 1"], ["hat([[1, 3/4]])", "hat([[1, 4/3]])"], ["amen.play(i => slice(i & 7, { slow: 2, long: 2 }))\n  .filter(0.55)", "amen.play(cuts())"], ["low.stop(); kick.stop(); stab.stop()\namen.stop()\ndial.stop(); twin.stop(); tick.stop()\nloft.stop(); hush(3)", ""]] },
    { bars: 4, why: "she hears the snare now and climbs out of its way", change: [["bend = 0", "bend = 1"], ["gear = 5/4", "gear = 3/2"]] },
    { bars: 4, why: "pull the kick and bass. hear the clocks alone", change: [["heat = 1", "heat = 0.56"], ["amen.play(cuts())", "amen.play(cuts()).level(-4)"]], add: "low.stop(); kick.stop()" },
    { bars: 4, why: "drop back in for the last lap", change: [["heat = 0.56", "heat = 1"], ["amen.play(cuts()).level(-4)", "amen.play(cuts())"], ["low.stop(); kick.stop()", ""]] },
    { bars: 4, why: "home key, back down to one fifty", change: [["\"f minor\"", "\"d minor\""], ["bpm = 150 * 4/3", "bpm = 200 * 3/4"], ["heat = 1", "heat = 0.52"], ["oct = 1", "oct = 0"], ["amen.play(cuts())", "amen.play((i, bar) => i + 8 * (bar % 2))"]], add: "low.stop(); kick.stop(); stab.stop()\ndial.stop(); twin.stop(); tick.stop()" },
    { bars: 4, why: "just the wire cooling down", change: [["heat = 0.52", "heat = 0.38"], ["const wire = harpsichord({ octave: 4 }).play(sing())", "const wire = harpsichord({ octave: 4 }).play(sing())\n  .filter(t => 0.9 - t / 2)"]], add: "amen.stop(); loft.stop()" },
  ],
};

export default WIRE;
