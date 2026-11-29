#!/usr/bin/env bash
# Contract test for ./reboot.sh, run from the repository root: ops/reboot/tests/contract.sh
# It runs the real reboot.sh and reboot.json with three stand-ins on PATH: a one-unit systemctl that serves the
# checkout on 127.0.0.1:4180, an npm that fails every build, and an announcement entry that records the post
# instead of sending it. Nothing here reaches systemd or Synapse, so its receipts are moved out of
# .runtime/reboot/receipts into the test folder and are never Synapse receipts.
# Cases: 1 full reboot with an unchanged build; 2 a failed health check posts no success; 3 a failed build
# leaves every served output byte-identical and touches no unit; 4 a healthy site whose announcement fails exits
# 3, never 0; 5 a unit that does not come back is named and reported as not running.
set -euo pipefail
repo="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../../.." && pwd)"
stub="$repo/ops/reboot/tests/stub"
work="$(mktemp -d)"
port=4180
failures=0

if (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null; then
  echo "contract: 127.0.0.1:$port is in use (the real site?). Stop it first; this test serves that port itself." >&2
  exit 2
fi

# The stand-in MyelinDrite root: the recording entry and an interpreter where the reboot looks for one.
mkdir -p "$work/myelindrite/synapse/scripts" "$work/myelindrite/synapse/.venv/bin" "$work/state" "$work/empty"
cp "$stub/myelindrite/synapse/scripts/announce_launch.py" "$work/myelindrite/synapse/scripts/"
ln -s "$(command -v python3)" "$work/myelindrite/synapse/.venv/bin/python3"

export STUB_STATE="$work/state" STUB_UNIT=divergentcortex-site.service STUB_PORT="$port"
export MYELINDRITE_ROOT="$work/myelindrite" PATH="$stub/bin:$PATH" STUB_REAL_NPM="$(PATH="${PATH#"$stub/bin:"}" command -v npm)"
receipts="$repo/.runtime/reboot/receipts"
record="$repo/.runtime/reboot/build-record.json"

cleanup() {
  [[ -f "$STUB_STATE/pid" ]] && kill "$(cat "$STUB_STATE/pid")" 2>/dev/null || true
  # Case 3 moves the build record aside; an interrupted test still puts it back.
  if [[ -f "$work/build-record.saved" && ! -f "$record" ]]; then cp "$work/build-record.saved" "$record"; fi
  echo "contract: test folder $work"
}
trap cleanup EXIT

# run_case NAME EXPECTED_EXIT [ENV...] - run the reboot once, keep its console and any receipt it wrote.
run_case() {
  local name="$1" expected="$2" status=0
  shift 2
  : >"$STUB_STATE/announcements.jsonl"
  env "$@" "$repo/reboot.sh" --initiator agent >"$work/$name.console" 2>&1 || status=$?
  mkdir -p "$work/receipts"
  if [[ -d "$receipts" ]]; then
    for receipt in "$receipts"/*.json; do
      [[ -e "$receipt" ]] || continue
      if grep -q "$work/myelindrite" "$receipt"; then mv "$receipt" "$work/receipts/$name-$(basename "$receipt")"; fi
    done
  fi
  if [[ "$status" != "$expected" ]]; then
    echo "FAIL $name: exit $status, expected $expected (console: $work/$name.console)"; failures=$((failures + 1)); return 1
  fi
  echo "ok   $name: exit $status"
}

# check NAME CONDITION... - one assertion.
check() {
  local name="$1"; shift
  if "$@"; then echo "ok   $name"; else echo "FAIL $name"; failures=$((failures + 1)); fi
}

served_digest() {
  (cd "$repo/web/pages" && find . -path '*/dist/*' -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum)
}

: >"$STUB_STATE/restarts"

# The build must be current before the cases, so case 1 restarts with nothing to rebuild.
"$repo/reboot.sh" --build-only >"$work/0-prepare.console" 2>&1 || { echo "contract: build-only preparation failed, see $work/0-prepare.console" >&2; exit 1; }

# 1. A full reboot with an unchanged build restarts the unit, passes every check and posts one success.
run_case 1-full-unchanged 0 STUB_SERVE_DIR="$repo" || true
check "1 nothing rebuilt" grep -q 'rebuilt nothing' "$work/1-full-unchanged.console"
check "1 unit restarted once" test "$(wc -l <"$STUB_STATE/restarts")" -eq 1
check "1 one success post" test "$(jq -s '[.[] | select(.topic == "DivergentCortex.github.io reboot")] | length' "$STUB_STATE/announcements.jsonl")" -eq 1
cp "$STUB_STATE/announcements.jsonl" "$work/1-full-unchanged.posts.jsonl"

# 2. The unit restarts but serves an empty folder: the page probes fail, so only a FAILED post may exist.
run_case 2-health-fails 1 STUB_SERVE_DIR="$work/empty" || true
check "2 no success post" test "$(jq -s '[.[] | select(.topic == "DivergentCortex.github.io reboot")] | length' "$STUB_STATE/announcements.jsonl")" -eq 0
check "2 one FAILED post" test "$(jq -s '[.[] | select(.topic == "DivergentCortex.github.io reboot FAILED")] | length' "$STUB_STATE/announcements.jsonl")" -eq 1
check "2 failure names the probe" grep -q 'FAILED: ready check palimpsest_page failed' "$work/2-health-fails.console"
cp "$STUB_STATE/announcements.jsonl" "$work/2-health-fails.posts.jsonl"

# 3. Every build is forced stale and every build fails: served output and the unit stay exactly as they were.
cp "$record" "$work/build-record.saved"
rm -f "$record"
before="$(served_digest)"
restarts_before="$(wc -l <"$STUB_STATE/restarts")"
run_case 3-build-fails 1 STUB_SERVE_DIR="$repo" STUB_FAIL_BUILD=1 || true
cp "$work/build-record.saved" "$record"
check "3 served output byte-identical" test "$before" == "$(served_digest)"
check "3 no unit touched" test "$restarts_before" -eq "$(wc -l <"$STUB_STATE/restarts")"
check "3 no stage left behind" test -z "$(find "$repo/web/pages" -maxdepth 2 -name 'dist.next')"
check "3 says nothing was touched" grep -q 'No unit was touched' "$work/3-build-fails.console"
cp "$STUB_STATE/announcements.jsonl" "$work/3-build-fails.posts.jsonl"

# 4. The site is healthy but the announcement entry fails: the run exits 3 and its receipt says not delivered.
run_case 4-announce-fails 3 STUB_SERVE_DIR="$repo" STUB_ANNOUNCE_EXIT=1 || true
check "4 receipt says not delivered" test "$(jq -r '.delivered' "$(ls "$work"/receipts/4-announce-fails-*.json | head -n 1)")" == false
check "4 console names the incomplete announcement" grep -q 'Synapse announcement NOT delivered completely' "$work/4-announce-fails.console"

# 5. The restart fails and the unit stays down: the run names the unit, reports it not running, posts FAILED.
run_case 5-restart-fails 1 STUB_SERVE_DIR="$repo" STUB_FAIL_RESTART=1 || true
check "5 names the unit" grep -q 'FAILED: divergentcortex-site.service did not restart' "$work/5-restart-fails.console"
check "5 reports it not running" grep -q 'divergentcortex-site.service: NOT RUNNING' "$work/5-restart-fails.console"
check "5 one FAILED post, no success" test "$(jq -s '[.[] | select(.topic == "DivergentCortex.github.io reboot FAILED")] | length' "$STUB_STATE/announcements.jsonl"),$(jq -s '[.[] | select(.topic == "DivergentCortex.github.io reboot")] | length' "$STUB_STATE/announcements.jsonl")" == "1,0"
cp "$STUB_STATE/announcements.jsonl" "$work/5-restart-fails.posts.jsonl"

if (( failures > 0 )); then echo "contract: $failures check(s) failed"; exit 1; fi
echo "contract: every check passed"
