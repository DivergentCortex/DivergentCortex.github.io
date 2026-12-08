import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

// consumers load tspostgres through the package.json exports map, which names the tracked dist
for (const name of ["index.js", "index.d.ts"]) {
  test(`tracked dist/${name} exists for consumers`, () => {
    assert.equal(existsSync(new URL(`../dist/${name}`, import.meta.url)), true);
  });
}

test("the dist entry loads and exports the connection API", async () => {
  const mod = await import("../dist/index.js");
  for (const name of ["initConnection", "getConn", "atomicWrite", "connect", "defaultConnectionHost",
    "getConnectionHost", "getIdentityHost", "closeHosts", "loadSettings", "classifyError"]) {
    assert.equal(typeof mod[name], "function", name);
  }
  for (const name of ["DatabaseError", "DatabaseConfigurationError", "DatabaseConnectError", "IdentityHostError",
    "StatementTimeout", "ReadOnlyViolation", "InvalidStatement", "ConnectionHost", "IdentityHost"]) {
    assert.equal(typeof mod[name], "function", name);
  }
});

test("a host carries the functions the tsidentity host contract names, opening no connection", async () => {
  const { getIdentityHost, getConnectionHost, closeHosts } = await import("../dist/index.js");
  try {
    for (const host of [getIdentityHost("contract/probe"), getConnectionHost("contract/probe")]) {
      for (const name of ["atomicWrite", "connect", "connectFn", "currentConnection", "close"]) {
        assert.equal(typeof host[name], "function", name);
      }
      assert.equal(host.connect, host.connectFn);
      assert.equal(host.currentConnection(), undefined);
    }
  } finally {
    await closeHosts();
  }
});
