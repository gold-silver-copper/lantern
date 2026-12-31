// What of a song's text sounds at a frame: the one thing every page that shows code has to know.
//
//   const heard = new Heard(score);            // the score a Host tells of: { playing }
//   for (const s of heard.at(host.frame)) …    // each frame: all that sounds, or has just
//
// `score.texts[s.t]` is what it is written in and `s.a` to `s.b` the characters there; of a program that is run, `s.a` is the number of the sound,
// and what that lights stands in `score.light` (ghost/song.js).

/** Frames a stroke counts as sounding at least. */
const LEAST = 3000;

export class Heard {
  constructor(score) { this.score = score; this.forget(); }
  forget() { this.on = new Map(); this.begun = 0; this.last = 0; }
  /**
   * What sounds at a frame, or stopped less than `going` frames ago: `{ f, n, t, a, b, p, who, what, vel, age, over }`. `p` and `who` the player, `what` the
   * drum it is or "", `vel` how hard, `age` the frames since it began, `over` those since it ended (0 while it sounds).
   */
  at(frame, going = 12000) {
    const { lit, players } = this.score;
    if (frame < this.last - 4800) this.forget();
    this.last = frame;
    for (; lit[this.begun]?.[0] <= frame; this.begun++) {
      const [f, n, t, a, b, p, what, vel] = lit[this.begun];
      this.on.set(`${p}/${what}/${t}/${a}`, { f, n, t, a, b, p, who: players[p], what, vel });
    }
    const out = [];
    for (const [key, s] of this.on) {
      const age = frame - s.f, over = Math.max(0, age - Math.max(s.n * 0.94, LEAST));
      if (over > going) this.on.delete(key); else out.push(Object.assign(s, { age, over }));
    }
    return out;
  }
}
