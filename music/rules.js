// The rules a song was written by, as a text one can read and change.
//
//   ownRules(rand, "tune", () => rulebook(rand, RULES))    a genre's one call for each voice
//   write(genre, seed, { rules })                          a song by rules that somebody changed
//   ruled(song)                                            those of a song, as a file of theirs
//
// A rule is written as `x → then(x, up(x, 1|2|4)) ×1.4`: on the left what may become
// what is on the right; a bare word is any line or number, the same wherever it stands;
// what is in quotes is the song's own material; `1|2|4` is drawn each time; `any(x)` is any
// move of one line; and `×` says how much it is liked.

import { random } from "./random.js";
import { q } from "./time.js";

// ---- One rule as text, and back ----

const number = (x) => { try { const t = q(x); return t.d <= 64 ? String(t) : String(x); } catch { return String(x); } };
function tree(x) {
  if (typeof x === "number") return number(x);
  if (!Array.isArray(x)) return x[0] === "?" ? x.slice(1) : JSON.stringify(x);
  if (x[0] === "one of") return x.slice(1).map(tree).join("|");
  return `${x[0] === "?move" ? "any" : x[0]}(${x.slice(1).map(tree).join(", ")})`;
}
const weighed = ({ weight = 1 }) => (Math.abs(weight - 1) < 0.005 ? "" : ` ×${Math.round(100 * weight) / 100}`);
/** Two in one breath are written one after the other: `x → swap(x); x → late(x, 1)`. */
const goes = (rule) => (rule.both ? rule.both.map(goes).join("; ") : `${tree(rule.from)} → ${tree(rule.to)}`);
export const spelledRule = (rule) => goes(rule) + weighed(rule);

