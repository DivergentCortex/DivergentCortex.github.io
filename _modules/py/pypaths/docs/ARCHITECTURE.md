# pypaths Architecture

## System Boundaries

`pypaths` provides deterministic, platform-aware filesystem navigation and workspace root discovery for fleet Python packages. It has no external dependencies beyond the Python standard library (`os`, `sys`, `pathlib`).

## Loading Architecture

Every project's base-directory `_modules` is one symlink directly to the entire
`~/projects/modules` repository. All languages and families are available through
that link; projects do not create selected language or family links.

The launcher places `_modules/py` on `PYTHONPATH`, so the entry point can import
`add_module_path` from `pypaths` and call it once. The function resolves the real
shared `py/` root, removes duplicate occurrences from `sys.path` and inserts it
at index 0. Its optional family argument checks that family's `__init__.py`
before changing the path. Each file then imports canonical families directly.

Packaging materializes the whole linked tree subject to active exclusions.
See the [consumption rules](../../../docs/architecture/language-consumption-rules.md)
for packaging evidence and the common cross-language contract.

## Lexical Artifact Mapping

`lexical.py` implements `project_relative_path` independently of disk resolution.
It normalizes native path strings, requires absolute arguments, and rejects the
root itself or a relative result that escapes the root. No path lookup, symlink
resolution or locator parsing occurs. See the [API reference](README.md) for the
input and return contract. This pure operation has no logger dependency, so it
remains usable during canonical module bootstrap.

The Python contract comes first. Other-language parity is separate
work.

## Native Leaf Name and Path Lists

`leaf.py` implements `leaf_name`, a one-line delegation to `PurePath(path).name`:
the final component under native rules, `""` when there is none, nothing trimmed
or translated, no disk access. `path_list.py` implements `path_list_delimiter`
(`os.pathsep`, read per call) and `join_path_list`, which joins entries exactly as
given and rejects entries a path list could not hold unambiguously. Both modules
are pure, filesystem-free and independent of `lexical.py` and `paths.py`, with no
logger dependency, so they remain usable during canonical module bootstrap. See the
[API reference](README.md#path_list_delimiter---str) for the contract. `ts/tspaths`
mirrors all three functions; `js/jspaths` and `sh/shpaths` parity is separate work.

## Native Mutations

mutations.py owns create_link and set_permissions, direct synchronous native
symlink/chmod operations. It creates no parents, performs no preflight existence
check, catches no failures and never replaces an existing link destination.
No logging dependency is imported into the bootstrap graph; callers retain their
operational audit boundary. tests/test_mutations.py verifies real filesystem
effects and failure propagation. TypeScript setPermissions mirrors chmod
asynchronously; there is no TypeScript link API.

## Error Handling

- The existing normalization and resolution helpers reject `None` or whitespace-only paths with `TypeError`. Lexical mapping follows its separate [API contract](README.md#project_relative_pathtarget-str--ospathlikestr-project_root-str--ospathlikestr---str--none), preserving filename whitespace.
- Existence probes (`file_exists`, `directory_exists`) absorb filesystem permission and type errors safely, returning boolean flags.
- `ensure_directory` guarantees target availability or raises standard `OSError` if filesystem permissions fail.
- `add_module_path` validates target presence and raises `ValueError` before altering `sys.path`.

## Reference Documentation

- [API Reference](README.md)
- [File Map](INDEX.md)
- [Module History](CHANGELOG.md)
- Technical contract: [paths-contract.md](../../../docs/architecture/paths-contract.md)
