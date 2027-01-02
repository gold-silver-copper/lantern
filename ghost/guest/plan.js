// Who writes a remix: he knows of a song what is in numbers (ear/), and writes a program with her in the middle of it. What a genre does with her stands in a file of its own; here is how a song goes, how fast and how high it is, and what he says.
//
// A genre is `{ kind, range, ups, bed, behind?, deal(rand, about), blow(scene, cards, about), soft?(scene, cards, about) }`. `blow` gives the blocks of a text that stand under her.

import { SCALES } from "../../ear/listen.js";
import { random } from "../../music/random.js";
import { WIDE } from "../commits.js";
import { EACH } from "../kit.js";

const TONICS = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"], mod = (x, n) => ((x % n) + n) % n;
/** Lower than that no bass goes (midi). */
const LOWEST = 28;

/**
 * All tempi of a genre at which the song is as it was sung, only faster or slower, the nearest first: `{ bpm, each, up, off }`, `off` how far that is from what the genre likes. Where neither her own pace nor twice or half of it will do without moving her far, the band goes across her: three beats
 * against two of hers, or four against three. So there is one for every song, and she is never stretched. `across` is by how many semitones a genre would rather move her than do that: few where the break runs on by itself, many where one nods with her.
 * She is moved by `NEAR` semitones at most wherever there is a tempo for that, straight or across; by `FAR` where there is none. `wild` are those that go further, for who wants one of them now and then.
 */
const NEAR = 2, FAR = 3;
export function tempi({ bpm, tuning }, { range: [low, high], ups: [down, top], at = 0, across: dear = 5 }, wild = false) {
  const all = [];
  for (const each of EACH) for (let up = down; up <= top; up++) { const now = bpm * each * 2 ** ((up - tuning) / 12), across = !Number.isInteger(Math.log2(each)); if (now >= low && now <= high && Math.abs(up) > FAR === wild) all.push({ bpm: Math.round(100 * now) / 100, each, up, off: Math.abs(up - at) + (across ? dear : each === 1 ? 0 : 0.4) }); }
  const near = all.filter((x) => Math.abs(x.up) <= NEAR);
  return (near.length ? near : all).sort((a, b) => a.off - b.off);
}

// ---- What he says ----

const SAYS = {
  open: ["this is how i found it", "nothing has been touched yet", "first listen, lights off", "somebody left this on my desk", "play it once as it is"],
  join: ["one of us starts to nod", "i put a hand on it", "the floor comes in, quietly", "it does not know yet", "testing what it can carry"],
  alone: ["just this. do not breathe", "listen to what it says", "everybody out but one", "the whole of it, for once"],
  rise: ["it is coming", "hold the rail", "that bit again. and again", "closer", "someone is turning it up"],
  hole: ["now be quiet", "wait for it", "one word", "nobody move", "and"],
  blow: ["there", "this is what it was for", "all of it, at once", "told you", "the roof has been informed"],
  press: ["where it goes they go", "one says it, one hits it", "the same, another street", "nobody wrote this down", "one breathes, one talks", "they get closer", "further on. there is more to say"],
  cut: ["i kept the last word", "scissors", "say that again", "it stutters now. my fault", "the end of the line, eight times"],
  sort: ["the same words, out of order", "two of them change places", "nearly. one more", "put back, piece by piece", "and now it says it again"],
  calm: ["back where it was quiet", "the same room, later", "sit down for a minute", "what is left when they go", "the other side of it"],
  turn: ["the other part, from next door", "there is a second verse", "i had not listened to this bit", "same song, other window"],
  last: ["once more, and then i give it back", "last time. properly", "everybody who came", "you know this one now"],
  end: ["i put it back where it was", "that is all i did to it", "yours again", "the door, softly"],
};
const TITLES = ["found on a desk", "rearranged", "not my song", "borrowed until monday", "the same words", "somebody else's rain", "do not tell them", "one more room", "what it said", "left running", "second hand", "return to sender", "the long way home", "it was here first"];

// ---- How it goes ----

