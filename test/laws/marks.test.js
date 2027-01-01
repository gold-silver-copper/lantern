// What ordinary JavaScript a program may be written in: each of these is marked, and with its marks it runs and says what it says without.
import { test } from "node:test";
import assert from "node:assert/strict";
import { run } from "../../ghost/kit.js";
import { marked } from "../../ghost/tokens.js";

/** What is written, and what `x` is then. */
const SAID = {
  "?.": ["const x = [({ a: { b: 3 } }).a?.b, null?.b ?? 7]", [3, 7]],
  "?.[ ]": ["const a = null, b = [4, 5]\nconst x = [a?.[0] ?? 1, b?.[1]]", [1, 5]],
  "?.( )": ["const f = null, g = () => 2\nconst x = [f?.(1) ?? 9, g?.(1)]", [9, 2]],
  "a question with a broken number": ["const yes = true\nconst x = [yes?.5:1]", [0.5]],
  "??= ||= &&=": ["let a, b = 0, c = 1\na ??= [1, 2]\nb ||= 3\nc &&= 4\nconst x = [a, b, c]", [[1, 2], 3, 4]],
  "a list taken apart": ["const [a, [b, c]] = [1, [2, 3]]\nconst x = [c, b, a]", [3, 2, 1]],
  "a list within a for": ["const line = [[1, 2], [3, 4]]\nconst x = []\nfor (const [i, [n, b]] of line.entries()) x.push([i, n * b])", [[0, 2], [1, 12]]],
  "a list within a for, of names that are there": ["let a, b\nconst x = []\nfor ([a, b] of [[1, 2], [3, 4]]) x.push(a * b)", [2, 12]],
  "a list within an arrow": ["const x = [[1, [2, 3]]].map(([a, [b, c]]) => [c, b, a])", [[3, 2, 1]]],
  "a list within a thing within a list": ["const [{ a: [b], c: { d: [e] } }] = [{ a: [1], c: { d: [2] } }]\nconst x = [b, e]", [1, 2]],
  "what is taken if nothing is given": ["const [a = 1, [b, c = 4] = [2, 3]] = []\nconst f = ([n, m = [5, 6]] = [7], { k = [8] } = {}) => [n, m, k]\nconst x = [a, b, c, f(), f([1, 2], { k: 3 })]", [1, 2, 3, [7, [5, 6], [8]], [1, 2, 3]]],
  "the rest": ["const [a, ...b] = [1, 2, 3], { c, ...d } = { c: 4, e: 5 }\nconst f = (n, ...[m, ...k]) => [n, m, k]\nconst x = [a, b, c, d, f(1, 2, 3, 4)]", [1, [2, 3], 4, { e: 5 }, [1, 2, [3, 4]]]],
  "two that change places": ["let a = 1, b = 2\n;[a, b] = [b, a]\nconst x = [a, b]", [2, 1]],
  "a name that is reckoned": ["const k = \"b\", i = 1\nconst o = { [k + i]: [1, 2], [k]: [3] }, { [k]: [a] } = o\nconst x = [o.b1, a]", [[1, 2], 3]],
  "spread": ["const a = [1, 2], o = { p: 1 }\nconst x = [[...a, 3, ...[4, 5]], Math.max(...a, ...[9]), { ...o, q: [2] }]", [[1, 2, 3, 4, 5], 9, { p: 1, q: [2] }]],
  "a label": ["const x = []\nouter: for (let i = 0; i < 3; i++) {\n  for (const j of [0, 1, 2]) {\n    if (j === 2) continue outer\n    if (i === 2) break outer\n    x.push([i, j])\n  }\n}", [[0, 0], [0, 1], [1, 0], [1, 1]]],
  "a getter and a setter": ["const o = {\n  n: [1, 2],\n  get first() { return this.n[0] },\n  set first([a]) { this.n = [a, a] },\n}\no.first = [5, 6]\nconst x = [o.first, o.n]", [5, [5, 5]]],
  "a class with its own and its secrets": ["class Bell {\n  static count = 0\n  static all = [1, 2]\n  static of([a, b]) { return new Bell(a + b) }\n  #tone = [3]\n  constructor(n = 1) { this.n = n; Bell.count++ }\n  #high() { return this.#tone[0] * this.n }\n  get high() { return this.#high() }\n  [\"low\"]() { return [this.n] }\n}\nconst x = [Bell.of([1, 2]).high, Bell.count, Bell.all, new Bell(4).low()]", [9, 1, [1, 2], [4]]],
  "a class that comes of another": ["class A { constructor([n]) { this.n = n } say() { return [this.n] } }\nclass B extends A {\n  constructor(n) { super([n + 1]) }\n  say() { return [...super.say(), 0] }\n}\nconst x = new B(1).say()", [2, 0]],
  "a method that yields": ["class A { *go(n) { for (const k of [1, 2]) yield [k, n] } }\nconst o = { *go([a, b]) { yield a; yield* [b, 3] }, *[Symbol.iterator]() { yield [9] } }\nconst x = [...new A().go(5), ...o.go([1, 2]), ...o]", [[1, 5], [2, 5], 1, 2, 3, [9]]],
  "what is given to one who yields": ["const double = (n) => 2 * n\nfunction* f() { const got = double(yield 1); yield [got] }\nconst it = f()\nconst x = [it.next().value, it.next(4).value]", [1, [8]]],
  "a pattern for letters beside a division": ["const a = 8, b = 2, s = \"a/b [c]\"\nconst x = [a / b / 2, s.replace(/[/\\]]/g, \"-\"), /\\[(.)\\]/.exec(s)[1], [4, 2][0] / 2, (a) / 4, s.split(/ /).length]", [2, "a-b [c-", "c", 2, 2, 2]],
  "a template": ["const n = 2, o = [3, 4]\nconst x = [`a ${n} b`, `${o.map(k => `<${k * n}>`).join(\"\")} ${{ a: \"}\" }.a}`, `[1, 2] ${`${[n, 1]}`}`]", ["a 2 b", "<6><8> }", "[1, 2] 2,1"]],
  "a template over two rows, and a tag": ["const tag = (all, ...n) => [all.length, n]\nconst x = [`a\nconst y = 1`.length, tag`a ${1} b ${[2]}`]", [13, [3, [1, [2]]]]],
  "a comma": ["let i = 0\nconst x = [(i++, i += 2, [i]), i]\nfor (let a = 0, b = [3]; a < 2; a++, b.push(a)) i += b.length\nx.push(i)", [[3], 3, 6]],
  "++ and --": ["let i = 3\nconst a = [1, 2]\na[0]++\nconst x = [i++, ++i, i--, --i, a[0], i - -1]", [3, 5, 5, 3, 2, 4]],
  "one question after another": ["const f = n => n > 2 ? [n] : n > 1 ? { n } : n\nconst x = [1, 2, 3].map(f)", [1, { n: 2 }, [3]]],
  "an arrow that gives an arrow, and a thing": ["const f = a => ([b], c = 2) => ({ a, b, c })\nconst x = f(1)([3])", { a: 1, b: 3, c: 2 }],
  "a switch": ["const f = n => {\n  switch (n) {\n    case 1: return [1]\n    case f.two: return [2]\n    default: return []\n  }\n}\nf.two = 2\nconst x = [f(1), f(2), f(3)]", [[1], [2], []]],
  "what goes wrong is caught": ["const x = []\ntry { throw [1, 2] } catch ([a, b]) { x.push(b) } finally { x.push([3]) }\ntry { null.a } catch { x.push(4) }", [2, [3], 4]],
  "do and while": ["let i = 0\nconst x = []\ndo { x.push([i]) } while (++i < 2)\nwhile (i < 4) x.push(i++)", [[0], [1], 2, 3]],
  "in, instanceof, typeof, void, delete": ["const o = { a: [1], b: 2 }\ndelete o.b\nconst x = [\"a\" in o, [1] instanceof Array, typeof [1], void [0] === undefined, \"b\" in o]\nfor (const k in [7, 8]) x.push(k)", [true, true, "object", true, false, "0", "1"]],
  "numbers of every kind": ["const x = [0b101, 0xff, 0o17, 1_000, 1e3, 1e-2, 2.5e+1, .5, 5., Number(7n * 2n)]", [5, 255, 15, 1000, 1000, 0.01, 25, 0.5, 5, 14]],
  "bits": ["let a = 5\na <<= 2\na ^= 1\na >>>= 1\nconst x = [a, ~a & 7, a >> 1, 2 ** 3, a |= 1]", [10, 5, 5, 8, 11]],
  "notes of both kinds": ["/* a [b\n c] */ const a = [1, /* 2, */ 3] // [4\nconst x = [a /* ( */, 1]", [[1, 3], 1]],
  "a list after a word": ["const f = () => { return [1, 2] }, g = function (a = [3]) { return a }, h = function* () { yield [4] }\nconst x = [f(), g(), ...h()]", [[1, 2], [3], [4]]],
  "one that calls itself at once": ["const x = [(() => [1])(), (function ([a]) { return a })([2]), (n => n + 1)(2)]", [[1], 2, 3]],
  "words of the language as names of things": ["const o = { of: [1], in: 2, new: [3], if(n) { return [n] }, return: 4 }\nconst x = [o.of[0], o.in, o.new[0], o.if(5), o.return / 2, o.new.at(0)]", [1, 2, 3, [5], 2, 3]],
  "rows that go on": ["const a = [1, 2, 3]\n  .map(n => n * 2)\n  .filter(n =>\n    n > 2)\nconst x = [a, a.length\n  + 1, a.some(n => n > 5)\n  ? [1]\n  : [2]]", [[4, 6], 3, [1]]],
  "sets and maps": ["const m = new Map([[\"a\", [1, 2]], [\"b\", [3]]])\nconst x = [...m].map(([k, [n]]) => k + n).concat([...new Set([1, 1])])", ["a1", "b3", 1]],
};

test("ordinary JavaScript is marked, and with its marks it says what it says", () => {
  const wrong = [];
  for (const [name, [text, is]] of Object.entries(SAID)) {
    try {
      const { code, sites } = marked(text);
      assert.equal(code.split("\n").length, text.split("\n").length, "a row has moved"); assert.ok(sites.length, "nothing is marked");
      const it = run(text); assert.ok(it.sites.length, `with its marks it does not run: ${code}`); assert.deepEqual(it.names.x, is);
    } catch (e) { wrong.push(`${name}: ${e.message}`); }
  }
  assert.ok(!wrong.length, `\n${wrong.join("\n\n")}`);
});
