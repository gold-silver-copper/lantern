// Brass: lips buzzing into a tube that ends in a bell. Who blows, and how a note
// is worked out, is in players/winds.js; here is what is brass about it.
//
// Lips hit each other in every turn of a loud note, and the wave they make grows
// steeper on its way down a long narrow tube until it is nearly a shock
// (Myers and others 2012): so of all that is blown brass brightens the most
// with force: from pp to ff its top gains some 15 dB on its lowest harmonic, as
// `hard` and `push` say. A bell keeps what is long in the tube: the lowest
// harmonic of a trumpet's lowest notes is 20 dB under its strongest.

import { clamp, player } from "./dsp.js";
import { blown, PLAIN } from "./winds.js";

/**
 * What a mute does to what the bell lets out, in dB at so many Hz of a trumpet's: medians over its notes, soft and loud,
 * with it against the same without it (VSCO 2). A straight one stops the lows; a harmon has a hole at 1 kHz and rings over 2.
 */
const MUTES = {
  straight: [[200, -18], [300, -8], [450, -8], [700, -5], [1000, -3], [1500, 5], [2200, 11], [3200, 13], [4700, 17], [14000, 13]],
  harmon: [[200, 7], [300, 5], [450, -3], [700, -13], [1000, -18], [1500, -12], [2200, 9], [3200, 12], [4700, 18], [7000, 23], [14000, 26]],
};
/** The mute for a bell `size` times a trumpet's. */
const muting = (name, size) => {
  const line = MUTES[name];
  if (!line) throw new RangeError(`no mute "${name}" (there are ${Object.keys(MUTES).join(", ")})`);
  return (hertz) => {
    const f = clamp(hertz * size, 200, 13999);
    let i = 0;
    while (f >= line[i + 1][0]) i++;
    const [[a, x], [b, y]] = [line[i], line[i + 1]];
    return x + ((y - x) * Math.log(f / a)) / Math.log(b / a);
  };
};

const KINDS = {
  // A hand in the bell, and the bell turned away.
  horn: { name: "horn", rests: 0.006, size: 1.6, low: 55, step: 0.667, body: [-27, -21, -13, -2.1, -0.5, 0, -15, -28, -39, -60, -74, -84, -93, -96], hard: [-7.7, -8.2, -6.2, 2.6, 14, 12, 1.7, -8.3], first: [-0.4, 1.1, -0.6, 0.4, -1.3, 0.3], push: [-21, -17, -11, -8.1], air: [-66, -78, -96, -104, -105, -111, -117, -119, -119],
    catches: 0.1, lost: 0.45, loud: 20, airy: 22, strays: 0.35, speaks: [0.012, 0.6, 1.6], opens: 0.28, swell: 0.8, tongue: 0.6, scoop: 24, nods: 0.07, chiff: 0.6, lets: 0.05, vibrato: [4.8, 0.012, 3, 0.7], wavers: [0.012, 2.5], glides: 0.011, crosses: 40, dips: 0.3 },
  // Its bell lets out little of its lowest harmonics.
  trumpet: { name: "trumpet", rests: 0.012, size: 1, low: 164, step: 0.667, body: [-1, 0, -1.6, -4.4, -3.1, -7.6, -21, -36, -54, -75, -85], hard: [-14, -13, -9.8, 0.6, 10, 13, 14], first: [-7.9, -4.6, -3.3, -2, -1.3, 0], push: [-16, -12, -9.3, -6.9], air: [-85, -71, -70, -76, -82, -91, -101, -109, -112],
    catches: 0.07, lost: 0.3, loud: 19, airy: 26, strays: 0.12, speaks: [0.013, 0.3, 1.6], opens: 0.32, swell: 0.6, tongue: 0.7, scoop: 17, nods: 0.06, chiff: 0.6, lets: 0.035, vibrato: [5.6, 0.04, 6, 0.5], wavers: [0.005, 1.8], glides: 0.006, crosses: 60, dips: 0.3 },
  // Slurred, it is heard to slide.
  trombone: { name: "trombone", rests: 0.04, size: 1.7, low: 59, step: 0.667, body: [0, -3.1, -3.1, -5.5, -4, -6.4, -13, -26, -38, -52, -64, -75, -87], hard: [-18, -18, -16, -5.9, 13, 21, 15, 9], first: [-9.8, -5.5, -3.8, -1.8, -1.8, -1.2], push: [-18, -16, -13, -8.4], air: [-72, -66, -77, -88, -92, -96, -98, -100, -104],
    rings: 10, loud: 25, airy: 30, strays: 0.18, speaks: [0.021, 0.3, 1.6], opens: 0.45, swell: 0.6, tongue: 0.7, scoop: 14, nods: 0.05, chiff: 0.8, lets: 0.045, vibrato: [5, 0.02, 9, 0.6], wavers: [0.008, 2], glides: 0.024, crosses: 30, dips: 0.4 },
  // Twice as much tube again, most of it a cone.
  tuba: { name: "tuba", rests: 0.044, size: 2.6, low: 32, step: 0.667, body: [-51, -34, -16, -9.4, -2.3, 0, -1, -12, -21, -29, -41, -48, -53, -58, -61], hard: [-8.1, -1.5, 7.1, 23, 36, 19, -7.2, -26, -42], first: [20, 10, 7.6, 4.7, 1.7, 0.9], push: [-13, -11, -7.9, -5.8], air: [-60, -76, -90, -98, -101, -102, -105, -109, -114],
    catches: 0.09, lost: 0.35, loud: 24, airy: 12, strays: 0.13, speaks: [0.018, 0.35, 1.8], opens: 0.35, swell: 0.6, tongue: 0.6, scoop: 16, nods: 0.05, chiff: 0.6, lets: 0.05, vibrato: [4.8, 0.01, 3, 0.8], wavers: [0.008, 2], glides: 0.012, crosses: 35, dips: 0.3 },
};
for (const k of Object.values(KINDS)) Object.assign(k, { ...PLAIN, ...k });

const brass = (name, own) => ({ ensemble, mute, ...strip } = {}) => player(blown(KINDS[name], { ensemble, mute: mute ? muting(mute, KINDS[name].size) : null, muted: mute || "" }), { octave: 3, level: -5, trim: ensemble ? 0.7 : -1.1, room: -14, cut: 60, ...own, ...strip });
/** All take `mute` ("straight", "harmon") and `ensemble` (true: four of them); `@stac`, `@flutter`, `@fall` and `~` as the woodwinds. */
export const horn = brass("horn", { room: -11 });
export const trumpet = brass("trumpet", { octave: 4, cut: 120 });
export const trombone = brass("trombone");
export const tuba = brass("tuba", { octave: 1, cut: 30 });
