// What can be done to a tape with a knife, a hand and a motor. Each trick is four bars long and does one thing to
// the track and to the break at once, so that both go up the same stair and stumble over the same step. The
// first bar is left as it was: who does not know what was there cannot hear what became of it.
//
// A trick is given `place(step)`, where the track is in that sixteenth of the four bars, `scale`, semitones of its key from the
// root up, and `rand`; and gives `words` of the track and `cuts` of the break. Of a cut `cell` is a place on two bars of tape.

/** The same knife for both: pieces `{ at, len, from, ... }`, `from` a sixteenth of the four bars. */
const both = (place, pieces) => ({ words: pieces.map(({ from, ...e }) => ({ kind: "chop", ...e, from: place(from) })), cuts: pieces.map(({ from, pan, ...e }) => ({ ...e, cell: from % 32 })) });
/** Pieces one after another, of these lengths; `f` says what each is, from its number and where it begins. */
function laid(from, lengths, f) { let at = from; return lengths.map((len, i) => { const e = { at, len, ...f(i, at) }; at += len; return e; }); }
const bars = (f) => [1, 2, 3].flatMap(f);
const straight = (bar) => [0, 1, 2, 3].map((b) => ({ at: 16 * bar + 4 * b, len: 4, cell: (16 * bar + 4 * b) % 32 }));

export const TRICKS = {
  // One word up the stair of its key, then down, then up at a run; and the snare goes with it.
  stairs({ place, scale }) {
    const words = bars((b) => laid(16 * b, b < 3 ? Array(8).fill(2) : Array(16).fill(1), (i) => ({ kind: "chop", from: place(16 * b + (b < 3 ? 8 * (i >> 2) : 0)), semis: scale[b === 1 ? i : b === 2 ? 7 - i : i >> 1], pan: i % 2 ? 0.25 : -0.25 })));
    return { words, cuts: [...straight(1), ...laid(32, Array(8).fill(2), (i) => ({ cell: i % 2 ? 4 : 8 * (i >> 2), semis: scale[7 - i] / 2 })), ...laid(48, Array(16).fill(1), (i) => ({ cell: i % 4 === 2 ? 0 : 4, semis: scale[i >> 1] / 2, gain: 0.7 + i / 50 }))] };
  },
  // It falls over its own feet: threes against the four, and each step takes back a little of the last.
  staggers({ place, rand }) {
    const gaits = rand.shuffle([[3, 3, 2, 3, 3, 2], [3, 3, 3, 3, 2, 2], [1.5, 1.5, 3, 2, 3, 3, 2], [3, 1, 3, 1, 3, 1, 2, 2]]);
    return both(place, bars((b) => laid(16 * b, gaits[b - 1], (i) => ({ from: 16 * b + 2 * i, gain: i % 2 ? 0.85 : 1 }))));
  },
  // Said, and unsaid: two beats, and the same two beats the wrong way round. At last a whole bar is drawn back.
  mirrors({ place }) {
    return both(place, [...laid(16, [8, 8], (i) => ({ from: 16, rev: !!i })), ...laid(32, [4, 4, 4, 4], (i) => ({ from: 32 + 8 * (i >> 1), rev: i % 2 === 1 })), { at: 48, len: 16, from: 48, rev: true }]);
  },
  // A thumb on the reel: it drags, is let go, and is spun up past where it was.
  thumbs({ place }) {
    return both(place, [...laid(16, [8, 4, 4], (i) => [{ from: 16 }, { from: 24, glide: 0.5 }, { from: 28, semis: -12, glide: 2 }][i]), ...laid(32, [4, 4, 4, 4], (i) => (i % 2 ? { from: 36 + 8 * (i >> 1), semis: -12, glide: 2 } : { from: 32 + 8 * (i >> 1), glide: 0.5 })), ...laid(48, [10, 6], (i) => (i ? { from: 58, semis: -22, glide: 3.6 } : { from: 48, glide: 0.28 }))]);
  },
  // Closer and closer to one moment, until it is a tone; and out again somewhere else.
  zooms({ place, rand }) {
    const near = [4, 4, 3, 2, 1, 1, 0.5, 0.5], hum = Array(16).fill(0.25), at = rand.pick(0, 4, 8);
    return both(place, [...laid(16, near, (i) => ({ from: 16 + at, gain: 0.8 + i / 40 })), ...laid(32, [...near].reverse(), (i) => ({ from: 40 + (at % 8), gain: 1 - i / 40 })), ...laid(48, [3, 3, 2, 2, 1, 1], () => ({ from: 48 })), ...laid(60, hum, (i) => ({ from: 48, semis: i / 2, gain: 0.55 + i / 40 }))]);
  },
  // Two bars cut into eighths and dealt again; the hands stay where they were. What was dealt is said twice, so that it can be learnt.
  deals({ place, rand }) {
    const free = [1, 3, 4, 5, 7], put = rand.shuffle(free), order = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (free.includes(i) ? put[free.indexOf(i)] : i)), turned = rand.pick(free), other = rand.shuffle(order);
    return both(place, bars((b) => laid(16 * b, Array(8).fill(2), (i) => ({ from: 16 * (b < 3 ? 1 : 3) + 2 * (b < 3 ? order : other)[i], rev: i === turned }))));
  },
  // The track in threes over a break that will have none of it.
  threes({ place }) {
    return { words: bars((b) => laid(16 * b, b < 3 ? Array(6).fill(8 / 3) : Array(12).fill(4 / 3), (i) => ({ kind: "chop", from: place(16 * b + 4 * Math.floor(b < 3 ? i / 2 : i / 3)), semis: i % 3 === 2 ? 12 : 0, gain: i % 3 ? 0.8 : 1, pan: ((i % 3) - 1) / 3 }))), cuts: bars(straight) };
  },
  // Everything at twice its pace and an octave up, for as long as there is tape; then one stroke of it, drilled.
  sprints({ place }) {
    return both(place, [...laid(16, [4, 4, 4, 4], (i) => ({ from: 16 + (8 * i) % 16, semis: 12 })), ...laid(32, [4, 4, 4, 4], (i) => ({ from: 32 + (8 * i) % 16, semis: 12, rev: i === 3 })), ...laid(48, [4, 4], (i) => ({ from: 48 + 8 * i, semis: 12 })), ...laid(56, Array(16).fill(0.5), (i) => ({ from: 52, semis: 12 - i / 2, gain: 0.6 + i / 40 }))]);
  },
};
/** What each is called while it is heard. */
export const CALLED = { stairs: "Up the stairs", staggers: "Over its own feet", mirrors: "There and back", thumbs: "Thumb on the reel", zooms: "Closer, closer", deals: "Dealt anew", threes: "Three against four", sprints: "At a run" };
/** The first bar of a trick, as it was. */
export const asItWas = ({ place }) => ({ words: [0, 1, 2, 3].map((b) => ({ at: 4 * b, len: 4, kind: "flow", from: place(4 * b) })), cuts: straight(0) });
