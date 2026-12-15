#!/usr/bin/env bash
# test_paths.sh - unit and smoke test for shpaths, run through axon_run_script.
set -u
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/../index.sh"

FAILURES=0
assert() {
  local description="$1" status="$2"
  if [[ "$status" == "0" ]]; then
    echo "PASS: $description"
  else
    echo "FAIL: $description"
    FAILURES=$((FAILURES + 1))
  fi
}

has() { [[ "$1" == *"$2"* ]]; }

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

! declare -F log >/dev/null
assert "sourcing shpaths defines no logger" "$?"

nested="$TMP_DIR/nested/leaf"
resolved="$(ensure_directory "$nested")"
assert "ensure_directory() succeeds" "$?"
[[ "$resolved" == "$(resolve_path "$TMP_DIR" "nested" "leaf")" ]]
assert "ensure_directory() returns the resolved path" "$?"

directory_exists "$resolved"
assert "directory_exists() detects the created directory" "$?"

file_exists "$resolved"
[[ "$?" != "0" ]]
assert "file_exists() reports false for a directory" "$?"

file_path="$resolved/sample.txt"
printf 'sample\n' > "$file_path"
file_exists "$file_path"
assert "file_exists() detects the created file" "$?"

directory_exists "$file_path"
[[ "$?" != "0" ]]
assert "directory_exists() reports false for a file" "$?"

