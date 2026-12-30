// Where songs rub: node test/lab-rubs.js FROM TO. (To be deleted.)
import { perform, write } from "../music/song.js";
import dubstep from "../songs/dubstep.js";
const [from, to] = process.argv.slice(2).map(Number), total = new Map();
for (let n = from; n <= to; n++) {
  const s = perform(write(dubstep, `dubstep/${n}`)), all = s.events.filter((e) => e.midi !== undefined && e.n > s.rate / 20), sum = all.reduce((x, e) => x + e.n, 0), found = new Map();
  all.forEach((a, i) => { for (let k = i + 1; k < all.length && all[k].f < a.f + a.n; k++) {
    const b = all[k], both = Math.min(a.f + a.n, b.f + b.n) - b.f;
    if (both <= s.rate / 4 || ![1, 11, 13].includes(Math.round(Math.abs(a.midi - b.midi)))) continue;
    const x = s.sections.findLast((x) => x.f <= b.f), who = [a, b].map((e) => (/^(low|tune|line|bed)$/.test(s.players[e.p]) ? s.players[e.p] : "mouth")).sort().join("+"), at = `${x.name}: ${who}`;
    found.set(at, (found.get(at) ?? 0) + (100 * both) / sum); total.set(`${s.kind} ${at}`, (total.get(`${s.kind} ${at}`) ?? 0) + (100 * both) / sum);
  } });
  console.log(`${s.kind} ${n} (${s.key}): ${[...found.values()].reduce((a, b) => a + b, 0).toFixed(1)} %  ${[...found].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([at, x]) => `${at} ${x.toFixed(1)}`).join("; ")}`);
}
console.log([...total].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([at, x]) => `${x.toFixed(1)} ${at}`).join("\n"));
