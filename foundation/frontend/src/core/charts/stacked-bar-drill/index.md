# Stacked bar drill

Built candidate for task #3171 R2, decision #368. R2 consolidates the earlier H2/H3 adaptations and the off-live-site boundary. Independent review owns acceptance. This is reusable machinery, not an upstream data implementation.

## Public interface

`import { StackedBarDrillChart } from '@/core/charts/stacked-bar-drill'`

`StackedBarDrillProps<Row>` requires title, units, source, columns, series, selectionKeys and levels. Optional filters and help default to absent. An empty levels array disables drilling. Column roles are literal typed keys, never renamed response fields. Series entries provide id and label; every observed identity is rendered, including identities missing from this presentation configuration.

Each level requires id, title, source, plot (bars or areaLine), columns, selectionKeys and filterKeys. Optional filters hold explicit request parameters; help supplies human-facing explanation. Only filterKeys are inherited from selection frames. Missing required coordinates show unavailable without issuing a widened request.

```tsx
type Observation = {
  local_date: string
  provider: string
  exact_model: string
  total_tokens: number | null
}
<StackedBarDrillChart<Observation>
  title="Daily breakdown" units="tokens" source="/api/metrics/daily"
  columns={{ category: 'local_date', series: 'provider', value: 'total_tokens' }}
  series={[{ id: 'engine-a', label: 'Engine A' }]}
  selectionKeys={['local_date', 'provider']}
  levels={[{
    id: 'models', title: 'Models', source: '/api/metrics/models', plot: 'bars',
    columns: { category: 'exact_model', value: 'total_tokens' },
    filterKeys: ['local_date', 'provider'], selectionKeys: [],
  }]}
/>
```

The containing application must supply Foundation Runtime and its existing query provider. Request sources use the existing runtime transport. Consumers do not create another query client.

## Data and scope

Every source returns rows, returned and complete; available and offset are optional. SQL owns values, grouping, ranking, ordering, limits, formatted display columns and completeness. Optional valueText selects a supplied display field. No dates are parsed, converted or generated. Null means missing, not zero. Absent categories remain absent.

The stacked builder identifies categorical series and delegates row selection to the chart library's dataset filter. It does not pivot, sum, rank, normalize, pad or replace observations. Ordered row membership replaces the earlier proposed chart_series interchange structure under H2.

The application chooses request scope. For a models, daily, hourly chain: first select day and raw provider; next request exact_model without inheriting provider or clicked day; last select exact_model and the latest local_date. Application calendar bounds may be supplied through filters. Calendar controls and persistence are not implemented here.

Changing source, filters or level configuration resets ephemeral drill history. Advancing replaces the current chart in one dialog. Back restores the prior frame. Close, Escape and backdrop return focus to the originating control and destroy the drill chart. Terminal levels expose observations without another action.

## Owners and file map

| File | Responsibility |
| --- | --- |
| index.ts, types.ts | Public exports and typed configuration |
| StackedBarDrillChart.tsx | Base composition and originating focus reference |
| StackedBarDrillModal.tsx | Configured level selection and explicit request scope |
| options.ts | Dispatch to shared plot builders |
| ../shared/ | Chart lifecycle, plots, token theme, tooltip binding, query presentation and history |
| ../../components/ | Global dialog, tooltip, help and content states |

There is no copied dialog, transport, logger, path reader or configuration reader in this harness. Design comes from global CSS tokens and shared chart theme. Browser logging is available as `@modules/tslogger/browser`; this harness does not call it.

## Recovery and adaptations

Source references D1-D19 and K/F/O rows refer to the approved extraction contract in the task record.

| Behavior | Basis | Treatment |
| --- | --- | --- |
| Horizontal daily stacks, legend and axis tooltip | D4,D7,D9; K1 | KEEP geometry and literal identity; shared builder |
| Model bars, daily area, terminal hourly area | D5-D8; K2,K3 | KEEP sequence; application config defines scope |
| Help, loading, empty/error and dismissal | D5,D10; K4,K5 | KEEP useful behavior through global primitives |
| Raw provider coordinates and missing-key refusal | D4,D5; F4 | FIX reverse-label mapping and silent broadening |
| Request ownership, stale feedback, disposal | D3,D7,D8,D10; F2,F7 | FIX through existing query owner and shared canvas |
| Back and accessible observation buttons | D5,D6,D10; F6,F7 | Approved NEW navigation and keyboard adaptation |
| Visible line point symbols | D8; K2,F7 | Adapt no-symbol donor line so data points have visible pointer targets |
| Token theme, safe text, React composition | D9,D10,D17; O1,O2 | LEAVE donor glow, globals and HTML strings |
| Token-ranked models, ordered raw rows, absent hours | H2 | Approved semantic deviations; never claim donor cost parity |
| Sunday marker, conversation readers, sibling pages | O3,F9,A1 | LEAVE outside this capability |

Global accessible dialog behavior uses the installed primitive library, not copied donor focus code. Test runners and typed packaging are NEW supporting work authorized by #3171; they are not recovered donor implementations.

## Verification and activation

The declared four-level consumer contract is proven with a fixture server, explicitly not live upstream data (H3). While the upstream does not serve those routes, the consuming adapter truthfully renders unavailable. No invented provider totals are derived from a lower-grain endpoint.

The chart and its declared adapter routes are deliberately not mounted in the live application under task #3171 R2. Test support holds the adapter outside live discovery; tests explicitly package it into a disposable consumer. Enabling a live page section and its routes is a later accepted activation step, not established by this candidate.

Tests: frontend/tests/unit/chartUnits.driver.mjs, e2e/chartBrowser.driver.mjs and the explicit-path run_chart_tests.sh; application integration uses its own fixture and launcher. Browser proof covers real canvas click and hover, keyboard selection, full nested flow, Back, all close methods, focus, resize, reduced motion, zero-width opening, disposal and cancellation. Exact commands and opened screenshots are in the task receipt.
