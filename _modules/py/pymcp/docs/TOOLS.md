# pymcp API

All names are exported by pymcp. No API contacts a server, database or network. Error and warning paths use the caller-initialized pylogger file target. Testing's import assertion reads source files.

## Registry and records

- Param(name: str, required: bool, schema: dict): frozen parameter description, no defaults.
- Operation(name, family, operation, summary, essentials, doc, params, input_schema, invoke, meta={}): frozen registration. Names and prose are strings, params is tuple[Param, ...], input_schema is the server's complete legacy schema, invoke is a sync or async keyword callable, meta is an opaque Mapping. summary is at most 12 words; essentials at most 25.
- Registry(prefix: str = "") creates an ordered registry. add(op: Operation) returns None and rejects duplicates, wrong prefix-stripped identities, tool/family collisions, describe, duplicate parameter names and oversized or multiline compact prose. get(name: str) and get_op(family: str, operation: str) return Operation or None. families() returns ordered list[str]; ops(family: str) returns ordered list[Operation]. problems() returns list[str] covering parameter/property and required-name parity and family lookup consistency.
- params_from_signature(sig: inspect.Signature) returns tuple[Param, ...]. Required means no default. Receivers self/cls are skipped. Positional-only and variadic parameters raise ValueError. Strings, numbers, bools, typed arrays, mappings, Literal, optional types and Annotated descriptions follow the [shared technical contract](../CONTRACT.md). Missing, stringized and unsupported annotations yield an empty schema. No annotations are evaluated or guessed.

## Discovery

- ToolDef(name: str, description: str, input_schema: dict): frozen SDK-independent advertised tool.
- Surface is Literal["legacy", "families"].
- resolve_surface(env_var: str, environ: Mapping[str, str] = os.environ) returns Surface. Values are trimmed and lowercased. Unset, empty or invalid selects legacy; invalid logs one warning.
- legacy_tools(reg: Registry, visible: Callable[[Operation], bool]) returns list[ToolDef] with original docs and copied schemas for visible operations.
- family_tools(reg, family_lines: Mapping[str, str], visible, describe_family: str | None) returns one ToolDef per nonempty visible family. Each family needs a family_lines entry. Its operation enum contains only visible operations, plus describe on describe_family. args is optional; the envelope permits no other keys.
- tool_ref(reg, name: str, surface: Surface) returns the legacy name or "family operation=operation". Unknown names raise ValueError.

## Calls and results

- Call(name: str, args: dict, via_family: str | None) contains the original handler identity, its nested args and optional source family. For passthrough calls, the original argument object is retained even if it is not a dict; the server's original handling decides its validity.
- translate(reg, tool_name: str, arguments: object, visible, describe_family: str | None = None) returns Call or Result. Families require a visible operation, dict-or-absent args and declared parameter names. No handler runs. Legacy and unknown tool names pass through. describe uses args {"operation": "<operation name>"} and returns JSON name/family/operation/doc/params only for a visible target, across families.
- Result(text: str, is_error: bool = False, meta: Mapping | None = None) carries SDK-neutral output.
- ok(value: str | Mapping | Sequence) returns Result, preserving strings and JSON-rendering other values. Values must be JSON serializable.
- error(message: str, subsystem: str = "server") logs through pylogger, writes stderr, and returns Result(is_error=True).
- async run(op: Operation, args: dict) returns Result. It rejects undeclared and missing required keys, invokes once by keyword, awaits awaitables, preserves Result, renders other values, and converts handler/serialization exceptions into error results. It does not validate JSON Schema types. Cancellation is not swallowed.

## Server version

- set_server_version(server: Any, version: str) returns bool. It sets the release an MCP server reports as serverInfo.version in initialize. Without it the MCP Python SDK reports its own package version. The function finds the low-level server on either SDK generation (`_lowlevel_server`, then `_mcp_server`) and sets its `version`. It returns False when the server object offers neither and never raises, so reporting a version cannot stop a server from starting. The caller logs a False result. A server calls it in its entry point before serving and passes the same release to `pyidentity.init_identity(release_version=...)`, which records it on the server's process attachment.

## Consumer test helpers

- assert_consistent(reg, expected_names: Iterable[str]) returns None or raises AssertionError for name coverage, duplicate expected names or registry problems.
- assert_no_cross_family_imports(families_root: Path) returns None or raises AssertionError naming source locations importing sibling server families. It scans Python ASTs, including relative imports; dynamic imports are outside its scope.
- async assert_equivalent(reg, call_legacy: async callable(name, args), call_family: async callable(name, args), cases: Iterable[tuple[str, dict]], ignore_keys: Iterable[str] = ()) returns None or raises AssertionError. Each case resolves the original name in reg and compares results after recursive key removal. Inputs are copied. The caller resets external state between calls if necessary.

For integration and protocol examples see [README](README.md) and [architecture](ARCHITECTURE.md).
