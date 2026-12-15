// Date parsing and formatting against the cases every language runs.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  coerceDate,
  formatLocalDate,
  formatLocalDateTime,
  normalizeIngestionDate,
  shiftLocalDate,
} from "../dist/index.js";

const cases = JSON.parse(readFileSync(new URL("./date_cases.json", import.meta.url), "utf8"));
process.env.TZ = cases.tz;

for (const { value, expected } of [...cases.strings, ...cases.numbers]) {
  test(`accepts ${JSON.stringify(value)}`, () => {
    assert.equal(formatLocalDateTime(value), expected);
    assert.equal(formatLocalDate(value), expected.slice(0, 10));
  });
}

for (const value of cases.refused) {
  test(`refuses text ${JSON.stringify(value)}`, () => {
    assert.throws(() => coerceDate(value), TypeError);
  });
}

const refusedValues = [null, undefined, true, Number.NaN, Infinity, {}, [], new Date(Number.NaN)];
for (const value of [...refusedValues, ...cases.numbers_refused]) {
  test(`refuses value ${String(value)}`, () => {
    assert.throws(() => coerceDate(value), TypeError);
  });
}

for (const { value, days, expected } of cases.shift) {
  test(`shifts ${value} by ${days}`, () => {
    assert.equal(shiftLocalDate(value, days), expected);
  });
}

for (const { value, days } of cases.shift_refused) {
  test(`refuses to shift ${value}`, () => {
    assert.throws(() => shiftLocalDate(value, days), TypeError);
  });
}

test("shift refuses fractional days and an out of range result", () => {
  assert.throws(() => shiftLocalDate("2026-01-01", 1.5), TypeError);
  assert.throws(() => shiftLocalDate("9999-12-31", 1), RangeError);
});

test("normalizeIngestionDate reports the source type and local text", () => {
  const given = new Date("2026-06-27T17:06:30.020Z");
  const result = normalizeIngestionDate(given);
  assert.equal(result.original, given);
  assert.equal(result.sourceType, "datetime");
  assert.notEqual(result.datetime, given);
  assert.equal(result.localDate, "2026-06-27");
  assert.equal(result.localDateTime, "2026-06-27 10:06:30");
  assert.equal(normalizeIngestionDate("20260627").sourceType, "string");
  assert.equal(normalizeIngestionDate(1767268800).sourceType, "epoch-seconds");
});
