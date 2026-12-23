/** The technical reference for a Flow Storm config, as stages of ordered steps. */
export type ReferenceStep = {
  anchor: string
  number: number
  title: string
  /** The step's short facts on one line. */
  line: string
  decision: boolean
  outcomes: { answer: string; targets: { href: string; label: string }[] }[]
  html: string
}

export type ReferenceCard = { title: string; html: string }

export type ReferenceStage = {
  anchor: string
  label: string
  accent?: string
  meta: string
  /** The one sentence that leads the stage. */
  intro: string
  /** The prose of the stage's longer account, shown after its steps. */
  background: string
  /** The titled parts of that account. */
  sections: ReferenceCard[]
  groups: { id: string; label: string; steps: ReferenceStep[] }[]
  /** The stage's engineering decisions, each once. */
  notes: ReferenceCard[]
}

export type ReferenceModel = {
  overview: { meta: string; html: string; sections: ReferenceCard[] } | null
  stages: ReferenceStage[]
  scenarios: { label: string; html: string }[]
}

export function referenceModel(config: object, options: {
  markdown: (text: string | string[]) => string
}): ReferenceModel
