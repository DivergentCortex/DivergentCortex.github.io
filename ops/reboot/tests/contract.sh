#!/usr/bin/env bash
# Contract test for ./reboot.sh, run from the repository root: ops/reboot/tests/contract.sh
# It runs the real reboot.sh and reboot.json with three stand-ins on PATH: a one-unit systemctl that serves the
# checkout on 127.0.0.1:4180, an npm that can fail a build or break its version.json, and an announcement entry
# that records the post instead of sending it. Nothing here reaches systemd or Synapse, so its receipts are moved out of
# .runtime/reboot/receipts into the test folder and are never Synapse receipts.
# It refuses to start (exit 2) while a page data file under web/pages/*/config/data differs from the commit.
# Cases: 1 full reboot with an unchanged build; 2 a failed health check posts no success; 3 a failed build
# leaves every served output byte-identical and touches no unit; 4 a healthy site whose announcement fails exits
# 3, never 0; 5 a unit that does not come back is named and reported as not running; 6 a change to a data file a
# page only serves rebuilds nothing; 7 a change to a data file a page compiles rebuilds that page alone; 8 a
# rebuilt page that fails a check after the restart is rolled back and the site is healthy on the earlier build;
# 9 a check that fails for a reason outside the build still fails after the rollback, and the run says so.
set -euo pipefail
repo="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../../.." && pwd)"
stub="$repo/ops/reboot/tests/stub"

# The cases serve this checkout's page data and expect it to be the committed data: a data file left edited (or
# broken, as a hand-run rollback proof can leave tasks.json) would fail healthy cases for a reason that is not the
# reboot's. Refuse to start until the data matches the commit.
mapfile -t dirty_data < <(git -C "$repo" diff --name-only HEAD -- ':(glob)web/pages/*/config/data/**')
if (( ${#dirty_data[@]} > 0 )); then
  echo "contract: these page data files differ from the commit, so the cases would test them instead of the reboot:" >&2
  printf '  %s\n' "${dirty_data[@]}" >&2
  echo "contract: restore them with: git restore -- ${dirty_data[*]}" >&2
  exit 2
fi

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
# Failing checks give up after 5 seconds instead of 90, so the failure cases stay short.
export REBOOT_READY_TIMEOUT_SECONDS=5
export MYELINDRITE_ROOT="$work/myelindrite" PATH="$stub/bin:$PATH" STUB_REAL_NPM="$(PATH="${PATH#"$stub/bin:"}" command -v npm)"
receipts="$repo/.runtime/reboot/receipts"
record="$repo/.runtime/reboot/build-record.json"

# Cases 6 to 9 add one byte to a Synapse data file and take it off again; an interrupted test still takes it off.
served_only="$repo/web/pages/synapse/config/data/post_api/sessions.json"
compiled="$repo/web/pages/synapse/config/data/post_api/fleet.json"
touch_data() { stat -c %s "$1" >"$work/$(basename "$1").size"; printf '\n' >>"$1"; }
restore_data() {
  local size_file="$work/$(basename "$1").size"
  [[ -f "$size_file" ]] || return 0
  truncate -s "$(cat "$size_file")" "$1" && rm -f "$size_file"
}

cleanup() {
  [[ -f "$STUB_STATE/pid" ]] && kill "$(cat "$STUB_STATE/pid")" 2>/dev/null || true
  restore_data "$served_only"; restore_data "$compiled"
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

posts() { jq -s --arg t "$1" '[.[] | select(.topic == $t)] | length' "$STUB_STATE/announcements.jsonl"; }
synapse_served() { (cd "$repo/web/pages/synapse/dist" && find . -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum); }
synapse_entry() { jq -c '.builds.synapse' "$record"; }

# 6. A data file Synapse serves but never imports changes: nothing is rebuilt.
touch_data "$served_only"
"$repo/reboot.sh" --build-only >"$work/6-served-data.console" 2>&1 || true
restore_data "$served_only"
check "6 served-only data rebuilds nothing" grep -q 'rebuilt nothing' "$work/6-served-data.console"

# 7. A data file Synapse compiles in changes: Synapse alone is rebuilt, and the log says a compiled file changed.
touch_data "$compiled"
"$repo/reboot.sh" --build-only >"$work/7-compiled-data.console" 2>&1 || true
restore_data "$compiled"
check "7 compiled data rebuilds synapse alone" grep -q 'rebuilt synapse; slot' "$work/7-compiled-data.console"
check "7 reason names a compiled file" grep -q 'build=synapse .*reasons=a compiled file changed' "$repo"/logs/divergentcortex.reboot_*.log

# 8. Taking the byte off makes Synapse stale again. Its new build writes a version.json that is not JSON, so the
# synapse_build check fails after the restart: the earlier build is put back and the site is healthy on it.
before_served="$(synapse_served)"
before_entry="$(synapse_entry)"
restarts_before="$(wc -l <"$STUB_STATE/restarts")"
run_case 8-rollback-healthy 1 STUB_SERVE_DIR="$repo" STUB_BREAK_VERSION=synapse || true
check "8 names the rollback and a healthy site" grep -q 'rolled back synapse to the earlier build and the site is healthy on it' "$work/8-rollback-healthy.console"
check "8 earlier synapse output served again" test "$before_served" == "$(synapse_served)"
check "8 failed output kept aside" grep -q 'not json' "$repo/web/pages/synapse/dist.failed/version.json"
check "8 synapse record entry put back" test "$before_entry" == "$(synapse_entry)"
check "8 restarted twice" test "$(( $(wc -l <"$STUB_STATE/restarts") - restarts_before ))" -eq 2
check "8 one FAILED post, no success" test "$(posts 'DivergentCortex.github.io reboot FAILED'),$(posts 'DivergentCortex.github.io reboot')" == "1,0"
cp "$STUB_STATE/announcements.jsonl" "$work/8-rollback-healthy.posts.jsonl"

# 9. Synapse is still stale and builds cleanly, but the site serves an empty folder: the rollback cannot fix that,
# so the run says the site still fails.
run_case 9-rollback-still-failing 1 STUB_SERVE_DIR="$work/empty" || true
check "9 says the site still fails after the rollback" grep -q 'rolled back synapse to the earlier build, but the site still fails check' "$work/9-rollback-still-failing.console"
check "9 earlier synapse output served again" test "$before_served" == "$(synapse_served)"
check "9 one FAILED post, no success" test "$(posts 'DivergentCortex.github.io reboot FAILED'),$(posts 'DivergentCortex.github.io reboot')" == "1,0"
cp "$STUB_STATE/announcements.jsonl" "$work/9-rollback-still-failing.posts.jsonl"

# Leave the checkout as the cases found it: Synapse rebuilt from the original data and no failed output kept.
"$repo/reboot.sh" --build-only >"$work/10-restore.console" 2>&1 || true
check "restore rebuilds synapse" grep -q 'rebuilt synapse; slot' "$work/10-restore.console"
rm -rf -- "$repo/web/pages/synapse/dist.failed"

if (( failures > 0 )); then echo "contract: $failures check(s) failed"; exit 1; fi
echo "contract: every check passed"
