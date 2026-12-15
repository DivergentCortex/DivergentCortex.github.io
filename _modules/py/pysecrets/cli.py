"""cli.py - command-line entry point for pysecrets: set, list, status, rm, generate, exec.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.

Thin argparse wrapper over credentials.py. Holds no credential logic of its
own beyond argument parsing, output formatting, and the exec child-process
launch.

`set` reads the value from a getpass prompt, never a CLI argument: a value
passed as argv would land in shell history and in /proc/<pid>/cmdline for
the lifetime of the process, which is the exact plaintext-exposure class
this module exists to close (proposal/01-DESIGN.md section 5.5).

`exec` resolves one or more named secrets into the CHILD process environment
only and runs the given command. Two residual gaps, named here rather than
silently accepted (docs/CHANGELOG.md 2026.08.17.005, GAP 1 and GAP 2):

- Grandchild inheritance. Any process the child itself spawns inherits the
  injected variable by default POSIX environment semantics. This command
  hands the value off once at exec time and cannot scrub it from processes
  the child spawns afterward.
- /proc/<pid>/environ is same-UID readable. Once injected, the secret sits
  in the child's environ, readable by any process running as this same
  user, for that process's entire lifetime, not merely at exec time. This
  is not a regression against the plaintext-env-file pattern this command
  replaces, which put the same value in the same place for the same
  lifetime, and it is not an improvement on this specific axis either.

pylogger-backed logging (via audit()) covers pysecrets operations. Plain
print() covers CLI user-facing output: prompts and confirmations for set,
list, status, and rm. The two are never the same call.
"""
from __future__ import annotations

import argparse
import getpass
import os
import sys
import time
from typing import Any

from pyprocess import run_inherited

from .audit import audit, capture_caller
from .credentials import get_secret, list_secrets, remove_secret, set_secret
from .errors import (
    CredentialExists,
    CredentialNotFound,
    InvalidCredentialName,
    InvalidGenerationRequest,
    VaultError,
)
from .generation import DEFAULT_LENGTH, generate_postgres_dsn, generate_secret

__all__ = ["main"]

# Exit codes per proposal/02-OUTLINE.md section 4.8, plus the two generate adds.
_EXIT_OK = 0
_EXIT_NOT_FOUND = 1
_EXIT_BACKEND_UNAVAILABLE = 2
_EXIT_INVALID_NAME = 3
_EXIT_ALREADY_EXISTS = 4
_EXIT_INVALID_REQUEST = 5


def _cmd_set(name: str) -> int:
    value = getpass.getpass(f"Value for {name}: ")
    try:
        set_secret(name, value)
    except InvalidCredentialName as exc:
        print(str(exc), file=sys.stderr)
        return _EXIT_INVALID_NAME
    except VaultError as exc:
        print(str(exc), file=sys.stderr)
        return _EXIT_BACKEND_UNAVAILABLE
    print(f"Stored {name}.")
    return _EXIT_OK


def _cmd_list() -> int:
    try:
        entries = list_secrets()
    except VaultError as exc:
        print(str(exc), file=sys.stderr)
        return _EXIT_BACKEND_UNAVAILABLE
    if not entries:
        print("No credentials stored.")
        return _EXIT_OK
    for entry in entries:
        name = entry.get("name", "")
        meta = {k: v for k, v in entry.items() if k != "name"}
        print(f"{name}  {meta}")
    return _EXIT_OK


def _cmd_status(name: str) -> int:
    try:
        sec = get_secret(name)
    except CredentialNotFound as exc:
        print(str(exc), file=sys.stderr)
        return _EXIT_NOT_FOUND
    except InvalidCredentialName as exc:
        print(str(exc), file=sys.stderr)
        return _EXIT_INVALID_NAME
    except VaultError as exc:
        print(str(exc), file=sys.stderr)
        return _EXIT_BACKEND_UNAVAILABLE
    print(f"{sec.name}  {sec.metadata}")
    return _EXIT_OK


