// Songs that have parents: an address that says whose child it is.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parentsOf } from "../../music/children.js";

test("an address says whose child it is", () => {
  assert.equal(parentsOf("trap/7"), null);
  assert.deepEqual(parentsOf("trap/7x31"), ["trap/7", "trap/31"]);
  assert.deepEqual(parentsOf("trap/7x31x12"), ["trap/7x31", "trap/12"]);
  assert.throws(() => parentsOf("trap/1x2x3x4x5"), /at most 4 parents/);
  assert.throws(() => parentsOf("trap/7x31x7"), /no child with itself/);
});
