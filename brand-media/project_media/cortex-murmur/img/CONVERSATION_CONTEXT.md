# Murmur redesign conversation context

This note captures the reasoning that led to the handoff. Read it alongside `DESIGN.md`; it explains what is deliberate, what already works, and what must not be casually redesigned away.

## Why this package exists

Murmur is an existing Linux dictation app that needs a focused revision after its UI became cluttered and partially broken. The goal is not a replacement application or a generic dashboard. The goal is to preserve Murmur's useful working behavior while making its hierarchy, controls, and Ubuntu presence clearer.

The user will hand this package to a separate Codex CLI instance to inspect and change the actual project. No source code was supplied in this conversation and no source code was changed here.

## What exists today

The current app already has meaningful pieces:

- A Murmur wordmark, deep black/navy visual base, cyan signal/wave motif, and compact technical type.
- A microphone state indicator at the left of the capture controls and in the Ubuntu panel. It changes state: green when ready, red while listening, yellow/amber while processing, and other icons as necessary.
- `R CTRL` is the hold-to-dictate hotkey.
- While idle, the central surface prompts the user to hold the hotkey.
- While the user speaks, the incoming dictated text replaces the microphone/prompt in that same central surface.
- When a capture completes, its text stays briefly, displays a countdown such as `Clearing in 4s`, offers `Keep`, and then returns to the ready microphone state.
- A History view already stores dictations and currently offers restore/copy behavior.
- A secondary model can rework a transcript. The existing action is called `FUSE`; its useful purpose is to reform a fragmented dictation into clearer language.
- Settings already exist but are currently cramped in a single scrollable panel.

## The important correction made during design

An early mockup gave the microphone a large permanent panel and made the transcript tiny. The user correctly rejected that hierarchy.

The right interpretation is not "a giant microphone setup." The large central capture region is a **stateful stage**:

1. **Ready:** Murmur shows its microphone/listening prompt.
2. **Listening:** live words replace that idle state in-place.
3. **Complete:** text remains briefly so the user can keep it before the automatic clear.
4. **Ready again:** the microphone returns for the next thought.

This behavior is central to the redesign. Do not replace it with a permanently visible giant mic or a tiny transcript field.

## Agreed architecture

### 1. Ubuntu panel indicator and capture popover

Murmur is best treated as a panel-resident utility. The existing small panel microphone is not a generic app icon: it is an active state indicator. Preserve and clarify it.

Clicking the indicator should open a compact capture popover/drop-down. The capture popover must be basic and fast:

- current microphone state
- `R CTRL` hotkey reminder
- live capture surface
- completed-capture `Keep`/countdown decision
- explicit `History` and `Settings` controls

The popover should not be a full editor and should not carry composition, Fuse, model management, or send complexity.

### 2. History becomes the reconstruction workbench

This is the major new product decision.

History should not merely list old dictations. It is the place for recovering a coherent thought from several fragments. The user should be able to:

1. Select multiple prior dictations in order.
2. Combine copies of them into an editable working draft.
3. Choose the secondary model.
4. Run `Fuse selected` to clean/reconstruct the combined text.
5. Review the result.
6. Copy it, save it as a new derived history item, or send it.

The source entries must remain immutable. Fused output is a new derived record, with provenance linking it to source entry IDs, timestamps, selected order, and the model/revision settings used. A user must be able to get back to the raw dictations.

This separation keeps the popover fast and gives the complex work enough screen real estate to be understandable.

### 3. Settings deserve their own window

Settings should open as a resizable dedicated window, not a narrow scrolling pane attached to capture.

The agreed categories are:

- Capture
- Transcription
- Sending
- Revision
- Appearance
- Advanced

Move long-form context, vocabulary, model selection, profanity handling, auto-send, auto-clear, and similar configuration into these sections. The active capture popover can show a tiny status summary when useful, but not the full controls.

## Visual direction

Murmur already has an identity worth keeping: deep black/navy surfaces, cyan signal edges, faint radial listening/wave graphics, and a custom Murmur wordmark. The revision should make this identity easier to use, not repaint it.

Key rules:

- Buttons and important controls are currently too faded/dark. Replace the ambiguous controls with high-contrast labels and clear icon-plus-label actions.
- SVG icon artwork must have a transparent background. Use the provided assets in `assets/icons/`; color them through the UI state rather than exporting separate opaque button images.
- Cyan is for focus and available interaction. Bright cyan is for the one primary action in a given context.
- Green/red/amber remain semantic status colors, not decorative accents.
- Wave/ripple graphics are low-opacity atmosphere behind live text. They must never make text hard to read.
- Keep the UI quiet and instrument-like. Avoid generic SaaS dashboards, white forms, excessive bloom, purple gradients, mystery icons, and rounded-card clutter.

## What is deliberately not prescribed

The coding agent must inspect the actual project before deciding technical details. This package does not dictate:

- the existing GUI framework or whether the current Ubuntu indicator uses AppIndicator, StatusNotifier, a tray API, or a custom integration;
- the exact safe implementation for an anchored panel popover on the user's Ubuntu/GNOME/Wayland setup;
- the current send destination or transport behavior;
- whether historical audio exists. Do not invent playback or recording features without confirming the current application supports them.

Reuse existing state events, history storage, send logic, and secondary-model logic whenever possible. The UI should be reshaped around real behavior rather than simulated around a mockup.

## Reference map

- `DESIGN.md` is the normative implementation/design contract.
- `CODEX_IMPLEMENTATION_BRIEF.md` is the direct instruction set for the coding agent.
- `references/target/01-panel-capture-states.png` shows the popover state sequence.
- `references/target/02-history-workbench.png` shows the intended two-pane History workbench.
- `references/target/03-settings-window.png` shows the dedicated settings model.
- `references/current/` contains screenshots of the original UI and current working state behavior.

## Short instruction to the coding agent

Inspect first. Preserve the working microphone state machine. Keep capture simple in the Ubuntu-panel popover. Move reconstruction, secondary-model refinement, and sending into the History workbench. Move configuration into a dedicated settings window. Keep originals intact, make controls readable, and use the provided transparent SVG assets.
