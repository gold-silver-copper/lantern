// Machines and bit-registers as breaks: stateful classes whose bitwords live inside the generator across commits and drops, driven by her notes.

const SEED = { 6: "0b010110", 8: "0b01010010", 10: "0b0101001010" };
const TAPS = {
  6: ["0b110000", "0b101101", "0b110011"],
  8: ["0b10111000", "0b11010100", "0b11100001"],
  10: ["0b1001000000", "0b1010001001", "0b1100001010"],
};

export const MACHINES = {
  // Rule 30 / 110 / 90 / 150 cellular automaton held as a live bitword in a class, perturbed when she speaks.
  auto: {
    letter: ["rule", "law", "habit"],
    values: () => [30, 110, 90, 150],
    prep: (rand, name) => ({ cls: name(["Auto", "Cell", "Loom", "Grid"]) }),
    code: ({ her, many, snare, letter, cuts, cls }) => {
      const seed = SEED[many] ?? SEED[8];
      return `class ${cls} { w = ${seed}
  step(r) { let n = 0
    for (let i = 0; i < ${many}; i++) {
      const a = this.w>>(i+${many - 1})%${many}&1
      const b = this.w>>i&1, c = this.w>>(i+1)%${many}&1
      n |= (r >> (4*a + 2*b + c) & 1) << i }
    this.w = n || ${seed} } }
function* ${cuts}(m = new ${cls}()) { for (;;) {
  m.step(${letter})
  for (let i = 0; i < ${many}; i++) {
    if (${her}.speaks())
      m.w ^= 1 << ((${her}.at()??0)+i+${7 * many})%${many}
    yield show(m.w.toString(2).padStart(${many}, 0),
      i && m.w >> i & 1 ? slice(i & 2 ? ${snare} : i,
        { times: 2 + i%3, back: i%2 > 0 })
        : i + ${many}*(now.bar % 2)) } } }`;
    },
  },
  // Galois LFSR shift-register whose XOR tap mask is the one-letter edit; .reduce() bit-mass switches climb vs reverse.
  lfsr: {
    letter: ["tap", "mask", "gate"],
    values: (many) => TAPS[many] ?? TAPS[8],
    prep: (rand, name) => ({ cls: name(["Shift", "Wheel", "Reel", "Ring"]) }),
    code: ({ her, many, snare, letter, cuts, cls }) => {
      const seed = SEED[many] ?? SEED[8], half = many >> 1;
      return `class ${cls} { w = ${seed}
  tick(t) { this.w = this.w>>1 ^ (this.w&1 ? t : 0)
    if (!this.w) this.w = ${seed} }
  mass() { return [...this.w.toString(2)]
    .reduce((a, b) => a + +b, 0) } }
function* ${cuts}(m = new ${cls}()) {
  for (let was = 0;;) {
    const i = 2*now.beat, n = ${her}.at() ?? was
    if (Math.abs(n-was) > 1) m.w ^= 1<<(n+i+${7 * many})%${many}
    if (!i) m.tick(${letter}); was = n
    const hot = m.mass() > ${half}
    yield show(m.w.toString(2).padStart(${many}, 0),
      i && m.w >> i & 1 ? slice(hot ? ${snare} : i,
        { times: 2 + i%3, climb: 12*(hot && i > 4),
          back: !hot }) : i + ${many}*(now.bar % 2)) } }`;
    },
  },
  // Bit-searcher mutating toward her speaking-rhythm mask; detonates into a snare climb on lock, then scars anew.
  hunt: {
    letter: ["steps", "pace", "reach"],
    values: () => [1, 2, 3],
    prep: (rand, name) => ({ cls: name(["Hunt", "Seek", "Track", "Match"]) }),
    code: ({ her, many, snare, letter, cuts, cls }) => {
      const seed = SEED[many] ?? SEED[8];
      return `class ${cls} { w = ${seed}; aim = 0
  seek(s) { let df = this.w ^ this.aim
    for (let k = s; k-- && df;) {
      const b = df & -df; this.w ^= b; df ^= b }
    if (!df) this.w ^= ${seed}
    return [...(this.w ^ this.aim).toString(2)]
      .reduce((a, b) => a + +b, 0) } }
function* ${cuts}(m = new ${cls}()) { for (;;) {
  const d = m.seek(${letter}); m.aim = 0
  for (let i = 0; i < ${many}; i++) {
    if (${her}.speaks()) m.aim |= 1 << i
    yield show(m.w.toString(2).padStart(${many}, 0),
      i && m.w >> i & 1 ? slice(d < 2 ? ${snare} : i,
        { times: d < 2 ? 4 : 2 + i%2,
          climb: 12*(d < 2 && i > ${many - 4}) })
        : i + ${many}*(now.bar % 2)) } } }`;
    },
  },
};
