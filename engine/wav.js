// A WAV file of stereo sound, 16 bits.
export function wav(chunks, rate) {
  const frames = chunks.reduce((n, [l]) => n + l.length, 0);
  const out = new DataView(new ArrayBuffer(44 + frames * 4));
  const text = (at, s) => [...s].forEach((c, i) => out.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); out.setUint32(4, 36 + frames * 4, true); text(8, "WAVEfmt ");
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
  out.setUint32(24, rate, true); out.setUint32(28, rate * 4, true);
  out.setUint16(32, 4, true); out.setUint16(34, 16, true);
  text(36, "data"); out.setUint32(40, frames * 4, true);
  let at = 44;
  for (const [l, r] of chunks) {
    for (let i = 0; i < l.length; i++, at += 4) {
      out.setInt16(at, Math.max(-1, Math.min(1, l[i])) * 32767, true);
      out.setInt16(at + 2, Math.max(-1, Math.min(1, r[i])) * 32767, true);
    }
  }
  return out.buffer;
}
