// The synthesisers: what a hand on them does.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as PLAYERS from "../../players/index.js";
import { RATE, heard } from "./heard.js";

const { acid, bell, drone, haze, lead, pad, pluck, reese, siren, stab, sub808, supersaw, sweeps } = PLAYERS;
/** Every one, and each kind of whoever has kinds. */
const ALL = {
  acid: acid(), "acid square": acid({ wave: "square" }), drone: drone(), lead: lead(), "lead square": lead({ shape: "square", drive: 1.6 }), pad: pad(), pluck: pluck(), reese: reese(), sub808: sub808(), supersaw: supersaw(),
  ...Object.fromEntries(Object.entries({ bell: [bell, "glass dark cow"], haze: [haze, "warm air dark strings glass"], siren: [siren, "dub air rave"], stab: [stab, "rave hoover organ brass"] }).flatMap(([name, [make, kinds]]) => kinds.split(" ").map((kind) => [`${name} ${kind}`, make(kind)]))),
};
const steady = (v) => ({ points: [v, v], from: 0, to: 1 });

test("whatever a synthesiser says can be asked of it is heard, and nothing asked is nothing changed", () => {
  const plays = (p, how, hit) => heard(p, [{ midi: 45, n: 1.5 * RATE, how, hit }], 1.6)[0], strokes = ["rise", "fall", "boom"].map((hit) => [`sweeps ${hit}`, sweeps(), hit]);
  for (const [name, p, hit] of [...Object.entries(ALL), ...strokes]) {
    const plain = plays(p, undefined, hit), names = Object.keys(p.can ?? {});
    assert.ok(names.length, `${name} can be asked for nothing`);
    assert.deepEqual(plays(p, Object.fromEntries(names.map((g) => [g, steady(0)])), hit), plain, name);
    for (const g of names) {
      const it = plays(p, { [g]: steady(1) }, hit);
      assert.ok(it.every(Number.isFinite) && it.some((y, i) => Math.abs(y - plain[i]) > 1e-3), `${name}: ${g}`);
    }
  }
});
