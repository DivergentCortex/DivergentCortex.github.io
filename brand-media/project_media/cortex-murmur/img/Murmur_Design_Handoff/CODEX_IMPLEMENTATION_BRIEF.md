# Murmur redesign implementation brief

Read `DESIGN.md` and inspect every file under `references/` before changing the application.

This is a revision of an existing, partially broken Linux dictation app. Preserve working capture, tray/panel integration, history persistence, and model behavior unless a specific implementation constraint requires a change. Do not replace the application with a generic dashboard or a new framework merely to reach the visual target.

## Work order

1. Inspect the existing project and identify the UI framework, the current panel/tray indicator, microphone state events, history storage, Send behavior, and secondary-model/Fuse path.
2. State the smallest viable implementation plan before editing. Call out platform constraints for Ubuntu/GNOME/Wayland panel popovers if they matter.
3. Implement the panel-resident capture view first. Wire its visual states to existing state events; do not invent a second state machine.
4. Implement the dedicated History workbench. Keep the original history list and extend it non-destructively with selection, combined drafts, secondary-model refinement, save-as-new, and send.
5. Move configuration out of the popover into a dedicated Settings window with the section model in `DESIGN.md`.
6. Replace faded and ambiguous controls with the supplied transparent SVG icons plus visible text labels.
7. Run the app and verify the acceptance criteria in `DESIGN.md`. Report any behavior that could not be verified locally.

## Non-negotiable constraints

- The green/red/amber microphone states already convey real state. Keep them.
- The capture popover must remain simple: current capture, state, hotkey, History, Settings, and keep/clear decision only.
- History is the reconstruction workspace. Fusing or combining entries must never overwrite source dictations.
- Keep all raw and derived transcript provenance: source entry IDs, timestamps, selected order, model, and revision settings.
- Use relative paths to `assets/icons/` and preserve their transparent backgrounds.
- Use the target images for hierarchy and readability, not as pixel-perfect fake screenshots.
- Do not introduce icon-only buttons where a labeled action is available.

## Definition of done

The four sections in the `Implementation Acceptance Criteria` in `DESIGN.md` are the required final test checklist. Show before/after screenshots for the panel popover, History workbench, and Settings window in the implementation report.
