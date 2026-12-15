# First-party ownership

This directory is Divergent Cortex fleet source code. It is not vendor code,
not a third-party dependency, and has no external upstream.

This directory is the canonical Python error-handling implementation. Change it
here and test it here. Consumers use one base-directory `_modules` link to the
whole modules repository, then bare-name imports after the entry-point bootstrap.
Packaging materializes that whole link. A packaged copy is not an authoring
location: corrections belong at the canonical source.

pyerrors owns classification and safe report values. pylogger owns error
recording and storage. Framework owners own response construction and handler
registration. Existing domain families retain their exception identities.