[[ "$(normalize_path "alpha//beta\\gamma")" == "$(normalize_path "alpha/beta/gamma")" ]]
assert "normalize_path() normalizes mixed separators" "$?"

[[ "$(join_path "$TMP_DIR" "nested" ".." "leaf")" == "$(join_path "$TMP_DIR" "leaf")" ]]
assert "join_path() resolves a .. segment" "$?"

[[ "$(resolve_path "$TMP_DIR" "nested" ".." "leaf")" == "$(resolve_path "$TMP_DIR" "leaf")" ]]
assert "resolve_path() resolves a .. segment to an absolute path" "$?"

FAMILY_ROOT="$(get_module_root)"
[[ "$FAMILY_ROOT" == "$(get_script_root "$SCRIPT_DIR")" ]]
assert "get_module_root() returns the shpaths directory" "$?"

[[ "$(get_script_root "$SCRIPT_DIR/test_paths.sh")" == "$SCRIPT_DIR" ]]
assert "get_script_root() returns the directory of a given script path" "$?"

join_path >/dev/null 2>/dev/null
[[ "$?" != "0" ]]
assert "join_path() rejects a call with no path parts" "$?"

normalize_path "" >/dev/null 2>/dev/null
[[ "$?" != "0" ]]
assert "normalize_path() rejects an empty value" "$?"

# The root cases py/pypaths/tests/test_project_root.py runs.
# standard_root FOLDER [plain] - docs/, the two document links and, unless plain, the modules link.
standard_root() {
  local folder="$1" name
  ensure_directory "$folder/docs" >/dev/null
  for name in README.md CHANGELOG.md; do
    printf 'fixture\n' > "$folder/docs/$name"
    ln -s "docs/$name" "$folder/$name"
  done
  if [[ "${2:-}" != "plain" ]]; then
    ln -s "../absent-commons" "$folder/_modules"
  fi
}

PROJECT="$TMP_DIR/project"
standard_root "$PROJECT"
ensure_directory "$PROJECT/a/b" >/dev/null
[[ "$(get_project_root "$PROJECT/a/b/file.sh")" == "$PROJECT" ]]
assert "an unregistered project is found by its indicators" "$?"
[[ "$(resolve_project_root "$PROJECT/a")" == "$PROJECT"$'\nindicators\n\n_modules README.md CHANGELOG.md docs' ]]
assert "resolve_project_root() reports source and indicators" "$?"
[[ "$(get_project_root "$PROJECT")" == "$PROJECT" ]]
assert "the start may be the root itself" "$?"

standard_root "$PROJECT/mcp/server" plain
ensure_directory "$PROJECT/mcp/server/pkg" >/dev/null
[[ "$(get_project_root "$PROJECT/mcp/server/pkg")" == "$PROJECT" ]]
assert "a component with its own documents does not pass for the root" "$?"

standard_root "$PROJECT/inner"
ensure_directory "$PROJECT/inner/src" >/dev/null
[[ "$(get_project_root "$PROJECT/inner/src")" == "$PROJECT/inner" ]]
assert "a nested project with its own modules link resolves to itself" "$?"

standard_root "$TMP_DIR/documents-only" plain
ensure_directory "$TMP_DIR/documents-only/src" >/dev/null
[[ "$(get_project_root "$TMP_DIR/documents-only/src")" == "$TMP_DIR/documents-only" ]]
assert "documents alone identify a root that has no modules link" "$?"

ensure_directory "$TMP_DIR/plain-files/docs" >/dev/null
printf 'fixture\n' > "$TMP_DIR/plain-files/README.md"
printf 'fixture\n' > "$TMP_DIR/plain-files/CHANGELOG.md"
get_project_root "$TMP_DIR/plain-files" >/dev/null 2>&1
[[ "$?" != "0" ]]
assert "plain document files are not indicators" "$?"

# registry_file SLUG PATH... - write a projects.json listing the given projects.
REGISTRY="$TMP_DIR/projects.json"
ensure_directory "$TMP_DIR/plugins/career/dossier/pkg" >/dev/null
ensure_directory "$TMP_DIR/app" >/dev/null
ensure_directory "$TMP_DIR/app-two/src" >/dev/null
ln -s "plugins" "$TMP_DIR/linked"
jq -n --arg plugins "$TMP_DIR/plugins" --arg dossier "$TMP_DIR/plugins/career/dossier" --arg app "$TMP_DIR/app" \
  '{plugins: {path: $plugins}, dossier: {path: $dossier}, app: {path: $app}}' |
  CMLOG_PATH="$REGISTRY.log" tee "$REGISTRY" >/dev/null
[[ "$(resolve_project_root --registry "$REGISTRY" "$TMP_DIR/plugins/career/dossier/pkg")" == "$TMP_DIR/plugins/career/dossier"$'\nregistry\ndossier' ]]
assert "the deepest registered project wins, with no indicator needed" "$?"
[[ "$(get_project_root --registry "$REGISTRY" "$TMP_DIR/plugins/career")" == "$TMP_DIR/plugins" ]]
assert "a registered parent is the root of its other folders" "$?"
[[ "$(get_project_root --registry "$REGISTRY" "$TMP_DIR/linked/career")" == "$TMP_DIR/plugins" ]]
assert "a project reached through a link matches its registered path" "$?"
get_project_root --registry "$REGISTRY" "$TMP_DIR/app-two/src" >/dev/null 2>&1
[[ "$?" != "0" ]]
assert "a sibling with a shared name prefix is not a match" "$?"
[[ "$(get_project_root --registry "$TMP_DIR/missing.json" "$PROJECT/a")" == "$PROJECT" ]]
assert "an unusable registry falls back to the indicators" "$?"
get_project_root "$TMP_DIR/app" >/dev/null 2>&1
[[ "$?" != "0" ]]
assert "no registry is read unless the caller passes one" "$?"

ISOLATED="$TMP_DIR/isolated/empty"
ensure_directory "$ISOLATED" >/dev/null
OUT="$(get_project_root "$ISOLATED" 2>/dev/null)"
STATUS="$?"
ERR="$(get_project_root "$ISOLATED" 2>&1 >/dev/null)"
[[ "$STATUS" == "1" && -z "$OUT" ]] && has "$ERR" "no project root found" && has "$ERR" "_modules link"
assert "get_project_root() on unmarked dir returns 1, empty stdout, what/why/how on stderr" "$?"

for invalid in "" "   "; do
  OUT_EMPTY="$(get_project_root "$invalid" 2>/dev/null)"
  STATUS_EMPTY="$?"
  ERR_EMPTY="$(get_project_root "$invalid" 2>&1 >/dev/null)"
  [[ "$STATUS_EMPTY" == "1" && -z "$OUT_EMPTY" && -n "$ERR_EMPTY" ]]
  assert "get_project_root() rejects empty or whitespace input with status 1 and empty stdout" "$?"
  [[ "$ERR_EMPTY" == *"Supply a valid, non-empty filesystem path."* ]]
  assert "get_project_root() includes actionable recovery guidance on stderr" "$?"
done

OUT_LOAD_EMPTY="$(load_project_paths "" 2>/dev/null)"
STATUS_LOAD_EMPTY="$?"
ERR_LOAD_EMPTY="$(load_project_paths "" 2>&1 >/dev/null)"
[[ "$STATUS_LOAD_EMPTY" == "1" && -z "$OUT_LOAD_EMPTY" ]] && has "$ERR_LOAD_EMPTY" "Path cannot be empty."
assert "load_project_paths() rejects empty input with status 1 and empty stdout" "$?"

OUT_LOAD_MISSING="$(load_project_paths "$PROJECT/a" 2>/dev/null)"
STATUS_LOAD_MISSING="$?"
ERR_LOAD_MISSING="$(load_project_paths "$PROJECT/a" 2>&1 >/dev/null)"
[[ "$STATUS_LOAD_MISSING" == "1" && -z "$OUT_LOAD_MISSING" ]] && has "$ERR_LOAD_MISSING" "has no project_paths.sh"
assert "load_project_paths() reports missing project_paths.sh on stderr with status 1" "$?"

OUT_MKDIR="$(ensure_directory "$file_path/forbidden" 2>/dev/null)"
STATUS_MKDIR="$?"
ERR_MKDIR="$(ensure_directory "$file_path/forbidden" 2>&1 >/dev/null)"
[[ "$STATUS_MKDIR" == "1" && -z "$OUT_MKDIR" ]] && has "$ERR_MKDIR" "$file_path" && has "$ERR_MKDIR" "mkdir:"
assert "ensure_directory() preserves command diagnostic, status 1 and empty stdout on failure" "$?"

# The path cases py, ts and js run from the same fixture.
CASES="$(normalize_path "$SCRIPT_DIR/../../../ts/tspaths/tests/path_cases.json")"
run_cases() {
  local section="$1" operation="$2" case_json expected actual
  local -a parts
  while IFS= read -r case_json; do
    mapfile -t -d '' parts < <(jq -j '(.parts // [.value])[] | . + "\u0000"' <<<"$case_json")
    expected="$(jq -r '.expected' <<<"$case_json")"
    case "$operation" in
      normalize_path) actual="$(normalize_path "${parts[@]}")" ;;
      join_path) actual="$(join_path "${parts[@]}")" ;;
      resolve_path) actual="$(resolve_path "${parts[@]}")" ;;
    esac
    [[ "$actual" == "$expected" ]]
    assert "$operation $section $case_json" "$?"
  done < <(jq -c --arg section "$section" '.[$section][]' "$CASES")
}
file_exists "$CASES"
assert "shared path cases are present" "$?"
run_cases normalize normalize_path
run_cases join join_path
run_cases join_absolute join_path
run_cases resolve resolve_path

echo "---"
if [[ "$FAILURES" != "0" ]]; then
  echo "FAILED: $FAILURES assertion(s) failed in test_paths.sh"
  exit 1
fi
echo "PASS: sh/shpaths smoke test passed"
exit 0
