"""Attribute inherited stdio to an OS-verified ancestor, without CLI heuristics."""
from __future__ import annotations

import os
import re
from dataclasses import dataclass
from pathlib import Path

from .process import run_command
from .process_identity import ProcessIdentity, ProcessInspectionError, inspect_process


@dataclass(frozen=True)
class StdioClient:
    """The client owning both peer endpoints and the verified path to it."""

    host: ProcessIdentity
    chain: tuple[ProcessIdentity, ...]


def _descriptor(pid: int, fd: int) -> tuple[str, int]:
    root = Path("/proc") / str(pid)
    try:
        link = os.readlink(root / "fd" / str(fd))
        fields = (root / "fdinfo" / str(fd)).read_text().splitlines()
        flags = next(int(line.split()[1], 8) for line in fields if line.startswith("flags:"))
        return link, flags & os.O_ACCMODE
    except (OSError, ValueError, StopIteration):
        raise ProcessInspectionError("Stdio descriptor evidence is unavailable.") from None


def _socket_peers() -> dict[int, int]:
    # ss reads the kernel's Unix socket diagnostics; no process argv or environment.
    result = run_command(["ss", "-xneH"], timeout_seconds=5, env={"PATH": os.defpath},
                         max_output_bytes=8 * 1024 * 1024)
    if result.returncode:
        raise ProcessInspectionError("Unix socket peer evidence is unavailable.")
    peers = {}
    for line in result.stdout.splitlines():
        fields = line.split()
        if len(fields) >= 8 and fields[0] == "u_str" and fields[1] == "ESTAB":
            try:
                peers[int(fields[5])] = int(fields[7])
            except ValueError:
                continue
    return peers


def _opposite(endpoint: tuple[str, int], peers: dict[int, int]) -> tuple[str, int]:
    link, mode = endpoint
    if re.fullmatch(r"pipe:\[\d+\]", link) and mode in (os.O_RDONLY, os.O_WRONLY):
        return link, os.O_WRONLY if mode == os.O_RDONLY else os.O_RDONLY
    match = re.fullmatch(r"socket:\[(\d+)\]", link)
    if match:
        peer = peers.get(int(match[1]))
        if peer:
            return f"socket:[{peer}]", os.O_RDWR
    raise ProcessInspectionError("Stdio transport has no verified local peer.")


def _owns_endpoints(pid: int, wanted: set[tuple[str, int]]) -> bool:
    found = set()
    try:
        entries = list((Path("/proc") / str(pid) / "fd").iterdir())
    except OSError:
        raise ProcessInspectionError("Ancestor descriptors are inaccessible.") from None
    for entry in entries:
        try:
            endpoint = _descriptor(pid, int(entry.name))
        except ProcessInspectionError:
            # Other descriptors may close while enumerating; required endpoints
            # must still be observed and are rechecked before accepting the host.
            continue
        if endpoint in wanted:
            found.add(endpoint)
    return found == wanted


def inspect_stdio_client(*, parent_transport: bool = False, max_depth: int = 64) -> StdioClient:
    """Find the actual local stdio client through pipes or Unix socket pairs.

    The invoking process must inherit MCP stdio. A controlled helper may select
    its actual OS parent's transport with parent_transport=True (PowerShell may
    interpose pipes on a native child's streams). Both opposite endpoints must be
    owned by one ancestor in this OS account. Wrappers sharing the server's ends
    are skipped. Unsupported, incomplete or changed evidence fails closed.
    No PID, provider, executable name, agent name or token is accepted as proof.
    """
    if isinstance(max_depth, bool) or not isinstance(max_depth, int) or max_depth <= 0:
        raise ValueError("Ancestry depth must be a positive integer.")
    if not isinstance(parent_transport, bool):
        raise TypeError("Parent transport selection must be boolean.")
    current = inspect_process(os.getpid())
    chain = [current]
    if parent_transport:
        current = inspect_process(current.ppid)
        chain.append(current)
    owner = current
    if (owner.boot_id, owner.pid_namespace) != (chain[0].boot_id, chain[0].pid_namespace):
        raise ProcessInspectionError("Stdio transport crosses the supported OS boundary.")
    if (owner.real_uid, owner.effective_uid) != (os.getuid(), os.geteuid()):
        raise ProcessInspectionError("Stdio transport owner differs from this OS account.")
    endpoints = (_descriptor(owner.pid, 0), _descriptor(owner.pid, 1))
    peers = _socket_peers() if any(item[0].startswith("socket:") for item in endpoints) else {}
    wanted = {_opposite(item, peers) for item in endpoints}
    if len(wanted) != 2:
        raise ProcessInspectionError("Stdio requires two distinct peer endpoints.")
    for _ in range(max_depth):
        parent = inspect_process(current.ppid)
        if ((parent.real_uid, parent.effective_uid) != (os.getuid(), os.geteuid())
                or (parent.boot_id, parent.pid_namespace) != (current.boot_id, current.pid_namespace)):
            raise ProcessInspectionError("Stdio client crosses the supported OS boundary.")
        chain.append(parent)
        if _owns_endpoints(parent.pid, wanted):
            if endpoints != (_descriptor(owner.pid, 0), _descriptor(owner.pid, 1)):
                raise ProcessInspectionError("Stdio descriptors changed during attribution.")
            if peers and {_opposite(item, _socket_peers()) for item in endpoints} != wanted:
                raise ProcessInspectionError("Stdio peer relationship changed.")
            if not _owns_endpoints(parent.pid, wanted):
                raise ProcessInspectionError("Stdio client descriptors changed.")
            for process in chain:
                if inspect_process(process.pid) != process:
                    raise ProcessInspectionError("Stdio process relationship changed.")
            return StdioClient(parent, tuple(chain))
        current = parent
        if current.ppid <= 0:
            break
    raise ProcessInspectionError("No verified ancestor owns both stdio peer endpoints.")
