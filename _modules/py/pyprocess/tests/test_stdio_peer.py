"""Real stdio client attribution through transparent wrappers and socket pairs."""
from __future__ import annotations

import json
import os
import signal
import socket
import subprocess
import sys
from pathlib import Path

import pytest

from pyprocess import (
    ProcessInspectionError,
    inspect_process,
    inspect_stdio_client,
    run_inherited,
)

MODULE_ROOT = str(Path(__file__).resolve().parents[2])


def _child(depth: int, powershell: bool = False) -> int:
    if depth:
        mode = "--powershell" if powershell else "--child"
        return run_inherited([sys.executable, __file__, mode, str(depth - 1)],
                             env=dict(os.environ))
    if powershell:
        command = f"& '{sys.executable}' '{__file__}' --parent 0"
        return run_inherited(["pwsh", "-NoProfile", "-NonInteractive", "-Command", command],
                             env=dict(os.environ))
    try:
        result = inspect_stdio_client(parent_transport="--parent" in sys.argv)
        print(json.dumps({"host": result.host.pid, "start": result.host.start_ticks,
                          "chain": [item.pid for item in result.chain]}), flush=True)
    except ProcessInspectionError:
        print(json.dumps({"refused": True}), flush=True)
    return 0


@pytest.mark.parametrize("depth", [0, 1, 3])
@pytest.mark.parametrize("transport", ["pipe", "socket"])
@pytest.mark.parametrize("powershell", [False, True])
def test_real_client_owns_both_peer_ends(depth, transport, powershell):
    host = inspect_process(os.getpid())
    argv = [sys.executable, __file__, "--powershell" if powershell else "--child", str(depth)]
    environment = {"PATH": os.defpath, "PYTHONPATH": MODULE_ROOT}
    sockets = []
    process = None
    try:
        if transport == "socket":
            input_client, input_server = socket.socketpair()
            output_client, output_server = socket.socketpair()
            sockets = [input_client, input_server, output_client, output_server]
            output_client.settimeout(10)
            process = subprocess.Popen(argv, stdin=input_server, stdout=output_server,
                                       stderr=subprocess.PIPE, env=environment,
                                       start_new_session=True)
            input_server.close()
            output_server.close()
            with output_client.makefile("rb") as stream:
                line = stream.readline()
            _, error = process.communicate(timeout=10)
        else:
            process = subprocess.Popen(argv, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                       stderr=subprocess.PIPE, env=environment,
                                       start_new_session=True)
            line = process.stdout.readline()
            _, error = process.communicate(timeout=10)
        assert process.returncode == 0, error.decode()
        result = json.loads(line)
        assert result["host"] == host.pid
        assert result["start"] == host.start_ticks
        assert len(result["chain"]) == depth + (4 if powershell else 2)
    finally:
        if process and process.poll() is None:
            os.killpg(process.pid, signal.SIGKILL)
            process.wait()
        for endpoint in sockets:
            endpoint.close()


def test_null_input_is_not_an_external_client():
    result = subprocess.run([sys.executable, __file__, "--child", "0"],
                            stdin=subprocess.DEVNULL, capture_output=True,
                            timeout=10, check=False,
                            env={"PATH": os.defpath, "PYTHONPATH": MODULE_ROOT})
    assert result.returncode == 0
    assert json.loads(result.stdout) == {"refused": True}


@pytest.mark.parametrize("depth", [0, -1, True, "4"])
def test_invalid_depth(depth):
    with pytest.raises(ValueError):
        inspect_stdio_client(max_depth=depth)


if __name__ == "__main__":
    raise SystemExit(_child(int(sys.argv[2]), powershell="--powershell" in sys.argv))
