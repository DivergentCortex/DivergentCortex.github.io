# Ranked row detail

Public import: `@/core/charts/row-detail-drill/RowDetailDrillChart`.

RowDetailDrillChart<Row> takes title, units, source, columns(category/value) and detail. detail requires title and fields; each field names a literal column, human label and optional units. Optional help explains coverage or data limitations. Standard filters/help/summary follow the shared drill interface. SQL owns ranking, values and counts.

Built under #3192 R0, selecting a ranked bar or keyboard observation stores only its raw category identity. ChartDrillModal resolves that identity against the current rows in ChartPanel's existing Query cache, without another request. Detail follows refreshed or reordered rows while open and after reselection. The source must supply a unique category: missing identity, removed rows, an empty refresh or duplicate matches show Unavailable rather than another row's fields. A failed refresh shows Stale with the cached detail and the source error.

The existing Table/MetricPill composition renders each configured field with its own unit. Absent and null detail values display Missing observation; raw values and property absence remain unchanged, and measured zero and literal strings remain distinct. A common value axis never compares percentages with durations. Context identifies the selected raw entity; keyboard selection, Close/Escape, focus containment and return to a connected origin use the shared ChartDrillModal/Dialog.

Task #3192 W2 records 16 chart units and a fresh disposable browser pass covering repeated/alternating selections, live refresh, reselection, missing/null/zero, removal/empty and keyboard/focus behavior, with nine opened detail/focus captures. Both Raven PASS verdicts retain their independent execution limitation; these are builder fixture results, not persistent runtime certification.

Minimal configuration: `<RowDetailDrillChart title="Dispatch" units="calls" source={source} columns={{category:'agent_type',value:'dispatch_count'}} detail={{title:'Dispatch detail',fields:[{column:'success_rate_pct',label:'Success rate',units:'%'},{column:'avg_runtime_ms',label:'Average runtime',units:'ms'}]}} />`.

Coverage fields such as outcome_known_count/runtime_sample_count should be supplied explicitly, never computed. Missing values are not zero. No extra canvas initializer, overlay, styling or transport is implemented. Recovery and parity belong to task #3185 and its activity extraction contract. Fixture execution proves no persistent activation.
