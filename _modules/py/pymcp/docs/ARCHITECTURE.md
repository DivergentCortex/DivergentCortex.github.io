# pymcp Architecture

Registry is the source of operation identities, family membership, callable bindings, schemas and opaque metadata. Param and Operation are frozen records; their supplied schema and metadata objects remain caller-owned. Registry rejects duplicate names, collisions with family names, a reserved describe operation and incorrect prefix stripping.

surface derives tool definitions and visible operation enums. It copies legacy schemas so SDK mutation cannot change the registry. Family descriptions carry short summaries and essential rules; describe returns the registered full description and parameter schemas. Registration order determines family order and operation order within a family.

dispatch converts a family envelope to Call(original name, original nested args, family). Legacy and unknown names are untouched. It does not execute or authorize operations. The server sends Call into exactly the same existing pipeline it uses for legacy calls. The same visible predicate and describe_family govern listing and translation. Hidden operations are indistinguishable from unknown operations in family errors and describe.

result shapes text and JSON into Result. The optional run adapter checks keyword names and required presence, invokes once, awaits awaitables, preserves Result, and converts exceptions into errors logged through pylogger and emitted to stderr. Callers initialize the canonical logger. JSON Schema type checks and all server controls remain outside this module.

testing asserts registry coverage/schema-name consistency, scans sibling server-family packages for AST imports across their boundary, and compares asynchronous legacy/family calls after recursively removing ignored mapping keys. Equivalence cases derive family and operation from the registry. Inputs are copied separately so mutation in one call cannot contaminate the other. The helper does not reset external state; callers isolate or reset stateful operations.

The five core modules have no SDK or server imports. The standalone example owns its SDK adapter, two operation families and paths. SDK stdio transport owns protocol process mechanics. Tests start fresh example processes, so their successful calls prove uptake in those processes only. No production server activation is part of this module build.

The canonical [MCP contract](../CONTRACT.md) defines the public contract. [README](README.md) gives consumption and execution; [TOOLS](TOOLS.md) specifies APIs; [INDEX](INDEX.md) maps files; [CHANGELOG](CHANGELOG.md) records changes.
