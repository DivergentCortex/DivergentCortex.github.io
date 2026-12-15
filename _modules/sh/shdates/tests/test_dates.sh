#!/usr/bin/env bash
# test_dates.sh - shdates against the cases every language runs.
# Run it through axon_run_script. It uses no file redirection, arithmetic comparison
# operators or file-system commands, so Axon's script scan admits it. Needs jq.
set -u
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/../index.sh"
CASES="$SCRIPT_DIR/../../../ts/tsdates/tests"

FAILURES=0
CHECKS=0
check() {
  local description="$1" expected="$2" actual="$3"
  CHECKS=$((CHECKS + 1))
  if [[ "$actual" != "$expected" ]]; then
    echo "FAIL: $description: expected '$expected', got '$actual'"
    FAILURES=$((FAILURES + 1))
  fi
}

# outcome COMMAND... - the command's output, or its return code when it fails.
outcome() {
  local output code
  output="$("$@" 2>/dev/null)"
  code=$?
  if [[ "$code" == "0" ]]; then
    printf '%s' "$output"
  else
    printf 'rc=%s' "$code"
  fi
}

# query FILE FILTER - one base64 line per case, so any byte in a value survives.
query() {
  jq -r "$2 | tojson | @base64" "$CASES/$1"
}

field() {
  local value
  value="$(printf '%s' "$1" | base64 -d | jq -j "$2"; printf 'x')"
  printf '%s' "${value%x}"
}

export TZ="$(jq -r .tz "$CASES/date_cases.json")"

for row in $(query date_cases.json '.strings[]'); do
  value="$(field "$row" '.value'; printf 'x')"
  value="${value%x}"
  expected="$(field "$row" '.expected')"
  check "format_local_datetime $value" "$expected" "$(outcome format_local_datetime "$value")"
  check "format_local_date $value" "${expected:0:10}" "$(outcome format_local_date "$value")"
done

for row in $(query date_cases.json '.numbers[]'); do
  value="@$(field "$row" '.value')"
  check "format_local_datetime $value" "$(field "$row" '.expected')" "$(outcome format_local_datetime "$value")"
done

for row in $(query date_cases.json '.refused[]'); do
  value="$(field "$row" '.')"
  check "refuses text '$value'" "rc=1" "$(outcome coerce_date "$value")"
done

for number in $(jq -r '.numbers_refused[]' "$CASES/date_cases.json"); do
  check "refuses number $number" "rc=1" "$(outcome coerce_date "@$number")"
done
for value in "@nan" "@inf" "@" "@1e3"; do
  check "refuses number $value" "rc=1" "$(outcome coerce_date "$value")"
done

for row in $(query date_cases.json '.shift[]'); do
  value="$(field "$row" '.value')"
  days="$(field "$row" '.days')"
  check "shift_local_date $value $days" "$(field "$row" '.expected')" "$(outcome shift_local_date "$value" "$days")"
done
for row in $(query date_cases.json '.shift_refused[]'); do
  value="$(field "$row" '.value')"
  check "shift refuses $value" "rc=1" "$(outcome shift_local_date "$value" 1)"
done
check "shift refuses fractional days" "rc=1" "$(outcome shift_local_date 2026-01-01 1.5)"
check "shift refuses an out of range result" "rc=2" "$(outcome shift_local_date 9999-12-31 1)"

ingest="$(normalize_ingestion_date "2026-06-27T17:06:30.020Z")"
expected_ingest="original=2026-06-27T17:06:30.020Z
source_type=string
datetime=2026-06-27T10:06:30-07:00
local_date=2026-06-27
local_datetime=2026-06-27 10:06:30"
check "normalize_ingestion_date text" "$expected_ingest" "$ingest"
ingest="$(normalize_ingestion_date "@1767268800")"
[[ $'\n'"$ingest"$'\n' == *$'\nsource_type=epoch-seconds\n'* ]]
check "normalize_ingestion_date number source type" "0" "$?"

before="$(date -u '+%Y%m%d%H%M%S')"
job="$(utc_job_timestamp)"
after="$(date -u '+%Y%m%d%H%M%S')"
[[ "$job" =~ ^[0-9]{14}$ && ("$job" == "$before" || "$job" == "$after" || ("$job" -ge "$before" && "$job" -le "$after")) ]]
check "utc_job_timestamp is the UTC second" "0" "$?"
[[ "$(utc_backup_timestamp)" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}-[0-9]{2}-[0-9]{2}-[0-9]{3}$ ]]
check "utc_backup_timestamp shape" "0" "$?"

for row in $(query reset_clock_cases.json '.next_local[]'); do
  name="$(field "$row" '.name')"
  export TZ="$(field "$row" '.tz')"
  now="$(($(date -d "$(field "$row" '.now')" '+%s') * 1000))"
  expected="$(($(date -d "$(field "$row" '.expected')" '+%s') * 1000))"
  actual="$(outcome next_local_clock_epoch_ms "$(field "$row" '.hour')" "$(field "$row" '.minute')" \
    "$(field "$row" '.meridiem // ""')" "$now")"
  check "next_local_clock_epoch_ms $name" "$expected" "$actual"
done

for row in $(query reset_clock_cases.json '.elapsed[]'); do
  check "elapsed_ms" "$(field "$row" '.expected')" \
    "$(outcome elapsed_ms "$(field "$row" '.start')" "$(field "$row" '.now')")"
done

# A shell argument carries no type, so a number written as text is the number itself.
for row in $(query reset_clock_cases.json '.invalid[] | select((.minute | type) == "number")'); do
  result="$(outcome next_local_clock_epoch_ms "$(field "$row" '.hour')" "$(field "$row" '.minute')" \
    "$(field "$row" '.meridiem // ""')" 0)"
  [[ "$result" == rc=[12] ]]
  check "next_local_clock_epoch_ms refuses $(field "$row" '.hour'):$(field "$row" '.minute') $result" "0" "$?"
done

echo "---"
if [[ "$FAILURES" != "0" ]]; then
  echo "FAILED: $FAILURES of $CHECKS checks failed in test_dates.sh"
  exit 1
fi
echo "PASS: $CHECKS shdates checks passed"
exit 0
