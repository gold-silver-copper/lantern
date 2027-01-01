// The ear is the same whether the rest of the record is on the stand or not.
import test from "node:test";
import assert from "node:assert/strict";
import { song } from "../remix-tracks.js";
import { learn } from "../../remix/ear.js";
import { concert } from "../../remix/reel.js";
import { arrange } from "../../remix/write.js";
import { perform, write } from "../../music/song.js";

const genres = ["trap", "witch-house", "dubstep", "black-metal", "breakcore"];
const track = song(), memories = [...learn(track)];

test("a different ending cannot alter the opening or the hook already heard", () => {
  const other = { l: track.l.slice(), r: track.r.slice() };
  for (const side of Object.values(other)) side.fill(0, 48000 * 34);
  const changed = [...learn(other)];
  assert(memories.length > 4);
  assert.deepEqual(changed.slice(0, 4), memories.slice(0, 4));
  for (const genre of genres) {
    const prefix = arrange(memories.slice(0,4), genre, 22, false);
    const finished = arrange(changed, genre, 22);
    assert.deepEqual(prefix.commits, finished.commits.slice(0, 4));
  }
});

test("no take can call a phrase still ahead of it", () => {
  const program = arrange(memories, "trap", 1);
  program.commits[0].text = program.commits[0].text.replace("listen(0,", "listen(1,");
  assert.throws(() => write(concert({ track, memories }, program), "trap/1"), /phrase/);
});

test("every band can take over at the same source bar with the tape lit", () => {
  for (const genre of genres) for (const seed of [1, 5, 14]) {
    const program = arrange(memories, genre, seed);
    const score = perform(write(concert({ track, memories }, program), `${genre}/${seed}`));
    const { at, marks } = JSON.parse(score.light);
    for (const [k, c] of program.commits.entries()) {
      const frame = score.at[c.bar];
      const event = score.events.find((e) => e.f === frame && score.players[e.p] === "words");
      assert(event, `${genre}/${seed} bar ${c.bar}`);
      assert(event.tone.from <= k);
      const slot = at[k].findIndex((id, i) => !(i % 2) && id === event.src?.from);
      assert(slot >= 0 && marks[at[k][slot+1]].w, `${genre}/${seed} bar ${c.bar} missing its phrase number`);
    }
  }
});
