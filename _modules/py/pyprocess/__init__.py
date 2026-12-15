"""Canonical fleet process execution exports."""
from .detached import spawn_detached
from .inherited import run_inherited
from .inventory import (
    ProcessTree,
    TmuxInventoryState,
    TmuxPane,
    TmuxPaneInventory,
    list_tmux_panes,
    process_tree_snapshot,
    read_process_argv,
    read_process_environ,
)
from .managed import ManagedProcess, spawn_managed
from .managed_types import ManagedProcessOptions, ManagedResult
from .process import (
    CommandResult,
    ProcessError,
    ProcessOutputLimit,
    ProcessTimeout,
    require_binary,
    run_command,
    wait_for,
)
from .process_identity import (
    ProcessIdentity,
    ProcessInspectionError,
    ProcessLink,
    ProcessNotRunning,
    inspect_parent_chain,
    inspect_process,
    inspect_process_link,
)
from .procname import ProcessName, set_process_name
from .result_text import cap_text, to_capped_dict
from .session_bus import SESSION_BUS_VARIABLE, session_bus_environment
from .stdio_peer import StdioClient, inspect_stdio_client

__all__ = ["SESSION_BUS_VARIABLE", "CommandResult", "ManagedProcess", "ManagedProcessOptions", "ManagedResult", "ProcessError", "ProcessIdentity", "ProcessInspectionError", "ProcessLink", "ProcessName", "ProcessNotRunning", "ProcessOutputLimit", "ProcessTimeout", "ProcessTree", "StdioClient", "TmuxInventoryState", "TmuxPane", "TmuxPaneInventory", "cap_text", "inspect_parent_chain", "inspect_process", "inspect_process_link", "inspect_stdio_client", "list_tmux_panes", "process_tree_snapshot", "read_process_argv", "read_process_environ", "require_binary", "run_command", "run_inherited", "session_bus_environment", "set_process_name", "spawn_detached", "spawn_managed", "to_capped_dict", "wait_for"]