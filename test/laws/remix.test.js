// What has to be true of a remix of somebody's own song: it is one in every genre, in the song's key and on its beat, the same each time, and the song is left as it was.
import { test } from "node:test";
import assert from "node:assert/strict";
import { paced } from "../../ghost/endless/his.js";
import { view } from "../../engine/view.js";
import { lived } from "../../ghost/song.js";
import { SCALES } from "../../hear/chords.js";
import { prepared } from "../../hear/on.js";
import { GENRES, composed, genreOf, rendered, remix } from "../../remix.js";
import { song, tone, waltz } from "../tracks.js";

const TONES = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"];
/** A song as it is known once it has been heard, in any key: a tune of four bars that comes again a third lower. */
function known({ tonic = 4, mode = "minor", bpm = 92, meter = 4, bars = 96, tune = true } = {}) {
  const roots = [0, 8, 3, 10], beats = bars * meter, notes = [[0, 0.5, 7], [0.5, 0.5, 7], [1, 1, 10], [2, 0.75, 8], [2.75, 1.25, 7], [4, 0.5, 3], [4.5, 0.5, 5], [5, 1.5, 7], [6.5, 1.5, 5], [8, 1, 7], [9, 1, 12], [10, 0.75, 10], [10.75, 1.25, 8], [12, 1, 7], [13, 1, 5], [14, 2, 3]], all = [];
  if (tune) for (let b = 0; b + 16 <= beats; b += 16) if ((b / 16) % 4 !== 3) for (const [a, long, d] of notes) all.push({ from: b + a, long, midi: 60 + tonic + d - ((b / 16) % 2 ? 4 : 0), sure: 0.8, hook: b >= 96 && b < 128 });
  const place = (beat) => ({ bar: beat / meter + 1, beat, bars: 8 });
  return { bpm, seconds: (beats * 60) / bpm, meter, beats, tonic, mode, minor: true, tuning: 0, sung: tune, guess: false, threefold: false, sure: {}, chords: Array.from({ length: beats }, (_, b) => [(tonic + roots[Math.floor(b / meter) % 4]) % 12, "minor", 0.8]), tune: all,
    places: { hook: place(8 * 4 * meter), verse: place(4 * meter), other: place(16 * meter), quiet: place(0), again: place(40 * meter) }, loud: Array(beats).fill(1), sings: Array.from({ length: beats }, (_, b) => (tune && Math.floor(b / 16) % 4 !== 3 ? 0.8 : 0)), kick: [], snare: [] };
}

test("in every key, every mode and at any pace each genre writes a remix, in that key and near that pace", async () => {
  for (const name of GENRES) {
    const genre = await genreOf(name);
    let k = 0, mouths = 0, many = 0;
    for (let tonic = 0; tonic < 12; tonic++) for (const mode of Object.keys(SCALES)) {
      const [bpm, meter] = [[92, 4], [124, 4], [172, 4], [70, 4], [150, 3], [100, 3]][k++ % 6], his = known({ tonic, mode, bpm, meter }), { commits } = genre.remix(his, 11 * k), where = `${name} ${11 * k}, ${TONES[tonic]} ${mode} at ${bpm}`;
      lived(commits);
      const { each, bpm: own } = paced(his, name), bent = own / (bpm * each);
      assert.ok(bent > 0.925 && bent < 1.08, `${where}: bent ${bent.toFixed(2)} times`);
      assert.match(commits[0].text, new RegExp(`const key = "${TONES[tonic]} ${mode}"`), where);
      assert.match(commits[0].text, /tape\("all"\)/, `${where}: she is not heard before anybody else`);
      const blows = commits.filter((c) => c.drop);
      assert.ok(blows.length && blows.every((c) => /\btape\("|\bwords\(/.test(c.text)), `${where}: a blow without her`);
      const heard = commits.filter((c) => !/^hush\(/m.test(c.text)), without = heard.filter((c) => !/= tape\(/.test(c.text) && !/= words\(/.test(c.text));
      assert.ok(without.length <= heard.length / 5, `${where}: ${without.length} of ${heard.length} sections without her`);
      for (const c of commits) { const rows = c.text.split("\n"); assert.ok(rows.length <= 64, `${where}: ${rows.length} rows`); }
      many++; if (commits.some((c) => /\bwords\(/.test(c.text))) mouths++;
    }
    assert.ok(name === "black-metal" ? !mouths : mouths > many / 3 && mouths < many, `${name}: ${mouths} of ${many} are sung by her syllables`);
  }
});

test("of a song that nobody sings there is a remix too", async () => { for (const name of GENRES) for (let n = 1; n < 5; n++) lived((await genreOf(name)).remix(known({ tune: false }), n).commits); });

test("each number is another remix, and the same number the same", async () => {
  for (const name of GENRES) {
    const genre = await genreOf(name), his = known(), text = (n) => genre.remix(his, n).commits.map((c) => c.text).join("\n"), all = [1, 2, 3, 4, 5, 6].map(text);
    assert.equal(new Set(all).size, 6); assert.equal(text(3), all[2]);
    const firsts = new Set([92, 97, 110, 128, 143].map((bpm, i) => genre.remix(known({ tonic: i, bpm }), 1).title)); assert.ok(firsts.size > 2, `${name}: five songs begin with ${[...firsts].join(", ")}`);
  }
});

test("a song comes out as sound in every genre: not too short, not too loud, and it is left as it was", async () => {
  const own = song({ bpm: 124, bars: 32 }), was = own.l.slice(), { tape, his } = prepared(own);
  for (const name of GENRES) {
    const all = composed(await genreOf(name), name, his, 2), { l, r } = rendered(all, tape, 60);
    assert.ok(structuredClone(view(all.score)).lit.length > 100, `${name}: nothing of it is lit`);
    assert.ok(all.score.frames > 60 * 48000 && all.score.frames < 245 * 48000, `${name}: ${(all.score.frames / 48000).toFixed(0)} s`);
    let peak = 0; for (const x of [l, r]) for (const y of x) { if (!Number.isFinite(y)) assert.fail(`${name}: no number`); peak = Math.max(peak, Math.abs(y)); }
    assert.ok(peak < 1 && peak > 0.2, `${name}: a peak of ${peak}`);
  }
  assert.deepEqual(own.l, was);
});

test("one in three, one that is a single tone and one of a second are no less songs", async () => {
  for (const own of [waltz(150, 24), tone(20), tone(1)]) { const { tape, his } = prepared(own), all = composed(await genreOf("trap"), "trap", his, 1); rendered(all, tape, 8); }
  await assert.rejects(remix(tone(1), { genre: "polka" }), /there is no "polka"/);
});
