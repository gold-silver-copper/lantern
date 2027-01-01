// The visitor's recording travels with the program. Nobody bakes it into the letters on the page.
import assert from "node:assert/strict";
import { test } from "node:test";
import { perform, write } from "../../music/song.js";
import { learn } from "../../ear/learn.js";
import { band } from "../../ear/record.js";
import { arrange } from "../../ear/write.js";
import { song } from "../ear-tracks.js";

const made = song({ bars: 12, bpm: 118 }), record = learn(made, null);
const score = program => perform(write(() => band(record, program), `${program.genre}/${program.seed}`));
for (const genre of ["trap", "witch-house", "dubstep", "black-metal", "breakcore"]) test(`a local record in ${genre}`, () => {
  const first = arrange(record, genre, 1), second = arrange(record, genre, 2);
  assert.deepEqual(first, arrange(record, genre, 1));
  assert.notDeepEqual(first.commits.map(c => c.bars), second.commits.map(c => c.bars));
  const firstOf = (p, re) => re.exec(p.commits.map(c => c.text).join("\n"))?.[1];
  assert.notEqual(firstOf(first, /const bpm = (\d+)/), firstOf(second, /const bpm = (\d+)/));
  assert.notEqual(firstOf(first, /drums\("([a-z]+)"/), firstOf(second, /drums\("([a-z]+)"/));
  for (const program of [first, second]) {
    const { frames, events, sections, players } = score(program), singer = players.indexOf("singer");
    assert.ok(singer >= 0);
    assert.ok(frames >= 60 * 48000 && frames <= 240 * 48000);
    assert.ok(program.commits.some(c => c.text.includes("song.voice.")));
    assert.ok(program.commits.some(c => c.drop));
    for (const [k, c] of program.commits.entries()) {
      assert.ok(c.text.includes("record("));
      if (!c.drop) continue;
      assert.ok(c.text.startsWith("// hook"));
      assert.ok(events.some(e => e.sample && e.f === sections[k].f));
      assert.ok(events.some(e => e.hit === "kick" && Math.abs(e.f - sections[k].f) < 1000));
    }
  }
});

test("changing the source beat in the text moves the needle, not the original record", () => {
  const program = arrange(record, "trap", 1);
  const from = () => score(program).events.find(e => e.sample).sample.from;
  const before = from();
  const c = program.commits[0];
  c.text = c.text.replace(/record\(\d+,/, `record(${before === record.beats[1] ? 0 : 1},`);
  assert.notEqual(from(), before);
  assert.equal(score(arrange(record, "trap", 1)).events.find(e => e.sample).sample.from, before);
});
