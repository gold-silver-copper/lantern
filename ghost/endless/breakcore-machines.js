// Machines and bit-registers as breaks: stateful classes and chaotic maps checked silently by `lively`, living inside the generator across commits and drops, driven by her notes.
import { lamps, lively, load } from "./machines.js";

const SEED = { 6: "0b010110", 8: "0b01010010", 10: "0b0101001010" };
const TAPS = {
  6: ["0b110000", "0b101101", "0b110011"],
  8: ["0b10111000", "0b11010100", "0b11100001"],
  10: ["0b1001000000", "0b1010001001", "0b1100001010"],
};

const bits = (w, many) => Array.from({ length: many }, (_, i) => (w >> i) & 1);
const goodTaps = (many) => {
  const seed = Number(SEED[many] ?? SEED[8]), list = TAPS[many] ?? TAPS[8];
  const ok = list.filter((t) => {
    const mask = Number(t), rows = [];
    let w = seed;
    for (let k = 0; k < 24; k++) { w = (w >> 1) ^ (w & 1 ? mask : 0); if (!w) w = seed; rows.push(bits(w, many)); }
    return !lively(rows).why;
  });
  return ok.length >= 2 ? ok : list;
};

export const MACHINES = {
  // 1D cellular automaton (`lamps`, checked silently with `lively`): a row of cells inside a class, perturbed when she speaks.
  auto: {
    letter: ["law", "rule", "code"],
    prep: (rand, name, many) => {
      const cls = name(["Loom", "Auto", "Cell", "Grid"]), it = name(["loom", "mesh", "ring", "cell"]);
      const m = lamps(rand, { cells: many, many: 24, names: [cls, it, "law"] });
      const init = m ? m.first.join("") : "01010010".slice(0, many);
      return { init, cls, it, vals: m ? [m.law, ...m.others.slice(0, 2)] : [30, 110, 90] };
    },
    values: (_many, more) => more.vals,
    code: ({ her, many, snare, letter, cuts, init, cls, it }) => `class ${cls} { row = [..."${init}"].map(Number)
  next(law) { const l = this.row
    this.row = l.map((x, i) => law >>
      2*x + 4*l.at(i - 1) + l[(i + 1) % ${many}] & 1)
    return l } }
function* ${cuts}(${it} = new ${cls}()) { for (;;) {
  const row = ${it}.next(${letter})
  for (let i = 0; i < ${many}; i++) {
    if (${her}.speaks())
      ${it}.row[((${her}.at()??0)+i+${7 * many})%${many}] ^= 1
    yield show(row.join(""), i && row[i]
      ? slice(i & 2 ? ${snare} : i, { times: 2 + i%3,
        back: i%2 > 0 }) : i + ${many}*(now.bar % 2)) } } }`,
  },
  // Galois LFSR shift-register whose XOR tap mask is the one-letter edit; .reduce() bit-mass switches climb vs reverse.
  lfsr: {
    letter: ["tap", "mask", "gate"],
    values: (many) => goodTaps(many),
    prep: (rand, name) => ({ cls: name(["Shift", "Wheel", "Reel", "Ring"]) }),
    code: ({ her, many, snare, letter, cuts, cls }) => {
      const seed = SEED[many] ?? SEED[8], half = many >> 1;
      return `class ${cls} { w = ${seed}
  tick(t) { this.w = this.w>>1 ^ (this.w&1 ? t : 0)
    if (!this.w) this.w = ${seed} }
  mass() { return [...this.w.toString(2)]
    .reduce((a, b) => a + +b, 0) } }
function* ${cuts}(m = new ${cls}()) { for (let w = 0;;) {
  const i = 2*now.beat, n = ${her}.at() ?? w
  if (Math.abs(n-w) > 1) m.w ^= 1<<(n+i+${7 * many})%${many}
  if (!i) m.tick(${letter}); w = n
  const hot = m.mass() > ${half}
  yield show(m.w.toString(2).padStart(${many}, 0),
    i && m.w >> i & 1 ? slice(hot ? ${snare} : i,
      { times: 2 + i%3, climb: 12*(hot && i > 4),
        back: !hot }) : i + ${many}*(now.bar % 2)) } }`;
    },
  },
  // Bit-searcher mutating toward her speaking-rhythm mask; detonates into a snare climb on lock, then scars anew.
  hunt: {
    letter: ["pace", "span", "leap_"],
    values: () => [1, 2, 3],
    prep: (rand, name) => ({ cls: name(["Hunt", "Seek", "Track", "Match"]) }),
    code: ({ her, many, snare, letter, cuts, cls }) => {
      const seed = SEED[many] ?? SEED[8];
      return `class ${cls} { w = ${seed}; a = 0
  seek(s) { let df = this.w ^ this.a
    for (let k = s; k-- && df; df ^= df & -df)
      this.w ^= df & -df
    if (!df) this.w ^= ${seed}
    return [...(this.w^this.a).toString(2)]
      .reduce((a, b) => a + +b, 0) } }
function* ${cuts}(m = new ${cls}()) { for (;;) {
  const d = m.seek(${letter}); m.a = 0
  for (let i = 0; i < ${many}; i++) {
    if (${her}.speaks()) m.a |= 1<<(i+now.bar)%${many}
    yield show(m.w.toString(2).padStart(${many}, 0),
      i && m.w >> i & 1 ? slice(d < 2 ? ${snare} : i,
        { times: d < 2 ? 4 : 2 + i%2,
          climb: 12*(d < 2 && i > ${many - 4}) })
        : i + ${many}*(now.bar % 2)) } } }`;
    },
  },
  // Logistic map `x = load * x * (1 - x)` (`load`, checked by `lively`): one number turns calm cycle into chaos, nudged by her leaps.
  chaos: {
    letter: ["load", "pull", "drive"],
    prep: (rand, _name, many) => {
      const m = load(rand, { many: 64, steps: many, heights: 5 });
      return { first: m.first, vals: [m.load, m.wild, m.calm] };
    },
    values: (_many, more) => more.vals,
    code: ({ her, many, snare, letter, cuts, first }) => `function* ${cuts}(x = ${first}) { for (let w = 0;;) {
  const i = 2*now.beat, n = ${her}.at() ?? w
  if (Math.abs(n - w) > 2) x = (x + .17) % 1
  x = ${letter} * x * (1 - x); w = n
  const k = Math.floor(x * ${many}), hot = x > .66
  yield show(x.toFixed(2), i && x > .44
    ? slice(hot ? ${snare} : k, {
      times: 2 + Math.floor(x * 5),
      climb: 12*(x > .82), back: x < .58 })
    : i + ${many}*(now.bar % 2)) } }`,
  },
};
