# First-party ownership

This directory is Divergent Cortex fleet source code. It is not vendor code,
not a third-party dependency, and has no external upstream.

This directory is the PowerShell port of `py/pyerrors`. Behavior is defined in
Python first and mirrored here. Change it here and test it here. Consumers use
one base-directory `_modules` link to the whole modules repository. A packaged
copy is not an authoring location.

pserrors owns classification and safe report values. DivergentCortex.Witness
owns recording and storage.
