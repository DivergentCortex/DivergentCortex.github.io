# Pop-outs (handoff_08)

Mockup: `mockup/Synapse Pop-outs.dc.html`. Six pop-outs over the Watch board, built in Foundation's own class names and stylesheets (`core/components/*.css`). Source data: `docs/synapse_old/*.png` and `uploads/flight-deck-screens/*`.

| Pop-out | Foundation parts used | From the old page |
|---|---|---|
| Advisor | OverviewModal shell, MessageRow, FactWell, Card, Feed, Toggle, Textarea/Composer | Advisor + Conversation window |
| Roadmap | FactWell + Meter, Table, Card, Feed, Button | Roadmap & Sessions |
| Agent performance | StatusCard/StatusCardGrid, Table, Meter, Pill | Agent Performance |
| System | FactWell + Meter, OverviewCard, SelectBox, StatusGlyph, Table, Button | System & Telemetry |
| Settings | segmented RadioGroup, Table, Toggle, Textarea, Input, Feed | Control Center |
| Requests & research | MessageRow, InlineConfirm, Table, segmented RadioGroup | Feature Requests, Research |

## Rules carried over
- Durations in plain form (`1h 21m 32s`), never `PT…` or raw seconds.
- Missing values read "not recorded", "not read", "none recorded". Never 0.
- Stop, restart, send to tasks and retire arm on the first click and confirm on the second; send and retire need a reason.
- Settings: one Save per group, enabled only when the group has unsaved changes.

## Example values (not from Synapse, replace with live data)
- Advisor → Attention: assembled from Fleet seat cards; the advisor's own Attention list was not in a screenshot.
- Advisor → Authority: the five capabilities come from request #2404's text; on/off states are invented.
- Settings → Automations: per-project review dispatch for myelindrite shows "not read". Other projects are omitted.
- Settings → Seat wake: only the first setting name is known.

## Proposed Foundation additions (operator approval needed before building)
1. **OverviewModal `children` body.** Today the body is either the grouped card grid or a drill-down. The pop-outs need a free body for tables, a conversation column and feeds. Proposed: `body?: ReactNode` used in place of `groups` when given.
2. **MessageRow `title`.** A sans title line between header and body (`--cortex-text-body`, medium, panel ink). MESSAGE_ROW.md already asks for this on thread messages; requests need it too. The mockup currently forces it into `meta` with an inline font.
3. **OverviewCard without a drill.** The System service cards have no drill-down, so the mockup renders the card body as a non-interactive span. Either add `onOpen?: undefined` support (body renders as a div, not a button) or give services a drill (logs, PIDs, uptime history). Operator to choose.
