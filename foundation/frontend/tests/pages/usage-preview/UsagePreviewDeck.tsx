import { Children, cloneElement, isValidElement, type ComponentProps, type ReactNode } from 'react'
import { CircleHelp, Maximize2 } from 'lucide-react'
import { Button } from '../../../src/core/components/Button'
import { DataCard, DataCardReading } from '../../../src/core/components/DataCard'
import { RecessedWell } from '../../../src/core/components/RecessedWell'
import { Card } from '../../../src/core/components/Surface'
import { Tooltip } from '../../../src/core/components/Tooltip'
import { DeckSection as CurrentDeckSection } from '../../../../../web/pages/palimpsest/src/controls/DeckSection?reference'
import type { TileItem } from '../../../../../web/pages/palimpsest/src/data/types'
import './UsagePreviewDeck.css'

const cardIds = new Set(['daily', 'cost', 'models', 'flow', 'calendar', 'blocks'])

const useFoundationCard = new URLSearchParams(location.search).get('view') === 'foundation'

type ElementProps = ComponentProps<'div'> & Record<`data-${string}`, string | undefined>

function CardPreview({ tile, element }: { tile: TileItem; element: React.ReactElement<ElementProps> }) {
  const [header, evidence, reading, ...visuals] = Children.toArray(element.props.children)
  if (!isValidElement<ElementProps>(header) || !isValidElement<ElementProps>(reading)) {
    throw new Error('The Usage card no longer exposes its header and reading slots.')
  }
  const [, ...notes] = Children.toArray(reading.props.children)
  const body = <>
    {evidence}
    {cloneElement(reading, {}, useFoundationCard
      ? <DataCardReading>{tile.value}</DataCardReading>
      : <RecessedWell className="usage-preview-card__reading">{tile.value}</RecessedWell>, notes)}
    {visuals}
  </>
  const layout = { 'data-ch1-card': tile.id, 'data-wide': element.props['data-wide'], 'data-last': element.props['data-last'] }
  if (useFoundationCard) {
    return <DataCard {...layout} title={tile.title} onInfo={tile.onInfo} onOpen={tile.onOpen}>{body}</DataCard>
  }
  return <Card title={tile.title} className="usage-preview-card" aria-label={tile.title}
    {...layout}
    actions={<>
      <Tooltip text={`About ${tile.title}`}>
        <Button compact iconOnly variant="quiet" aria-label={`About ${tile.title}`} onClick={tile.onInfo}>
          <CircleHelp aria-hidden="true" />
        </Button>
      </Tooltip>
      <Tooltip text={`Open ${tile.title}`}>
        <Button compact iconOnly variant="quiet" aria-label={`Open ${tile.title}`} onClick={tile.onOpen}>
          <Maximize2 aria-hidden="true" />
        </Button>
      </Tooltip>
    </>}>
    {body}
  </Card>
}

function replaceFixtures(node: ReactNode, tiles: readonly TileItem[]): ReactNode {
  if (!isValidElement<ElementProps>(node)) return node
  if (node.props.className === 'palimpsest-deck-grid') {
    return cloneElement(node, {}, Children.map(node.props.children, (element, index) => {
      const tile = tiles[index]
      if (!tile || !cardIds.has(tile.id)) return element
      if (!isValidElement<ElementProps>(element) || element.props.className !== 'cortex-panel') {
        throw new Error('The Usage grid no longer exposes its card frame.')
      }
      return <CardPreview tile={tile} element={element} />
    }))
  }
  if (!node.props.children) return node
  return cloneElement(node, {}, Children.map(node.props.children, child => replaceFixtures(child, tiles)))
}

type DeckProps = Parameters<typeof CurrentDeckSection>[0]

export function DeckSection(props: DeckProps) {
  // The reference DeckSection is a pure renderer. Reuse its VNodes to keep the original chart, evidence and controls.
  return props.balanced
    ? replaceFixtures(CurrentDeckSection(props), props.tiles)
    : <CurrentDeckSection {...props} />
}
