// A whole song by hand. Change a character: it is heard from the next bar.
import { song, notes, chords, hits, tape, join } from "../music/index.js";
import { bell, drums, pad, reese } from "../players/index.js";

const way = chords`i7 VI7 | iv7 v7`;
const theme = notes`5:3 4:1 | 3:2 1:2 | 6:3 5:1 | 2:4`;
const beat = tape(hits({
  kick:  "x-x---x---x-----",
  snare: "----X--o-o--X--o",
  ride:  "x-x-x-x-x-x-x-x-",
}), "break", { bpm: 140 });

const answer = (tune) => tune.mirror(4).late(1 / 2).take(tune.len);
const tear = (loop, wild, rand) =>
  join(loop.slices(8).map((cut) => (rand.chance(wild) ? rand.pick(cut.reverse(), cut.again(3), cut.pitch(5)) : cut)));

export default song({
  title: "salt lantern", bpm: 176, key: "d minor", seed: 41,
  players: { drums: drums("break", { level: -2 }), low: reese(), tune: bell("glass", { level: -3 }), bed: pad() },
}, function* ({ rand }) {
  let tune = theme;
  yield { bars: 4, heat: 0.3, over: way, bed: way, tune };

  for (let pass = 1; pass <= 3; pass++) {
    const torn = join([1, 2, 3, 4].map(() => tear(beat, pass / 5, rand)));
    yield { name: `pass ${pass}`, bars: 8, heat: 0.5 + pass / 6, over: way, bed: way, tune, low: way.roots(), drums: torn };
    if (rand.chance(0.6)) tune = answer(tune);
  }
  yield { bars: 4, heat: 0.2, over: way, bed: way, tune: theme };
});
