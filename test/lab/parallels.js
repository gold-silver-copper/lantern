// node test/lab/parallels.js [FROM TO]: where baroque's voices go in parallel fifths or octaves: in which kind, which scene, which bar of it, who with whom and from what to what.
import { parallels, sounding } from "../../music/counterpoint.js";
import { perform, write } from "../../music/song.js";
import baroque from "../../songs/baroque.js";

const [from = 1, to = 100] = process.argv.slice(2).map(Number), NAMES = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"], note = (m) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`, tally = new Map();
const count = (what) => tally.set(what, (tally.get(what) ?? 0) + 1);
let songs = 0;
for (let n = from; n <= to; n++) {
  const s = perform(write(baroque, `baroque/${n}`));
  if (s.kind === "concerto") continue;
  songs++; count(`songs: ${s.kind}`);
  const beat = (f) => { let b = 0; while (b + 1 < s.at.length - 1 && s.at[b + 1] <= f + 400) b++; return Math.round(12 * s.meter * (b + (f - s.at[b]) / (s.at[b + 1] - s.at[b]))) / 12; };
  const lines = s.players.map((_, p) => s.events.filter((e) => e.p === p).map((e) => ({ at: beat(e.f), long: beat(e.f + e.n) - beat(e.f), midi: Math.round(e.midi) })));
  lines.forEach((a, i) => lines.slice(i + 1).forEach((b, k) => {
    for (const t of parallels(a, b)) {
      const scene = s.sections.findLast((x) => x.bar * s.meter <= t + 1e-6), inside = t - scene.bar * s.meter, at = (line, x) => { const e = sounding(line, x); return e ? note(e.midi) : "-"; };
      const before = Math.max(...[...a, ...b].map((e) => e.at).filter((x) => x < t - 1e-6)), apart = Math.abs(sounding(a, t).midi - sounding(b, t).midi) % 12, name = scene.name.replace(/, in .*$| in [a-g][b#]? (maj|min).*$/, "");
      const seam = inside < 1e-6 ? "over a seam" : inside < s.meter ? "in its first bar" : scene.bars * s.meter - inside <= s.meter ? "in its last bar" : "within", who = `${s.players[i]}+${s.players[i + 1 + k]}`, long = Math.max(sounding(a, t).long, sounding(b, t).long);
      for (const what of [`where: ${seam}`, `kind: ${s.kind}`, `who: ${s.kind} ${who}`, `scene: ${s.kind}, ${name}`, `what: ${apart ? "fifths" : "octaves"}`, `step: ${Math.abs(sounding(a, t).midi - sounding(a, before).midi) <= 2 ? "by step" : "by leap"}`, `beat: ${Math.abs(t - Math.round(t)) < 1e-6 ? "on a beat" : "off the beat"}`]) count(what);
      console.log(`${s.kind} ${n}, "${scene.name.slice(0, 40)}", beat ${(inside + 1).toFixed(2)} of ${scene.bars * s.meter}, ${seam}: ${who}: ${at(a, before)}/${at(b, before)} to ${at(a, t)}/${at(b, t)}, ${long.toFixed(2)} long`);
    }
  }));
}
console.log(`\n== ${songs} songs`);
for (const [what, many] of [...tally].sort((a, b) => a[0].split(":")[0].localeCompare(b[0].split(":")[0]) || b[1] - a[1])) console.log(`   ${String(many).padStart(3)}  ${what}`);
