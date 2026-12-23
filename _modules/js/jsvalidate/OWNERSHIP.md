# First-party ownership

Divergent Cortex owns and maintains this canonical JavaScript validation
family in the Fleet Commons modules repository. It is not third-party code.

Consumers use one project-base `_modules` link to the entire repository and
one `@modules/*` alias onto `_modules/js/*`. Packaged copies are distribution
artifacts, never authoring locations. Fix source here and verify its tests.
Only the assertion documented in
[docs/README.md](docs/README.md) is active, not the full validation capability roadmap.
