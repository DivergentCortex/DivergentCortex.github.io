# First-party ownership

This directory is Divergent Cortex fleet source code. It is not vendor code,
not a third-party dependency, and has no external upstream.

This directory is the TypeScript port of `py/pyerrors`. Behavior is defined in
Python first and mirrored here. Change it here, test it here and rebuild
`dist/`. Consumers use one base-directory `_modules` link to the whole modules
repository and the `@modules/*` alias. A packaged copy is not an authoring
location.

tserrors owns classification and safe report values. tslogger owns error
recording and storage. Framework owners own response construction and handler
registration.
