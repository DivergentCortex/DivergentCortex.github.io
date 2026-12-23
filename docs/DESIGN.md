---
version: alpha
name: Divergent Cortex
description: A threshold-based dark visual system in which color represents spatial and semantic state rather than decoration. The interface occupies the near side of a threshold, lit violet. A second light source appears only where something is revealed through it.
colors:
  primary: "#7B3FE0"
  secondary: "#5EE7FF"
  tertiary: "#FF9E1B"
  neutral: "#0E0E16"
  void: "#06060C"
  background: "#0E0E16"
  surface: "#16161F"
  surface-atmospheric: "transparent"
  surface-elevated: "#1F1F2B"
  cold-slate: "#2A2A3A"
  blue-ash: "#3B3B50"
  mist: "#5C5C78"
  control-edge: "#6E6B85"
  steel: "#8A8AA8"
  steel-bright: "#ADA9C4"
  text-primary: "#D6D6E6"
  threshold-deep: "#1B0F2E"
  threshold-shadow: "#3B1D6E"
  threshold-core: "#5B2C9D"
  threshold-core-hover: "#6A38A8"
  threshold-core-pressed: "#4E2B92"
  threshold-intense: "#7B3FE0"
  threshold-luminous: "#9B6BFF"
  threshold-bloom: "#C4A8FF"
  far-sodium: "#FF9E1B"
  far-sodium-hover: "#FFB84F"
  far-sodium-pressed: "#E88A0F"
  far-sodium-quiet: "#3A2410"
  data-frost: "#5EE7FF"
  series-1: "#5EE7FF"
  series-2: "#9B6BFF"
  series-3: "#7FD9A8"
  series-4: "#A8A5C4"
  status-ok: "#3DFFB0"
  status-ok-deep: "#0A2E20"
  status-warning: "#FFC93D"
  status-warning-deep: "#31250B"
  status-critical: "#FF4D6A"
  status-critical-bright: "#FF8FA3"
  status-critical-deep: "#380F18"
  on-light: "#06060C"
  seat-claude: "#78BCE8"
  seat-codex: "#C4A8FF"
  seat-gemini: "#6FD6A5"
  seat-grok: "#F38FB2"
  project-myelindrite: "#9B6BFF"
  project-cortex-axon: "#5EE7FF"
  project-office-2026: "#7FD9A8"
  project-cortex-pg-mcp: "#C4A8FF"
  project-cortex-toolbox: "#A8A5C4"
  project-threat-analysis: "#8FB8FF"
  project-fallback: "{colors.steel-bright}"
  portal-plate: "#07080A"
  portal-ink-control: "#E4E4E7"
  portal-glow-violet: "#C084FC"
  portal-glow-amber: "#F59E0B"
  portal-glow-rose: "#F43F5E"
typography:
  display:
    fontFamily: Almendra
    fontSize: 2rem
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: 0.02em
  heading:
    fontFamily: Almendra
    fontSize: 1.0625rem
    fontWeight: 400
    lineHeight: 1.3
  panel-title:
    fontFamily: Almendra
    fontSize: 1.25rem
    fontWeight: 400
    lineHeight: 1.3
  panel-metric:
    fontFamily: Almendra
    fontSize: 2.125rem
    fontWeight: 400
    lineHeight: 1
    fontFeature: tnum
  button-label:
    fontFamily: Almendra
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: 0.03em
  nav-link:
    fontFamily: Almendra
    fontSize: 1.0625rem
    fontWeight: 400
    letterSpacing: 0.03em
  section-label:
    fontFamily: ui-monospace
    fontSize: 1.0625rem
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.08em
    textTransform: uppercase
  filter-label:
    fontFamily: ui-monospace
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.04em
    textTransform: uppercase
  body:
    fontFamily: ui-sans-serif
    fontSize: 0.9375rem
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: ui-monospace
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.4
  metric:
    fontFamily: ui-monospace
    fontSize: 1.75rem
    fontWeight: 500
    lineHeight: 1.1
    fontFeature: tnum
  data:
    fontFamily: ui-monospace
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: tnum
rounded:
  none: 0px
  sm: 2px
  md: 3px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  xxl: 64px
components:
  app-shell:
    backgroundColor: "{colors.void}"
    textColor: "{colors.text-primary}"
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-primary}"
    padding: 24px
  panel:
    backgroundColor: "{colors.surface-atmospheric}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.none}"
    padding: 24px
  panel-contained:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.none}"
    padding: 24px
  panel-elevated:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.none}"
    padding: 24px
  menu:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: 8px
  divider:
    backgroundColor: "{colors.cold-slate}"
    height: 1px
  divider-strong:
    backgroundColor: "{colors.blue-ash}"
    height: 1px
  atmosphere:
    backgroundColor: "var(--cortex-atmosphere)"
    placement: behind-content
  body-text:
    typography: "{typography.body}"
    textColor: "{colors.text-primary}"
  secondary-text:
    typography: "{typography.body}"
    textColor: "{colors.steel}"
  dense-text:
    typography: "{typography.data}"
    textColor: "{colors.steel-bright}"
  micro-label:
    typography: "{typography.label}"
    textColor: "{colors.steel}"
  section-heading:
    typography: "{typography.section-label}"
    textColor: "{colors.text-primary}"
  section-heading-rule:
    backgroundColor: "{colors.threshold-luminous}"
    width: 2px
  filter-label:
    typography: "{typography.filter-label}"
    textColor: "{colors.steel-bright}"
  page-title:
    typography: "{typography.display}"
    textColor: "{colors.text-primary}"
  metric-value:
    typography: "{typography.metric}"
    textColor: "{colors.text-primary}"
  metric-value-revealed:
    typography: "{typography.metric}"
    textColor: "{colors.far-sodium}"
  button-primary:
    typography: "{typography.button-label}"
    backgroundColor: "{colors.portal-plate}"
    textColor: "{colors.portal-ink-control}"
  button-primary-light:
    backgroundColor: "{colors.portal-glow-violet}"
  button-consequential:
    typography: "{typography.button-label}"
    backgroundColor: "{colors.portal-plate}"
    textColor: "{colors.portal-ink-control}"
  button-consequential-light:
    backgroundColor: "{colors.portal-glow-amber}"
  button-quiet:
    typography: "{typography.button-label}"
    backgroundColor: "{colors.portal-plate}"
    textColor: "{colors.portal-ink-control}"
  button-destructive:
    typography: "{typography.button-label}"
    backgroundColor: "{colors.portal-plate}"
    textColor: "{colors.portal-ink-control}"
  button-destructive-light:
    backgroundColor: "{colors.portal-glow-rose}"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: 9px
  input-border:
    backgroundColor: "{colors.control-edge}"
    height: 1px
  focus-ring:
    backgroundColor: "{colors.threshold-luminous}"
    height: 2px
  nav-item:
    typography: "{typography.nav-link}"
    textColor: "{colors.steel-bright}"
  nav-item-hover:
    textColor: "{colors.text-primary}"
  nav-item-active:
    textColor: "{colors.text-primary}"
  row-selected:
    backgroundColor: "{colors.threshold-deep}"
    textColor: "{colors.text-primary}"
  tab:
    typography: "{typography.label}"
    textColor: "{colors.steel}"
    padding: 10px
  tab-active:
    textColor: "{colors.threshold-bloom}"
  tab-indicator:
    backgroundColor: "{colors.threshold-intense}"
    height: 2px
  tag:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.steel-bright}"
    rounded: "{rounded.sm}"
    padding: 4px
  brand-mark:
    textColor: "{colors.threshold-intense}"
  code-surface:
    backgroundColor: "{colors.void}"
    textColor: "{colors.steel-bright}"
    typography: "{typography.data}"
    rounded: "{rounded.sm}"
    padding: 16px
  result-panel:
    backgroundColor: "{colors.far-sodium-quiet}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.none}"
    padding: 24px
  result-panel-label:
    typography: "{typography.label}"
    textColor: "{colors.far-sodium}"
  chart-grid:
    backgroundColor: "{colors.cold-slate}"
    height: 1px
  chart-axis-label:
    typography: "{typography.label}"
    textColor: "{colors.steel}"
  chart-series-1:
    textColor: "{colors.series-1}"
  chart-series-2:
    textColor: "{colors.series-2}"
  chart-series-3:
    textColor: "{colors.series-3}"
  chart-series-4:
    textColor: "{colors.series-4}"
  chart-series-focus:
    textColor: "{colors.far-sodium}"
  chart-series-comparison:
    textColor: "{colors.data-frost}"
  status-ok-chip:
    backgroundColor: "{colors.status-ok-deep}"
    textColor: "{colors.status-ok}"
    rounded: "{rounded.sm}"
    padding: 4px
  status-warning-chip:
    backgroundColor: "{colors.status-warning-deep}"
    textColor: "{colors.status-warning}"
    rounded: "{rounded.sm}"
    padding: 4px
  status-critical-chip:
    backgroundColor: "{colors.status-critical-deep}"
    textColor: "{colors.status-critical-bright}"
    rounded: "{rounded.sm}"
    padding: 4px
  status-critical-solid:
    backgroundColor: "{colors.status-critical}"
    textColor: "{colors.on-light}"
    rounded: "{rounded.sm}"
    padding: 4px
  severity-stripe-ok:
    backgroundColor: "{colors.status-ok}"
    width: 2px
  severity-stripe-warning:
    backgroundColor: "{colors.status-warning}"
    width: 2px
  severity-stripe-critical:
    backgroundColor: "{colors.status-critical}"
    width: 2px
  progress-track:
    backgroundColor: "{colors.surface-elevated}"
    rounded: "{rounded.pill}"
    height: 3px
  progress-fill:
    backgroundColor: "{colors.threshold-intense}"
    rounded: "{rounded.pill}"
    height: 3px
  disabled-text:
    typography: "{typography.body}"
    textColor: "{colors.mist}"
  disabled-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.mist}"
    rounded: "{rounded.sm}"
    padding: 10px
  alias-primary:
    textColor: "{colors.primary}"
  alias-secondary:
    textColor: "{colors.secondary}"
  alias-tertiary:
    textColor: "{colors.tertiary}"
  alias-neutral:
    backgroundColor: "{colors.neutral}"
  panel-title:
    typography: "{typography.panel-title}"
  status-card-value:
    typography: "{typography.panel-metric}"
  seat-swatch-claude:
    backgroundColor: "{colors.seat-claude}"
  seat-swatch-codex:
    backgroundColor: "{colors.seat-codex}"
  seat-swatch-gemini:
    backgroundColor: "{colors.seat-gemini}"
  seat-swatch-grok:
    backgroundColor: "{colors.seat-grok}"
  project-swatch-myelindrite:
    backgroundColor: "{colors.project-myelindrite}"
  project-swatch-cortex-axon:
    backgroundColor: "{colors.project-cortex-axon}"
  project-swatch-office-2026:
    backgroundColor: "{colors.project-office-2026}"
  project-swatch-cortex-pg-mcp:
    backgroundColor: "{colors.project-cortex-pg-mcp}"
  project-swatch-cortex-toolbox:
    backgroundColor: "{colors.project-cortex-toolbox}"
  project-swatch-threat-analysis:
    backgroundColor: "{colors.project-threat-analysis}"
  project-swatch-fallback:
    backgroundColor: "{colors.project-fallback}"
---

## Overview

This document describes the showcase's local application of the visual standards owned by Visage. Shared design and Foundation changes begin in Visage and reach the showcase through verified public-safe synchronization. Requirements do not establish what is implemented or deployed. See [ARCHITECTURE.md](ARCHITECTURE.md) for repository boundaries.

The local design and Foundation define the implementation contract. Every visual rule here must be delivered by canonical Foundation component defaults, including layout, states, accessibility and interactions. Applications supply data, content and supported options; ordinary use requires no application-specific CSS. Missing reusable behavior is implemented or extended at its Foundation owner. Domain-specific styling must preserve this visual system. The [Foundation conformance report](FOUNDATION_CONFORMANCE_REPORT.md) records the inspected implementation and its evidence commit; its findings are inputs to harness work, not orders to restyle the working pages.

Divergent Cortex is built around the idea of a threshold between two spaces.

The interface occupies the near side of that threshold. Its structure is dark, cold, restrained, and illuminated by violet. Information revealed through, beyond, or because of the threshold may introduce a second light source.

Color is therefore spatial and semantic before it is decorative.

The system should feel dimensional without becoming ornamental. Darkness is not empty space. It is the foundation from which hierarchy, illumination, information, and transition become visible.

There are five families, and each answers a different question.

| Family | Question it answers |
|:-------|:--------------------|
| Foundation | How deep is this surface? |
| Threshold violet | How strongly illuminated is something in our current space? |
| Frost | What is this information, and what does it compare to? |
| Sodium | What has been crossed, revealed, or made consequential? |
| Status | What operational state is this in? |

