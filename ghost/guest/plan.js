// Who writes a remix: he knows of a song what is in numbers (ear/), and writes a program with her in the middle of it. What a genre does with her stands in a file of its own; here is how a song goes, how fast and how high it is, and what he says.
//
// A genre is `{ kind, range, ups, house, want, deal(rand, about), blow(scene, cards, about), soft?(scene, cards, about) }`. `blow` gives the blocks of a text that stand under her.

import { SCALES } from "../../ear/listen.js";
import { random } from "../../music/random.js";
import { WIDE } from "../commits.js";

const TONICS = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"], mod = (x, n) => ((x % n) + n) % n;
/** Lower than that no bass goes (midi). */
const LOWEST = 28;

/** All tempi of a genre at which the song is as it was sung, only faster or slower: `{ bpm, each, up, off }`, `off` how far that is from what the genre likes. */
function tempi({ bpm, tuning }, { range: [low, high], ups: [down, top], at }) {
  const all = [];
  for (const each of [1 / 2, 1, 2]) for (let up = down; up <= top; up++) { const now = bpm * each * 2 ** ((up - tuning) / 12); if (now >= low && now <= high) all.push({ bpm: Math.round(100 * now) / 100, each, up, off: Math.abs(up - (at ?? 0)) + (each === 1 ? 0 : 0.4) }); }
  return all.sort((a, b) => a.off - b.off);
}
/** And where none is near enough, one in the middle of it: her pitch goes half of the way, and her time is stretched. */
function between({ bpm }, { range: [low, high] }) {
  const middle = Math.sqrt(low * high), each = 2 ** Math.round(Math.log2(middle / bpm)), now = Math.min(high, Math.max(low, bpm * each)), semis = 12 * Math.log2(now / (bpm * each));
  return [{ bpm: Math.round(100 * now) / 100, each, up: Math.round(semis / 2), off: 0 }];
}

// ---- What he says ----

const SAYS = {
  open: ["this is how i found it", "nothing has been touched yet", "first listen, lights off", "somebody left this on my desk", "play it once as it is"],
  join: ["one of us starts to nod", "i put a hand on it", "the floor comes in, quietly", "she does not know yet", "testing what it can carry"],
  alone: ["just her. do not breathe", "listen to what she says", "everybody out but her", "the whole of it, for once"],
  rise: ["it is coming", "hold the rail", "that word again. and again", "closer", "someone is turning it up"],
  hole: ["now be quiet", "wait for it", "one word", "nobody move", "and"],
  blow: ["there", "this is what it was for", "all of it, at once", "told you", "the roof has been informed"],
  press: ["he goes where she goes", "she says it, he hits it", "the same words, another street", "nobody wrote this down", "she breathes, he talks", "it gets closer to her", "further on. she has more to say"],
  cut: ["i kept the last word", "scissors", "say that again", "she stutters now. my fault", "the end of the line, eight times"],
  calm: ["back where it was quiet", "the same room, later", "sit down for a minute", "what is left when they go", "her side of it"],
  turn: ["the other part, from next door", "she has a second verse", "i had not listened to this bit", "same song, other window"],
  last: ["once more, and then i give it back", "last time. properly", "everybody who came", "you know this one now"],
  end: ["i put it back where it was", "that is all i did to it", "yours again", "the door, softly"],
};
const TITLES = ["found on a desk", "her, rearranged", "not my song", "borrowed until monday", "the same words", "somebody else's rain", "do not tell her", "one more room", "what she said", "left running", "second hand", "return to sender", "the long way home", "she was here first"];

// ---- How it goes ----

