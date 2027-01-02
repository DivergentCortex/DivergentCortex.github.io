# Divergent Cortex brand media

`brand-media/` is the showcase's visual asset library. It holds the brand artwork, the backdrop and portal films, the site mark and icons, and the social preview. Look here for existing artwork before creating a new version of anything.

Rules for the library:

- Do not edit, crop or re-encode a film or still that a page already reads; replace it with a new asset and update its references.
- Files the public build installs are listed in `ops/build-pages.sh`; files outside that set stay in the repository and are not published.
- This library is separate from `foundation/frontend/`, which reads these files by their `/brand-media/` paths.

## Collections

| Collection | Path | Files | What it holds | Read by |
|---|---|---|---|---|
| Backdrop films | [beyond-the-portal-assets/](beyond-the-portal-assets/) | 5 | The main-site backdrop set: the 1440p film, the poster still, the 1080p film, the ground-only film and the upper fog layer. | `foundation/frontend/src/core/layout/Backdrop.tsx` reads `beyond-the-portal-1440p.mp4` as `backdropFilm` and `divergent-cortex-beyond-the-portal.png` as `backdropFilmPoster`; `ops/build-pages.sh` installs both. The other three files are stored donor sources and no current source file references them. |
| Brand artwork | [brand_artwork/](brand_artwork/) | 7 | The nested-doorways scene, the 1280x640 social preview and five master artwork files (`divergent-cortex-master-00-500px.png`, `divergent-cortex-master-00-700px.png`, `divergent-cortex-master-01.png`, `divergent-cortex-master-02.svg`, `divergent-cortex-master-03.png`). | `Backdrop.tsx` reads `divergent-cortex-nested-doorways.png` as `backdropArtwork`, and the portal uses the same artwork for its doorways; `ops/install-showcase-entrypoints.mjs` uses `divergent-cortex-portal-preview.png` as the social preview image; `ops/build-pages.sh` installs both. No current source file references the five master artwork files. |
| Portal and shell art | this folder | 10 | `portal-revolver-fog.mp4` (the portal film), `divergent-cortex-doorway-backdrop.png` (the shell door-bar mark), `background_01.png`, `beyond-the-portal-1080p.mp4`, five `visage-*.mp4` films and `beyond-the-portal-assets.zip`. | `web/pages/portal/Portal.tsx` reads `portal-revolver-fog.mp4`; `foundation/frontend/src/core/layout/AppShell.css` reads `divergent-cortex-doorway-backdrop.png`; `ops/build-pages.sh` installs both. `background_01.png`, `beyond-the-portal-1080p.mp4` and the five `visage-*.mp4` films are stored artwork that no current source file references. `beyond-the-portal-assets.zip` is a local archive ignored by Git and not published. |
| Site mark and icons | [site/](site/) | 17 | `brand-mark.png`, `favicon.ico`, `portal-master.png` (the portal artwork master, a build input in `config/paths.json`) and `icons/`: `door-16.png` and `door-32.png` for awlwrite, linchmoot, myelindrite, palimpsest, telemetry and spare-silver, plus `spare-silver/door-180.png` and `spare-silver/favicon.ico`. The local `icons/weltline/` directory is empty. | `ops/build-pages.sh` copies every file under `site/icons/` to the public build and installs `site/icons/spare-silver/favicon.ico` as `/favicon.ico`; `web/config/showcase-metadata.json` names `/brand-media/site/icons` as the icon folder, `spare-silver` as the public set and the five area sets. `config/paths.json` lists `site/portal-master.png` among the build inputs. |

## Backdrop files

- `beyond-the-portal-assets/beyond-the-portal-1440p.mp4` is the main-site film: muted, looping and inline, paused while the tab is hidden, and replaced by the poster still under `prefers-reduced-motion`, on a media error or when play is refused. The playback lifecycle is `foundation/frontend/src/core/layout/backdropFilm.js` (`createBackdropFilm`), bound to React by `layout/useBackdropFilm.ts`.
- `beyond-the-portal-assets/divergent-cortex-beyond-the-portal.png` is the poster still and the image shown whenever the film is not playing.
- `brand_artwork/divergent-cortex-nested-doorways.png` is the blurred atmosphere behind the film and the doorway artwork on the portal.
- `portal-revolver-fog.mp4` is the portal's own film, passed to the shared `Backdrop` as `backgroundVideo` in `web/pages/portal/Portal.tsx`.
