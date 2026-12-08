# tsmcp API

All exports come from src/index.ts, compiled to the public dist/index.js and dist/index.d.ts entry. The core performs no network or database access. Callers initialize the canonical logger before warning/error paths. run invokes the supplied handler; testing's import checker reads source files.

## Registry

Param is a readonly {name: string, required: boolean, schema: JsonSchema}. Operation carries readonly name, family, operation, summary, essentials, doc, params, inputSchema, schema (zod object), invoke(args) and optional opaque meta. JsonSchema is Record<string, unknown>.

Registry(prefix = "") owns ordered registrations. add(op) returns void and rejects duplicate names, incorrect prefix stripping, reserved describe, family/tool collisions, repeated operation or parameter names and compact prose exceeding the [shared technical contract](../CONTRACT.md) limits. get(name) and getOp(family, operation) return Operation or undefined. families() returns string[] in registration order. ops(family) returns Operation[] in family registration order. problems() returns string[] for parameter/property, required-name and lookup mismatches.

paramsFromZod(schema: AnyZodObject) returns readonly Param[]. JSON schemas come from zod-to-json-schema; optional/default fields are not required. The supplied full legacy inputSchema remains separate and unchanged.

## Surfaces

Surface is "legacy" or "families". ToolDef(name, description, inputSchema) is a shallow-frozen advertised record.

resolveSurface(envVar: string, environ?: Readonly<Record<string, string | undefined>>) trims/lowercases the value. Without a map it reads tsconfig.getRawEnv(envVar), which normalizes the variable name; a supplied map uses the exact key and never falls back to inherited values. Unset/empty means legacy; invalid values return legacy with one canonical warning per call. legacyTools(reg, visible) returns ToolDef[] with original docs and copied schemas. familyTools(reg, familyLines, visible, describeFamily: string | null) returns one definition per nonempty visible family, requiring a description line for each. The operation enum contains only visible operations plus describe on the configured family.

toolRef(reg, name, surface) returns the legacy name or "family operation=operation"; unknown names throw. Discovery calls never execute handlers.

## Dispatch and results

Call(name: string, args: unknown, viaFamily: string | null) is shallow-frozen. Unknown/legacy payloads pass through untouched.

translate(reg, toolName, arguments, visible, describeFamily = null) returns Call or Result. It rejects malformed family envelopes, hidden/unknown/wrong-family operations, nonobject args and undeclared keys. Absent args becomes {}. describe accepts only {operation: "<operation name>"} as nested args on describeFamily and returns JSON name/family/operation/doc/params for a visible target in any family. Hidden targets are indistinguishable from unknown targets.

Result(text, isError = false, meta = null) is shallow-frozen. ok(value) preserves strings or renders JSON; nonserializable values throw. error(message, subsystem = "server") logs to canonical files, writes stderr and returns an error Result.

async run(op, args: Record<string, unknown>) checks names and required presence, applies op.schema.safeParse, invokes once with parsed args, awaits the result, preserves Result and otherwise uses ok. Exceptions become error Result with the operation's meta.subsystem or "server". Authorization and original server control gates remain outside this optional adapter.

## Consumer assertions

assertConsistent(reg, expectedNames: Iterable<string>) returns void or throws for duplicate expected names, registry-name coverage or problems(). assertNoCrossFamilyImports(familiesRoot: string) scans static ES imports/exports across sibling directories and throws with source paths on cross-family imports. See architecture for its lexical/static scope.

async assertEquivalent(reg, callLegacy, callFamily, cases, ignoreKeys = []) calls each async callback with (name, args). Cases are [legacyName, args] pairs; family and operation are derived from the registry. It compares values after recursively removing ignored keys and independently copies call args. Unknown cases fail. Callers reset stateful external effects themselves.
