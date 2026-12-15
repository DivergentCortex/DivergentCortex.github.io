# First-party ownership

This directory is Divergent Cortex fleet source code. It is not vendor code, not a third-party dependency, and has no external upstream.

This directory is the canonical implementation for its language. Change it here, test it here. Projects consume it through one base-directory `_modules` symlink to the whole modules repository and import it by a project-relative path; `cortex-plugins/package-plugins.sh` dereferences the link into real files at package time. If you are reading this outside `~/projects/modules`, you are in a packaged copy: do not patch it, fix canonical instead.

## Sibling implementations

The resolution rules in this module are shared with `ps/Get-ProjectVersion.ps1`. The two are intended to behave identically: same anchor order, same probe order, same format tiers, same refusal to invent a version. A change to any of those rules belongs in both files in the same commit, or the fleet ends up with two different answers to the same question depending on which language asked.
