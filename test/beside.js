// node test/beside.js GENRE FROM TO [BARS] [twins]: songs side by side as a producer would look at them: who plays with what,
// and the first bars where most of them play, note by note. Under them what more than one song has the very same;
// with `twins`, how much songs of one character (twelve, twenty-four ... apart) have in common: what they are built of, and what is sung in them.
import { perform, write } from "../music/song.js";
import { asked } from "../players/dsp.js";

const [genre, from, to, many = 4, twins] = process.argv.slice(2), { default: exported } = await import(`../songs/${genre}.js`);
const NAMES = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"], note = (m) => `${NAMES[((Math.round(m) % 12) + 12) % 12]}${Math.floor(Math.round(m) / 12) - 1}`, same = new Map(), seen = new Map();
const again = (what, text, n) => { const key = `${what}: ${text}`; same.set(key, [...(same.get(key) ?? []), n]); };
for (let n = Number(from); n <= to; n++) {
  const made = write(exported, `${genre}/${n}`), s = perform(made), { meter } = s, step = s.perBeat / 4, who = (e) => s.players[e.p];
  const sounds = (p) => { const it = asked.get(made.players[p].make); return it ? `${it.name}${it.given.filter((x) => typeof x === "string").map((x) => ` ${x}`).join("")}` : "?"; };
  // (The first scene of the first half with the most players in the bars that are shown.)
  const scenes = s.sections.map((x) => ({ ...x, own: s.events.filter((e) => e.f >= x.f - 200 && e.f < x.f + x.n - 200) })).map((x) => ({ ...x, who: [...new Set(x.own.filter((e) => e.f < x.f + (Math.min(many, x.bars) / x.bars) * x.n - 200).map(who))] })), half = scenes.slice(0, Math.max(1, Math.ceil(scenes.length / 2)));
  const at = half.find((x) => x.who.length === Math.max(...half.map((y) => y.who.length)));
  console.log(`\n== ${genre} ${n}: ${made.kind}, ${made.key}, ${made.bpm} bpm, ${meter}/4${made.swing > 0.5 ? ", all of it swung (drums are shown straight)" : ""}; ${s.sections.map((x) => `${x.name.slice(0, 18)} ${x.bars}`).join(", ")}`);
  console.log(`   ${at.who.map((p) => `${p}=${sounds(p)}`).join(", ")}; from "${at.name.slice(0, 40)}", bar ${at.bar + 1}`);
  const pace = at.n / (at.bars * meter * s.perBeat), beat = (e) => (e.f - at.f) / (s.perBeat * pace), bars = Math.min(many, at.bars), all = at.own.filter((e) => beat(e) < bars * meter - 0.05);
  // (Of a tape what is struck on it, where a cut has it.)
  const cut = (e) => { const long = e.n / (s.perBeat * pace), loop = Number(e.tape.beat.len), from = Number(e.from), rate = Number(e.rate ?? 1); return e.tape.beat.events.flatMap((x) => [0, loop].flatMap((more) => { const in_ = (Number(x.at) + more - from) / rate; return x.hit && in_ > -0.01 && in_ < long - 0.01 ? [{ hit: x.hit, vel: (x.vel ?? 1) * (e.vel ?? 1), beat: beat(e) + (e.rev ? long - in_ : in_) }] : []; })); };
  const drummed = [...all.filter((e) => e.hit).map((e) => ({ hit: e.hit, vel: e.vel, beat: beat(e) })), ...all.filter((e) => e.tape).flatMap(cut)], taped = [...new Set(all.filter((e) => e.tape).map((e) => e.tape.kit))].sort();
  if (taped.length) console.log(`   on tape ${taped.join(", ")}`); for (const kit of taped) again("taped", kit, n);
  const hits = [...new Set(drummed.map((e) => e.hit))], face = [];
  for (const hit of hits) { const row = Array(bars * meter * 4).fill("-"); for (const e of drummed) if (e.hit === hit) { const i = Math.max(0, Math.round(e.beat * 4)); if (i < row.length) row[i] = e.vel > 0.8 ? "X" : e.vel > 0.45 ? "x" : "o"; } const text = row.join("").replace(new RegExp(`(.{${meter * 4}})`, "g"), "$1 ").trim(); face.push(`${hit} ${text.toLowerCase()}`); console.log(`   ${hit.padEnd(8)}${text}`); }
  for (const p of at.who) { const own = all.filter((e) => who(e) === p && e.midi !== undefined && !e.hit); if (!own.length) continue; const text = []; let last = -1; for (const e of own) { const b = Math.round(beat(e) * 12) / 12 + 1; if (Math.abs(b - last) < 0.04) text[text.length - 1] += `+${note(e.midi)}`; else text.push(`${Number(b.toFixed(2))}:${note(e.midi)}`); last = b; } console.log(`   ${p.padEnd(8)}${text.join(" ").slice(0, 330)}`); }
  if (face.length) again("drums", face.sort().join(" / "), n);
  // (A rhythm is when somebody plays, not what.)
  const rhythm = (events, f) => [...new Set(events.map((e) => Math.round(f(e) * 4)))].sort((a, b) => a - b).join(" "), [first] = s.sections, began = s.events.filter((e) => e.f < first.f + Math.min(1, 2 / first.bars) * first.n - 200);
  // (Who has the tune there, or the riff: its strokes, and how it goes from note to note.)
  const sings = ["hook", "tune", "first", "riff", "left", "born", "second"].find((p) => at.who.includes(p) && all.some((e) => who(e) === p)), sung = all.filter((e) => who(e) === sings && e.midi !== undefined).sort((a, b) => a.f - b.f);
  seen.set(n, {
    strokes: rhythm(sung, beat), goes: sung.slice(1).map((e, i) => Math.round(e.midi - sung[i].midi)).join(" "),
    drums: face.sort().join("/"), chords: ["bed", "chords", "wall", "wind"].map((p) => rhythm(all.filter((e) => who(e) === p && !e.hit), beat)).join("/"),
    opening: [...new Set(began.map(who))].sort().map((p) => `${p} ${rhythm(began.filter((e) => who(e) === p), (e) => (e.f - first.f) / s.perBeat)}`).join("/"),
    order: scenes.map((x) => `${x.bars}:${[...new Set(s.events.filter((e) => e.f >= x.f - 200 && e.f < x.f + x.n - 200).map(who))].sort().join("+")}`).join(", "), band: Object.keys(made.players).sort().map(sounds).join(", "),
  });
  again("scenes", s.sections.map((x) => x.name.split(":")[0]).join(", "), n); again("band", at.who.map(sounds).sort().join(", "), n);
  for (const p of at.who) again("sound", sounds(p), n);
  again("bpm", String(5 * Math.round(made.bpm / 5)), n); again("kind", made.kind, n);
}
console.log("\n== the same in more than one");
for (const [what, all] of [...same].filter(([, x]) => x.length > 1).sort((a, b) => b[1].length - a[1].length)) console.log(`   ${String(all.length).padStart(3)}  ${what.slice(0, 260)}  (${all.slice(0, 12).join(" ")})`);
if (twins) {
  console.log("\n== twins: of songs so many apart, how many in a hundred have the very same");
  for (const apart of [1, 12, 24, 36, 48, 60, 96, 108, 120]) {
    const pairs = [...seen.keys()].filter((n) => seen.has(n + apart)).map((n) => [n, seen.get(n), seen.get(n + apart)]), whats = ["drums", "chords", "opening", "order", "band"], same = ([, a, b]) => whats.filter((what) => a[what] === b[what] && a[what] !== "");
    if (!pairs.length) continue;
    const alike = pairs.filter((x) => same(x).length > 3), told = pairs.filter(([, a, b]) => a.strokes && b.strokes), percent = (f) => Math.round((100 * told.reduce((sum, [, a, b]) => sum + Number(f(a, b)), 0)) / Math.max(1, told.length));
    const shared = (a, b) => { const [x, y] = [a, b].map((it) => new Set(it.strokes.split(" "))), both = [...x].filter((k) => y.has(k)).length; return both / (x.size + y.size - both); };
    console.log(`   ${String(apart).padStart(3)}: ${whats.map((what) => `${what} ${Math.round((100 * pairs.filter((x) => same(x).includes(what)).length) / pairs.length)}`).join(", ")}; more than three of these ${alike.length} of ${pairs.length}${alike.length ? ` (${alike.slice(0, 12).map(([n]) => `${n}+${apart}`).join(" ")})` : ""}`);
    console.log(`        its tune: the very same rhythm ${percent((a, b) => a.strokes === b.strokes)}, the very same steps ${percent((a, b) => a.goes === b.goes)}, of its strokes in common ${percent(shared)}`);
  }
}
