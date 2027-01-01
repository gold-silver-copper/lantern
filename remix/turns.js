// How a remix gets from one thing to the next. There are many ways to wind up to a drop, to come into it
// and to go through it, and a bag deals them: none comes again before all the others have been, so no
// two drops of a song are alike. Time is in sixteenths from the bar a way begins at.

const evenly = (n, f, span = 4) => Array.from({ length: n }, (_, k) => ({ at: (k * span) / n, len: span / n, ...f(k, n) }));
/** What is wound up is never struck in its last beat: a blow needs a hole before it. */
const HELD = 60;
const back = (d, bar, from = 44) => d.strike(bar, [{ at: from, len: HELD - from, hit: "crash", rev: true, vel: 0.8, kit: "far" }]);

/** Four bars up to a drop. `phrase` is what the drop begins with, `gain` its loudness, `per` a beat of ours in beats of the track. */
export const RISES = {
  // The hook in halves, and halves of those, over a roll.
  halves(d, { bar, phrase, gain, per }) {
    const words = [], from = phrase.beat;
    [[4], [2, 2], [1, 1, 1, 1], [0.5, 0.5, 0.5, 0.5, 0.25, 0.25, 0.25, 0.25]].forEach((turns, b) => { let t = 16 * b; for (const long of turns) { for (let k = 0; k < long; k++) words.push({ at: t + 4 * k, len: 4 * Math.min(1, long), kind: long >= 1 ? "flow" : "chop", from: from + k * per, semis: long < 0.5 ? 5 : 0, gain: long < 1 ? 0.85 : 1 }); t += 4 * long; } });
    d.say(bar, words, { gain, room: 0.14, tone: 0.4 });
    d.sweeps.push({ bus: "source", bar, bars: 4, high: [60, 900] }, { bus: "drums", bar, bars: 4, high: [30, 420] });
    d.roll(bar, [1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 8, 0], { climb: d.rand.pick(5, 7, 12) });
    d.say(bar, [{ at: HELD, len: 1.5, kind: "chop", from: from + 15 * per, echo: 0.4 }], { gain: 0.9 * gain, tone: 0 });
    back(d, bar);
  },
  // A door shuts on all of it while it goes on. Then a voice, with nobody else in the room.
  shuts(d, { bar, phrase, gain, per }) {
    d.say(bar, evenly(12, (b) => ({ kind: "flow", from: phrase.beat + b * per }), 48), { gain, room: 0.1, tone: 0.3 });
    d.cutsOf(bar, Array.from({ length: 12 }, (_, b) => ({ at: 4 * b, len: 4, cell: (4 * b) % 32 })), { gain: 0.8 });
    d.sweeps.push({ bus: "source", bar, bars: 3, low: [14000, 240] }, { bus: "drums", bar, bars: 3, low: [16000, 200] });
    // (The band is far behind him; where nobody leads it is all there is.)
    for (const [voice, much] of [["lead", 1.4], ["bed", 0.45]]) d.say(bar, evenly(3, (b) => ({ kind: "flow", from: phrase.beat + (12 + b) * per, voice }), 12).map((w) => ({ ...w, at: 48 + w.at })), { gain: much * gain, room: 0.3, echo: 0.3 });
  },
  // A record that is brought up to its speed by hand.
  spins(d, { bar, phrase, gain, per }) {
    d.say(bar, [0, 1, 2, 3].map((b) => ({ at: 16 * b, len: b < 3 ? 16 : 12, kind: "chop", from: phrase.beat + 4 * b * per, semis: 4 * b - 14, glide: 2 ** (4 / 12) })), { gain: 1.1 * gain, room: 0.12, tone: 0.2 });
    d.strike(bar, [0, 8, 16, 24, 32, 36, 40, 44, 48, 50, 52, 54, 56, 57, 58, 59].map((at) => ({ at, hit: "kick", vel: 0.5 + at / 130, kit: "far" })));
    d.sweeps.push({ bus: "source", bar, bars: 4, high: [40, 500] });
  },
  // One stroke of the track, drilled: in threes, in fours, in sixes, in eights.
  drills(d, { bar, phrase, gain, per }) {
    const times = [3, 3, 3, 3, 4, 4, 4, 4, 6, 6, 6, 6, 8, 8, 12, 0], lift = d.rand.pick(0, 7, 12);
    times.forEach((n, b) => d.say(bar, evenly(n, (k) => ({ kind: "chop", from: phrase.beat + (b < 8 ? 0 : 4 * per), semis: (lift * b) / 14, gain: 0.45 + 0.55 * ((b + k / n) / 15), pan: k % 2 ? 0.35 : -0.35 })).map((w) => ({ ...w, at: 4 * b + w.at })), { gain, room: 0.08, tone: 0 }));
    d.strike(bar, [4, 12, 20, 28, 36, 44, 52].map((at, i) => ({ at, hit: "snare", vel: 0.5 + 0.07 * i })));
    d.sweeps.push({ bus: "source", bar, bars: 4, high: [1200, 60] });
    back(d, bar, 52);
  },
  // It goes along as if nothing were the matter. Then somebody stops the record, and one waits.
  brakes(d, { bar, phrase, gain, per }) {
    d.say(bar, evenly(8, (b) => ({ kind: "flow", from: phrase.beat + b * per }), 32), { gain, room: 0.08, tone: 0.6 });
    d.cutsOf(bar, Array.from({ length: 8 }, (_, b) => ({ at: 4 * b, len: 4, cell: 4 * b })), { near: 1 });
    d.say(bar, [{ at: 32, len: 14, kind: "chop", from: phrase.beat + 8 * per, glide: 0.07 }], { gain: 1.1 * gain, room: 0.2, tone: 0 });
    d.strike(bar, [{ at: 32, hit: "crash", vel: 0.7 }, { at: 48, hit: "kick", vel: 1, kit: "far" }]);
    d.say(bar, [{ at: 54, len: 9.5, kind: "chop", from: phrase.beat, rev: true, voice: "lead" }], { gain: 1.4 * gain, room: 0.5 });
  },
  // The drummer alone, faster and higher; the track only shouts where a bar begins.
  runs(d, { bar, phrase, gain, per }) {
    const { hands, feet } = d.partsOf(1), pick = (all) => d.rand.pick(all);
    [2, 2, 2, 3, 2, 4, 3, 4, 4, 3, 4, 6, 6, 6, 8, 0].forEach((n, b) => { const cell = pick(b % 2 ? hands : feet), other = pick(b % 2 ? feet : hands); d.cutsOf(bar, evenly(n, (k) => ({ cell: k % 3 === 2 ? other : cell, semis: (10 * b) / 15, gain: 0.65 + 0.35 * (b / 15) })).map((c) => ({ ...c, at: 4 * b + c.at })), { tape: 1 }); if (n) d.strike(bar, [{ at: 4 * b, hit: b % 2 ? "snare" : "kick", vel: 0.55 + b / 40 }]); });
    d.say(bar, [0, 16, 32, 40, 48, 52, 56].map((at, i) => ({ at, len: 2.5, kind: "chop", from: phrase.beat + 4 * (i % 4) * per, echo: 0.35 })), { gain: 1.1 * gain, room: 0.15, tone: 0.4 });
  },
  // A step up every half bar, in its own key, and a machine that claps for it.
  climbs(d, { bar, phrase, gain, per }) {
    const steps = [0, ...d.leaps(d.roots(phrase)[0]).filter((s) => s > 0).sort((a, b) => a - b)], up = Array.from({ length: 8 }, (_, k) => steps[Math.min(steps.length - 1, Math.round((k * (steps.length - 1)) / 7))]);
    d.say(bar, up.map((semis, k) => ({ at: 8 * k, len: k < 7 ? 8 : 4, kind: "chop", from: phrase.beat + (k % 2) * 2 * per, semis })), { gain, room: 0.16, tone: 0.5, echo: 0.1 });
    d.strike(bar, [4, 12, 20, 28, 32, 36, 40, 44, 46, 48, 50, 52, 54, 55, 56, 57, 58, 59].map((at) => ({ at, hit: "clap", vel: 0.45 + at / 120, kit: "trap" })));
    d.sweeps.push({ bus: "source", bar, bars: 4, high: [80, 700] });
    back(d, bar);
  },
  // Nothing is struck at all. A voice is drawn out until there is only its room.
  waits(d, { bar, phrase, gain, per }) {
    d.say(bar, evenly(15, (b) => ({ kind: "flow", from: phrase.beat + (b * per) / 2, pace: 0.5, voice: "lead" }), 60), { gain: 1.4 * gain, room: 0.45, echo: 0.35 });
    d.say(bar, evenly(12, (b) => ({ kind: "flow", from: phrase.beat + (b * per) / 2, pace: 0.5, voice: "bed", semis: -12 }), 48), { gain: 0.8 * gain, room: 0.3, tone: 1 });
    d.sweeps.push({ bus: "source", bar, bars: 4, high: [40, 420] });
    back(d, bar, 28);
  },
};