const WORD = /\s*(?:(→|->|=>)|(-?\d+(?:\.\d+)?(?:\/\d+)?)|("(?:\\.|[^"\\])*")|([A-Za-z_]\w*)|([(),|;×]))/y;
/** A rule out of its text. What cannot be read is told, with the rule's name. */
export function readRule(name, text) {
  const no = (why) => { throw new SyntaxError(`${JSON.stringify(name)}: ${why}`); };
  if (typeof text !== "string") no("a rule is a text, x → turn(x)");
  const words = [];
  for (WORD.lastIndex = 0; WORD.lastIndex < text.trimEnd().length;) {
    const at = WORD.lastIndex, m = WORD.exec(text);
    if (!m) no(`it cannot be read from "${text.slice(at).trim()}" on`);
    words.push(m[1] ? { is: "→" } : m[2] ? { is: "value", value: Number(q(m[2])) } : m[3] ? { is: "value", value: JSON.parse(m[3]) } : m[4] ? { is: "name", name: m[4] } : { is: m[5] });
  }
  let i = 0;
  const next = (is) => words[i]?.is === is && words[i++];
  const wants = (is) => next(is) || no(`there should be a ${is} ${i < words.length ? `before "${words[i].name ?? words[i].value ?? words[i].is}"` : "at its end"}`);
  /** `known` are the words that stand on the left: nothing else may stand bare on the right. */
  const part = (known) => {
    const value = next("value");
    if (value) return value.value;
    const { name: word } = wants("name");
    if (next("(")) {
      const all = [some(known)];
      while (next(",")) all.push(some(known));
      wants(")");
      return [word === "any" ? "?move" : word, ...all];
    }
    if (known && !known.has(word)) no(`nobody says what ${word} is: it stands on the right only (the song's own material is in quotes)`);
    return `?${word}`;
  };
  const some = (known) => { const all = [part(known)]; while (next("|")) all.push(part(known)); return all.length > 1 ? ["one of", ...all] : all[0]; };
  const one = () => { const from = some(null); wants("→"); return { from, to: some(new Set(JSON.stringify(from).match(/(?<="\?)\w+/g))) }; };
  const all = [one()];
  while (next(";")) all.push(one());
  let weight = 1;
  if (next("×")) { weight = wants("value").value; if (!(weight > 0)) no("it is liked by a number over nothing"); }
  if (i < words.length) no(`nothing may stand after its end, but "${words[i].name ?? words[i].value ?? words[i].is}" does`);
  return { name, ...(all.length > 1 ? { both: all.map((r) => ({ name, ...r })) } : all[0]), weight };
}

// ---- What a song keeps of them ----

/** What is written down while a song is thought of: `given` rules in the place of its own, those it goes by (`rules`, by voice), what its voices begin with (`seeds`), all that became of its lines (`lives`), the way a voice went (`paths`), and whether the rule that is its alone has led (`led`). A child has `parents`, what it inherits (`inherited` in children.js), and chance of its own for how it grows (`grows`, a seed). */
export const notebook = (given = null, { parents = null, grows = null } = {}) => ({ given, parents, grows, rules: new Map(), gone: new Set(), seeds: new Map(), paths: new Map(), led: new Set(), lives: [] });

/** What a voice begins with, a line or whatever a genre makes it of: that which `draw` gives, or a parent's. It is drawn all the same. `voices` are those whose rules go with it, the first by whose name it is known. */
export function ownSeed(rand, voices, draw) {
  const { book } = rand, value = draw();
  if (!book) return value;
  const seed = book.parents?.seeds.get(voices[0]) ?? { voices, value };
  book.seeds.set(voices[0], seed);
  return seed.value;
}
/** The chance by which a song's lines are rewritten. A child's is its own: with a parent's it would go that one's way. */
export const growing = (rand) => (rand.book?.grows ? random(rand.book.grows, rand.book) : rand);

/**
 * The rules a voice goes by in this song: those that `draw` gives, or what somebody made of
 * them. They are drawn all the same, so that no other chance is another; those there still are
 * stand where they stood, one that is new comes last. The same voice a second time is another.
 */
export function ownRules(rand, voice, draw) {
  const { book } = rand, own = draw();
  if (!book) return own;
  let who = voice;
  for (let n = 2; book.rules.has(who); n++) who = `${voice} ${n}`;
  const drawn = book.parents?.rules.get(who) ?? own;
  const given = book.given?.[who], texts = new Map(drawn.map((r) => [r.name, spelledRule(r)]));
  if (given !== undefined && (given === null || typeof given !== "object")) throw new TypeError(`${JSON.stringify(who)}: its rules are { name: "x → turn(x)" }`);
  const kept = !given ? drawn : drawn.flatMap((r) => (!Object.hasOwn(given, r.name) ? [] : given[r.name] === texts.get(r.name) ? [r] : [readRule(r.name, given[r.name])]));
  if (given) for (const name of texts.keys()) if (!Object.hasOwn(given, name)) book.gone.add(`${who}/${name.replace(/, its own way$/, "")}`);
  const more = Object.entries(given ?? {}).filter(([name]) => !texts.has(name)).map(([name, text]) => ({ ...readRule(name, text), kin: "given" }));
  const all = [...kept, ...more].map((r) => ({ ...r, voice: who }));
  book.rules.set(who, all);
  return [...all];
}
/** Of the rules that everybody has, those that nobody has taken from a voice of this song. */
export const stillThere = (rand, who, rules) => rules.filter((r) => !rand.book?.gone.has(`${who}/${r.name}`));

/** What was written down so far is of a life that was given up. */
export const forget = (rand) => { if (rand.book) rand.book.lives.length = 0; };
/** Writes down what became of a line by a rule. */
export const lived = (rand, { rule, term, line }) => { rand.book?.lives.push({ rule, term, line }); };

// ---- The file ----

const plain = (name) => (/^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name));
/** A text between quotes, in the kind that it does not hold itself. */
const quoted = (text) => (text.includes("\"") && !text.includes("'") ? `'${text.replaceAll("\\", "\\\\")}'` : JSON.stringify(text));
/** A long remark in lines that a telephone has room for. */
export const remark = (text) => text.split(" ").reduce((rows, word) => { if (rows.at(-1).length + word.length > 41) rows.push("//  "); rows.push(`${rows.pop()} ${word}`); return rows; }, ["//"]);
/** The rules in a rule, for one can be made of two. */
export const within = (rule) => [rule, ...(rule.both ?? []).flatMap(within)];
/** The rules a song went by as the text of a file, or nothing where its genre does not say them. (They are known once it has been told.) */
export function ruled(song) {
  const { rules, lives, parents } = song.book ?? {};
  if (!rules?.size) return "";
  const used = lives.flatMap(({ rule }) => within(rule)), did = (r) => used.some((u) => u.name === r.name && u.voice === r.voice);
  const parts = [["As everybody has them.", (r) => !r.kin], ["Bent: only this song has them so.", (r) => r.kin === "bent"], ["Born here, out of two.", (r) => r.kin === "born"], ["Given.", (r) => r.kin === "given"]];
  const families = parents && [...parents.of.map((who) => [`From ${who}.`, (r) => r.of === who]), ["Its own: no other song has it.", (r) => r.of === "own"], ["Given.", (r) => !r.of]];
  const blocks = [...rules].map(([who, all]) => {
    const once = all.filter((r, i) => all.findIndex((o) => o.name === r.name) === i);
    const said = (families ?? parts).flatMap(([title, is]) => {
      const own = once.filter(is).sort((a, b) => did(b) - did(a));
      return own.length ? [`    // ${title}`, ...own.flatMap((r) => [...(r.was ? [`    // (It was: ${tree(r.from)} → ${tree(r.was)})`] : []), `    ${plain(r.name)}: ${quoted(spelledRule(r))},${did(r) ? "" : " // not used"}`])] : [];
    });
    // (What it made of these by itself is told; to change it is to change what it was made of.)
    const made = lives.map(({ rule }) => rule).filter((r, i, them) => r.voice === who && !once.some((o) => o.name === r.name) && them.findIndex((o) => o.name === r.name) === i);
    if (made.length) said.push("    // Come to it while it went:", ...made.map((r) => `    //   ${r.name}: ${spelledRule(r)}`));
    return `  ${plain(who)}: {\n${said.join("\n")}\n  },`;
  });
  const told = [...rules.keys()].map((who) => [who, lives.filter(({ rule }) => within(rule).some((u) => u.voice === who)).map(({ rule }) => rule.name)]).filter(([, names]) => names.length);
  return [
    ...remark(`${song.title.replace(/\s+/g, " ")}: the rules it was written by. Change one, or take its line away: the song is written anew.`),
    ...remark("On the left what may become what is on the right. A bare word is any line or number, what is in quotes the song's own; 1|2|4 is drawn each time; ×2 is liked twice as well."),
    ...(parents ? remark(parents.told) : []),
    "//", ...told.flatMap(([who, names]) => remark(`${who}: ${names.join("; ")}`)), "",
    "export default {", ...blocks, "};", "",
  ].join("\n");
}
