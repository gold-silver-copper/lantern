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
 * one that is `unfinished` is only typed, and what was there before it plays on. */
export function history(code, commits) {
  let text = code.trim(), bar = 0;
  return commits.map(({ bars, why, change = [], add = "", text: whole, drop = false, unfinished = false }) => {
    text = whole ?? change.reduce((text, one) => instead(text, one, why), text);
    // (One who falls silent stands under the last who did.)
    if (add) text += `${/^\w+(\.stop)?\(/.test(add.trim()) && /^\w+(\.stop)?\([^\n]*$/.test(text.split("\n").at(-1)) ? "\n" : "\n\n"}${add.trim()}`;
    text = text.replace(/\n{3,}/g, "\n\n").trim();
    bar += bars;
    return { bars, why, drop, unfinished, text, bar: bar - bars };
  });
}

/** What one knows a program by before it has begun: how fast, in which key, on which drums, and who leads. */
function known({ code, commits }) {
  const all = [code, ...commits.map((c) => `${c.add ?? ""}${c.text ?? ""}`)].join("\n"), find = (x, text = all) => x.exec(text)?.[1] ?? "";
  const lead = [...code.matchAll(/^const \w+ = ([a-z]\w*)\((?:"([\w-]+)")?/gm)].map(([, who, kind]) => `${who} ${kind ?? ""}`).find((x) => !/^(room|echo|drums|key)\b/.test(x)) ?? "";
  const [tonic, mode] = find(/const key = "([^"]+)"/, code).split(" ");
  return { bpm: Number(find(/const bpm = ([\d.]+)/, code)), tonic, mode, kit: find(/drums\("([\w-]+)"/), lead };
}
/** How alike two are, 0 to 1. */
export function alike(a, b) {
  const [x, y] = [known(a), known(b)];
  return 0.35 * (x.lead === y.lead) + 0.2 * (x.kit === y.kit) + 0.2 * (x.tonic === y.tonic) + 0.05 * (x.mode === y.mode) + 0.2 * Math.max(0, 1 - Math.abs(x.bpm - y.bpm) / 16);
}
/** All programs once, from the first on, so that no two stand together that are much alike: from each to the one that is least like it, and then by exchanging two for as long as it gets better. */
export function order(programs) {
  const many = programs.length, far = programs.map((a) => programs.map((b) => alike(a, b))), way = [0];
  while (way.length < many) way.push(programs.map((_, i) => i).filter((i) => !way.includes(i)).reduce((a, b) => (far[way.at(-1)][b] < far[way.at(-1)][a] ? b : a)));
  // (It goes round: after the last comes the first, forked.)
  const cost = () => way.reduce((n, a, i) => n + far[a][way[(i + 1) % many]] ** 3, 0);
  for (let better = many > 3; better;) {
    better = false;
    for (let i = 1; i < many; i++) for (let j = i + 1; j < many; j++) { const was = cost(); [way[i], way[j]] = [way[j], way[i]]; if (cost() < was - 1e-9) better = true; else [way[i], way[j]] = [way[j], way[i]]; }
  }
  return way;
}
