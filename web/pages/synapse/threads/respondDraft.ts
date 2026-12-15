import { SYSTEM_KIND } from './respondPayload'
import type { ThreadMessage } from './ThreadMessages'

export type Correlation = 'this' | 'none' | 'other'

export const KIND_VALUES: readonly string[] = ['steering', 'proposal', 'decision', 'critique', 'question']
/** Every @system token, bare or in inline code; `@system-wide` is a different word. */
const ADDRESS_TOKENS = /`?@system(?![\w-])`?/gi

/** What the operator has chosen and written in one Respond dialog. */
export interface RespondDraft {
  destination: string
  correlation: Correlation
  chosenKey: string
  kind: string
  topicDraft: string
  body: string
}

/** A message reference is accepted only inside its own project, so another destination cannot reply to this thread. */
export const canReferenceSource = (source: ThreadMessage | null, destination: string) =>
  source !== null && source.project_path === destination

export const linkedCorrelation = (source: ThreadMessage | null, draft: Pick<RespondDraft, 'correlation' | 'destination'>): Correlation =>
  draft.correlation === 'this' && !canReferenceSource(source, draft.destination) ? 'none' : draft.correlation

const replyPrefix = (source: ThreadMessage | null) => source === null ? '' : `Re #${source.message_id}: `

/**
 * What the kind, topic and message start as, by the chosen correlation. A reply starts from its source; general steering
 * starts from nothing. A destination that cannot reference the thread does not change what was chosen.
 */
function startingFields(source: ThreadMessage | null, chosen: Correlation) {
  if (source === null || chosen === 'none') return { kind: SYSTEM_KIND, topicDraft: '', prefix: '' }
  const kind = source.kind !== null && KIND_VALUES.includes(source.kind) ? source.kind : SYSTEM_KIND
  return { kind, topicDraft: source.topic ?? '', prefix: replyPrefix(source) }
}

export function initialDraft(source: ThreadMessage | null, project_path: string | null): RespondDraft {
  // No project means no destination yet: @system is only ever a deliberate choice, never a default.
  const destination = project_path ?? ''
  const correlation: Correlation = source === null ? 'none' : 'this'
  const start = startingFields(source, correlation)
  return { destination, correlation, chosenKey: '', kind: start.kind, topicDraft: start.topicDraft, body: start.prefix }
}

/** Change the destination or correlation. A field still at its starting value follows the change; an edited field stays. */
export function relink(source: ThreadMessage | null, draft: RespondDraft, change: Partial<Pick<RespondDraft, 'destination' | 'correlation'>>): RespondDraft {
  const next = { ...draft, ...change }
  const from = startingFields(source, draft.correlation)
  const to = startingFields(source, next.correlation)
  const written = from.prefix !== '' && draft.body.startsWith(from.prefix) ? draft.body.slice(from.prefix.length) : draft.body
  return {
    ...next,
    kind: draft.kind === from.kind ? to.kind : draft.kind,
    topicDraft: draft.topicDraft === from.topicDraft ? to.topicDraft : draft.topicDraft,
    body: from.prefix === to.prefix ? draft.body : written.startsWith(to.prefix) ? written : to.prefix + written,
  }
}

/** Why the draft cannot be prepared yet, or null when it can. The reply prefix or the address alone is not a message. */
export function blockedReason(source: ThreadMessage | null, draft: RespondDraft, threadChosen: boolean, topic: string): string | null {
  if (linkedCorrelation(source, draft) === 'other' && !threadChosen) return 'Choose a topic'
  if (topic === '') return 'Enter a subject'
  const written = draft.body.replace(replyPrefix(source).trim(), '').replace(ADDRESS_TOKENS, '').trim()
  return written === '' ? 'Write a message' : null
}
