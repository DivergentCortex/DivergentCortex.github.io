# Icons

The one home for Divergent Cortex icons. Every page and component imports them from here.

| Path | Contents |
|---|---|
| `VisageIcons.tsx` | `StatusIcon`, `UtilityIcon` and `ProviderIcon` for React, with an optional size (default 16px) and an elapsed time on `StatusIcon` |
| `visage-icons.css` | The inline icons' animations, sizing, the provider badge and the reduced-motion guard |
| `status/` | 12 animated status icons (working, reviewing, idle, stalled, attention, queued, starting, offline, paused, completed, rework, blocked), each with a `.still.svg` variant that stops the animation |
| `utility/` | 30 role and utility icons, plus still variants of `heartbeat`, `moving`, `dateRange` and `coverage` |
| `providers/` | 16 provider symbols |

React imports from `foundation/frontend/src/core/components/icons/VisageIcons`. The static mockups reach the SVG files through `config/paths.json`.

## Colour

Each icon's colour is a Divergent Cortex token written as `var(--cortex-*, <token hex>)`. Inline, the icon follows `theme/tokens.css`; loaded as `<img src>`, it falls back to the token's hex.

- Status: working and completed `status-ok`; attention `status-warning`; blocked `status-critical`; stalled `status-critical-bright`; reviewing and starting `data-frost`; queued `threshold-luminous`; paused `threshold-bloom`; idle `steel`; offline `control-edge`; rework `far-sodium`.
- Utility: roles and threads take the threshold violets or `data-frost`; for you takes `far-sodium` (operator attention); priority and review attempts `status-warning`; blocker `status-critical`; static `status-critical-bright`; complete `status-ok`; evidence and sync `series-3`; reference icons `steel-bright`; no capture `control-edge`.
- Providers: Claude, Codex, Gemini and Grok take their seat tokens (`seat-claude`, `seat-codex`, `seat-gemini`, `seat-grok`). The other provider symbols keep their own colours; no token exists for them.

## Rules

- Use an icon in place of a word wherever its meaning is clear. The tooltip and accessible name carry the word; colour is never the only signal.
- Inline icons take their animations from `visage-icons.css`; standalone SVG files carry their motion CSS inside each SVG. Status motion stops under `prefers-reduced-motion`. A page's motion control pauses it.
- The provider symbols are derived from an operator-supplied sample and are not authenticated official marks. Replace them with verified, licensed artwork before presenting them as official branding.

## History

Consolidated on 2026-11-21 from `animated-icons/visage-icon-set-attempt-4`, which contained every icon from attempts 0 to 3. The status still variants were regenerated from attempt 4's artwork; the older attempt 0 stills used the earlier design. The earlier attempts, their zips and attempt 4's static gallery are archived in `.archive/`.
