# Ring gauge drill

Public import: `@/core/charts/ring-gauge-drill/RingGaugeDrillChart`.

RingGaugeDrillChart<Row> accepts shared ChartDrillProps except plot, and requires gaugeSlots. Each slot has raw category id, human label, center [horizontal,vertical] percentage strings and radius. Supply a slot for every returned category. An unconfigured category produces configuration-error feedback rather than overlapping or discarding rows. Place slots far enough apart to retain readable labels at the smallest supported viewport.

Rows carry a precomputed percentage from 0 to 100. columns.category and columns.value retain their literal field names; optional valueText is supplied display text. No percentage or total is derived. Missing percentages render Missing with no progress arc; measured zero remains 0. Summary reads optional supplied envelope values such as total. Slot ids drive configured interaction, never a reverse mapping from labels.

The builder orders explicit dataset dimensions because the installed gauge implementation assigns its value coordinate positionally rather than honoring encode. Raw source row objects remain intact for the shared tooltip/click bridge. The library is initialized only by ChartCanvas; its theme owns appearance, including ring track and text. The sole ChartDrill owner supplies source/range identity, accessible observations, modal history, keyboard/focus and cancellation.

Minimal configuration: `<RingGaugeDrillChart title="Outcome rates" units="%" source={source} columns={{category:'tool_status',value:'rate_pct'}} selectionKeys={['tool_status']} levels={toolLevels} gaugeSlots={[{id:'success',label:'Success',center:['50%','50%'],radius:'38%'}]} />`.

Recovery and parity: task #3185 and the activity extraction contract. Fixture uptake is not persistent activation.
