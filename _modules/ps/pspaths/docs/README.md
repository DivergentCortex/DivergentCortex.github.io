# pspaths

Canonical PowerShell path helpers, matching `pypaths`. Import the family through
the project's `_modules` link:

```powershell
Import-Module (Join-Path $ProjectRoot '_modules/ps/pspaths')
$root = Get-ProjectRoot $PSScriptRoot
```

`$ProjectRoot` is the value the project's `project_paths.ps1` already holds.

Refused input and failed lookups write a non-terminating error and return
nothing, so `-ErrorAction Stop` turns them into exceptions. No function writes a
log record.

## API

Path text, no filesystem access:

- `ConvertTo-NormalizedPath VALUE`: slash-normalize and collapse `.` and `..`.
- `Join-NormalizedPath PART...`: join and normalize as `pypaths.join_path` does.
  A later absolute part replaces what came before it, so this is not a
  containment check.
- `ConvertTo-RelativeName VALUE`: canonical form of a name that must stay under
  a root.
- `Get-LeafName PATH`: final component.
- `Get-ProjectRelativePath TARGET ROOT`: a strict descendant as a relative path,
  or `$null`. Not a containment check.
- `Join-PathList ENTRY`: one path-list string from a list of entries.

Filesystem:

- `Resolve-NormalizedPath PART...`: join, anchor to the current location,
  normalize. Links are not resolved.
- `Get-RealPath PART...`: the same with every link resolved.
- `Get-ContainedRealPath ROOT RELATIVE`: the real path when it stays inside
  `ROOT` with no link on the way, or `$null`.
- `Get-RealPathIfPresent PATH`: real path of an existing target, lexical
  absolute path of an absent one.
- `Test-FileExists PATH`, `Test-DirectoryExists PATH`: boolean checks.
- `Initialize-Directory PATH`: create the directory and return its path.
- `Get-ModuleRoot`, `Get-ScriptRoot [PATH]`: directory of this module or of a
  script.
- `Add-ModulePath [NAME]`: put the shared `ps` folder first on `PSModulePath`.

Project root:

- `Get-ProjectRoot [START] [-Registry FILE]`: root of the project containing
  `START`. A registry (`projects.json`) is read only when passed.
- `Resolve-ProjectRoot [START] [-Registry FILE]`: object with `Path`, `Source`
  (`registry` or `indicators`), `Slug` and `Indicators`.
- `Import-ProjectPaths [START] [-Registry FILE]`: run
  `<root>/project_paths.ps1` once per project and return an object carrying the
  variables and functions it defines.

```powershell
$paths = Import-ProjectPaths $PSScriptRoot
$paths.LOGS
```

A relative path resolves against the PowerShell location.

## Errors

| ErrorId | Cause |
| :--- | :--- |
| `InvalidPath` | empty or wrong-type input |
| `PathOutOfRange` | a name that leaves its root, an entry holding the list delimiter, an unknown module |
| `ProjectRootNotFound` | no folder or registry entry marks a root |
| `ProjectPathsNotFound` | the root has no `project_paths.ps1` |
| `ProjectPathsFailed` | `project_paths.ps1` raised while running |
| `DirectoryCreateFailed` | the directory could not be created |
| `SymbolicLinkLoop` | `Get-RealPathIfPresent` met a looping link |

## Verification

Run `ps/pspaths/tests/pspaths.Tests.ps1` with Pester 5. It reads the cases
shared with the other languages from `ts/tspaths/tests/path_cases.json`.
