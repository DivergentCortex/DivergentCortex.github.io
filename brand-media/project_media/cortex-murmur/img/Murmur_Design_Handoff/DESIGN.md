---
version: "alpha"
name: "Murmur"
description: "A Linux panel-resident dictation instrument. Murmur captures a thought, shows it truthfully, and provides a separate workbench for recovering meaning from fragmented dictations."
colors:
  primary: "#18D8E5"
  primary-strong: "#36E9F4"
  background: "#080B0D"
  surface: "#101722"
  surface-raised: "#151E2B"
  text: "#F0F5F7"
  text-muted: "#9AA8B8"
  text-faint: "#758599"
  ready: "#52C879"
  listening: "#FF5555"
  processing: "#F7B84B"
  danger: "#FF5555"
typography:
  ui:
    fontFamily: "JetBrains Mono, IBM Plex Mono, monospace"
    fontSize: "0.875rem"
    fontWeight: "500"
    lineHeight: "1.45"
  label:
    fontFamily: "JetBrains Mono, IBM Plex Mono, monospace"
    fontSize: "0.6875rem"
    fontWeight: "700"
    lineHeight: "1.3"
    letterSpacing: "0.12em"
  body:
    fontFamily: "JetBrains Mono, IBM Plex Mono, monospace"
    fontSize: "1rem"
    fontWeight: "400"
    lineHeight: "1.5"
  transcript:
    fontFamily: "JetBrains Mono, IBM Plex Mono, monospace"
    fontSize: "1.125rem"
    fontWeight: "400"
    lineHeight: "1.55"
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.background}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-strong}"
    textColor: "{colors.background}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
    height: "40px"
  button-danger:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.danger}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
    height: "40px"
  icon-button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.sm}"
    size: "40px"
  panel:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "{spacing.lg}"
  status-ready:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ready}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
  status-listening:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.listening}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
  status-processing:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.processing}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
  text-muted:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-muted}"
    typography: "{typography.ui}"
  text-faint:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-faint}"
    typography: "{typography.label}"
---

## Overview

Murmur is a quiet dictation instrument that lives in the Ubuntu panel. It is not a permanent mini-dashboard and it is not a text editor pretending to be a recorder.

The interaction has two distinct places:

- The **panel popover** captures one thought quickly and truthfully.
- The **History workbench** is where several fragments can be recovered, combined, refined by a secondary model, reviewed, and sent.

The small microphone indicator already has meaningful states. Preserve that behavior and make it the truthful source of the app's state at a glance.

Use the target references in `references/target/` as the visual authority. The files under `references/current/` document the existing product and its working behavior; they are not the layout target.

## Colors

Murmur is almost black first, cyan second, and color-status third. Cyan is for affordance and focus, never for every surface.

- **Background** is deep near-black. Do not use pure black or large empty gray fields.
- **Surface** is blue-black, visibly distinct from the background without looking like a card-heavy dashboard.
- **Primary cyan** is the interaction edge: focused fields, selected history items, enabled navigation, and the one primary completion action in a view.
- **Ready green**, **listening red**, and **processing amber** are reserved semantic states. Never use them decoratively.
- Normal text must be bright enough to read. Muted text is explanatory only, not a substitute for a label.

Use a thin cyan edge and restrained low-radius glow for active states. Avoid bloom, glass, heavy gradients, and decorative neon.

## Typography

Use the existing monospaced technical voice if the application already loads one. Otherwise use the typography tokens above. Do not recreate the MURMUR wordmark as ordinary text: retain the existing wordmark asset or use the supplied visual references.

Labels may use restrained uppercase tracking. Action labels, control labels, and transcript text must use normal readable case. Never make an important control decipherable only from a tiny glyph.

## Layout

### Ubuntu panel and capture popover

Murmur remains panel-resident. Its panel icon is the compact microphone state indicator:

| State | Indicator | Meaning |
| --- | --- | --- |
| Ready | green microphone | Hotkey can begin capture. |
| Listening | red microphone | Audio is actively being captured. |
| Processing | amber signal/wave icon | Murmur or the secondary model is working. |
| Error/unavailable | muted red microphone | Capture cannot proceed; surface a human-readable reason on click. |

Clicking the panel indicator opens an anchored popover. If the target desktop environment cannot offer a true anchored popover safely, use a small borderless window positioned beneath the indicator; do not reintroduce the old permanent main window just to satisfy the layout.

The popover contains only:

1. The Murmur wordmark.
2. Current state and hotkey (`R CTRL`).
3. `History` and `Settings` controls with icon plus text.
4. The live capture surface.
5. A visible `Keep` decision with the clear countdown after capture completes.

It does **not** contain model selectors, manual composition, Fuse, Send, revision controls, or an array of unlabeled utility icons.

### Live capture surface

This is a single stateful region, not a permanent giant microphone panel.

| Moment | What the region shows |
| --- | --- |
| Ready | Faint listening circles/wave and `Hold Right Ctrl to dictate.` |
| Listening | Incoming dictated words replace the idle microphone/prompt in the same region. Keep the waveform alive behind the words, at low opacity. |
| Complete | The final words remain briefly. Show `Clearing in 4s` in amber and an explicit `Keep` button. |
| Cleared/sent | Return to the ready state and green microphone indicator. |

