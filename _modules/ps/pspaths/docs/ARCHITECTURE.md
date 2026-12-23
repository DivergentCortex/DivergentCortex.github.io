# pspaths Architecture

`pypaths` is the reference; `pspaths` returns the same results from the same
inputs.

| File | Holds |
| :--- | :--- |
| `text.ps1` | path text: normalize, join, names, path lists, error records |
| `filesystem.ps1` | resolution, links, existence, directories, module and script roots |
| `project-root.ps1` | project root discovery and `project_paths.ps1` loading |
| `pspaths.psm1` | loads the three files and exports the public functions |

## Behavior carried from Python

- Joining follows `os.path.join`, normalizing follows `os.path.normpath`, both
  implemented on text so that .NET path rules do not change the answer.
- Real paths follow `os.path.realpath`: links resolve one component at a time,
  so `..` applies to where a link leads.
- Root indicators weigh `_modules` 4, a `README.md` link 1, a `CHANGELOG.md`
  link 1 and `docs/` 1. A root needs 2, the highest score wins and the nearest
  folder wins a tie. A passed registry is consulted first and the deepest listed
  project wins.
- Comparisons are ordinal: case-sensitive on Linux, case-insensitive on Windows.

## Loading project paths

`Import-ProjectPaths` dot-sources `project_paths.ps1` inside a module made with
`New-Module`, so its definitions reach neither the caller nor another project.
The object is cached by the script's real path; a failed load is not cached.
