"""Read completed Zeek flows and attribute their measured IP bytes to host direction."""

from datetime import datetime
import gzip
from ipaddress import ip_address, ip_network, IPv6Address
import json
import math
import os
from pathlib import Path
import re
import stat

MAX_LOG_BYTES = 64 * 1024 * 1024
MAX_LOG_FILES = 128
MAX_LINE = 65536
ARCHIVE_SUFFIX = r"\.\d\d\.\d\d\.\d\d-(\d\d\.\d\d\.\d\d)\.log(?:\.gz)?"
DAY = re.compile(r"\d{4}-\d\d-\d\d")


def address(value):
    result = ip_address(value)
    if isinstance(result, IPv6Address) and result.ipv4_mapped is not None:
        return result.ipv4_mapped
    return result


def host_networks(links, routes):
    hosts, networks = set(), set()
    for link in links:
        for info in link.get("addr_info", []):
            local = address(info["local"])
            hosts.add(local)
            networks.add(ip_network(f"{local}/{info['prefixlen']}", strict=False))
    for route in routes:
        destination = route.get("dst")
        if destination and destination != "default" and route.get("dev") and not route.get("gateway"):
            network = ip_network(destination, strict=False)
            if network.prefixlen:
                networks.add(network)
    return hosts, networks


def flow_rows(lines):
    fields = []
    for line in lines:
        if line.startswith("#fields\t"):
            fields = line.rstrip("\r\n").split("\t")[1:]
        elif line.startswith("{"):
            try:
                row = json.loads(line)
            except ValueError:
                continue
            if isinstance(row, dict):
                yield row
        elif fields and not line.startswith("#"):
            yield dict(zip(fields, line.rstrip("\r\n").split("\t")))


def log_files(root: Path, start: float, stream: str):
    paths = [root / "current" / f"{stream}.log"]
    archive = re.compile(re.escape(stream) + ARCHIVE_SUFFIX)
    for day in root.iterdir():
        if not DAY.fullmatch(day.name) or not day.is_dir():
            continue
        # Rotation uses the host's calendar. A two-day margin covers UTC offsets and midnight.
        if datetime.fromisoformat(day.name).timestamp() < start - 172800:
            continue
        for path in day.iterdir():
            match = archive.fullmatch(path.name)
            if match and datetime.fromisoformat(day.name + "T" + match[1].replace(".", ":")).timestamp() >= start - 7200:
                paths.append(path)
        if len(paths) > MAX_LOG_FILES:
            raise ValueError("Too many Zeek logs for one read.")
    return paths


def read_logs(root: Path, start: float, stream: str = "conn"):
    remaining = MAX_LOG_BYTES
    found = False
    for path in log_files(root, start, stream):
        try:
            descriptor = os.open(path, os.O_RDONLY | os.O_NONBLOCK | os.O_CLOEXEC)
        except FileNotFoundError:
            continue  # Rotation can move the current file while it is being opened.
        with os.fdopen(descriptor, "rb") as raw:
            if not stat.S_ISREG(os.fstat(raw.fileno()).st_mode):
                raise ValueError("Expected a regular Zeek log.")
            found = True
            with gzip.GzipFile(fileobj=raw) if path.suffix == ".gz" else raw as log:
                def lines():
                    nonlocal remaining
                    while chunk := log.readline(MAX_LINE + 1):
                        remaining -= len(chunk)
                        if remaining < 0 or len(chunk) > MAX_LINE:
                            raise ValueError("The selected Zeek logs exceed the read limit.")
                        if chunk.endswith(b"\n"):
                            yield chunk.decode("utf-8", errors="replace")
                yield from flow_rows(lines())
    if not found:
        raise FileNotFoundError("No Zeek connection log is readable.")


def observed_peer(orig, resp, hosts, networks, scope):
    from_host = orig in hosts
    if from_host == (resp in hosts):
        return None
    remote = resp if from_host else orig
    if remote.is_loopback or remote.is_multicast or remote.is_unspecified:
        return None
    local = any(remote in network for network in networks)
    if (scope == "lan" and local) or (scope == "external" and not local and remote.is_global):
        return str(remote), from_host
    return None


def destination_totals(flows, hosts, networks, scope, start, end):
    """Count only complete flows contained in the chosen window, once per Zeek UID."""
    seen = set()
    destinations = {}
    sent = received = overlapping = 0
    for flow in flows:
        try:
            orig, resp = address(flow["id.orig_h"]), address(flow["id.resp_h"])
            begins = float(flow["ts"])
            duration = flow.get("duration")
            if duration in (None, "-") and int(flow["orig_pkts"]) + int(flow["resp_pkts"]) == 1:
                duration = 0
            ends = begins + float(duration)
            outbound, inbound = int(flow["orig_ip_bytes"]), int(flow["resp_ip_bytes"])
            uid = flow["uid"]
        except (ValueError, TypeError, KeyError):
            continue
        if not isinstance(uid, str) or not uid or uid in seen or not math.isfinite(ends) or ends < begins:
            continue
        if min(outbound, inbound) < 0 or ends < start or begins >= end:
            continue
        if flow.get("tunnel_parents") not in (None, "-", "", [], "(empty)"):
            continue
        peer = observed_peer(orig, resp, hosts, networks, scope)
        if peer is None:
            continue
        seen.add(uid)
        if begins < start or ends > end:
            overlapping += 1
            continue
        remote, from_host = peer
        if not from_host:
            outbound, inbound = inbound, outbound
        entry = destinations.setdefault(remote, [0, 0])
        entry[0] += outbound
        entry[1] += inbound
        sent += outbound
        received += inbound
    rows = [
        {"destination": peer, "sent_bytes": outbound, "received_bytes": inbound}
        for peer, (outbound, inbound) in destinations.items()
    ]
    rows.sort(key=lambda row: (-(row["sent_bytes"] + row["received_bytes"]), row["destination"]))
    return {"sent_bytes": sent, "received_bytes": received, "boundary_flows_omitted": overlapping, "rows": rows[:10]}


def sampled_rates(flows, hosts, networks, scope, start, end):
    """Use successive open-flow snapshots only. Missing buckets remain unmeasured."""
    interval = 15
    samples = set()
    for row in flows:
        try:
            stamp = float(row["ts"])
            if not start - interval * 2 <= stamp < end:
                continue
            peer = observed_peer(address(row["id.orig_h"]), address(row["id.resp_h"]), hosts, networks, scope)
            origin, response = int(row["orig_ip_bytes"]), int(row["resp_ip_bytes"])
            uid = row["uid"]
        except (ValueError, TypeError, KeyError):
            continue
        if peer and isinstance(uid, str) and min(origin, response) >= 0:
            samples.add((stamp, uid, origin if peer[1] else response, response if peer[1] else origin))

    prior = {}
    buckets = {}
    for stamp, uid, sent, received in sorted(samples):
        previous = prior.get(uid)
        prior[uid] = (stamp, sent, received)
        if previous is None or stamp < start:
            continue
        elapsed = stamp - previous[0]
        upload, download = sent - previous[1], received - previous[2]
        if not 0 < elapsed <= interval * 2 or min(upload, download) < 0:
            continue
        bucket = int(stamp // interval) * interval
        entry = buckets.setdefault(bucket, [0.0, 0.0])
        entry[0] += upload / elapsed
        entry[1] += download / elapsed
    if not buckets:
        return []
    return [{"timestamp": ts, "sent_bps": pair[0], "received_bps": pair[1]}
            for ts in range(min(buckets), max(buckets) + interval, interval)
            for pair in (buckets.get(ts, [None, None]),)]
