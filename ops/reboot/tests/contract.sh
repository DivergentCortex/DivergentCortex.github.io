#!/usr/bin/env bash
# Contract test for ./reboot.sh, run from the repository root: ops/reboot/tests/contract.sh
# It runs the real reboot.sh and reboot.json, which start and reuse the site's own python http.server on port 8000,
# with two stand-ins on PATH: an npm that can fail a build or break its version.json, and an announcement entry that
# records the post instead of sending it. Nothing here reaches LinchMoot, so its receipts are moved out of
# .runtime/reboot/receipts into the test folder and are never LinchMoot receipts.
# It refuses to start (exit 2) while a page data file under web/pages/*/config differs from the commit.
# Cases: 1 full reboot with an unchanged build starts the server, and a second run reuses it; 2 a failed health
# check posts no success; 3 a failed build leaves every served output byte-identical and the server untouched; 4 a
# healthy site whose announcement fails exits 3, never 0; 5 an http.server serving another folder is replaced, and
# anything else on the port is named and left running; 6 a change to a data file a
# page only serves rebuilds nothing; 7 a change to a data file a page compiles rebuilds that page alone; 8 a
# rebuilt page that fails a check after the restart is rolled back and the site is healthy on the earlier build;
# 9 a check that fails for a reason outside the build still fails after the rollback, and the run says so.
set -euo pipefail
repo="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../../.." && pwd)"
stub="$repo/ops/reboot/tests/stub"

