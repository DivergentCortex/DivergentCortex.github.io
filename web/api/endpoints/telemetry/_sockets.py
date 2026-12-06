"""Group live Linux internet sockets by the application name reported by iproute2."""

import re
from collections import Counter

OWNER = re.compile(r'\("(?P<application>(?:[^"\\]|\\.)*)",pid=(?P<pid>\d+),fd=\d+\)')


def socket_applications(output: str) -> dict:
    applications: dict[str, list[dict]] = {}
    counts: Counter[str] = Counter()
    unattributed = 0
    for line in output.splitlines():
        fields = line.split(maxsplit=6)
        if len(fields) < 6 or fields[0] not in {"tcp", "udp"}:
            continue
        protocol, state, _, _, local, remote = fields[:6]
        if state in {"LISTEN", "TIME-WAIT", "CLOSE", "CLOSED"} or remote.rsplit(":", 1)[-1] in {"*", "0"}:
            continue
        owners = set(OWNER.findall(fields[6])) if len(fields) == 7 else set()
        if not owners:
            unattributed += 1
        counts.update({application for application, _ in owners})
        for application, pid in owners:
            applications.setdefault(application, []).append({
                "pid": int(pid), "protocol": protocol.upper(), "state": state,
                "local": local, "remote": remote,
            })
    rows = []
    for application, sockets in applications.items():
        sockets.sort(key=lambda row: (row["pid"], row["protocol"], row["local"], row["remote"], row["state"]))
        rows.append({"application": application, "connection_count": counts[application], "sockets": sockets})
    rows.sort(key=lambda row: (-row["connection_count"], row["application"].casefold(), row["application"]))
    return {"rows": rows, "unattributed": unattributed}
