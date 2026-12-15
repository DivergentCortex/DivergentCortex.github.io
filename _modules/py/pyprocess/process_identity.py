"""OS process-instance evidence for local attribution; no agent identity policy."""
from __future__ import annotations

import errno
import os
from dataclasses import dataclass
from pathlib import Path

from pypaths import join_path

from .process import ProcessError


class ProcessInspectionError(ProcessError):
    """OS evidence is unavailable or changed; callers must refuse attribution."""


class ProcessNotRunning(ProcessInspectionError):
    """The OS confirms this process is absent or has exited."""


@dataclass(frozen=True)
class ProcessIdentity:
    """A process instance, not a credential or a caller-selected Synapse identity."""

    boot_id: str
    pid_namespace: str
    pid: int
    start_ticks: int
    ppid: int
    real_uid: int
    effective_uid: int


def inspect_process(pid: int) -> ProcessIdentity:
    """Read Linux evidence consistently; never consult argv or environment."""
    if os.name != "posix" or not Path("/proc/self/stat").exists():
        raise ProcessInspectionError("Process inspection requires Linux procfs.")
    if isinstance(pid, bool) or not isinstance(pid, int) or pid <= 0:
        raise ValueError("Process ID must be a positive integer.")
    root = Path(join_path("/proc", str(pid)))
    try:
        first = _stat(root)
        status = (root / "status").read_text()
        uids = next(line.split()[1:] for line in status.splitlines()
                    if line.startswith("Uid:"))
        boot_id = Path("/proc/sys/kernel/random/boot_id").read_text().strip()
        namespace = os.readlink(root / "ns/pid")
        second = _stat(root)
        if first != second:
            raise ProcessInspectionError("Process changed during inspection.")
        ppid, start = first
        if not boot_id or not namespace or start <= 0:
            raise ProcessInspectionError("Incomplete OS process evidence.")
        return ProcessIdentity(boot_id, namespace, pid, start, ppid,
                               int(uids[0]), int(uids[1]))
    except OSError as exc:
        if exc.errno in (errno.ENOENT, errno.ESRCH):
            # Missing boot/namespace evidence is not proof that the PID exited.
            try:
                (root / "stat").read_text()
            except OSError as probe_error:
                if probe_error.errno in (errno.ENOENT, errno.ESRCH):
                    raise ProcessNotRunning("Process is no longer running.") from None
            raise ProcessInspectionError("OS process evidence is incomplete.") from None
        raise ProcessInspectionError("OS process evidence is inaccessible.") from None
    except (ValueError, IndexError, StopIteration):
        raise ProcessInspectionError("OS process evidence is malformed.") from None


def _stat(root: Path) -> tuple[int, int]:
    raw = (root / "stat").read_text()
    end = raw.rfind(")")
    if end < 0:
        raise ProcessInspectionError("OS process status is malformed.")
    # Fields after comm begin with state (3); PPID is 4, starttime is 22.
    fields = raw[end + 1:].split()
    if fields[0] in ("Z", "X", "x"):
        raise ProcessNotRunning("Process has exited.")
    return int(fields[1]), int(fields[19])


def inspect_parent_chain(*, max_depth: int = 64) -> tuple[ProcessIdentity, ...]:
    """Derive actual ancestors within this helper's OS account, never from input."""
    if isinstance(max_depth, bool) or not isinstance(max_depth, int) or max_depth <= 0:
        raise ValueError("Ancestry depth must be a positive integer.")
    current = inspect_process(os.getpid())
    chain = []
    seen = {current.pid}
    while current.ppid > 0:
        if len(chain) >= max_depth:
            raise ProcessInspectionError("Process ancestry exceeds the inspection bound.")
        if current.ppid in seen:
            raise ProcessInspectionError("Process ancestry contains a cycle.")
        parent_root = Path(join_path("/proc", str(current.ppid)))
        try:
            owner_line = next(line.split()[1:] for line in (parent_root / "status").read_text().splitlines()
                              if line.startswith("Uid:"))
            if (int(owner_line[0]), int(owner_line[1])) != (os.getuid(), os.geteuid()):
                if inspect_process(current.pid) != current:
                    raise ProcessInspectionError("Process relationship changed during inspection.")
                break
        except (OSError, ValueError, IndexError, StopIteration):
            raise ProcessInspectionError("Ancestor ownership evidence is unavailable.") from None
        parent = inspect_process(current.ppid)
        if inspect_process(current.pid) != current:
            raise ProcessInspectionError("Process relationship changed during inspection.")
        if (parent.boot_id, parent.pid_namespace) != (current.boot_id, current.pid_namespace):
            raise ProcessInspectionError("Process ancestry crosses an unsupported OS boundary.")
        chain.append(parent)
        seen.add(parent.pid)
        current = parent
    return tuple(chain)


@dataclass(frozen=True)
class ProcessLink:
    """Kernel ancestry evidence without requiring a namespace handle for each ancestor."""

    pid: int
    start_ticks: int
    ppid: int
    real_uid: int
    effective_uid: int


def inspect_process_link(pid: int) -> ProcessLink:
    """Read and recheck birth/parent/owner; this is not a complete host identity."""
    if isinstance(pid, bool) or not isinstance(pid, int) or pid <= 0:
        raise ValueError("Process ID must be a positive integer.")
    root = Path(join_path("/proc", str(pid)))
    try:
        first = _stat(root)
        uids = next(line.split()[1:] for line in (root / "status").read_text().splitlines()
                    if line.startswith("Uid:"))
        result = ProcessLink(pid, first[1], first[0], int(uids[0]), int(uids[1]))
        if first != _stat(root):
            raise ProcessInspectionError("Process relationship changed.")
        return result
    except (OSError, ValueError, IndexError, StopIteration):
        raise ProcessInspectionError("Process relationship evidence is unavailable.") from None
