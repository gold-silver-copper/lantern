// Brass: lips buzzing into a tube that ends in a bell. Who blows, and how a note
// is worked out, is in players/winds.js; here is what is brass about it.
//
// Lips hit each other in every turn of a loud note, and the wave they make grows
// steeper on its way down a long narrow tube until it is nearly a shock (Myers
// and others 2012): so of all that is blown brass brightens the most with force:
// from pp to ff its top gains some 15 dB on its lowest harmonic, as `hard` and
// `push` say. A bell keeps what is long in the tube: the lowest harmonic of a
// trumpet's lowest notes is 20 dB under its strongest.

import { chosen } from "./dsp.js";
import { CAN, ROCKS, curve, wind } from "./winds.js";

/**
 * What a mute does to what the bell lets out, in Hz of a trumpet's and dB: medians over its notes, soft and loud, with it
 * against the same without it (VSCO 2). A straight one stops the lows; a harmon has a hole at 1 kHz and rings over 2.
 */
const MUTES = {
  straight: [[200, 300, 450, 700, 1000, 1500, 2200, 3200, 4700, 14000], [-18, -8, -8, -5, -3, 5, 11, 13, 17, 13]],
  harmon: [[200, 300, 450, 700, 1000, 1500, 2200, 3200, 4700, 7000, 14000], [7, 5, -3, -13, -18, -12, 9, 12, 18, 23, 26]],
};
/** Who blows them has a hand free for the bell, and a growl is heard through it. */
const HAND = {
  open: "the hand or a plunger at the bell: -1 shut, hollow; 1 lifted at who listens, all its top",
  grit: "how much he growls into it",
};
/** What all of them have that a woodwind has not. */
const BRASS = { swell: 0.6, octave: 3, trims: [-1.1, 0.7], cut: 60, can: { ...CAN, ...HAND } };
/**
 * A brass instrument by its name and its row, its bell `size` times a trumpet's. All take `mute` ("straight", "harmon") and
 * `ensemble` (true: four of them); `@stac`, `@flutter`, `@fall` and `~` as the woodwinds.
 */
const brass = (name, { size = 1, ...row }) => ({ mute, ...more } = {}) => {
  const line = mute && chosen(MUTES, mute, "mute");
  const muted = line && { name: `${name} ${mute}`, mute: (hertz) => curve(...line, Math.min(hertz * size, 14000)) };
  // (What a hand leaves rings at 1 kHz on a trumpet half open, lower on a wider bell.)
  return wind(name, { ...BRASS, bell: 1000 / size, ...row, ...muted })(more);
};

// A hand in the bell, and the bell turned away.
export const horn = brass("horn", {
  size: 1.6, low: 55, body: [-27, -21, -13, -2.1, -0.5, 0, -15, -28, -39, -60, -74, -84, -93, -96], hard: [-7.7, -8.2, -6.2, 2.6, 14, 12, 1.7, -8.3], first: [-0.4, 1.1, -0.6, 0.4, -1.3, 0.3], push: [-21, -17, -11, -8.1], air: [-66, -78, -96, -104, -105, -111, -117, -119, -119],
  loud: 20, airy: 22, strays: 0.35, speaks: [0.012, 0.6, 1.6], opens: 0.28, swell: 0.8, scoop: 24, nods: 0.07, lets: 0.05, vibrato: [4.8, 0.012, 3, 0.7], wavers: [0.012, 2.5], glides: 0.011, crosses: 40, room: -11,
});
// Its bell lets out little of its lowest harmonics.
export const trumpet = brass("trumpet", {
  low: 164, body: [-1, 0, -1.6, -4.4, -3.1, -7.6, -21, -36, -54, -75, -85], hard: [-14, -13, -9.8, 0.6, 10, 13, 14], first: [-7.9, -4.6, -3.3, -2, -1.3, 0], push: [-16, -12, -9.3, -6.9], air: [-85, -71, -70, -76, -82, -91, -101, -109, -112],
  loud: 19, airy: 26, strays: 0.12, speaks: [0.013, 0.3, 1.6], opens: 0.32, chiff: 0.42, scoop: 17, nods: 0.06, vibrato: [5.6, 0.04, 6, 0.5], wavers: [0.005, 1.8], octave: 4, cut: 120,
});
// Slurred, it is heard to slide.
export const trombone = brass("trombone", {
  size: 1.7, low: 59, body: [0, -3.1, -3.1, -5.5, -4, -6.4, -13, -26, -38, -52, -64, -75, -87], hard: [-18, -18, -16, -5.9, 13, 21, 15, 9], first: [-9.8, -5.5, -3.8, -1.8, -1.8, -1.2], push: [-18, -16, -13, -8.4], air: [-72, -66, -77, -88, -92, -96, -98, -100, -104],
  loud: 25, airy: 30, strays: 0.18, speaks: [0.021, 0.3, 1.6], opens: 0.45, chiff: 0.56, scoop: 14, nods: 0.05, lets: 0.045, vibrato: [5, 0.02, 9, 0.6], wavers: [0.008, 2], glides: 0.024, crosses: 30, dips: 0.4, wide: [0.05, 55], can: { ...ROCKS, ...HAND },
});
// Twice as much tube again, most of it a cone.
export const tuba = brass("tuba", {
  size: 2.6, low: 32, body: [-51, -34, -16, -9.4, -2.3, 0, -1, -12, -21, -29, -41, -48, -53, -58, -61], hard: [-8.1, -1.5, 7.1, 23, 36, 19, -7.2, -26, -42], first: [20, 10, 7.6, 4.7, 1.7, 0.9], push: [-13, -11, -7.9, -5.8], air: [-60, -76, -90, -98, -101, -102, -105, -109, -114],
  loud: 24, airy: 12, strays: 0.13, speaks: [0.018, 0.35, 1.8], opens: 0.35, scoop: 16, nods: 0.05, lets: 0.05, vibrato: [4.8, 0.01, 3, 0.8], wavers: [0.008, 2], glides: 0.012, crosses: 35, octave: 1, cut: 30,
});