# The cases serve this checkout's page data and expect it to be the committed data: a data file left edited (or
# broken, as a hand-run rollback proof can leave tasks.json) would fail healthy cases for a reason that is not the
# reboot's. Refuse to start until the data matches the commit.
mapfile -t dirty_data < <(git -C "$repo" diff --name-only HEAD -- ':(glob)web/pages/*/config/*.json')
if (( ${#dirty_data[@]} > 0 )); then
  echo "contract: these page data files differ from the commit, so the cases would test them instead of the reboot:" >&2
  printf '  %s\n' "${dirty_data[@]}" >&2
  echo "contract: restore them with: git restore -- ${dirty_data[*]}" >&2
  exit 2
fi

work="$(mktemp -d)"
port=8000
failures=0

if (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null; then
  echo "contract: 127.0.0.1:$port is in use (the real site?). Stop it first; this test starts and stops that server itself." >&2
  exit 2
fi
# The server the reboot starts, by the process title reboot.json gives it.
server_pid() { pgrep -f "^divergentcortex-site -u -m http.server $port\$" || true; }
stop_server() { pkill -f "^divergentcortex-site -u -m http.server $port\$" 2>/dev/null || true; sleep 1; }
# Cases 2 and 9 take a file the Palimpsest page serves away, so its check fails for a reason outside the build.
# (A missing index.html would not do: the server answers the folder with a listing.)
page="$repo/$(jq -r '.pages.palimpsest.data.operations' "$repo/config/paths.json")"
hide_page() { mv "$page" "$work/palimpsest-operations.json"; }
show_page() { [[ -f "$work/palimpsest-operations.json" ]] && mv "$work/palimpsest-operations.json" "$page" || true; }

# The stand-in MyelinDrite root: the recording entry and an interpreter where the reboot looks for one.
mkdir -p "$work/myelindrite/linchmoot/scripts" "$work/myelindrite/linchmoot/.venv/bin" "$work/state" "$work/empty"
cp "$stub/myelindrite/linchmoot/scripts/announce_launch.py" "$work/myelindrite/linchmoot/scripts/"
ln -s "$(command -v python3)" "$work/myelindrite/linchmoot/.venv/bin/python3"

export STUB_STATE="$work/state"
# Failing checks give up after 5 seconds instead of 90, so the failure cases stay short.
export REBOOT_READY_TIMEOUT_SECONDS=5
export MYELINDRITE_ROOT="$work/myelindrite" PATH="$stub/bin:$PATH" STUB_REAL_NPM="$(PATH="${PATH#"$stub/bin:"}" command -v npm)"
receipts="$repo/.runtime/reboot/receipts"
record="$repo/.runtime/reboot/build-record.json"

# Cases 6 to 9 add one byte to a LinchMoot data file (served-only) and a compiled config file; an interrupted test still takes it off.
linchmoot_post_api="$repo/$(jq -r '.pages.linchmoot.post_api' "$repo/config/paths.json")"
served_only="${linchmoot_post_api%/}/sessions.json"
compiled="$repo/web/pages/linchmoot/config/demo-skills.json"
touch_data() { stat -c %s "$1" >"$work/$(basename "$1").size"; printf '\n' >>"$1"; }
restore_data() {
  local size_file="$work/$(basename "$1").size"
  [[ -f "$size_file" ]] || return 0
  truncate -s "$(cat "$size_file")" "$1" && rm -f "$size_file"
}

cleanup() {
  stop_server
  [[ -n "${foreign_pid:-}" ]] && kill "$foreign_pid" 2>/dev/null || true
  show_page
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

showcase_dir="$repo/$(jq -r '.builds.showcase.output_path' "$repo/config/paths.json")"
served_digest() {
  (
    cd "$repo"
    {
      find "${showcase_dir#"$repo/"}" -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum
      sha256sum index.html palimpsest/index.html linchmoot/index.html myelindrite/index.html awlwrite/index.html telemetry/index.html
    } | sha256sum
  )
}

# The build must be current before the cases, so case 1 restarts with nothing to rebuild.
"$repo/reboot.sh" --build-only >"$work/0-prepare.console" 2>&1 || { echo "contract: build-only preparation failed, see $work/0-prepare.console" >&2; exit 1; }

# 1. A full reboot with an unchanged build and nothing on the port starts the server, passes every check and posts
# one success. A second run finds that server serving this checkout and reuses it.
run_case 1-full-unchanged 0 || true
check "1 nothing rebuilt" grep -q 'rebuilt nothing' "$work/1-full-unchanged.console"
check "1 server started" grep -q 'site server started PID' "$work/1-full-unchanged.console"
check "1 one success post" test "$(jq -s '[.[] | select(.topic == "DivergentCortex.github.io reboot")] | length' "$STUB_STATE/announcements.jsonl")" -eq 1
cp "$STUB_STATE/announcements.jsonl" "$work/1-full-unchanged.posts.jsonl"
first_pid="$(server_pid)"
run_case 1b-reuse 0 || true
check "1b server reused" grep -q "site server reused PID $first_pid" "$work/1b-reuse.console"
check "1b same server" test "$first_pid" == "$(server_pid)"

# 2. A file the Palimpsest page serves is missing: its check fails, nothing was rebuilt to roll back, only a FAILED post exists.
hide_page
run_case 2-health-fails 1 || true
show_page
check "2 no success post" test "$(jq -s '[.[] | select(.topic == "DivergentCortex.github.io reboot")] | length' "$STUB_STATE/announcements.jsonl")" -eq 0
check "2 one FAILED post" test "$(jq -s '[.[] | select(.topic == "DivergentCortex.github.io reboot FAILED")] | length' "$STUB_STATE/announcements.jsonl")" -eq 1
check "2 failure names the probe" grep -q 'FAILED: ready check palimpsest_operations_data failed' "$work/2-health-fails.console"
cp "$STUB_STATE/announcements.jsonl" "$work/2-health-fails.posts.jsonl"

# 3. Every build is forced stale and every build fails: served output and the server stay exactly as they were.
cp "$record" "$work/build-record.saved"
rm -f "$record"
before="$(served_digest)"
pid_before="$(server_pid)"
run_case 3-build-fails 1 STUB_FAIL_BUILD=1 || true
cp "$work/build-record.saved" "$record"
check "3 served output byte-identical" test "$before" == "$(served_digest)"
check "3 server untouched" test "$pid_before" == "$(server_pid)"
check "3 no stage left behind" test ! -e "$showcase_dir.next"
check "3 says nothing was touched" grep -q 'Nothing was started or stopped' "$work/3-build-fails.console"
cp "$STUB_STATE/announcements.jsonl" "$work/3-build-fails.posts.jsonl"

# 4. The site is healthy but the announcement entry fails: the run exits 3 and its receipt says not delivered.
run_case 4-announce-fails 3 STUB_ANNOUNCE_EXIT=1 || true
check "4 receipt says not delivered" test "$(jq -r '.delivered' "$(ls "$work"/receipts/4-announce-fails-*.json | head -n 1)")" == false
check "4 console names the incomplete announcement" grep -q 'LinchMoot announcement NOT delivered completely' "$work/4-announce-fails.console"

# 5. An http.server on the port that serves another folder is replaced by one serving this checkout. Anything else
# on the port is named, left running, and stops the run before any build.
stop_server
(cd "$work/empty" && setsid python3 -m http.server "$port" >/dev/null 2>&1 &)
sleep 1
run_case 5-replace-other-folder 0 || true
check "5 replaced the other folder's server" grep -q "replaced the server serving $work/empty" "$work/5-replace-other-folder.console"
check "5 new server is the site's" test -n "$(server_pid)"
stop_server
setsid python3 -c 'import socket,time;s=socket.socket();s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.bind(("127.0.0.1",'"$port"'));s.listen();time.sleep(120)' >/dev/null 2>&1 &
foreign_pid=$!
sleep 1
run_case 5b-port-held 1 || true
check "5b names the holder" grep -q "is held by PID $foreign_pid" "$work/5b-port-held.console"
check "5b holder left running" kill -0 "$foreign_pid"
check "5b one FAILED post, no success" test "$(jq -s '[.[] | select(.topic == "DivergentCortex.github.io reboot FAILED")] | length' "$STUB_STATE/announcements.jsonl"),$(jq -s '[.[] | select(.topic == "DivergentCortex.github.io reboot")] | length' "$STUB_STATE/announcements.jsonl")" == "1,0"
cp "$STUB_STATE/announcements.jsonl" "$work/5b-port-held.posts.jsonl"
kill "$foreign_pid" 2>/dev/null || true; foreign_pid=""
sleep 1

posts() { jq -s --arg t "$1" '[.[] | select(.topic == $t)] | length' "$STUB_STATE/announcements.jsonl"; }
showcase_entry() { jq -c '.builds.showcase' "$record"; }

# 6. A data file LinchMoot serves but never imports changes: nothing is rebuilt.
touch_data "$served_only"
"$repo/reboot.sh" --build-only >"$work/6-served-data.console" 2>&1 || true
restore_data "$served_only"
check "6 served-only data rebuilds nothing" grep -q 'rebuilt nothing' "$work/6-served-data.console"

# 7. A file the showcase compiles in changes: showcase is rebuilt, and the log says a compiled file changed.
touch_data "$compiled"
"$repo/reboot.sh" --build-only >"$work/7-compiled-data.console" 2>&1 || true
restore_data "$compiled"
check "7 compiled data rebuilds showcase" grep -q 'rebuilt showcase; slot' "$work/7-compiled-data.console"
check "7 reason names a compiled file" grep -q 'build=showcase .*reasons=a compiled file changed' "$repo"/logs/divergentcortex.reboot_*.log

# 8. Taking the byte off makes showcase stale again. Its new build writes a version.json that is not JSON, so the
# showcase_build check fails after the restart: the earlier build and entrypoints are put back and the site is healthy on it.
before_served="$(served_digest)"
before_entry="$(showcase_entry)"
run_case 8-rollback-healthy 1 STUB_BREAK_VERSION=showcase || true
check "8 names the rollback and a healthy site" grep -q 'rolled back showcase to the earlier build and the site is healthy on it' "$work/8-rollback-healthy.console"
check "8 earlier showcase output and entrypoints served again" test "$before_served" == "$(served_digest)"
check "8 failed output kept aside" grep -q 'not json' "$showcase_dir.failed/version.json"
check "8 showcase record entry put back" test "$before_entry" == "$(showcase_entry)"
check "8 server running on the earlier build" test -n "$(server_pid)"
check "8 one FAILED post, no success" test "$(posts 'DivergentCortex.github.io reboot FAILED'),$(posts 'DivergentCortex.github.io reboot')" == "1,0"
cp "$STUB_STATE/announcements.jsonl" "$work/8-rollback-healthy.posts.jsonl"

# 9. Showcase is still stale and builds cleanly, but a file the Palimpsest page serves is missing: the rollback cannot fix that,
# so the run says the site still fails.
hide_page
run_case 9-rollback-still-failing 1 || true
show_page
check "9 says the site still fails after the rollback" grep -q 'rolled back showcase to the earlier build, but the site still fails check' "$work/9-rollback-still-failing.console"
check "9 earlier showcase output served again" test "$before_served" == "$(served_digest)"
check "9 one FAILED post, no success" test "$(posts 'DivergentCortex.github.io reboot FAILED'),$(posts 'DivergentCortex.github.io reboot')" == "1,0"
cp "$STUB_STATE/announcements.jsonl" "$work/9-rollback-still-failing.posts.jsonl"

# Leave the checkout as the cases found it: showcase rebuilt from the original data and no failed output kept.
"$repo/reboot.sh" --build-only >"$work/10-restore.console" 2>&1 || true
check "restore rebuilds showcase" grep -q 'rebuilt showcase; slot' "$work/10-restore.console"
rm -rf -- "$showcase_dir.failed"

if (( failures > 0 )); then echo "contract: $failures check(s) failed"; exit 1; fi
echo "contract: every check passed"
