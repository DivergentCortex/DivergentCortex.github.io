# pyprocess architecture

The service supplies fixed argv and an explicit environment. process.py starts a
new POSIX session, captures both output streams with nonblocking selectors, and
applies a monotonic deadline and shared byte ceiling. Failed execution terminates
the process group before reaping the child. Successful service startup transfers
lifecycle responsibility to the caller.

Readiness polling shares the canonical timing boundary while leaving probe I/O
timeouts with the caller. No consequential command is automatically retried.
The module does not interpret PostgreSQL policy, authorize callers, store secrets,
or write audit records. Cortex-pg records intent before calling it and owns
isolated-instance teardown.

session_bus.py supplies `session_bus_environment()`, a pure function returning the one-entry
mapping `{DBUS_SESSION_BUS_ADDRESS: address}` for a child environment. A non-blank existing
`DBUS_SESSION_BUS_ADDRESS` wins; otherwise the address is
`unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus`. Reads go through `pyconfig.get_env`; it
writes no environment and touches neither the disk nor the bus. Identity resolution does not
call it. The TypeScript mirror is `sessionBusEnvironment()`; both run the cases in
`ts/tsprocess/tests/session_bus_cases.json`.

managed.py supplies `spawn_managed(argv, *, options)`, the streamed provider lifecycle.
It launches a direct child without a shell and returns a `ManagedProcess`
holding the actual pid. managed_io.py runs stdin delivery and one reader thread per
pipe (incremental UTF-8, one shared byte cap, optional listeners). managed_group.py
probes and signals the cleanup scope (POSIX session group, or the direct child on
Windows). Termination is TERM, the configured grace, then KILL, with one-second
bounds on reaping and draining. The first failure reason is retained in
`ManagedResult`; group absence is reported only on native evidence. Log lines use the
shared `pyprocess` target from log_target.py and carry no argv, env, input or output
text. `spawn_detached` is a separate, unchanged surface. Contract:
[managed-process.md](managed-process.md).

The package initializer only re-exports the API. See [API](README.md),
[file map](INDEX.md), and [decision history](CHANGELOG.md).
