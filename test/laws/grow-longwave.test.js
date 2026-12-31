// The big dive is one note in the performance, not twenty attacks under one sweep.
import { test } from "node:test";
import assert from "node:assert/strict";
import { random } from "../../music/random.js";
import { perform, write } from "../../music/song.js";
import { KITS } from "../../players/drums-kits.js";
import longwave, { shoal } from "../../songs/longwave.js";
import { spans } from "../lab/spans.js";
import { differ } from "../written.js";

test("twelve creatures, each on three nights, before the feet, way and voices part company", () => {
  const seen = new Map();
  for (let i = 1; i <= 108; i++) {
    const { name, kick, way, mouth } = shoal(random(`longwave/${i}`));
    if (!seen.has(name)) seen.set(name, []);
    const others = seen.get(name);
    for (const c of others) {
      const shared = Number(kick === c.kick) + Number(way === c.way) + Number(mouth === c.mouth);
      assert.ok(shared <= (i <= 36 ? 0 : 1), `${name} ${i} shares ${shared} parts with ${c.i}`);
    }
    others.push({ i, kick, way, mouth });
  }
  assert.equal(seen.size, 12);
});

for (let i = 1; i <= 36; i++) test(`longwave/${i}: one breath across three scenes, a four-bar turn and a sure foot`, () => {
  const seed = `longwave/${i}`, made = write(longwave, seed), score = perform(made), c = shoal(random(seed));
  const { events, players, at, sections, perBeat } = score;
  assert.equal(differ(score, perform(write(longwave, seed))), "");
  const dive = sections[1], end = sections[4].f;
  const low = events.filter((e) => players[e.p] === "low" && e.f >= dive.f && e.f < end);
  assert.equal(low.length, 1);
  const [breath] = low;
  assert.equal(breath.f, dive.f);
  assert.equal(breath.f + breath.n, end);
  assert.ok(breath.n >= 80 * perBeat - 1);
  const rates = breath.how.rate.points;
  assert.ok(rates[0] >= 3 && rates.at(-1) >= 3);
  assert.equal(Math.min(...rates), 1 / 16);
  assert.ok((rates.filter((r) => r === 1 / 16).length - 1) * c.way[1] / (rates.length - 1) >= 4);
  for (const name of ["glide", "grit", "open", "into"]) assert.ok(new Set(breath.how[name].points).size >= 3, name);
  const drums = events.filter((e) => players[e.p] === "drums");
  for (const e of drums) assert.ok(KITS[c.kit].hits[e.hit], `${c.kit}: ${e.hit}`);
  for (const s of sections.filter((s) => s.heat >= 0.8)) for (let bar = s.bar; bar < s.bar + s.bars; bar++) {
    for (const [hit, beat] of [["kick", 0], ["snare", 2]]) assert.ok(drums.some((e) => e.hit === hit && Math.abs(e.f - at[bar] - beat * perBeat) < 0.08 * perBeat), `${hit} bar ${bar}`);
  }
  const measured = spans(made, ["low"]);
  assert.ok(measured.spans[0].bars >= 20);
  assert.ok(measured.spans.filter((s) => s.bars >= 5 && s.bars <= 12).length >= 2);
  assert.ok(measured.sections.off4 && measured.phrases.off8);
  for (const { same, total } of [measured.previous, measured.alternate]) {
    assert.ok(total >= 30);
    assert.equal(same, 0);
  }
});
