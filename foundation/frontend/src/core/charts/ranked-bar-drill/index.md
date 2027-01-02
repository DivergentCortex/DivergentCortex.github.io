# Ranked bar drill

Candidate #3184. Public import:

```tsx
import { RankedBarDrillChart } from '@/core/charts/ranked-bar-drill/RankedBarDrillChart'

<RankedBarDrillChart
  title="Models by generation cost" units="USD" source="/api/metrics/model-cost"
  columns={{ category: 'exact_model', value: 'generation_cost_usd' }}
  selectionKeys={['exact_model']}
  levels={[{
    id: 'daily', title: 'Daily tokens', units: 'tokens', source: '/api/metrics/model-daily',
    plot: 'areaLine', columns: { category: 'bucket', value: 'total_tokens' },
    filterKeys: ['exact_model'], selectionKeys: [],
  }]}
/>
```

Supply the existing Foundation runtime/query provider. Required props: title, units, source, columns, selectionKeys and levels. Optional help, filters, series and configured alternative actions default absent. Empty levels disables drilling. `RankedBarDrillProps<Row>` is exported from the same public component module.

Horizontal bars retain the supplied category order and show supplied value/valueText on the right (K3/D5/D8). The library does not rank, reverse, limit, aggregate, scale or fabricate empty observations. The response envelope is `{rows,returned,complete,available?,offset?}`. SQL owns generation-cost ranking, unique category rows, dates, completeness and optional display columns. A total-cost display column is not a generation-cost display column.

Each level declares id, title, source, plot (bars or areaLine), columns, selectionKeys and filterKeys; filters, help and units are optional. Units default to the base units, not the preceding level. The recovered cost-to-token transition is explicit: base USD generation cost -> daily tokens -> hourly tokens (K3/D4). The consumer must label each changed unit and supply all per-level filters, never relabel token data as cost detail.

The harness calls the same shared ChartDrill/ChartDrillModal owner as the stacked-bar and area-trend harnesses. Existing ChartPanel and signal-aware query transport own feedback/cancellation; ChartCanvas and the bars/areaLine builders own geometry/lifecycle. Global Dialog/Tooltip/HelpDisclosure/ContentState own shells, focus and messages. Shared theme supplies appearance. No copied drill session, local styling or utility is introduced. Browser logging is available as `@modules/tslogger/browser`; this harness does not call it.

Back, Close, Escape and focus return use the global dialog. Terminal levels show observations without another action. Missing filter coordinates fail closed; source/filter/level/action changes reset abandoned history. The full source-backed contract is `docs/references/chart_harnesses/monitor_trend_models_extraction_contract.md` in the Visage repository, which this repository does not carry. Proof is disposable fixture execution, not persistent activation or production domain API work.
