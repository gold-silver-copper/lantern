// Who makes the remix. A song given to nine people comes back as nine songs: each has beats he likes, kits he owns, a pace, a hand
// for the knife, and an order he puts things in. The first take is made by somebody who does a little of all; every one after it is
// made by another, and nobody has a second turn before all have had one.
//
// `beats` and `kits` are what his breaks are made of (breaks.js), `treats` what his tapes went through, `near` what stands before them;
// `moods` how a drop of his may go (turns.js); `wild` how much more than others he cuts; `pace` what he would like best, `pitch` how many
// semitones he puts a song up, and `firm` how little he lets himself be talked out of that pace (the less, the firmer); `shapes` how he orders a song; `strong` and `soft` what he makes of its loud parts and its quiet ones (write.js).

export const MAKERS = {
  everybody: { called: "A bit of everything", beats: ["funk", "funk", "roller", "twostep", "shuffle", "gallop", "train"], kits: ["break", "studio", "room", "wood", "steel", "tight-heavy", "cellar", "metal", "dub"], treats: ["plain", "plain", "worn", "wet"],
    near: ["press", "tight", "tight-heavy"], moods: ["full", "rolling", "stomps", "machine", "torn", "blasts"], wild: 0, pace: 178, pitch: 0, strong: ["knife", "other", "cut", "other"], soft: ["trap", "witch", "verse", "cut"], shapes: ["straight"], firm: 55 },
  // Two hands, two feet and an 808. The song goes by over it nearly as it was.
  jungle: { called: "Jungle", beats: ["roller", "funk", "shuffle", "twostep", "roller", "train"], kits: ["break", "studio", "wood", "room", "dusty", "dub"], treats: ["plain", "worn", "wet", "dark"],
    near: ["tight", "room"], moods: ["rolling", "full", "machine"], wild: -0.2, pace: 168, pitch: 0, strong: ["other", "cut", "other", "trap"], soft: ["verse", "trap", "verse", "witch"], shapes: ["straight", "early", "returns"], firm: 30 },
  // One foot, and it does not stop.
  speed: { called: "Speedcore", beats: ["stepper", "blast", "gallop", "stepper", "blast"], kits: ["gabber", "metal", "blast", "press", "steel"], treats: ["plain", "torn", "thin"],
    near: ["gabber", "press"], moods: ["stomps", "blasts", "torn"], wild: 0, pace: 206, pitch: 1, strong: ["other", "knife", "other", "cut"], soft: ["verse", "cut", "verse", "knife"], shapes: ["flash", "early", "twice"], firm: 16 },
  // There is no beat of it he has not had under the knife.
  butcher: { called: "Cut to pieces", beats: ["broken", "funk", "footwork", "broken", "threes", "shuffle"], kits: ["tight", "break", "press", "studio", "steel", "machine"], treats: ["plain", "thin", "torn"],
    near: ["press", "tight"], moods: ["torn", "full", "blasts", "stomps"], wild: 0.32, pace: 184, pitch: 0, strong: ["knife", "cut", "knife", "other"], soft: ["knife", "cut", "witch", "knife"], shapes: ["flash", "broken", "early"], firm: 45 },
  // Nobody has touched a drum here: it is all circuits.
  robot: { called: "Drum machines", beats: ["footwork", "twostep", "tresillo", "stepper", "footwork", "threes"], kits: ["machine", "tight", "wide", "dusty", "gabber"], treats: ["plain", "thin", "worn", "torn"],
    near: ["tight", "wide", "machine"], moods: ["machine", "stomps", "rolling", "torn"], wild: 0.05, pace: 172, pitch: 0, strong: ["other", "cut", "trap", "knife"], soft: ["trap", "trap", "verse", "cut"], shapes: ["early", "twice", "slowly"], firm: 35 },
  // Iron, a cellar, and a song a tone lower than it was.
  rust: { called: "Rust", beats: ["halfstep", "broken", "gallop", "tribal", "funk"], kits: ["steel", "cellar", "heavy", "press", "blast"], treats: ["torn", "dark", "torn", "wet"],
    near: ["steel", "tight-heavy"], moods: ["torn", "stomps", "full", "blasts"], wild: 0.1, pace: 166, pitch: -2, strong: ["knife", "other", "other", "cut"], soft: ["witch", "cut", "witch", "verse"], shapes: ["slowly", "broken", "twice"], firm: 26 },
  // Everything a little too high, too light and too happy.
  sugar: { called: "Sugar rush", beats: ["shuffle", "twostep", "tresillo", "train", "footwork"], kits: ["tight", "wood", "studio", "hand", "wide"], treats: ["thin", "plain", "plain"],
    near: ["tight", "press"], moods: ["stomps", "machine", "full", "torn"], wild: 0.12, pace: 190, pitch: 2, strong: ["other", "knife", "cut", "other"], soft: ["trap", "verse", "cut", "verse"], shapes: ["flash", "returns", "twice"], firm: 30 },
  // Forty people with drums come round the corner.
  parade: { called: "Parade", beats: ["march", "tribal", "train", "march", "tresillo"], kits: ["march", "hand", "hall", "wood", "studio"], treats: ["plain", "wet", "plain"],
    near: ["studio", "tight-heavy"], moods: ["full", "stomps", "rolling", "torn"], wild: 0, pace: 174, pitch: 0, strong: ["other", "cut", "other", "knife"], soft: ["verse", "cut", "witch", "verse"], shapes: ["slowly", "returns", "straight"], firm: 40 },
  // It lay in the sun behind the windscreen for a summer.
  melted: { called: "Melted tape", beats: ["halfstep", "shuffle", "funk", "broken", "roller"], kits: ["dub", "dusty", "wood", "cellar", "hall"], treats: ["dark", "worn", "wet", "dark"],
    near: ["tight-heavy", "dusty"], moods: ["full", "rolling", "torn"], wild: 0.05, pace: 160, pitch: -1.5, strong: ["knife", "witch", "other", "cut"], soft: ["witch", "witch", "verse", "trap"], shapes: ["slowly", "broken", "returns"], firm: 28 },
};
/** Who makes a take: `track` is the chance of the song, so each song has an order of its own. */
export function makerOf(track, take) {
  if (take === 1) return "everybody";
  const all = Object.keys(MAKERS), others = all.slice(1);
  const round = Math.floor((take - 2) / others.length), order = (k) => track.fork(`makers ${k}`).shuffle(others), now = order(round);
  // (Nor does anybody come twice in a row where one round ends and the next begins.)
  if (round && now[0] === order(round - 1).at(-1)) now.push(now.shift());
  return now[(take - 2) % others.length];
}

