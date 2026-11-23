# Myelindrite project media package

33 individual project icons generated with the built-in image generator from the supplied visual reference and project descriptions.

## Files

- `originals/` contains the full-resolution transparent PNG for every project.
- `icons/512/`, `icons/256/`, `icons/128/`, and `icons/64/` contain square PNG exports for launcher and UI use.
- `preview-sheet.jpg` shows the complete set with project names.
- `project-icons.json` maps the exact project registry keys to relative icon paths.
- `projects.source.json` preserves the supplied registry.
- `reference/theme-reference.png` is the supplied visual theme reference.

## Integration

Use the exact registry key to look up `project-icons.json`. Resolve its `icon` path relative to this package directory. The default export is 256 pixels, with other sizes explicitly listed. Copy the package into the application's media directory and connect the mapping to the launcher's existing image field or component. The launcher schema was not provided, so this package does not assume an unsupported registry field or modify the live registry.

The `OBS` key retains its original capitalization. Underscores and hyphens in all other keys are preserved. Palimpsest and Palimpsest-v7 each have their own image.

## Visual direction

Dark sculpted purple surfaces, illuminated lavender and violet edges, warm amber internal illumination, and restrained cyan accents. Each project's symbol comes from its function. Icons have transparent backgrounds and contain no project-name text. These are raster assets, not vectors. Prefer dark UI surfaces to match the original theme.

## Export notes

The full-resolution generated artwork is preserved. Smaller PNGs are direct proportional resizes with alpha retained. No installation or application changes have been performed.
