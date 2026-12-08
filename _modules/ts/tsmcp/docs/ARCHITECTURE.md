# tsmcp Architecture

Registry owns names, family membership, original callable bindings, zod schemas, full legacy JSON schemas and opaque metadata. surface derives both advertisements from it. dispatch converts a visible family selection to the original name/args without running anything. The consumer's original control pipeline remains the security boundary.

result contains plain Result values and optional zod-safe execution. Errors go to stderr and the canonical file logger. Defaults and transformations come from zod, not a second local coercion system. TypeScript uses one argument object rather than Python keyword invocation. Names use camelCase; advertised tool and operation identities are unchanged.

The five core modules in src import no MCP SDK or server code. src/index.ts exports their APIs. Strict NodeNext compiles src to tracked dist, retaining dist/index.js and dist/index.d.ts as the package entry. Logger, paths and config imports target equal-depth sibling dist entries directly; no selected-family links or local wrappers remain. Surface selection reads inherited values through tsconfig.getRawEnv unless the caller supplies an explicit environment map.

testing supplies registry coverage, static sibling-import and recursive equivalence assertions for consumers. Import checking tokenizes static ES import/export declarations without adding a runtime compiler dependency; it checks relative and bare sibling specifiers. It does not resolve dynamic imports, path aliases, computed template imports or package export maps. Equivalence derives family/operation from the registry and copies each call's args independently; callers isolate external side effects.

The example has two families: read-only echo and in-memory store. Its low-level SDK adapter exists to accept registry-derived advertisements and preserve unadvertised legacy compatibility calls. SDK transports own JSON-RPC framing and child-process management. File logs keep stdio server stdout free of diagnostic text; only the separate probe enables console logs.

The real client probe is the main acceptance proof, matching the Python example's tool names and JSON results on both surfaces. Three focused regressions cover undeclared arguments, visibility parity and non-disclosing describe. No production daemon, plugin cache, global client settings or downstream consumer is changed.

[README](README.md) gives execution and integration. [TOOLS](TOOLS.md) defines APIs, [INDEX](INDEX.md) maps files and [CHANGELOG](CHANGELOG.md) records history.