/** How a drop is come into: what is struck first. Each says from which sixteenth on everybody else may play (`from`), and what becomes of the `drums` of its first four bars. */
export const ENTRIES = {
  // Everybody at once, and a second drum from a larger room.
  blow(d, bar, drums) { d.strike(bar, [{ at: 0, hit: "crash", vel: 0.9 }, { at: 0, hit: "kick", vel: 1, kit: "far" }, { at: 0, hit: "china", vel: 0.8, kit: "far" }]); return { from: 0, drums }; },
  // The track alone for two beats more than anybody can stand.
  late(d, bar, drums) { d.strike(bar, [{ at: 8, hit: "kick", vel: 1, kit: "far" }, { at: 8, hit: "crash", vel: 1 }]); return { from: 8, drums: drums.map((x, b) => (b < 2 ? { ...x, cuts: [] } : x)) }; },
  // Four shots, and then the break.
  shots(d, bar, drums) { d.strike(bar, [0, 1.5, 3].flatMap((at) => [{ at, hit: "kick", vel: 1 }, { at, hit: "china", vel: 0.7 }])); return { from: 4, drums: drums.map((x, b) => (b ? x : { ...x, cuts: [] })) }; },
  // It stumbles in over its own first stroke.
  trips(d, bar, drums) { d.strike(bar, [{ at: 4, hit: "crash", vel: 0.85 }]); return { from: 4, drums: drums.map((x, b) => (b ? x : { ...x, cuts: evenly(6, (k) => ({ cell: 0, gain: 0.6 + k / 15 })) })) }; },
  // No cymbal and no warning: it is simply there.
  there(d, bar, drums) { d.strike(bar, [{ at: 0, hit: "kick", vel: 1, kit: "far" }]); return { from: 0, drums }; },
};

/**
 * How four bars of a drop go: how far in front the strokes of its break are played again (`near`),
 * whose `low` it is, and what comes with it. Where it `chants`, whoever leads is cut into words. `hands` says that the hands stay on two and four.
 */
export const MOODS = {
  // The break as it was cut, with everything behind it.
  full: { near: 1, low: "reese", hands: true },
  // Hardly touched, rolling, with an 808 under it.
  rolling: { near: 0.4, low: "808", eases: 0.35, hands: true },
  // A foot on every beat, and his own words for an instrument.
  stomps: { near: 0.75, low: "reese", chants: true, feet: [0, 4, 8, 12], hands: true },
  // A machine sits in.
  machine: { near: 0.6, low: "808", hats: true, hands: true },
  // Torn as far as it goes; the bass keeps out of it.
  torn: { near: 1, low: null, eases: -0.35, plate: true, chants: true },
  // As many feet as a machine gun has.
  blasts: { near: 1, low: "reese", feet: [0, 2, 4, 6, 8, 10, 12, 14], eases: -0.2 },
};
