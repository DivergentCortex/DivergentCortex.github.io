import assert from "node:assert/strict";
import { test } from "node:test";
import { formatCmtraceTime, formatLocalDateStamp } from "../dist/index.js";
import { _cmtraceTime } from "../../tslogger/dist/index.js";

test("CMTrace output matches the existing logger bytes", () => {
  for (const date of [new Date(2026, 0, 2, 3, 4, 5, 6), new Date(2024, 1, 29, 23, 59, 59, 999), new Date(2026, 9, 25, 0, 0, 0, 0)]) {
    assert.deepEqual(formatCmtraceTime(date), _cmtraceTime(date));
  }
  assert.deepEqual(formatCmtraceTime(new Date(2026, 0, 2, 3, 4, 5, 6)), ["03:04:05.006", "01-02-2026"]);
  assert.equal(formatLocalDateStamp(new Date(2026, 0, 2)), "20260102");
  assert.throws(() => formatCmtraceTime(new Date(NaN)), TypeError);
  assert.throws(() => formatLocalDateStamp(new Date(NaN)), TypeError);
});
