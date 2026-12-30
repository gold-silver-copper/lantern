// A whole song by hand, for the browser's tests to type into the page and to change.
import { song, notes, chords, hits, tape, join, rest } from "../music/index.js";
import { cut, hush, sings } from "../music/cut.js";
import { bell, drums, pad, reese } from "../players/index.js";

const way = chords`i9 | VI7 | iv7 | v7`;
const theme = notes`5:3/2 8:1/2 7:2 | 5:3/2 3:1/2 1:2 | 4:3/2 8:1/2 6:2 | 5:1 4:1 2:2
  | 5:3/2 8:1/2 9:2 | 10:3/2 8:1/2 7:1 5:1 | 6:3/2 5:1/2 4:2 | 2:1 1:3`;
const beat = tape(hits({
  kick:  "x-x---x---x-----",
  snare: "----X--o-o--X--o",
  ride:  "x-x-x-x-x-x-x-x-",
}), "break", { bpm: 140 });

// An eighth a letter: `c4` four times, `g<` backwards, `_` longer, `/` climbing.
const passes = {
  "lit":     ["ab cd ef gh", "ab cd ef gd", "ab cd af gh", "ab cd g2g2 g3g4"],
  "blown":   ["ab cd af gh", "ab c<_ ab g<_", "ab cd ab gh", "a4_ c4_ g8/_ .."],
  "burning": ["a2b c<_ ab g8_", "aa ac aa cg", "a2b c<_ ab g8_", "c3_ c3_ c3_ g12/_"],
};
const key = "d minor", bpm = 176;
// Where the tune rests, the snare says its first notes back.
const answer = join(cut(beat, "ab cd"), sings(beat, theme.take(2), key, bpm));

export default song({
  title: "salt lantern", bpm, key, seed: 41,
  players: { drums: drums("break", { level: -2 }), low: reese(), tune: bell("glass", { level: -3 }), bed: pad() },
}, function* () {
  yield { name: "a match", bars: 8, heat: 0.3, over: way, bed: way, tune: theme };
  let heat = 0.6;
  for (const [name, cuts] of Object.entries(passes)) {
    const [a, b, c, d] = cuts.map((text) => cut(beat, text));
    yield { name, bars: 8, heat, over: way, bed: way, tune: theme, low: way.roots(), drums: join(a, b, c, answer, a, b, c, d) };
    heat += 0.2;
  }
  yield hush({ name: "wind", bars: 4, heat: 0.9, over: way, tune: theme.skip(16), bed: way, low: way.roots(), drums: cut(beat, "ab cd ef gh") }, 8, 8, { left: ["tune"] });
  yield { name: "salt", bars: 4, heat: 0.25, over: way, bed: way, tune: join(theme.take(4), rest(4), theme.skip(24)), pace: [1, 0.7] };
});
