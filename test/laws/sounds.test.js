// The pages of sounds: everything there is, by its name, and one thing at a time.
import { test } from "node:test";
import assert from "node:assert/strict";
import { perform, write } from "../../music/song.js";
import { written } from "../../music/written.js";
import { asked } from "../../players/dsp.js";
import { KITS } from "../../players/drums-kits.js";
import * as PLAYERS from "../../players/index.js";
import sounds, { PAGES } from "../../songs/sounds.js";
import { MENU, SONGS } from "../../songs/index.js";
import { spread } from "../cores.js";
import { differ, read } from "../written.js";

const ALL = PAGES.map((_, i) => { const made = write(sounds, `sounds/${i + 1}`); return { n: i + 1, made, score: perform(made) }; });
/** Who plays an event, as he was asked for. */
const who = ({ made, score }, e) => asked.get(made.players[score.players[e.p]].make);

test("every player is there, and every drum of every kit", () => {
  const heard = new Set(), hits = new Set();
  for (const page of ALL) for (const e of page.score.events) { const { name, given } = who(page, e); heard.add(name); if (e.hit) hits.add(`${name === "drums" ? given[0] : name} ${e.hit}`); }
  assert.deepEqual(Object.keys(PLAYERS).filter((name) => !["player", "Poly"].includes(name) && !heard.has(name)), []);
  assert.deepEqual(Object.entries(KITS).flatMap(([kit, it]) => Object.keys(it.hits).map((hit) => `${kit} ${hit}`)).filter((x) => !hits.has(x)), []);
});

test("and every kind of whoever has kinds, as he names them himself", () => {
  const there = new Set(ALL.flatMap(({ made }) => Object.values(made.players).map((p) => { const { name, given: [how] } = asked.get(p.make); return `${name} ${typeof how === "string" ? how : how?.stop ?? how?.mute ?? (how?.by ? `${how.by} on ${how.on}` : "")}`; })));
  const kinds = { wobble: ["yoi", "tear", "radio"], guitar: ["thall", "cold", "lead"], organ: ["principal", "pedal"], haze: ["warm", "glass"], harpsichord: ["front", "lute"], trumpet: ["", "straight", "harmon"], singer: ["soprano", "treble"], strange: ["bow on strings", "breath on bell"], bell: ["cow"], strings: ["erhu"] };
  assert.deepEqual(Object.entries(kinds).flatMap(([name, all]) => all.map((kind) => `${name} ${kind}`)).filter((x) => !there.has(x)), []);
});

test("each has a name of its own that fits, and nobody else plays while it stands there", () => {
  const names = ALL.flatMap(({ score }) => score.sections.map((s) => s.name));
  assert.deepEqual(names.filter((name, i) => names.indexOf(name) !== i), []);
  assert.deepEqual(names.filter((name) => !name || name.length > 40), []);
  for (const { n, score: { sections, events, players } } of ALL) {
    assert.ok(players.every((name) => name.length <= 24), `${n}: ${players}`);
    for (const s of sections) {
      const own = events.filter((e) => e.f >= s.f && e.f < s.f + s.n);
      assert.equal(new Set(own.map((e) => `${e.p} ${e.hit ?? ""}`)).size, 1, `${n}, ${s.name}`);
      assert.ok(own[0].f - s.f > 0.4 * 48000 && own.every((e) => e.f + (e.hit ? 0 : e.n) < s.f + s.n - 0.3 * 48000), `${n}, ${s.name}: no silence about it`);
    }
  }
});

test("each is heard, alone, and under the ceiling", async () => {
  assert.deepEqual((await spread(new URL("./sounds.js", import.meta.url), ALL.map(({ n }) => n))).flat(), []);
});

test("a page can be written out, and is the same when it is read", async () => {
  for (const { n, made, score } of ALL) assert.equal(differ(score, perform(await read(written(made)))), "", `page ${n}`);
});

test("after the last page comes the first; it is in the menu, and no music", () => {
  // (The same sounds by the same players: only the hands are others.)
  const says = ({ score: { title, sections, events, players } }) => [title, sections.map(({ name, bar, bars, f, n }) => [name, bar, bars, players[events.find((e) => e.f >= f && e.f < f + n).p]])], n = PAGES.length + 1;
  assert.deepEqual(says({ score: perform(write(sounds, `sounds/${n}`)) }), says(ALL[0]));
  assert.equal(MENU.at(-1).file, "sounds");
  assert.ok(!SONGS.some((s) => s.file === "sounds"));
});
