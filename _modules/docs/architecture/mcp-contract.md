# MCP Registry Technical Contract (pymcp, tsmcp)

`cortex-toolbox:mcp-standards` owns fleet MCP engineering policy, with
`api-standards`, `secrets-standards` and `logging-standards` supplying their
respective boundaries. This document specifies SDK-independent module APIs and
compatibility behavior, not a competing fleet standard. Python (`py/pymcp`) is
the reference; TypeScript (`ts/tsmcp`) mirrors its APIs in camelCase. Consumer
compatibility and running uptake require their own evidence.

Consumers: Axon (`cortex-mcp/cortex-axon/docs/TOOL_FAMILIES.md`, TypeScript), Connexon (`myelindrite/mcp/connexon/docs/TOOL_FAMILIES.md`, Python), and every MCP server built after them, including cortex-dossier.

## Why this is a module family

Every server needs the same machinery to expose tools: list them, describe them, check arguments, run them, and shape the result. Today each server builds its own, and Axon's own copy has already drifted inside one codebase: seven hand-kept tool lists, two argument-checking styles and two error styles. Tool families add more shared machinery: grouping, translation, a per-client surface switch, and generated descriptions. Built once here, every server gets it identical.

## What belongs in the module, and what does not

| In the module | Stays in each server |
|---|---|
| The operation registry and its entry type | What each operation does (the handler logic) |
| The legacy and family tool lists, with generated descriptions | The server's own controls: Axon's 16 gates, ledger and file policy; Connexon's identity verification and database |
| Translation from family plus operation to the operation's name | The family table: which operation is in which family |
| The per-client surface switch | Which operations a given client may see (supplied as a predicate) |
| `describe` and `tool_ref` | Server-specific metadata (Axon's intent class and subsystem, for example), carried opaquely in `meta` |
| Argument checking, running an operation, success and error result shape | |
| Test helpers: registry consistency, cross-family imports, equivalence | |

The module never imports a server, an MCP SDK, or anything server-specific. It produces plain tool definitions and results; the server hands them to its own SDK. A server plugs in through three hooks: a visibility predicate, a run hook for its own pipeline, and per-operation `meta`.

## Rules every consumer follows

- One tool per family, with a required `operation` and a nested `args` object. Reads are in different families from writes.
- The operation name is the existing tool name with the server's prefix removed (`axon_inspect_file` becomes `inspect_file`), or the tool name unchanged when the server has no prefix. Nothing is renamed.
- Legacy tool names keep working on every surface until the server retires them.
- Each operation line in a family description carries its essential rules: the ones that make a call refused or wrong if missed, at most 25 words. Detail is behind `describe`.
- A family call may not pass an argument the operation does not declare.
- The server's own control pipeline is the security boundary. Translation adds no path around it.

## Python contract (`py/pymcp`)

Standard library only. Logging through `pylogger`.

### `registry.py`

```python
@dataclass(frozen=True)
class Param:
    name: str
    required: bool
    schema: dict            # JSON schema for this parameter

@dataclass(frozen=True)
class Operation:
    name: str               # the tool name, e.g. "axon_inspect_file" or "fetch_messages"
    family: str             # e.g. "axon_read", "synapse_read"
    operation: str          # name with the server prefix removed
    summary: str            # one line, at most 12 words
    essentials: str         # at most 25 words, may be empty
    doc: str                # full description, verbatim
    params: tuple[Param, ...]
    input_schema: dict      # the full JSON schema the legacy surface advertises
    invoke: Callable        # sync or async callable(**args) that runs the operation
    meta: Mapping[str, Any] = field(default_factory=dict)   # server-specific, opaque to the module

class Registry:
    def __init__(self, prefix: str = ""): ...
    def add(self, op: Operation) -> None            # rejects duplicates and a wrong operation name
    def get(self, name: str) -> Operation | None
    def get_op(self, family: str, operation: str) -> Operation | None
    def families(self) -> list[str]                 # in registration order
    def ops(self, family: str) -> list[Operation]
    def problems(self) -> list[str]                 # empty when consistent

def params_from_signature(sig: inspect.Signature) -> tuple[Param, ...]   # Python adapter
```

### `surface.py`

```python
Surface = Literal["legacy", "families"]

def resolve_surface(env_var: str, environ: Mapping[str, str] = os.environ) -> Surface   # unset means "legacy"

@dataclass(frozen=True)
class ToolDef:
    name: str
    description: str
    input_schema: dict

def legacy_tools(reg: Registry, visible: Callable[[Operation], bool]) -> list[ToolDef]
def family_tools(reg: Registry, family_lines: Mapping[str, str],
                 visible: Callable[[Operation], bool], describe_family: str | None) -> list[ToolDef]
def tool_ref(reg: Registry, name: str, surface: Surface) -> str
```

- `family_tools` lists a family only when at least one of its operations is visible. The `operation` enum lists only visible operations. `describe_family`, when set, adds a `describe` operation to that family.
- Description format, exactly: the family line, then one line per operation, `operation(param, param?, ...): summary essentials`.
- `tool_ref` returns the legacy name on `legacy`, and `<family> operation=<operation>` on `families`.

### `dispatch.py`

```python
@dataclass(frozen=True)
class Call:
    name: str        # the operation's tool name
    args: dict
    via_family: str | None

def translate(reg: Registry, tool_name: str, arguments: object,
              visible: Callable[[Operation], bool],
              describe_family: str | None = None) -> Call | Result
```

`describe_family` must be the same value the server passes to `family_tools`. `describe` is accepted only on that family; on any other family it is an unknown operation.

`translate` takes the same `visible` predicate as the surfaces. A family call to an operation the caller cannot see is rejected exactly like an unknown operation, so a family call never reaches past what the listing shows. Legacy names are unaffected; the server's own gates still apply to them.

- A legacy name passes through unchanged.
- For a family: `operation` must name an operation of that family, and `args` must be a dict or absent (absent becomes `{}`). Any key the operation does not declare is rejected.
- `describe` returns the operation's `doc` and `params` as a `Result`.
- Anything else passes through unchanged, so the server's unknown-tool handling applies.
- The returned `Call` goes into the server's own pipeline. The module does not run it.

### `result.py`

```python
@dataclass(frozen=True)
class Result:
    text: str
    is_error: bool = False
    meta: Mapping[str, Any] | None = None

def ok(value: str | Mapping | Sequence) -> Result      # non-strings rendered as JSON
def error(message: str, subsystem: str = "server") -> Result   # also logged through pylogger

async def run(op: Operation, args: dict) -> Result
```

`run` checks `args` against `op.params`, binding by keyword only, never positionally, so defaults and missing required parameters behave as a direct call does. It then awaits an awaitable result from `op.invoke`. A string or mapping becomes `ok(...)`; a `Result` is returned as-is. Current Python result.py converts an exception to a message containing its text and sends it through `error()` to log, stderr and result. This is observed legacy behavior, not an approved sanitizer: exception values can contain sensitive data. It must be repaired by the module owner against `errors-contract.md`, `secrets-standards` and `api-standards` before sensitive consumers adopt that path. A server with its own governed/sanitized pipeline, such as Connexon, uses `translate` and the surfaces while retaining that pipeline; it does not replace its error boundary with `run`.

### `testing.py`

```python
def assert_consistent(reg: Registry, expected_names: Iterable[str]) -> None
def assert_no_cross_family_imports(families_root: Path) -> None
async def assert_equivalent(reg: Registry,
                            call_legacy: Callable[[str, dict], Awaitable[Any]],
                            call_family: Callable[[str, dict], Awaitable[Any]],
                            cases: Iterable[tuple[str, dict]],
                            ignore_keys: Iterable[str] = ()) -> None
```

## Contract decisions

**1. `describe`: target, result, enablement.**
- Called as `{"operation": "describe", "args": {"operation": "<operation name>"}}` on the `describe_family`.
- It can describe any operation in any family that the caller can see (`visible` is true), not only operations of its own family. `<operation name>` is the operation name, not the tool name.
- Result: `ok({...})`, rendered as JSON, with `name`, `family`, `operation`, `doc`, and `params` (a list of `{name, required, schema}`).
- An unknown or invisible operation returns `error(...)` listing the visible operation names. Describing a hidden operation must not reveal that it exists.
- `describe` is listed only when `describe_family` is set and that family is listed. It is always enabled and has no `meta`. It is not a registry entry, so it never appears in `problems()`, `legacy_tools` or equivalence cases.

**2. Signature conversion coverage (`params_from_signature`).**
- One `Param` per parameter. `required` is true when the parameter has no default.
- Skip `self` and `cls`. Raise `ValueError` for `*args`, `**kwargs` and positional-only parameters, because a family call binds by keyword only.
- Annotation to JSON schema: `str` to `{"type":"string"}`, `int` to integer, `float` to number, `bool` to boolean, `list[X]`, `tuple[X, ...]` and `set[X]` to `{"type":"array","items":<X>}`, `dict` and `Mapping` to object, `Literal[...]` to `{"enum":[...]}`.
- `X | None` and `Optional[X]` give X's schema; required still depends only on the default.
- `Annotated[X, ...]` gives X's schema, plus `description` from any metadata object that has a string `description` attribute (pydantic `Field` included, read by attribute, never imported).
- A missing or unrecognized annotation gives `{}` (any value). It is never guessed.
- The server's `input_schema` for the legacy surface is supplied by the server, not generated here. `params` only feed the family description, `describe`, and the undeclared-argument guard.

**3. Equivalence: deriving family and operation.**
- Each case is `(tool name, args)`. `assert_equivalent` looks up `reg.get(name)` and derives the family and the operation from the registry.
- It calls `call_legacy(name, args)` and `call_family(family, {"operation": operation, "args": args})`, then compares the results after removing `ignore_keys` at any depth.
- An unknown name fails the assertion. Cases never state the family.

**4. Invalid surface values (`resolve_surface`).**
- The value is trimmed and lowercased. `"legacy"` and `"families"` are accepted. Unset or empty means `"legacy"`.
- Any other value means `"legacy"`, plus one `warning` log through `pylogger` naming the variable and the rejected value. Startup never fails over it, because `legacy` is today's behavior.

## TypeScript contract (`ts/tsmcp`)

The same files and names in camelCase: `registry.ts`, `surface.ts`, `dispatch.ts`, `result.ts`, `testing.ts`. Two language differences, and only two:
- Parameters come from zod: `paramsFromZod(schema)` replaces `params_from_signature`, and `run` validates with `schema.safeParse`. `zod` and `zod-to-json-schema` are the module's only dependencies.
- `invoke` is `(args) => Promise<unknown> | unknown`.

The TypeScript example server reproduces the Python one's live run.

## Layout

Per `portable-module-layout.md`:

```
py/pymcp/
  __init__.py  registry.py  surface.py  dispatch.py  result.py  testing.py
  README.md -> docs/README.md    CHANGELOG.md -> docs/CHANGELOG.md
  CONTRACT.md -> ../../docs/architecture/mcp-contract.md
  OWNERSHIP.md                   (real copy, standard wording)
  docs/  README.md  ARCHITECTURE.md  INDEX.md  CHANGELOG.md
  examples/  minimal_server.py   (a stdio server with two families, using the real MCP SDK; its live run is the proof)
  tests/     focused translate tests: an undeclared argument is rejected, an operation the caller cannot see is rejected, describe reveals nothing hidden
ts/tsmcp/                        same layout
```
