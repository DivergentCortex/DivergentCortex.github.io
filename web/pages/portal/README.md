# Portal page

The portal opens on LinchMoot. The glowing central demo button and the active doorway share one entry action; LinchMoot starts its existing walkthrough in autoplay. The workspace Guided tour control restarts playback. At wide, tall viewports each side panel scrolls within the viewport without rotating the doorways; at narrow or short viewports panels return to document flow.

The front page at `/`. Revolving doorways, one per application area, built from Foundation components. It reads no data endpoint; in a build without `VITE_SHOWCASE`, a background-film failure is posted to `/api/client-log`, and in a showcase build that failure is not recorded. In a build with `VITE_SHOWCASE` set, side panels explain the current doorway's product from `showcase.json` and an overview card sits under the doorway chips (see [ARCHITECTURE.md](../../../docs/ARCHITECTURE.md#portal)).

## Built

| File | Role |
|---|---|
| `PortalPage.tsx` | Default export that `web/site.config.ts` lazy-loads for `/` (declared `bare: true`, no shell strip). |
| `showcase.json` | Side-panel copy. `overview` (`title`, `text`, `pieces[]`) and one key per door id: `purpose`, `fits`, `capabilities[]`, `try`, optional `scenarios[]` (`title`, `text`, `featured`), `also`, `tour_href`, `capabilities_label`, `try_label` and `demo_label`. Read by `Portal.tsx`, which does not render `overview.title`, `overview.pieces`, a scenario's `featured` flag or `demo_label`. |
| `Portal.tsx` | The revolving doorways: wheel, key and Enter stepping, dwell, entry animation, reduced-motion path. The header holds a mark-name-mirrored-mark lockup, a tagline and a Foundation `Button` that opens `https://divergentcortex.com/` in the same tab; above 72rem the name and tagline keep the left and the button the right, and at 72rem and below the three are centred and stacked. The bottom nav is one `Button` per door (primary for the current one, quiet otherwise). With `VITE_SHOWCASE`, the "What is X?" card carries an **Engineering Library** `Button` linking to `/library/` (not on the Library door). It renders Foundation `Backdrop` with `light` set to the current door and `backgroundVideo` set to `/brand-media/portal-revolver-fog.mp4`, so the portal film plays over the shared poster through Foundation's one film controller. |
| `DepthView.tsx`, `DepthSection.tsx`, `depthTypes.ts` | An engineering depth dialog, its expandable items and their types. Nothing imports `DepthView.tsx`, and no `showcase.json` entry has a `depth` object; product detail is in the Library. |
| `Portal.css` | Portal-only styling. Its `.portal__depth*` rules style the unmounted depth dialog. Colours are `var(--cortex-*)` tokens. |
| `doors.ts` | The one reader of the `portal` key in `../../config/site.json`. Throws when `portal.doors` is empty. `web/site.config.ts` uses its `doors` for the shell's top-bar doors, and the Library's `doorIdentity.tsx` uses them for each product card's light. |

The portal uses Foundation `Button`, `BrandMark`, `Backdrop` and `Card` (`@/core/components/*`, `@/core/layout/Backdrop`); the unmounted depth files also use `Dialog`.

## Configuration

`web/config/site.json` key `portal`: `tagline` and `doors[]`. Each door has `id`, `display_name`, `href`, `light` and `action`.

- `light` selects a token in `Portal.css`: `threshold`, `frost`, `verdant`, `sodium` or `nebula`.
- `action` is the text on the door's button. In a showcase build the button reads "Open <display_name> demo" instead, except on the `library` door.
- A door with an empty `href` is shown and cannot be entered; its button is disabled.
- Entering adds `?portal=<light>` to the door's link. Foundation's `ArrivalVeil` (`core/layout/ArrivalVeil.tsx`, mounted by `AppShell`) opens the destination in that light, fades, and removes the parameter. It rides the URL, so it works on any site that uses this Foundation.

The Almendra display face is self-hosted in Foundation (`core/theme/fonts/Almendra-Regular.woff2`).

## Known gaps

- Entering does a full page load (`location.assign`), because pages do not receive the runtime's navigate function. External project sites need that anyway.
- Each door uses the same artwork, hue-shifted per project.
- `Visage foundation repository.zip` in this folder is an unclassified binary that the portal sources do not import. It is left in place until its owner confirms what it is.

## Checks

```bash
./ops/build-showcase.sh   # from the repository root: builds the showcase with VITE_SHOWCASE set
```

Details: [../../index.md](../../index.md), [../../../docs/DESIGN.md](../../../docs/DESIGN.md).
