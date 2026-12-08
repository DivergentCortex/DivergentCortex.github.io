import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

// Consumers load tsconfig through package.json exports, which name dist/index.js and
// dist/index.d.ts. The root index.ts only re-exports that tracked dist.
for (const name of ["index.js", "index.d.ts"]) {
  test(`tracked dist/${name} exists for consumers`, () => {
    assert.equal(existsSync(new URL(`../dist/${name}`, import.meta.url)), true);
  });
}

test("package exports resolve to the built dist entry", async () => {
  const mod = await import("../dist/index.js");
  assert.ok(Object.keys(mod).length > 0);
});