/** Ways through a song (the last blow has the height of it, all others what comes again): scenes of fours of bars, for whoever lives in it counts them. `[what, place, bars, more]`. */
const WAYS = {
  door: [["open", "start", 4], ["join", "start", 4], ["lift", "hook"], ["blow", "hook", 4], ["calm", "quiet", 8], ["join", "verse", 4], ["lift", "verse"], ["blow", "verse", 3], ["alone", "aloud", 8], ["lift", "height"], ["last", "height", 5], ["end", "end", 4]],
  cold: [["blow", "hook", 3], ["calm", "quiet", 8], ["join", "verse", 8], ["lift", "height"], ["blow", "height", 4], ["alone", "aloud", 4], ["lift", "height"], ["last", "height", 5], ["end", "end", 4]],
  hers: [["alone", "aloud", 8], ["join", "verse", 8], ["lift", "verse"], ["blow", "verse", 4], ["calm", "quiet", 4], ["lift", "hook"], ["blow", "hook", 4], ["calm", "start", 4], ["join", "other", 4], ["lift", "height"], ["last", "height", 4], ["end", "quiet", 4]],
  waves: [["open", "quiet", 4], ["lift", "hook"], ["blow", "hook", 2], ["join", "verse", 8], ["lift", "verse"], ["blow", "verse", 3], ["calm", "quiet", 4], ["lift", "height"], ["blow", "height", 2], ["alone", "aloud", 8], ["lift", "height"], ["last", "height", 4], ["end", "end", 4]],
  stairs: [["calm", "quiet", 4], ["join", "start", 4], ["lift", "verse"], ["blow", "verse", 2], ["lift", "other"], ["blow", "other", 2], ["lift", "hook"], ["blow", "hook", 4], ["alone", "aloud", 8], ["join", "verse", 4], ["lift", "height"], ["last", "height", 4], ["end", "end", 4]],
  late: [["open", "start", 8], ["join", "verse", 8], ["lift", "hook"], ["blow", "hook", 4], ["alone", "aloud", 4], ["lift", "verse"], ["blow", "verse", 3], ["calm", "quiet", 4], ["lift", "height"], ["last", "height", 5], ["end", "quiet", 4]],
  twice: [["lift", "hook"], ["blow", "hook", 2], ["blow", "other", 2], ["alone", "aloud", 8], ["lift", "verse"], ["blow", "verse", 3], ["calm", "quiet", 4], ["lift", "height"], ["last", "height", 4], ["end", "end", 4]],
  letter: [["alone", "aloud", 4], ["lift", "hook"], ["blow", "hook", 2], ["alone", "verse", 4], ["lift", "verse"], ["blow", "verse", 3], ["calm", "quiet", 8], ["join", "other", 4], ["lift", "height"], ["last", "height", 5], ["alone", "aloud", 4]],
};
/** How many dB under the last blow the first one comes out, and every other: in the first there are few, and all of them only in the last. */
export const GAINS = [-2, -1];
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

