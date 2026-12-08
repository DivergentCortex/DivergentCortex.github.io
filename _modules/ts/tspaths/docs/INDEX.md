# tspaths documentation

- [README](README.md): exports, compiled consumption and verification.
- [Architecture](ARCHITECTURE.md): ESM build boundary and the leaf and path-list functions.
- [../tests/paths.test.ts](../tests/paths.test.ts): smoke test, including the shared leaf and path-list cases.
- [../tests/ensure-directory-log.test.mjs](../tests/ensure-directory-log.test.mjs): the `tspaths.directories` records of `ensureDirectory`, read back from a log file.
- [../tests/leaf_path_list_cases.json](../tests/leaf_path_list_cases.json): cases shared with `py/pypaths/tests/test_path_list.py`.
- [../../../tests/path-capabilities.test.mjs](../../../tests/path-capabilities.test.mjs): plain ESM realpath and validator regression.
- [Changelog](CHANGELOG.md): tool-recorded history.
