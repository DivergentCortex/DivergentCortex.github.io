# PowerShell Modules Index

Canonical PowerShell families. A project imports them through its one `_modules`
link:

```powershell
Import-Module (Join-Path $ProjectRoot '_modules/ps/pspaths')
```

| Entry | Covers |
| :--- | :--- |
| [pspaths](pspaths/docs/INDEX.md) | path text, filesystem resolution, project root, `project_paths.ps1` loading |
| [psdates](psdates/docs/INDEX.md) | ingestion dates, UTC job clock, reset clock |
| [pserrors](pserrors/README.md) | closed error codes, classification and diagnostic reports matching `pyerrors` |
| [psrunspaces](psrunspaces/README.md) | one shared runspace pool, worker registration, exported `SyncHash` |
| [DivergentCortex.Witness](DivergentCortex.Witness/DivergentCortex.Witness.psd1) | logging |
| [Get-ProjectVersion.ps1](Get-ProjectVersion.ps1) | project version reading |

PowerShell 7 runs every family here. Each family's manifest states the oldest
version it declares.
