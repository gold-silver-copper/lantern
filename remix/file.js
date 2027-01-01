// What somebody drops: an MP3 or a WAV, told by what is in it and not by its name.
// A WAV is read here, a piece at a time, and brought to 48 kHz on the way; so a long
// one is never in memory whole. An MP3 is a browser's to decode: here its frames are
// counted, what is no frame is left out, and it is cut where the longest remix source ends.

/** Samples a second of everything after this file. */
export const RATE = 48000;
/** The most seconds of a track that are listened to, and the fewest that can be cut up. */
export const LONGEST = 240, SHORTEST = 0.8;

/** Something about the file that whoever dropped it can understand and change. */
export class Unfit extends Error {}

const bytes = async (file, from, n) => new Uint8Array(await file.slice(from, Math.min(file.size, from + n)).arrayBuffer());
const word = (b, at) => String.fromCharCode(...b.subarray(at, at + 4));

/** Whether it is a `wav` or an `mp3`. */
export async function kindOf(file) {
  if (!file.size) throw new Unfit("That file is empty.");
  const b = await bytes(file, 0, 1 << 16);
  if (/^(RIFF|RF64)$/.test(word(b, 0)) && word(b, 8) === "WAVE") return "wav";
  if (word(b, 0).startsWith("ID3")) return "mp3";
  // (Two bytes look like a frame in any file; three frames in a row do not.)
  for (let i = 0; i + 4 <= b.length; i++) {
    let at = i, many = 0;
    for (let f; many < 3 && (f = frameAt(b, at)); many++) at += f.length;
    if (many === 3) return "mp3";
  }
  throw new Unfit("That is neither an MP3 nor a WAV. Export it as one of those and drop it again.");
}

// ---- WAV ----

const READS = {
  "1/8": [1, (v, at) => (v.getUint8(at) - 128) / 128],
  "1/16": [2, (v, at) => v.getInt16(at, true) / 32768],
  "1/24": [3, (v, at) => (v.getUint16(at, true) + v.getInt8(at + 2) * 65536) / 8388608],
  "1/32": [4, (v, at) => v.getInt32(at, true) / 2147483648],
  "3/32": [4, (v, at) => v.getFloat32(at, true)],
  "3/64": [8, (v, at) => v.getFloat64(at, true)],
};

/** Where its samples are and how they are written. */
async function headerOf(file) {
  let format = null, wide = 0;
  for (let at = 12, seen = 0; at + 8 <= file.size && seen < 4096; seen++) {
    const b = await bytes(file, at, 48), v = new DataView(b.buffer), id = word(b, 0), size = v.getUint32(4, true);
    if (id === "ds64" && b.length >= 24) wide = Number(v.getBigUint64(16, true));
    if (id === "fmt " && b.length >= 24) {
      const code = v.getUint16(8, true);
      format = { code: code === 0xfffe && b.length >= 34 ? v.getUint16(32, true) : code, channels: v.getUint16(10, true), rate: v.getUint32(12, true), step: v.getUint16(20, true), bits: v.getUint16(22, true) };
    }
    if (id === "data") {
      if (!format) break;
      // (Who was cut off while writing leaves a size of nothing or of everything.)
      const there = file.size - at - 8, said = size === 0xffffffff && wide ? wide : size;
      return { ...format, from: at + 8, size: said && said <= there ? said : there };
    }
    at += 8 + size + (size & 1);
  }
  throw new Unfit("That WAV is damaged: there is no sound to be found in it.");
}

const divides = (a, b) => (b ? divides(b, a % b) : a);
/** From one rate to another as it comes in, by a short windowed sinc for each place between two samples there can be. */
export class Resampler {
  /** `frames` come out, of a `kind` of array, `gain` times as large. */
  constructor(from, to, sides, frames, { kind = Float32Array, gain = 1 } = {}) {
    this.gain = gain; this.most = kind === Float32Array ? Infinity : 32767;
    const g = divides(from, to);
    this.up = to / g; this.down = from / g; this.straight = from === to;
    const pass = Math.min(1, to / from) * 0.96, half = Math.ceil(14 / pass);
    this.half = half; this.taps = 2 * half;
    this.rows = Array.from({ length: this.straight ? 0 : this.up }, (_, phase) => {
      const row = Float64Array.from({ length: this.taps }, (_, k) => {
        const u = k - half + 1 - phase / this.up, x = Math.PI * pass * u, w = Math.abs(u) / half;
        return w >= 1 ? 0 : pass * (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x) * (0.42 + 0.5 * Math.cos(Math.PI * w) + 0.08 * Math.cos(2 * Math.PI * w));
      });
      const sum = row.reduce((a, b) => a + b, 0);
      return row.map((x) => x / sum);
    });
    this.out = Array.from({ length: sides }, () => new kind(frames));
    // What has come in and is still needed: its first sample is number `began`, and there are `have`.
    this.held = Array.from({ length: sides }, () => new Float32Array(1 << 17));
    this.began = -half; this.have = half; this.at = this.whole = this.phase = 0;
  }
  /** Takes the next samples, a row for each side. */
  push(rows) {
    const { out, held, half, taps, up, down, gain, most } = this, n = rows[0].length;
    if (this.straight) {
      const room = Math.min(n, out[0].length - this.at);
      rows.forEach((row, s) => out[s].set(row.subarray(0, room), this.at));
      this.at += room;
      return;
    }
    rows.forEach((row, s) => {
      if (this.have + n > held[s].length) { const more = new Float32Array(2 * (this.have + n)); more.set(held[s].subarray(0, this.have)); held[s] = more; }
      held[s].set(row, this.have);
    });
    this.have += n;
    const end = this.began + this.have;
    while (this.at < out[0].length && this.whole + half < end) {
      const row = this.rows[this.phase], first = this.whole - half + 1 - this.began;
      for (let s = 0; s < held.length; s++) {
        const x = held[s];
        let y = 0;
        for (let k = 0; k < taps; k++) y += x[first + k] * row[k];
        y *= gain;
        out[s][this.at] = y > most ? most : y < -most ? -most : y;
      }
      this.at++; this.phase += down;
      while (this.phase >= up) { this.phase -= up; this.whole++; }
    }
    const done = Math.min(this.have, Math.max(0, this.whole - half + 1 - this.began));
    for (const x of held) x.copyWithin(0, done, this.have);
    this.began += done; this.have -= done;
  }
  /** Its sound, after the silence that follows the last sample. */
  done() {
    if (!this.straight) this.push(this.out.map(() => new Float32Array(this.half + 1)));
    return this.out;
  }
}