def _cmd_rm(name: str) -> int:
    answer = input(f"Remove {name}? [y/N] ")
    if answer.strip().lower() != "y":
        print("Cancelled.")
        return _EXIT_OK
    try:
        remove_secret(name)
    except CredentialNotFound as exc:
        print(str(exc), file=sys.stderr)
        return _EXIT_NOT_FOUND
    except InvalidCredentialName as exc:
        print(str(exc), file=sys.stderr)
        return _EXIT_INVALID_NAME
    except VaultError as exc:
        print(str(exc), file=sys.stderr)
        return _EXIT_BACKEND_UNAVAILABLE
    print(f"Removed {name}.")
    return _EXIT_OK


def _generate_exit_code(exc: VaultError) -> int:
    """Print the failure (names only, never a value) and map it to an exit code."""
    print(str(exc), file=sys.stderr)
    if isinstance(exc, CredentialExists):
        return _EXIT_ALREADY_EXISTS
    if isinstance(exc, InvalidGenerationRequest):
        return _EXIT_INVALID_REQUEST
    if isinstance(exc, InvalidCredentialName):
        return _EXIT_INVALID_NAME
    return _EXIT_BACKEND_UNAVAILABLE


def _cmd_generate_secret(name: str, length: int, encoding: str, rotate: bool) -> int:
    try:
        handle = generate_secret(name, length=length, encoding=encoding, overwrite=rotate)
    except VaultError as exc:
        return _generate_exit_code(exc)
    print(f"Stored {handle.name}.")
    return _EXIT_OK


def _cmd_generate_dsn(args: argparse.Namespace) -> int:
    try:
        handles = generate_postgres_dsn(
            args.prefix,
            args.roles,
            args.host,
            args.port,
            args.database,
            user_prefix=args.user_prefix,
            overwrite=args.rotate,
        )
    except VaultError as exc:
        return _generate_exit_code(exc)
    for handle in handles:
        print(f"Stored {handle.name}.")
    return _EXIT_OK


def _add_generate_parsers(subparsers: Any) -> None:
    generate_parser = subparsers.add_parser(
        "generate",
        help="Generate a random credential or PostgreSQL DSNs and store them. Prints names only.",
    )
    targets = generate_parser.add_subparsers(dest="target", required=True)

    secret_parser = targets.add_parser("secret", help="Generate one random secret.")
    secret_parser.add_argument("name", help="Credential name, <service>/<purpose>.")
    secret_parser.add_argument(
        "--length", type=int, default=DEFAULT_LENGTH, help="Characters in the stored value."
    )
    secret_parser.add_argument("--encoding", choices=("urlsafe", "hex"), default="urlsafe")
    secret_parser.add_argument(
        "--rotate", action="store_true", help="Replace the secret if it is already stored."
    )

    dsn_summary = (
        "Generate <prefix>/<role>-dsn for each role. Does NOT change any PostgreSQL role: "
        "each DSN is unusable until a provisioning step sets its password on the role."
    )
    dsn_parser = targets.add_parser("dsn", help=dsn_summary, description=dsn_summary)
    dsn_parser.add_argument("--prefix", required=True, help="Credential name prefix, e.g. palimpsest-v7.")
    dsn_parser.add_argument("--roles", nargs="+", required=True, help="Role names, e.g. owner engine reader.")
    dsn_parser.add_argument("--host", required=True)
    dsn_parser.add_argument("--port", type=int, required=True)
    dsn_parser.add_argument("--database", required=True)
    dsn_parser.add_argument(
        "--user-prefix",
        default=None,
        help="DSN user is <user-prefix>_<role>; without it the user is the role name.",
    )
    dsn_parser.add_argument(
        "--rotate", action="store_true", help="Replace DSNs that are already stored."
    )


def _parse_env_pairs(
    envs: list[str], parser: argparse.ArgumentParser
) -> list[tuple[str, str]]:
    """Split each 'VAR=service/purpose' entry. parser.error() exits on a bad one."""
    pairs = []
    for item in envs:
        var, sep, secret_name = item.partition("=")
        if not sep or not var:
            parser.error(f"--env expects VAR=name, got '{item}'")
        pairs.append((var, secret_name))
    return pairs


