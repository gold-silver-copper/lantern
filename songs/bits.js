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
const seed = 0b1010_0000_1011_0010, gate = 0xffff
const turn = 0, flip = 0, mix = 0
const rot = (x, n) =>
  (x >>> (n & 15) | x << 16 - (n & 15)) & 0xffff
const pipe = (...f) => x => f.reduce((v,g) => g(v), x)
const bit = (x, n) => x >>> 15 - (n & 15) & 1
const bin = x => x.toString(2).padStart(16, 0)
const flow = b => pipe(x => rot(x, b * turn),
  x => x ^ flip ^ b * mix, x => x & gate)(seed)
show((n, b) => [bin(flow(b)), n])
const fold = (w, at, on = 0xff, o = []) => {
  for (let i = 0; i < 8; i++) !i || (bit(w, i * 2)
    && on >> 7 - i & 1) ? o.push([at(i), 1/2])
    : (o.at(-1)[1] += 1/2); return o }
const read = (w, b) => fold(w, i =>
  [1,-1,-3,-2][b & 3] + [4,5,7,9][w >>> 13 - i & 3])
const keys = piano({ octave: 4 })
  .play(b => read(flow(b), b))
const amen = drums("break").ride(n => !(n & 1))
  .kick(n => bit(seed, n) * (n & 3 ? 0.75 : 1))
  .snare(n => bit(rot(seed, 4), n) && (n & 7) === 4)
  .ghost(n => bit(seed ^ rot(seed, 3), n) & !(~n & 3))
  .record(138)
  .play((i, b) => i + 8 * (b & 1)).filter(0.4)
`,
  commits: [
    { bars: 4, why: "he pulls the EPROM off the shelf at two a.m." },
    { bars: 4, why: "his sister's violin is still in the next room", change: [["heat = 0.44", "heat = 0.52"], [".filter(0.4)", ".filter(0.4)\nconst bow = violin({ octave: 4 })\n  .play(b => read(rot(flow(b), 4), b)).means(\"sings\")"]] },
    { bars: 2, why: "he tapes over the bottom eight pins", change: [["heat = 0.52", "heat = 0.42"], ["gate = 0xffff", "gate = 0xff00"], ["  .play((i, b) => i + 8 * (b & 1)).filter(0.4)", `  .play((i, b) => cut(flow(b), i, b))
  .filter(t => 0.35 + 0.55 * t).level(-4.5)`], ["const keys =", `const cut = (w, i, b) => { const p = bit(w, i * 2),
  q = bit(w, i * 2 + 1); return !w ? null : slice(p
  ? (w >>> 8 - i ^ i) & 15 : i + 8 * (b & 1), {
  back: !p && !!q, times: p & q ? 4+4*bit(w, i) : 1,
  climb: p & q && i > 5 ? 12 : 0 }) }
const keys =`]] },
    { bars: 1, why: "every LED on the bench comes on at once", change: [["flip = 0", "flip = 0xffff"], ["gate = 0xff00", "gate = 0xffff"]], add: "bow.stop()" },
    { bars: 1, why: "pull the power", change: [["gate = 0xffff", "gate = 0x0000"]], add: "amen.stop()\nkeys.stop()\nhush(3)" },
    { bars: 8, drop: true, why: "it boots anyway", change: [["heat = 0.42", "heat = 1"], ["turn = 0, flip = 0xffff, mix = 0", "turn = 1, flip = 0, mix = 0"], ["gate = 0x0000", "gate = 0xffff"], ["\nbow.stop()\namen.stop()\nkeys.stop()\nhush(3)", ""], ["\n  .filter(t => 0.35 + 0.55 * t).level(-4.5)", ""], [".means(\"sings\")", `.means("sings")
const low = sub808({ drive: 1.7, ring: 2.3 })
  .play(b => fold(flow(b), i => hard([1, 3, 1, 2][b&3]
    + 2 * bit(flow(b), i * 2 + 1)), 0x0f))
const pulse = drums("tight").hat((n, b) =>
  bit(flow(b) & flow(b) << 1, n) ? roll(3) : !(n & 1))
  .clap((n, b) => bit(flow(b) & rot(flow(b), 8), n))`]] },
    { bars: 4, why: "he nudges the last dip-switch with a biro", change: [["0b1010_0000_1011_0010", "0b1010_0000_1011_0011"]] },
    { bars: 4, why: "the clock drifts three steps every bar", change: [["turn = 1", "turn = 3"]] },
    { bars: 4, why: "he wires the bar counter into the bus", change: [["mix = 0", "mix = 0x1041"]] },
    { bars: 4, why: "the radiator pipes answer in the rests", change: [[".clap((n, b) => bit(flow(b) & rot(flow(b), 8), n))", `.clap((n, b) => bit(flow(b) & rot(flow(b), 8), n))
const cell = cello({ octave: 3 })
  .play(b => read(~flow(b) & 0xffff, b))`]] },
    { bars: 8, why: "he halves the crystal to see what it is doing", change: [["heat = 1", "heat = 0.65"], ["  .play((i, b) => cut(flow(b), i, b))", "  .play((i, b) => slice(i & 3, { slow: 2 }))"], [".play(b => read(~flow(b) & 0xffff, b))", `.play(b => read(~flow(b) & 0xffff, b))