/**
 * A WAV as `{ l, r, cut }` at 48 kHz; `r` is `l` if there is one side only, and `cut` says
 * whether it went on for longer. `tell` hears how far it is, 0 to 1.
 * @throws {Unfit} if there is nothing in it that can be read.
 */
export async function readWav(file, tell = () => {}) {
  const { code, bits, channels, rate, step, from, size } = await headerOf(file);
  const [width, read] = READS[`${code}/${bits}`] ?? [];
  if (!read) throw new Unfit("That WAV is written in a way this page cannot read. Export it as 16 or 24 bit PCM.");
  if (!channels || channels > 64 || step !== channels * width || rate < 4000 || rate > 768000) throw new Unfit("That WAV is damaged: its header makes no sense.");
  const all = Math.floor(size / step), frames = Math.min(all, LONGEST * rate), sides = channels > 1 ? 2 : 1;
  if (!frames) throw new Unfit("There is no sound in that WAV.");
  // (A film's middle loudspeaker has the voice.)
  const middle = channels >= 5 ? 0.7 : 0, to = new Resampler(rate, RATE, sides, Math.ceil((frames * RATE) / rate)), most = 1 << 16;
  for (let at = 0; at < frames; at += most) {
    const n = Math.min(most, frames - at), v = new DataView(await file.slice(from + at * step, from + (at + n) * step).arrayBuffer());
    to.push(Array.from({ length: sides }, (_, side) => {
      const row = new Float32Array(n);
      for (let i = 0; i < n; i++) row[i] = read(v, i * step + side * width) + (middle && middle * read(v, i * step + 2 * width));
      return row;
    }));
    tell((at + n) / frames);
  }
  const [l, r = l] = to.done();
  return { l, r, cut: all > frames };
}

// ---- MP3 ----

const BITS = { 3: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] };
const RATES = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
/** The frame that begins at a byte: its length, samples and rate; or nothing. */
export function frameAt(b, at) {
  if (at + 4 > b.length || b[at] !== 0xff || (b[at + 1] & 0xe0) !== 0xe0) return null;
  const version = (b[at + 1] >> 3) & 3, layer = (b[at + 1] >> 1) & 3, kbps = b[at + 2] >> 4, which = (b[at + 2] >> 2) & 3;
  if (version === 1 || layer !== 1 || kbps === 0 || kbps === 15 || which === 3) return null;
  const rate = RATES[version][which], samples = version === 3 ? 1152 : 576;
  return { rate, samples, version, mono: b[at + 3] >> 6 === 3, length: Math.floor((samples / 8) * BITS[version === 3 ? 3 : 2][kbps] * 1000 / rate) + ((b[at + 2] >> 1) & 1) };
}

/**
 * The frames of an MP3, and nothing but frames, as `{ data, seconds, cut }`.
 * @throws {Unfit} if there are none.
 */
export async function readMp3(file) {
  let from = 0;
  for (let b; (b = await bytes(file, from, 10)).length === 10 && word(b, 0).startsWith("ID3");) from += 10 + (((b[6] & 127) << 21) | ((b[7] & 127) << 14) | ((b[8] & 127) << 7) | (b[9] & 127)) + (b[5] & 16 ? 10 : 0);
  // (320 kbit are 40000 bytes a second; and a little for what is no frame.)
  const b = await bytes(file, from, LONGEST * 40000 + (1 << 20)), runs = [];
  let at = 0, seconds = 0, frames = 0, index = null, begun = null;
  const fits = (f, i) => { const next = frameAt(b, i + f.length); return next ? next.rate === f.rate : i + f.length >= b.length - 128; };
  while (at < b.length && seconds < LONGEST) {
    const f = frameAt(b, at);
    if (!f || at + f.length > b.length || !(begun !== null || fits(f, at))) {
      if (begun !== null) { runs.push([begun, at]); begun = null; }
      at++;
      continue;
    }
    // (The first may be a table of all the others.)
    const table = at + 4 + (f.version === 3 ? (f.mono ? 17 : 32) : f.mono ? 9 : 17);
    if (!frames && !index && /^(Xing|Info)$/.test(word(b, table))) index = b.subarray(at, at + f.length);
    else { begun ??= at; frames++; seconds += f.samples / f.rate; }
    at += f.length;
  }
  if (begun !== null) runs.push([begun, at]);
  if (frames < 3) throw new Unfit("There is no sound to be found in that MP3.");
  const cut = seconds >= LONGEST && from + at < file.size - 2048, parts = runs.map(([x, y]) => b.subarray(x, y));
  // Such a table is of no use, and does harm, once anything is gone.
  if (index && !cut && runs.length === 1) parts.unshift(index);
  const data = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let to = 0;
  for (const p of parts) { data.set(p, to); to += p.length; }
  return { data: data.buffer, seconds, cut };
}
