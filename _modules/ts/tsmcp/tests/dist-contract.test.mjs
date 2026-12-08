import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import * as api from "../dist/index.js";
import { resolvePath, joinPath } from "../../tspaths/dist/index.js";

const FAMILY_ROOT = resolvePath(".");
const DIST_ROOT = joinPath(FAMILY_ROOT, "dist");

test("public entry stays built ESM with stable runtime exports", () => {
  const pkg = JSON.parse(readFileSync(joinPath(FAMILY_ROOT, "package.json"), "utf8"));
  assert.equal(pkg.type, "module");
  assert.deepEqual(pkg.exports, { ".": "./dist/index.js" });
  assert.equal(pkg.types, "./dist/index.d.ts");
  assert.ok(existsSync(joinPath(DIST_ROOT, "index.js")));
  assert.ok(existsSync(joinPath(DIST_ROOT, "index.d.ts")));
  assert.equal(existsSync(joinPath(FAMILY_ROOT, "modules")), false);
  assert.equal(existsSync(joinPath(DIST_ROOT, "modules")), false);
  for (const name of ["Registry", "paramsFromZod", "familyTools", "legacyTools",
    "translate", "Result", "toolRef", "assertConsistent", "resolveSurface"]) {
    assert.equal(typeof api[name], "function", name);
  }
});

test("compiled graph has no source or selected-family link imports", () => {
  for (const file of readdirSync(DIST_ROOT)) {
    if (!file.endsWith(".js") && !file.endsWith(".d.ts")) continue;
    const source = readFileSync(joinPath(DIST_ROOT, file), "utf8");
    assert.doesNotMatch(source, /from ["'][^"']*(?:\/src\/|\/modules\/)/, file);
    assert.doesNotMatch(source, /process\.env/, file);
    for (const match of source.matchAll(/from ["'](\.\.\/[^"']+)["']/g)) {
      assert.match(match[1], /^\.\.\/\.\.\/(?:tslogger|tspaths|tsconfig)\/dist\/index\.js$/, file);
    }
  }
});
