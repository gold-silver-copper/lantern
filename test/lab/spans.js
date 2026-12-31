// node test/lab/spans.js GENRE [FROM TO [VOICE,VOICE,...]]. By default hear every wobble together, or the bass and tune if there is none.
// Compare the score, not the sound. Ignore human timing and touch. Drops are adjoining bars at heat 0.8 or more.
import { pathToFileURL } from "node:url";
import { perform, write } from "../../music/song.js";
import { Clock, asked, asks } from "../../players/dsp.js";

const different = (points) => points.some((x) => x !== points[0]);
const grid = (starts) => ({ total: starts.length, off4: starts.filter((x) => x % 4).length, off8: starts.filter((x) => x % 8).length });
const trace = (curve, from, to) => Array.from({ length: 5 }, (_, i) => Math.round(100 * asks(curve, from + i * (to - from) / 4)));

/** Lengths in bars. A held note counts once. A changing curve shared by several notes counts from its first sounding part to its last. */
export function spans(made, voices) {
  const score = perform(made, 48000, { flat: true, still: true }), { players, meter, sections, bars } = score, clock = new Clock(score);
  const mouths = players.filter((p) => asked.get(made.players[p].make)?.name === "wobble");
  const names = voices ?? (mouths.length ? mouths : players.filter((p) => ["low", "bass", "sub", "tune", "hook", "lead"].includes(p)));
  if (!names.length || names.some((p) => !players.includes(p))) throw new Error(`choose voices from ${players.join(",")}`);
  // (Where a section has bars of its own a bar is as long as it says: `begins` are the beats they begin on.)
  const begins = sections.some((s) => s.meter) ? [...sections.flatMap((s, i) => Array.from({ length: s.bars }, (_, b) => score.clock[i].beat + b * (s.meter ?? meter))), score.clock.at(-1).beat + score.clock.at(-1).beats] : null;
  const bar = (frame) => {
    const beat = Math.round(clock.at(frame).beat * 96) / 96;
    if (!begins) return beat / meter;
    const k = Math.max(0, Math.min(begins.length - 2, begins.findLastIndex((x) => x <= beat)));
    return k + (beat - begins[k]) / (begins[k + 1] - begins[k]);
  };
  const lines = Array.from({ length: bars }, () => []), gestures = [], starts = new Set();
  for (const who of names) {
    const p = players.indexOf(who), curves = new Map();
    let end = -Infinity;
    for (const e of score.events.filter((e) => e.p === p)) {
      const a = bar(e.f), b = bar(e.f + e.n);
      if (b <= a) continue;
      // A new utterance after a beat of silence, or an attack held for a bar or longer.
      if ((a - end) * meter >= 1 - 1e-6 || b - a >= 1) starts.add(a);
      end = Math.max(end, b);
      gestures.push({ who, what: "note", a, b });
      const how = Object.entries(e.how ?? {}).sort(([x], [y]) => x.localeCompare(y));
      for (const [what, curve] of how) {
        if (!different(curve.points)) continue;
        const key = `${what}/${curve.points}`, last = curves.get(key);
        if (last && curve.from >= last.to && curve.from > 0 && curve.to > curve.from && Math.abs(a - last.b - (curve.from - last.to) * (b - a) / (curve.to - curve.from)) <= 1 / (48 * meter)) {
          last.b = b; last.to = curve.to;
        } else {
          const span = { who, what, a, b, to: curve.to };
          curves.set(key, span); gestures.push(span);
        }
      }
      for (let k = Math.max(0, Math.floor(a)); k < Math.min(b, bars); k++) {
        const x = Math.max(k, a), y = Math.min(k + 1, b), ticks = (at) => Math.round((at - k) * meter * 96);
        const shape = how.map(([what, curve]) => [what, trace(curve, (x - a) / (b - a), (y - a) / (b - a))]);
        lines[k].push([who, ticks(x), ticks(y), x === a, e.midi, e.hit, e.wob, e.tone, e.rate, e.bend, e.slide, shape]);
      }
    }
    for (const s of sections) {
      const moves = { ...s.move?.[who], sweep: s.sweep[who] };
      for (const [what, points] of Object.entries(moves)) {
        if (!points || !different(points)) continue;
        const a = s.bar, b = a + s.bars, active = (i) => lines[i].some(([name]) => name === who);
        const heard = Array.from({ length: s.bars }, (_, i) => i + a).filter(active);
        if (!heard.length) continue;
        gestures.push({ who, what, a: heard[0], b: heard.at(-1) + 1 });
        for (const i of heard) lines[i].push([who, what, trace({ points, from: 0, to: 1 }, (i - a) / (b - a), (i + 1 - a) / (b - a))]);
      }
    }
  }
  const hot = sections.flatMap((s) => s.heat < 0.8 ? [] : Array.from({ length: s.bars }, (_, i) => i + s.bar));
  const signatures = lines.map((line) => line.length && line.map((x) => JSON.stringify(x)).sort().join(";"));
  const repeat = (lag) => {
    const eligible = hot.filter((k, i) => signatures[k] && hot[i - lag] === k - lag);
    return { same: eligible.filter((k) => signatures[k] === signatures[k - lag]).length, total: eligible.length };
  };
  const lengths = gestures.map((g) => ({ ...g, bars: g.b - g.a })).sort((a, b) => b.bars - a.bars);
  const unique = [...new Map(lengths.map((g) => [`${g.who}/${g.a}/${g.b}`, g])).values()];
  return { names, spans: unique, previous: repeat(1), alternate: repeat(2), phrases: grid([...starts]), sections: grid(sections.map((s) => s.bar)) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [genre, from = 1, to = 12, voices] = process.argv.slice(2), { default: song } = await import(`../../songs/${genre}.js`);
  const ratio = (n, d) => `${n}/${d} (${d ? `${Math.round(100 * n / d)}%` : "n/a"})`;
  const repeat = ({ same, total }) => ratio(same, total), away = ({ total, off4, off8 }) => `${off4},${off8} of ${total}`;
  console.log("Longest gestures (bars); active drop bars equal to one/two bars back; starts off 4,8-bar grids (phrases after a beat of rest or held a bar; sections)");
  for (let i = Number(from); i <= Number(to); i++) {
    const seed = `${genre}/${i}`, { names, spans: all, previous, alternate, phrases, sections } = spans(write(song, seed), voices?.split(","));
    const top = all.slice(0, 5).map((s) => `${s.who}.${s.what}:${+s.bars.toFixed(2)}`).join(" ");
    console.log(`${seed} [${names}] ${top || "silent"}; repeat ${repeat(previous)}, ${repeat(alternate)}; phrases ${away(phrases)}; sections ${away(sections)}`);
  }
}
