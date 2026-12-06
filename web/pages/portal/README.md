# Portal page

The front page at `/`. Revolving doorways, one per application area, built from Foundation components. It calls no endpoint. In a build with `VITE_SHOWCASE` set, side panels explain the current doorway's product from `showcase.json` and an overview well sits under the doorway chips (see [ARCHITECTURE.md](../../../docs/ARCHITECTURE.md#portal)).

## Built

| File | Role |
|---|---|
| `PortalPage.tsx` | Default export that `sites/web/site.config.ts` lazy-loads for `/` (declared `bare: true`, no shell strip). |
| `showcase.json` | Side-panel copy. `overview` (`title`, `text`, `pieces[]`) and one key per door id: `purpose`, `fits`, `capabilities[]`, `try`, optional `scenarios[]` (`title`, `text`, `featured`), `also` and `tour_href`. Read by `Portal.tsx`; `overview.pieces` is not rendered by it. |
| `Portal.tsx` | The revolving doorways: wheel, key and Enter stepping, dwell, entry animation, reduced-motion path. Header is a centred mark-name-mirrored-mark lockup over a tagline; the bottom nav is one `Button` per door (primary for the current one, quiet otherwise). |
| `Portal.css` | Portal-only styling. Colours are `var(--cortex-*)` tokens. |
| `doors.ts` | The one reader of the `portal` key in `../../config/site.json`. Throws when `portal.doors` is empty. |

It uses Foundation `Button`, `BrandMark` and `Backdrop` (`@/core/components/Button`, `@/core/components/BrandMark`, `@/core/layout/Backdrop`).

## Configuration

`sites/web/config/site.json` key `portal`: `tagline` and `doors[]`. Each door has `id`, `display_name`, `href`, `light` and `action`.

- `light` selects a token in `Portal.css`: `threshold`, `frost`, `verdant`, `sodium` or `nebula`.
- `action` is the word on the door's button.
- A door with an empty `href` is shown and cannot be entered; its button reads "Not yet open".
- Entering adds `?portal=<light>` to the door's link. Foundation's `ArrivalVeil` (`core/layout/ArrivalVeil.tsx`, mounted by `AppShell`) opens the destination in that light, fades, and removes the parameter. It rides the URL, so it works on any site that uses this Foundation.

Overview moves to `/overview` (`site.config.ts`). The Almendra display face is self-hosted in Foundation (`core/theme/fonts/Almendra-Regular.woff2`).

## Known gaps

- Full bleed uses negative margins that cancel AppShell's `main` padding. A Foundation option such as `SitePage.bleed` would be cleaner.
- Entering does a full page load (`location.assign`), because pages do not receive the runtime's navigate function. External project sites need that anyway.
- Each door uses the same artwork, hue-shifted per project.
- `Visage foundation repository.zip` in this folder is an unclassified binary that nothing in `sites/web` references. It is left in place until its owner confirms what it is.

## Checks

```bash
cd sites/foundation/frontend
npm run typecheck
npm run dev -- --config ../../web/vite.config.ts
```

Details: [../../index.md](../../index.md), [../../../../docs/DESIGN.md](../../../../docs/DESIGN.md).
