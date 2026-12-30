// node test/bars.js OTHER FROM TO [SHOWN...]: in how many bars of a trap song drums, 808, tune and chords are
// together, in another checkout and here; and of the songs SHOWN each bar: who begins what in it.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { random } from "../music/random.js";
import { life } from "../songs/trap.js";

/** Of each bar of a song who is in it: `d` drums, `8` the 808, `t` the tune (or it has been within two bars: it breathes), `c` chords. */
export function bars({ sections, players, events, at }) {
  const by = (...who) => events.filter((e) => who.includes(players[e.p])), [drums, low, tune, bed] = [by("drums"), by("low"), by("hook", "box"), by("bed")];
  return at.slice(0, -1).map((from, b) => {
    const sounds = (all, back = 0) => all.some((e) => e.f < at[b + 1] - 200 && e.f + e.n > at[Math.max(0, b - back)] + 200), begins = drums.filter((e) => e.f >= from - 200 && e.f < at[b + 1] - 200).length;
    return { scene: sections.find((x) => b >= x.bar && b < x.bar + x.bars).name, is: `${begins > 1 ? "d" : "-"}${sounds(low) ? "8" : "-"}${sounds(tune, 2) ? "t" : "-"}${sounds(bed) ? "c" : "-"}` };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [other, from, to, ...shown] = process.argv.slice(2), NAMES = "c c# d d# e f f# g g# a a# b".split(" "), mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
  const called = (midi) => `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`, STROKES = { kick: "K", clap: "C", snap: "S", snare: "s", hat: "h", open: "o", rim: "r", perc: "p", crash: "X" };
  const sides = await Promise.all([["before", other], ["now", "."]].map(async ([name, root]) => {
    const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), [{ write, perform }, { default: song }] = await Promise.all([load("music/song.js"), load("songs/trap.js")]);
    return { name, score: (n) => perform(write(song, `trap/${n}`)) };
  }));
  /** A bar as one would tell it: strokes by sixteenths, notes with where they begin. */
  function told({ players, events, at }, b) {
    const own = events.filter((e) => e.f >= at[b] - 200 && e.f < at[b + 1] - 200), long = at[b + 1] - at[b], place = (e) => Math.max(0, Math.round((16 * (e.f - at[b])) / long));
    return players.map((who, p) => {
      const mine = own.filter((e) => e.p === p);
      if (!mine.length) return "";
      if (who === "drums") return Object.entries(STROKES).map(([hit, sign]) => { const row = Array(16).fill("-"); for (const e of mine) if (e.hit === hit) row[Math.min(15, place(e))] = sign; return row.includes(sign) ? row.join("") : ""; }).filter(Boolean).join(" ");
      return `${who} ${mine.map((e) => (e.midi ? `${1 + place(e) / 4}:${called(e.midi)}${e.slide ? "~" : ""}` : e.hit ?? "tape")).join(" ")}`;
    }).filter(Boolean).join(" | ");
  }
  for (const { name, score } of sides) {
    const shares = [];
    for (let n = Number(from); n <= to; n++) {
      const s = score(n), all = bars(s), whole = all.filter((x) => x.is === "d8tc").length;
      shares.push(whole / all.length);
      if (n <= 12) console.log(`${name} ${n}: ${whole} of ${all.length} bars, first at ${1 + all.findIndex((x) => x.is === "d8tc")}; ${s.sections.map((x) => `${x.name.slice(0, 12)} ${x.bars}: ${all.slice(x.bar, x.bar + x.bars).filter((y) => y.is === "d8tc").length}`).join(", ")}`);
    }
    console.log(`${name}, ${from} to ${to}: ${mean(shares).toFixed(3)} in the mean, least ${Math.min(...shares).toFixed(3)}\n`);
  }
  // Side by side: who each is, and its bars 5 to 8.
  for (let n = Number(from); n <= Math.min(12, to); n++) {
    const s = sides[1].score(n), { c } = life(random(`trap/${n}`).fork("life"));
    console.log(`\n== trap ${n}: ${s.kind}, "${c.name}", ${s.key}, ${s.bpm} bpm; hook ${c.says}${c.starts ? `, ${c.starts} after the one` : ""}; kit ${c.kit}`);
    for (let b = 4; b < 8; b++) console.log(`${b + 1}  ${told(s, b)}`);
  }
  for (const n of shown) for (const { name, score } of sides) {
    const s = score(n);
    console.log(`\n#### trap ${n}, ${name}: ${s.kind}, ${s.key}, ${s.bpm} bpm`);
    bars(s).forEach((x, b) => console.log(`${String(b + 1).padStart(3)} ${x.scene.padEnd(22)} ${x.is}  ${told(s, b)}`));
  }
}
