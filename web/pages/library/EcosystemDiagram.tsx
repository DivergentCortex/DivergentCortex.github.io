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
    <div className="library-map-scroll" tabIndex={0} aria-label="Engineering diagram; scroll horizontally on narrow screens">
      <svg className="library-map" viewBox={`0 0 1070 ${diagram.height}`} role="group" aria-label={diagram.title}>
        <defs>
          <marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L8 4 L0 8 Z" fill="context-stroke" />
          </marker>
        </defs>
        {diagram.edges.map(edge => (
          <g key={`${edge.from}:${edge.to}:${edge.path}`} className="library-map-edge" data-active={edge.from === selected || edge.to === selected} data-dashed={edge.dashed} data-flow={edge.label.startsWith("REWORK") || edge.label === "Refuse" || edge.label === "Invalid binding" ? "rework" : edge.label === "Both PASS" ? "accepted" : "normal"}>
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
            {node.id === 'gate' ? <path className="library-map-gate" d={`M${node.x + 115} ${node.y} L${node.x + 230} ${node.y + 32} L${node.x + 115} ${node.y + 64} L${node.x} ${node.y + 32} Z`} /> : <rect x={node.x} y={node.y} width="230" height="64" rx={node.id === 'done' ? '28' : '6'} />}
            <text x={node.x + 115} y={node.y + 26} textAnchor="middle" className="library-map-title">{node.id === "gate" ? "Review quorum" : node.title}</text>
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

export function EcosystemDiagram({ diagramIds, title = 'Explore the operating architecture' }: { diagramIds?: readonly string[]; title?: string }) {
  const diagrams = diagramIds ? library.diagrams.filter(item => diagramIds.includes(item.id)) : library.diagrams
  const first = diagrams[0] ?? library.diagrams[0]
  const [view, setView] = useState(first.id)
  const [selected, setSelected] = useState(first.id === 'architecture' ? 'core' : first.nodes[0].id)
  const diagram = diagrams.find(item => item.id === view) ?? first
  const node = diagram.nodes.find(item => item.id === selected) ?? diagram.nodes[0]
  return (
    <PageSection title={title}>
      <Card className="library-explorer" accent="var(--cortex-data-frost)">
        <div className="library-map-controls" role="group" aria-label="Architecture views">
          {diagrams.length > 1 && diagrams.map(item => <Button key={item.id} variant={item.id === view ? 'primary' : 'secondary'}
            aria-pressed={item.id === view} onClick={() => { setView(item.id); setSelected(item.nodes[0].id) }}>{item.title}</Button>)}
        </div>
        <p className="library-map-intro">{diagram.intro}</p>
        <div className="library-map-boundary">
          <div className="library-map-boundary-label">{diagram.title}</div>
          <FlowMap diagram={diagram} selected={node.id} onSelect={setSelected} />
          <div className="library-map-legend"><span>Solid: operational relationship</span><span>Dashed: evidence or historical record</span><span>Select a node to explore</span></div>
        </div>
        <NodeDetail node={node} diagram={diagram} onSelect={setSelected} />
      </Card>
    </PageSection>
  )
}
