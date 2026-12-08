import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sessionBusEnvironment, SESSION_BUS_VARIABLE } from "../dist/index.js";

const cases = JSON.parse(readFileSync(new URL("./session_bus_cases.json", import.meta.url), "utf8"));
const NAMES = ["DBUS_SESSION_BUS_ADDRESS", "XDG_RUNTIME_DIR"];

function withEnvironment(env, uid, run) {
  const saved = Object.fromEntries(NAMES.map((name) => [name, process.env[name]]));
  const savedGetuid = process.getuid;
  for (const name of NAMES) delete process.env[name];
  for (const [name, value] of Object.entries(env)) process.env[name] = value;
  process.getuid = () => uid;
  try {
    return run();
  } finally {
    process.getuid = savedGetuid;
    for (const name of NAMES) {
      if (saved[name] === undefined) delete process.env[name];
      else process.env[name] = saved[name];
    }
  }
}

for (const { name, env, uid, expected } of cases) {
  test(`sessionBusEnvironment: ${name}`, () => {
    const result = withEnvironment(env, uid, () => sessionBusEnvironment());
    assert.deepEqual(result, { DBUS_SESSION_BUS_ADDRESS: expected });
  });
}

test("variable name is exported", () => {
  assert.equal(SESSION_BUS_VARIABLE, "DBUS_SESSION_BUS_ADDRESS");
});

test("does not write this process environment", () => {
  withEnvironment({}, 1000, () => {
    sessionBusEnvironment();
    assert.equal(process.env.DBUS_SESSION_BUS_ADDRESS, undefined);
  });
});

test("throws when a uid is needed and getuid is missing", () => {
  const saved = process.getuid;
  const savedDbus = process.env.DBUS_SESSION_BUS_ADDRESS;
  const savedXdg = process.env.XDG_RUNTIME_DIR;
  delete process.env.DBUS_SESSION_BUS_ADDRESS;
  delete process.env.XDG_RUNTIME_DIR;
  process.getuid = undefined;
  try {
    assert.throws(() => sessionBusEnvironment(), /process\.getuid/);
  } finally {
    process.getuid = saved;
    if (savedDbus !== undefined) process.env.DBUS_SESSION_BUS_ADDRESS = savedDbus;
    if (savedXdg !== undefined) process.env.XDG_RUNTIME_DIR = savedXdg;
  }
});
