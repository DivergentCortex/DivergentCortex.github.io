# Shared charts

Built under #3171, with shared pie/gauge appearance and missing-label presentation extended under #3186 R0. These are family internals, not an application data owner. Consumers use a harness public import; new chart families reuse these implementations. Rose and ring-gauge geometry belongs to #3185, which consumes this visual layer.

Pie fills retain each cold categorical pigment at chart-layer-opacity with opaque Bloom contours. Gauge arcs remain opaque with compact token-bounded bloom, mono titles and primary-text values. Both families define emphasis, selection and blur paint; contrast/forced-color preferences restore opaque marks and suppress halos. ChartCanvas suppresses animation under reduced motion. Geometry, measured values and encodings remain builder-owned.

The built pie/gauge theme has no consequential-value signal or Sodium treatment. The design requirement reserves Sodium for an explicitly consequential revelation; this release does not establish that path or infer consequence from a category name. Supporting-gauge recession and rendered missing-name legend integration remain unverified concerns in the PASS manifests, not additional runtime guarantees.

| File | Callable and ownership |
| --- | --- |
| ChartCanvas.tsx, ChartCanvas.css | ChartCanvas: one size-ready canvas, reduced-motion updates, frame-coalesced ResizeObserver, click bridge and explicit disposal. Optional `units` appends units to observation text. Registers BarChart, LineChart, PieChart, GaugeChart and TitleComponent once. |
| ChartObservations.tsx, ChartObservations.css | Shared icon-only disclosure for ChartCanvas and Sankey. The chart-specific accessible name identifies the bounded sample overlay. Native keyboard opening, point selection and Escape dismissal stay with the shared control. |
| ChartPanel.tsx | ChartPanel: existing useApiResponse transport, literal envelope metadata, loading/empty/error/unavailable/stale states and retry; optional supplied summary fields, row renderer and renderOverlay(rows, error) share the same query owner. The overlay remains mounted for an empty refresh |
| ChartDrill.tsx | ChartDrill: one source/filter-bound session for plotted rows, raw-value branch selection, independently actionable metrics and cached selected-row detail; existing level chains and alternative actions remain supported. Built under #3192 R0, it composes canonical WorkspaceSection and inherits its atmospheric default |
| ChartDrillModal.tsx | ChartDrillModal: one level renderer or current-cache numeric detail inside DrillModal; per-level units and fail-closed request keys preserve scope. For detail, exactly one current row must match the retained identity; no/ambiguous matches render unavailable and a refresh error renders stale. The [row-detail contract](../row-detail-drill/index.md) owns selection, missing-value and regression behavior |
| ChartMetrics.tsx | ChartMetrics: literal column/label/units fields rendered through Table, MetricPill and optional Button; chartLabel preserves missing observations and measured zero without computing values |
| chartOptions.ts | chartOptions: the shared dispatcher for stackedBars, bars, areaLine, stackedArea, rose and ringGauge |
| chartTypes.ts | Literal column-role, row-envelope, selection-coordinate, series and drill-level contracts; additive branch, metric-action, summary, selected-row detail and gauge-slot configuration |
| chartTheme.ts | chartTheme(element): binds computed global palette, axes, legend, tooltip, mono labels, calendar intensity and family paint, including pie/gauge emphasis/select/blur; high-contrast/forced-color guards suppress decorative halos and translucent fills |
| chartPresentation.ts | chartPresentation(option, theme): copies presentation options, binds token-derived title clearance, single selection and same-series area falloff; supplies missing-category legend formatting for pie and missing-series formatting otherwise when no formatter exists. Retains original datasets, rows, encodings and axes; called on draw, resize, preference and option updates |
| chartLabels.ts | chartLabel(value, kind): display-only Missing category, Missing series or Missing observation for null/undefined. Zero and literal null strings remain distinct; datasets and keys are unchanged. Shared by observations, accessible descriptions, tooltip, default legend and category-axis formatters; existing legend formatters are retained |
| tooltip.ts | chartTooltip(columns, units): safe category/series/observation text through global tooltipSurface, optional supplied display column and explicit missing labels |
| builders/stackedBars.ts | stackedBars(input): horizontal stacked bars, independent raw series identities, labels and legend |
| builders/bars.ts | bars(input): horizontal ranked geometry; supplied order and right-side labels |
| builders/areaLine.ts | areaLine(input): smoothed area geometry, visible point targets and disconnected null observations |
| builders/rose.ts | rose(input): area-scaled pie geometry over unchanged count rows, with no invented empty segment |
| builders/ringGauge.ts | ringGauge(input, slots): supplied 0-100 percentages, explicit raw-category slots and positional value dimensions; missing progress remains separate from measured zero and unmatched categories report a configuration error |
| useDrill.ts | selectCoordinates, drillSource and useDrill: explicit primitive-valued keys, fail-closed request scope and ephemeral Back history |
| DrillModal.tsx | DrillModal: navigation/context composition on the one global Dialog; not another overlay shell |

PlotInput supplies rows, columns, units and optional series labels. Raw rows are handed to chart datasets unchanged. Membership Sets describe axes/series; the library's filter transform selects each series. No numerical aggregation, sorting, unit scaling, date conversion or padding occurs here. The upstream owns unique row identity, values, ordering and completeness.

Built under #3191 R1, `ChartSizing` selects `trend`, `compactTrend`, `composition`, `gauge`, `gaugeRow`, `ranked`, `calendar` or `flow` through optional `sizing`. `compactTrend` uses the gauge-row height. ChartCanvas defaults to `trend`; ChartPanel forwards the choice. ChartDrill selects root sizing from `ChartDrillProps.sizing`, and ChartDrillModal selects each plotted level from `DrillLevel.sizing`, independently. Omitted harness choices use `chartSizing`: areaLine/stackedArea select trend, bars/stackedBars select ranked, rose selects composition and ringGauge selects gaugeRow. ChartCanvas.css binds each selection to the containing region's token-defined height; pages supply no sizing CSS. The [DESIGN family-sizing contract](../../../../../../../docs/DESIGN.md#components) owns the seven tokens, container-query response and clamp bounds.

Coordinate history is UI state, not analytical data. Parent frames survive advancement for context, but only configured filterKeys reach a request. Close removes the querying child; the existing signal-aware runtime cancels abandoned work. The canvas separately owns observers, chart handlers and scheduled draws.

Dependencies: installed chart library and React; approved global Dialog/Tooltip/HelpDisclosure/ContentState; existing Button/Loader/ErrorNotice and runtime query provider. No new logger, fetch helper, path/config reader or database connector is implemented. Browser observability uses visible states while canonical browser logging is available as `@modules/tslogger/browser` and this code does not call it.

## Recovery

See the stacked-bar-drill contract and task receipt for D1-D19 citations. Builders recover D7/D8 geometry (K1/K2), tooltip binding recovers D9 intent (K1/F8), and lifecycle recovers D7/D8 intent while fixing D10 races (K5/F7). Query presentation fixes D3 duplicate/blank feedback (F2); navigation adds the approved Back/keyboard adaptation to D5/D6/D10 (F6/F7). Token binding replaces donor visual styling (O1). Typed interfaces, React ownership and test packaging are approved new integration, not claimed donor code.

No registry elsewhere is silently updated by this contract. Existing global documentation and registries are delivered through the task's documentation stage.
