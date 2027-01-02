// A program and what is done to it: `{ bars, why, change, add, drop }` one after another, each a plain replacing of text by text.

/** The widest a row may be. */
export const WIDE = 54;

/** One piece of a text for another; it has to be there, and only once. If nothing takes the place of a whole row, the row goes. */
function instead(text, [old, now], why) {
  const many = text.split(old).length - 1;
  if (many !== 1) throw new ReferenceError(`"${why}": ${many ? `"${old}" stands there ${many} times: say more of it` : `there is no "${old}"`}`);
  let at = text.indexOf(old), end = at + old.length;
  if (now === "" && (at === 0 || text[at - 1] === "\n") && (end === text.length || text[end] === "\n")) end++;
  return text.slice(0, at) + now + text.slice(end);
}

/** The whole text after each commit, with its bar. `change` is `[["ask(8)", "ask(10)"], …]`, `add` what is written at the end, `text` the whole of it anew; with `drop` it is thrown in at once, and all begins anew there;
 * with `anew` all rounds begin anew and nothing is thrown in; `gain` is how many dB louder all of it comes out, behind the master; one that is `unfinished` is only typed, and what was there before it plays on. */
export function history(code, commits) {
  let text = code.trim(), bar = 0;
  return commits.map(({ bars, why, change = [], add = "", text: whole, drop = false, anew = false, unfinished = false, gain = 0 }) => {
    text = whole ?? change.reduce((text, one) => instead(text, one, why), text);
    // (One who falls silent stands under the last who did.)
    if (add) text += `${/^\w+(\.stop)?\(/.test(add.trim()) && /^\w+(\.stop)?\([^\n]*$/.test(text.split("\n").at(-1)) ? "\n" : "\n\n"}${add.trim()}`;
    text = text.replace(/\n{3,}/g, "\n\n").trim();
    bar += bars;
    return { bars, why, drop, anew, unfinished, text, bar: bar - bars, ...(gain && { gain }) };
  });
}