def _cmd_exec(pairs: list[tuple[str, str]], command: list[str]) -> int:
    """Reveal each named secret into the child environment only, then run it.

    Never writes a value to argv, stdout, or a temp file. audit() records the
    secret NAMES and the child command, never a revealed value. The audit
    call fires whether the child launches or subprocess.run() itself raises
    (FileNotFoundError, PermissionError, ...): a reveal() with no matching
    exec row is an unexplained gap in the forensic log.
    """
    caller = capture_caller()
    start = time.monotonic()
    resolved: dict[str, str] = {}
    for var, secret_name in pairs:
        try:
            resolved[var] = get_secret(secret_name).reveal()
        except CredentialNotFound as exc:
            print(str(exc), file=sys.stderr)
            return _EXIT_NOT_FOUND
        except InvalidCredentialName as exc:
            print(str(exc), file=sys.stderr)
            return _EXIT_INVALID_NAME
        except VaultError as exc:
            print(str(exc), file=sys.stderr)
            return _EXIT_BACKEND_UNAVAILABLE

    child_env = dict(os.environ)
    child_env.update(resolved)
    secret_names = ",".join(secret_name for _, secret_name in pairs)
    try:
        audit("exec", "*", "attempt", caller, detail=f"secrets={secret_names}")
        returncode = run_inherited(command, env=child_env)
    except OSError as exc:
        duration_ms = int((time.monotonic() - start) * 1000)
        audit(
            "exec",
            "*",
            "error",
            caller,
            duration_ms=duration_ms,
            detail=f"secrets={secret_names} cmd={' '.join(command)} launch_error={type(exc).__name__}: {exc}",
        )
        raise
    finally:
        # Python cannot reliably zero a str (documented limitation, R3 in
        # proposal/01-DESIGN.md); dropping these references once
        # subprocess.run returns or raises is the only thing this process
        # can still do about it.
        del resolved
        del child_env

    duration_ms = int((time.monotonic() - start) * 1000)
    audit(
        "exec",
        "*",
        "success",
        caller,
        duration_ms=duration_ms,
        detail=f"secrets={secret_names} cmd={' '.join(command)} exit_code={returncode}",
    )
    return returncode


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="pysecrets", description="Fleet credential CLI.")
    subparsers = parser.add_subparsers(dest="command", required=True)

    set_parser = subparsers.add_parser("set", help="Store a credential. Prompts for the value.")
    set_parser.add_argument("name", help="Credential name, <service>/<purpose>.")

    subparsers.add_parser("list", help="List stored credential names and metadata.")

    status_parser = subparsers.add_parser("status", help="Show metadata for one credential.")
    status_parser.add_argument("name", help="Credential name, <service>/<purpose>.")

    rm_parser = subparsers.add_parser("rm", help="Remove a stored credential. Confirms first.")
    rm_parser.add_argument("name", help="Credential name, <service>/<purpose>.")

    _add_generate_parsers(subparsers)

    exec_parser = subparsers.add_parser(
        "exec",
        help="Run a command with named credentials injected into its environment.",
    )
    exec_parser.add_argument(
        "--env",
        action="append",
        dest="envs",
        default=[],
        metavar="VAR=name",
        help="Environment variable to set from a stored credential. Repeatable.",
    )
    exec_parser.add_argument(
        "cmd",
        nargs=argparse.REMAINDER,
        help="Command to run, after --.",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = _build_parser()
    args = parser.parse_args(argv)

    if args.command == "set":
        return _cmd_set(args.name)
    if args.command == "list":
        return _cmd_list()
    if args.command == "status":
        return _cmd_status(args.name)
    if args.command == "rm":
        return _cmd_rm(args.name)
    if args.command == "generate":
        if args.target == "secret":
            return _cmd_generate_secret(args.name, args.length, args.encoding, args.rotate)
        return _cmd_generate_dsn(args)

    # exec
    command = list(args.cmd)
    if command and command[0] == "--":
        command = command[1:]
    if not command:
        parser.error("exec requires a command after --")
    pairs = _parse_env_pairs(args.envs, parser)
    return _cmd_exec(pairs, command)


if __name__ == "__main__":
    sys.exit(main())
