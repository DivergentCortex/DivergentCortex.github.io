"""Verify direction, local scope, and separate completed and open-flow accounting."""

from gzip import open as gzip_open
import json

from api.endpoints.telemetry._zeek_flows import destination_totals, host_networks, read_logs, sampled_rates


def test_completed_zeek_totals_deduplicate_rotations_and_exclude_partial_or_inner_flows(tmp_path):
    start, end = 1764932400, 1764933300
    local, remote = "192.168.1.12", "8.8.8.8"
    hosts, networks = host_networks(
        [{"addr_info": [{"local": local, "prefixlen": 24}]}],
        [{"dst": "100.96.0.0/16", "dev": "overlay"}, {"dst": "default", "gateway": "192.168.1.1", "dev": "wifi"}],
    )

    def flow(uid, origin, response, first=start + 5, **changes):
        return {"uid": uid, "id.orig_h": origin, "id.resp_h": response, "ts": first, "duration": 5,
                "orig_ip_bytes": 80, "resp_ip_bytes": 20, **changes}

    outbound = flow("out", local, remote)
    inbound = flow("in", remote, local)
    current = tmp_path / "current"
    current.mkdir()
    archive = tmp_path / "2025-12-05"
    archive.mkdir()
    current_flows = [
        outbound, inbound, flow("lan", local, "100.96.2.2"),
        flow("inner", local, remote, tunnel_parents=["vpn"]),
        flow("boundary", local, remote, first=start - 1),
        flow("unrelated", "192.168.1.32", remote),
    ]
    (current / "conn.log").write_text("".join(json.dumps(row) + "\n" for row in current_flows))
    with gzip_open(archive / "conn.10.00.00-23.00.00.log.gz", "wt") as stream:
        stream.write(json.dumps(outbound) + "\n")

    external = destination_totals(read_logs(tmp_path, start), hosts, networks, "external", start, end)
    assert external == {"sent_bytes": 100, "received_bytes": 100, "boundary_flows_omitted": 1,
                        "rows": [{"destination": remote, "sent_bytes": 100, "received_bytes": 100}]}
    lan = destination_totals(read_logs(tmp_path, start), hosts, networks, "lan", start, end)
    assert lan["rows"] == [{"destination": "100.96.2.2", "sent_bytes": 80, "received_bytes": 20}]


def test_open_flow_rates_use_counter_deltas_instead_of_lifetime_totals():
    local, remote = "192.168.1.12", "8.8.8.8"
    hosts, networks = host_networks([{"addr_info": [{"local": local, "prefixlen": 24}]}], [])
    rows = [
        {"uid": "sample", "ts": second, "id.orig_h": local, "id.resp_h": remote,
         "orig_ip_bytes": sent, "resp_ip_bytes": received}
        for second, sent, received in [(105, 1000, 3000), (120, 1150, 3300), (135, 1450, 3450)]
    ]
    assert sampled_rates([*rows, rows[1]], hosts, networks, "external", 100, 150) == [
        {"timestamp": 120, "sent_bps": 10, "received_bps": 20},
        {"timestamp": 135, "sent_bps": 20, "received_bps": 10},
    ]
