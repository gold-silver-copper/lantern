// With a negative lag the other man is a beat ahead, using what he saw last time.
const title = "mirror lake";

function turn(bars, why, lag, { bpm = 92, heat = 0.45, top = 8, foot = 3, back = 7, end = 5, oar, rain, low, rings, mute, hush, drop } = {}) {
  const rows = [`// ${title}
const bpm = ${bpm}
const key = "e minor"
const heat = ${heat}
const hall = room({ seconds: 6.2, dark: 0.66 })
const delay = echo({ beats: 3/2, again: 0.45 })

const face = (top, foot) =>
  [[top, 2], [7, 1], [5, 1], [foot, 4]]
const lake = (back, end) =>
  [[rest, 1], [3, 1], [5, 2], [back, 3], [end, 1]]
const shave = () => [...face(${top}, ${foot}), ...lake(${back}, ${end})]
const lag = ${lag}
function* breathe() {
  for (;;) for (const [d, b] of shave()) {
    const reply = him.at(now.time - 1)
    yield [d ?? reply, b]
  }
}
function* reflect() {
  for (;;) {
    const t = now.time - (lag < 0 ? 16 + lag : lag)
    const d = sky.at(t)
    const n = sky.speaks(t) ? 11 - d : rest
    yield show(lag, [n, 1])
  }
}
const sky = flute({ octave: 4 })
  .play(breathe()).means("aches").level(${mute === "him" ? 0 : -3})
const him = strings("cello", { octave: 3 })
  .play(reflect()).means("sings").level(-2)`];
  if (low) rows.push(`const deep = reese({ drive: 2.2, open: 480 })
  .play([[1, 7], [5, 1], [1, 4], [3, 4]])
  .level(${heat === 1 ? -4 : -10})`);
  if (rings) rows.push(`const rings = supersaw({ open: 6200 })
  .play([1, 3, 1, 5].map(n => chord(n))).level(-5)`);
  if (oar) rows.push(`const oar = drums("wide")
  .kick([${oar}]).snare([8]).level(${heat === 1 ? -1 : -8})`);
  if (rain) rows.push(`const rain = drums("tight")
  .hat(n => ${rain}).level(${heat === 1 ? -3 : -10})`);
  if (mute) rows.push(`${mute}.level(-60)`);
  if (hush) rows.push(`hush(${hush})`);
  return { bars, why, text: rows.join("\n"), drop };
}

const rain = "n % 8 === 3 || n % 8 === 6", ripple = "n % 4 === 2 ? roll(3) : !n";
const boat = { heat: 0.56, oar: "0, 14, 22", low: true, rain };
const splash = { heat: 1, rings: true, oar: "0, 10, 14, 16, 22", low: true, rain: "n % 4 === 2" };
const stone = { ...splash, oar: "0, 6, 16, 23, 28", rain: ripple };
const commits = [
  turn(4, "the lake was flat enough to shave in", 4, { mute: "him" }),
  turn(4, "so i did", 4, { end: 2, rain }),
  turn(4, "he used his left hand", 2, boat),
  turn(4, "i used my right", 1, { ...boat, top: 10, foot: 5 }),
  turn(2, "i nicked my chin", 1, { mute: "sky", oar: "0, 2" }),
  turn(2, "he didn't", 0, { mute: "him", hush: 4 }),
  turn(4, "i threw a stone", 0, { ...splash, drop: true }),
  turn(4, "his mouth went wide", 1, { ...splash, back: 9, end: 7 }),
  turn(4, "a hundred little mouths", 2, { ...splash, rain: ripple, top: 10 }),
  turn(2, "then one", 1, { mute: "sky" }),
  turn(2, "he bent down", 0, { top: 5, foot: 1, bpm: 84 }),
  turn(2, "so i bent down", -1, { top: 5, foot: 1, bpm: 76 }),
  turn(4, "we stayed that way", -1, { bpm: 76, back: 5, end: 3 }),
  turn(2, "until i saw his hand", -1, { mute: "sky", hush: 5 }),
  turn(4, "he threw it back", -2, { ...stone, drop: true }),
  turn(4, "i heard it hit", -3, { ...stone, back: 9 }),
  turn(4, "i saw him stand", -4, { ...stone, foot: 5, rain }),
  turn(4, "i watched him walk away", -4, { mute: "sky" }),
  turn(2, "i tried", -4, { mute: "him", top: 5 }),
  turn(2, "there was no bottom", -8, { mute: "him", back: 5, end: 1 }),
];

export default { title, code: commits[0].text, commits };
