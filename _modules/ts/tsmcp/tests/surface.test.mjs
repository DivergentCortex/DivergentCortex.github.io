import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { resolveSurface } from "../dist/index.js";
import { initLog } from "../../tslogger/dist/index.js";
import { resolvePath, joinPath } from "../../tspaths/dist/index.js";
import { getRawEnv } from "../../tsconfig/dist/index.js";

const LOG_ROOT = resolvePath("logs");
initLog(joinPath(LOG_ROOT, "tool.tsmcp.surface.log"));

test("implicit surface reads raw environment through tsconfig", () => {
  const name = "TSMCP_SURFACE_2710";
  const before = process.env[name];
  try {
    process.env[name] = "  FaMiLiEs\t";
    assert.equal(getRawEnv(name), "  FaMiLiEs\t");
    assert.equal(resolveSurface(name), "families");
    process.env[name] = " legacy ";
    assert.equal(resolveSurface(name, undefined), "legacy");
    process.env[name] = "";
    assert.equal(resolveSurface(name), "legacy");
    delete process.env[name];
    assert.equal(resolveSurface(name), "legacy");
  } finally {
    if (before === undefined) delete process.env[name];
    else process.env[name] = before;
  }
});

test("explicit maps remain authoritative, including empty and missing values", () => {
  const name = "TSMCP_SURFACE_2710";
  const before = process.env[name];
  try {
    process.env[name] = "families";
    assert.equal(resolveSurface(name, {}), "legacy");
    assert.equal(resolveSurface(name, { [name]: "" }), "legacy");
    assert.equal(resolveSurface(name, { [name]: undefined }), "legacy");
    assert.equal(resolveSurface(name, { [name]: " FAMILIES " }), "families");
    assert.equal(resolveSurface(name, { [name]: "legacy" }), "legacy");
  } finally {
    if (before === undefined) delete process.env[name];
    else process.env[name] = before;
  }
});

test("invalid raw values retain their exact warning and fall back once", () => {
  const name = "TSMCP_INVALID_2710";
  const raw = "  not-a-surface\t";
  assert.equal(resolveSurface(name, { [name]: raw }), "legacy");
  const contents = readdirSync(LOG_ROOT)
    .filter(file => file.startsWith("tool.tsmcp.surface_") && file.endsWith(".log"))
    .map(file => readFileSync(joinPath(LOG_ROOT, file), "utf8")).join("\n");
  assert.ok(contents.includes(name + "=" + JSON.stringify(raw) + " is not a supported surface; using legacy."));
});
