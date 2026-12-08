import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { elapsedMs, nextLocalClockEpochMs, nowEpochMs } from "../dist/index.js";

const cases = JSON.parse(readFileSync(new URL("./reset_clock_cases.json", import.meta.url), "utf8"));

function withTimezone(name, run) {
  const previous = process.env.TZ;
  process.env.TZ = name;
  try {
    run();
  } finally {
    if (previous === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = previous;
    }
  }
}

for (const c of cases.next_local) {
  test(`nextLocalClockEpochMs ${c.name} (${c.tz})`, () => {
    withTimezone(c.tz, () => {
      const now = Date.parse(c.now);
      const result = nextLocalClockEpochMs(c.hour, c.minute, c.meridiem, now);
      assert.equal(result, Date.parse(c.expected));
      assert.ok(result > now);
    });
  });
}

for (const c of cases.elapsed) {
  test(`elapsedMs ${c.start} to ${c.now}`, () => {
    assert.equal(elapsedMs(c.start, c.now), c.expected);
  });
}

for (const c of cases.invalid) {
  test(`nextLocalClockEpochMs rejects ${JSON.stringify(c)}`, () => {
    const expected = c.error === "range" ? RangeError : TypeError;
    assert.throws(() => nextLocalClockEpochMs(c.hour, c.minute, c.meridiem, 0), expected);
  });
}

test("nowEpochMs and the defaults read the clock on each call", () => {
  mock.timers.enable({ apis: ["Date"], now: 5000 });
  try {
    assert.equal(nowEpochMs(), 5000);
    assert.equal(elapsedMs(1000), 4000);
    mock.timers.tick(1000);
    assert.equal(nowEpochMs(), 6000);
    withTimezone("UTC", () => {
      assert.equal(nextLocalClockEpochMs(0, 1), 60000);
    });
  } finally {
    mock.timers.reset();
  }
});