Keeping those questions separate is what stops the system from decaying into a purple theme with orange buttons.

[Showcase architecture](ARCHITECTURE.md) defines the synchronization boundary: Visage first, public demo downstream.

### Core standards for every showcase page

These requirements apply to the portal, every area, and all their states, including open menus, dialogs, tooltips and drill-downs. They describe what the site must do, not what every current page has already implemented.

- **Every UI element is a Foundation harness, and the approved pages are what the harnesses are built from.** This includes the shell, layout, cards, panels, charts, tables, rows, wells, text treatments, icons, controls and overlays. The built Palimpsest and Synapse pages are the approved reference: where one of them carries a style, control or behavior that Foundation lacks or renders differently, implement the capability or add the option in Visage Foundation, so the page renders identically through it. The page is never restyled, reverted or stripped to match Foundation. A page moves from its own code onto the harness only after a rendered comparison shows no visible change. Importing Foundation CSS, copying a class name or rebuilding the look in page markup is not a harness. Page code composes the harnesses and supplies content, already-shaped data and documented options. The showcase builds against its local Foundation snapshot; shared harness work starts in Visage and reaches this snapshot through verified public-safe synchronization.
- **One visual language.** Use the tokens and component treatments specified below for type, spacing, color, shape, elevation and motion. Use Almendra for display and the shared mono treatment for dense data and labels. Keep structure in dark near-space and violet, information in Frost, and Sodium for consequential revelation. Keep project identity, status and chart series distinct. Use the shared environment and surface treatments, not a separate palette, glow or panel fill per page.
- **One shell and a clear layout.** Use the Foundation navigation and the current showcase door and page definitions. The shell's `--cortex-shell-content-width` is 100% of the available workspace; Palimpsest boards and the status row share its edges without a page-level width cap. Page-wide controls go in the shell tray; section controls stay with their section. Lay out sibling controls in a flex or grid group with a shared gap. Use compact wrapping tiles for health summaries and aligned rows for line-by-line work. Preserve the approved layout, wording, actions and states when translating a mockup; its bare text still needs the treatment below.
- **Balance card rows in Foundation.** Pages pass cards in reading order with an optional item size. Only the shared grid chooses the column count, using container queries against its own available width. A wide card occupies two tracks where they fit; count both when balancing the rows. Keep rows as full and even as possible without leaving a single card on the last row when another arrangement fits. Nine standard cards may form three rows of three or rows of five and four, never six and three. Preserve reading and keyboard order when stacking on narrow screens. A column-flow strip that is not a balanced grid, such as the Synapse Plexus project strip, passes `flow="column"` to `BalancedCardGrid` to opt out of column and span calculation.
- **Adoption and verification.** The first consumers are Palimpsest Usage, Quotas, the adapters grid and Synapse Fleet. Pages must not set columns, tracks, breakpoint overrides or spans outside an item's size prop. Linting must flag page-level `grid-template-columns`. Verify Usage and Fleet at 1920, 1440, 1024 and 375 pixels, including mixed card sizes. These are requirements; the implementation and render evidence are tracked separately in Synapse task #3872.
- **No bare text.** Only the page title and its one-line description may stand alone. Give everything else a control or information treatment. Actions use a real Foundation control with a visible face or edge at rest; use the approved Foundation Button when the element is a button. Statuses, counts, dates and read-only values use the matching indicator, well, tile or row, with meaningful color and a non-color cue. Keep explanatory prose as written inside its card, dialog or help surface; do not disguise it as an action or remove it to make the screen quieter. The single Foundation recessed well owns descriptive chips and operational labels; do not use oval pills for descriptive text (see RecessedWell under Components for the full contract). Values use their kind's tone: money Sodium, tokens Frost, counts Threshold Bloom, healthy and success OK, attention Warning, failure Critical Bright, and not reported Steel Bright in the quiet tone; a missing value is never zero.
- **Choose the control for the job.** Use primary Button for the main action, quiet Button for secondary actions, and consequential or destructive Button with a second confirmation for actions that require it. Collect a reason when the action contract requires one. Use segmented radios for a few exclusive choices, chips for multiple choices, a dark native select for long lists, and choice tiles for large options. Text fields and the composer are recessed wells. See A16 for field labels and focus.
- **A time chart starts where its data starts.** Every time-series view serves its own range start (`range_start_local_date` on the envelope, or the first row it returns), and the Foundation chart spec takes it as `rangeStart` and draws nothing before it. No chart opens on a stretch of empty or not-reported days, and no page works out the start itself.
- **Use the shared card and chart contracts.** Use open Atmospheric sections and the matching Foundation ECharts harness for analytics by default; use Contained surfaces for menus, forms, dialogs and focused detail. A data-card header carries its title, applicable tags, a source help button and an open control where it has a detail view. Do not make the whole card a button around other controls. The shared source dialog explains what the card shows, where it came from, its fields and values, any calculation, filters, freshness and limitations. It reads the same returned row as the card. A15 states the full help rule; the companion document holds the configuration details.
- **Show the data as supplied.** SQL views calculate; the API transports; the showcase renders the provider's fields and envelope without renaming, recomputing, regrouping or converting dates. Examples are cloned from real response captures and labelled as examples in the served data; the page shows that label where it already renders one. Capture time remains as supplied. Keep loading, empty, missing and failed responses distinct. Show a missing value as "not reported" with the reason when known, not as zero. Do not present a captured status as a live outage or a showcase preview as a delivered action. Review and sanitize captured data before publication. Routes and example values live in configuration, not page logic. The named Token flow grouping and Daily breakdown option builder below are temporary existing exceptions; new work uses the governing rule above.
- **Make every state usable and verify it in the browser.** Use semantic elements, accessible names for icon controls, visible keyboard focus and cues that do not depend on color. Keep the shared layer order and scrim; dialogs hold focus while open, close on Escape and return focus to the opener. Respect reduced motion and check WCAG 2.1 AA contrast on the final composited surfaces. Verify the running page at 375, 768, 1024 and 1440 pixels, walk the keyboard path, and capture touched overlays open. Compare the rendered regions with the approved reference where one exists. Measure Largest Contentful Paint below 2.5 seconds, Cumulative Layout Shift below 0.1, and Interaction to Next Paint below 200 milliseconds. Source or build evidence alone does not establish a visual match.
- **First paint is the finished page.** Each built route's initial HTML carries its rendered page, with the route's stylesheets and module preloads linked in the head and the build's woff2 fonts preloaded, so the page draws no bare text and no unstyled flash before JavaScript runs. The text remains in the HTML and readable with JavaScript disabled. Pre-hydration layout matches the hydrated page: `BalancedCardGrid` and `FactStrip` use the same column counts and item spans before and after hydration, with no reflow on load. A query string that selects another view clears the default prerendered markup before paint and mounts that view after JavaScript loads.

## Cinematic Depth with Transparent Data Surfaces (specified)

The environment provides depth, data provides structure, and interaction reveals the next layer. Shared chart mechanics, interactions and drilldowns belong in Foundation. Pages consume those behaviors through the harnesses built from their approved look.

The visual direction uses open chart regions, uppercase mono labels, violet structure and selective consequential Sodium. Transparent data planes sit within a near-black environment with recessed architecture, violet near-light and sodium beyond. Perspective must not make plots illegible.

These are specified Foundation defaults, not claims that the reference families or the environmental system as a whole are built or running; implementation belongs to #3183. In source today: the main-site film backdrop, its dim layer and the shared panel surface in One shared environment below (`foundation/frontend/src/core/layout/Backdrop.tsx`, `Backdrop.css`, `theme/tokens.css`) and the portal fog film (root `index.html`). The rest of that paragraph is specified, not built, and no part of it is verified on the deployed site. This ruling supersedes earlier blanket bans on uppercase tracked labels and resting atmosphere/glow; the Two-Light rule remains unchanged.

**One shared environment.** Foundation owns the near-black Void/Background base, extremely subtle `atmosphere` haze and gradients, recessed silhouettes in Threshold Deep/Mist, sparse violet illumination and large negative space. Limited Sodium appears only around consequential revelation, never as a second full-screen wash. Restrained perspective lines or environmental texture may support distance but never compete with data. The main-site backdrop in the Foundation shell plays `brand-media/beyond-the-portal-assets/beyond-the-portal-1440p.mp4` (operator, Nov 22, thread 80122), muted, looping and inline behind data, labels, axes and controls, with `divergent-cortex-beyond-the-portal.png` as its poster and as what shows under `prefers-reduced-motion`, on a media error or a refused play; it pauses while the tab is hidden. The layer of the void over the film is `--cortex-backdrop-dim` (15%). The panel surface gradient uses alpha `--cortex-panel-alpha` (0.45, second stop +0.04) with a `--cortex-panel-blur` of 7px applied by the one shared surface declaration in Foundation (`.cortex-card, .cortex-panel`), which cards, metric tiles, chart panels, control bars, workspace sections, status cards, the overview dialog and the source dialog read; no page or card declares its own surface fill. Dialogs keep `--cortex-panel-ground` beneath the surface and read effectively solid, as do hover tooltips. Backdrop strength and panel transparency await operator visual review. On the portal page the background is `brand-media/portal-revolver-fog.mp4` (operator, Nov 22), played muted, looping and inline behind the unchanged doors and controls, with the still master as its poster and as what shows under `prefers-reduced-motion` and when the video cannot play.

**Way back to the main site.** The portal header carries a link to `https://divergentcortex.com/`, labelled `divergentcortex.com`, under the tagline: a Foundation Button (secondary, small), in the first screen at every width and first in the keyboard order. Every Library page carries the same link in one control row with its breadcrumb.

**Ownership.** The design specialist owns global theme/tokens, layout surface defaults and chart Foundation appearance. Chart Foundation owns axes, legends, tooltips and shared emphasis/revelation treatments; harnesses own reusable chart geometry and complete donor interactions and consume those defaults. Pages supply data, labels, filters and composition. The Excavator recovers behavior and consumes shared styles, never hardcodes atmosphere per chart. A change at the shared owner must propagate to consumers.

**Page code carries no appearance.** Pages under `web/pages/*` take their look from Foundation: components, `cortex-*` classes and the tokens in `theme/tokens.css`. A page must not set color, background, border, radius, shadow, font family, font size, font weight, padding, margin or gap through a `style` attribute, a `style={{...}}` object, or a page stylesheet. It must not write hex, `rgb()`/`rgba()` or named colors in TS, TSX or CSS.

A page may use inline style for one thing: geometry that comes from a served value at runtime, such as a meter's fill width or a CSS custom property that a Foundation component reads. If the page needs a look Foundation doesn't have, the fix belongs in Foundation. The new variant gets built there and the page uses it. Page-local styling is never the stopgap. Operator-approved exceptions are listed by file, selector or component, and property in the conformance report (operator 86050; first written as file and line in 86046), and any exception that isn't listed counts as a violation.

**Ownership is the proof (operator 86050).** A check of page code asks who owns each styling property, even when its value is a Foundation token. A page that sets `color: var(--cortex-text)` inline still decides the color, so that property is page-owned appearance. A Foundation component that accepts a value, such as a meter value, and computes the treatment from it owns that appearance while the page supplies data. Counts of `style={{` blocks and raw colors locate likely violations for a reviewer; the acceptance check for an authorized migration step is zero unapproved page-owned appearance in the surfaces that step migrated. Completing Foundation and migrating a page are separate jobs: build and verify the shared treatment in Visage Foundation against its approved page, then synchronize the verified public-safe change downstream, and the page-code check applies when a migration of that page is authorized.

**One definition per treatment (operator 86053).** Moving a treatment into Foundation produces one shared definition that every component uses, not a copy per component. The uppercase mono label is built as grouped selectors at `theme/base.css:52-54`: `.cortex-type-label` and the component label selectors share one definition, and `.cortex-type-label--group` and `.cortex-type-label--quiet` are its named variants. An inline icon's animation styles are defined once in `components/icons/visage-icons.css`, imported by `VisageIcons.tsx`, rather than emitted as `<style>` blocks in each icon (standalone SVG files keep their own, see Icons). Before the copies are merged, their declarations and keyframes are compared side by side, and a copy that differs is either shown to render the same or kept as a named variant of the shared definition (operator 86056). When a page or Foundation file writes a raw value that an existing token already names (`rgb(236,230,255)` is `--cortex-panel-ink`, `rgb(214,214,230)` is `--cortex-text-primary`), the raw value is replaced by the token, not carried into Foundation as a new value.

**Shared visual mechanics.** Use token-derived lighting, distinct violet and Sodium treatments, and motion controls that honor reduced-motion preferences. Chart regions remain square and mostly unboxed. A reference implementation is not evidence that these treatments have been adopted by this showcase.

