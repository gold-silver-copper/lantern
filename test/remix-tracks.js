// Tracks nobody has recorded, for the tests to take apart: worked out here from sines and noise,
// each with something a real one may have. What is true of them is known, so a law can ask for it.
import { Noise, hz, sine } from "../players/dsp.js";
import { RATE } from "../remix/file.js";
import { random } from "../music/random.js";

const blank = (seconds) => { const n = Math.round(seconds * RATE); return { l: new Float32Array(n), r: new Float32Array(n) }; };
/** A plucked, bowed or sung note: partials that fall, let in over `soft` seconds and gone in `rings`. */
function note({ l, r }, at, midi, long, { gain = 0.1, rings = 0.5, soft = 0.004, partials = 6, pan = 0, shakes = 0 } = {}) {
  const from = Math.round(at * RATE), n = Math.min(l.length - from, Math.round((long + 0.1) * RATE)), f = hz(midi) / RATE;
  for (let k = 1; k <= partials; k++) {
    let turn = 0;
    for (let i = 0; i < n; i++) {
      const t = i / RATE, g = (gain / k) * Math.min(1, t / soft) * Math.exp((-t * (1 + 0.3 * k)) / rings) * Math.min(1, (n - i) / (0.08 * RATE)), x = g * sine(turn);
      turn += f * k * (1 + shakes * Math.sin(35 * t));
      l[from + i] += x * (1 - pan); r[from + i] += x * (1 + pan);
    }
  }
}
function drum({ l, r }, at, what, gain = 1) {
  const from = Math.max(0, Math.round(at * RATE)), noise = new Noise(from + 3), n = Math.min(l.length - from, Math.round({ kick: 0.25, snare: 0.18, hat: 0.05 }[what] * RATE));
  let turn = 0, last = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE, z = noise.next();
    let x = 0;
    if (what === "kick") { turn += (48 + 120 * Math.exp(-t / 0.02)) / RATE; x = 0.6 * sine(turn) * Math.exp(-t / 0.09); }
    if (what === "snare") { turn += 190 / RATE; x = 0.25 * z * Math.exp(-t / 0.06) + 0.25 * sine(turn) * Math.exp(-t / 0.04); }
    if (what === "hat") { x = 0.12 * (z - last) * Math.exp(-t / 0.015); last = z; }
    x *= gain * Math.min(1, (n - i) / 200); l[from + i] += x; r[from + i] += x;
  }
}

const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], TUNE = [76, 0, 74, 72, 0, 69, 72, 74, 76, 0, 79, 76, 74, 0, 72, 0];
/** A song in A minor: a quiet verse, a refrain that comes twice, a bridge, all at `bpm`, or drifting from it to `to`. Its beats are `beats`. */
export function song({ bpm = 124, to = bpm, bars = 32, drums = true } = {}) {
  const beats = [0.3];
  for (let b = 0; b < 4 * bars; b++) beats.push(beats.at(-1) + 60 / (bpm + ((to - bpm) * b) / (4 * bars)));
  const out = blank(beats.at(-1) + 1), at = (b) => { const k = Math.min(beats.length - 2, Math.floor(b)); return beats[k] + (beats[k + 1] - beats[k]) * (b - k); };
  for (let bar = 0; bar < bars; bar++) {
    const chord = CHORDS[bar % 4], part = Math.floor((8 * bar) / bars), refrain = [2, 3, 6, 7].includes(part), quiet = part === 0 || part === 4, beat = (b) => at(4 * bar + b);
    for (const [i, m] of chord.entries()) note(out, beat(0), m + (part === 4 ? 12 : 0), beat(3.9) - beat(0), { gain: 0.05, rings: 3, soft: 0.05, pan: (i - 1) * 0.4 });
    if (!quiet) for (const b of [0, 1.5, 2, 3.5]) note(out, beat(b), chord[0] - 24, 0.3, { gain: 0.22, partials: 3 });
    if (refrain) TUNE.forEach((m, i) => { if (m && Math.floor(i / 8) === bar % 2) note(out, beat((i % 8) / 2), m, 0.22, { gain: 0.13, rings: 0.4 }); });
    if (drums && !quiet) for (let i = 0; i < 8; i++) { drum(out, beat(i / 2), "hat"); if (i === 0 || i === 5) drum(out, beat(i / 2), "kick"); if (i % 4 === 2) drum(out, beat(i / 2), "snare"); }
  }
  return { ...out, beats, bpm: (bpm + to) / 2 };
}
/** A waltz in A minor: a bass on the one, chords on the two and three. */
export function waltz(bpm = 132, bars = 40) {
  const beat = 60 / bpm, out = blank(3 * bars * beat + 1);
  for (let b = 0; b < bars; b++) { const chord = CHORDS[b % 4], at = (k) => (3 * b + k) * beat; note(out, at(0), chord[0] - 24, 0.4, { gain: 0.25 }); drum(out, at(0), "kick"); for (const k of [1, 2]) { chord.forEach((m) => note(out, at(k), m, 0.2, { gain: 0.06 })); drum(out, at(k), "hat"); } note(out, at(0), 76 - (b % 3) * 2, 2 * beat, { gain: 0.1 }); }
  return { ...out, bpm };
}
