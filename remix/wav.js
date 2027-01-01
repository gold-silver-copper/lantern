// Encode stereo Float32Array audio at 48 kHz into a standard 16-bit PCM WAV ArrayBuffer.

export function encodeWav(l, r = l, rate = 48000) {
  const n = l.length, bytes = n * 4, buf = new ArrayBuffer(44 + bytes), v = new DataView(buf);
  const str = (at, s) => { for (let i = 0; i < s.length; i++) v.setUint8(at + i, s.charCodeAt(i)); };
  str(0, "RIFF"); v.setUint32(4, 36 + bytes, true); str(8, "WAVE");
  str(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
  str(36, "data"); v.setUint32(40, bytes, true);
  const out = new Int16Array(buf, 44, n * 2);
  for (let i = 0; i < n; i++) {
    const a = l[i], b = r[i];
    out[2 * i] = a >= 1 ? 32767 : a <= -1 ? -32768 : Math.round(a * 32767);
    out[2 * i + 1] = b >= 1 ? 32767 : b <= -1 ? -32768 : Math.round(b * 32767);
  }
  return buf;
}
