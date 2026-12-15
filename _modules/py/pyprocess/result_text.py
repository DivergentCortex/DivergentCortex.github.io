"""Bounded text for responses built from a CommandResult."""

from .process import CommandResult

__all__ = ["cap_text", "to_capped_dict"]


def cap_text(text: str, limit: int) -> tuple[str, bool]:
    """Truncate `text` to `limit` characters and report whether it was cut.

    A full history log or a large diff can run to megabytes; handing that whole to a
    model caller spends its context on one tool call. Truncation is always reported
    through the marker and the flag, never silent.
    """
    if len(text) <= limit:
        return text, False
    return text[:limit] + f"\n... [truncated, {len(text) - limit} more characters]", True


def to_capped_dict(result: CommandResult, limit: int, command: str) -> dict:
    """Render a CommandResult as the structured tool-response baseline, output capped.

    `command` is the caller's own description of what ran (pyprocess results never carry
    argv text, so the caller supplies it). Every tool built on this returns the same
    keys: command, exit_code, stdout, stdout_truncated, stderr, stderr_truncated,
    succeeded, duration_ms. Each stream is capped to `limit` characters separately.
    """
    stdout, stdout_truncated = cap_text(result.stdout, limit)
    stderr, stderr_truncated = cap_text(result.stderr, limit)
    return {
        "command": command,
        "exit_code": result.returncode,
        "stdout": stdout,
        "stdout_truncated": stdout_truncated,
        "stderr": stderr,
        "stderr_truncated": stderr_truncated,
        "succeeded": result.succeeded,
        "duration_ms": result.duration_ms,
    }
