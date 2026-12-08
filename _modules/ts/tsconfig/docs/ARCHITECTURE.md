# tsconfig architecture

`src/env.ts` owns pure environment binding and typed coercion.
`src/config.ts` owns JSON loading and deep merge.
`src/runtime.ts` owns runtime metadata and workspace selection.
`src/paths.ts` centralizes supplied config/workspace path expansion on tspaths.
The entry files only export the implementation.

Environment reads never log or emit values. This lets the logger bootstrap its
CMLOG_PATH through `dist/env.js` without a logger/config initialization cycle.
The disk-operation modules import the canonical logger directly. No local logger,
secret store, subprocess runner or date converter is introduced.

Path and logging dependencies use prebuilt sibling modules through the whole
repository layout. `src/` and `dist/` have the same depth, so the relative imports
remain valid without copying families or rewriting emitted imports.
Consumers read declarations, not external source, under rootDir-limited builds.

Merge accepts plain/null-prototype mappings. Own keys use defineProperty so
__proto__ remains data and inherited properties cannot pollute an overlay.
Arrays and scalar values replace earlier values. Inputs are not mutated.
Invalid JSON errors expose category, not the parser's potentially sensitive snippet.

Build prerequisites are prebuilt tspaths and logger declarations. Source and
runtime proof remain separate; linked services own reload and uptake checks.
