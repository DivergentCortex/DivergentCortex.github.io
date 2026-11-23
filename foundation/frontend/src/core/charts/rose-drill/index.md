# Rose drill

Public import: `@/core/charts/rose-drill/RoseDrillChart`.

RoseDrillChart<Row> accepts the shared ChartDrillProps except plot. Required: title, units, source, columns(category/value), selectionKeys and levels. Optional: branches, filters, help, actions and summary. Source returns ChartRows<Row>; row ordering and aggregation are upstream responsibilities. Empty is empty, never an invented slice. Summary fields read supplied envelope values such as total, never sum the slices.

Each branch names a literal column, accepted raw values and its level chain. First matching branch wins; otherwise levels is the default. Context fields are snapshotted with selectionKeys; only each level's filterKeys and literal filters reach its request. Missing required keys fail closed. Levels use existing bars or areaLine geometry and can specify distinct units.

Geometry is shared/builders/rose.ts. Query feedback, safe tooltip, accessible observations, one drill history/modal, Back/Close/Escape/focus return and cancellation are inherited from shared owners. Paint is inherited from the global theme/presentation. No ordinary consumer CSS is required.

Minimal configuration: `<RoseDrillChart title="Event composition" units="events" source={source} columns={{category:'block_type',value:'count'}} selectionKeys={['block_type']} levels={sourceLevels} branches={branches} />`.

Recovery and parity: task #3185 and the activity extraction contract. This public interface alone does not activate a persistent consumer.
