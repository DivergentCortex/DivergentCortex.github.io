# Divergent Cortex asset library index

`brand-media/` holds the Divergent Cortex showcase visual assets. Look here for existing artwork before creating a new version of anything.

Rules for the library:

- `DivergentCortex_Media/` holds the canonical Divergent Cortex brand mark.
- `brand_artwork/` and `beyond-the-portal-assets/` hold the showcase portal and workspace backdrop artwork and films.
- This library is separate from `foundation/frontend/`, which consumes only the showcase assets required by the site.

## Collections

| Collection | Path | Source | Purpose | Files | Notes |
|---|---|---|---|---|---|
| Divergent Cortex brand mark | [DivergentCortex_Media/](DivergentCortex_Media/README.md) | Divergent Cortex original | Canonical mark in dimensional, color, flat, glyph, outline, wireframe, and monochrome forms, with SVG masters, 16 to 1024 px exports, previews, and a SHA256 manifest. Start with [BRAND_MARK.md](DivergentCortex_Media/BRAND_MARK.md). | 168 | Canonical mark family. |
| Brand artwork | [brand_artwork/](brand_artwork/) | Showcase root | Master renderings of the mark (`divergent-cortex-master-00` to `-03`), the glow logo, the 1280x640 social preview, and `isolated.png`. | 10 | Showcase portal and backdrop masters. |
| Earlier icon set | [older_img/](older_img/) | Divergent Cortex original | Earlier Divergent Cortex icon and avatar exports (`dc_icon_*`, `dc_avatar_*`, `threshold.png`). Kept for reference. | 19 | Not part of the canonical manifest. |
| Backdrop films | [beyond-the-portal-assets/](beyond-the-portal-assets/) | Showcase media | Looping backdrop films and poster images for the portal and workspace shell. | 5 | Used by `Backdrop.tsx` and `Portal.tsx`. |
