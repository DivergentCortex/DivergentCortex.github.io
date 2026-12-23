# jsprocess

The canonical JavaScript process execution family. It follows `py/pyprocess` and the process doctrine:
POSIX only, no shell, an explicit environment, a deadline, one combined stdout and stderr byte limit, no
implicit retries, and fixed error messages that never carry the command arguments or the output.

## Loading

```js
const { runCommand, waitFor, ProcessError, ProcessTimeout, ProcessOutputLimit } = require("./_modules/js/jsprocess");

const result = await runCommand(["git", "status", "--porcelain"], { timeoutMs: 30000, env: process.env, cwd: repo });
// {returncode, stdout, stderr, signal}; a nonzero exit is returned for the caller to read, not thrown.
```

The project base contains one `_modules` symlink to the whole modules repository; import by a
project-relative path or the project's one `@modules/*` alias.

## API

- `runCommand(argv, {timeoutMs, env, cwd, maxOutputBytes = 1048576, stdin})` resolves
  `{returncode, stdout, stderr, signal}`. `argv` is a nonempty array of strings, never a shell string.
  `timeoutMs` and `env` are required: the command gets exactly the environment given. `stdin` (string or
  Buffer) is written then closed under the same deadline; without it stdin is closed at launch, and a command
  that exits without reading it is not an error. A deadline, an excess of output, or a start failure kills the
  command's whole process group.
- `waitFor(probe, {timeoutMs, intervalMs = 100})` polls a readiness probe (sync or async) and resolves with
  its first truthy result. The deadline stops new attempts; an exception from the probe propagates.
- Errors: `ProcessError` (the command could not be started; `code` holds the operating system code such as
  `ENOENT`, else `null`), `ProcessTimeout` and `ProcessOutputLimit`, both subclasses. Messages are fixed text.
- Retries are the caller's decision: nothing here retries a command.

Run the tests with `node --test js/jsprocess/tests` from the modules repository root.
