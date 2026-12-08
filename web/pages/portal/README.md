# Portal page

The portal opens on Synapse. Its guided-tour action sits next to the central doorway action, not below the side-panel copy. At desktop widths, each side panel scrolls within the viewport; scrolling a side panel does not rotate the doorways. At narrow widths the panels return to document flow. The Synapse workspace offers its existing walkthrough on first arrival and through its Guided tour header control.

The front page at `/`. Revolving doorways, one per application area, built from Foundation components. It calls no endpoint. In a build with `VITE_SHOWCASE` set, side panels explain the current doorway's product from `showcase.json` and an overview card sits under the doorway chips (see [ARCHITECTURE.md](../../../docs/ARCHITECTURE.md#portal)).

## Built

| File | Role |
|---|---|
| `PortalPage.tsx` | Default export that `web/site.config.ts` lazy-loads for `/` (declared `bare: true`, no shell strip). |
| `showcase.json` | Side-panel copy. `overview` (`title`, `text`, `pieces[]`) and one key per door id: `purpose`, `fits`, `capabilities[]`, `try`, optional `scenarios[]` (`title`, `text`, `featured`), `also`, `tour_href`, `capabilities_label`, `try_label` and `demo_label`, plus `depth` (every product entry; not `library`): `problem`, `architecture[]` and `engineering[]` (`title`, `text`, optional `points[]`), `differs`, `status`, `explore[]` (`title`, `href`, `text`). Read by `Portal.tsx`; `overview.pieces` is not rendered by it. |
| `Portal.tsx` | The revolving doorways: wheel, key and Enter stepping, dwell, entry animation, reduced-motion path. Header is a centred mark-name-mirrored-mark lockup over a tagline; the bottom nav is one `Button` per door (primary for the current one, quiet otherwise). With `VITE_SHOWCASE`, a door whose entry has `depth` shows a "Go deeper" `Button` in its "What is X?" card that opens `DepthView`; a door without `depth` shows none. Door keys and the wheel are ignored while the view is open. |
| `DepthView.tsx` | The engineering depth view: a Foundation `Dialog` of `Card`s (problem, architecture, engineering, how it differs, where it stands, explore links). Escape, the close key, the scrim and Back close it and focus returns to the opener. |
| `DepthSection.tsx` | One architecture or engineering item: its title is a `Button` (`aria-expanded`, `aria-controls`) that opens its `text` and, when present, its `points` as a bulleted list. All sections start closed. |
| `depthTypes.ts` | Types for the `depth` object as `showcase.json` serves it. |
| `Portal.css` | Portal-only styling, including the depth dialog (`.portal__depth*`). Colours are `var(--cortex-*)` tokens. |
| `doors.ts` | The one reader of the `portal` key in `../../config/site.json`. Throws when `portal.doors` is empty. `web/site.config.ts` uses its `doors` for the shell's top-bar doors, and the Library's `doorIdentity.tsx` uses them for each product card's light. |

It uses Foundation `Button`, `BrandMark`, `Backdrop`, `Card`, `RecessedWell` and `Dialog` (`@/core/components/*`, `@/core/layout/Backdrop`).

## Configuration

`web/config/site.json` key `portal`: `tagline` and `doors[]`. Each door has `id`, `display_name`, `href`, `light` and `action`.

- `light` selects a token in `Portal.css`: `threshold`, `frost`, `verdant`, `sodium` or `nebula`.
- `action` is the text on the door's button. In a showcase build the button reads "Open <display_name> demo" instead, except on the `library` door.
- A door with an empty `href` is shown and cannot be entered; its button is disabled.
- Entering adds `?portal=<light>` to the door's link. Foundation's `ArrivalVeil` (`core/layout/ArrivalVeil.tsx`, mounted by `AppShell`) opens the destination in that light, fades, and removes the parameter. It rides the URL, so it works on any site that uses this Foundation.

Overview moves to `/overview` (`web/site.config.ts`). The Almendra display face is self-hosted in Foundation (`core/theme/fonts/Almendra-Regular.woff2`).

## Known gaps

- Full bleed uses negative margins that cancel AppShell's `main` padding. A Foundation option such as `SitePage.bleed` would be cleaner.
- Entering does a full page load (`location.assign`), because pages do not receive the runtime's navigate function. External project sites need that anyway.
- Each door uses the same artwork, hue-shifted per project.
- `Visage foundation repository.zip` in this folder is an unclassified binary that nothing in `sites/web` references. It is left in place until its owner confirms what it is.

## Checks

```bash
./ops/build-showcase.sh   # from the repository root: builds the showcase with VITE_SHOWCASE set
```

Details: [../../index.md](../../index.md), [../../../docs/DESIGN.md](../../../docs/DESIGN.md).
