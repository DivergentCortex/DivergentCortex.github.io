"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const os = require("node:os");
const path = require("node:path");
const { expandHome, joinPath } = require("../index");

test("expandHome turns a leading ~ into the home directory", () => {
  assert.equal(expandHome("~"), os.homedir());
  assert.equal(expandHome("~/projects/x"), path.join(os.homedir(), "projects", "x"));
});

test("expandHome leaves other values as written", () => {
  assert.equal(expandHome("~other/x"), "~other/x");
  assert.equal(expandHome("/abs/~/x"), "/abs/~/x");
  assert.equal(expandHome(""), "");
  assert.equal(expandHome(undefined), undefined);
});

test("joinPath still joins and normalizes", () => {
  assert.equal(joinPath("a", "b", "..", "c"), path.join("a", "c"));
});

