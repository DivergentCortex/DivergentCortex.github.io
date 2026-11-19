> Historical Visage handoff reference. Retained pending verification of its Foundation and site instructions. Links may refer to the private Visage repository.

# Visage front-page portal — drop-in

Paths mirror the repo. Copy `sites/` over the repo root, then make the three edits below.

## New files

Everything is in one self-contained folder, `sites/web/pages/portal/`:

- `PortalPage.tsx`: the page, the default export that `site.config.ts` lazy-loads.
- `Portal.tsx`: the revolving doorways.
- `Portal.css`: portal-only styling. Every colour is a `var(--cortex-*)` token.
- `doors.ts`: reads the doors from `config/site.json`.
- `portal-master.png`: the master artwork, 700×933.

It uses the Foundation `Button` (`@/core/components/Button`) for Enter and the door names, plus `lucide-react`, which Foundation already ships.

## Edit 1 — `sites/web/config/site.json`

Add the following as a top-level key. `action` is the word on the button for that door. A door with an empty `href` is shown but can't be entered, and its button reads "Not yet open". Fill in each site's URL once it's stood up.

```json
"portal": {
  "doors": [
    { "id": "palimpsest", "display_name": "Palimpsest", "href": "/palimpsest", "light": "threshold", "action": "Discover" },
    { "id": "synapse", "display_name": "Synapse", "href": "", "light": "frost", "action": "Transcend" },
    { "id": "myelindrite", "display_name": "MyelinDrite", "href": "", "light": "verdant", "action": "Ignite" },
    { "id": "axon", "display_name": "Axon", "href": "", "light": "sodium", "action": "Converge" }
  ]
}
```

## Edit 2 — `sites/web/site.config.ts`

The portal takes `/` and Overview moves to `/overview`.

```ts
pages: [
  {
    path: '/',
    title: 'Portal',
    component: lazy(() => import('./pages/portal/PortalPage')),
  },
  {
    path: '/overview',
    title: 'Overview',
    component: lazy(() => import('./pages/overview/OverviewPage')),
  },
  // examples and areas unchanged
```

## Foundation: Monolithic Portal buttons (required)

The old Foundation button is why the buttons looked wrong. These files replace it with the exact kit button, so every site gets it.

- `sites/foundation/frontend/src/core/components/Button.css` replaces the old file with the kit port.
- `sites/foundation/frontend/src/core/components/Button.tsx` is the same component plus one optional `pulse` prop.
- `PASTE-INTO-tokens.css` goes inside `:root` in `theme/tokens.css`. It holds the kit's raw colours plus `--cortex-font-display`, which is Almendra.
- **Self-host Almendra in Foundation.** It's SIL Open Font License, so download Almendra Regular (woff2) into `core/theme/fonts/` and add the rules below to `base.css`. Visitors don't need it installed, because it ships with the site.

```css
@font-face { font-family: 'Almendra'; src: url('./fonts/Almendra-Regular.woff2') format('woff2'); font-weight: 400; font-display: swap; }
```

The fallback stack (Palatino, then Georgia) covers the moment before the file loads.

## Foundation: arrival on the destination page

The portal adds `?portal=<light>` to the door's link. On the destination page, Foundation's AppShell shows `ArrivalVeil`, which starts fully in that light, opens its edges, then fades to reveal the page and removes the parameter from the URL. Since it rides the URL, it also works on the standalone project sites, as long as they use this Foundation.

- `sites/foundation/frontend/src/core/layout/ArrivalVeil.tsx` and `.css` are new.
- `sites/foundation/frontend/src/core/layout/AppShell.tsx` is the same as before plus `<ArrivalVeil />`.

## Known gaps

- **Full bleed uses negative margins** that cancel AppShell's `main` padding. A Foundation option such as `SitePage.bleed` would be cleaner.
- **Entering does a full page load** (`location.assign`), because pages don't receive the runtime's navigate function. External project sites need that anyway.
- **Each door is the same artwork, hue-shifted per project.** Separate renders per project would replace that.
- **`sites/web/index.md` still describes `/` as the landing dashboard** and needs the route change recorded.

## Validate

```bash
cd ~/projects/visage/sites/foundation/frontend
npm run typecheck
npm run dev -- --config ~/projects/visage/sites/web/vite.config.ts
```
