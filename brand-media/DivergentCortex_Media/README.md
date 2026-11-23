# Divergent Cortex media package

The Divergent Cortex mark is the large outer doorway, the smaller recessed inner doorway, and the ramp projecting from that inner opening toward the viewer. The supplied reference artwork is the geometric source of truth. The surrounding scene is not part of the standalone mark.

Start with `previews/dark/family-dark.jpg` or `previews/light/family-light.jpg` to compare the family. `previews/source-geometry-overlay.jpg` shows the traced contours over the original artwork. `previews/glyphs-actual-size.png` shows the small glyphs without enlargement; view that file at 100%.

## Canonical standalone master

`masters/divergent-cortex-mark-dimensional.svg` is the editable canonical standalone redraw. Its transparent 4096 × 4096 PNG is `full-color/divergent-cortex-mark-dimensional.png`.

The master is a manual geometric reconstruction from the source image, with separate structural planes and restrained violet and amber shading. It preserves the visible silhouette and perspective while replacing the source's rough material texture with clean surfaces. It is not a crop, an automatic bitmap trace, or an embedded bitmap inside an SVG. The source image remains in `originals/divergent-cortex-reference.png`.

## Choose an asset

| Use | Preferred asset | Notes |
| --- | --- | --- |
| Large brand presentation, press, hero placement | Dimensional mark | 256 px and larger; use the SVG or 4096 px PNG |
| Application icon, desktop launcher, dashboard, GitHub/profile image | Clean color mark | Use `icons/128/` through `icons/1024/` |
| Medium UI placement and documentation | Flat mark or clean color mark | Flat color works well when material shading is unnecessary |
| VS Code activity bar, small toolbar, favicon-scale placement | Glyph | Use the exact 16, 24, 32, 48, or 64 px export; choose white or black to match the surface |
| Dark backgrounds | White monochrome, white wireframe, light outline | Color and dimensional marks also work on dark surfaces |
| Light backgrounds | Black monochrome, black wireframe, black outline | Prefer black glyph at very small sizes; pale amber has lower contrast on white |
| Print, stamps, documentation, engraving preparation | Black or white monochrome SVG | Solid vector paths; no gradients or embedded raster data |
| Architectural or technical presentation | Wireframe SVG | Prefer 256 px and larger; fine lines intentionally retain plane intersections |
| Medium outline UI | Heavy outline | Prefer 64–128 px and larger; use the glyph for smaller controls |

Fine wireframe exports at small sizes are supplied for completeness, but are not recommended for 16–32 px use. The tiny glyph keeps the large frame, low recessed-door feature and diagonal ramp. At 16 px, the inner opening is subpixel and cannot retain architectural detail.

## Package contents

- `originals/` contains the unchanged supplied reference artwork.
- `masters/` contains 12 editable SVG variants and `source-geometry.json`, with the common traced coordinates.
- `full-color/` contains dimensional and clean-color transparent PNG masters.
- `flat/`, `monochrome/`, `wireframe/`, `outline/`, and `glyph/` contain the corresponding transparent PNG masters at 2048 × 2048.
- `icons/16/` through `icons/1024/` contain all 12 variants at each of the nine requested square sizes.
- `previews/` contains presentation backgrounds, family comparisons, source tracing evidence, and native-pixel glyph checks. These files intentionally have backgrounds and are not production transparent assets.
- `asset-manifest.json` maps every variant to its master and size-specific exports.
- `BRAND_MARK.md` records geometry and visual invariants.
- `quality-report.json` records programmatic checks and practical limitations.
- `SHA256SUMS.txt` records file checksums.

All production SVGs have transparent canvases. All production PNGs use alpha transparency. Each raster size is rendered directly from the SVG, without stretching the mark. The geometry is positioned uniformly on square canvases with breathing room and a slight optical offset for its asymmetric weight.

## Future derivatives

Preserve the three-part composition and the original perspective. Keep the inner doorway low within the larger opening, retain the opposed lintel slopes, and keep the ramp attached to the inner threshold and extending diagonally down and right.

Do not add doors, center the smaller opening, straighten the perspective, close the outer frame with a floor, replace the ramp with stairs or an abstract triangle, or restore the environmental scene as part of the symbol. Change presentation and material treatment around the same geometry.

See `BRAND_MARK.md` before making another variant. Export from a master rather than tracing an already-small PNG.
