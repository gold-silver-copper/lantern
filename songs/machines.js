// Two shuttles take turns drawing from one thread. The cloth itself works the treadles.
import { genre } from "../ghost/song.js";

const shift = `
// the night shift
const bpm = 140
const key = "f phrygian"
const heat = 0.62
const lift = 0
const hall = room({ seconds: 2, dark: 0.4 })
function* thread() {
  for (;;) yield* [5, 6, 5, 1, 3, 2, 1, 5]
}
const spool = thread()
const sing = (note, b, by) => [note && note + by, b]
function* pass(side, by = lift) {
  for (;; side ^= 1)
    for (const b of [1, 1/2, 1/2, 2]) {
      const n = side ? rest : spool.next().value
      by = (yield sing(n, b, by)).lift
    }
}
const left = bell("glass").play(pass(0))`;
const right = 'const right = voice("oh").play(pass(1))';
const loom = `const load = 3
class Loom {
  row = [1,0,0,1,0,0,1,0,0,0,1,0]
  weave(law, a = this.row) {
    this.row = a.map((x, i) => law >>
      (4*a.at(i-1) + 2*x + a[(i+1)%12]) & 1)
  }
}
const tap = (cloth, n, on) => [{
  kick: !n || on && (n === 6 || n === 11),
  hat: on || n % 4 === 2, snare: n === 8
}, 1/4]
function* mill(m = new Loom(), p = { load, tap }) {
  for (;;) {
    m.weave(p.load === 4 ? 30 : 204)
    for (let n = 0; n < 16; n++)
      p = yield p.tap(m.row.join(""), n,
        m.row[n%12])
  }
}
const feet = drums("heavy").play(mill())`;
const motor = `const bite = x => [1, 1, slide, {
  rate: 2 ** (6*x - 3), into: 2*x, grit: x
}]
function* belt(x = 0.37, p = { load, bite }) {
  for (;;) {
    x = p.load * x * (1 - x)
    p = yield p.bite(x)
  }
}
const jaw = wobble("yoi", { into: ["talk", "tear"] })
  .play(belt())`;
const pair = `${shift}\n${right}`;
const floor = `// the night shift
const bpm = 140
const key = "f phrygian"
const heat = 1
const hall = room({ seconds: 2, dark: 0.4 })
${loom}
${motor}`;

const hum = `function* hum(side) {
  for (;; side ^= 1)
    for (const n of [5, 6, 5, 1, 3, 2, 1, 5])
      yield [side ? rest : n, 1/2]
}
const blue = bell("glass").play(hum(0))`;
const red = 'const red = voice("oh").play(hum(1))';

const hands = "hat: on || n % 4 === 2, snare: n === 8";
const waiting = "...load === 4 && { hat: on, snare: n === 8 }";

const night = {
  title: "the night shift", code: `${pair}.level(-60)`,
  commits: [
    { bars: 4, why: "there used to be two of us" },
    { bars: 4, why: "one on either side", change: [[".level(-60)", ""]] },
    { bars: 4, why: "we wove the same blue stripe", add: `${loom}.level(-6)` },
    { bars: 4, why: "forty shirts an hour", change: [["lift = 0", "lift = 2"], ["0.62", "0.8"], ["level(-6)", "level(-2)"]] },
    { bars: 2, why: "then they fitted a motor", text: pair.replace("0.62", "0.52") },
    { bars: 1, why: "stand clear", add: "left.stop()\nright.stop()\nhush(3)" },
    { bars: 6, why: "three turns to the inch", drop: true, text: floor },
    { bars: 4, why: "i could keep up", change: [["load = 3", "load = 3.2"]], add: hum },
    { bars: 4, why: "she could keep up", change: [["load = 3.2", "load = 3.5"]], add: red },
    { bars: 4, why: "a thread caught", change: [["load = 3.5", "load = 3.8"]] },
    { bars: 4, why: "i pulled the cord", text: pair.replace("0.62", "0.72") },
    { bars: 4, why: "her stool was empty", add: "right.stop()" },
    { bars: 4, why: "the motor had her voice", change: [["right.stop()", "left.stop()"]] },
    { bars: 2, why: "she asked for another turn", change: [["heat = 0.72", "heat = 0.47"], ["lift = 0", "lift = 2"]] },
    { bars: 1, why: "i gave her one", add: "right.stop()\nhush(3)" },
    { bars: 4, why: "same blue stripe", drop: true, text: floor },
    { bars: 2, why: "hands off the loom", change: [[hands, waiting]] },
    { bars: 8, why: "four", change: [["load = 3", "load = 4"]] },
    { bars: 4, why: "the cloth had teeth", change: [["1, 1, slide", "1, 1/2, slide"], [waiting, hands]], add: hum },
    { bars: 4, why: "it was singing with both mouths", change: [["6*x - 3", "6*x - 2.5"], ["n === 11", "n >= 11 && n % 2"]], add: red },
    { bars: 4, why: "i put it back to three", change: [["load = 4", "load = 3"], ["1, 1/2, slide", "1, 1, slide"], ["6*x - 2.5", "6*x - 3"]] },
    { bars: 4, why: "the stripe stayed crooked", change: [["heat = 1", "heat = 0.7"], [motor, ""]] },
    { bars: 4, why: "i still work both sides", text: pair },
  ],
};

export default genre("machines", [night], {
  master: { loud: 2.5, top: 0.5 },
  house: {
    bell: { octave: 4, level: -3, room: -9 }, voice: { octave: 4, level: -4, cut: 190, room: -9 },
    wobble: { level: 0.5, sub: 0.51, duck: 0.64 }, drums: { level: 1, press: 0.45 },
  },
});