**Metric tile.** The approved Palimpsest metric tile (`web/pages/palimpsest/src/boards/UsageBoard.tsx:696-762`) sets the values Foundation's `MetricTile` reads as tokens: `--cortex-metric-tile-edge` 3px, the inset tone edge on the tile's leading side (`box-shadow: inset 3px 0 0 var(--tone)`); `--cortex-metric-tile-value` 1.625rem, the value's mono font size; and `--cortex-metric-tile-leading` 1.25, the value's line height. The value renders in the mono family with tabular numerals in the tone of what it measures. The three tokens are defined in `foundation/frontend/src/core/theme/tokens.css:137-139` (commit `5b06156`), which `MetricTile.css` reads; the Foundation fixture render of `MetricTile` shows the tone edge and the 1.625rem value beside the approved tile before #3799 counts it done. The page keeps its own markup until a migration of that page is assigned.

**Metric tile, Palimpsest option.** `MetricTile` keeps its current default for every existing consumer: the label in a `Pill`, the example marker in a `RecessedWell` with the warning tone, and the note in a `RecessedWell` with the quiet tone; `Pill` itself renders a `RecessedWell`. This option is specified, not yet built: `foundation/frontend/src/core/components/MetricTile.tsx` has no such prop today. Foundation is to add one opt-in option that renders the approved Palimpsest tile, so a later migration of the Usage head tiles needs no page styling. With the option on, the label is unboxed text in the mono family at `--cortex-text-label` (0.75rem) in `--cortex-steel-bright`, with no case change (`UsageBoard.tsx:710-712`). The note sits in a `RecessedWell` with the quiet tone, aligned to the tile's start, carrying the utility icon named for the metric (`coverage` for cost and cache, `tokens` for tokens, `evidence` otherwise) and the KPI caption tooltip (`UsageBoard.tsx:753-761`). The example marker is a `RecessedWell` with the warning tone and the `attention` status icon (`:715-717`). The value, tone edge, `?` and open controls are the same in both forms. The option is proved by a Foundation fixture render of both forms beside the approved tile; no page changes until a migration is assigned.

### Ledger and value states

Use matching Visage Foundation components for value states. SQL determines direction and thresholds, the API carries the served fields unchanged, and the showcase passes them through. Foundation renders missing values as **not reported**, distinct from a served zero. Follow `cortex-toolbox:frontend-standards` and the upstream Visage design guidance for the shared behavior.

## Colors

### Foundation

The interface is constructed from a progression of near-black and cold-neutral surfaces rather than a single black background.

- **Void `#06060C`** is the deepest environmental black, used behind the interface, in recessed regions, and wherever visual depth should disappear. It is also the text color on any light fill.
- **Background `#0E0E16`** is the canonical application background.
- **Surface `#16161F`** is contained panels and work areas. Atmospheric chart, metric and analytics regions use **surface-atmospheric `transparent`**, exposing the shared environment instead of an opaque card.
- **Elevated `#1F1F2B`** is controls and surfaces that sit above the base plane.
- **Cold Slate `#2A2A3A`** is decorative hairlines and structural separation.
- **Blue Ash `#3B3B50`** is a divider that needs to be seen, and subdued structural detail.
- **Mist `#5C5C78`** is atmospheric detail and disabled structure. Never body text.
- **Control Edge `#6E6B85`** is the boundary of an interactive control.
- **Steel `#8A8AA8`** is secondary readable text, metadata, and subdued labels.
- **Steel Bright `#ADA9C4`** is secondary text at data density, where Steel goes thin.
- **Text `#D6D6E6`** is primary text. Pure white is never the default.

Tonal separation between these steps is the base depth; raised surfaces add only the token shadows in the shadow rule under Elevation and Depth, and no arbitrary borders.

**Measured behaviour.** Text on Background is 13.38:1 and APCA Lc 82, good at any size. Steel is 5.75:1 and Lc 40, which passes WCAG comfortably but is thin under APCA, so it is correct for body-size secondary text and wrong for dense 12px tables; use Steel Bright there at Lc 57. Mist is 2.98:1 and Lc 19, which is why it is scoped to structure and never to reading. Cold Slate at 1.28:1 and Blue Ash at 1.65:1 against Surface are below the 3:1 non-text floor and are therefore decorative only. An interactive control cannot take its only boundary from them, which is what Control Edge exists for at 3.76:1.

### Near Light, the Threshold

Violet is the canonical Divergent Cortex light and represents the space the user currently occupies. It belongs to the interface shell, its structure, its active navigation, its thresholds, and its resting interactive identity.

- **Deep Cortex `#1B0F2E`** is violet-black recess, selection background, and atmospheric undertone.
- **Shadow Violet `#3B1D6E`** is restrained active surfaces.
- **Core Violet `#5B2C9D`** is a mid-depth violet fill, available where a solid violet ground is genuinely needed. It is no longer the resting button fill; the button face is the dark Portal stone (see Components, Buttons).
- **Core Hover `#6A38A8`** and **Core Pressed `#4E2B92`** are that fill's own interaction states, for the surfaces that still use it.
- **Intense Violet `#7B3FE0`** is the canonical brand violet, the brand mark, tab indicators, and progress fills.
- **Luminous Violet `#9B6BFF`** is the illuminated edge and the focus ring.
- **Bloom `#C4A8FF`** is glow, diffusion, halo, and reflected light, and it is the text color on violet recesses.

Violet may vary in intensity, but all violet values describe the same light source and therefore the same conceptual space.

**Do not put Text on Intense Violet.** That pair is 4.03:1 and fails. Core Violet at 6.38:1 and Lc 69 is the correct fill wherever a solid violet ground genuinely needs light text, and its hover was chosen specifically so that brightening never crosses into the failing pairing. Intense Violet is for marks, indicators and fills that carry no text.

Luminous Violet is a fill, an edge, and a focus ring. As text it is Lc 39 and too thin to read.

### Far Light, Beyond

**Sodium `#FF9E1B`** represents light originating from the other side of the threshold. It is not a general-purpose accent color. Money values use Sodium as specified in the core value-tone mapping.

Sodium appears only when the interface is revealing, entering, activating, or bringing attention to something conceptually beyond the current space. Appropriate uses are the singular focused result, the live value, the consequential action, a revealed record, or an object viewed through a threshold.

Its scarcity is intentional. A screen should normally contain substantially more violet than Sodium. Sodium should attract attention because it represents an event or a destination, not because orange was needed to make the composition more colorful.

Where Sodium is used as a solid filled surface, the text on it is Void, at 9.78:1, and its hover and pressed states stay inside the Sodium family, at `#FFB84F` and `#E88A0F`. The Consequential button no longer uses this solid fill at rest (see Components, Buttons), but the fill and its states remain available for any other Sodium surface that does. A control that has earned the far light does not return to the near light when you point at it.

**Sodium Quiet `#3A2410`** is the one fill that lets a whole region take the far light: an output panel, a result, a revealed record, the thing you opened the threshold to see.

### Frost, Information

**Electric Frost `#5EE7FF`** is informational rather than transformational. It is the comparison line, the telemetry highlight, the technical indicator.

Frost belongs to the same cold environment as the near-side interface. It complements violet rather than opposing it, and it must not be promoted into the accent role merely because it is bright.

### Data Series

The default series palette is entirely cold: **`series-1` Frost `#5EE7FF`**, **`series-2` Luminous `#9B6BFF`**, **`series-3` Mint `#7FD9A8`**, **`series-4` Ash `#A8A5C4`**. Ash doubles as the uncategorised bucket.

Ordinary multi-series data uses the distinguishable cold Foundation palette above, with direct labels and boundaries; the reference's violet illumination does not require every series to become the same hue. Threshold Deep, Shadow, Core, Intense, Luminous and Bloom provide the near-light environment, contour emphasis and single-series intensity ramp. Sodium cannot mean "the first series": `chart-series-focus` applies only to a deliberately singled-out consequential series or result, and the others recede to Steel during focused inspection. No provider or model permanently owns Sodium. The screenshot sets depth and illumination, not an obligation to copy every illustrated color.

A share bar takes the same order (A8); Far Sodium and status colours are never share or series colours.

Past four categories, color stops carrying the load. A fifth series is a signal to label directly, aggregate the tail, or switch to small multiples.

### Operational State

Status colors communicate operational meaning only and must not be used as decoration. Their meaning stays stable everywhere in the product.

- **OK `#3DFFB0`** on **`#0A2E20`**, at Lc 86.
- **Warning `#FFC93D`** on **`#31250B`**, at Lc 75.
- **Critical `#FF4D6A`**, with **`#FF8FA3`** as its text form on **`#380F18`**. Critical is the weakest of the three under APCA, so as running text it uses the bright variant, and the solid `#FF4D6A` fill with Void text is reserved for the genuinely destructive case.

Status and series colors do not appear in the same visual. A status column uses status. A multi-series chart uses series. Where a chart genuinely encodes health it uses status and forfeits the series palette for that chart.

### The Two-Light Rule

Violet and Sodium represent different spaces and must be treated as different light sources.

Do not wash an entire interface in both colors. Do not create arbitrary violet-to-orange gradients. Do not use Sodium simply to decorate violet UI.

The near space remains violet. The far space is Sodium. Where those spaces meet, limited reflected interaction between the colors is allowed when it communicates depth, transition, or physical proximity to the threshold.

The boundary between those two lighting environments is part of the visual language.

**Two spaces. Two lights. The threshold between them is the interface.**

## Typography

Keep the approved display face, but disable ligatures throughout the site using `font-variant-ligatures: none` in Foundation `base.css`. Almendra's default joined `ct`, `st` and `ft` glyphs alter the shape of the lowercase t; use the individual letterforms instead. Do not substitute another typeface or re-enable decorative ligatures in page styles.

Three families with named roles.

**Almendra is the display face, the face of the product's identity.** The operator decided it (#73723): "Almendra Is what we are using over there." It is self-hosted Almendra Regular (SIL Open Font License), one weight (400), loaded by the `@font-face` rule at `foundation/frontend/src/core/theme/base.css:3` from `core/theme/fonts/Almendra-Regular.woff2`. The file holds a single weight, so the face has no medium or bold: hierarchy in it comes from size, tracking and colour, which is why `display`, `heading` and the other Almendra tokens carry weight 400. It sets, by source line: page titles (`Workspace.css:4`), section and panel titles (`Workspace.css:6`), Card titles (`Surface.css:7`), overview dialog titles (`OverviewModal.css:13`), error notice titles (`ErrorNotice.css:18`), the headline value on a status card (`StatusCard.css:83`), every Button label (`Button.css:25`), the shell header with the brand and the tray (`AppShell.css:4`), the project door names (`AppShell.css:85`), the sidebar page links (`AppShell.css:43`), the Synapse project lane titles (`web/pages/synapse/src/styles/threads.css:39`) and the whole front-page portal (`web/pages/portal/src/Portal.css:153`). A new title, button or navigation label takes `--cortex-font-display`; it never names the family.

**Sans carries running prose and native chrome.** The system stack, nothing downloaded. It is the document default (`base.css:24`), so body copy and any element that sets no family render in it; dialogs (`Dialog.css:20`), loading and empty states (`ContentState.css:8`) and the overview dialog body (`OverviewModal.css:7`) set it explicitly.

**Mono carries data and dashboard structure.** Metrics (the one built exception is the status card headline value, which takes the display face), table cells, timestamps, identifiers, paths, log output, axis values, section headings and filter labels. Every numeral that updates live or aligns in a column uses tabular figures.

**Dashboard section labels are uppercase mono.** Use `section-label`: font-mono, text-heading, weight-medium, leading-heading and tracking-section, with Text-primary on the dark field. A leading Luminous Violet rule uses stripe width, space-sm separation and compact resting bloom. **Filter labels are uppercase mono** at text-label, weight-regular, leading-label and tracking-label in Steel Bright; selected values remain mono data in their natural case. Ordinary micro-labels stay sentence case and untracked; uppercase is structural, not a generic eyebrow above every card.

Scale: display 2rem, panel-metric 2.125rem, metric 1.75rem, panel-title 1.25rem, heading 1.0625rem, body 0.9375rem, data 0.8125rem, label 0.75rem, button-label 0.875rem. Running prose stays near 65 characters wide.

Rendered check, headless Chromium at 1440px on `/`, `/synapse` and `/examples/components` (2026-11-16): the portal title, brand, door names, Card titles and Buttons resolve to Almendra with the font reported loaded; `body` resolves to the sans stack and data text to the mono stack.

