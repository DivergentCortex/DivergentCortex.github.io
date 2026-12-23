"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const logger = require("../../jslogger");
const { validateMessageSchema } = require("../index");

logger.initLog("/tmp/cfg.modules.schema.log");

const schemas = {
  ready: {},
  setGroupThreshold: { root: "string", value: "string" },
  toggleGroup: { root: "string", group: "string", selected: "boolean" },
  stageGroup: { root: "string", groups: "string[]?" },
  moveFiles: { root: "string", paths: "string[]" },
  selectBatch: { root: "string", group: "string", size: "string", direction: "string" },
  browseIgnored: { root: "string", query: "string", prefix: "string", direction: "string" },
  ignoredPathAction: { root: "string", path: "string", choice: "string" },
  refresh: {},
  clientError: { message: "string" },
};
const enums = {
  selectBatch: { size: ["10", "20", "50", "100"], direction: ["first", "previous", "next", "all"] },
  browseIgnored: { direction: ["first", "previous", "next", "up"] },
  ignoredPathAction: { choice: ["force-add", "fix-rule"] },
};

test("projects representative intents without modifying input or declarations", () => {
  const paths = Object.freeze(["", "a", "b"]);
  const message = Object.freeze({ type: "moveFiles", root: "", paths, ignored: "private-payload-marker" });
  const result = validateMessageSchema(message, schemas, enums);
  assert.deepEqual(result, { ok: true, value: { type: "moveFiles", root: "", paths } });
  assert.notEqual(result.value, message);
  assert.equal(result.value.paths, paths);
  assert.equal(message.ignored, "private-payload-marker");
  assert.deepEqual(schemas.moveFiles, { root: "string", paths: "string[]" });
  assert.deepEqual(validateMessageSchema({ type: "toggleGroup", root: "", group: "", selected: false }, schemas),
    { ok: true, value: { type: "toggleGroup", root: "", group: "", selected: false } });
  assert.equal(validateMessageSchema({ type: "setGroupThreshold", root: "", value: "" }, schemas).ok, true);
  assert.equal(validateMessageSchema({ type: "moveFiles", root: "", paths: [] }, schemas).ok, true);
});

test("optional missing and undefined omit fields but null and wrong types reject", () => {
  for (const message of [{ type: "stageGroup", root: "" },
    { type: "stageGroup", root: "", groups: undefined }]) {
    assert.deepEqual(validateMessageSchema(message, schemas), {
      ok: true, value: { type: "stageGroup", root: "" },
    });
  }
  for (const groups of [null, false, "", [1], [null], new Array(1)]) {
    assert.deepEqual(validateMessageSchema({ type: "stageGroup", root: "", groups }, schemas), {
      ok: false, code: "invalid_field", field: "groups", declared: "string[]?",
    });
  }
  const declaration = { sample: { text: "string?", flag: "boolean?" } };
  assert.deepEqual(validateMessageSchema({ type: "sample", text: "", flag: false }, declaration),
    { ok: true, value: { type: "sample", text: "", flag: false } });
});

test("required fields reject missing, undefined, null and coercible values", () => {
  for (const input of [undefined, null, 1, true, [], {}, new String("text")]) {
    assert.equal(validateMessageSchema({ type: "clientError", message: input }, schemas).code, "invalid_field");
  }
  assert.equal(validateMessageSchema({ type: "clientError" }, schemas).code, "invalid_field");
  for (const selected of [undefined, null, 0, "false", [], {}]) {
    assert.equal(validateMessageSchema({ type: "toggleGroup", root: "", group: "", selected }, schemas).code,
      "invalid_field");
  }
  for (const paths of [undefined, null, "a", [1], ["a", false], new Array(2)]) {
    assert.equal(validateMessageSchema({ type: "moveFiles", root: "", paths }, schemas).code, "invalid_field");
  }
});

