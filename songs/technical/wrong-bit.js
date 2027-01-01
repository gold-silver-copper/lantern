// Breakcore union: one 16-bit break lives, scars on every leap of the harp, and late in the song she starts to listen back.

const WRONG = {
  title: "wrong bit stays",
  code: `
// wrong bit stays
const bpm = 174
const key = "e minor"
const heat = 0.44
const hall = room({ seconds: 3.1, dark: 0.48 })
const delay = echo({ beats: 3/4, again: 0.4 })
const seed = 0b1010_0000_1011_0010, gate = 0xffff
const top = 8, leap = 3, hear = 0, flip = 0
const bit = (x, n) => x >>> 15 - (n & 15) & 1
const bin = x => x.toString(2).padStart(16, 0)
const ask = (hi, end) => [[5,3/2], [6,1/2], [hi,1],
  [7, 1], [6, 3/2], [5, 1/2], [end, 2]]
let reg = bin(seed)
function* sing() { for (let k = 0;; k++) {
  const [d,b] = [...ask(top,3),...ask(top+2,1)][k%14]
  const w = hear ? scar.at(now.time - 4) : null
  if (w?.clap) { yield [rest, b/2]; yield [d+2, b/2] }
  else yield show(reg, [w?.rim ? d - 1 : d, b]) } }
const her = harp().play(sing())
const tap = (scars, hit) => [hit, 1/2]
function* spin() { for (let w = seed, last = 0;;) {
  const i = Math.round(now.beat * 2) & 7
  if (her.speaks()) { const d = her.at()
    if (last && Math.abs(d - last) >= leap)
      w ^= 1 << (d + now.bar + i & 15)
    if (bin(w).split(1).length>12) w ^= w>>>4&3855
    last = d }
  const v = (flip ? ~w : w) & gate, df = v ^ seed
  reg = bin(v) + "^" + df.toString(16).padStart(4,0)
  const p = bit(v,i*2), q = bit(v,i*2+1), r = p & q
  yield tap(bin(df), { hat: r && roll(3), clap: r/2,
    bell: !p*q/4, rim: bit(df, i*2)*!r*.35 }) } }
const scar = drums("tight").play(spin())
const amen = drums("break").ride(n => ~n & 1)
  .kick([0, 2, 10, 11, 16, 18, 26])
  .snare([4,12,20,30]).ghost([7,9,15,25]).record(138)
  .play((i, b) => i + 8*(b&1)).filter(0.4)
scar.stop()
`,
  commits: [
    { bars: 4, why: "fresh reel, no creases" },
    { bars: 4, why: "she leaps a fifth; the head leaves a mark", change: [["heat = 0.44", "heat = 0.52"], ["scar.stop()", ""], ["  .play((i, b) => i + 8*(b&1)).filter(0.4)", `  .play((i, b) => { const s = scar.at(), j = i+8*(b&1)
    return !s ? j : s.clap ? slice(i, { times: 4 +
      4*(i&1), climb: i > 5 ? 12 : 0 }) : s.bell
  ? slice(j, { back: 1 }) : s.rim ? (i*3+b)&15 : j })
  .filter(0.45)`]] },
    { bars: 4, why: "a crease does not iron out", change: [["heat = 0.52", "heat = 0.54"], ["  .filter(0.45)", `  .filter(t => 0.4 + 0.35 * t)
const bow = violin().play(function* () {
  for (;;) yield scar.at()?.clap && her.at()
    ? [her.at() + 2, 2] : [rest, 1/2] }())`]] },
    { bars: 2, why: "two creases touch", change: [["heat = 0.54", "heat = 0.44"], ["leap = 3", "leap = 2"], ["  .filter(t => 0.4 + 0.35 * t)", "  .filter(t => 0.35 + 0.55 * t).level(-4.5)"], ["? [her.at() + 2, 2] : [rest, 1/2] }())", "? [her.at() + 2, 2] : [rest, 1/2] }())\nbow.stop()"]] },
    { bars: 1, why: "stop the capstan", change: [["gate = 0xffff", "gate = 0x0000"], ["\n  .filter(t => 0.35 + 0.55 * t).level(-4.5)", ""], ["bow.stop()", "bow.stop(); amen.stop(); her.stop()\nscar.stop(); hush(3)"]] },
    { bars: 8, drop: true, why: "let it run", change: [["heat = 0.44", "heat = 1"], ["leap = 2", "leap = 3"], ["gate = 0x0000", "gate = 0xffff"], ["bow.stop(); amen.stop(); her.stop()\nscar.stop(); hush(3)", `const nod = drums("studio").snare([4,12]).hat(n=>~n&1)
const low = sub808().play(function* () { for (;;) {
  const s = scar.at(), r = [1, 3, 4, 5][now.bar & 3]
  yield now.beat < 2 ? [hard(r), 2] : s?.clap||s?.rim
  ? [hard(r + 4 * !!s.clap), 1/2] : [rest, 1/2] } }())`]] },
    { bars: 4, why: "she reaches one step higher", change: [["top = 8", "top = 9"]] },
    { bars: 4, why: "the tape bruises easier now", change: [["leap = 3", "leap = 2"]] },
    { bars: 4, why: "flip the reel over", change: [["flip = 0", "flip = 1"]] },
    { bars: 4, why: "flip it back. the creases stayed", change: [["flip = 1", "flip = 0"], ["top = 9", "top = 8"]] },
    { bars: 8, why: "try to iron it flat", change: [["heat = 1", "heat = 0.44"], ["gate = 0xffff", "gate = 0xf000"], [`  .play((i, b) => { const s = scar.at(), j = i+8*(b&1)
    return !s ? j : s.clap ? slice(i, { times: 4 +
      4*(i&1), climb: i > 5 ? 12 : 0 }) : s.bell
  ? slice(j, { back: 1 }) : s.rim ? (i*3+b)&15 : j })`, "  .play(i => slice(i & 3, { slow: 2 }))"], ["? [hard(r + 4 * !!s.clap), 1/2] : [rest, 1/2] } }())", "? [hard(r + 4 * !!s.clap), 1/2] : [rest, 1/2] } }())\nlow.stop(); nod.stop()"]] },
    { bars: 8, why: "she puts the headphones on", change: [["heat = 0.44", "heat = 0.46"], ["hear = 0", "hear = 1"], ["gate = 0xf000", "gate = 0xffff"], ["low.stop(); nod.stop()", "low.stop(); nod.stop(); amen.stop()"]] },
    { bars: 4, why: "she hears what she did to bar three", change: [["heat = 0.46", "heat = 0.54"], ["low.stop(); nod.stop(); amen.stop()", "low.stop(); nod.stop(); bow.stop()"], ["  .play(i => slice(i & 3, { slow: 2 }))", `  .play((i, b) => { const s = scar.at(), j = i+8*(b&1)
    return !s ? j : s.clap ? slice(i, { times: 4 +
      4*(i&1), climb: i > 5 ? 12 : 0 }) : s.bell
  ? slice(j, { back: 1 }) : s.rim ? (i*3+b)&15 : j })`]] },
    { bars: 2, why: "splice the leader", change: [["heat = 0.54", "heat = 0.46"], ["leap = 2", "leap = 1"], ["? slice(j, { back: 1 }) : s.rim ? (i*3+b)&15 : j })", "? slice(j, { back: 1 }) : s.rim ? (i*3+b)&15 : j })\n  .filter(t => 0.3 + 0.55 * t).level(-4.5)"]] },
    { bars: 1, why: "hold the reel", change: [["gate = 0xffff", "gate = 0x0000"], ["\n  .filter(t => 0.3 + 0.55 * t).level(-4.5)", ""], ["low.stop(); nod.stop(); bow.stop()", "low.stop(); nod.stop(); bow.stop(); amen.stop()\nher.stop(); scar.stop(); hush(3)"]] },
    { bars: 8, drop: true, why: "she answers her own tape", change: [["heat = 0.46", "heat = 1"], ["leap = 1", "leap = 2"], ["gate = 0x0000", "gate = 0xffff"], ["low.stop(); nod.stop(); bow.stop(); amen.stop()\nher.stop(); scar.stop(); hush(3)", "const bam = drums(\"gabber\").kick(() => scar.at()?.rim)"]] },
    { bars: 4, why: "one step higher, and she hears it back", change: [["top = 8", "top = 9"]] },
    { bars: 4, why: "up a tone. same tape", change: [["\"e minor\"", "\"f# minor\""]] },
    { bars: 4, why: "cut the bass. listen to the two of them", change: [["heat = 1", "heat = 0.52"], ["? slice(j, { back: 1 }) : s.rim ? (i*3+b)&15 : j })", "? slice(j, { back: 1 }) : s.rim ? (i*3+b)&15 : j })\n  .level(-5)"], ["const bam = drums(\"gabber\").kick(() => scar.at()?.rim)", "low.stop(); nod.stop(); hush(1)"]] },
    { bars: 4, why: "put the room back under them", change: [["heat = 0.52", "heat = 1"], ["flip = 0", "flip = 1"], ["\n  .level(-5)", ""], ["low.stop(); nod.stop(); hush(1)", "const bam = drums(\"gabber\").kick(() => scar.at()?.rim)"]] },
    { bars: 4, why: "take the head off", change: [["\"f# minor\"", "\"e minor\""], ["heat = 1", "heat = 0.52"], ["flip = 1", "flip = 0"], ["gate = 0xffff", "gate = 0xf000"], ["const bam = drums(\"gabber\").kick(() => scar.at()?.rim)", "low.stop(); nod.stop()"]] },
    { bars: 4, why: "only the first crease left", change: [["heat = 0.52", "heat = 0.36"], ["gate = 0xf000", "gate = 0x8000"], ["const her = harp().play(sing())", "const her = harp().play(sing()).filter(t => 0.9 - t/2)"], ["low.stop(); nod.stop()", "low.stop(); nod.stop(); amen.stop()\nbow.stop(); scar.stop()"]] },
  ],
};

export default {
  ...WRONG, look: "breakcore",
  master: { loud: 0.8, top: 0 },
  house: {
    drums: { level: -2.5, press: 0.4, room: -60 }, "drums gabber": { level: -8, press: 0, room: -60 },
    "drums tight": { level: -7, press: 0.25, room: -60 }, "drums studio": { level: -5, press: 0.3, room: -60 },
    sub808: { level: -4, drive: 1.7, ring: 2.3, duck: 0.4 },
    harp: { level: -2.5, room: -11, echo: -16, duck: 0.15 },
    violin: { level: -4, room: -7, echo: -14, duck: 0.15 },
  },
};