| CSS token (prefix `--cortex-`) | Value | Role |
|---|---|---|
| `font-display` | `'Almendra', 'Palatino Linotype', Palatino, Georgia, serif` (`tokens.css:60`) | Titles, buttons, shell navigation, portal |
| `font-sans` | `ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif` (`tokens.css:56`) | Document default, running prose |
| `font-mono` | `ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace` (`tokens.css:57`) | Data, labels, captions, tooltips |
| `text-subhead` | 0.875rem | Subheading size |
| `text-caption` | 0.6875rem | Caption size |
| `ink-prose` | #c9c6dc | Prose ink |
| `ink-quiet` | #e8e6f5 | Quiet ink |
| `stripe-slate` | #4a5470 | Slate stripe |
| `tile-top` / `tile-bottom` | #1c1d26 / #0e0f15 | Tile surface stops |
| `tile-stuck-top` / `tile-stuck-bottom` | #2e1019 / #160a10 | Stuck tile surface stops |
| `tracking-section` | 0.08em | Uppercase mono section labels |
| `tracking-label` | 0.04em | Uppercase mono filter labels |

The display direction uses +0.02em letter spacing for page and section titles, matching the display token in this document. Verify the consuming Foundation styles against this direction before claiming visual alignment.

## Layout

Group by whitespace and alignment first, by a hairline second, by a surface step third. A visible container is the last resort.

Grids are full-bleed and column-driven. Siblings are spaced with flex or grid `gap`, never with per-element margins that collapse or double. Wide content scrolls inside its own container so the page body never scrolls sideways.

Summary precedes detail. The top of a view answers what needs attention, the body answers why.

## Elevation and Depth

Four steps, lighter meaning closer: Void, Background, Surface, Elevated.

