// The last yard, on the sound card's own thread: it copies what the songs'
// workers rendered ahead, fades from one to the next, and counts what was
// missing. What it is sent is not trusted.

const FADE = 480, READY = sampleRate / 2;
/** The most one stream may keep here, in frames. */
const MOST = sampleRate * 30;

class Stream {
  /** `due` is the frame of the song before it that it takes over at: none until it is said. */
  constructor(id, start, port) {
    Object.assign(this, { id, start, frame: start, port, chunks: [], at: 0, have: 0, ended: false, gain: 0, bad: 0, owes: 0, due: Infinity, short: false });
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
  get ready() { return this.have >= READY || this.ended; }
  get over() { return this.ended && !this.have; }
  close() { this.port.onmessage = null; this.port.close(); this.chunks.length = 0; this.have = 0; }
}

class Out extends AudioWorkletProcessor {
  constructor() {
    super();
    // What is heard, what fades out behind it, and what waits for its frame.
    this.now = this.old = this.next = null;
    this.lost = this.gaps = this.bad = this.turns = this.peak = this.left = 0;
    this.blends = this.step = 0;
    this.s = new Float64Array(2); this.o = new Float64Array(2); this.last = new Float64Array(2);
    this.port.onmessage = ({ data }) => {
      if (data.add) { this.next?.close(); this.next = new Stream(data.add, data.start, data.port); }
      // `at` is a frame of the song being heard; without one it is now.
      else if (data.play && this.next?.id === data.play) {
        this.next.due = data.at ?? -1; this.next.blend = data.blend;
        this.tell("asked", this.next);
      }
      else if (data.drop) { this.next?.close(); this.next = null; }
      else if (data.stop) this.turn(null);
    };
  }

  tell(event, stream) {
    const { id, start, frame, have, due, blend } = stream;
    this.port.postMessage({ event, id, start, frame, have, due, blend, playing: this.now?.id, at: this.now?.frame, time: currentTime });
  }

  turn(next) {
    this.old?.close();
    this.old = this.now;
    this.now = next;
    this.left = FADE;
    if (next?.blend) { this.blends++; next.gain = 1; }
    // (Told at once.)
    this.turns = 0;
  }

  process(_, [out]) {
    const [L, R = out[0]] = out;
    const { s, o, last } = this;
    for (let i = 0; i < L.length; i++) {
      const due = this.next?.due ?? Infinity;
      // The command and the chunks come over different ports, in either order.
      if (due < Infinity && (!this.now || this.now.frame >= due || this.now.over)) {
        if (due >= 0 && (!this.next.ready || this.now?.frame > due)) {
          this.tell("missed", this.next); this.next.close(); this.next = null;
        } else if (this.next.ready) {
          this.tell("began", this.next); this.turn(this.next); this.next = null;
        }
      }
      let a = 0, b = 0;
      const joining = this.now?.blend && this.left === FADE, beforeL = last[0], beforeR = last[1];
      const n = this.now;
      if (n?.next(s)) {
        if (n.short) { n.short = false; n.gain = 0; }
        n.gain = Math.min(1, n.gain + 1 / 48);
        a = last[0] = s[0] * n.gain; b = last[1] = s[1] * n.gain;
      } else if (n && !n.ended) {
        if (!n.short) { n.short = true; this.gaps++; this.tell("gap", n); }
        this.lost++;
        a = last[0] *= 0.99; b = last[1] *= 0.99;
      }
      if (this.old) {
        if (this.left > 0 && this.old.next(o)) {
          const g = this.left-- / FADE;
          if (n?.blend) { a *= 1-g; b *= 1-g; }
          a += o[0] * g; b += o[1] * g;
        }
        else { this.old.close(); this.old = null; }
      }
      if (joining) this.step = Math.max(this.step, Math.abs(a-beforeL), Math.abs(b-beforeR));
      if (!(a > -4 && a < 4 && b > -4 && b < 4)) { a = b = 0; this.bad++; }
      L[i] = a > 1 ? 1 : a < -1 ? -1 : a; R[i] = b > 1 ? 1 : b < -1 ? -1 : b;
      this.peak = Math.max(this.peak, Math.abs(a), Math.abs(b));
    }
    const n = this.now;
    if (n && n.owes >= 2400) { n.port.postMessage(n.owes); n.owes = 0; }
    if (this.turns++ % 8 === 0) {
      this.port.postMessage({
        id: n?.id ?? 0, frame: n?.frame ?? 0, have: n?.have ?? 0, ended: !!n?.over,
        blends: this.blends, step: this.step, lost: this.lost, gaps: this.gaps, bad: this.bad + (n?.bad ?? 0), peak: this.peak, time: currentTime,
      });
      this.peak = 0;
    }
    return true;
  }
}
registerProcessor("muzyka-out", Out);
