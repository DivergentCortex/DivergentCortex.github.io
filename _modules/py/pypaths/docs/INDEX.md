# pypaths Index

- [../paths.py](../paths.py): Path normalization, joins, resolution, existence checks, and dynamic module root loader.
- [../lexical.py](../lexical.py): Filesystem-free strict-descendant project mapping.
- [../leaf.py](../leaf.py): Native final path component (`leaf_name`), no filesystem access.
- [../tests/test_leaf.py](../tests/test_leaf.py): Leaf-name boundaries, native semantics, no disk access and Windows rules.
- [../path_list.py](../path_list.py): Native path-list delimiter and composition (`path_list_delimiter`, `join_path_list`), no filesystem access.
- [../tests/test_path_list.py](../tests/test_path_list.py): Path-list cases shared with tspaths, delimiter rules, rejection cases and the shared leaf cases.
- [../mutations.py](../mutations.py): Native symbolic-link creation and permissions.
- [../tests/test_mutations.py](../tests/test_mutations.py): Mutation effects, no overwrite/parent creation and native errors.
- [../__init__.py](../__init__.py): Public package exports and namespace definition.
- [../tests/](../tests/): Unit and integration tests for path operations and `add_module_path`.
- [../tests/test_lexical.py](../tests/test_lexical.py): Lexical boundaries, symlinks, preserved filename text and Windows path semantics.
- [../CONTRACT.md](../CONTRACT.md): Relative link to the canonical paths technical contract.
- [../OWNERSHIP.md](../OWNERSHIP.md): Ownership metadata and packaging rules.
- [README.md](README.md): Public API reference, parameters, and entry-point loading contract.
- [ARCHITECTURE.md](ARCHITECTURE.md): System boundaries, loading architecture, and error handling.
- [CHANGELOG.md](CHANGELOG.md): Module-specific revision history.
