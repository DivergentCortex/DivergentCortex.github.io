# tsvalidate

The initial TypeScript validation surface exposes two pure native-path assertions:

- `requireAbsolutePath(value: unknown, name = "path"): string` accepts a non-empty
  absolute path under the host Node platform's rules. All other values throw
  TypeError identifying name.
- `requireAbsolutePaths(values: unknown, name = "paths"): readonly string[]`
  accepts a non-empty array of those paths. A bad element identifies its index
  in the TypeError. Sparse arrays are rejected. The original array is returned,
  including frozen arrays.

Values are never coerced, trimmed, normalized, resolved or checked on disk.
An absolute string containing dot segments or trailing spaces remains unchanged.
These checks do not assert containment, existence, safety or filesystem access.

## Consumption

TypeScript consumers use their single @modules alias. A plain Node ESM config
can use named exports through its project-root bridge:

```javascript
import { requireAbsolutePath, requireAbsolutePaths } from "./_modules/ts/tsvalidate/dist/index.js";
```

This is ESM, not a CommonJS default namespace. Shipped dist files need no TS
transform or runtime dependencies. Source consumers can import index.ts.
The caller logs failures at its operational boundary; these pure assertions do
not configure or import a logger.

## Verification

Build with `npm install` then `npm run build` in this family. `npm test` builds and
then runs `../../tests/path-capabilities.test.mjs` with `node --test`; the same suite
runs from the modules root through axon_run_script. That plain .mjs suite tests both
validators and the collaborating tspaths realpath API.

This initial surface is not complete validation-family parity. Python's existing
require_file/require_directory perform filesystem checks and have different
contracts.
