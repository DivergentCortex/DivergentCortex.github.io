# First-party ownership

This directory is Divergent Cortex fleet source code. It is not vendor code, not a third-party dependency, and has no external upstream.

The canonical implementation for this language lives at `~/projects/modules/ts/tslogger`. Change it there and test it there. Consumers use one base-directory `_modules` symlink to the entire modules repository, not a selected family copy. Packaging materializes the linked tree subject to active exclusions. Do not patch a downstream copy: a fix applied only to a copy diverges silently and is lost the next time the folder is refreshed.

This file travels with the folder, so it is worded to stay true in both places. If you are reading it anywhere other than the canonical path above, you are in a copy.
