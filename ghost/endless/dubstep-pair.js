// For one long breath the tune is passed between living players. The jaw has only their distance to go by.
import { lived, pair, still } from "./pair.js";
import { num, wrapped } from "./deal.js";
import { rhythm } from "./tune.js";

// Each of the four edits turns the same knob. A turn back is as important as their nearest approach.
const turns = {
  learn: [0, 0.5, 1, 0.25],
  mock: [0, 1, 2, 0],
  interrupt: [0, 2, 1, 3],
  vote: [0, 1, 2, 0],
};

function replies(how, a, b, lag) {
  const past = `    const t = now.time - ${lag}\n    const a = ${a}.at(t), b = ${b}.at(t)`;
  switch (how) {
    case "learn": return `${past}
    const mean = a && b ? (a+b)/2 : n
    const d = Math.round(n + ear * (mean-n))`;
    case "mock": return `    const heard = ${a}.at() ?? n
    const copy = ear === 1 ? heard : 9 - heard
    const d = side && ear ? copy : n`;
    case "interrupt": return `    const cut = side && ear && !(k % ear)
    const wait = cut && ${a}.speaks() ? 1/4 : 0
    if (wait) yield [rest, wait]
    const d = wait ? ${a}.at() : n`;
    case "vote": return `${past}
    const c = third.at(t), solo = side === lap % 3
    const votes = [a, b, c].sort((x, y) => x-y)
    const d = ear && !solo ? votes[ear] : n`;
  }
}

/** The two first pitches are the tune's own and its reflection. Keep each singer within the octave even when he copies the other. */
export function listeners(s, rand, spans, lead, other, motion) {
  const { relation: how, meter } = s.cards, a = s.get("lead").name, b = s.get("second").name;
  const steps = rhythm(rand, meter, false), count = steps.length, sum = spans.reduce((a, b) => a + b);
  const line = s.motif.calls.flatMap((args) => s.motif.notes(...args)).filter(([n]) => n !== null).map(([n]) => 1 + ((n + 69) % 7));
  const first = steps.map((_, i) => line[i % line.length]);
  first[0] = 8; first[count - 1] = 1;
  const second = first.map((n, i) => i === count - 1 ? 1 : 9 - n);
  const parts = [first, second];
  if (how === "vote") parts.push(rand.shuffle(first));
  const beat = how === "interrupt" ? "1/4" : rand.pick("1/2", "1"), lag = rand.pick(meter, 2 * meter), knob = rand.pick(6, 7, 7);
  const play = (id, part, side) => `const ${id} = ${part.make.replace(/octave: [56]/, "octave: 4")}\n  .play(${how}(${side})).level(-9)`;
  const choir = [play(a, lead, 0), play(b, other, 1)];
  if (how === "vote") choir.push("const third = epiano().play(vote(2)).level(-12)");
  const rule = replies(how, a, b, lag);
  const between = how === "vote" ? `    const all = [${a}.at(), ${b}.at(), third.at()]
    const d = Math.max(...all) - Math.min(...all)` : `    const d = Math.abs(${a}.at() - ${b}.at())`;
  const move = how === "interrupt" ? "d / 8" : rand.pick("d / 7", "d ** 2 / 49", "Math.sqrt(d/7)");
  const counter = `const swing = t =>${motion.length > 35 ? "\n  " : " "}${motion}`;
  const tell = `const beats = [${steps.map(num).join(", ")}]
${wrapped("const parts = [", parts.map((p) => `[${p.join(",")}]`), "]", 2)}
function* ${how}(side) {
  for (let i = 0; ; i++) {
    const k = i % ${count}, lap = Math.floor(i / ${count})
    const n = parts[side][(k + lap*(side+1)) % ${count}]
${rule}
    yield show(d, [d, beats[k]${how === "interrupt" ? " - wait" : ""}])
  }
}
${choir.join("\n")}
${counter}
function* mouth(x = 0) {
  for (let i = 0; ; i++) {
${between}
    const t = i * ${beat} / ${sum * meter}
    const y = (${move}) * (0.8 + swing(t)/5)
    const rate = [x, y].map(v => 2 ** (${knob}*v-4))
    const into = [2*x, 2*y]; x = y
    yield show(d, [1, ${beat}, slide, {rate, into}])
  }
}`;
  s.duet = { a, b, meter, sum, start: s.commits.length };
  return (k) => ({
    fn: () => `const ear = ${num(turns[how][k])}\n${tell}`,
    rows: () => "  .play(mouth()).grit(0.7)",
    tail: [],
  });
}

/** Run only the breath. Its first turn always uses the private tunes, even when there is a previous verse. */
export function exchange(s) {
  const { a, b, meter, sum, start } = s.duet, past = lived(s.commits.slice(start, start + 4)), where = { from: 0, to: sum, meter };
  const { had, steps, unlike, beside } = pair(past[a], past[b], where), lasts = still(past[b], where);
  const contrast = s.cards.relation === "interrupt" ? Math.min(1, beside / sum) : Math.min(1, steps * 3, (had - steps) * 3);
  return 0.4 * contrast + 0.3 * Math.min(1, unlike / 6) + 0.3 * lasts / sum;
}
