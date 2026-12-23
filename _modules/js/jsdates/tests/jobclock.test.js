"use strict";

// Runtime job clock against the fixtures every language runs.
const test = require("node:test");
const { mock } = require("node:test");
const assert = require("node:assert/strict");
const cases = require("../../../ts/tsdates/tests/job_clock_cases.json");
const { utcBackupTimestamp, utcJobTimestamp } = require("../index.js");

for (const { instant, expected, backup } of cases) {
  test(`job clocks format ${instant}`, () => {
    mock.timers.enable({ apis: ["Date"], now: new Date(instant).getTime() });
    try {
      assert.equal(utcJobTimestamp(), expected);
      assert.equal(utcBackupTimestamp(), backup);
    } finally {
      mock.timers.reset();
    }
  });
}