/** Ways through a song: scenes of fours of bars, for whoever lives in it counts them. `[what, place, bars, more]`. */
const WAYS = {
  door: [["open", "start", 4], ["join", "start", 4], ["lift", "hook"], ["blow", "hook", 4], ["calm", "quiet", 8], ["join", "verse", 4], ["lift", "verse"], ["blow", "verse", 3], ["alone", "aloud", 8], ["lift", "hook"], ["last", "hook", 5], ["end", "end", 4]],
  cold: [["blow", "hook", 3], ["calm", "quiet", 8], ["join", "verse", 8], ["lift", "other"], ["blow", "other", 4], ["alone", "aloud", 4], ["lift", "hook"], ["last", "hook", 5], ["end", "end", 4]],
  hers: [["alone", "aloud", 8], ["join", "verse", 8], ["lift", "verse"], ["blow", "verse", 4], ["calm", "quiet", 4], ["lift", "hook"], ["blow", "hook", 4], ["calm", "start", 4], ["join", "other", 4], ["lift", "hook"], ["last", "hook", 4], ["end", "quiet", 4]],
  waves: [["open", "quiet", 4], ["lift", "hook"], ["blow", "hook", 2], ["join", "verse", 8], ["lift", "verse"], ["blow", "verse", 3], ["calm", "quiet", 4], ["lift", "other"], ["blow", "other", 2], ["alone", "aloud", 8], ["lift", "hook"], ["last", "hook", 4], ["end", "end", 4]],
};
const SECONDS = [105, 195];

/** The steps of a bass in a key, none under 41 Hz: as it is written. */
function floor(tonic, mode) {
  const scale = SCALES[mode], under = (d) => 24 + tonic + scale[mod(d - 1, 7)] + 12 * Math.floor((d - 1) / 7);
  let low = 1; while (under(low - 1) >= LOWEST) low--; while (under(low) < LOWEST) low++;
  const by = mod(-low, 7);
  return `const deep = d => ${by ? `(d + ${by})` : "d"} % 7${low ? ` ${low < 0 ? "-" : "+"} ${Math.abs(low)}` : ""}`;
}

/** A row that is too long, broken where its chain has a joint: before the last `.` that still fits. */
function folded(row) {
  if (row.length <= WIDE) return row;
  let deep = 0, at = -1, quote = false;
  for (let i = 0; i < row.length; i++) { const c = row[i]; if (c === "\"") quote = !quote; if (quote) continue; if ("([{".includes(c)) deep++; else if (")]}".includes(c)) deep--; else if (c === "." && !deep && row[i - 1] === ")" && i <= WIDE) at = i; }
  const pad = `${/^ */.exec(row)[0]}${/^\s*\./.test(row) ? "" : "  "}`;
  return at > 0 ? `${row.slice(0, at)}\n${folded(pad + row.slice(at))}` : row;
}