/**
 * Ways of ordering a remix, done to its scenes in the track's own order (phrases.js). A song always begins, is wound up, has its hook, holds its breath, is wound up
 * again and ends; but not always so.
 */
export const SHAPES = {
  straight: (scenes) => scenes,
  // The end first: four bars of the greatest drop, as if a door had been opened by mistake.
  flash(scenes) { const all = scenes.find((s) => s.name === "all"); return [{ name: "all", phrases: all.phrases.slice(0, 1) }, ...scenes]; },
  // No beginning. The hook by itself, and it goes.
  early(scenes) { const at = scenes.findIndex((s) => s.name === "hook"); return at < 0 ? scenes : [{ name: "cold", phrases: scenes[at].phrases.slice(0, 1) }, ...scenes.slice(at)]; },
  // It breathes where one waits for the drop, and is wound up again out of nothing.
  slowly(scenes) { const at = scenes.findIndex((s) => s.name === "hook"), still = scenes.find((s) => s.name === "still"); return at < 0 || !still ? scenes : [{ name: "still", phrases: still.phrases.slice(0, 1) }, ...scenes.slice(0, at + 1), { name: "still", phrases: still.phrases.slice(-1) }, ...scenes.slice(at + 1)]; },
  // Two great drops, and the second is another song.
  twice(scenes) { const at = scenes.findIndex((s) => s.name === "hook"), all = scenes.findLast((s) => s.name === "all"); return at < 0 ? scenes : [...scenes.slice(0, at + 1), { name: "rise", phrases: all.phrases.slice(0, 1) }, { name: "all", phrases: all.phrases.slice(0, 2) }, ...scenes.slice(at + 1)]; },
  // One thinks it is over. It is not.
  returns(scenes) { const at = scenes.findLastIndex((s) => s.name === "all"), hook = scenes.find((s) => s.name === "hook"); return at < 0 || !hook ? scenes : [...scenes.slice(0, at + 1), { name: "still", phrases: hook.phrases.slice(0, 1) }, { name: "rise", phrases: hook.phrases.slice(0, 1) }, { name: "all", phrases: [hook.phrases[0], hook.phrases.at(-1)] }, ...scenes.slice(at + 1)]; },
  // Taken apart before anybody has heard it whole.
  broken(scenes) { const at = scenes.findIndex((s) => s.name === "hook"); return at < 0 ? scenes : [...scenes.slice(0, at), { name: "knife", phrases: scenes[at].phrases.slice(0, 1) }, ...scenes.slice(at)]; },
};
