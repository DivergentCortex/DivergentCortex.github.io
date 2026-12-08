import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

// consumers load tssecrets through the package.json exports map, which names the tracked dist
for (const name of ["index.js", "index.d.ts"]) {
  test(`tracked dist/${name} exists for consumers`, () => {
    assert.equal(existsSync(new URL(`../dist/${name}`, import.meta.url)), true);
  });
}

test("the dist entry loads and exports the secrets API", async () => {
  const mod = await import("../dist/index.js");
  for (const name of ["getSecret", "setSecret", "listSecrets", "removeSecret", "validateName", "setBackend"]) {
    assert.equal(typeof mod[name], "function", name);
  }
  for (const name of ["VaultError", "BackendUnavailable", "CollectionLocked", "CredentialNotFound", "InvalidCredentialName"]) {
    assert.equal(typeof mod[name], "function", name);
  }
});
