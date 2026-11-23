# Metric drill

Public import: `@/core/charts/metric-drill/MetricDrillChart`.

MetricDrillChart<Row> takes title, source, units and metrics. Optional filters/help/actions/summary follow the shared drill contract. metrics is a list of literal column, human label, optional units and configured levels. The source returns ChartRows<Row> with exactly one aggregate row; zero rows uses Empty, and multiple rows uses Unavailable rather than silently merging or discarding values.

The harness snapshots the configured metric columns and routes each action to its own level chain. A supplied zero is actionable and distinct from Missing observation. Every value and unit remains visible in the existing Table/MetricPill/Button composition. No chart canvas is invented for numbers that do not share a scale. The same ChartPanel query states and ChartDrill session/modal own retry, history, focus and cancellation.

Minimal configuration: `<MetricDrillChart title="Activity" units="events" source={source} metrics={[{column:'fires',label:'Fires',units:'events',levels:hookLevels}]} />`.

SQL supplies numeric fields and their semantics; level configuration identifies combined totals or scope changes honestly. No local CSS, formatter, logger or query engine belongs to this harness. Recovery and parity are recorded on task #3185 and its activity extraction contract; persistent activation is separate.
