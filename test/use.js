// node test/use.js [GENRE...] [--many 60]: which powers of the language the songs of each genre stand on, those that are written and those without end. What the kit can tell is told by what has really HAPPENED when the song was run: who lived, who
// was asked what he plays, whose line goes by another clock, who strikes in a time of his own, what called itself. Only what it cannot know is read in the text: a class, numbers as bits, a step that a machine makes.
import { fileURLToPath } from "node:url";
import { Voice, amid, isNote } from "../ghost/kit.js";
import { gone } from "../ghost/song.js";
import { WRITTEN, genre } from "./songs.js";

/** Powers, each by its name. */
export const POWERS = ["lives", "time", "pulse", "self", "machine", "class", "bits", "shown"];
const MACHINE = [/\brow\b[^\n]*\.map\([^\n]*>>/, />>[^\n]*\n?[^\n]*\.at\(i - 1\)/, /\* ?\w+ ?\* ?\(1 - \w+\)/, /\.splice\(/, /\.findIndex\(/], BITS = /\b0b[01_]+|\b0x[\da-f]+|>>>|<<|[\w)\]] \^=? |[\w)\]] & \d/i, CLASS = /^class \w+/m;
const near = (a, b) => Math.abs(a - b) < 1e-6, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Of how many players what they do goes back to a machine, a class or bits: by what is said under each name of a text, and under the names that it asks for. */
function driven(text, names) {
  const said = new Map();
  for (const part of text.split(/\n(?=[\w$])/)) { const name = /^(?:const|let|function\*?|class)\s+([\w$]+)/.exec(part)?.[1] ?? /^([\w$]+)\./.exec(part)?.[1]; if (name) said.set(name, `${said.get(name) ?? ""}\n${part}`); }
  const made = new Set([...said].filter(([, t]) => [...MACHINE, CLASS, BITS].some((x) => x.test(t.trim()))).map(([n]) => n)), goes = (name, seen = new Set()) => made.has(name) || (!seen.has(name) && !!seen.add(name) && [...said.keys()].some((x) => x !== name && new RegExp(`\\b${x}\\b`).test(said.get(name) ?? "") && goes(x, seen)));
  return names.filter((n) => goes(n)).length;
}

/** What song `n` stands on: `powers`, and `bonds`, in which one of them needs another (each a few words). */
export function used(song, file, n) {
  const { commits } = song.story(`${file}/${n}`), { all } = gone(commits), powers = new Set(), bonds = new Set(), text = all.map((c) => c.text).join("\n"), blows = all.filter((c) => c.drop).map((c) => c.world.time);
  for (const c of all) {
    const voices = Object.entries(c.names).filter(([, x]) => x instanceof Voice && !x.stopped), base = c.anew.time;
    // (Rules of strokes and cuts are asked now, and so they ask.)
    for (const [, x] of voices) if (!x.life && (x.drums.length || x.rule)) x.line(c.bar - c.anew.bar, c.bars);
    const lines = voices.filter(([, x]) => x.notes && !x.reel && !x.life).map(([, x]) => x.given.filter(Array.isArray).flatMap((l) => (isNote(l) ? [l] : l)));
    for (const [, x] of voices) {
      if (x.life) powers.add("lives");
      const hours = x.hours;
      if (hours) { powers.add("time"); const noon = hours.at(-1)[0]; if (blows.some((b) => near((((b - base) % noon) + noon) % noon, 0) && b > base)) bonds.add("clocks that meet on a blow"); if (voices.filter(([, y]) => y.hours).length > 1) bonds.add("clocks that are heard against each other"); }
      for (const { how } of x.drums) for (const l of how) if (Array.isArray(l) && l.length && l.every(isNote)) {
        const len = l.reduce((s, [, b]) => s + b, 0);
        if (l.some(([, b]) => !Number.isInteger(4 * b)) || !Number.isInteger(len / c.world.meter)) powers.add("pulse");
        if (lines.some((m) => m.length && l.length && m.slice(0, l.length).every(([, b], i) => near(b, l[i][1])))) bonds.add("a drum and a riff that are one line");
      }
      if (x.tree) powers.add("self");
    }
    if (driven(c.text, voices.map(([name]) => name)) > 1) bonds.add("a machine that several go by");
    const trees = voices.filter(([, x]) => x.tree).length; if (trees > 1) bonds.add("several who are made by one thing that calls itself");
    if (c.sights.length || /\bshow\(/.test(c.text)) powers.add("shown");
    for (const [, x] of Object.entries(c.names)) if (x instanceof Voice && x.asked) { bonds.add(x.life ? "one who lives and is heard" : "a line that is heard by others"); }
  }
  // (A pulse that is there before a tempo that is made of it.)
  const tempi = all.map((c) => c.names.bpm ?? 120); if (powers.has("pulse")) for (let k = 1; k < all.length; k++) { const r = tempi[k - 1] / tempi[k]; if (!near(r, 1) && all.slice(Math.max(0, k - 3), k).some((c) => Object.values(c.names).some((x) => x instanceof Voice && x.drums.some(({ how }) => how.some((l) => Array.isArray(l) && l.length === 1 && isNote(l[0]) && near(l[0][1], r)))))) bonds.add("a pulse that becomes the beat"); }
  if (MACHINE.some((x) => x.test(text))) powers.add("machine"); if (CLASS.test(text)) powers.add("class"); if (BITS.test(text)) powers.add("bits");
  if (powers.has("machine") || powers.has("class") || powers.has("bits")) if (all.some((c) => Object.values(c.names).some((x) => x instanceof Voice && x.life))) bonds.add("a machine in the hands of one who lives");
  if (same([...powers], ["shown"])) powers.clear();
  return { powers, bonds };
}
/** Whether that is enough: two powers that are heard, and something between them. (`shown` is how one sees them, and no power.) */
export const deep = ({ powers, bonds }) => [...powers].filter((x) => x !== "shown").length + (bonds.has("one who lives and is heard") || bonds.has("a line that is heard by others") ? 1 : 0) >= 2 && bonds.size > 0;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), k = args.indexOf("--many"), many = k < 0 ? 60 : Number(args[k + 1]), files = args.filter((x, i) => k < 0 || (i !== k && i !== k + 1));
  for (const file of files.length ? files : WRITTEN) {
    const song = await genre(file);
    for (const [what, numbers] of [["written", Array.from({ length: song.many }, (_, i) => i + 1)], ...(song.endless ? [["without end", Array.from({ length: many }, (_, i) => song.many + 1 + i * 7)]] : [])]) {
      const all = numbers.map((n) => ({ n, ...used(song, file, n) })), part = (f) => `${Math.round((100 * all.filter(f).length) / all.length)} %`, bonds = [...new Set(all.flatMap((x) => [...x.bonds]))], plain = all.filter((x) => !deep(x)).map((x) => x.n);
      console.log(`${file}, ${what} (${all.length}): deep ${part(deep)}; ${POWERS.map((p) => `${p} ${part((x) => x.powers.has(p))}`).join(", ")}`);
      for (const b of bonds) console.log(`    ${part((x) => x.bonds.has(b)).padStart(5)} ${b}`);
      if (plain.length) console.log(`    plain: ${plain.slice(0, 12).join(" ")}${plain.length > 12 ? " ..." : ""}`);
    }
  }
}
