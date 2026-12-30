// Bars of whole drop and their share, song by song, there and here: node test/lab-share.js OTHER FROM TO. (To be deleted.)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const [other, from, to] = process.argv.slice(2), kinds = new Map();
async function told(root, n) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), [{ write, perform }, file] = await Promise.all([load("music/song.js"), load("songs/dubstep.js")]);
  const song = write(file.default, `dubstep/${n}`), s = perform(song), drops = s.sections.filter((x) => {
    const own = s.events.filter((e) => e.f >= x.f && e.f < x.f + x.n), who = new Set(own.map((e) => s.players[e.p]));
    return x.bars === 8 && who.has("low") && [/kick/, /snare/, /hat|open|ride/].every((h) => own.some((e) => h.test(e.hit ?? ""))) && [...who].filter((p) => song.players[p].duck === 0.55).length > 1;
  });
  return { kind: s.kind, same: `${s.key} ${s.bpm} ${s.title}`, bars: 8 * drops.length, share: (8 * drops.length) / s.bars, first: (drops[0]?.bar ?? -1) + 1 };
}
for (let n = Number(from); n <= Number(to); n++) {
  const [a, b] = [await told(other, n), await told(".", n)];
  if (!kinds.has(b.kind)) kinds.set(b.kind, []);
  kinds.get(b.kind).push([a, b]);
  console.log(`${b.kind} ${n}: ${a.bars} bars, ${a.share.toFixed(2)}, first ${a.first} | now ${b.bars}, ${b.share.toFixed(2)}, first ${b.first}${b.share < a.share - 0.005 ? "  LESS" : ""}${a.same !== b.same ? `  ANOTHER SONG: ${a.same} | ${b.same}` : ""}`);
}
for (const [kind, all] of kinds) { const of = (i) => { const x = all.map((p) => p[i].share); return `${Math.min(...x).toFixed(2)} to ${Math.max(...x).toFixed(2)}, mean ${(x.reduce((a, b) => a + b, 0) / x.length).toFixed(2)}`; }; console.log(`${kind}: ${of(0)} | now ${of(1)}`); }
