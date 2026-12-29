// The last yard, on the sound card's own thread: it copies what the songs'
// workers rendered ahead, fades from one to the next, and counts what was
// missing. What it is sent is not trusted.

const FADE = 480;
/** The most one stream may keep here, in frames. */
const MOST = 48000 * 30;

class Stream {
  constructor(id, start, port) {
    Object.assign(this, { id, frame: start, port, chunks: [], at: 0, have: 0, ended: false, gain: 0, bad: 0, owes: 0 });
    port.onmessage = ({ data }) => {
      if (data?.end) { this.ended = true; return; }
      const { l, r } = data ?? {};
      const sound = l instanceof Float32Array && r instanceof Float32Array && l.length === r.length && l.length > 0;
      if (!sound || this.have + l.length > MOST) { this.bad++; return; }
      this.chunks.push(data);
      this.have += l.length;
    };
  }
  /** The next sample into `out`, or false. */
  next(out) {
    if (!this.have) return false;
    const { l, r } = this.chunks[0];
    out[0] = l[this.at]; out[1] = r[this.at];
    if (++this.at === l.length) { this.chunks.shift(); this.at = 0; }
    this.have--; this.frame++; this.owes++;
    return true;
  }
  close() { this.port.onmessage = null; this.port.close(); this.chunks.length = 0; this.have = 0; }
}

class Out extends AudioWorkletProcessor {
  constructor() {
    super();
    this.waiting = new Map();
    this.now = this.old = this.then = null;
    this.lost = this.gaps = this.bad = this.turns = 0;
    this.peak = 0; this.short = false;
    this.s = new Float64Array(2); this.o = new Float64Array(2); this.last = new Float64Array(2);
    this.port.onmessage = ({ data }) => {
      if (data.add) this.waiting.set(data.add, new Stream(data.add, data.start, data.port));
      // `at` is a frame of the song being heard; without one it is now.
      else if (data.play) { const next = this.waiting.get(data.play); if (next) this.then = { next, at: data.at ?? -1 }; }
      else if (data.drop) { this.waiting.get(data.drop)?.close(); this.waiting.delete(data.drop); if (this.then?.next.id === data.drop) this.then = null; }
      else if (data.stop) { this.old?.close(); this.old = this.now; this.now = null; this.then = null; this.left = FADE; }
    };
  }

  swap() {
    const { next } = this.then;
    this.then = null;
    this.old?.close();
    this.old = this.now; this.left = FADE;
    this.now = next;
    this.waiting.delete(next.id);
    this.short = false;
    this.port.postMessage({ playing: next.id });
  }

  process(_, [out]) {
    const [L, R = out[0]] = out;
    const { s, o, last } = this;
    for (let i = 0; i < L.length; i++) {
      if (this.then && (!this.now || this.then.at < 0 || this.now.frame >= this.then.at || (this.now.ended && !this.now.have))) this.swap();
      let [a, b] = [0, 0];
      const n = this.now;
      if (n) {
        if (n.next(s)) {
          if (this.short) { this.short = false; n.gain = 0; }
          n.gain = Math.min(1, n.gain + 1 / 48);
          a = last[0] = s[0] * n.gain; b = last[1] = s[1] * n.gain;
        } else if (!n.ended) {
          if (!this.short) { this.short = true; this.gaps++; }
          this.lost++;
          a = last[0] *= 0.99; b = last[1] *= 0.99;
        }
      }
      if (this.old) {
        if (this.left > 0 && this.old.next(o)) { const g = this.left-- / FADE; a += o[0] * g; b += o[1] * g; }
        else { this.old.close(); this.old = null; }
      }
      if (!(a > -4 && a < 4 && b > -4 && b < 4)) { a = b = 0; this.bad++; }
      L[i] = a > 1 ? 1 : a < -1 ? -1 : a; R[i] = b > 1 ? 1 : b < -1 ? -1 : b;
      const h = Math.max(Math.abs(a), Math.abs(b));
      if (h > this.peak) this.peak = h;
    }
    const n = this.now;
    if (n && n.owes >= 2400) { n.port.postMessage(n.owes); n.owes = 0; }
    if (++this.turns % 8 === 0) {
      this.port.postMessage({
        id: n?.id ?? 0, frame: n?.frame ?? 0, have: n?.have ?? 0, ended: !!n?.ended && !n.have,
        lost: this.lost, gaps: this.gaps, bad: this.bad + (n?.bad ?? 0), peak: this.peak, time: currentTime,
      });
      this.peak = 0;
    }
    return true;
  }
}
registerProcessor("lantern-out", Out);
