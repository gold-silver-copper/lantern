// The ring of teeth strikes the kit and kicks the motor out of its orbit. Stopping the wheel freezes its last pattern.
import { bars, lived } from "./pair.js";
import { dec, num } from "./deal.js";

export function mill(s, rand, spans, sweep) {
  const { kit, meter, motor } = s.cards, name = s.get("drums").name, extra = s.get("extra").name;
  const width = rand.pick(9, 11, 13, 15), seed = Array.from({ length: width }, () => Number(rand.chance(0.43)));
  seed[0] = 1; seed[1] = 0;
  const law = rand.pick(30, 45, 86, 110, 135, 150), kick = rand.pick([3, 6, 11], [2, 10, 13], [6, 10, 14], [3, 7, 12]);
  const map = { fold: "1 - Math.abs(2*x - 1)", orbit: "4*x*(1-x)", double: "(2*x) % 1", wave: "Math.sin(Math.PI*x)" }[motor];
  const gears = rand.pick([0, 1, 2, 0], [0, 2, 1, 0]), ticks = rand.pick(2, 4, 3), beat = num(ticks / 4), push = rand.pick(0.07, 0.13, 0.19);
  const pattern = `class Wheel {
  row = [${seed.join(",")}]
  turn(a = this.row) {
    this.row = a.map((x, i) => ${law} >>
      (4*a.at(i-1) + 2*x + a[(i+1)%${width}]) & 1)
  }
}
function* strike(w = new Wheel()) {
  for (;;) {
    for (let i = 0; i < gear; i++) w.turn()
    for (let n = 0; n < ${4 * meter}; n++) {
      const bit = w.row[n % ${width}]
      const tap = [${kick.join(",")}].includes(n)
      const kick = !n || bit && tap
      const hat = bit || n % 4 === 2
      const hit = {kick, hat, snare: n === 8}
      yield show(bit, [hit, 1/4])
    }
  }
}
const ${name} = drums("${kit}").play(strike())
const ${extra} = drums("tight").clap([8])
const sweep = t =>
  ${sweep}
function* motor(x = ${dec(rand.between(0.2, 0.7))}) {
  for (;;) {
    const kick = i => ${name}.at(now.time-i/4)?.kick
    const hit = [${Array.from({ length: ticks }, (_, i) => i).join(",")}].some(kick)
    const spin = ${map}
    const y = (spin + (hit ? ${push} : 0.01)) % 1
    const rate = [x,y].map(v => 2 ** (7*v-4))
    const into = [2*x, 2*y]
    yield show(hit, [1, ${beat}, slide, {rate, into}])
    x = y
  }
}`;
  s.machine = { start: s.commits.length, name, meter, spans };
  return (i) => ({ fn: () => `const gear = ${gears[i]}\n${pattern}`, rows: () => "  .play(motor())", tail: ["  .grit(t => 0.4 + 0.5 * sweep(t))"] });
}

export function stalled(s) {
  const { start, name, meter, spans } = s.machine, to = spans.reduce((a, b) => a + b);
  const past = lived(s.commits.slice(start, start + 4))[name], cloth = bars(past, { from: 0, to, meter });
  return cloth[0] === cloth.at(-1) || new Set(cloth).size < 6 || past.filter((e) => e.is.kick).length < 1.5 * to;
}
