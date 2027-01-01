// Exact musical time: a reduced fraction of beats. A time that cannot be held
// exactly is refused, never rounded.

const gcd = (a, b) => {
  a = Math.abs(a);
  while (b) [a, b] = [b, a % b];
  return a || 1;
};

export class Q {
  constructor(n, d = 1) {
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) {
      throw new RangeError(`a time of ${n}/${d} beats cannot be held exactly`);
    }
    const g = gcd(n, d) * (d < 0 ? -1 : 1);
    this.n = n / g;
    this.d = d / g;
    Object.freeze(this);
  }
  plus(x) { x = q(x); return new Q(this.n * x.d + x.n * this.d, this.d * x.d); }
  minus(x) { x = q(x); return new Q(this.n * x.d - x.n * this.d, this.d * x.d); }
  times(x) { x = q(x); return new Q(this.n * x.n, this.d * x.d); }
  over(x) { x = q(x); return new Q(this.n * x.d, this.d * x.n); }
  is(x) { x = q(x); return this.n === x.n && this.d === x.d; }
  // `a < b` and Math work on it; sums go through plus and minus.
  valueOf() { return this.n / this.d; }
  toString() { return this.d === 1 ? `${this.n}` : `${this.n}/${this.d}`; }
}

export const ZERO = new Q(0);

const COARSEST = 16384;

/** A time from a `Q`, a number (`1/3` is a third exactly) or text ("3/4"). */
export function q(x) {
  if (x instanceof Q) return x;
  if (typeof x === "string") {
    const [n, d = "1", more] = x.split("/");
    if (more !== undefined || n.trim() === "") throw new RangeError(`"${x}" is not a time`);
    return q(Number(n)).over(Number(d));
  }
  if (Number.isSafeInteger(x)) return new Q(x);
  if (!Number.isFinite(x)) throw new RangeError(`${x} is not a time`);
  // The simplest fraction this number is, by continued fractions.
  let [a, b, c, d, rest] = [1, 0, Math.floor(x), 1, x - Math.floor(x)];
  while (Math.abs(c / d - x) > 1e-10) {
    const whole = Math.floor(1 / rest);
    rest = 1 / rest - whole;
    [a, b, c, d] = [c, d, whole * c + a, whole * d + b];
    if (d > COARSEST) throw new RangeError(`${x} beats is no simple fraction`);
  }
  return new Q(c, d);
}

/** What is left of `x` when all the `n`s are taken from it, never less than nothing. */
export const mod = (x, n) => ((x % n) + n) % n;
export const least = (a, b) => (a <= b ? a : b);
export const most = (a, b) => (a >= b ? a : b);
