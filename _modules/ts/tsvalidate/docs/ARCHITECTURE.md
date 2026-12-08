# tsvalidate architecture

index.ts is the named export boundary; paths.ts owns the two native lexical
absolute-path assertions. The strict NodeNext build emits dist/index.js,
dist/paths.js and declarations. There are no runtime dependencies or filesystem
checks. The public functions throw TypeError for violations; the caller owns
operational logging. CONTRACT.md links the shared validation contract.

The family deliberately implements only the path assertions Visage depends on, not the
rest of the validation family. tests/path-capabilities.test.mjs at repository
root executes the compiled ESM entry with realPathIfPresent from tspaths.
