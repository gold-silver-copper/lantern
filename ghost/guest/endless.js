// A family of remixes: the songs without end themselves (ghost/endless/), dealt her tune, her chords, her key and her tempo. Each of their songs is one of hers.

import blackMetal from "../endless/black-metal.js";
import breakcore from "../endless/breakcore.js";
import dubstep from "../endless/dubstep.js";
import { firstOf } from "../endless/his.js";
import { host } from "../kit.js";
import { GAINS } from "./plan.js";
import trap from "../endless/trap.js";
import witchHouse from "../endless/witch-house.js";

const WHO = { trap, "witch-house": witchHouse, dubstep, "black-metal": blackMetal, breakcore };

/** A song of theirs; where her tune is none that it could be made of, one further on. */
function one(genre, n, song) {
  // (Who lives in it is played through before it is taken: so she has to be there.)
  host(song.who);
  try { for (let k = 0; ; k++) try { return WHO[genre].write(n + 1009 * k, song); } catch (e) { if (k > 8) throw e; } } finally { host(null); }
}
/** Everybody in a text who plays an instrument; who only fills; and whom a blow cannot do without: the first of each of these. */
const ALL = /^const (\w+) = (?:show\()?(\w+)\(/gm, FILLS = new Set(["haze", "organ", "tonewheels", "supersaw", "strings", "choir", "monks", "pad", "drone", "voice", "epiano", "piano", "stab", "glockenspiel", "musicbox", "bell", "harp", "flute", "violin"]), NEEDED = [["drums"], ["sub808", "reese", "wobble", "bass", "acid"], ["guitar"], ["words"]], NOBODY = new Set(["room", "echo", "tape", "timed", "up", "slice", "chord", "roll"]);
/** Beats at the most that all are still before a blow. */
const BREATH = 3;
/**
 * As the songs grow from blow to blow (`GAINS` in plan.js) so do these: every blow but the last stands a little lower, and in the first those are silent who only fill, and others until there are fewer than in the last, if nobody listens to them. In the last one all are there. And no breath is longer
 * than `BREATH`, and no silence than a bar.
 */
function growing(code, commits) {
  const heat = (text) => Number(/^const heat = ([\d.]+)/m.exec(text)?.[1] ?? 0.7), last = commits.findLastIndex((c) => c.drop), text_ = (c, k) => (k ? c.text ?? "" : code);
  const there = (text) => [...text.matchAll(ALL)].filter(([, name, who]) => !NOBODY.has(who) && !new RegExp(`^${name}\\.stop\\(`, "m").test(text)).map(([, name, who]) => ({ name, who })), many = last < 0 ? 0 : there(text_(commits[last], last)).length;
  let blow = -1;
  return commits.map((c, k) => {
    const was = text_(c, k), text = was.replace(/^hush\((\d+(?:\/\d+)?)\)/m, (all, x) => { const [a, b = 1] = x.split("/").map(Number); return a / b > BREATH ? `hush(${BREATH})` : all; });
    if (k && text !== was) c = { ...c, text };
    // (Where all of them are told to be quiet, and none of hers is there, one bar of that is enough.)
    const told = new Set((/^quiet\(([^)]*)\)/m.exec(text)?.[1] ?? "").split(/,\s*/)); if (c.bars > 1 && text && !/= song\.|= words\(/.test(text) && there(text).every((x) => told.has(x.name))) c = { ...c, bars: 1 };
    if (c.drop) blow++;
    if (blow < 0 || k >= last || !text || c.unfinished || heat(text) < 0.78) return c;
    const grown = { ...c, gain: GAINS[Math.min(blow, 1)] };
    if (blow || !k) return grown;
    const all = there(text), needed = new Set(NEEDED.map((who) => all.find((x) => who.includes(x.who))?.name)), free = all.filter(({ name }) => !needed.has(name) && text.match(new RegExp(`\\b${name}\\b`, "g")).length === 1), sings = /= song\.|words\(/.test(text);
    // (Of a tune and its fillings one stays, where nobody of hers is there.)
    const fills = free.filter((x) => FILLS.has(x.who)).slice(sings ? 0 : 1), quiet = [...fills, ...free.filter((x) => !FILLS.has(x.who)).slice(0, Math.max(0, all.length - fills.length - many + 1))].map((x) => x.name);
    const rows = text.split("\n"), still = /^(\w+\.stop\(\)|hush\()/.test(rows.at(-1));
    return !quiet.length || rows.length + quiet.length + (still ? 0 : 1) > 60 ? grown : { ...grown, text: `${text}${still ? "\n" : "\n\n"}${quiet.map((name) => `${name}.stop()`).join("\n")}` };
  });
}
/** See FAMILIES in remixes.js. `about.mouth` says whether her own syllables play the tune. */
export function endlessly(genre, song, seed) {
  const { title, code, commits, about: { deal, cards } } = one(genre, firstOf(song) + seed, song), { bpm, each, up, key, sings, speed } = deal;
  return { title, code, commits: growing(code, commits), about: { bpm, each, up, key, sings, speed, mouth: commits.some((c) => /\bwords\(/.test(c.text ?? "")), way: `${cards.thread?.titles?.[0] ?? title}` } };
}
