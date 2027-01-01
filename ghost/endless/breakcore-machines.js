// Machines and bit-registers as breaks: stateful classes and chaotic maps checked silently by `lively` in `prove()`, living inside the generator across commits and drops, driven by her notes.
import { dec } from "./deal.js";
import { lively } from "./machines.js";

const SEED = { 6: "0b010110", 8: "0b01010010", 10: "0b0101001010" };
const TAPS = {
  6: ["0b110000", "0b101101", "0b110011"],
  8: ["0b10111000", "0b11010100", "0b11100001"],
  10: ["0b1001000000", "0b1010001001", "0b1100001010"],
};
const LAWS = [110, 30, 54, 90, 150, 73, 105, 45, 75, 118, 124, 137, 169, 193];

const bits = (w, many) => Array.from({ length: many }, (_, i) => (w >> i) & 1);
const tapCache = new Map();
const goodTaps = (many) => {
  if (tapCache.has(many)) return tapCache.get(many);
  const seed = Number(SEED[many] ?? SEED[8]), list = TAPS[many] ?? TAPS[8];
  const ok = list.filter((t) => {
    const mask = Number(t), rows = [];
    let w = seed;
    for (let k = 0; k < 24; k++) { w = (w >> 1) ^ (w & 1 ? mask : 0); if (!w) w = seed; rows.push(bits(w, many)); }
    return !lively(rows).why;
  });
  const res = ok.length >= 2 ? ok : list;
  tapCache.set(many, res);
  return res;
};

const caRows = (law, first, many) => {
  const out = [first];
  while (out.length < many) out.push(out.at(-1).map((x, i, a) => (law >> (4 * a.at(i - 1) + 2 * x + a[(i + 1) % a.length])) & 1));
  return out;
};

const logRun = (r, first, n) => {
  const out = [];
  let x = Number(first);
  for (let i = 0; i < n; i++) { x = r * x * (1 - x); out.push(x); }
  return out;
};

export const MACHINES = {
  // 1D cellular automaton inside a class, verified by `lively` in `prove()`, perturbed when she speaks.
  auto: {
    letter: ["law", "rule", "code"],
    prep: (rand, name, many) => {
      const cls = name(["Loom", "Auto", "Cell", "Grid"]), it = name(["loom", "mesh", "ring", "cell"]);
      const first = Array.from({ length: many }, () => 0);
      for (let k = rand.int(2, Math.max(2, many >> 1)); k > 0; k--) first[rand.int(0, many - 1)] = 1;
      const vals = rand.shuffle(LAWS).slice(0, 3);
      return { init: first.join(""), first, cls, it, vals };
    },
    values: (_many, more) => more.vals,
    check: ({ first, vals }) => {
      const [a, b] = [caRows(vals[0], first, 24), caRows(vals[1], first, 24)];
      return !lively(a).why && !lively(b).why && a.filter((r, k) => r.join("") !== b[k].join("")).length / 24 > 0.4;
    },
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
    for (let k=s; k-- && df; df ^= df&-df)
      this.w ^= df & -df
    if (!df) this.w ^= ${seed}
    return [...(this.w^this.a).toString(2)]
      .reduce((p, b) => p + +b, 0) } }
function* ${cuts}(m = new ${cls}()) { for (;;) {
  const d = m.seek(${letter}); m.a = 0
  for (let i = 0; i < ${many}; i++) {
    if (${her}.speaks()) m.a |= 1<<(i+now.bar)%${many}
    yield show(m.w.toString(2).padStart(${many}, 0),
      i && m.w>>i & 1 ? slice(d < 2 ? ${snare} : i, {
      times: d<2?4:2+i%2, climb: 12*(d<2 && i>4) })
      : i + ${many}*(now.bar % 2)) } } }`;
    },
  },
  // Logistic map `x = load * x * (1 - x)`, verified by `lively` in `prove()`: one number turns calm cycle into chaos, nudged by her leaps.
  chaos: {
    letter: ["load", "pull", "drive"],
    prep: (rand, _name, many) => {
      const first = dec(0.2 + 0.05 * rand.int(0, 8));
      const own = rand.pick(3.68, 3.72, 3.76, 3.81, 3.88, 3.91, 3.64);
      const wild = rand.pick(3.93, 3.95, 3.89, 3.97);
      const calm = rand.pick(3.48, 3.52, 3.54, 3.46);
      return { first, many, vals: [own, wild, calm] };
    },
    values: (_many, more) => more.vals,
    check: ({ first, many, vals }) => {
      const all = logRun(vals[0], first, 64).map((x) => Math.floor(x * 5));
      const rows = Array.from({ length: Math.floor(64 / many) }, (_, k) => all.slice(k * many, (k + 1) * many));
      return lively(rows).why !== "dead";
    },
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
