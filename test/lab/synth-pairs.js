// node test/lab/synth-pairs.js OTHER: pairs for ears (ffmpeg), out/synths/index.html: the synthesisers of this checkout and of another, in
// the songs that have them, 15 s each and equally loud. And an acid line of two bars, whose filter only this one can sweep over eight.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { laid } from "../pairs.js";

const RATE = 48000, SECONDS = 15, trees = [".", process.argv[2]].map((root) => (path) => import(pathToFileURL(`${resolve(root)}/${path}`)));
/** Where to listen: a genre, who, and from which song on. */
const WHERE = [["witch-house", "haze", 2], ["trap", "haze", 1], ["dubstep", "haze", 1], ["trap", "lead", 1], ["dubstep", "lead", 1], ["breakcore", "stab", 1], ["breakstep", "stab", 1], ["dungeon-synth", "pad", 1], ["witchbreak", "drone", 1], ["breakcore", "acid", 1]];

/** A song of one of the trees. */
async function written([load, genre, n]) {
  const [{ perform, write }, { Renderer }, song, { asked }] = await Promise.all([load("music/song.js"), load("engine/render.js"), load(`songs/${genre}.js`), load("players/dsp.js")]);
  const made = write(song.default, `${genre}/${n}`);
  return { made, score: perform(made), Renderer, who: (name) => asked.get(made.players[name].make)?.name };
}
function rendered({ made, score, Renderer }, start) {
  const [L, R] = [0, 1].map(() => new Float32Array(SECONDS * RATE));
  new Renderer(score, made, start).fill(L, R);
  return { L, R };
}
/** The first song from `n` on where he plays, and the scene he sounds in for longest. */
async function found(genre, name, n) {
  for (const last = n + 60; n < last; n++) {
    const it = await written([trees[0], genre, n]), { score } = it, own = score.events.filter((e) => it.who(score.players[e.p]) === name);
    const long = (s) => own.filter((e) => e.f >= s.f && e.f < s.f + Math.min(s.n, SECONDS * RATE)).reduce((a, e) => a + e.n, 0), at = score.sections.toSorted((a, b) => long(b) - long(a))[0];
    if (long(at) > 3 * RATE) return { it, n, at };
  }
  throw new Error(`no ${name} in ${genre}`);
}

const pairs = [];
{
  const sides = await Promise.all(trees.map(async (load, i) => {
    const [{ join, notes, song }, { perform }, { Renderer }, { acid, drums }, { hits }] = await Promise.all(["music/index.js", "music/song.js", "engine/render.js", "players/index.js", "music/phrase.js"].map(load));
    const two = notes`1:1/4 1:1/4 1':1/4! 1:1/4 3:1/4~ 1:1/4 5,:1/4 1:1/4! 1:1/4 1':1/4~ 7:1/4 1:1/4! 1:1/4 3:1/4 1:1/4! 1':1/4 | 1:1/4 1:1/4 1':1/4! 1:1/4 5:1/4~ 3:1/4 1:1/4 1:1/4! 1:1/4 1':1/4~ 1':1/4! 1:1/4 7,:1/4~ 1:1/4 1':1/4! 1':1/4`;
    const line = two.loop(32), kick = hits({ kick: "x---x---x---x---", hat: "--x---x---x---x-" });
    const made = song({ bpm: 128, key: "a minor", players: { acid: acid({ res: 0.9 }), drums: drums("machine", { level: -6 }) } }, function* () { yield { bars: 8, heat: 0.8, acid: i ? line : line.how({ open: [-0.9, 0.9] }), drums: kick }; });
    return rendered({ made, score: perform(made), Renderer }, 0);
  }));
  pairs.push({ ask: "An acid bass, eight bars", what: "acid, swept over eight bars by this checkout", sought: sides[0], other: sides[1] });
}
for (const [genre, name, from] of WHERE) {
  const { it, n, at } = await found(genre, name, from), old = await written([trees[1], genre, n]);
  pairs.push({ ask: `${genre} ${n}, "${at.name}": listen for the ${name}`, what: `${name} in ${genre} ${n}, "${at.name}"`, sought: rendered(it, at.f), other: rendered(old, at.f) });
}
laid("synths", pairs, { title: "Synthesisers: which is better?", says: "The same notes, equally loud.", choice: "is better" });
