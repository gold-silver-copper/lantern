// Bits: the whole breakcore song out of one 16-bit number, rotated, XORed and masked in time.
import { genre } from "../ghost/song.js";

const BITS = {
  title: "one bit off",
  code: `
// one bit off
const bpm = 178
const key = "f# minor"
const heat = 0.44
const hall = room({ seconds: 3.2, dark: 0.5 })
const delay = echo({ beats: 3/4, again: 0.42 })

const seed = 0b1010_0000_1011_0010
const turn = 0, flip = 0
const mix = 0, gate = 0xffff
const rot = n => x =>
  (x >>> (n & 15) | x << 16 - (n & 15)) & 0xffff
const xor = m => x => (x ^ m) & 0xffff
const mask = m => x => x & m
const pipe = (...f) => x => f.reduce((v,g) => g(v), x)
const bit = (x, n) => (x >>> 15 - (n & 15)) & 1
const bin = x => x.toString(2).padStart(16, "0")
const flow = b => pipe(
  rot(b*turn), xor(flip ^ b*mix), mask(gate))(seed)
show((n, b) => [bin(flow(b)), n])

const way = [1, -1, -3, -2], sub = [1, 3, 1, 2]
const deg = [4, 5, 7, 9]
const fold = (w, at, on = 0xff) => {
  const o = []
  for (let i = 0; i < 8; i++)
    if (!i || (bit(w, i * 2) && on >> 7 - i & 1))
      o.push([at(i), 1/2])
    else o.at(-1)[1] += 1/2
  return o
}
const read = (w, b) =>
  fold(w, i => way[b & 3] + deg[(w >>> 13 - i) & 3])

const keys = piano({ octave: 4 })
  .play(b => read(flow(b), b))
const amen = drums("break")
  .ride(n => !(n & 1))
  .kick(n => bit(seed, n) * (n & 3 ? 0.75 : 1))
  .snare(n => bit(rot(4)(seed), n) && (n & 7) === 4)
  .ghost(n => bit(seed ^ rot(3)(seed), n) & !(~n & 3))
  .record(138)
amen.play((i, b) => i + 8 * (b & 1))
  .filter(0.4)
`,
  commits: [
    { bars: 4, why: "sixteen bits, clean" },
    { bars: 4, why: "a violin reads the same word, rotated four", change: [["heat = 0.44", "heat = 0.52"]], add: `
const bow = violin({ octave: 4 })
  .play(b => read(rot(4)(flow(b)), b)).means("sings")` },
    { bars: 2, why: "mask off the low byte", change: [["heat = 0.52", "heat = 0.5"], ["gate = 0xffff", "gate = 0xff00"], [".filter(0.4)", ".filter(t => 0.35 + 0.55 * t)"], ["amen.play((i, b) => i + 8 * (b & 1))", `const cut = (w, i, b) => {
  if (!w) return null
  const op = bit(w, i * 2) * 2 | bit(w, i * 2 + 1)
  const at = op > 1 ? (w >>> 8 - i ^ i) & 15
                    : i + 8 * (b & 1)
  return op === 3 ? slice(at, {
    times: 4 + 4 * bit(w, i), climb: i > 5 ? 12 : 0 })
    : op === 1 ? slice(at, { back: true }) : at
}
amen.play((i, b) => cut(flow(b), i, b))`]] },
    { bars: 1, why: "all ones", change: [["flip = 0", "flip = 0xffff"], ["gate = 0xff00", "gate = 0xffff"]], add: "bow.stop()" },
    { bars: 1, why: "zero", change: [["gate = 0xffff", "gate = 0x0000"]], add: "amen.stop()\nkeys.stop()\nhush(3)" },
    { bars: 8, drop: true, why: "carry flag", change: [["heat = 0.5", "heat = 1"], ["turn = 0, flip = 0xffff", "turn = 1, flip = 0"], ["gate = 0x0000", "gate = 0xffff"], ["bow.stop()\namen.stop()\nkeys.stop()\nhush(3)", ""], ["\n  .filter(t => 0.35 + 0.55 * t)", ""]], add: `
const low = sub808({ drive: 1.7, ring: 2.3 })
  .play(b => fold(flow(b), i =>
    hard(sub[b & 3] + 2 * bit(flow(b), i * 2 + 1)),
    0x0f))
const pulse = drums("tight")
  .hat((n, b) => bit(flow(b) & flow(b) << 1, n)
    ? roll(3) : !(n & 1))
  .clap((n, b) => bit(flow(b) & rot(8)(flow(b)), n))` },
    { bars: 4, why: "flip bit fifteen", change: [["0b1010_0000_1011_0010", "0b1010_0000_1011_0011"]] },
    { bars: 4, why: "rotate three every bar", change: [["turn = 1", "turn = 3"]] },
    { bars: 4, why: "xor with the bar", change: [["mix = 0", "mix = 0x1041"]] },
    { bars: 4, why: "cello reads the complement", add: `
const cell = cello({ octave: 3 })
  .play(b => read(~flow(b) & 0xffff, b))` },
    { bars: 8, why: "half the clock, growl in the register", change: [["heat = 1", "heat = 0.65"], ["amen.play((i, b) => cut(flow(b), i, b))", "amen.play((i, b) => slice(i & 3, { slow: 2 }))"]], add: `
const jaw = wobble("yoi", { into: "tear", sub: 1 })
  .play([[1, 32]])
  .rate(t => 4 * (1 - t) + 1/4).into(t => t)

low.stop()
pulse.stop()` },
    { bars: 8, why: "invert the melody", change: [["heat = 0.65", "heat = 0.42"], ["const keys = piano({ octave: 4 })\n  .play(b => read(flow(b), b))", "const keys = piano({ octave: 4 })\n  .play(b => read(~flow(b) & 0xffff, b))"], ["const jaw = wobble(\"yoi\", { into: \"tear\", sub: 1 })\n  .play([[1, 32]])\n  .rate(t => 4 * (1 - t) + 1/4).into(t => t)\n\n", ""]], add: "amen.stop()" },
    { bars: 4, why: "n & bar", change: [["heat = 0.42", "heat = 0.56"], ["amen.stop()", "bow.stop()"], ["amen.play((i, b) => slice(i & 3, { slow: 2 }))", "amen.play((i, b) =>\n  cut(flow(b) & (b & 1 ? 0xf0f0 : 0x0f0f), i, b))"]] },
    { bars: 2, why: "shift left", change: [["heat = 0.56", "heat = 0.62"], ["turn = 3", "turn = 7"], ["amen.play((i, b) =>\n  cut(flow(b) & (b & 1 ? 0xf0f0 : 0x0f0f), i, b))", "amen.play((i, b) => cut(flow(b), i, b))\n  .filter(t => 0.3 + 0.6 * t)"]], add: "cell.stop()" },
    { bars: 1, why: "overflow", change: [["flip = 0", "flip = 0xffff"]] },
    { bars: 1, why: "reset", change: [["gate = 0xffff", "gate = 0x0000"]], add: "amen.stop()\nkeys.stop()\nhush(3)" },
    { bars: 8, drop: true, why: "two's complement", change: [["heat = 0.62", "heat = 1"], ["turn = 7, flip = 0xffff", "turn = 5, flip = 0"], ["mix = 0x1041, gate = 0x0000", "mix = 0x15a5, gate = 0xffff"], ["low.stop()\npulse.stop()\nbow.stop()\ncell.stop()\namen.stop()\nkeys.stop()\nhush(3)", ""], ["\n  .filter(t => 0.3 + 0.6 * t)", ""], ["const keys = piano({ octave: 4 })\n  .play(b => read(~flow(b) & 0xffff, b))", "const keys = piano({ octave: 4 })\n  .play(b => read(flow(b), b))"]], add: `
const stomp = drums("gabber")
  .kick((n, b) => bit(flow(b), n) && !(n & 3))` },
    { bars: 4, why: "flip bit six", change: [["0b1010_0000_1011_0011", "0b1010_0010_1011_0011"]] },
    { bars: 4, why: "up a tone. keep the bits", change: [["\"f# minor\"", "\"g# minor\""], ["turn = 5", "turn = 2"], ["roll(3)", "roll(4)"]] },
    { bars: 4, why: "mask the bass out, hear the gates", change: [["heat = 1", "heat = 0.55"], ["gate = 0xffff", "gate = 0xaa55"], ["cut(flow(b), i, b))", "cut(flow(b), i, b))\n  .level(-7)"]], add: "low.stop()\nstomp.stop()\nhush(1)" },
    { bars: 4, why: "all bits open", change: [["heat = 0.55", "heat = 1"], ["gate = 0xaa55", "gate = 0xffff"], ["flip = 0", "flip = 0x5555"], ["\n  .level(-7)", ""], ["low.stop()\nstomp.stop()\nhush(1)", ""]] },
    { bars: 4, why: "shift right to zero", change: [["\"g# minor\"", "\"f# minor\""], ["heat = 1", "heat = 0.54"], ["flip = 0x5555", "flip = 0"], ["gate = 0xffff", "gate = 0xf000"]], add: "stomp.stop()\nlow.stop()\npulse.stop()" },
    { bars: 4, why: "one bit left", change: [["heat = 0.54", "heat = 0.36"], ["turn = 2", "turn = 0"], ["mix = 0x15a5", "mix = 0"], ["gate = 0xf000", "gate = 0x8000"], [".play(b => read(flow(b), b))", ".play(b => read(flow(b), b))\n  .filter(t => 0.9 - 0.55 * t)"]], add: "amen.stop()\nbow.stop()\ncell.stop()" },
  ],
};

export default genre("bits", [BITS], {
  master: { loud: 0.8, top: 0 },
  house: {
    drums: { level: -2.5, press: 0.4, room: -60 }, "drums gabber": { level: -8, press: 0, room: -60 },
    "drums tight": { level: -5, press: 0.25, room: -60 },
    sub808: { level: -4, duck: 0.4 }, wobble: { level: -6, duck: 0.45 },
    piano: { level: -2, room: -13, echo: -20, duck: 0.15 },
    violin: { level: -3.5, room: -7, echo: -14, duck: 0.15 },
    cello: { level: -4.5, room: -8, duck: 0.15 },
  },
});
