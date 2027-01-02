// node judge/odds.js GUEST [--of GENRE] FILE...: what genre a recording (MP3, WAV, whatever ffmpeg reads) is heard as, as the judge hears it where somebody's own song is in it. GUEST is whose: pop, rap, three, band, drift, slow, choir or heavy
// (then nobody is asked who has learnt from that song), or `other` for any song that is none of these. Of several files, one line each. Below it, what speaks for the first genre
// against the second; with --of, for GENRE against the strongest of the others.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { loudness, mean, RATE, strokes } from "./ear.js";
import { GENRES, taught, traits } from "./genre.js";
import { SONGS } from "./songs.js";

const [guest, ...rest] = process.argv.slice(2), at = rest.indexOf("--of"), of = at < 0 ? null : rest.splice(at, 2)[1], files = rest;
if (!files.length || !(guest === "other" || Object.hasOwn(SONGS, guest)) || (at >= 0 && !GENRES.includes(of))) { console.error(`node judge/odds.js GUEST [--of GENRE] FILE...; GUEST is ${Object.keys(SONGS).join(", ")} or other, GENRE ${GENRES.join(", ")}`); process.exit(2); }
const { rows, told } = JSON.parse(readFileSync(new URL("./genres-over.json", import.meta.url), "utf8")), learnt = rows.filter((r) => r.over !== guest), tell = taught(learnt), usual = learnt[0].traits.map((_, i) => mean(learnt.map((r) => r.traits[i])));
/** What is measured, in the order of `traits` in genre.js. */
const PARTS = [["how low strokes come again", 0, 20], ["how many low strokes", 20, 21], ["how middle strokes come again", 21, 41], ["how many middle strokes", 41, 42], ["how high strokes come again", 42, 62], ["how many high strokes", 62, 63], ["lows, under 250 Hz", 63, 68], ["middles", 68, 74], ["highs, over 2200 Hz", 74, 79], ["loud against soft", 79, 80]];
let bad = 0;
for (const file of files) {
  const { stdout, stderr, status } = spawnSync("ffmpeg", ["-v", "error", "-nostdin", "-i", file, "-f", "f32le", "-ac", "2", "-ar", String(RATE), "-"], { maxBuffer: 2 ** 31 - 1 }); if (status !== 0) { bad++; console.error(`${file}: ${String(stderr).trim() || "ffmpeg is not there"}`); continue; }
  const many = Math.floor(stdout.length / 8), l = new Float32Array(many), r = new Float32Array(many); for (let i = 0; i < many; i++) { l[i] = stdout.readFloatLE(8 * i); r[i] = stdout.readFloatLE(8 * i + 4); }
  const is = traits(strokes({ l, r }), loudness({ l, r }).each), odds = tell(is), order = GENRES.toSorted((a, b) => odds[b] - odds[a]), first = of ?? order[0], second = order.find((g) => g !== first), lead = (x) => { const p = tell(x); return Math.log(p[first] / p[second]); }, all = lead(is);
  console.log(`${basename(file)}: ${order[0]} | ${GENRES.map((g) => `${g} ${odds[g].toFixed(2)}${told[g] ? "" : " (not to be trusted)"}`).join(", ")}`);
  console.log(`  for ${first} against ${second} (+): ${PARTS.map(([what, from, to]) => [what, all - lead(is.map((x, i) => (i >= from && i < to ? usual[i] : x)))]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([what, x]) => `${what} ${x > 0 ? "+" : ""}${x.toFixed(1)}`).join(", ")}`);
}
process.exit(bad ? 1 : 0);
