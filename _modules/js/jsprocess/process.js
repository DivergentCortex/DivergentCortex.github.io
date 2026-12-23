"use strict";

// Bounded POSIX command execution for fleet services: no shell, an explicit environment, a deadline, a
// combined stdout and stderr byte limit, and no implicit retries. Same contract as py/pyprocess. Errors carry
// fixed messages: neither the command arguments nor the captured output ever appear in them.

const { spawn } = require("child_process");

const DEFAULT_MAX_OUTPUT_BYTES = 1048576;
const DEFAULT_INTERVAL_MS = 100;
const KILL_SIGNAL = "SIGKILL";
const NO_EXIT_CODE = -1;

class ProcessError extends Error {
  // code is the operating system's error code when the command could not be started (ENOENT, EACCES), else null.
  constructor(message, code) {
    super(message);
    this.name = "ProcessError";
    this.code = code || null;
  }
}

class ProcessTimeout extends ProcessError {
  constructor(message) {
    super(message);
    this.name = "ProcessTimeout";
  }
}

class ProcessOutputLimit extends ProcessError {
  constructor(message) {
    super(message);
    this.name = "ProcessOutputLimit";
  }
}

// The registry codes jserrors classifies these classes as.
const DOMAIN_CODE = Symbol.for("divergentcortex.errorCode");
Object.defineProperty(ProcessError, DOMAIN_CODE, { value: "dependency_unavailable" });
Object.defineProperty(ProcessTimeout, DOMAIN_CODE, { value: "timeout" });
Object.defineProperty(ProcessOutputLimit, DOMAIN_CODE, { value: "resource_exhausted" });

function isPositive(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function checkArguments(argv, options) {
  if (process.platform === "win32") {
    throw new ProcessError("This process implementation requires POSIX process groups.");
  }
  if (!Array.isArray(argv) || argv.length === 0 || argv.some((a) => typeof a !== "string")) {
    throw new TypeError("Use a nonempty array of string arguments, never a shell command string.");
  }
  if (!options || typeof options !== "object") {
    throw new TypeError("Process options are required: timeoutMs and env.");
  }
  if (!isPositive(options.timeoutMs)) {
    throw new RangeError("Process deadline must be finite and positive.");
  }
  if (!options.env || typeof options.env !== "object") {
    throw new TypeError("Process environment must be given explicitly.");
  }
  if (options.maxOutputBytes !== undefined && !(Number.isInteger(options.maxOutputBytes) && options.maxOutputBytes > 0)) {
    throw new RangeError("Process output bound must be a positive integer.");
  }
  if (options.stdin !== undefined && typeof options.stdin !== "string" && !Buffer.isBuffer(options.stdin)) {
    throw new TypeError("Process stdin must be a string or a Buffer.");
  }
}

// Runs argv[0] with the rest as arguments. options: timeoutMs (required), env (required, the whole
// environment the command gets), cwd, maxOutputBytes (default 1 MiB, stdout and stderr together), stdin (string
// or Buffer, written then closed; without it stdin is closed at launch). Resolves {returncode, stdout, stderr,
// signal}; a nonzero exit is returned for the caller to interpret, not thrown. Rejects with ProcessTimeout,
// ProcessOutputLimit or ProcessError. A timeout, an excess of output or a start failure kills the command's
// whole process group. Successful commands may intentionally start services; callers own their cleanup.
async function runCommand(argv, options) {
  checkArguments(argv, options);
  const limit = options.maxOutputBytes || DEFAULT_MAX_OUTPUT_BYTES;
  const hasStdin = options.stdin !== undefined;
  return new Promise((resolve, reject) => {
    const out = [];
    const err = [];
    let settled = false;
    let timer = null;
    let child = null;

    function killGroup() {
      if (child && child.pid) {
        try {
          process.kill(-child.pid, KILL_SIGNAL);
        } catch (e) {
          // The group is already gone.
        }
      }
    }

    function finish(error, result) {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      if (error) {
        killGroup();
        reject(error);
      } else {
        resolve(result);
      }
    }

    try {
      child = spawn(argv[0], argv.slice(1), {
        cwd: options.cwd, env: options.env, shell: false, detached: true, stdio: [hasStdin ? "pipe" : "ignore", "pipe", "pipe"],
      });
    } catch (e) {
      reject(new ProcessError("Command could not be started.", e.code));
      return;
    }
    timer = setTimeout(() => finish(new ProcessTimeout("Command exceeded its configured deadline.")), options.timeoutMs);
    child.on("error", (e) => finish(new ProcessError("Command could not be started.", e.code)));
    for (const [stream, chunks] of [[child.stdout, out], [child.stderr, err]]) {
      stream.on("data", (chunk) => {
        chunks.push(chunk);
        // bytesRead is the stream's own count of what it has received, so the two streams share one limit.
        if (child.stdout.bytesRead + child.stderr.bytesRead > limit) {
          finish(new ProcessOutputLimit("Command exceeded its configured output limit."));
        }
      });
    }
    child.on("close", (code, signal) => finish(null, {
      returncode: code === null ? NO_EXIT_CODE : code,
      stdout: Buffer.concat(out).toString("utf8"),
      stderr: Buffer.concat(err).toString("utf8"),
      signal: signal || null,
    }));
    if (hasStdin) {
      // A command that exits without reading all of its input is not an error.
      child.stdin.on("error", () => {});
      child.stdin.end(options.stdin);
    }
  });
}

// Polls a bounded readiness probe and resolves with its first truthy result. options: timeoutMs (required),
// intervalMs (default 100). The deadline prevents new attempts; a probe already running may finish after it.
// A probe that returns a falsy value is tried again; an exception propagates. Never retries a command.
async function waitFor(probe, options) {
  const interval = options && options.intervalMs !== undefined ? options.intervalMs : DEFAULT_INTERVAL_MS;
  if (!options || !isPositive(options.timeoutMs) || !isPositive(interval)) {
    throw new RangeError("Readiness deadline and interval must be finite and positive.");
  }
  let expired = false;
  const deadline = setTimeout(() => { expired = true; }, options.timeoutMs);
  try {
    while (!expired) {
      const result = await probe();
      if (result) {
        return result;
      }
      await new Promise((resolve) => setTimeout(resolve, interval));
    }
  } finally {
    clearTimeout(deadline);
  }
  throw new ProcessTimeout("Readiness probe exceeded its configured deadline.");
}

module.exports = { runCommand, waitFor, ProcessError, ProcessTimeout, ProcessOutputLimit, DEFAULT_MAX_OUTPUT_BYTES };
