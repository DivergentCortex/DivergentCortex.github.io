import helpConfig from '../../config/help.config.json'
import strings from '../../config/page-text.json'
import { DeckSection } from '../../controls/DeckSection'
import { NOT_REPORTED, T } from '../../format/format'
import type { ChartOrModalSpec, HealthCapture, TileItem } from '../../data/types'

const panelHelp = (helpConfig as unknown as { $panel_descriptions?: Record<string, string> }).$panel_descriptions ?? {}

interface SystemDatabaseProps {
  health: HealthCapture | undefined
  onOpenSource: (sourceId: string) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

/** The database panel: per-table row counts, which no provider read serves yet, beside the applied schema updates. */
export function SystemDatabase({ health, onOpenSource, onOpenModal }: SystemDatabaseProps) {
  const spec: ChartOrModalSpec = {
    kind: 'fields',
    sig: 'sys:dbTables',
    title: strings.showcase.panels.dbTables,
    units: 'rows',
    range: NOT_REPORTED,
    help: panelHelp.dbTables ?? '',
    fields: [
      { label: 'schema updates applied', value: health?.migrations_applied != null ? String(health.migrations_applied) : NOT_REPORTED, color: T.text },
      { label: 'table row counts', value: NOT_REPORTED, color: T.steelBright },
    ],
  }
  const tile: TileItem = {
    id: 'dbTables',
    title: strings.showcase.panels.dbTables,
    range: NOT_REPORTED,
    value: NOT_REPORTED,
    note: '',
    unserved: 'Row counts and sizes per table are not available yet.',
    help: panelHelp.dbTables ?? '',
    hasMini: false,
    hasNums: false,
    nums: [],
    spec,
    onInfo: () => onOpenSource('dbTables'),
    onOpen: () => onOpenModal(spec),
  }
  return (
    <DeckSection
      title={strings.showcase.deck.system.title}
      meta={health?.migrations_applied != null ? `${health.migrations_applied} schema updates applied` : NOT_REPORTED}
      onDeckInfo={() => onOpenSource('deck_system')}
      tiles={[tile]}
    />
  )
}
