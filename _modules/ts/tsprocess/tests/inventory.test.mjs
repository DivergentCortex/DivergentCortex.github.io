import assert from "node:assert/strict";
import { test } from "node:test";
import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initLog } from "../../tslogger/dist/index.js";
import { ProcessError, ProcessTimeout, listTmuxPanes, processTreeSnapshot } from "../dist/index.js";

initLog(join(mkdtempSync(join(tmpdir(), "tsprocess-inventory-")), "inventory.log"));
const posix = process.platform === "linux";

// The readers run the real command runner against a stand-in executable placed first on an
// explicit PATH, so each outcome of the system's answer is exercised without a tmux server.
function standIn(name, script) {
  const dir = mkdtempSync(join(tmpdir(), "tsprocess-standin-"));
  const file = join(dir, name);
  writeFileSync(file, `#!/bin/sh\n${script}\n`);
  chmodSync(file, 0o755);
  return { PATH: dir };
}

const options = (env, timeoutSeconds = 5) => ({ env, timeoutSeconds });

test("lists panes, dead and live, keeping a session name that contains the separator", { skip: !posix }, async () => {
  const env = standIn("tmux", "printf '101|0|alpha\\n102|1|beta|gamma\\n'");
  const inventory = await listTmuxPanes(options(env));
  assert.equal(inventory.state, "listed");
  assert.deepEqual(inventory.panes, [
    { panePid: 101, paneDead: false, sessionName: "alpha" },
    { panePid: 102, paneDead: true, sessionName: "beta|gamma" },
  ]);
  assert.equal(inventory.malformedRow, null);
});

test("a successful empty listing is listed with no panes", { skip: !posix }, async () => {
  const inventory = await listTmuxPanes(options(standIn("tmux", "exit 0")));
  assert.equal(inventory.state, "listed");
  assert.deepEqual(inventory.panes, []);
});

test("a stopped server is server_not_running, a missing socket is socket_missing", { skip: !posix }, async () => {
  const stopped = await listTmuxPanes(options(standIn("tmux", "echo 'no server running on /tmp/tmux-1000/default' >&2; exit 1")));
  assert.equal(stopped.state, "server_not_running");
  assert.equal(stopped.returncode, 1);
  const missing = await listTmuxPanes(options(standIn(
    "tmux", "echo 'error connecting to /tmp/tmux-1000/default (No such file or directory)' >&2; exit 1")));
  assert.equal(missing.state, "socket_missing");
});

test("a permission failure and any other nonzero exit are unavailable, never absence", { skip: !posix }, async () => {
  const denied = await listTmuxPanes(options(standIn(
    "tmux", "echo 'error connecting to /tmp/tmux-1000/default (Permission denied)' >&2; exit 1")));
  assert.equal(denied.state, "unavailable");
  const failed = await listTmuxPanes(options(standIn("tmux", "echo boom >&2; exit 2")));
  assert.equal(failed.state, "unavailable");
  assert.equal(failed.returncode, 2);
  assert.equal(failed.detail, "boom\n");
});

test("a row that does not parse is malformed and names its 1-based row", { skip: !posix }, async () => {
  for (const [row, bad] of [["abc|0|x", 2], ["0|0|x", 2], ["5|2|x", 2], ["5|0|", 2], ["5|0", 2]]) {
    const env = standIn("tmux", `printf '101|0|ok\\n${row}\\n'`);
    const inventory = await listTmuxPanes(options(env));
    assert.equal(inventory.state, "malformed", row);
    assert.equal(inventory.malformedRow, bad, row);
    assert.deepEqual(inventory.panes, []);
  }
});

test("a command that cannot start throws ProcessError, a deadline throws ProcessTimeout", { skip: !posix }, async () => {
  await assert.rejects(listTmuxPanes(options({ PATH: "/nonexistent" })), (error) => {
    assert.ok(error instanceof ProcessError);
    assert.equal(error.message, "Command could not be started.");
    return true;
  });
  await assert.rejects(listTmuxPanes(options(standIn("tmux", "while :; do :; done"), 0.2)), ProcessTimeout);
});

test("the deadline and the environment must be explicit", async () => {
  await assert.rejects(listTmuxPanes({ env: { PATH: "/bin" }, timeoutSeconds: 0 }), RangeError);
  await assert.rejects(listTmuxPanes({ env: null, timeoutSeconds: 1 }), TypeError);
});

test("the process tree maps pid to parent and command, skipping short rows", { skip: !posix }, async () => {
  const env = standIn("ps", "printf '    1     0 systemd\\n  200     1 my command  \\n  300 200\\n  400   200 bash\\n'");
  const tree = await processTreeSnapshot(options(env));
  assert.equal(tree.returncode, 0);
  assert.deepEqual([...tree.rows.entries()], [[1, [0, "systemd"]], [200, [1, "my command  "]], [400, [200, "bash"]]]);
});

test("an unavailable ps is a null tree, never an empty one", { skip: !posix }, async () => {
  const tree = await processTreeSnapshot(options(standIn("ps", "echo denied >&2; exit 1")));
  assert.equal(tree.rows, null);
  assert.equal(tree.returncode, 1);
  assert.equal(tree.detail, "denied\n");
});

test("a garbled pid or ppid refuses the whole inventory", { skip: !posix }, async () => {
  await assert.rejects(processTreeSnapshot(options(standIn("ps", "printf '12x 1 sh\\n'"))), RangeError);
  await assert.rejects(processTreeSnapshot(options(standIn("ps", "printf '12 y sh\\n'"))), RangeError);
});

test("the real ps lists this process with its parent", { skip: !posix }, async () => {
  const tree = await processTreeSnapshot(options({ PATH: "/bin:/usr/bin", LC_ALL: "C" }, 10));
  assert.ok(tree.rows instanceof Map);
  assert.equal(tree.rows.get(process.pid)?.[0], process.ppid);
});
