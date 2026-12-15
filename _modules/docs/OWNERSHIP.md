# First-party ownership

This directory is Divergent Cortex fleet source code. It is not vendor code, not a third-party dependency, and has no external upstream.

This directory is the canonical implementation for its language. Change it here, test it here. Projects consume it through one base-directory `_modules` symlink to the entire `~/projects/modules` repository, importing by project-relative paths. `cortex-plugins/package-plugins.sh` materializes that whole linked tree subject to active exclusions. If you are reading this outside `~/projects/modules`, you are in a packaged copy: do not patch it, fix canonical instead.

---

## About this file

The block above defines the ownership contract. Module folders carry their own
real ownership file at `<lang>/<family>/OWNERSHIP.md`, sometimes with additional
family-specific maintenance rules.

These files remain readable when packaging materializes the whole-repository
`_modules` link. A local ownership marker identifies the canonical source even
when packaging exclusions omit other documentation. It does not authorize
linking or copying an individual family into a consumer.

When the ownership contract changes, update this template and the module copies.

## Modules that say more

Two modules carry additional text below the standard block. Both additions are deliberate and neither should be flattened back to the template.

- `py/pyversion` records that its resolution rules are shared with `ps/Get-ProjectVersion.ps1`, and that a change to those rules belongs in both files in the same commit. Otherwise the fleet gets two different answers to the same question depending on which language asked.
- `ts/tslogger` is worded to stay true in both the canonical location and a vendored copy, and tells a reader that finding it anywhere other than the canonical path means they are in a copy.
