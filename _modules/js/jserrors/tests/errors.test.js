"use strict";

// Public taxonomy and non-disclosure regressions, the same cases as py/pyerrors/tests.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const errors = require("..");

const {
  AuthenticationError, ConflictError, CortexError, DependencyUnavailableError, DOMAIN_CODE,
  ERROR_DEFINITIONS, ErrorCode, InvalidParameterError, NotFoundError, OperationTimeoutError,
  PermissionDeniedError, ResourceExhaustedError, classifyError, publicError, toReport,
} = errors;

const SECRET = "private-canary-value";
const system = (code) => Object.assign(new Error(SECRET), { code });

test("explicit error matrix and registry", () => {
  const cases = [
    [new CortexError(), "internal_error"],
    [new InvalidParameterError(), "invalid_parameter"],
    [new AuthenticationError(), "unauthenticated"],
    [new PermissionDeniedError(), "forbidden"],
    [new NotFoundError(), "not_found"],
    [new ConflictError(), "conflict"],
    [new DependencyUnavailableError(), "dependency_unavailable"],
    [new OperationTimeoutError(), "timeout"],
    [new ResourceExhaustedError(), "resource_exhausted"],
    [new CortexError(ErrorCode.METHOD_NOT_ALLOWED), "method_not_allowed"],
  ];
  assert.deepEqual(Object.keys(ERROR_DEFINITIONS).sort(), Object.values(ErrorCode).sort());
  for (const [error, code] of cases) {
    const definition = classifyError(error);
    assert.equal(definition.code, code);
    assert.equal(error.message, definition.message);
    assert.deepEqual(publicError(error), { error: { code, message: definition.message } });
  }
  assert.ok(Object.isFrozen(ERROR_DEFINITIONS));
  assert.ok(Object.isFrozen(ERROR_DEFINITIONS.internal_error));
  assert.throws(() => new CortexError("nonsense"), RangeError);
});

test("runtime classification", () => {
  for (const [error, code] of [
    [system("ETIMEDOUT"), "timeout"],
    [new DOMException(SECRET, "TimeoutError"), "timeout"],
    [system("EACCES"), "forbidden"],
    [system("EPERM"), "forbidden"],
    [system("ENOENT"), "not_found"],
    [system("ECONNREFUSED"), "dependency_unavailable"],
    [system("EPIPE"), "dependency_unavailable"],
    [system("ERR_SQLITE_ERROR"), "dependency_unavailable"],
    [system("ENOTFOUND"), "internal_error"],
    [new TypeError(SECRET), "internal_error"],
    [new RangeError(SECRET), "internal_error"],
    [new AggregateError([], SECRET), "internal_error"],
  ]) {
    assert.equal(classifyError(error).code, code);
  }
});

test("a domain class is recognized by its mark, never by its name", () => {
  class ProcessError extends Error {}
  class ProcessTimeout extends ProcessError {}
  assert.equal(classifyError(new ProcessTimeout()).code, "internal_error");
  Object.defineProperty(ProcessError, DOMAIN_CODE, { value: "dependency_unavailable" });
  assert.equal(classifyError(new ProcessTimeout()).code, "dependency_unavailable");
  Object.defineProperty(ProcessTimeout, DOMAIN_CODE, { value: "timeout" });
  assert.equal(classifyError(new ProcessTimeout()).code, "timeout");
});

test("runtime detail is never public", () => {
  function raiseIt() {
    const error = new Error(`${SECRET}\n    at ${SECRET} (/etc/${SECRET}:1:1)`, { cause: new Error(SECRET) });
    error.detail = SECRET;
    throw error;
  }
  let caught;
  try {
    raiseIt();
  } catch (error) {
    caught = error;
  }
  assert.ok(!JSON.stringify(publicError(caught)).includes(SECRET));
  assert.deepEqual(Object.keys(publicError(caught).error), ["code", "message"]);
  const report = toReport(caught);
  assert.equal(report.exceptionType, "Error");
  assert.equal(report.frames.at(-1).function, "raiseIt");
  assert.equal(report.frames.at(-1).filename, __filename);
  assert.ok(!JSON.stringify(report).includes(SECRET));
});

test("a message changed after capture yields no frames rather than its old text", () => {
  const error = new Error(`first\n    at ${SECRET} (/x:1:1)`);
  assert.ok(String(error.stack).includes(SECRET));
  error.message = "second";
  assert.deepEqual(toReport(error).frames, []);
});

test("mutated attributes do not become public", () => {
  const error = new InvalidParameterError();
  error.message = SECRET;
  error.code = SECRET;
  assert.equal(classifyError(error).code, "invalid_parameter");
  error._code = SECRET;
  assert.equal(classifyError(error).code, "internal_error");
  assert.ok(!JSON.stringify(publicError(error)).includes(SECRET));
});

test("control flow and thrown non-errors are not classified", () => {
  for (const value of [undefined, null, SECRET, { code: "ENOENT" }, system("ABORT_ERR"), AbortSignal.abort().reason]) {
    assert.throws(() => classifyError(value), TypeError);
  }
});

test("the family requires nothing outside itself", () => {
  for (const name of ["index", "codes", "exceptions", "classification", "report"]) {
    const text = fs.readFileSync(path.join(__dirname, "..", `${name}.js`), "utf-8");
    for (const [, from] of text.matchAll(/require\("([^"]+)"\)/g)) assert.ok(from.startsWith("./"), from);
  }
});
