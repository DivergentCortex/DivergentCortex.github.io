import type { CSSProperties } from 'react'

/** Every project has a --cortex-project-<name> shade; a name with no shade falls back to the neutral project token. */
const PROJECT_TOKEN_NAME = /^[a-z0-9-]+$/

export function projectColor(project_name: string | null | undefined): string {
  const name = project_name?.toLowerCase().replace(/[\s_]+/g, '-') ?? ''
  return PROJECT_TOKEN_NAME.test(name) ? `var(--cortex-project-${name}, var(--cortex-project-fallback))` : 'var(--cortex-project-fallback)'
}

/** The project's identity dot, coloured from its project token. */
export function ProjectSwatch({ project }: { project: string | null | undefined }) {
  return <span className="cortex-overview__swatch" aria-hidden="true" style={{ '--swatch': projectColor(project) } as CSSProperties} />
}