The live text must be the most readable thing in the listening state. Background signal artwork must never compete with it.

### History workbench

The History window is a full, resizable working surface. Use a two-pane layout:

- **Left: Recent dictations.** Search, date grouping, checkbox selection, time, readable excerpt, and per-item `Restore` and `Copy` actions.
- **Right: Compose from history.** Selected-entry chips, an editable `Combined draft`, a secondary-model selector, `Fuse selected`, review state, and `Copy`, `Save as new`, and `Send` actions.

Selecting multiple entries constructs a draft from copies of their text. Fusing/refining never overwrites the original entries. Preserve source entry IDs, timestamps, selected order, model used, and revision settings in the new derived draft/history record. The user must be able to return to the raw selections.

### Settings window

Settings open in their own resizable window. Use a persistent labeled left navigation with these groups:

- Capture
- Transcription
- Sending
- Revision
- Appearance
- Advanced

Each pane owns a coherent set of settings. Keep the short note `Changes apply to the next dictation.` in the header. Long text areas, model selectors, and dangerous settings belong here, not in the popover.

## Elevation & Depth

Murmur uses separation through subtle surface values, 1px borders, and small ambient cyan light only around active controls. It should feel like a dark instrument panel with a signal moving through it, not like floating glass cards.

- Base surfaces: no shadow.
- Popover/window: thin border plus a soft black outer shadow.
- Focused controls: cyan border and a very low-opacity cyan outer glow.
- Active listening: red appears in the microphone/state icon; do not flood the panel red.

## Shapes

Use the `rounded` scale. Buttons and fields are compact rectangles with 6px corners. Cards and panels use 10px corners. Only status chips and hotkey chips are pill-shaped.

Use 24px SVG symbols within 40px minimum interactive targets. All SVG icon files are transparent and live in `assets/icons/`.

## Components

### Buttons and icons

All visible actions need either a text label or an icon plus a text label. The old dark, faded icon-only controls are removed from the primary flow.

- **Primary:** one per view. `Send` in the History workbench is primary; `Fuse selected` is the primary transformation action inside its revision strip.
- **Secondary:** `History`, `Settings`, `Restore`, `Copy`, `Save as new`, `Keep`, and `Test revision` use cyan outline styling.
- **Danger:** only close/clear/destructive actions. Do not color ordinary actions red.
- **Icon buttons:** use only for standard window close or compact context actions with an accessible name and tooltip.

Use the supplied transparent SVG assets by semantic name. Recolor through currentColor or CSS variables where the framework permits, but do not add opaque backing rectangles to the artwork itself.

### History actions

`Restore` returns text to an editable draft without deleting history. `Copy` copies text. `Fuse selected` runs the selected, ordered drafts through the configured secondary model. `Save as new` persists the resulting draft as a new derived item. `Send` dispatches only the reviewed draft; it must not silently alter the source entries.

### Accessibility and input

- All controls have keyboard focus states and accessible names.
- The panel state is exposed to assistive technology as a concise live status.
- Never communicate state by color alone; icon and text must agree with color.
- Preserve the existing `R CTRL` hotkey behavior unless the code inspection proves a deliberate change is required.

## Do's and Don'ts

### Do

- Keep the current microphone state machine and its green/red/amber meaning.
- Make the panel popover fast, quiet, and limited to capture.
- Make the History window the place for reconstruction, revision, and send decisions.
- Preserve original dictations and create derived records for fused/refined output.
- Use explicit labels beside icons, high-contrast text, and transparent SVG assets.
- Retain Murmur's cyan waveform/listening motif as low-opacity atmosphere.

### Don't

- Do not turn the panel popover into a full editor or settings form.
- Do not bring back faded, unlabeled action icons.
- Do not put `Fuse` or `Send` in an empty capture state.
- Do not overwrite source dictations when revising, combining, or resending.
- Do not make a permanent giant microphone compete with live text.
- Do not introduce generic white forms, purple gradients, rounded dashboard tiles, or unrelated iconography.

## Reference Assets

### Target visuals

1. `references/target/01-panel-capture-states.png` — panel indicator and ready/listening/complete popover behavior.
2. `references/target/02-history-workbench.png` — selected messages become an editable combined draft; revision and send occur here.
3. `references/target/03-settings-window.png` — separate settings window and navigation model.

### Current behavior references

- `references/current/capture-complete.png`
- `references/current/history-current.png`
- `references/current/settings-current.png`
- `references/current/ubuntu-panel-current.png`
- `references/current/mic-ready-current.png`

## Implementation Acceptance Criteria

1. Existing microphone state transitions still work and appear in the Ubuntu panel indicator.
2. The primary panel click opens the compact capture popover, not the legacy persistent main window.
3. The popover supports ready, listening, and complete/keep states and contains no compose/revision/send controls.
4. History supports selecting multiple entries, combining them in a draft, choosing a secondary model, fusing the selection, reviewing output, saving a derived record, copying, and sending.
5. A fuse/revision operation preserves originals and records source provenance.
6. Settings open in a dedicated resizable window and use the stated sections.
7. All primary controls use readable text labels, high contrast, keyboard focus, and the supplied transparent SVGs.
8. The visual result materially matches the target references without replacing Murmur's current identity.
