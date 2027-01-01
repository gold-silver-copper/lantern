// What the commits say. A song is told one thread, in one of its three tellings; where that has no more to say, it is said as a programmer says it.

/** The same as a programmer says it, when there is nothing else to say; and with that all that may happen in a song. A genre in which other things happen has more: `{ ...PLAIN, hold: [...] }`. */
export const PLAIN = {
  open: ["first commit", "start somewhere", "a new file"], beat: ["add drums, filtered", "drums, from next door", "a loop under it", "count it in", "two bars of somebody"], join: ["add a second voice", "one more", "a line under it", "not alone any more", "and somebody else", "fill the middle", "leave room for this one"],
  cut: ["cut the break", "first cuts", "two bars, in pieces"], rise: ["open the filter", "a little brighter", "more of it", "let the top in", "lean on it", "get on with it", "turn it up, slowly", "here comes the top", "open it", "not yet, but soon", "pull", "closer"], roll: ["snare roll", "sixteenths, then worse", "the same one, faster", "shorter, shorter", "all on one piece", "closer together", "fill", "hurry", "twice as many", "and twice again", "to the edge", "until it blurs"],
  hole: ["hush", "nothing for a bar", "mute everyone", "wait", "three beats off", "not a sound", "stop. count", "empty bar", "hold it", "leave this one out", "breath in", "everybody out", "cut the power", "one bar of air", "and then nothing"],
  blow: ["everything on", "all of it", "now", "no filter", "from the top, loud", "uncomment the rest", "full", "put it all back", "this is what it was for"],
  press: ["denser", "swap two bars", "cut the other bar", "again, harder", "move the kick", "less sense, more snare", "not the same twice", "change the ending", "one bar was too good", "push", "try it backwards", "worse. keep it", "break what worked"],
  run: ["bass in eighths", "the bass gets legs", "no rest for the bass", "down there they run", "eight to the bar"], guest: ["add noise", "something with teeth", "it bites", "and now a throat", "teach it to growl", "dirt", "something unkind", "let it scream", "more iron", "who let that in", "the ugly one", "an opinion, in the lows"], high: ["tune up", "the tune, higher", "up two steps", "top of the keyboard", "over everybody", "sing it out", "an octave, why not", "closer to the lamp"], key: ["change key", "same thing, over there", "a step to the side", "modulate", "other root, same trouble"], nokick: ["mute the kick", "without the floor", "take the legs away", "only the snare", "feet off", "float", "no kick, no mercy", "hang there"],
  breathe: ["take it all out", "only the tune", "what is left", "sit down", "so that was the tune", "quiet again", "back to one"], half: ["half time", "half as fast"], undo: ["undo", "less", "and this one", "without", "one fewer", "drop a line"],
  again: ["drums back in", "where were we", "once more", "pick it up", "same again, not quite", "start over", "back to work", "the loop, again", "not finished", "and on", "here it comes again", "wind it up"],
  slow: ["slower", "let it drag", "no hurry"], fast: ["faster", "a notch up", "and another", "up to speed", "quicker"], false: ["not yet", "changed my mind"], tidy: ["clean up", "put things away"], last: ["done", "leave it there"],
};

/** How many tellings a thread has: of each list every third line is of the same. */
export const TELLINGS = 3;
/**
 * A thread as one song tells it: its `title`, `name(whom)` what somebody is called, and `tell(acts)`, for each thing that happens in the song (the keys of `PLAIN`)
 * a line, `{ why, line }`: as it is said, and as it stands in the thread.
 */
export function teller(rand, thread, telling, { plain: says = PLAIN, named = NAMED } = {}) {
  const own = Object.fromEntries(Object.keys(thread).filter((k) => !(k in says) && !named.has(k)).map((k) => [k, rand.pick(thread[k])])), filled = (text) => text.replace(/\{(\w+)\}/g, (_, k) => own[k] ?? k);
  const lines = (act, many) => {
    const all = thread[act].map((line, i) => ({ line, i })), mine = rand.shuffle(all.filter(({ i }) => i % TELLINGS === telling)).slice(0, many), others = rand.shuffle(all.filter(({ i }) => i % TELLINGS !== telling));
    // (What is wanting is half of another telling and half a programmer's.)
    const said = [...mine, ...others.slice(0, Math.floor((many - mine.length) / 2))].sort((a, b) => a.i - b.i).map((x) => x.line), plain = rand.shuffle(says[act]);
    for (let k = 0; said.length < many; k++) said.splice(rand.int(1, said.length), 0, plain[k % plain.length]);
    return said;
  };
  return {
    title: filled(thread.titles[telling % thread.titles.length]), name: (whom) => rand.pick(thread[whom]),
    tell(acts) { const left = {}; return acts.map((act) => { const line = (left[act] ??= lines(act, acts.filter((x) => x === act).length)).shift(); return { why: filled(line), line }; }); },
  };
}
/** The lists of a thread that are names for who plays. */
export const NAMED = new Set(["titles", "motif", "lead", "voice", "pad", "low", "drums", "throat", "extra"]);
