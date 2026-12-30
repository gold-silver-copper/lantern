// Songs that have parents. `trap/7x31` is the child of 7 and 31: its body is 7's (kind, key, pace,
// form, band, chords and the tune it begins with), what its beat and its bass begin with is 31's,
// or, where nothing is a beat, all that was done to 31's tape is done to this one's; its
// rules are those the two went by, and one is grown out of one of each: no other song has that.
// 31x7 is another, its sibling; 7x31x12 the child of 7x31 with 12.
//
//   parentsOf("trap/7x31x12")     ["trap/7x31", "trap/12"], or null for who has none
//   inherited(first, second)      what a genre asks for by `ownRules` and `ownSeed` (rules.js)

import { SONGS } from "../songs/index.js";
import { bent, within } from "./grow.js";
import { within as parts } from "./rules.js";

/** The most that one address names. */
const MOST = 4;
/** The fewest rules a voice can live by, how much more it leans to one that was used, and how many it is born with that a parent had to learn. */
const FEWEST = 6, LEANS = 1.3, LEARNT = 2;

/** Whose child a song is, by its address. */
export function parentsOf(seed) {
  const [, genre, numbers] = /^(.*\/)?(\d+(?:x\d+)+)$/.exec(String(seed)) ?? [];
  if (!numbers) return null;
  const all = numbers.split("x");
  if (all.length > MOST) throw new RangeError(`${numbers}: a song has at most ${MOST} parents`);
  if (new Set(all).size < all.length) throw new RangeError(`${numbers}: a song has no child with itself`);
  return [all.slice(0, -1).join("x"), all.at(-1)].map((n) => `${genre ?? ""}${n}`);
}
const called = ({ seed }) => String(seed).split("/").at(-1);

/** A rule's name, whoever has bent it. */
const plainly = ({ name }) => name.replaceAll(", its own way", "");

/** What a tree names that is neither a move nor a bare word: material, which another song may not have. */
const material = (tree) => (!Array.isArray(tree) ? (typeof tree === "string" && tree[0] !== "?" ? [tree] : []) : tree.slice(1).flatMap(material));
const named = (rule) => parts(rule).flatMap(({ from, to }) => [from, to].flatMap(material));

/** The rules of a voice as a parent leaves them: `listed` all it had, `used` those it went by, `learnt` the last it made of them by itself. */
function left({ book }, voice) {
  const listed = book.rules.get(voice) ?? [], did = book.lives.map(({ rule }) => rule), names = new Set(did.flatMap(parts).filter((r) => r.voice === voice).map((r) => r.name)), known = new Set(listed.flatMap(named));
  const once = (rules) => rules.filter((r, i) => rules.findIndex((o) => o.name === r.name) === i);
  const learnt = once(did.filter((r) => r.voice === voice && !listed.some((o) => o.name === r.name) && named(r).every((x) => known.has(x)))).slice(-LEARNT);
  return { listed: once(listed), used: once(listed).filter((r) => names.has(r.name)), learnt };
}

/**
 * What a child has of two songs that have been told: `{ of, gives, rules, seeds, paths }`. `of` are the
 * parents' names; `gives` says what it has from the second beside rules (what a beat begins with only if
 * its bars are as long); `paths` are the steps a voice begins with; `rules` each voice's, `of` a parent or its "own"; `seeds` what voices begin with.
 */
export function inherited(first, second, rand) {
  const of = [first, second].map(called), seeds = new Map(first.book.seeds), paths = new Map(), theirs = new Set(), gives = [];
  if (first.meter === second.meter) for (const [voice, seed] of second.book.seeds) if (seeds.has(voice)) { seeds.set(voice, seed); for (const v of seed.voices) theirs.add(v); }
  if (theirs.size) gives.push("what beat and bass begin with");
  for (const [voice, path] of second.book.paths) if (first.book.paths.has(voice) && path.steps.length) { paths.set(voice, path); theirs.add(voice); gives.push(`what is done first to ${voice}`); }
  // (What a genre lives by has to be there in both.)
  const { breeds } = SONGS.find((s) => s.file === String(first.seed).split("/")[0]) ?? {}, lives = breeds && new RegExp(`\\b${breeds}\\b`);
  for (const song of [first, second]) if (lives && ![...song.book.rules.keys()].some((v) => lives.test(v))) throw new RangeError(`${called(song)} is ${song.kind}, and ${song.kind} has no ${breeds.replace("the ", "")}: it has no child`);
  const rules = new Map();
  for (const voice of first.book.rules.keys()) {
    const all = [first, second].map((song, i) => ({ ...left(song, voice), of: of[i] })), [own, other] = theirs.has(voice) && all[1].listed.length ? all.reverse() : all;
    const mine = [];
    const take = (rules, whose, lean = 1) => { for (const r of rules) if (!mine.some((o) => o.name === r.name)) mine.push({ ...r, weight: (r.weight ?? 1) * lean, of: whose.of }); };
    take(own.used, own, LEANS); take(own.learnt, own); take(other.used, other); take(other.learnt, other);
    for (const r of own.listed) if (mine.length < FEWEST) take([r], own);
    rules.set(voice, mine);
  }
  // The one that nobody else has. It is for the voice that one knows such a song by; and if that goes by others after a turn, it is one of those.
  const whole = (song, voice) => { const { used, listed } = left(song, voice), can = (all) => all.filter((r) => r.from === "?x" && Array.isArray(r.to)); return can(used).length ? can(used) : can(listed); };
  const voices = [...rules.keys()], known = voices.filter((v) => lives?.test(v)).reverse(), pairs = (all) => rand.shuffle(all.flatMap((voice) => whole(first, voice).flatMap((a) => whole(second, voice).filter((b) => plainly(b) !== plainly(a)).map((b) => ({ voice, a, b })))));
  const pair = [...known.map((v) => [v]), voices].map((some) => pairs(some)[0]).find(Boolean);
  if (pair) {
    const { voice, a, b } = pair, to = bent(rand, within(b.to, a.to));
    rules.get(voice).push({ name: [a, b].map(plainly).join(" and "), from: "?x", to, weight: 3, kin: "own", of: "own" });
  }
  return { of, gives, rules, seeds, paths };
}

/** A name of both: how the first's begins and the second's ends. */
export const namedAfter = (first, second) => {
  const [a, b] = [first, second].map(({ title }) => title.split(" "));
  return [...a.slice(0, Math.max(1, a.length >> 1)), ...b.slice(Math.max(1, b.length >> 1))].join(" ");
};
/** What a child is to be told of, in a line. */
export const lineage = ({ of: [first, second], gives }) => `Child of ${first} and ${second}: tune, chords, key, pace and form from ${first}, ${gives.length ? gives.join(" and ") : "nothing but rules"} from ${second}.`;
