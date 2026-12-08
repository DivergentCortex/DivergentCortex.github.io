import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { utcBackupTimestamp, utcIsoTimestamp, utcJobTimestamp } from "../dist/index.js";

const cases = JSON.parse(readFileSync(new URL("./job_clock_cases.json", import.meta.url), "utf8"));

for (const { instant, expected } of cases) {
  test(`utcJobTimestamp formats ${instant} as ${expected}`, () => {
    mock.timers.enable({ apis: ["Date"], now: new Date(instant).getTime() });
    try {
      const result = utcJobTimestamp();
      assert.equal(result, expected);
      assert.match(result, /^[0-9]{14}$/);
    } finally {
      mock.timers.reset();
    }
  });
}

for (const { instant, backup } of cases) {
  test(`utcBackupTimestamp formats ${instant} as ${backup}`, () => {
    mock.timers.enable({ apis: ["Date"], now: new Date(instant).getTime() });
    try {
      const result = utcBackupTimestamp();
      assert.equal(result, backup);
      assert.equal(result, new Date(instant).toISOString().replace(/[:.]/g, "-").slice(0, 23));
      assert.match(result, /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}-[0-9]{2}-[0-9]{2}-[0-9]{3}$/);
    } finally {
      mock.timers.reset();
    }
  });
}

for (const { instant } of cases) {
  test(`utcIsoTimestamp formats ${instant} as a standard ISO instant`, () => {
    mock.timers.enable({ apis: ["Date"], now: new Date(instant).getTime() });
    try {
      const result = utcIsoTimestamp();
      assert.equal(result, instant);
      assert.match(result, /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/);
    } finally {
      mock.timers.reset();
    }
  });
}

test("utcIsoTimestamp reads the clock on each call", () => {
  mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-31T23:59:59.000Z") });
  try {
    assert.equal(utcIsoTimestamp(), "2026-12-31T23:59:59.000Z");
    mock.timers.tick(1000);
    assert.equal(utcIsoTimestamp(), "2027-01-01T00:00:00.000Z");
  } finally {
    mock.timers.reset();
  }
});

test("utcJobTimestamp ignores the process timezone offset", () => {
  mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-06-15T07:30:00.000Z") });
  try {
    assert.equal(utcJobTimestamp(), "20260615073000");
  } finally {
    mock.timers.reset();
  }
});

test("utcJobTimestamp reads the clock on each call and does not claim uniqueness", () => {
  mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-31T23:59:59.000Z") });
  try {
    const first = utcJobTimestamp();
    assert.equal(first, utcJobTimestamp());
    mock.timers.tick(1000);
    assert.equal(utcJobTimestamp(), "20270101000000");
  } finally {
    mock.timers.reset();
  }
});
