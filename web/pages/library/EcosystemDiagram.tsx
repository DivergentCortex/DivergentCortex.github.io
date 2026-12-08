import { useId, useState } from 'react'
import { Button } from '@/core/components/Button'
import { Card } from '@/core/components/Surface'
import { PageSection } from '@/core/layout/Page'
import library from './library.json'
import './EcosystemDiagram.css'

type Diagram = typeof library.diagrams[number]
type Node = Diagram['nodes'][number]

function FlowMap({ diagram, selected, onSelect }: { diagram: Diagram; selected: string; onSelect: (id: string) => void }) {
  const marker = useId()
  return (
    <div className="library-map-scroll" tabIndex={0} aria-label="Architecture diagram; scroll horizontally on narrow screens">
      <svg className="library-map" viewBox={`0 0 1070 ${diagram.height}`} role="group" aria-label={diagram.title}>
        <defs>
          <marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L8 4 L0 8 Z" fill="context-stroke" />
          </marker>
        </defs>
        {diagram.edges.map(edge => (
          <g key={edge.path} className="library-map-edge" data-active={edge.from === selected || edge.to === selected} data-dashed={edge.dashed}>
            <path d={edge.path} markerEnd={`url(#${marker})`} markerStart={edge.both ? `url(#${marker})` : undefined} />
            {edge.label && <text x={edge.lx} y={edge.ly} textAnchor="middle">{edge.label}</text>}
          </g>
        ))}
        {diagram.nodes.map(node => (
          <g key={node.id} className="library-map-node" data-tone={node.tone} data-selected={node.id === selected}
            role="button" tabIndex={0} aria-label={`${node.title}: ${node.sub}`} aria-pressed={node.id === selected}
            onClick={() => onSelect(node.id)} onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(node.id) }
            }}>
            <rect x={node.x} y={node.y} width="230" height="64" rx="6" />
            <text x={node.x + 115} y={node.y + 26} textAnchor="middle" className="library-map-title">{node.title}</text>
            <text x={node.x + 115} y={node.y + 46} textAnchor="middle" className="library-map-subtitle">{node.sub}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

function NodeDetail({ node, diagram, onSelect }: { node: Node; diagram: Diagram; onSelect: (id: string) => void }) {
  const connected = diagram.nodes.filter(candidate => candidate.id !== node.id && diagram.edges.some(edge =>
    (edge.from === node.id && edge.to === candidate.id) || (edge.to === node.id && edge.from === candidate.id)))
  return (
    <div className="library-map-detail" aria-live="polite">
      <div><h3>{node.title}</h3><p>{node.description}</p></div>
      <div className="library-map-connections">
        {connected.map(item => <Button key={item.id} variant="quiet" size="small" onClick={() => onSelect(item.id)}>{item.title}</Button>)}
        {node.article && <Button href={`/library/${node.article}/`} size="small" variant="secondary">Read article</Button>}
      </div>
    </div>
  )
}

export function EcosystemDiagram() {
  const [view, setView] = useState(library.diagrams[0].id)
  const [selected, setSelected] = useState('core')
  const diagram = library.diagrams.find(item => item.id === view) ?? library.diagrams[0]
  const node = diagram.nodes.find(item => item.id === selected) ?? diagram.nodes[0]
  return (
    <PageSection title="Explore the operating architecture">
      <Card className="library-explorer" accent="var(--cortex-data-frost)">
        <div className="library-map-controls" role="group" aria-label="Architecture views">
          {library.diagrams.map(item => <Button key={item.id} variant={item.id === view ? 'primary' : 'secondary'}
            aria-pressed={item.id === view} onClick={() => { setView(item.id); setSelected(item.nodes[0].id) }}>{item.title}</Button>)}
        </div>
        <p className="library-map-intro">{diagram.intro}</p>
        <div className="library-map-boundary">
          <div className="library-map-boundary-label">SYNAPSE / {diagram.title}</div>
          <FlowMap diagram={diagram} selected={node.id} onSelect={setSelected} />
          <div className="library-map-legend"><span>Solid: operational relationship</span><span>Dashed: evidence or historical record</span><span>Select a node to explore</span></div>
        </div>
        <NodeDetail node={node} diagram={diagram} onSelect={setSelected} />
      </Card>
    </PageSection>
  )
}
