# First-party ownership

This directory is Divergent Cortex fleet source code. It is not vendor code, not a third-party dependency, and has no external upstream.

This directory is the canonical implementation for its language. Change it here, test it here. Projects consume it through one base-directory `_modules` symlink to the whole modules repository and import it by a project-relative path; cortex-plugins/package-plugins.sh dereferences the link into real files at package time. If you are reading this outside the canonical modules repository, you are in a packaged copy: do not patch it, fix canonical instead.

pymcp is the Python reference. This TypeScript translation preserves its public behavior with the two language differences in the shared MCP doctrine: zod validation and one-object handler invocation.
