// The fork in the pear tree is also the rhythm of the sparks.
const title = "orchard fire";
function turn(bars, why, { heat = 0.45, wind = 3, depth = 1, top = 5, fruit = true, beat, rows, root, dad, straw, sparks = 4, hush, drop } = {}) {
  const code = [`// ${title}
const bpm = 126
const key = "f minor"
const heat = ${heat}
const hall = room({ seconds: 4.6, dark: 0.52 })
const delay = echo({ beats: 3/4, again: 0.44 })

const wind = ${wind}/4
const fork = (n, d, b = 4) => n === 0 ? [[d, b]] :
  [...fork(n - 1, d, b * wind),
   ...fork(n - 1, d - 2, b * (1 - wind))]
const pear = (n, top) => [
  ...fork(n, top), [1, 3], [rest, 1],
  ...fork(n, 5), [2, 2], [3, 1], [2, 1]]`];
  if (fruit) code.push(`const fruit = bell("${heat === 1 ? "glass" : "dark"}")
  .play(pear(${depth}, ${top})).level(${heat === 1 ? -4 : -2})`);
  if (straw) code.push(`const straw = strings("cello")
  .play(pear(1, ${straw})).level(-4)`);
  if (dad) code.push(`const dad = voice("oh", { octave: 3 })
  .play(pear(0, ${dad})).level(${hush ? -11 : -4})`);
  if (rows) code.push(`const rows = supersaw({ open: 5800 })
  .play([1, -1, 3, 0].map(n => chord(n)))
  ${rows === "fade" ? ".filter(t => 0.9 - 0.7 * t).level(-13)" : `.level(${straw ? -6 : -4.5})`}`);
  if (root) code.push(`const root = sub808({ drive: 3.7, ring: 2.3 })
  .play([[1, 3, hard], [5, 1, slide], [6, 4]],
        [[3, 3], [1, 1], [2, 2], [2, 2, hard]])
  .level(${heat === 1 ? -3.5 : -10})`);
  if (beat) code.push(`const beat = drums("machine")
  .kick(n => !n || n > 7 && ${fruit ? "fruit" : "straw"}.speaks())
  .snare([8]).hat(fork(${sparks}, 1))
  .level(${heat === 1 ? -0.5 : -9})`);
  if (hush) code.push(`hush(${hush})`);
  return { bars, why, text: code.join("\n"), drop };
}

const fire = { heat: 1, rows: true, root: true, beat: true };
const field = { ...fire, wind: 2, straw: 5, sparks: 3 };
const commits = [
  turn(4, "the pears went first", { ...fire, drop: true }),
  turn(4, "then the ladders", { ...fire, top: 8, depth: 2 }),
  turn(4, "dad ran out in his good suit", { ...fire, dad: 5 }),
  turn(4, "to save the scarecrow", { dad: 5, fruit: false, straw: 5, beat: true, root: true }),
  turn(4, "they wore the same size", { dad: 5, straw: 5, depth: 2 }),
  turn(2, "we had one hose", { beat: true, straw: 3, sparks: 5 }),
  turn(2, "it came up short", { fruit: false, straw: 3, hush: 5 }),
  turn(4, "the wind changed", { ...field, drop: true }),
  turn(4, "every pear a little sun", { ...field, depth: 2, top: 8 }),
  turn(4, "i saw two men running", { ...field, dad: 5, top: 8 }),
  turn(2, "one fell", { rows: "fade", wind: 2 }),
  turn(2, "one kept going", { wind: 2, top: 8 }),
  turn(4, "the county sent a man", { fruit: false, straw: 5 }),
  turn(4, "he wanted a figure", { fruit: false, straw: 5, dad: 3 }),
  turn(2, "mum gave him one", { fruit: false, dad: 1, hush: 5 }),
  turn(4, "six acres", { ...fire, drop: true }),
  turn(4, "a shed", { ...fire, straw: 5, depth: 2 }),
  turn(4, "two hundred trees", { ...fire, depth: 3, top: 8, sparks: 5 }),
  turn(4, "one good suit", { top: 8, dad: 5, straw: 5 }),
  turn(4, "she still sets a place", { fruit: false, dad: 5 }),
  turn(2, "for whichever one it was", { fruit: false, straw: 5 }),
];

export default { title, code: commits[0].text, commits };
