# tsmcp

The TypeScript translation of pymcp: one operation registry, SDK-free discovery and translation, result handling and consumer assertions. The [MCP technical contract](../CONTRACT.md) describes its API; `cortex-toolbox:mcp-standards` owns fleet policy and `cortex-toolbox:logging-standards` is mandatory for every implementation change and review.

## Build and run

From this family directory:

```sh
npm ci
npm test
npm run probe
```

The build uses strict NodeNext and emits dist. The real SDK client probe starts two fresh stdio server processes, one per surface, and logs the actual discovered names and read/write call results. Their JSON result shapes match the Python example. The installed dependency lock was verified with SDK 1.32.1 and Node 22.

To attach another MCP client, launch dist/examples/minimal_server.js using Node. TSMCP_SURFACE selects legacy (default) or families. An invalid value logs one warning and uses legacy. Legacy names remain callable on either surface. The example stores text only in process memory.

## Release metadata

The project [changelog](../../../docs/CHANGELOG.md) allocates YYYY.MM.DD.BUILD identifiers. The [family changelog](CHANGELOG.md) records the entries affecting tsmcp; gaps belong to other components. package.json carries the exact release identifier in canonicalVersion. Its version and both package-lock.json package versions use the npm-compatible projection YYYY.M.D-BUILD, removing date padding and retaining BUILD as the numeric prerelease identifier. Compare canonicalVersion for fleet release identity; npm build metadata is not used because it does not affect precedence.

The canonicalVersion identifier names the release-finalization entry. Later entries recording manifest synchronization do not independently allocate another release. This private module is consumed through project links; source finalization does not establish package publication or uptake by a running consumer.

## Consumption

Create one base-directory `_modules` symlink directly to the entire `~/projects/modules` repository. All languages and families are available at once. Resolve `@modules/*` to `_modules/ts/*` in the consumer's compiler and bundler; do not link individual families or import through a workstation home path. Packaging materializes the whole linked tree subject to active exclusions. Initialize the canonical file logger before error or warning paths. The library does not configure the consumer's logs.

The family compiles src into tracked dist. Internal logger, paths and config imports use equal-depth sibling dist entries, preserving the same topology after compilation. The retired modules/tslogger and modules/tspaths links and their copied build output are archived. Consumers load the package's unchanged dist/index.js entry; they do not compile family source. Keep the sibling compiled families present when packaging. resolveSurface reads inherited values through tsconfig.getRawEnv; an explicit environment map overrides that read, including missing or empty values. See [architecture](ARCHITECTURE.md) for the build boundary.

Populate Registry with the existing names, handlers, schemas, params and opaque meta. TypeScript's Operation includes schema, the zod object used by run; paramsFromZod(schema) produces parameter descriptions. Supply inputSchema as the unchanged legacy advertisement. The only production packages are zod and zod-to-json-schema. The SDK, Node types and compiler are example/build dependencies.

Use the same visible predicate and describeFamily for discovery and translate. Feed the returned Call into the server's original enabled checks, identity/auth controls, gates, backups, ledger and logging. Translation never executes handlers. Existing pipelines can skip run; the optional run adapter checks declared names, validates schema.safeParse, applies zod defaults and invokes once with the parsed object. Preserve existing handler logging when integrating it.

The family envelope is {operation, args?}; absent args becomes {}, null is refused, and undeclared args are rejected. describe on the configured visible family accepts args {operation: "<operation name>"} and reveals only visible targets. Legacy and unknown tool names keep their original argument payload for the server to handle.

See [architecture](ARCHITECTURE.md), [API](TOOLS.md), [index](INDEX.md), [history](CHANGELOG.md) and [log inventory](../logs/README.md).

This is a library plus an isolated stdio example, not a registered plugin server. No Gemini or Grok registration is required for this deliverable, and no global client configuration changes are made. Fresh-example PROVEN RUNNING does not by itself establish uptake by a consumer. Axon's import of `@modules/tsmcp` (`src/families/registry.ts`) is proven to build and load against the current dist (Axon `npm run build`, 13 of 13 import-gate modules; daemon startup tests 7 of 7; scratch copy of Axon against live `ts/`). No client cutover is authorized here.
