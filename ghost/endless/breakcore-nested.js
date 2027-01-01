// Breaks inside breaks by recursion, down to a pitched drill tone, and L-system words growing across bar lines, crossed with a living tape that caches the recursive tree per depth/age.
import { num, wrapped } from "./deal.js";

const PLANS = [
  "[[0, 3/8], [4, 3/8], [2, 1/4]]",
  "[[0, 1/2], [2, 1/4], [4, 1/4]]",
  "[[4, 1/4], [0, 3/8], [2, 3/8]]",
  "[[0, 3/8], [-2, 1/4], [2, 3/8]]",
  "[[0, 1/4], [4, 1/2], [1, 1/4]]",
  "[[2, 1/4], [0, 1/4], [4, 1/2]]",
];

const WORDS = [
  { rules: { a: "ab", b: "a" }, is: { a: [1, 1 / 2], b: [5, 1 / 4] } },
  { rules: { a: "ab", b: "ba" }, is: { a: [1, 1 / 2], b: [4, 1 / 4] } },
  { rules: { a: "aba", b: "bb" }, is: { a: [1, 1 / 2], b: [5, 1 / 4] } },
  { rules: { a: "abb", b: "a" }, is: { a: [1, 3 / 4], b: [5, 1 / 4] } },
  { rules: { a: "ab", b: "ac", c: "a" }, is: { a: [1, 1 / 2], b: [5, 1 / 4], c: [8, 3 / 4] } },
];

export const NESTED = {
  // One recursive bar plan drives a drill hat (collapsing to a tone at depth 4), a glass chime, and the living tape cuts (caching per-eighth density per depth).
  fractal: {
    letter: ["deep", "tier", "fold"],
    values: () => [2, 3, 4],
    prep: (rand, name) => ({
      plan: rand.pick(PLANS),
      pNm: name(["plan", "room", "map", "grid"]),
      nest: name(["nest", "tree", "twig", "fork"]),
      drill: name(["buzz", "tick", "saw_", "spit"]),
      chime: name(["pin", "gem", "tint", "bell_"]),
      who: rand.pick('bell("glass")', "musicbox()"),
    }),
    others: ({ drill, chime }) => [drill, chime],
    code: ({ her, many, snare, letter, cuts, plan, pNm, nest, drill, chime, who }) => {
      const M = many / 2;
      return `const ${pNm} = ${plan}
const ${nest} = (n, d = 1, b = ${M}) => n === 0 ? [[d, b]]
  : ${pNm}.flatMap(([u, p]) => ${nest}(n-1, d+u, b*p))
const ${drill} = drums("tight").hat(${nest}(${letter})).level(-8)
const ${chime} = ${who}.play(${nest}(2)).level(-10)
function* ${cuts}() { for (let a, g;;) {
  if (a !== ${letter}) { a = ${letter}; g = Array(${many}).fill(0)
    let t = 0; for (const [,b] of ${nest}(a>3?3:a))
      { g[Math.floor(2*t) % ${many}]++; t += b } }
  const i = 2*now.beat, c = g[i]
  const s = ${her}.speaks()
  yield show("d" + a + ":" + c, i && (c > 1 || s)
    ? slice(s ? ${snare} : (i + now.bar) % ${many}, {
      times: Math.min(12, 2*c||2), climb: 12*(c>2),
      back: (i+now.bar)%2 }) : i + ${many}*(now.bar%2)) } }`;
    },
  },
  // L-system rewriting word growing across bar lines: one recursive function makes drill hat, chime, and the living tape's slice word (cached per age).
  word: {
    letter: ["age", "gen", "tier"],
    values: () => [3, 4, 5],
    prep: (rand, name) => ({
      spec: rand.pick(WORDS),
      rNm: name(["rules", "laws", "gram"]),
      lNm: name(["long", "note", "step_"]),
      gNm: name(["grow", "word", "stem", "twig"]),
      drill: name(["buzz", "tick", "spit", "saw_"]),
      chime: name(["pin", "gem", "tint", "glint"]),
      who: rand.pick('bell("glass")', "musicbox()"),
    }),
    others: ({ drill, chime }) => [drill, chime],
    code: ({ her, many, snare, letter, cuts, spec, rNm, lNm, gNm, drill, chime, who }) => {
      const rRow = wrapped(`const ${rNm} = { `, Object.entries(spec.rules).map(([a, b]) => `${a}: "${b}"`), " }");
      const lRow = wrapped(`const ${lNm} = { `, Object.entries(spec.is).map(([a, [d, b]]) => `${a}: [${d}, ${num(b)}]`), " }");
      return `${rRow}
${lRow}
const ${gNm} = (n, s = "a") => n === 0 ? [${lNm}[s]]
  : [...${rNm}[s]].flatMap(x => ${gNm}(n - 1, x))
const ${drill} = drums("tight").hat(${gNm}(${letter})).level(-8)
const ${chime} = ${who}.play(${gNm}(3)).level(-10)
function* ${cuts}() { for (let k = 0, a, g;; k++) {
  if (a !== ${letter}) g = ${gNm}(a = ${letter})
  const i = 2*now.beat, [d, b] = g[k % g.length]
  const s = ${her}.speaks()
  yield show(d + "/" + b, i && (b < .5 || s)
    ? slice(s ? ${snare} : (i + d + now.bar) % ${many}, {
      times: b < .5 ? 3 + k%4 : 2, back: d > 4,
      climb: 12*(d > 4 && i > ${many - 4}) })
    : i + ${many}*(now.bar % 2)) } }`;
    },
  },
};
