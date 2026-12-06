const systems = [
  { x: 240, y: 12, label: 'Human operator' },
  { x: 240, y: 94, label: 'Synapse' },
  { x: 12, y: 190, label: 'MyelinDrite' },
  { x: 240, y: 190, label: 'Axon' },
  { x: 468, y: 190, label: 'Palimpsest' },
  { x: 240, y: 286, label: 'Telemetry' },
]

export function EcosystemDiagram() {
  return (
    <figure>
      <svg viewBox="0 0 700 352" width="100%" role="img" aria-labelledby="library-diagram-title">
        <title id="library-diagram-title">Divergent Cortex system responsibilities</title>
        <path d="M350 62V94 M350 144V166H122V190 M350 166V190 M350 166H578V190 M122 240V263H350V286 M350 240V286 M578 240V263H350" fill="none" stroke="var(--cortex-control-edge)" strokeWidth="2" />
        {systems.map(system => (
          <g key={system.label}>
            <rect x={system.x} y={system.y} width="220" height="50" rx="3" fill="var(--cortex-surface)" stroke="var(--cortex-threshold-luminous)" />
            <text x={system.x + 110} y={system.y + 31} textAnchor="middle" fill="var(--cortex-text-primary)" fontSize="18">{system.label}</text>
          </g>
        ))}
      </svg>
      <figcaption>Conceptual responsibilities, not a literal service dependency diagram.</figcaption>
    </figure>
  )
}
