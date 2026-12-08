# tsidentity Ownership

Canonical source is ts/tsidentity in Fleet Commons. Python pyidentity is the behavioral
reference, and TypeScript changes keep the shared identity contract.
Consumers use one base-directory `_modules` symlink to the whole modules
repository and call the family's public index through `_modules/ts`.
Change this source, not vendored or linked downstream copies. Plugin packaging
materializes the whole linked tree subject to its active exclusions. Server adoption and activation
belong to the consumer's assigned task owner.