test("enum constraints remain declared by the consumer", () => {
  const batch = { type: "selectBatch", root: "", group: "", size: "10", direction: "all" };
  assert.equal(validateMessageSchema(batch, schemas, enums).ok, true);
  assert.deepEqual(validateMessageSchema({ ...batch, size: "11" }, schemas, enums), {
    ok: false, code: "invalid_enum", field: "size", declared: "string",
  });
  assert.equal(validateMessageSchema({ type: "browseIgnored", root: "", query: "", prefix: "", direction: "up" },
    schemas, enums).ok, true);
  assert.equal(validateMessageSchema({ type: "browseIgnored", root: "", query: "", prefix: "", direction: "all" },
    schemas, enums).code, "invalid_enum");
  assert.equal(validateMessageSchema({ type: "ignoredPathAction", root: "", path: "", choice: "fix-rule" },
    schemas, enums).ok, true);
  assert.equal(validateMessageSchema({ type: "ignoredPathAction", root: "", path: "", choice: "bad" },
    schemas, enums).code, "invalid_enum");
});

test("ordinary malformed JSON values produce tagged failures, not exceptions", () => {
  for (const message of [null, undefined, false, 1, "", [], {}, { type: null }, { type: [] }]) {
    assert.deepEqual(validateMessageSchema(message, schemas), { ok: false, code: "not_message" });
  }
  assert.deepEqual(validateMessageSchema({ type: "private-unknown-type" }, schemas),
    { ok: false, code: "unknown_type" });
});

test("own property checks reject prototype lookups and inherited fields", () => {
  for (const type of ["constructor", "toString", "__proto__"]) {
    assert.equal(validateMessageSchema({ type }, schemas).code, "unknown_type");
  }
  assert.equal(validateMessageSchema(Object.create({ type: "ready" }), schemas).code, "not_message");
  const inherited = Object.assign(Object.create({ message: "inherited" }), { type: "clientError" });
  assert.equal(validateMessageSchema(inherited, schemas).code, "invalid_field");
  const arrayMessage = [];
  arrayMessage.type = "ready";
  assert.equal(validateMessageSchema(arrayMessage, schemas).code, "not_message");
  const dangerousSchema = JSON.parse('{"sample":{"__proto__":"string"}}');
  const message = JSON.parse('{"type":"sample","__proto__":"safe"}');
  const result = validateMessageSchema(message, dangerousSchema);
  assert.equal(result.ok, true);
  assert.equal(Object.getPrototypeOf(result.value), Object.prototype);
  assert.equal(Object.getOwnPropertyDescriptor(result.value, "__proto__").value, "safe");
});

test("invalid declarations and enum configurations fail closed", () => {
  for (const declarations of [null, [], false, { sample: null }, { sample: [] },
    { sample: { x: "number" } }, { sample: { x: "string??" } },
    { sample: { x: null } }, { sample: { type: "string" } }]) {
    assert.equal(validateMessageSchema({ type: "sample" }, declarations).code, "invalid_schema");
  }
  for (const constraints of [null, [], { ready: null }, { ready: [] }, { ready: { other: [] } }]) {
    assert.equal(validateMessageSchema({ type: "ready" }, schemas, constraints).code, "invalid_schema");
  }
  assert.equal(validateMessageSchema({ type: "clientError", message: "text" }, schemas,
    { clientError: { message: "not-an-array" } }).code, "invalid_schema");
  assert.equal(validateMessageSchema({ type: "clientError", message: "text" }, schemas,
    { clientError: { message: [] } }).code, "invalid_enum");
});

test("domain-specific permissive additions are not implemented by the primitive", () => {
  assert.deepEqual(validateMessageSchema({ type: "refresh", root: "app-only" }, schemas),
    { ok: true, value: { type: "refresh" } });
  assert.deepEqual(validateMessageSchema({ type: "clientError", message: "", stack: "app-only" }, schemas),
    { ok: true, value: { type: "clientError", message: "" } });
});

test("canonical logs carry value-free diagnostic context with real caller attribution", () => {
  validateMessageSchema({ type: "clientError", message: { private: "private-schema-secret" } }, schemas);
  const logs = fs.readFileSync(logger.getActiveLogPath(), "utf8");
  assert.match(logs, /component="validateMessageSchema"/);
  assert.match(logs, /code=invalid_field, field="message", declared="string", present=true/);
  assert.match(logs, /code=invalid_enum/);
  assert.match(logs, /result=accepted, declared_fields=/);
  assert.doesNotMatch(logs, /private-schema-secret|private-payload-marker|private-unknown-type/);
});
