// A procession on a hanging bridge. Whoever walks is a living player with a pace of his own, and hears only the one before him. Where their feet fall together they sing a chord, and the
// bridge, which hears them all, swings by it: nobody else plays the bass. `ear` is how much each makes good of what he is off: at 1/2 they limp behind one another for ever, at 3/4 they close, one a beat.

const title = "do not walk in step";
/** What the first of them sings, a note a step; and the same with its last bar higher. */
const TUNE = "8, 8, 7, 5, 6, 6, 5, 3,\n  4, 4, 6, 8, 7, 7, 11, 9", HIGH = "8, 8, 7, 5, 6, 6, 5, 3,\n  4, 4, 6, 8, 9, 11, 14, 12";
/** Who walks behind him: what he plays, whom he hears, his own pace, and how far from that one he sings. */
const LINE = { right: ['guitar("cold", { pan: 0.7 })', "lead", "7/6", -2], low: ['guitar("wall")', "right", "5/6", 2], tall: ['guitar("hollow", { pan: -0.3 })', "low", "5/4", 2] };

/** One page; `who` of LINE walks behind the first, `soft` how loud each of them is. */
function page(bars, why, { heat = 0.4, key = "e minor", ear = "0", stride = "1", tune = TUNE, who = [], soft = null, first = 'guitar("lead", { pan: -0.7 })', bridge = false, beat = "", more = "", drop = false } = {}) {
  const level = soft === null ? "" : `.level(${soft})`;
  const code = [`// ${title}
const bpm = 190
const key = "${key}"
const heat = ${heat}
const valley = room({ seconds: 4.2, dark: 0.45 })

const ear = ${ear}, stride = ${stride}
const tune = [${tune}]
function* first() {
  for (let i = 0;; i++) yield [tune[i % 16], stride]
}`];
  if (who.length) code.push(`function* walk(front, own, by) {
  for (let i = 0, pace = own;; i++) {
    const he = ear ? front() : null
    const gap = he ? he.tune.at(-1)[1] : own
    const gone = he ? he.since() : 0
    const late = gone > gap / 2 ? gone - gap : gone
    pace += (gap - pace) / 4
    yield show(Math.round(12 * late), [
      (he && !late ? he.at() : tune[i % 16]) + by,
      Math.round(12 * (pace - ear * late)) / 12])
  }
}`);
  if (bridge) code.push(`function* sway(swing = 0) {
  for (;;) {
    const fell = [lead, right, low, tall]
      .every(x => x.speaks())
    swing += (fell - swing) / 4
    yield show("#".repeat(swing * 10), fell
      ? [(lead.at() - 1) % 7 + 1, stride,
        soft(0.6 + swing * 0.4)]
      : [rest, 1/4])
  }
}`);
  code.push(`const lead = ${first}
  .play(first()).pick()${level}`);
  for (const x of who) { const [make, front, own, by] = LINE[x]; code.push(`const ${x} = ${make}
  .play(walk(() => ${front}, ${own}, ${by})).pick()${level}`); }
  if (bridge) code.push("const bridge = sub808().play(sway())\nconst ropes = bass({ octave: 1 }).play(sway())");
  if (beat) code.push(beat);
  if (more) code.push(more);
  return { bars, why, drop, text: code.join("\n") };
}

const time = (...rows) => ['const time = drums("blast")', ...rows].join("\n  "), snow = time(".ride(n => n % 4 === 0)"), march = time(".kick([0, 6, 8])", ".snare([8])", ".ride(n => n % 4 === 0)", ".room(-40).level(-9)"), crawl = time(".kick([0, 10])", ".snare([8])", ".crash([0])");
const blast = (top) => time(".kick(n => n % 2 === 0)", ".snare(n => n % 2 === 1)", `.${top}(n => n % 4 === 0)`);
const three = ["right", "low", "tall"], verse = { who: three, heat: 0.66, soft: -10, bridge: true, beat: march }, blow = { ...verse, soft: null, heat: 1, ear: "3/4", beat: blast("crash") };
const cry = `const warden = scream("shriek", { octave: 4 })
  .play([[5, 8, bend(-5)], [8, 8, bend(-7)]])`;
const river = `const river = singer("alto", { octave: 4 })
  .play([[5, 8], [3, 8], [4, 8], [2, 8]])
  .means("aches")`;

const commits = [
  page(4, "the first one has the lantern", { soft: -13 }),
  page(4, "the second has longer legs", { who: ["right"], soft: -14 }),
  page(4, "nobody can see his own feet", { who: three, soft: -15, heat: 0.46, beat: snow }),
  page(8, "four of us, and four ways of walking", verse),
  page(7, "each keeps his eyes on the back before him", { ...verse, ear: "1/2" }),
  page(1, "there is a sign, at the bridge", { ...verse, ear: "3/4" }),
  page(8, "do not walk in step", { ...blow, drop: true }),
  page(8, "one cannot help it", { ...blow, tune: HIGH }),
  page(6, "he with the lantern is afraid, and walks faster", { ...blow, stride: "3/4", beat: march, heat: 0.8, soft: -8 }),
  page(6, "somebody reads the sign out", { ...verse, stride: "3/4", heat: 0.7 }),
  page(1, "stand still", { heat: 0.36, soft: -15, more: "lead.stop()\nhush(3)" }),
  page(8, "it hangs by four ropes. one hears each of them", { heat: 0.36, first: "clean()", soft: -5, more: river }),
  page(6, "he waits for us. that is worse", { ...verse, ear: "3/4", stride: "3/2", heat: 0.66, beat: crawl }),
  page(3, "left. left. no, the other left", { ...verse, ear: "1/2", heat: 0.5, soft: -12, beat: snow }),
  page(1, "i said it only so as not to be afraid", { ...verse, ear: "3/4", heat: 0.5, soft: -12, beat: snow }),
  page(8, "left", { ...blow, drop: true, more: cry }),
  page(8, "and it swings with us, and we with it", { ...blow, tune: HIGH, more: cry }),
  page(8, "this is how one should walk", { ...blow, key: "g minor", tune: HIGH }),
  page(4, "the ropes", { ...verse, bridge: false, beat: "", heat: 0.5, soft: -11 }),
  page(4, "three of us", { who: ["right", "low"], heat: 0.42, soft: -13 }),
  page(4, "two", { who: ["right"], heat: 0.38, soft: -14 }),
  page(6, "on the other side there is a sign as well", { heat: 0.34, soft: -15 }),
];

export default {
  title, code: commits[0].text, commits, look: "black metal",
  master: { loud: 1.7, top: 1 },
  house: {
    "drums blast": { level: -3.5, press: 0.1, room: -24 },
    guitar: { level: -5, octave: 3, room: -14, cut: 110 }, "guitar cold": { level: -6, octave: 3, room: -14, cut: 110 }, "guitar wall": { level: -8, octave: 2, room: -18, cut: 80 }, "guitar hollow": { level: -7, octave: 3, room: -14, cut: 100 }, "guitar lead": { level: -6, octave: 3, room: -10, echo: -30 },
    bass: { level: -5, grit: 0.6, duck: { by: "kick", under: 120, much: 0.4 } }, sub808: { level: -3, octave: 1, drive: 1.8, ring: 0.7, duck: { by: "kick", under: 120, much: 0.3 } },
    clean: { level: -4, octave: 3, room: -7, echo: -30 }, singer: { level: -6, room: -6 }, scream: { level: -7, room: -10 },
  },
};