/** A remix: `{ title, commits, about }`. `heard` is what `listened` gives and `who` what a program is told of her; `how` is "net" once her voice is known, and anything else while it is guessed at; `seed` 1, 2, 3 …: another each. */
export function planned(genre, { heard, who, how = "net" }, seed = 1) {
  const own = `${heard.bars}/${heard.bpm.toFixed(1)}/${heard.places.hook.bar}/${heard.key.tonic}/${genre.kind}`, rand = random(`${own}/${seed}`), nth = Math.max(0, Math.round(seed) - 1), turn = (list, what) => random(`${own}/${what}`).shuffle(list)[nth % list.length];
  const fit = tempi(heard, genre), near = fit.filter((x) => x.off <= fit[0].off + 2), wild = nth % 4 === 3 ? tempi(heard, genre, true) : [], { bpm, each, up } = wild.length ? wild[(nth >> 2) % wild.length] : near[nth % near.length];
  const sings = heard.somebody > 0.35, key = `${TONICS[mod(heard.key.tonic + up, 12)]} ${heard.key.mode}`, title = turn(TITLES, "title"), cards = genre.deal(rand, { turn, sings });
  const about = { bpm, each, up, speed: 2 ** ((up - heard.tuning) / 12), sings, tuned: who.tuned !== false, key, deep: floor(mod(heard.key.tonic + up, 12), heard.key.mode), turn };
  // (So long that one hears it out: a slow one has fewer fours.)
  const way = turn(Object.keys(WAYS), "way"), scenes = WAYS[way].map((x) => [...x]), four = (16 * 60) / bpm, fours = () => scenes.reduce((n, [what, , x = 4]) => n + (what === "lift" ? 1 : what === "blow" || what === "last" ? x : x / 4), 0);
  while (fours() * four > SECONDS[1] && scenes.some(([w, , x]) => w === "blow" && x > 2)) scenes.filter(([w, , x]) => w === "blow" && x > 2)[0][2]--;
  while (fours() * four < SECONDS[0]) scenes.filter(([w]) => w === "blow" || w === "last").sort((a, b) => a[2] - b[2])[0][2]++;

  // ---- The texts ----
  let sorted = 0;
  const unsaid = new Map(), says = (what) => { if (what === "sort") return SAYS.sort[Math.min(sorted++, SAYS.sort.length - 1)]; if (!unsaid.get(what)?.length) unsaid.set(what, rand.shuffle([...SAYS[what]])); return unsaid.get(what).pop(); };
  const commits = [], gone = {}, hall = `const hall = room({ seconds: ${genre.room ?? rand.pick("1.8", "2.4", "3")}, dark: 0.5 })\nconst delay = echo({ beats: ${rand.pick("3/4", "1/2", "3/2")}, again: ${rand.pick("0.3", "0.4")} })`;
  const say = (what, bars, heat, blocks, { drop = false, anew = false, hush = 0, gain = 0 } = {}) => {
    const text = [`// ${title}\nconst bpm = ${bpm}\nconst key = "${key}"\nconst heat = ${heat}\n${hall}`, ...blocks.filter(Boolean), hush ? `hush(${hush})` : ""].filter(Boolean).reduce((a, b) => `${a}${/^const (way|her|bed|all|last)\b/.test(b) ? "\n" : "\n\n"}${b}`).split("\n").map(folded).join("\n");
    commits.push({ bars, why: says(what), text, drop, anew, ...(gain && { gain }) });
  };
  /** The place she is at, in fours of our bars: each time it is gone to she goes on. */
  const on = (place, bars = 4, from = null) => { const long = 4 * Math.max(1, Math.floor(2 * each)), at = from ?? (gone[place] ?? 0) % long; gone[place] = at + 4; return `const part = song.${place}(${at}, ${bars})`; };
  const lead = sings ? "voice" : "groove", her = (more = "", play = "part") => `const lead = song.${lead}.play(${play})${more}`, bed = (more = "") => (sings ? `const bed = song.bed.play(part)${more}` : "");
  const way_ = "const way = song.way(part)", CUT = "const cut = (at, times = 4) => slice(at, { times })";
  /** She is cut, in the last bar of four: most of it at the word that is strongest there, some of it all over. Each is `[how many eighths of her stay whole, what comes then, what it needs]`. */
  const ENDS = {
    eight: [28, "[cut(word, 2), cut(word, 2),\n   cut(word), cut(word, 8)]", 1], thrice: [28, "[word, word, cut(word, 3), cut(word, 3)]", 1], back: [28, "slice(word, { back: true, long: 2 }),\n  [word, cut(word, 3)]", 1],
    climb: [28, "slice(word, { times: 8, climb: 12, long: 4 })"], brake: [28, "brake(part + 28, 4)"], mirror: [24, "slice(last, { long: 4 }),\n  slice(last, { long: 4, back: true })"],
    stairs: [26, "[1, 2, 3].map(n => slice(word, {\n    times: 2 * n, climb: 4 * n, long: 2 }))"], thumb: [24, "slice(last, { long: 4 }), brake(last + 4, 2),\n  spin(last + 4, 2)"],
    threes: [24, "[0, 1, 2, 3, 4].map(i =>\n    slice(last + i, { long: 3/2 })),\n  slice(word, { times: 2, long: 1/2 })"], deal: [24, "[0, 5, 2, 7, 1, 6, 4, 3].map(i => last + i)"],
    zoom: [24, "[2, 2, 1, 1, 1/2, 1/2, 1/2, 1/4, 1/4]\n    .map(long => slice(word, { long }))"], sprint: [24, "[0, 4, 2, 6].map((i, k) => slice(last + i, {\n    times: 2 + 2 * k, up: 12, long: 2, loud: 0.7 }))"],
  };
  const cuts = (place, kind) => {
    const [long, end, small] = ENDS[kind];
    return [`const last = song.${place}(${gone[place] - 1}, 1)\nconst word = last + (song.words(last)[0] ?? 0)${small ? `\n${CUT}` : ""}`, `const lead = song.${lead}.play(\n  slice(part, { long: ${long} }),\n  ${end})`];
  };
  /** Her second and her fourth bar are in pieces that lie wrong; each time two of them change places, and when all is right it stays so. */
  const SORTS = `function* tidies(row = [${rand.pick("3, 1, 2, 0", "2, 3, 0, 1", "3, 2, 0, 1")}]) {\n  for (;;) for (const bar of [0, 16]) {\n    yield slice(part + bar, { long: 8 })\n    for (const i of row)\n      yield slice(part + bar + 8 + 2*i, { long: 2 })\n    const i = row.findIndex((x, i) => x > row[i + 1])\n    if (i >= 0) row.splice(i, 2, row[i+1], row[i])\n  }\n}\nconst lead = song.${lead}.play(tidies())`;
  /** The longest silence of who leads in so many bars of ours from a place on, in beats of ours: for who stands alone must be heard. */
  const silence = (place, from, bars) => {
    // (Who is only guessed at is never left alone: what was taken for the voice and is none is in the band when the true one comes, and both together are the song in any case.)
    if (how !== "net") return Infinity;
    const whole = 4 * who.bars * each, a = ((4 * (who.places[place] - 1) * each + 4 * from) % whole + whole) % whole, z = a + 4 * bars;
    let at = a, most = 0;
    for (const again of [0, whole]) for (const [b, d] of who.heard.voice) { const x = b * each + again, y = x + d * each; if (y <= a || x >= z) continue; most = Math.max(most, x - at); at = Math.max(at, y); }
    return Math.max(most, z - at);
  };
  /** For how much of so many bars of ours from a place on who leads is heard, 0 to 1. */
  const heardFor = (place, bars, after = 0) => { const from = 4 * (who.places[place] - 1) + (4 * after) / each, to = from + (4 * bars) / each, whole = 4 * who.bars; let n = 0; for (const again of [0, whole]) for (const [b, d] of who.heard.voice) n += Math.max(0, Math.min(to, b + d + again) - Math.max(from, b + again)); return n / (to - from); };
  /** Where in a place a blow of so many bars begins, in bars of ours: where the song goes by slowly under us who leads may come in long after its first bar. Whole bars of the song and of ours, and the first of them if it does not matter. */
  const enters = (place, bars) => { if (!sings) return 0; let best = 0, top = heardFor(place, bars); for (let own = 1; own < 8; own++) { const from = own * each; if (from % 1 || from > 24) continue; const x = heardFor(place, bars, from) - 0.12 - 0.02 * own - (own % 2 ? 0.05 : 0); if (x > top) { top = x; best = from; } } return best; };
  /** Who says the first bar of a place by himself: who leads, or, where he is silent in it or stops before it is over, all but the drums. */
  const begins = (place) => (silence(place, 0, 1) < 2.5 && silence(place, 1, 1 / 4) < 0.75 ? lead : "groove");
  const kinds = rand.shuffle(Object.keys(ENDS)), lifts = rand.shuffle(["words", "zoom", "reel", "drum", "steps", "door", "falls"]), holes = rand.shuffle(["word", "brake", "none", "back"]), sorts = rand.chance(0.55);
  let blows = 0, cut = 0, lifted = 0;
  const soft = (place, heat, more, extra = []) => [on(place), way_, her(more.her), sings && bed(more.bed), ...extra];
  for (const [what, place, many = 4] of scenes) {
    if (what === "open") say("open", many, 0.45, [on(place, many), `const all = song.all.play(part)\n  .filter(t => 0.45 + t / 2)`], { anew: true });
    else if (what === "calm") for (let k = 0; k < many / 4; k++) say("calm", 4, 0.42, [...(k && genre.soft ? soft(place, 0.42, { her: "", bed: ".level(-7)" }, genre.soft({ k }, cards, about)) : [on(place), "const all = song.all.play(part).level(-3.5)"])], { anew: !k });
    else if (what === "alone") for (let k = 0; k < many / 4; k++) { const where = on(place); say("alone", 4, 0.45, [where, way_, her("\n  .echo(-12).room(-9)"), sings && silence(place, gone[place] - 4, 4) > 3.5 ? bed(".level(-5)") : sings && k > 0 ? bed(".level(-12).filter(0.5)") : ""], { anew: !k }); }
    else if (what === "join") for (let k = 0; k < many / 4; k++) say("join", 4, 0.55 + 0.05 * k, soft(place, 0.55, { her: "", bed: ".level(-5)" }, genre.join?.({ k }, cards, about) ?? []), { anew: !k });
    else if (what === "end") say("end", many, 0.42, [on(place, many), "const all = song.all.play(part)\n  .filter(t => 1 - 0.6 * t)"], { anew: true });
    else if (what === "lift") {
      const how = lifts[lifted % lifts.length], hole = holes[lifted++ % holes.length], one = begins(place), first = `const part = song.${place}(0, 1)\nconst word = part + (song.words(part)[0] ?? 0)`, rise = genre.rise?.(cards) ?? "", hers = (play, more = "") => `const lead = song.${one}.play(${play})${more}`;
      const all = {
        words: [`${first}\n${CUT}`, hers("\n  [word, null, word, null, word, null, word, null],\n  [word, word, word, word,\n   cut(word, 2), cut(word, 2), cut(word), cut(word)]"), rise],
        zoom: [first, `const zoom = [4, 4, 2, 2, 1, 1, 1/2, 1/2, 1/4, 1/4,\n  1/4, 1/4]\n${hers("\n  zoom.map(long => slice(word, { long }))", "\n  .filter(t => 0.4 + t / 2)")}`, rise],
        reel: [`const part = song.${place}(0, 2)`, "const all = song.all.play(\n  slice(part, { back: true, long: 16 }))\n  .filter(t => 0.25 + 0.7 * t * t)"],
        drum: [first, hers("\n  [word, ...Array(7).fill(null)]", "\n  .echo(-6).room(-6)"), rise],
        steps: [first, hers("\n  [0, 2, 4, 5, 7, 9, 11, 12].map(up =>\n    slice(word, { up, long: 2 }))"), rise],
        door: [`const part = song.${place}(0, 2)`, "const all = song.all.play(part)\n  .filter(t => 0.75 - 0.5 * t)", rise],
        falls: [first, hers("\n  [0, -2, -5, -12].map(up =>\n    slice(word, { up, times: 2, long: 4 }))", "\n  .echo(-9)"), rise],
      }[how];
      say("rise", 2, 0.5, all, { anew: true });
      // (Before a blow it is not always still: now a hand lies on the reel, now it goes straight in.)
      if (hole === "word") say("hole", 2, 0.42, [first, hers("\n  slice(part, { long: 10 }), Array(6).fill(null)", "\n  .echo(-9)")], { hush: rand.pick(2, 3) });
      else if (hole === "brake") say("hole", 2, 0.5, [`const part = song.${place}(0, 2)`, "const all = song.all.play(\n  slice(part, { long: 8 }), brake(part + 8, 8))"], { hush: 1 });
      else if (hole === "back") say("hole", 2, 0.45, [first, hers("\n  slice(part, { long: 8 }),\n  slice(part, { long: 8, back: true })", "\n  .filter(t => 1 - 0.5 * t)")], { hush: 2 });
      else say("rise", 2, 0.6, [`${first}\n${CUT}`, hers("\n  [word, word, word, word, word, word, word, word],\n  [2, 2, 3, 3, 4, 4, 6, 8].map(n => cut(word, n))"), rise], { hush: 1 / 2 });
    } else {
      // (The hook begins where it begins, whenever it falls.)
      gone[place] = enters(place, 4 * many);
      const start = gone[place];
      for (let k = 0; k < many; k++) {
        const tidy = sorts && what === "last" && k > 0, where = on(place, 4, tidy ? start : null), scissors = !tidy && k > 0 && (k + blows) % 2 === 1, scene = { k, n: blows, thin: k > 1 && k === many - 2, last: what === "last", stage: what === "last" ? 2 : blows || k > 2 ? 1 : 0 }, own = tidy ? [SORTS] : scissors ? cuts(place, kinds[cut++ % kinds.length]) : [her()];
        say(tidy ? "sort" : what === "last" && !k ? "last" : !k ? (place === "hook" ? "blow" : "turn") : scissors ? "cut" : "press", 4, scene.thin ? 0.8 : k ? 1 : 0.98, [where, way_, ...own, sings && (scene.stage || !genre.bare || how !== "net" || heardFor(place, 4 * many) < 0.5) && (genre.behind ? `const bed = song.tape("bed", { cut: ${genre.behind} })\n  .play(part)${scene.stage ? genre.bed : genre.shade}` : bed(genre.bed ?? ".level(-3)")), scene.last && k && !tidy ? `// and the same once more, an octave over it\nconst above = song.tape("${lead}", { up: 12 })\n  .play(part).level(-12)` : "", ...genre.blow(scene, cards, about)], { drop: !k, gain: scene.last ? 0 : GAINS[Math.min(blows, 1)] });
      }
      blows++;
    }
  }
  return { title, code: commits[0].text, commits, about: { ...about, way, cards } };
}
