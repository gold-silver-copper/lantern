// The bell leaves a place for what came back. Only what it really played goes on the tape.
const title = "the number we had before";
const ask = [5, 6, 3, null, 8, 6, 5, 1], other = [5, 6, 3, 0, 8, 5, 2, 0];
const nobody = Array(8).fill(null), listen = Array(8).fill(0);
const line = (notes) => notes.map(n => n === null ? "rest" : n).join(", ");

function turn(bars, why, notes, { heat = 0.48, drop = false, beat, floor, wall, hush, bright } = {}) {
  const code = [`// ${title}
const bpm = 128
const key = "f minor"
const heat = ${heat}
const hall = room({ seconds: 5.2, dark: 0.55 })
const wire = echo({ beats: 3/4, again: 0.36 })
const wait = 5
const time = [3, 1, 2, 2, 3, 1, 2, 2]
const dial = [${line(notes.slice(0, 4))},
              ${line(notes.slice(4))}]

function* ring() {
  for (let i = 0;; i = (i + 1) % 8) {
    const d = dial[i]
    const n = mum.at(now.time - 1)
    const reply = n ? 9 - n : rest
    yield [d === 0 ? reply : d, time[i]]
  }
}
function* keep() {
  const heard = []
  for (let i = 0;; i = (i + 1) % 8) {
    const ago = wait * 16
    const worn = Math.floor(now.time / ago)
    const old = phone.at(now.time - ago)
    const d = time[i] < worn ? rest : old
    heard[i] = d ?? "."
    yield show(heard.join(" "), [d, time[i]])
  }
}
const phone = bell("glass").play(ring())
  .level(${bright ? -3 : -6})
const mum = singer("alto", { octave: 4 })
  .play(keep()).means("aches").level(${heat === 1 ? -6 : -5})`];
  if (floor) code.push(floor === "hold" ? `const line = sub808({ drive: 3.6, ring: 36 })
  .play([1, 80, hard])` : `const line = sub808({ drive: 3.5, ring: 2.4 })
  .play([[1, 6], [5, 2, slide], [6, 4], [1, 4]])${heat === 1 ? "" : "\n  .level(-11)"}`);
  if (wall) code.push(`const rain = supersaw({ open: 6700 })
  .play([1, 3, 6, 4].map(n => chord(n)))
  ${wall === "rise" ? ".filter(t => 0.2 + 0.75 * t).level(-12)" : drop ? ".level(-4)" : ".level(-7)"}`);
  if (beat) code.push(`const heart = drums("machine")
  .kick([${beat === "late" ? "0, 7, 12, 16, 22, 29" : "0, 6, 16, 19, 28"}]).snare([8])
  .hat(n => ${beat === "late" ? "n > 13 ? roll(4) : n % 2" : "n % 4 === 2"})${heat === 1 ? ".level(-0.5)" : ".level(-11)"}`);
  if (hush) code.push(`hush(${hush})`);
  return { bars, why, text: code.join("\n"), drop };
}

const under = { beat: true, floor: true }, first = { ...under, heat: 1, floor: "hold", wall: true, bright: true };
const last = { ...first, floor: true, beat: "late" };
const commits = [
  turn(4, "i rang our old number", ask),
  turn(4, "just to hear it ring", other, { floor: true }),
  turn(4, "the house is empty", [5, 6, 3, 5, 8, 6, 5, 3], under),
  turn(4, "they took the stairs out", [8, 6, 5, 3, 6, 5, 3, 2], { ...under, wall: "rise" }),
  turn(4, "it picked up", [5, 6, 3, null, 1, null, null, null], { hush: 5 }),
  turn(4, "you've reached", nobody),
  turn(4, "that was our number", [5, 0, 3, 0, 8, 0, 2, 0], { ...first, drop: true }),
  turn(4, "and that was mum", listen, first),
  turn(4, "she'd left a space", [0, 6, 0, 0, 8, 0, 3, 0], { ...first, beat: "late" }),
  turn(4, "for dad to say his bit", other, { ...first, wall: false }),
  turn(4, "he never did", ask, { floor: "hold" }),
  turn(4, "i said it for him", other, { floor: true }),
  turn(4, "she said it back", listen),
  turn(4, "only the long words", [5, 6, 3, 0, 1, null, null, null], { hush: 5 }),
  turn(4, "i asked her to stay", ask, { ...last, drop: true }),
  turn(4, "she asked me", [0, 0, 3, 0, 0, 0, 5, 0], last),
  turn(4, "i put the receiver down", listen, { ...last, beat: true }),
  turn(4, "on the pillow beside me", other, { ...last, wall: false }),
  turn(4, "she took a breath", nobody),
  turn(4, "please leave your name", nobody, { hush: 5 }),
];
export default {
  title, code: commits[0].text, commits, look: "witch house",
  master: { loud: 3.6, top: 0 },
  house: {
    drums: { press: 0.2, room: -16 },
    sub808: { level: -4, duck: 0.8 },
    supersaw: { octave: 4, detune: 0.7, attack: 0.05, release: 0.4, duck: 0.65, cut: 160, room: -12 },
    "bell glass": { octave: 5, room: -7, echo: -14 },
    singer: { room: -6, echo: -14, duck: 0.3 },
  },
};
