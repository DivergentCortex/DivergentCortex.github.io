# Pspaths Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2198] - docs(ps): add the PowerShell family index and release pspaths
### docs(ps): add the PowerShell family index and release pspaths

ps/INDEX.md lists the PowerShell families and the project-relative import. The pspaths manifest version is this slot.

## [2026.12.13.2197] - docs(pspaths): document the family and list PowerShell in the paths contract
### docs(pspaths): document the family and list PowerShell in the paths contract

ps/pspaths carries OWNERSHIP.md, docs/README.md, docs/ARCHITECTURE.md, docs/INDEX.md and a CONTRACT.md link. The paths contract names the PowerShell implementation, project_paths.ps1 and Import-ProjectPaths, and states that shell path functions load no logger. The module version is this family's release slot.

## [2026.12.13.2196] - feat(pspaths): add the PowerShell paths family, mirroring pypaths
### feat(pspaths): add the PowerShell paths family, mirroring pypaths

ps/pspaths gives PowerShell the path operations and project root discovery the other languages have, with the same results from the same inputs. It runs the shared ts/tspaths/tests/path_cases.json. Where Python raises, the function writes a typed non-terminating error and returns nothing. It writes no log records. Import-ProjectPaths runs <root>/project_paths.ps1 once per project in a module of its own.

