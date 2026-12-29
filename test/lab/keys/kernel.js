// node test/lab/keys/kernel.js: what a push costs a bank that has none: whether it needs two ways of ringing.
import { Bank, block } from "../../../players/struck.js";

const bank = new Bank(48000, Array.from({ length: 100 }, (_, k) => [100 + 90 * k, 30, 1, 0.01, 0])), silence = block(), [L, R] = [new Float32Array(128), new Float32Array(128)], took = [[], []];
bank.re.fill(1, 0, 100);
for (let turn = 0; turn < 60; turn++) for (const k of turn & 1 ? [1, 0] : [0, 1]) { const t = performance.now(); for (let i = 0; i < 375; i++) { L.fill(0); R.fill(0); bank.run(k ? silence : null, 0, L, R, 0, 128); } if (turn > 19) took[k].push(performance.now() - t); }
const [without, pushed] = took.map((x) => x.sort((a, b) => a - b)[x.length >> 1]);
console.log(`100 modes a second: alone ${without.toFixed(2)} ms, pushed by silence ${pushed.toFixed(2)} ms, times ${(pushed / without).toFixed(2)}`);
