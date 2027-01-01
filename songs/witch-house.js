// Witch house: one great kick, a room to drown in.
import endless from "../ghost/endless/witch-house.js";
import { genre } from "../ghost/song.js";
import number from "./witch-house/number.js";
import lake from "./witch-house/lake.js";
import orchard from "./witch-house/orchard.js";

export default genre("witch house", [number, lake, orchard], {
  endless,
  master: { loud: 2.3, top: 0 },
  house: {
    drums: { level: -3, press: 0.1, room: -18 }, "drums tight": { level: -7.5, press: 0, room: -20 }, "drums gabber": { level: -5, press: 0, room: -18 }, "drums machine": { press: 0.2, room: -16 },
    sub808: { level: -4, duck: 0.8 }, reese: { level: -6, duck: 0.85 }, wobble: { level: -5, duck: 0.8 },
    supersaw: { level: -9, octave: 4, detune: 0.65, open: 3850, attack: 0.05, release: 0.4, duck: 0.65, cut: 160, room: -12 },
    "bell glass": { level: -5, octave: 5, room: -7, echo: -14 }, "bell dark": { level: -5, octave: 4, room: -8, echo: -14 },
    voice: { level: -3, room: -8, echo: -14 }, strings: { level: -3, octave: 3, room: -7 }, flute: { level: -1.5, room: -7, echo: -12 },
    lead: { level: -4, open: 3000, drive: 1, room: -10, echo: -12, duck: 0.45 }, witch: { level: -3 }, vibraphone: { level: 0, room: -7, echo: -12 }, musicbox: { level: -4, room: -8, echo: -12 },
    singer: { level: -6, room: -6, echo: -14, duck: 0.3 }, pluck: { level: -7, room: -10, echo: -12 }, scream: { level: -11, room: -5, echo: -8 }, piano: { level: -3, room: -9, echo: -15 },
    tonewheels: { level: -4, room: -10, duck: 0.3 }, theremin: { level: -4, room: -8, echo: -12, duck: 0.2 }, epiano: { level: -3, room: -8, echo: -18 },
  },
});
