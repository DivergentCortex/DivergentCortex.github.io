# Visage asset library index

`icons/` is the Visage asset library. This file is the one index for it. Look here for existing artwork before creating a new version of anything.

Rules for the library:

- `DivergentCortex_Media/` holds the canonical Divergent Cortex brand mark. Nothing from another project goes into it.
- Other Cortex projects' branding lives under `project_media/<project>/`, one folder per source project, in the source's own folder layout.
- Assets in `project_media/` are copies. The source project still owns its originals and keeps its own copy for runtime and packaging. Filenames, resolutions, transparency, SVG masters, and file timestamps match the source.
- This library is not the frontend package. The frontend package, `sites/foundation/frontend`, exports only application-wide assets, chosen from here.

## Collections

| Collection | Path | Source | Purpose | Files | Duplicates and notes |
|---|---|---|---|---|---|
| Divergent Cortex brand mark | [DivergentCortex_Media/](DivergentCortex_Media/README.md) | Visage original | Canonical mark in dimensional, color, flat, glyph, outline, wireframe, and monochrome forms, with SVG masters, 16 to 1024 px exports, previews, and a SHA256 manifest. Start with [BRAND_MARK.md](DivergentCortex_Media/BRAND_MARK.md). | 168 | `DivergentCortex_Media.zip` sits beside it in `icons/` and is gitignored, so it is not tracked. |
| Brand artwork | [brand_artwork/](brand_artwork/) | Visage repo root | Master renderings of the mark (`divergent-cortex-master-00` to `-03`, including the 500 px XCF), the glow logo, the 1280x640 social preview, and `isolated.png`. Moved here from the repository root. | 10 | None of the 10 matches any file in `DivergentCortex_Media/` or `older_img/` by SHA256, so they are not superseded by the masters. |
| Earlier icon set | [older_img/](older_img/) | Visage original | Earlier Divergent Cortex icon and avatar exports (`dc_icon_*`, `dc_avatar_*`, `threshold.png`, a VS Code workspace file). Kept for reference. | 20 | Not part of the canonical manifest. |
| MyelinDrite | [project_media/myelindrite/img/](project_media/myelindrite/img/) | `cortex-plugins/myelindrite/img` | Launcher icons: 33 per-project icons (`Myelindrite_Project_Media/icons/512`, mapped by `project-icons.json` and `config/projects.json`), the MyelinDrite control-icon package (`MyelinDrite-media-package/`), and the two main images. `myelindrite_main_01.png` is the icon the registry assigns to the `cortex-visage` project. | 54 | No duplicates. The source package README describes 256, 128, 64 px and `originals/` exports that are not present in the source folder. |
| Cortex Axon | [project_media/cortex-axon/img/](project_media/cortex-axon/img/) | `cortex-mcp/cortex-axon/img` | Axon logos, the favicon and app-icon kit (`axon-media-kit/`), the control-plane icon packages, and loose icon artwork. | 89 (78 copied files, 1 zip, 10 files extracted from a zip) | 33 files skipped as exact duplicates (one of them a zip member), 3 redundant zips skipped, 1 oversized zip extracted. See below. |
| Sample Tracker brand kit | [project_media/sample-tracker/sample-tracker-brand-kit/](project_media/sample-tracker/sample-tracker-brand-kit/README.md) | `cortex-plugins/sample-tracker/cortex-dossier/gui/sample-tracker-brand-kit` | Full brand kit: app icons, 32-icon SVG and PNG set in six sizes, logos, tokens, previews, and its own DESIGN.md. | 245 (244 files, 1 zip) | 1 duplicate skipped. The kit's zip is kept because its DESIGN.md differs from the loose copy. |
| Sample Tracker GUI assets | [project_media/sample-tracker/gui-assets/](project_media/sample-tracker/gui-assets/) | `cortex-plugins/sample-tracker/cortex-dossier/gui/assets` | The mark and icon files kept in the dossier GUI's `assets` folder. | 3 | None. |
| Cortex Murmur design and media | [project_media/cortex-murmur/img/](project_media/cortex-murmur/img/) | `cortex-murmur/img` | Murmur design handoff (DESIGN.md, brief, references, assets), earlier media and button-icon packages, and UI vision screenshots. | 60 (45 copied files, 1 zip, 14 files extracted from zips) | 8 files skipped as exact duplicates (two of them zip members), 1 redundant zip skipped, 2 oversized zips extracted. |
| Cortex Murmur UI images | [project_media/cortex-murmur/ui-img/](project_media/cortex-murmur/ui-img/) | `cortex-murmur/ui/img` | Images kept in the Murmur UI's `img` folder: logo, symbol, tray states, microphone states, button icons. | 21 | 8 files skipped as exact duplicates of files in `cortex-murmur/img`. |

## Duplicates and what was not copied

[project_media/COPY_MANIFEST.tsv](project_media/COPY_MANIFEST.tsv) lists every source file considered, with its status, source path, destination, SHA256, and size:

- `copied`: byte-identical copy. Hash, size, and modification time match the source.
- `duplicate-skipped`: the SHA256 matches a file already copied. The destination column names that file, so the artwork is still findable.
- `zip-redundant-skipped`: a zip whose every member is already present as a copied file.
- `copied-zip`: a zip with members that exist nowhere else, kept as the only copy in this library.
- `zip-extracted` and `extracted-from-zip`: a zip over the repository's 5 MB file limit. Its members that exist nowhere else were extracted into the same folder layout, each verified against the zip member's SHA256. The zip itself stays in the source project.

Not copied, on purpose:

- Media in the `.worktrees/` copies of cortex-axon: they repeat `cortex-axon/img`.
- Third-party and vendored media found in registered projects (Hermes, llama.cpp, GOAD lab, PSScriptTools, the Python runtime): not Cortex artwork.
- `cortex-ventures/tracks/ai-today/media`: video test stills, not brand artwork.

## Adding to the library

Copy, do not move. Add the collection under `project_media/<project>/`, check new files against `COPY_MANIFEST.tsv` hashes first, and add a row to the table above.