/** A remix: `{ title, commits, about }`. `heard` is what `listened` gives and `who` what a program is told of her, `seed` 1, 2, 3 …: another each. */
export function planned(genre, { heard, who }, seed = 1) {
  const own = `${heard.bars}/${heard.bpm.toFixed(1)}/${heard.places.hook.bar}/${heard.key.tonic}/${genre.kind}`, rand = random(`${own}/${seed}`), nth = Math.max(0, Math.round(seed) - 1), turn = (list, what) => random(`${own}/${what}`).shuffle(list)[nth % list.length];
  const all = tempi(heard, genre), fit = (all.length ? all : between(heard, genre)), near = fit.filter((x) => x.off <= fit[0].off + 2), { bpm, each, up } = near[nth % near.length];
  const sings = heard.somebody > 0.35, key = `${TONICS[mod(heard.key.tonic + up, 12)]} ${heard.key.mode}`, title = turn(TITLES, "title"), cards = genre.deal(rand, { turn, sings });
  const about = { bpm, each, up, sings, key, deep: floor(mod(heard.key.tonic + up, 12), heard.key.mode), turn };
  // (So long that one hears it out: a slow one has fewer fours.)
  const way = turn(Object.keys(WAYS), "way"), scenes = WAYS[way].map((x) => [...x]), four = (16 * 60) / bpm, fours = () => scenes.reduce((n, [what, , x = 4]) => n + (what === "lift" ? 1 : what === "blow" || what === "last" ? x : x / 4), 0);
  while (fours() * four > SECONDS[1] && scenes.some(([w, , x]) => w === "blow" && x > 2)) scenes.filter(([w, , x]) => w === "blow" && x > 2)[0][2]--;
  while (fours() * four < SECONDS[0]) scenes.filter(([w]) => w === "blow" || w === "last").sort((a, b) => a[2] - b[2])[0][2]++;

  // ---- The texts ----
  const unsaid = new Map(), says = (what) => { if (!unsaid.get(what)?.length) unsaid.set(what, rand.shuffle([...SAYS[what]])); return unsaid.get(what).pop(); };
  const commits = [], gone = {}, hall = `const hall = room({ seconds: ${genre.room ?? rand.pick("1.8", "2.4", "3")}, dark: 0.5 })\nconst delay = echo({ beats: ${rand.pick("3/4", "1/2", "3/2")}, again: ${rand.pick("0.3", "0.4")} })`;
  const say = (what, bars, heat, blocks, { drop = false, anew = false, hush = 0 } = {}) => {
    const text = [`// ${title}\nconst bpm = ${bpm}\nconst key = "${key}"\nconst heat = ${heat}\n${hall}`, ...blocks.filter(Boolean), hush ? `hush(${hush})` : ""].filter(Boolean).reduce((a, b) => `${a}${/^const (way|her|bed|all|last)\b/.test(b) ? "\n" : "\n\n"}${b}`).split("\n").map(folded).join("\n");
    commits.push({ bars, why: says(what), text, drop, anew });
  };
  /** The place she is at, in fours of our bars: each time it is gone to she goes on. */
  const on = (place, bars = 4, from = null) => { const long = Math.max(4, Math.floor(8 * each)), at = from ?? (gone[place] ?? 0) % long; gone[place] = at + 4; return `const part = song.${place}(${at}, ${bars})`; };
  const lead = sings ? "voice" : "groove", her = (more = "", play = "part") => `const her = song.${lead}.play(${play})${more}`, bed = (more = "") => (sings ? `const bed = song.bed.play(part)${more}` : "");
  const way_ = "const way = song.way(part)", CUT = "const cut = (at, times = 4) => slice(at, { times })";
  /** She is cut: in the last bar of four, at the word that is strongest there. */
  const cuts = (place, kind) => {
    const at = gone[place] - 4, last = `const last = song.${place}(${at + 3}, 1)\nconst word = last + (song.words(last)[0] ?? 0)`;
    const end = { eight: "[cut(word, 2), cut(word, 2),\n   cut(word), cut(word, 8)]", back: "slice(word, { back: true, long: 2 }),\n  [word, cut(word, 3)]", climb: "slice(word, { times: 8, climb: 12, long: 4 })", thrice: "[word, word, cut(word, 3), cut(word, 3)]", brake: "brake(part + 28, 4)" }[kind];
    return [`${last}\n${CUT}`, `const her = song.${lead}.play(\n  slice(part, { long: 28 }),\n  ${end})`];
  };
  /** Who says the first bar of a place by himself: she, or, where she is silent in it, all but the drums. */
  const begins = (place) => { const from = 4 * (who.places[place] - 1), to = from + 4 / each; return who.heard.voice.reduce((n, [a, b]) => n + Math.max(0, Math.min(to, a + b) - Math.max(from, a)), 0) * each > 0.75 ? lead : "groove"; };
  const kinds = rand.shuffle(["eight", "back", "climb", "thrice", "brake"]), lifts = rand.shuffle(["words", "zoom", "reel", "drum"]);
  let blows = 0, cut = 0, lifted = 0;
  const soft = (place, heat, more, extra = []) => [on(place), way_, her(more.her), sings && bed(more.bed), ...extra];
  for (const [what, place, many = 4] of scenes) {
    if (what === "open") say("open", many, 0.45, [on(place, many), `const all = song.all.play(part)\n  .filter(t => 0.45 + t / 2)`], { anew: true });
    else if (what === "calm") for (let k = 0; k < many / 4; k++) say("calm", 4, 0.42, [...(k && genre.soft ? soft(place, 0.42, { her: "", bed: ".level(-7)" }, genre.soft({ k }, cards, about)) : [on(place), "const all = song.all.play(part).level(-3.5)"])], { anew: !k });
    else if (what === "alone") for (let k = 0; k < many / 4; k++) say("alone", 4, 0.45, [on(place), way_, her("\n  .echo(-12).room(-9)"), sings && k > 0 ? bed(".level(-12).filter(0.5)") : ""], { anew: !k });
    else if (what === "join") for (let k = 0; k < many / 4; k++) say("join", 4, 0.55 + 0.05 * k, soft(place, 0.55, { her: "", bed: ".level(-5)" }, genre.join?.({ k }, cards, about) ?? []), { anew: !k });
    else if (what === "end") say("end", many, 0.42, [on(place, many), "const all = song.all.play(part)\n  .filter(t => 1 - 0.6 * t)"], { anew: true });
    else if (what === "lift") {
      const how = lifts[lifted++ % lifts.length], one = begins(place), first = `const part = song.${place}(0, 1)\nconst word = part + (song.words(part)[0] ?? 0)`;
      if (how === "words") say("rise", 2, 0.5, [`${first}\n${CUT}`, `const her = song.${one}.play(\n  [word, null, word, null, word, null, word, null],\n  [word, word, word, word,\n   cut(word, 2), cut(word, 2), cut(word), cut(word)])`, genre.rise?.(cards) ?? ""], { anew: true });
      else if (how === "zoom") say("rise", 2, 0.5, [first, `const zoom = [4, 4, 2, 2, 1, 1, 1/2, 1/2, 1/4, 1/4,\n  1/4, 1/4]\nconst her = song.${one}.play(\n  zoom.map(long => slice(word, { long })))\n  .filter(t => 0.4 + t / 2)`, genre.rise?.(cards) ?? ""], { anew: true });
      else if (how === "reel") say("rise", 2, 0.5, [`const part = song.${place}(0, 2)`, "const all = song.all.play(\n  slice(part, { back: true, long: 16 }))\n  .filter(t => 0.25 + 0.7 * t * t)"], { anew: true });
      else say("rise", 2, 0.5, [first, `const her = song.${one}.play(\n  [word, ...Array(7).fill(null)])\n  .echo(-6).room(-6)`, genre.rise?.(cards) ?? ""], { anew: true });
      say("hole", 2, 0.42, [first, `const her = song.${one}.play(\n  slice(part, { long: 8 }), Array(8).fill(null))\n  .echo(-9)`], { hush: rand.pick(3, 4, 5) });
    } else {
      // (The hook begins where it begins, whenever it falls.)
      gone[place] = 0;
      for (let k = 0; k < many; k++) {
        const where = on(place), scissors = k > 0 && (k + blows) % 2 === 1, scene = { k, n: blows, thin: k > 1 && k === many - 2, last: what === "last" }, own = scissors ? cuts(place, kinds[cut++ % kinds.length]) : [her()];
        say(what === "last" && !k ? "last" : !k ? (place === "hook" ? "blow" : "turn") : scissors ? "cut" : "press", 4, scene.thin ? 0.8 : k ? 1 : 0.98, [where, way_, ...own, sings && bed(genre.bed ?? ".level(-3)"), scene.last && k ? `// and she once more, over herself\nconst above = song.tape("${lead}", { up: 12 })\n  .play(part).level(-12)` : "", ...genre.blow(scene, cards, about)], { drop: !k });
      }
      blows++;
    }
  }
  return { title, code: commits[0].text, commits, about: { ...about, way, cards } };
}
