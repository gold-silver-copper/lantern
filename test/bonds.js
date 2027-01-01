// node test/bonds.js [MANY]: black metal without end, and who hears whom in it. How many songs have each of the bonds; whether those who walk are in step where they should be and out of it
// where they should not, and at which beat of the closing bar they are; how many unlike bars he plays who lives, and for how much of the song he does not only repeat himself.
import { bars, lived, still, within } from "../ghost/endless/pair.js";
import { genre } from "./songs.js";

const { write } = (await genre("black-metal")).endless, all = new Map(), mean = (x) => x.reduce((a, b) => a + b, 0) / (x.length || 1), share = (x) => `${(100 * x).toFixed(0)} %`;
for (let n = 0; n < Number(process.argv[2] ?? 200); n++) {
  const { commits, code, about } = write(n), { bond } = about.cards, o = all.get(bond) ?? all.set(bond, { songs: 0, blow: [], riff: [], closed: {}, unlike: [], alive: [] }).get(bond);
  o.songs++;
  if (!bond || bond === "follow") continue;
  const past = lived(commits.filter((c) => !c.unfinished).map((c) => ({ ...c, text: c.text ?? code }))), meter = Number(/^const meter = ([\d.]+)/m.exec(code)?.[1] ?? 4);
  let bar = 0;
  commits.forEach((c, k) => {
    const where = { from: bar, to: (bar += c.bars), meter }, what = about.what[k], of = (name) => within(past[name] ?? [], where).map((e) => e.from.toFixed(3)), left = of("left");
    if (bond !== "walk" || !["blow", "riff", "crack"].includes(what) || !left.length) return;
    const [right, wall] = [new Set(of("right")), new Set(of("wall"))], step = left.map((t) => right.has(t) && wall.has(t));
    if (what === "crack") { const at = step.lastIndexOf(false) + 1; o.closed[at] = (o.closed[at] ?? 0) + 1; } else o[what].push(step.filter(Boolean).length / step.length);
  });
  const who = { walk: "wall", guess: "right" }[bond] ?? Object.keys(past)[0], where = { from: 0, to: bar, meter }, own = bars(past[who] ?? [], where);
  o.unlike.push(new Set(own.filter(Boolean)).size); o.alive.push(still(past[who] ?? [], where) / bar);
}
for (const [bond, o] of all) {
  console.log(`${bond ?? "nobody lives"}: ${o.songs} songs${o.blow.length ? `; in step in ${share(mean(o.blow))} of a blow (${share(Math.min(...o.blow))} at least), in ${share(mean(o.riff))} of a limp (${share(Math.max(...o.riff))} at most); closed for good at beat ${Object.entries(o.closed).map(([at, many]) => `${at}: ${many}`).join(", ")}` : ""}${o.unlike.length ? `; ${mean(o.unlike).toFixed(0)} unlike bars (${Math.min(...o.unlike)} at least), alive for ${share(mean(o.alive))} of the song (${share(Math.min(...o.alive))} at least)` : ""}`);
  if (o.blow.some((x) => x < 0.9)) process.exitCode = 1;
}
