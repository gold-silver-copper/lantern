// node judge/report.js FOLDER: the tables of REPORT.md, out of the same rows as table.js. Breakcore with both seeds side by side; the other four genres by genre, and by song from the lowest to the highest take; and where two seeds disagree.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { GENRES } from "./genre.js";

const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith(".json") ? [join(dir, e.name)] : [])), rows = files(process.argv[2]).flatMap((x) => JSON.parse(readFileSync(x, "utf8"))).filter((r) => r.meant && !r.bare && !r.fails);
const OWN = Object.fromEntries(JSON.parse(readFileSync(fileURLToPath(new URL("./own.json", import.meta.url)), "utf8")).map((x) => [x.song, x])), SONGS = ["pop", "rap", "three", "band", "drift", "slow", "choir", "heavy"], ALL = [...new Set(rows.map((r) => r.who))].sort(), OURS = ALL.filter((w) => w !== "amenable"), FOUR = GENRES.filter((g) => g !== "breakcore");
/** `[what it is called, key, beside the faultless remix?, digits, from which difference on two seeds disagree]` */
const SAYS = [["surely hers", "hers", false, 2, 0.25], ["like her*", "like", true, 2, 0.25], ["voice heard*", "sings", true, 2, 0.25], ["voice whole, s", "whole", false, 0, 5], ["hook in the blow", "hook", false, 2, 0.35], ["in her key", "key", false, 2, 0.1], ["bass in her key", "bass", false, 2, 0.15], ["is that genre", "genre", false, 2, 0.3], ["range, dB", "range", false, 1, 4], ["blows", "blows", false, 0, 3], ["clicks", "clicks", false, 0, 10], ["longest silence, s", "hole", false, 1, 1], ["LUFS", "lufs", false, 1, 2], ["on her beat* (only a high one says something)", "on", true, 2, 0.4], ["high strokes* (only a high one says something)", "high", true, 2, 0.4], ["low strokes* (only a high one says something)", "low", true, 2, 0.4]];
const value = (r, k, beside) => (OWN[r.song].judged[k] === false || !Number.isFinite(r[k]) ? null : beside ? r[k] / OWN[r.song].good[k] : r[k]), f = (x, d) => (x === null ? "–" : x.toFixed(d)), own = (w, g, s) => rows.filter((r) => r.who === w && (g === null ? r.meant !== "breakcore" : r.meant === g) && (s === undefined || r.song === s)).sort((a, b) => a.seed - b.seed), middle = (x) => { const y = x.filter((z) => z !== null).sort((a, b) => a - b); return y.length ? (y[(y.length - 1) >> 1] + y[y.length >> 1]) / 2 : null; }, row = (x) => `| ${x.join(" | ")} |`, head = (x) => `${row(["", ...x])}\n|---|${x.map(() => "---:").join("|")}|`;
const lines = [];
lines.push("### Breakcore, seed 1 / seed 2");
for (const [what, k, beside, d] of SAYS) lines.push("", `**${what}**`, "", head(SONGS), ...ALL.map((w) => row([w, ...SONGS.map((s) => { const x = own(w, "breakcore", s).map((r) => value(r, k, beside)); return x.every((y) => y === null) ? "–" : x.map((y) => f(y, d)).join(" / "); })])));
lines.push("", "### The other four genres, by genre: the middle of eight songs and two seeds");
for (const [what, k, beside, d] of SAYS) lines.push("", `**${what}**`, "", head(FOUR), ...OURS.map((w) => row([w, ...FOUR.map((g) => f(middle(own(w, g).map((r) => value(r, k, beside))), d))])));
lines.push("", "### The other four genres, by song: lowest to highest of eight takes");
for (const [what, k, beside, d] of SAYS) lines.push("", `**${what}**`, "", head(SONGS), ...OURS.map((w) => row([w, ...SONGS.map((s) => { const x = own(w, null, s).map((r) => value(r, k, beside)).filter((y) => y !== null); return x.length ? `${f(Math.min(...x), d)} to ${f(Math.max(...x), d)}` : "–"; })])));
lines.push("", "### Heard most as the genre it should be, of 16", "", head(GENRES), ...ALL.map((w) => row([w, ...GENRES.map((g) => { const x = own(w, g); return x.length ? x.filter((r) => Object.entries(r.odds).sort((a, b) => b[1] - a[1])[0][0] === g).length : "–"; })])));
lines.push("", "### Where two seeds disagree (seed 1 / seed 2)", "");
for (const [what, k, beside, d, far] of SAYS) for (const w of ALL) {
  const x = SONGS.flatMap((s) => GENRES.flatMap((g) => { const [a, b] = own(w, g, s).map((r) => value(r, k, beside)); return Number.isFinite(a) && Number.isFinite(b) && a !== null && b !== null && Math.abs(a - b) >= far ? [`${s} ${g} ${f(a, d)} / ${f(b, d)}`] : []; }));
  if (x.length) lines.push(`- ${what.replace(/ \(.*/, "")}, ${w}: ${x.join("; ")}`);
}
console.log(lines.join("\n"));
