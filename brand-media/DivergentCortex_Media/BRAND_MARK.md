# Divergent Cortex mark specification

## Identity

The mark contains one outer doorway frame, one smaller recessed doorway, and one projecting ramp. Those three structures form one identity. The environment is excluded.

The canonical reference is `originals/divergent-cortex-reference.png`, originally supplied as `divergent-cortex-master-00.png`, at 1086 × 1448 pixels. Source-space plane coordinates are recorded in `masters/source-geometry.json`. The editable standalone master is `masters/divergent-cortex-mark-dimensional.svg`.

## Invariant geometry

| Feature | Source-space evidence | Requirement |
| --- | --- | --- |
| Outer lintel | Upper silhouette runs from about 290,214 to 797,131 | It rises to the right. Do not level it or convert it into an arch. |
| Outer frame | Front faces, recessed violet reveals, and narrow right-hand depth face | Preserve the tall, asymmetric perspective and open bottom. |
| Inner doorway | Upper silhouette runs from about 496,670 to 607,725 | Its lintel slopes down to the right, opposing the outer lintel. |
| Inner placement | Low in the outer opening; roughly 111 source pixels wide compared with the outer assembly's 545-pixel width | Do not enlarge or center it for conventional logo symmetry. |
| Inner opening | Approximately 525,725 → 578,747 → 578,907 → 523,902 | Maintain the recessed amber opening and its threshold. |
| Ramp surface | Quadrilateral 496,901 → 588,912 → 684,958 → 673,1046 | Preserve the oblique surface and attachment to the inner doorway. It travels diagonally down and right. |
| Ramp side | Source-visible dark supporting face beneath the ramp | Retained in dimensional, clean color, flat and wireframe families; omitted from solid/outline glyph reductions to expose the ramp surface clearly. |
| Overall silhouette | Source bounds approximately x286–831, y131–1084 | Preserve aspect ratio. Never stretch to occupy a square. |

These are manual contour measurements from a raster source, not original CAD measurements. Obscured edges have been minimally reconstructed. The geometry overlay is provided for inspection.

## Shared composition

All SVGs use a 1200 × 1200 viewBox with the same uniform source transform, `translate(10.65 -37.875) scale(1.05)`. The mark occupies approximately 83% of the canvas height. Its midpoint is a few canvas units left of exact mathematical center to account for the right-hand structural weight. Top and bottom breathing room are approximately 100 canvas units.

Keep this transparent square when exporting application assets. For free-layout use in print, preserve at least the existing top-margin equivalent around the visible silhouette. Do not crop to a tight bounding box without restoring clear space in the layout.

## Controlled simplification

The dimensional family separates structural planes with gradients, fine seams and hard-edged luminous reveals. It has no environmental glow, cast shadow, floor, haze or reflection.

The clean-color family reduces surface contrast and seam detail. The flat family uses solid plane colors. Both keep the traced vertices.

Solid monochrome and outline versions merge the outer frame's plane faces into a silhouette and remove the ramp's dark underside. The ramp surface remains the same source-traced quadrilateral. White and black marks use only the named solid color, with transparency supplying negative space.

Wireframes retain the full traced plane skeleton with a source-space stroke width of 3.6. Outline marks use simplified boundaries at a source-space stroke width of 11. Both light and black variants are supplied.

The glyph merges material planes, eliminates seams and underside detail, and thickens the tiny inner-frame stiles through an optical aperture adjustment. The outer silhouette, inner doorway's exterior corners and ramp vertices stay fixed. This small-size adjustment is explicitly recorded as `glyph_inner` in the geometry file. Do not use glyph aperture coordinates to redefine the full-size master.

## Color regions

| Region | Representative colors | Role |
| --- | --- | --- |
| Near structure | #211B30, #493258, #63448F | Dark structural planes |
| Near violet illumination | #8F65C5, #B992EA, #E5D5FF | Recessed outer reveal |
| Far structure | #63422E, #B86E34 | Bronze/amber inner-frame surfaces |
| Far amber illumination | #E99845, #FFC877, #FFE6A9 | Smaller inner opening |
| Ramp | Amber near its far threshold, muted violet toward the near end | Separate receiving surface connecting the two regions |
| Monochrome | #FFFFFF or #000000 | Solid mark and line-art use |

These values specify the cleaned media assets, not a claim that the original textured artwork used a single flat palette. The warm inner light and cool outer light are separate regions. The ramp may receive both; never replace the whole mark with one global violet-to-amber gradient.

## Minimum-size guidance

Use glyph exports at 16, 24, 32, 48 and 64 px. Select white on dark UI and black on light UI when contrast matters most. At 16 px, the inner doorway is a small feature rather than a detailed hollow architectural opening. At 24–32 px, the doorway/ramp relationship becomes clearer. Inspect at the final display scale.

Use flat or clean color from 64–128 px upward, dimensional artwork from 256 px upward, and the fine wireframe from 256 px upward. The heavy outline is more suitable than the wireframe at medium UI sizes.

## Excluded geometry

Staircase, platform, ground, surrounding architecture, columns, walls, smoke, atmospheric backdrop and environmental reflections are not part of the standalone mark. No derivative may add an extra door, convert the ramp into a generic triangle or beam, mirror the composition, symmetrize the inner doorway, or substitute a generic nested-rectangle icon.