const jaw = wobble("yoi", { into: "tear", sub: 1 })
  .play([[1, 32]]).rate(t => 4*(1-t)+1/4).into(t => t)
low.stop(); pulse.stop()`]] },
    { bars: 8, why: "now it is playing her tune upside down", change: [["heat = 0.65", "heat = 0.42"], ["const keys = piano({ octave: 4 })\n  .play(b => read(flow(b), b))", "const keys = piano({ octave: 4 })\n  .play(b => read(~flow(b) & 0xffff, b))"], ["const jaw = wobble(\"yoi\", { into: \"tear\", sub: 1 })\n  .play([[1, 32]]).rate(t => 4*(1-t)+1/4).into(t => t)\n", ""], ["low.stop(); pulse.stop()", "low.stop(); pulse.stop(); amen.stop()"]] },
    { bars: 4, why: "his thumb slips across the address pins", change: [["heat = 0.42", "heat = 0.56"], ["low.stop(); pulse.stop(); amen.stop()", "low.stop(); pulse.stop(); bow.stop()"], ["  .play((i, b) => slice(i & 3, { slow: 2 }))", "  .play((i, b) =>\n    cut(flow(b) & (b & 1 ? 0xf0f0 : 0x0f0f), i, b))"]] },
    { bars: 2, why: "the heatsink smells like toast", change: [["heat = 0.56", "heat = 0.48"], ["turn = 3", "turn = 7"], ["  .play((i, b) =>\n    cut(flow(b) & (b & 1 ? 0xf0f0 : 0x0f0f), i, b))", "  .play((i, b) => cut(flow(b), i, b))\n  .filter(t => 0.3 + 0.6 * t).level(-4.5)"], ["bow.stop()", "bow.stop(); cell.stop()"]] },
    { bars: 1, why: "all sixteen lamps white hot", change: [["flip = 0", "flip = 0xffff"]] },
    { bars: 1, why: "breaker", change: [["gate = 0xffff", "gate = 0x0000"], ["bow.stop(); cell.stop()", "bow.stop(); cell.stop()\namen.stop(); keys.stop(); hush(3)"]] },
    { bars: 8, drop: true, why: "it remembered everything from the capacitor", change: [["heat = 0.48", "heat = 1"], ["turn = 7, flip = 0xffff, mix = 0x1041", "turn = 5, flip = 0, mix = 0x15a5"], ["gate = 0x0000", "gate = 0xffff"], ["low.stop(); pulse.stop(); bow.stop(); cell.stop()\namen.stop(); keys.stop(); hush(3)", "const stomp = drums(\"gabber\")\n  .kick((n, b) => bit(flow(b), n) && !(n & 3))"], ["\n  .filter(t => 0.3 + 0.6 * t).level(-4.5)", ""], ["const keys = piano({ octave: 4 })\n  .play(b => read(~flow(b) & 0xffff, b))", "const keys = piano({ octave: 4 })\n  .play(b => read(flow(b), b))"]] },
    { bars: 4, why: "he flips pin six just to prove he is in charge", change: [["0b1010_0000_1011_0011", "0b1010_0010_1011_0011"]] },
    { bars: 4, why: "he is not in charge", change: [["\"f# minor\"", "\"g# minor\""], ["turn = 5", "turn = 2"], ["roll(3)", "roll(4)"], ["  .play((i, b) => cut(flow(b), i, b))", "  .play((i, b) => cut(flow(b), i, b)).level(-3.2)"]] },
    { bars: 4, why: "unplug the woofer. listen to the relays", change: [["heat = 1", "heat = 0.55"], ["gate = 0xffff", "gate = 0xaa55"], [".level(-3.2)", ".level(-7)"], [".kick((n, b) => bit(flow(b), n) && !(n & 3))", ".kick((n, b) => bit(flow(b), n) && !(n & 3))\nlow.stop(); stomp.stop(); hush(1)"]] },
    { bars: 4, why: "plug it back in. it likes that", change: [["heat = 0.55", "heat = 1"], ["gate = 0xaa55", "gate = 0xffff"], ["flip = 0", "flip = 0x5555"], [".level(-7)", ".level(-3.2)"], ["\nlow.stop(); stomp.stop(); hush(1)", ""]] },
    { bars: 4, why: "he pulls the switches down, four at a time", change: [["\"g# minor\"", "\"f# minor\""], [".level(-3.2)", ""], ["heat = 1", "heat = 0.54"], ["flip = 0x5555", "flip = 0"], ["gate = 0xffff", "gate = 0xf000"], ["const stomp = drums(\"gabber\")\n  .kick((n, b) => bit(flow(b), n) && !(n & 3))", "low.stop(); pulse.stop()"]] },
    { bars: 4, why: "one lamp left on in the workshop", change: [["heat = 0.54", "heat = 0.36"], ["turn = 2", "turn = 0"], ["mix = 0x15a5", "mix = 0"], ["gate = 0xf000", "gate = 0x8000"], [".play(b => read(flow(b), b))", ".play(b => read(flow(b), b))\n  .filter(t => 0.9 - 0.55 * t)"], ["low.stop(); pulse.stop()", "low.stop(); pulse.stop()\namen.stop(); bow.stop(); cell.stop()"]] },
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