**The shadow rule, stated once.** Tonal steps establish depth on Atmospheric regions, which carry no shadow, no frosted glass and no boxed chrome (decision #371). Contained raised surfaces and controls carry a shadow, and only one that is a token: Card, the overview dialog, the status card, the error notice and the default Workspace section take `--cortex-panel-surface` with `--cortex-panel-depth` (`0 18px 40px` at 55% black plus a 1px top highlight; `Surface.css:1`, `OverviewModal.css:5`, `StatusCard.css:11`, `ErrorNotice.css:9`, `Workspace.css:8`); the Well takes the inset `--cortex-panel-well` (`Surface.css:12`); Buttons take `--cortex-portal-depth-rest`, `-ghost`, `-lifted` and `-pressed` (`Button.css`), and form controls take `--cortex-control-depth` or `--cortex-control-inset` (`FormControls.css`). The Atmospheric Workspace section sets `box-shadow: none` (`Workspace.css:14`). Under `prefers-contrast: more` and forced colors the Workspace section, Card, Well, status card, overview dialog and Button drop their shadow (`Workspace.css:23`, `Surface.css:15`, `StatusCard.css:97`, `OverviewModal.css:54`, `Button.css:163`). Resting depth takes these tokens; the lit states are the exception and are declared in the component from its own light colour: Button glows (`Button.css:41-142`), message-row tone stripes (`MessageRow.css:3-4`) and select-box states (`SelectBox.css:4-6`). The one blur behind a surface is the overview dialog scrim, `backdrop-filter` of space-xs (`OverviewModal.css:1`). The raised-panel and button depth was committed by the operator with the Monolithic Portal material and the Board kit (commits ff6e367 and c5121f7; button standard, operator #64199 via decision #415).

**Stacking order.** (A3.) Layers are tokens: `--cortex-layer-page` 0, `-shell` 2, `-sticky` 5, `-scrim` 100, `-overlay` 101, `-popover` 120, `-tooltip` 130, `-skip` 140, `-veil` 1000, and one `--cortex-scrim`. No component sets its own number. Overlays always sit above the shell.

The dashboard adds a **static resting-light layer**: a broad violet atmosphere behind the open chart workspace and local bloom on section rules, chart contours, flows, ranked bars and filter underlines. It is not an elevation shadow behind every panel, card or control. Keep the near-black field visible between lit regions; the screenshot's distant silhouettes and reflected ground are atmosphere references, not required scene assets.

| CSS token (prefix `--cortex-`) | Defined value | Application |
|---|---|---|
| `atmosphere` | Luminous Violet 18%, transparent remainder | Broad radial falloff over Void/Background, behind content |
| `chart-fill` | Intense Violet 32%, transparent remainder | Near-light area/stream fill fading to transparent |
| `chart-fill-far` | Far Sodium 32%, transparent remainder | Consequential series fill only |
| `glow-rest` | Luminous Violet 25%, transparent remainder | Local resting near-light bloom |
| `glow-rest-far` | Far Sodium 25%, transparent remainder | Local resting consequential bloom |
| `chart-layer-opacity` | 0.32 | Numeric chart fill/link opacity consumed by the shared ECharts theme |
| `chart-receded-opacity` | 0.25 | Numeric opacity for supporting marks during focused inspection |
| `glow-size` (existing) | 20px | Maximum local chart bloom blur |
| `glow-compact` (existing) | 10px | Section-rule and filter-underline bloom blur |

These are specified intensity ceilings, not measurements sampled from the screenshot. Colors are defined with `color-mix(in srgb, var(--cortex-...) N%, transparent)` in `foundation/frontend/src/core/theme/tokens.css`. Do not stack duplicate halos to exceed them. Atmosphere uses gradient falloff rather than a full-page blur; marks retain crisp edges. A near-light fill fades within violet to transparent, and a consequential fill within Sodium to transparent. Never interpolate violet into Sodium as a generic gradient.

**Button light (controls).** The Portal button is lit at rest by its jamb and brightens on hover and press, then settles; the only looping light is the opt-in `pulse` prop. Components, Buttons owns the mechanic. The resting dashboard layer above is a separate allowance for plots, section rules and filter underlines, and does not extend to other resting controls.

**Motion and contrast guards.** Resting light is static: no drifting fog, idle pulse, shimmer or looping glow. Under `prefers-reduced-motion: reduce`, suppress chart arrival/redraw animation and glow/atmosphere transitions; keep the static layer or omit it without losing information. Under `prefers-contrast: more` or forced colors, omit decorative atmosphere, translucent fills and halos; retain solid plot contours, labels, control edges, visible focus and non-color state cues. Verify contrast against the final composited background, not just Void: Text-primary/Bloom for headings, Steel Bright for dense labels, Control Edge for control boundaries and the Luminous Violet focus ring remain readable without glow. No new measured-contrast claim is made for the composites.

Highlights brighten toward Text-primary/Bloom while the surrounding falloff carries their own light's hue. Keep illumination below labels and tooltips; blur never changes a mark's quantitative boundary or substitutes for its visible outline.

## Shapes

Radii are near zero. 2px for controls, 3px for overlays, status tags use the Foundation well form. Panels and regions are square.

Uniform generous rounding on every surface is a template signature. Squared regions with a small radius reserved for interactive elements reads as engineered.

## Components

**Panel: two treatments, one component system.** Atmospheric is the default for charts, metrics, analytics, dashboards and ambient information. Use `surface-atmospheric` (transparent): the continuous environment is visible behind the data. A card is never the default chart container. Regions are defined by space-md/space-lg, alignment, section typography and subtle Cold Slate indicators, not opaque rectangles, permanent glowing borders, excessive rounding, shadows outside the shadow rule under Elevation and Depth, or individual boxed chart backgrounds. Transparency changes only the enclosure: keep responsive dimensions, semantic regions, accessibility, loading, error/unavailable states and complete interactions.

Contained uses Surface or Elevated when the task needs an enclosure: dialogs, menus, focused details, forms and configuration. Not every card must be transparent. Contained panels stay square; overlays use radius-md. Text uses Text-primary/Steel Bright, controls retain Control Edge and visible focus, and no contained surface gains a permanent neon frame.

Chart sections expose the shared environment; dialogs, menus and other focused tasks can use contained surfaces.

| CSS token | Value | Role |
|---|---|---|
| `--cortex-surface-atmospheric` | transparent | Default chart/analytics region; no opaque enclosure |
| `--cortex-surface` (existing) | #16161F | Contained work surface |
| `--cortex-surface-elevated` (existing) | #1F1F2B | Foreground controls, menus and details |

**RecessedWell.** One component (`core/components/RecessedWell.tsx`, `.cortex-metric-pill` plus `.cortex-tone--*` in `DataSurfaces.css`), two different things under one name.

Plain or tone mode is the descriptive-text form: category chips, date ranges, KPI captions, operational labels (see Core standards for every showcase page, above, and A14, below). It is always recessed; depth never changes, only tone color and icon vary, and no page may style its own well, pill or chip class for this purpose.

`valueState` mode is the served-state form described under [Ledger and value states](#ledger-and-value-states): `info` and `good` stay recessed, `warning` and `critical` raise the element toward the reader, `missing` goes hollow. Depth is the primary signal in that mode, color and icon are secondary, and the SQL view serves the state and threshold, never the page.

Neither mode is the surface taxonomy just above (Atmospheric, Contained, Elevated) or under Elevation and Depth: those describe container type, not this component.

**Data Card.** Operator #88011: "I APPROVED THE FUCKING CURRENT EXAMPLE SETUP DEMO. MOVE IT TO MY FOUNDATION". The approved Usage-grid card uses the shared translucent panel surface and panel depth, without a resting perimeter border. Its reading uses RecessedWell. The header keeps help and expand icon buttons with their tooltips and visible keyboard focus. The card passes the original open actions through so the chart and detail dialog retain their opening behavior. Forced-colors mode keeps the Foundation boundary.

**Navigation.** The top bar holds the area doors and the page-control tray. The brand toggles one sidebar listing the whole site: the current area first, then Portal and the other areas. The sidebar choice is remembered across pages. Page-wide controls stay in the tray; section controls stay with their section. The area's light identifies navigation state. Doors retain their brand marks, area light and always-visible display names; the current door is raised and lit. Sidebar links use the display face and Steel Bright; hover takes Text-primary and a 2px area-light bar at half strength. The current page mixes its text 35% toward that light, uses a 14% left-to-right wash and the full bar. Group headings are 12px uppercase mono at 0.18em tracking in Steel Bright at 70%. The miniature doors that unfold on hover remain retired. Preserve the approved shell's controls, wording and interaction while its shared harness is formed.

**Controls are never bare text.** (A2.) Unchosen segmented options and off chips sit on the control face with a bevel; chosen and on are raised into Deep Cortex with a violet underline. Native selects show a caret and open a dark list (`color-scheme: dark`, A4). Tick boxes are 16px with a Control Edge. A link styled as a button keeps the button look with no underline.

**Choice tiles.** (A5.) A large pressable key for choosing one of a set, drawn as a small Panels card: no border, a lighter surface raised and lit from above, a display-face name, a plain detail line, and the item's purpose in a recessed well. The mark is the item's artwork or its provider icon, drawn only where the item has one; an item with none shows no mark, never a letter. The name wraps and is never cut short; the name takes the item's identity colour, served with the data: an agent, provider or model takes its provider's seat colour beside the provider icon, and a project takes its project hue (the neutral fallback where it has none). No stripe or swatch is drawn. The detail line (a vendor, a role, a roster count) is plain secondary text, never a chip. The purpose well holds the start of the item's description to two whole lines, clamped on the text so no part of a third line shows, and the tile's tooltip carries the whole text on hover and focus. A short value that carries a tone may still sit in a meta well. Example data is marked once for the whole set, by one warning well beside the dialog or field title, never on each tile. A long set is split into `ChoiceTileGroup`s inside `ChoiceTileSections`: each group is headed by Foundation's section label (the violet stripe and primary ink) with its count and lays its tiles out on Foundation's balanced grid, so no row is left with a lone tile. The groups and their order are served with the data. A short flat set uses `ChoiceTiles`, which scrolls and keeps its grid at natural height, so every row is as tall as the tallest tile. Pages use Foundation `ChoiceTile`, `ChoiceTileGroup`, `ChoiceTileSections` and `ChoiceTiles` rather than writing the tile markup. Off is the raised surface; on is Deep Cortex with a compact violet glow.

**Selection list.** The items an action will go to, shown as raised rows in the same Panels card style as choice tiles: the item's mark (a provider icon), its name in its identity colour, a plain detail line such as the role, and one served note in a recessed well whose tone carries the note's state. When the set can change, each row ends in a quiet remove key with its name in a tooltip. Pages use Foundation `SelectionList` for any "sends to" or "applies to" list rather than a line of names or chips.

**Dialog frame.** A Foundation dialog takes the overview modal's material: the panel surface over its solid ground, the panel depth and radius. A custom-layout dialog opens with Foundation `DialogHeading` (an optional eyebrow, the title, one optional dialog-wide notice, and the close key). Close is a quiet icon key with its name in a tooltip, like the help and expand keys on a Panels card.

**Choosing in steps.** (A5b.) Related choices are numbered step buttons showing the current choice; each opens a dialog of choice tiles and picking one closes it. On first use the next unchosen step opens by itself; any step can be changed later without resetting the others, and Launch stays available whenever nothing is blocked.

**Readiness list.** (A6.) Steps with a mark, a name and a value; the mark carries state by shape and colour: open circle pending, lit violet circle active, filled green circle done, amber triangle warning, red diamond blocked. A launch control sits under its readiness list and is enabled only when nothing is blocked; the same list shows launch progress. Operator pages show state and controls, never commands or shell text; the terminal (A9) shows the launcher's log for each launch, read-only and colour-coded by severity: INFO frost, SUCCESS status OK, WARNING status warning, ERROR status critical bright, VERBOSE mist, with the severity always written out (A6b).

**Selection.** A selected row takes Deep Cortex. Selection is a state of the near space, so it is violet, not Sodium.

**Buttons.** The Monolithic Portal button (operator #64199, decision #415), built in `core/components/Button.tsx` and `Button.css` and replacing the earlier plate-and-shine design. A button is a carved plate: an outer plate (`--cortex-portal-plate`, 2px, 8px radius, `--cortex-portal-depth-rest`; `Button.css:23`), a lit jamb inside it (a 2px border in the variant's light with an inset and an outer glow; `Button.css:41`) and a stone face over that (`--cortex-portal-stone`, a 1px face edge and a bevel; `Button.css:58`). The jamb is lit at rest, so a button's glow is not limited to hover and press; Button light (controls) under Elevation and Depth records this rule for controls.

Variants are primary, secondary, quiet, ghost, consequential and destructive (`Button.tsx:7`), in sizes small 13px, medium 14px and large 16px, with compact (small), icon-only and pending (Loader, `aria-busy`) options. A large button casts a floor reflection under it. The lights are the kit's own channels, not the palette above: primary `portal-violet` (192 132 252, `#C084FC`), consequential `portal-amber` (245 158 11, `#F59E0B`) on an amber-tinted stone, destructive `portal-rose` (244 63 94, `#F43F5E`); labels are `--cortex-portal-ink-control` (`#E4E4E7`), and the icon accents are `#D8B4FE`, `#FCD34D` and `#FDA4AF`. Secondary, quiet and ghost share one treatment: a translucent plate (`--cortex-portal-depth-ghost`), a 1px jamb at 30% and a softer glow (`Button.css:75-80`). Consequential never takes the violet light at any state, per the Two-Light Rule.

Hover and keyboard focus deepen the button (`--cortex-portal-depth-lifted`) and bring the jamb to full strength with a wider glow (`Button.css:113-123`); press tightens the glow and sets `--cortex-portal-depth-pressed` (`Button.css:132`). Hover also raises the button 4px, press seats it down 2px at 98.5% scale and a large button's icon grows, and these three movements exist only under `prefers-reduced-motion: no-preference` (`Button.css:145-158`). Focus is a 2px outline in the variant's light, offset 3px. Disabled drops to 45% opacity with a not-allowed cursor; pending keeps full opacity with a progress cursor. The optional `pulse` prop makes the jamb of a lit variant breathe on a 3.6s loop (`cortex-portal-breath`, `Button.css:140-143`, `151`); no page sets it today, and it is the one looping light in the system. Under `prefers-contrast: more` and forced colors the button is a flat Void face with a 1px CanvasText jamb, dashed when disabled, with no reflection or glow (`Button.css:160-168`). Button labels never wrap.

The stone-face label contrast has not been measured. Do not treat measurements for an earlier button treatment as evidence for the current one.

There is one Consequential button per view at most. If two actions both feel consequential, one of them is not.

**Input.** A recessed face (`--cortex-control-recess`, a Void-to-Background gradient) with a Control Edge boundary and the inset `--cortex-control-inset` shadow, 2px radius, 9px padding (`FormControls.css:1-14`). Focus does not change the face: the border and a 2px outline go Luminous Violet and a short violet glow shows inside and outside (`FormControls.css:15-19`); invalid takes the Critical Bright border and outline; disabled is Mist on Surface with no shadow. Focus is always visible and never removed.

**Table.** Mono cells, tabular figures, hairline row rules on Cold Slate, no zebra striping, no cell borders. State is a severity stripe plus text, never color alone. Dense cells use Steel Bright rather than Steel.

**Chart: data with volume.** Default to the transparent Atmospheric treatment, with the environment visible behind the plot. Recess gridlines in Cold Slate and supporting observations in Steel; use Steel Bright mono for dense axes/legends and Text-primary for foreground values. Ordinary categorical series keep the distinguishable cold palette. Layered opacity, `chart-fill`, crisp Luminous/Bloom emphasis and bounded `glow-rest` establish hierarchy without a glowing rectangular enclosure. Use `chart-fill-far`/`glow-rest-far` only for a consequential revealed series, never an arbitrary provider/model assignment. For non-violet ordinary series, keep their canonical color and crisp geometry rather than washing every series violet.

In Cost by provider, selecting a point opens the corresponding served provider and day in the drill-down; a click on the line or fill between points does not select a point. Foundation `ChartCanvas` uses the clicked series index and category for prepared-series selection.

**Family sizing (built, #3191).** Proportions belong to Foundation's shared chart API, not page CSS. `ChartSizing` accepts `trend`, `composition`, `gauge`, `gaugeRow`, `ranked`, `calendar` and `flow`. `ChartCanvas` accepts optional `sizing` (default `trend`); `ChartPanel` passes its optional `sizing` to the canvas. `ChartDrillProps.sizing` and `DrillLevel.sizing` select the root and drill-level proportions independently. When omitted, the shared `chartSizing` defaults are `areaLine`/`stackedArea` to `trend`, `bars`/`stackedBars` to `ranked`, `rose` to `composition`, and `ringGauge` to `gaugeRow`. A single-gauge presentation can select `gauge` explicitly. The reusable `CartesianChart` selects `trend` for area and `ranked` for bars; `Streamgraph`, `CalendarHeatmap` and `Sankey` explicitly select `trend`, `calendar` and `flow`, respectively.

`ChartCanvas.css` makes the transparent chart region an inline-size query container and binds its `data-sizing` to one height token from `tokens.css`. Each preferred `cqi` height responds to the containing region's inline size, not the viewport: 1cqi is 1% of that size. `clamp()` holds the plot between the token's minimum and maximum as its container narrows or grows. The bounds use the existing `--cortex-gauge-height` (180px), `--cortex-space-xxl` (64px) and `--cortex-space-xl` (40px):

| Variant | Height token | Minimum | Preferred | Maximum | Resolved bounds |
|---|---|---|---|---|---|
| `trend` | `--cortex-chart-trend-height` | gauge-height + space-xxl | 30cqi | gauge-height * 2 | 244..360px |
| `composition` | `--cortex-chart-composition-height` | gauge-height + space-xxl | 65cqi | gauge-height * 2 | 244..360px |
| `gauge` | `--cortex-chart-gauge-height` | gauge-height | 65cqi | gauge-height + space-xxl | 180..244px |
| `gaugeRow` | `--cortex-chart-gauge-row-height` | gauge-height | 35cqi | gauge-height + space-xl | 180..220px |
| `ranked` | `--cortex-chart-ranked-height` | gauge-height + space-xxl | 40cqi | gauge-height * 2 | 244..360px |
| `calendar` | `--cortex-chart-calendar-height` | gauge-height | 22cqi | gauge-height + space-xl | 180..220px |
| `flow` | `--cortex-chart-flow-height` | gauge-height + space-xxl | 40cqi | gauge-height * 2 | 244..360px |

Each row defines `clamp(minimum, preferred, maximum)`; bound names abbreviate the `--cortex-` tokens, with sums and products expressed through CSS `calc()`. These are plot-height bounds, not heights for titles, controls or observations. Broad trend/stream/area and flow fields, composition plots, compact gauges and rows, ranked bars and calendars retain their own proportions within the same Atmospheric treatment. Sizing changes neither the palette nor the Two-Light rule.

The following looks are specified from #61165, not claimed built:

| Family | Token treatment and geometry contract |
|---|---|
| Mirrored streamgraph | Transparent field; layered near-light fills and crisp contours around a visible centerline, with local bloom. Preserve supplied band thickness and time positions; mirroring is layout, not negative data or a second quantity. Direct labels distinguish bands; consequential focus alone earns Sodium. |
| Smoothed area | Cold categorical lines with translucent same-family falloff, or `chart-fill` for a violet series; Luminous/Bloom emphasized contour with `glow-rest`. Consequential focus uses Sodium and its far fill/glow. Smooth only when it preserves values and extrema; show actual observations and missing intervals, never invented measurements. |
| Calendar heatmap | Square cells on the transparent field; Threshold Deep through Shadow/Core/Intense/Luminous/Bloom encode one ordered intensity ramp, with mono date labels and a visible value key. Empty and missing differ from zero. Sodium marks an explicitly revealed consequential cell, not simply the hottest day. |
| Sankey flow | Cold categorical nodes/links remain distinguishable, with translucent same-family flows, crisp lit node edges and mono labels. Near-light contour emphasis and local bloom separate foreground flow from supporting links. Sodium is reserved for a consequential selected path. Supplied widths and connectivity remain quantitative. |
| Ranked bars | Crisp bars over the transparent field, bounded near-light edge bloom, mono names and aligned values. Use the cold palette for categories or a violet ramp for one measure. Sodium identifies the deliberately consequential bar, not automatically the longest bar; glow never extends the encoded length. |
| Underlined-select filter bar | Bucket/provider/model/project labels use filter-label; values use mono data in Text-primary. Void/transparent plate, Control Edge boundary, violet underline and compact `glow-rest`; Luminous focus ring remains distinct. Open choices use the Contained Elevated treatment. Filter selection is near-light, not Sodium. |
| Critical banner | A compact transparent strip with explicit "CRITICAL", event text and a severity glyph. Status-critical-bright retains severity meaning; Far Sodium marks consequential attention and the acknowledge action, not a new critical-status palette. Keep status separate from plotted series. Feed link and acknowledgement use existing controls, readable Text-primary/Steel Bright and visible focus; acknowledgement has no idle glow. |
| Date-range panel | Atmospheric region with mono range summary and filter-label From/To, explicit date inputs and calendar affordances. Inputs keep Surface, Control Edge and Luminous focus; the picker is Contained Elevated. Apply/Clear follow existing primary/quiet controls. Applying a date filter does not itself earn Sodium. |

**Interactive revelation.** Resting plots stay quiet in the shared environment. Hover illuminates the relevant observation within its own light family while supporting data recedes; keyboard focus exposes the same observation. Selection brings a series forward with other data subdued, using near-light emphasis unless it is genuinely consequential. Drilldown opens a Contained foreground detail layer while preserving parent chart/filter context and a clear return path. Dismissal restores that state and focus to the originating mark/control. Support keyboard activation/close, visible focus and equivalent nonvisual data access; do not require color, pointer hover or motion to discover values.

Depth must encode hierarchy, focus or interaction without obscuring values. Keep chart geometry readable in 2D; 3D is justified only where a chart family's data benefits, never as the default way to add depth. Motion uses the existing motion-fast/ease-out tokens, collapses under reduced motion and never loops.

**Implementation acceptance (specified).** #3183 starts with the existing Daily Breakdown harness and a representative chart-heavy Foundation example, not new extraction machinery. Browser screenshots must show desktop and mobile resting, hover, selected, drilldown and unavailable states; verify keyboard/focus return, nonvisual access, reduced-motion/contrast guards and readable labels/axes over the final environment. This documentation and token-definition change is not that runtime proof.

**Result panel.** Sodium Quiet fill with a Sodium label. This is the one place a whole region takes the far light: output, results, a revealed record, the thing you opened the threshold to see.

**Code surface.** Void background with Steel Bright mono. Code recedes rather than glowing.

**Status chip.** Foundation well form, the matching status-deep fill, status text color, plus a shape or glyph so state survives greyscale and color-blind reading.

**Board kit (built, `core/components/`).** The dense operations board is composed from these generic pieces; each knows nothing about the page using it and is shown with every state on the Components page. They were built for the Synapse Watch Board from its design handoff.

| Component | Treatment |
|---|---|
| Card, Well (`Surface`) | Card is the raised translucent panel: no border, the `--cortex-panel-depth` shadow (the shadow rule under Elevation and Depth owns it), a title in the display face (Almendra), an actions slot, optional toolbar and footer, and a body that scrolls while the header stays. Well is the recessed surface (`panel-well`) for inputs, segmented controls and bars of actions. |
| Chip filter bar | Multi-select chips in a Well that scrolls sideways and never wraps. A chip carries a label, an identity swatch and up to three counters. On is Surface Elevated with Bloom text and the control bevel; off is transparent Steel. The last selected chip cannot be turned off. |
| Select box | A 14px tri-state button: empty (recessed), staged (Luminous fill, resting glow), done (Blue Ash fill with a check). The parent owns the state; each state has its own title text. |
| Activity strip | One thin bar per time slot, oldest first. Height carries activity and the tone carries state; a slot with no data is the shortest bar, never a zero. It is an image with a text summary. |
| Status glyph | Glyph, colour and word together, never colour alone: filled circle working or reviewing, triangle stalling, diamond stuck, open circle idle or no signal. Mono label size. |
| Message row | Header line that wraps and never truncates a name, a meta line where only marked items ellipsize, a body clamped to two lines, and a row of approved Foundation Buttons. The attention tone is a Sodium ground with a stripe, the warning tone an amber stripe; the stripe is an inset shadow, not a border. Inline editor and inline armed confirm sit in the row. |
| Batch action bar | A Well holding one primary Button, secondary actions with their counts, an optional picker, housekeeping actions and a legend. A count of zero disables the action. Destructive actions arm on the first click and confirm on the second. |
| Composer | A segmented mode switch, target pills after "to", the mode's own inputs and a small primary Send. Send is disabled with its reason shown while the mode cannot send. |
| Segmented control | Mono labels in a Well; the chosen option is raised. The native radio stays under each label for keyboard and screen reader use. |
| Shell strip | A page may place one row of page-level controls under the site header through `ShellStrip`. An `immersive` page hides the sidebar so a board takes the full width. |

Seat colours (`seat-claude`, `seat-codex`, `seat-gemini`, `seat-grok`) and project hues (`project-*`) are identity only: they name who and where, and never carry status. Every project in the launcher has its own shade, `--cortex-project-<slug>` with the slug lower case and hyphenated. The shades of one launcher section share a hue band (Cortex runs teal to violet to rose, LocalTools amber, PowerShell olive to green), alternating a light and a deep shade so neighbours stay apart; the six original project tokens keep their values. The data names the token (`project_identity` in the MyelinDrite launcher data). A seat or project without its own token takes the neutral fallback. Button labels never wrap.

| Project identity hue (front matter, `--cortex-` prefix in `tokens.css:78-84`) | Value | Project folder that takes it (`board.ts:58-70`) |
|---|---|---|
| `project-myelindrite` | `#9B6BFF` | `myelindrite` |
| `project-cortex-axon` | `#5EE7FF` | `cortex-axon` |
| `project-office-2026` | `#7FD9A8` | `office-2026` |
| `project-cortex-pg-mcp` | `#C4A8FF` | `cortex-pg` |
| `project-cortex-toolbox` | `#A8A5C4` | `cortex-toolbox` |
| `project-threat-analysis` | `#8FB8FF` | `threat-analysis` |
| `project-fallback` | Steel Bright | every other project |

These hues colour chip swatches, overview and message identity, and the top-edge accent of a Card (`Surface.tsx:11`, `ChipFilterBar.tsx:8`, `OverviewModal.tsx:16`, `board.ts:68`).

**Doorway lights are not project hues.** The portal's doors and the shell's project doorways take the `light` each door names in `web/config/site.json` (`portal.doors`): `threshold`, `frost`, `verdant`, `sodium` or `nebula`. Doors may share a light. Each light and its hue rotation of the shared door artwork are defined once, as `--cortex-door-light-*` and `--cortex-door-hue-*` in `foundation/frontend/src/core/theme/tokens.css`. The portal (`Portal.css:3-4`, `39-41`), the shell doorways and shell light (`AppShell.css:13-16`, `32-35`), the backdrop (`Backdrop.css:3`, `11-13`) and the arrival veil (`ArrivalVeil.css:4`, `10-12`) read these tokens and hold no light or angle of their own. The light colours the title, link, focus ring and halo; the rotation moves the artwork's own frame and inner light, so the teal, green and magenta seen inside a door come from the raster, not from a token and not from `project-*`. A new door adds its light and its angle to `tokens.css` and a `data-light` rule to each consumer that needs it. A project's mark outside the shell is `BrandMark` with its `light` (`BrandMark.tsx`, `BrandMark.css`, all five lights): a decorative image with no hover or press state. The Library's product cards put it in the card title and draw the same light as the Card's top accent. Observed gap: `ArrivalVeil.css` has no `nebula` rule, so Telemetry's `nebula` light does not reach its arrival veil, which keeps the default.

**Live boards show live data only.** A board bound to a service renders what that service serves, or a loader, or the failure. It never renders sample, recorded or placeholder values. A field the service does not serve is left off the board, and a control whose write the page cannot make is shown disabled with its reason.

## Do's and Don'ts

**Do** keep each family answering its own question: depth, illumination, information, revelation, state.
**Do** keep interaction states inside their own light family.
**Do** use Core Violet for any violet fill that carries light text.
**Do** use tabular figures wherever numbers align or update.
**Do** stop at four series colors and label directly beyond that.
**Do** verify dense text and control boundaries against APCA, not just the WCAG ratio.
**Do** take a button's light from its variant (violet, amber or rose) and let it brighten on hover and press, as Components, Buttons specifies.

**Don't** put Text on Intense Violet. It is 4.03:1 and it fails.
**Don't** use Luminous Violet as a text color.
**Don't** let a Sodium control hover into the violet family.
**Don't** treat Sodium as a general accent, or as the first chart series.
**Don't** give an interactive control its only boundary from Cold Slate or Blue Ash.
**Don't** mix status and series colors in one visual.
**Don't** use uppercase tracked text as a generic card eyebrow; reserve it for the specified mono section/filter roles.
**Don't** put charts inside opaque cards by default or add permanent glowing rectangular enclosures. Use the Atmospheric treatment; Contained remains available where the task requires it.
**Don't** confuse static environmental/plot light with button feedback. Resting light follows the named layer's intensity and accessibility guards; a button's light is its own and follows Components, Buttons.
**Don't** loop, pulse or drift atmosphere and resting light, or obscure data with blur, texture or perspective. The exceptions are the Button `pulse` prop and one attention card per view (A6f).

## Status

The existing palette and measured contrast pairs remain the color authority. Cinematic Depth with Transparent Data Surfaces is the Foundation-wide direction under #61165/#61171/#61176 and decisions #370/#371. Built under #3183 R1: shared AppShell atmosphere, Atmospheric/Contained Workspace sections, mono section/filter labels and token-driven chart appearance, with streamgraph, calendar, Sankey and Cartesian consumers. The private Visage frontend registry records their contracts and disposable-browser acceptance, including the Daily Breakdown harness. The specified rules above remain the design contract; fixture proof does not establish fleet adoption or persistent runtime uptake.

**Static-host client-log exception.** This repository is a static showcase with no application server, and GitHub Pages does not host a receiving endpoint. `web/site.config.ts` starts the canonical `tslogger` browser beacon to `/api/client-log` in builds without `VITE_SHOWCASE`; the showcase build does not start it. No page builds a site-local receiver. A static host has no receiver, so a browser failure leaves no `pylogger` record there; durable server-side recording starts wherever a server carrying the Visage `/api/client-log` ingestion route serves the pages. Every page must still render its failure state cleanly, survive an HTTP 501 response without breaking controls or looping, and never claim that the failure was logged.

## Navigation and global controls (A11, A12)
- One sidebar lists the whole site: current area first, then Portal and the other areas. The brand shows and hides it; the choice is remembered.
- Page-wide controls go in the top bar's tray at the right, on one row. Section controls stay in their section.

## Synapse board controls (A13)
- View: One list / By project. Threads: newest first by default, order sent to the endpoint.
- Hand-off: Copy unsent · N, Copy selected · N, Copy last N (- / + by five, 5-50). No "Copy new", no "skipped".
- Clicking a message opens: Respond, Whisper; Message Edit; Thread Rename / Delete thread. Every message, every sender. Delete thread needs a reason. Single messages are not deleted.
- Fleet overview (Agent commands): a Select all N button beside the fleet line and in the empty command bar selects every agent shown, so one skill, slash command, MCP reload, whisper or relieve goes to all of them; once all are selected it reads Clear all. The send goes to the endpoint as the list of agent ids.
- Thread rows are three lines at most. Line 1 is all controls: the thread number (e.g. #2905 R3) beside the select box, then project, sender → recipient as Foundation chips (ChipFilterBar chip with swatch), the kind tag, a "response requested" tag, and the time pinned right. Thread number filters the board to that thread, project shows only that project, an agent chip opens that agent. Lines 2-3 are the thread title in bold followed by the body, clamped to two lines. The endpoint sends thread_ref and thread_title separately.
- Advisor is a modal on the Watch board, opened from the Advisor button in the top bar or from Advisor in the sidebar (Esc or × closes). Left: the conversation with the advisor, built from the same parts as Threads, with the same filters, newest/oldest order, copy bar (copy unsent, copy selected, copy last N in steps of five, mark read, clear staged, reset sent), message rows (three lines, chips, expand for Respond/Whisper/Edit/Rename/Delete thread) and composer (the fixed audience "all live advisor seats", kind, topic dropdown, Send to advisor). It shows only messages to or from the advisor, across every project. Right: live advisor seats, Attention and Authority. The Advisor is one global role with no project (task #3599 R4). While no global conversation read is served, the left side shows that named unserved read, above the composer, in place of the filters, order, copy bar and message rows; each card on the right likewise names its unserved or wrongly scoped read. Attach screenshot has no served action and is absent. The separate Synapse Pop-outs advisor view is superseded.
- Agent performance is a coding leaderboard: only coding specialists (builders, maestros, architects, engineers) are ranked. The advisor, doctor, mentor and documentation agents are not ranked. The endpoint does the filtering and ranking; the page shows the rows it gets.
- StatusCardGrid (Foundation): cards share each row and the last row stretches to fill it, so a card is never left alone beside empty space. --cortex-card-min-width is now 11.5rem, so five summary cards fit on one row in a pop-out.
- Row (Foundation, components/Row.css): one look for every list the operator acts on: hue stripe, select box, chip line, two-line body, actions on open; state tags in the Foundation well form; RowBar for select-all and bulk actions; Scope switch for a setting's value at fleet or project scope. Requests, research and settings in the Synapse pop-outs use it.
- Health light (Foundation, same file): each system signal is a tile with a lit light, green runs fine, amber needs a look, red is failing; amber and red pulse.
- System shows only health, services and their controls: an attention banner with the fix (Restart all 3), health lights, and service rows with Restart and Stop on each row plus select-all bulk actions. Task efficiency moved out. The banner, the Restart and Stop controls and the bulk actions are specified and not built in this showcase, whose System rows show state only.
- Task efficiency lives in Tasks (Watch board) under a Tasks | Efficiency switch: one row per project using [Foundation value states](#ledger-and-value-states) where the source serves them. Tasks is in the top bar and the sidebar (Fleet and Tasks added to site.json).
- Settings: every setting is a row; automations show each scope (fleet, project) as a switch tile, unread values as a warning tag, unsaved changes in amber with Reset.
- Palimpsest System is on Foundation: status lights, an alert list, and compact source, collector and core service tiles. An alert or tile opens a Foundation record dialog showing every served field. An alert's dialog holds Acknowledge and Resolve; a service's dialog holds Restart and Stop, which confirm on a second click, plus Log where a log is supplied. Row has critical and info tones.
- Palimpsest Usage differs from the mockup by operator order 79779: the Tool outcomes, Hook activity and Model streams cards are removed (Daily breakdown and Top models by cost cover the streams), and Daily ledger is no longer a card. Daily breakdown and Top models by cost end at their charts; selecting a bar or segment opens no further drill-down. The deck holds nine cards: Daily breakdown, Cost by provider, Top models by cost, Token flow, Usage calendar, Block composition, Agent activity windows, Projects and Claude usage breakdown; the Agent dispatch card is removed by operator order 80701 until palimpsest-v7 #3664 serves real dispatch data, and no card shows an internal harness label. Agent activity windows shows one row per agent with its 5, 30 and 60 minute tool-call and token-per-minute values from `api.agent_activity_by_agent`; Projects labels each bar with the served `project_name`, offers clean names in its project filter while sending the served `project` path, and the Unattributed row's served `unattributed_note` and `unattributed_sources` render as wells under the card's chart and in its pop-out, beside the Other projects remainder row. Claude usage breakdown shows Anthropic's latest captured /usage reading: session and week limits, request windows, approximate shares by MCP server, plugin and skill for every served window, with every served item and contributing row shown, and Anthropic's contributing notes; the shares are approximate and overlap, are never summed, and the card states its capture time and has no drill-down. Usage follows the shared Foundation card-row rule above: Agent activity windows supplies its wide size, and the grid balances all nine cards within the available container width. Usage does not prescribe track counts or stretch the last card to disguise a lone remainder. Cost by provider is an area chart (one line per provider with a priced day, distinct token each, gaps where no cost is served), drawn by the Foundation area-trend harness from the served `usage-cost-by-provider-series` rows as a prepared plot (`local_dates` categories, `provider` series, `cost_usd_series` values) with no page grouping; Token flow is a sankey, still grouped from served rows on the client in one bounded module until the API serves chart-ready nodes and links.
- **Palimpsest Daily breakdown pop-out (task #3629 R2)**: one horizontal bar per served day, every bar carrying its date on the category axis, with the pop-out tall enough to draw all 31 labels of the captured range; each segment in a bar is one provider/source's tracked tokens for that day. The bar tooltip names the segment under the pointer above that day's served rows, marks the hovered row with a pointer glyph and foreground text rather than color alone, and lists the other segments in their supporting tone; values stay as served and a missing value stays "not reported". The pop-out's help line states what a bar and a segment are, in `help.config.json`. The value axis aligns its last label inside the plot, so no axis value is clipped at the pop-out's width. Other drill-downs close one level at a time: Close, the backdrop and Esc return to the chart that was open immediately before, with its served spec intact, and only closing the first level returns to the page; the back control names the previous chart and the footer says Esc goes back. Focus moves into the dialog when it opens through Foundation `useModalLayer`, Tab and Shift+Tab stay inside it at every drill level, each level change moves focus to the new level's dialog, and the final close restores focus to the control that opened it. Until the stacked-bar harness migration in FOUNDATION_HARNESS_MAPPING B7 consumes the served prepared series, the page's ChartCanvas hstack option builder draws this chart, and this paragraph is its contract.
- **One Foundation recessed well (operator orders 79788, 79789, 79792, 79793, 79801, 79802)**: Foundation owns the single recessed-well definition (`.cortex-metric-pill` + `.cortex-tone--*` in `foundation/frontend/src/core/components/DataSurfaces.css`, built on `--cortex-panel-well`, and `foundation/frontend/src/core/components/RecessedWell.tsx`). Every page (Synapse Tasks > Efficiency, Performance leaderboard, and all five Palimpsest areas: Usage, Quotas, Archive, Pipeline, System, plus `DetailModal`) consumes this one Foundation well; no page-local well, pill, or chip styles are permitted under `web/pages/*`. Descriptive text chips (date ranges, pricing coverage, KPI captions, status-strip chips, deck metadata and card notes) sit in labelled Foundation recessed wells with animated icons from `foundation/frontend/src/core/components/icons/` (including `dateRange` and `coverage`, honouring `prefers-reduced-motion`) and tooltips whose wording lives in `help.config.json`. On the Palimpsest Usage deck (operator 86056) the shared date range is shown once at deck level, a card shows its own range only when it differs from the deck's, a card carries at most one distinct qualifier, and the supporting explanation moves into that card's existing `?` dialog; the chips that remain keep the well and icon treatment above. The Usage deck has not yet been changed to this rule: that page edit waits for the operator's yes on 86059 and an assigned owner. Every other page keeps its chips until an order names it. Never use oval pills for descriptive text; status tags conveying state keep status colour inside the Foundation well form (see RecessedWell under Components for the two-mode contract this rule and the ledger `valueState` system share). Coverage text (such as priced vs unpriced model counts) sits in its own well, never appended to date ranges. No bare explanatory sentences sit on the page surface; deck and section explanations live in the deck's `?` help entry.
- Overviews of many like items (adapters, services at a glance) are compact health tiles in a wrapping grid, not full-width rows; the tile is the button that opens detail. Rows are for lists the operator reads and acts on line by line.
- The Watch board has no composer. Every message row, in the stream and in the project lanes, carries a Respond control, and a Steer control in the tray opens the same dialog with no source message. The dialog is a Foundation Dialog titled with the source topic. Its fields are Destination (source project, any served active project, or All projects (@system), with the chosen destination named under it), Correlation (This thread, No correlation (general steering), Another thread chosen from the served topics), Kind, Topic and Message, prefilled `Re #<message_id>: ` for a reply. This thread is offered only in the source message's own project, and @system fixes the kind to steering and puts `@system` alone on the body's first line. Choosing No correlation starts the kind as steering and clears the untouched topic and reply prefix; a destination that cannot reference the thread keeps both and drops only the message reference. The Threads card carries a `?` that names its capture file, routes and the served capture run, service version and completeness of the response on screen. Another thread offers Show threads only when a messages response is supplied for that topic, and is otherwise disabled with the reason; it keeps the draft for the same Respond or Steer control and moves focus to the topic chip. A message holding only the reply prefix or `@system` cannot be prepared. Prepare message shows the exact payload as a labelled showcase action that is not delivered, with Copy payload, Edit message (which returns focus to the message) and Done. Esc closes and returns focus to the control that opened it. Agent commands sits right-aligned at the foot of the Threads card.
- The Advisor composer's topic is a picker of the supplied topics, each labelled with its project, plus a new-topic choice which opens a name field; for a supplied topic, a line under the composer shows "links to", the topic and its last used time. The Advisor composer carries no Show threads control, and the Advisor has no Respond control while its conversation read is unserved. The topics read serves project_path, topic and last_used_at.


## A14: No bare text (operator rule, Nov 18)
Every piece of text on a screen is one of two things:
1. **A control**: looks clickable (Button, Chip, Tile, Select, Row with hover).
2. **An indicator**: carries state through colour, icon, light or shape (StatusPill, HealthLight, coloured metric value, range chip).

Not allowed: free-floating labels, dates, counts or values in plain body colour with no affordance. Examples fixed by this rule: the range readout ("Oct 30 to Nov 12, 2026 · 14 days") becomes a range indicator chip; metric tile values take the semantic colour of what they measure (cost, tokens, events, savings) from `foundation/frontend/src/core/theme/tokens.css`, following the core value-tone mapping above. Page titles and one-line page descriptions are the only exempt prose.

**Text shows in full (operator, Nov 29).** A name, label or meta line on a tile, card or picker is never cut short with an ellipsis. It wraps inside its tile, breaking a long unbroken word only when it has to. The Foundation choice tile, step button, agent tile, fleet card, fleet detail, skill delivery row, watch project row and the compact and mini status card labels follow this rule. The specified exceptions stand: a message row's marked meta items, and a body clamped to a set number of lines with a control that opens it in full.

## A15: Every data card explains its numbers (operator rule, Nov 18)

The card-help contract is recorded in [CARD_INFO.md](CARD_INFO.md). Each page owns a help configuration with an entry per data card. The shared Foundation modal reads the same returned row as the card. Configuration file presence alone does not prove the contract is implemented. Which card, modal, chart, table, button and input harness in this repository's Foundation each page element uses, and the order of wiring them, is in [FOUNDATION_HARNESS_MAPPING.md](FOUNDATION_HARNESS_MAPPING.md). What each page actually uses today, grouped by card, well, table, modal, button and chart with file and line, is in [FOUNDATION_CONFORMANCE_REPORT.md](FOUNDATION_CONFORMANCE_REPORT.md).
Every card, tile, chart panel or row that shows data or a calculated number carries an info button (?) in its header. It opens a dialog that states:
- **Source**: endpoint and the SQL table/columns the value comes from.
- **Calculation**: the exact formula the server applies, written out with the real values currently on screen (e.g. `cost = Σ(input_tokens × input_price + output_tokens × output_price) = ...`).
- **Filters applied**: range, sources, project in effect.
- **Freshness**: when the server last computed it.
The provider returns the result and the operands needed to explain it in the same row. The help configuration owns the formula wording and the modal substitutes returned values without calculating. It leads with a plain-language answer and source, with technical detail closed by default. A missing value is shown as not reported.

**The source dialog is one Foundation component.** Operator #79542 on the flat help dialog: "a whole bunch of text just laid out on a page". Proposal, not yet acknowledged by the operator: every page's ? opens `SourceDialog` (`foundation/frontend/src/core/components/SourceDialog.tsx`, `SourceDialog.css`). It is a contained panel on `--cortex-panel-surface` with `--cortex-panel-depth`, its top edge lit by the route status (status OK for a live route, status warning for a proposed or unwired one). Reading order: the title in the display face with the route status tag; what the card shows as the largest text, with how to read it beside it; the fields as a table of field name (violet badge), meaning and served value (frost mono; `not reported` as a recessed tag only where the sample holds no value); the request (verb tag and path) and SQL view as code blocks in a recessed rail with filters and freshness; the calculation as a formula block edged in Threshold light; known issues as warning rows with a triangle mark and a warning edge; and the footer line in a recessed well. Three tonal steps carry the depth: the panel, the recessed rail and foot, and the void of code and formula blocks. Below 34rem the table becomes stacked field blocks. Escape closes the dialog, Tab stays inside it and focus returns to the opener. No section is hidden by default: the Details-closed rule above is not applied to this dialog because task #3629 R1 keeps every section and every line visible; the operator should confirm whether Details should instead be closed by default.


## A16: Fields are wells, selects are keys (operator, Nov 18)
Text inputs, text areas and the composer are recessed wells: no hairline border, radius md, the control recess gradient and inset shadow. Native selects are raised keys: control face with caret, bevel and depth, lifting on hover with a Threshold underline and pressing in on click. Focus on any of them lights a Threshold edge with a compact glow. Field labels beside them use `.cortex-field-label`, never loose text. The primary action beside a composer (Post, Send) is a full-size primary Button.
Why: the operator's review of the Synapse composer, where flat 1px boxes read as an old forum, not as stone controls.
Implemented: `components/FormControls.css` (appended A16 block). Every page gets it.


## Data boards and task efficiency (operator direction, Nov 19)

The Tasks > Efficiency modal is the reference for comparable data boards across the showcase and Visage. Follow the [ledger and value-state contract](#ledger-and-value-states) for row treatments, alignment and values. Show a label once in the heading instead of repeating it in every cell. When two related values share a column, stack them in the same order as their headings. Keep controls recognizable as controls and use Foundation tokens and shared components.

A board has a visible help control. The page help configuration explains the values, their source, the provider calculation and known limitations. Do not add a progress bar unless its meaning and range are supported by the returned data. Follow [CARD_INFO.md](CARD_INFO.md) for the required shared help modal and source details.

On narrow layouts, keep the values readable and associate each one with its label. Do not rely on color alone. Respect reduced-motion preferences and retain keyboard access to controls.

The React Tasks > Efficiency board renders agent performance records and a help disclosure. The implementation reads the supplied agent performance response and displays missing values as dashes. Its rendered presence does not establish full parity with the approved design or complete provider data. Help text must describe the values actually served.

Foundation's `components/MetricList.css`, imported by `foundation.css`, owns the current row, well, heading and responsive treatments. The React efficiency board defines eight columns; another board can supply a Foundation-owned `--cortex-metric-list-columns` definition suited to its own columns. The current implementation is a showcase reference, not evidence that other boards or the private Visage Foundation have been migrated.


Fleet cards replace status text with the supplied status glyph and elapsed time. The state remains available through an accessible name and tooltip. Working, reviewing, idle, stuck, stalling, and no signal map to the working, reviewing, idle, stalled, attention, and offline glyph artwork respectively; no signal remains labeled as no signal. The Fleet motion control pauses the icon animation in place in React, and the static Watch mockup swaps to the `.still.svg` variants listed in `config/paths.json`; the SVGs honor reduced-motion preferences. The icons come from Foundation's single icon folder (see Icons). The icon represents the configured state and does not infer whether an agent is working.

## Synapse task list and actions (operator direction, Nov 19)

The list and detail header resolve project labels from the served task or projects list. The project label selects the Foundation project tone. Known task states use Foundation glyphs with accessible names and tooltips. The detail header shows lane and milestone only when supplied.

The task list uses task, status, project, owner, and activity columns, with colors that identify status and project. Use the [Foundation value-state treatment](#ledger-and-value-states) for served values. Matching task states and attention indicators use the shared status glyphs, with descriptive labels available to assistive technology and in tooltips. States without a matching glyph remain labeled. The motion control also pauses task glyphs. A status stripe and chevron identify the row and its detail action. Compact indicators flag rework and other attention; the blocker or next-step indicator opens the task. The full blocker and next step, when supplied, appear in the task detail. Do not remove information to reduce the amount of text in the list.

Task actions are buttons, with the action-specific controls and reason in a separate dialog. The Status dialog presents choices as labeled tiles with icons and descriptions. Task context and the reason use recessed surfaces. A missing reason focuses its field and highlights the validation message; typing clears that message. Enter submits and Shift+Enter adds a line. Remove retains a second confirmation. The showcase action changes local session state; it does not call a backend.

`foundation/frontend/src/core/components/TaskBoard.css` holds the task-board and action-dialog treatments and `MetricList.css` holds the shared metric-list treatment. `DataBoard.css` supplies recessed treatment for the Synapse service, request, and research rows, and preserves the compact Fleet card layout with recessed indicators for role, state, activity, and token values. Each retains its status indicators and actions. `web/pages/synapse/config/legacy.strings.json` contains task labels and status choices from the earlier showcase. These local styles and the simulated runtime describe only the showcase. Visage owns the live components, provider data and shared help contract.

## Fleet cards and agent detail

Agent detail groups context-window size, usage, terminal movement and tool activity in a Terminal and context card. The profile and roster share the Compact control for monitored Codex seats. The model picker uses the terminal pane for the selected seat.

Fleet cards keep the compact card layout. The status glyph and elapsed time sit at the upper right; task references and task states use defined indicators. Agent detail uses the same glyphs and recessed indicators for project, role, provider and message metadata. Message bodies remain readable prose. The action bar opens a separate dialog for each agent command. Each dialog lists the agents it goes to in a Foundation `SelectionList`, never as a line of names or as chips, and each row can be removed. Skill, Slash command and MCP reload pick one option from the served `command_options` list as choice tiles; a command whose list is not served shows the named unserved read and cannot be sent. Whisper takes a message. Relieve shows each agent's served relief note (refused, the tasks it holds, or holds no work), requires a reason, and asks for a second press. The showcase sends nothing and says so in the dialog. Shared component treatments originate in Visage Foundation and reach the showcase through synchronization.

Fleet cards display session cost, today's token count and provider-reported context use when trustworthy readings for the seat are available. The context meter marks the reported peak. A missing reading does not become a fabricated value.

In the agent detail's recent thread activity, each message uses aligned indicators for direction and correspondent, message kind, thread message ID, and time. The topic reference, when present, appears with the topic. Highlight incoming and outgoing directions distinctly, with text or a symbol as well as color. The showcase lists loaded thread posts sent by or addressed to the agent, including its broadcasts; it does not present a private-whisper history. Label each thread message ID as a thread-message ID; direct messages use a separate ID namespace and must be labeled separately when added. The topic appears separately above the message body. A topic reference is part of the configured topic; do not claim it is a thread ID or a task unless the source identifies it as one. Preserve the complete message body and provide direction and truncated names to assistive technology. The shared treatment belongs in Foundation.

The Fleet skill dialog offers canonical skill IDs and shows a per-seat delivery result rather than closing on submit. A non-tmux seat is bypassed, not failed. Show pending, dispatched, bypassed and actual error outcomes distinctly, honor reduced motion, and keep the results open until dismissed. A tmux dispatch is not proof the agent received or ran a skill. The showcase animates a labeled delivery preview from configured example capabilities; live Visage must report provider outcomes. Arguments remain a future capability because the current skill-invocation route accepts only agent and skill IDs.

## Watch project scope and fleet status

The project bar selects one project or all projects for the thread view. A visible scope indicator names the current selection and notes when thread filters apply. Project indicators show unread new messages without representing them as a count of new threads. Each project card contains separate Foundation controls for its working or reviewing, stalled or stuck, and idle or no signal agents. Each opens the Fleet modal filtered to that project and status without changing the selected thread project. The thread scope is a glowing status indicator with a gentle pulse that respects reduced motion. The sidebar Fleet entry opens the full fleet. Status counts come from configured or provider-supplied summaries; the page does not calculate new counts for these controls. The operator-facing message indicator is separate from agent status.

Implementation status in the React page (the paragraph above is the specification):

- Implemented: project selection, the scope indicator ("Viewing" and the served project name, or "Viewing all projects", on Plexus and Fleet), and the sidebar Fleet entry opening the unscoped fleet.
- Implemented differently: each project shows one control per `group_counts` entry its roster response serves, labeled with the served `activity_group` and count. Each opens Fleet scoped to that project with the filter on `all`.
- Specified, not implemented: opening Fleet filtered to the chosen status from a project control, the unread-new-message project indicator, and the note that thread filters apply.
- Fleet toolbar: an `all`, `working`, `stalled`, `idle`, `needs a look` radio group (one tab stop, arrow keys move the checked radio), Select all or Clear all over the agents shown (in the toolbar only, without the count and the command-bar control that A13 specifies), All projects when scoped, and Pause motion. The response readers are listed in the [index](INDEX.md#synapse-watch-and-fleet-code).

The Tasks filter calls the resolved status "resolved". Retired and superseded tasks remain distinct statuses and are available in All. Task details support a multi-revision ledger and a collapsed status-history disclosure. The configuration contains operational data and requires review before publication.

## Icons (operator direction, Nov 21)

All icons live in one Foundation folder, `foundation/frontend/src/core/components/icons/`, and every page and component imports them from there. Nothing else holds icon artwork.

- `VisageIcons.tsx` exports `StatusIcon` (working, reviewing, idle, stalled, attention, queued, starting, offline, paused, completed, rework, blocked), `UtilityIcon` (32 role and utility icons, among them one per Synapse agent role: `exhibition` for presentation seats and `behavior` for behavioural repair seats join the existing role icons) and `ProviderIcon` (16 provider symbols). `status/`, `utility/` and `providers/` hold the same artwork as standalone SVG files. Every status icon and the `heartbeat` and `moving` utility icons also have a `.still.svg` variant with the animation stopped. `config/paths.json` points the static mockups at these files.
- Icon colour is a Divergent Cortex token. Each icon writes `var(--cortex-*, <token hex>)`: inline it follows `theme/tokens.css`, and loaded as `<img src>` it falls back to the token's hex. Status icons use the status family (`status-ok`, `status-warning`, `status-critical`, `status-critical-bright`), with reviewing and starting in `data-frost`, queued and paused in the threshold violets, idle in `steel` and offline in `control-edge`. Rework and for-you take `far-sodium` because they mark what needs the operator. Role and reference icons take the threshold violets, `data-frost` or `steel-bright`. Claude, Codex, Gemini and Grok take their seat tokens; the other provider symbols keep their own colours until tokens exist for them. The full mapping is in the folder's README.
- Use an icon in place of a word wherever its meaning is clear. The tooltip and accessible name carry the word, and colour is never the only signal. Identity text (task IDs, agent and project names), descriptions, error details and action names stay as text.
- Status motion stops under `prefers-reduced-motion` and pauses under the page's motion control. A standalone SVG file carries its own motion CSS, because an `<img>` cannot read the page's stylesheet. Icons rendered inline from `VisageIcons.tsx` are required to take their motion from one shared stylesheet in the icons folder, `visage-icons.css`, not from a `<style>` block inside each icon (see One definition per treatment). `visage-icons.css` contains the shared animation rules and keyframes, and `VisageIcons.tsx` imports it.
- The provider symbols are derived from an operator-supplied sample and are not authenticated official marks. Replace them with verified, licensed artwork before presenting them as official branding.

The folder was consolidated from `animated-icons/visage-icon-set-attempt-4`, which already contained every icon from attempts 0 to 3. The earlier attempts and their zips are archived in `.archive/`.

## Telemetry

Operator (92168): "it should be all visualizations, and then where you drill down for the numbers. I don't want the numbers on the page. I want the visualizations, and then the numbers to drill down."

Operator (92169): "Historical charts are good. I like historical charts for this kind of system for the telemetry page."

At the illustrated desktop width, CPU and VRAM split the first row equally. RAM, disk and network share the second row. Each row uses a Foundation balanced grid to reflow at narrower widths. Overview and GPU use transparent chart cards with reduced card padding and plot insets. High-contrast displays retain the card surface. Overview charts grow with viewport height up to 260px, while GPU charts keep the 180 to 204px compact size. Expanded charts use the regular trend size and insets.

Overview places its page header above its cards. Every Telemetry area except Network, Overview included, shows the status strip above its header.

The VRAM card's Open GPU action navigates to the GPU page and lets visitors return with Back. The GPU page groups its history charts by engines, thermal and power, and VRAM and interconnect: twelve for an NVIDIA device and seven for an AMD device. Each chart opens its own history and served details. The Overview CPU card opens the CPU page. A CPU history chart there opens its expanded history with the CPU help entry, and the core bar cards open the per-core rows. The GPU core utilization detail holds the GPU specifications.

The chart cards retain their served series and axes. Legends and hover values appear in the expanded plots, alongside the related figures and tables. A missing series stays in the chart's missing state.

## Engram

Engram is one door, lit `threshold`, holding eight pages. It draws them with Foundation components and tokens:

- Pages are full-width consoles of sections and tables. A record's detail opens in a Foundation `Dialog`.
- Headline figures are `FigureCard`s. Audit findings and pipeline stage groups are `VerdictCard`s, which lead with the served state and an answer word. Connections between two statements are `ConnectionCard`s.
- A served figure's colour and mark come from its served state.
- Settings use `SettingCell` and `SettingGroup` for runtime values and Foundation form controls elsewhere.

No operator approval or rejection of the Engram pages is recorded here; rendered appearance is not established by this description.

## Library technical reference

The technical reference of a product article (`web/pages/library/workspace/FlowReference.tsx`, model from `flowReference.js`) composes Foundation `Card`, `Pill` and `SectionHeader`. The operator rejected the earlier form, every chart note printed down one narrow column (Dec 22): "It almost looks like we're supposed to be showing a conversation, but it doesn't read that way at all. Just a bunch of text on the screen." A reader follows the flow stage by stage, in cards:

- An Overview card, one card per flow domain (a stage), then a Scenarios card.
- A stage card takes its domain's tone as accent and reads in this order: the one-sentence introduction, step cards in run order, engineering decisions as cards with the elevated heading, then the longer account and its titled parts as cards. A stage with more than one group heads each with a `SectionHeader`.
- A step card carries its number and a sentence-case title. A gate shows a `Decision` pill and each answer as a pill linking to the step it leads to. A parallel split reads "In parallel".
- Step cards fill rows of at least 22rem per card (three or four at desktop width) and stack when narrow. Each card is as tall as its words.
- Running text holds 90ch, wider than the 65-character figure under [Typography](#typography); no operator ruling covers the difference. Tables keep whole words and scroll sideways.
- Subtitle lines that are a stored state or a code identifier, and `Implementation terminology` sections, are not shown. Authored prose keeps the config's words.

A publication article that includes a flow domain draws the same stage card under its section heading, with card headings at level 3.

Observed departures, none of them approved design:

- `SectionHeader` always renders `h2`, so group headings do not sit below their stage heading in the document outline. The heading level belongs to Visage Foundation.
- `.cortex-card__title` sets the `font` shorthand, which re-enables Almendra ligatures in card titles against [Typography](#typography). The fix belongs to Visage Foundation.
- `web/pages/library/workspace/LibraryWorkspace.css` sets gap, margin, type, color, padding and border for the reference and publication prose, page-owned appearance that [Page code carries no appearance](#cinematic-depth-with-transparent-data-surfaces-specified) does not allow and no approved exception lists.

No operator approval of the Library pages is recorded here.

## Walkthrough timing recorder

Operator (98919): "Add a local authoring mode to the existing guided walkthrough that allows me to manually perform the walkthrough and record its timing." and "Keep the recording controls local to the authoring environment."

The recorder is an authoring-only panel on the Synapse walkthrough, fixed in the bottom inline-start corner, composed of a Foundation `Card`, `Button` and `RecessedWell`. It shows the step counter and title, the elapsed time, the recorded list with the current step marked, and its controls along the foot. Visitors never see it. `web/pages/synapse/README.md` describes its use.

## Desktop dashboard composition

Operator (97930, 97931): "fit the entire Axon dashboard within one desktop viewport ... Do not remove charts, statistics, tables, functionality or information." He called it "a layout refinement" and set the rule for dashboards in general.

A dashboard page fits one desktop viewport, 1440 by 900 and 1920 by 1080, with no page-level vertical scrollbar. The rules, in the order to apply them:

- Nothing is removed to make it fit. Every chart, figure, table, control and piece of information present before is present after; only size, padding and arrangement change.
- Related panels sit side by side. The title and its fact wells share one row, and card groups use the Foundation balanced grid rather than stacking every component in one column.
- Charts are compact. The Telemetry precedent is 180 to 204px on the GPU page and up to 260px on Overview. Metric cards and fact wells stay at their compact size, and card and page padding take the reduced step.
- Tables and ledgers scroll inside their own bounded container, with the header held in view. A table that fills the height its section leaves scrolls its rows there, and the page does not scroll.
- The rules apply from 1024px up. Below that width the panels stack and the page scrolls as it always has.

Foundation supplies the pieces. `WorkspaceFrame fit` holds the frame to the shell's height, `Page data-fit` and `PageSection data-fit` let the section take the remaining height, `cortex-page-row` with `data-flex="main"` and `data-flex="strip"` places the header beside its fact wells, and `ServedTable fill` makes the table scroll within its section. A side column that keeps its width as the page widens takes `data-flex="rail"` (22rem, shrinking on a narrow page); the Library's system diagram sits in one. Pages set no padding, gap or height of their own. Axon Operations is the first dashboard built this way: the header and the three fact wells share one row, and the 81-row Operation journal scrolls inside its own container with its All, Applied and Refused filter and help button unchanged.
