import type { ThreadFilter, ThreadOrder } from '../threads/ThreadControls'
import type { ThreadMessage } from '../threads/ThreadMessages'
import { ALL_PROJECTS_PAGE, readCapturedResponse, readViewReads } from './postApi'

/** One supplied messages response for one set of request parameters. */
export interface MessageView { ok: boolean; items: readonly ThreadMessage[]; returned: number; available?: number; complete: boolean; next_page?: number | null }
export type MessageViews = Readonly<Record<string, MessageView>>

/** The capture key for a messages call: its request parameters, in a fixed order. */
export function messageViewKey(filter: ThreadFilter, order: ThreadOrder, project_path: string | null, topic: string | null): string {
  return `filter=${filter}&order=${order}` + (project_path ? `&project_path=${project_path}` : '') + (topic !== null ? `&topic=${topic}` : '')
}

/** The all-projects messages read the capture holds (`thread?view=messages&page=1&page_size=100`), or null. */
function readAllProjectsMessages(): MessageView | null {
  return readCapturedResponse<MessageView>('thread', 'messages', ALL_PROJECTS_PAGE)
}

/**
 * The captured `thread?view=messages` responses by request parameters, from config/data/post_api/thread.json. Each read is
 * keyed as the view the board opens first (all, newest): the all-projects read with no project, each project's read under
 * its project. Any other filter, order or topic shows that no response is supplied for it.
 */
export function readMessageViews(): MessageViews {
  const supplied: Record<string, MessageView> = {}
  const everyProject = readAllProjectsMessages()
  if (everyProject) supplied[messageViewKey('all', 'newest', null, null)] = everyProject
  for (const read of readViewReads('thread', 'messages')) {
    if (read.project_path !== null) supplied[messageViewKey('all', 'newest', read.project_path, null)] = read.response as MessageView
  }
  return supplied
}

/** The hand-off buckets the messages response supplies for the loaded page: counts and the message ids in each bucket. */
export interface CopyProjection {
  sent_count: number
  unsent_count: number
  sent_message_ids: readonly number[]
  unsent_message_ids: readonly number[]
  unread_message_ids: readonly number[]
  unread_count_label: string
}

/** The copy projection of one project's messages response, the all-projects read when none is named; null when that response is not supplied. */
export function readCopyProjection(project_path?: string): CopyProjection | null {
  const response = project_path === undefined
    ? readAllProjectsMessages()
    : readViewReads('thread', 'messages').find(candidate => candidate.project_path === project_path)?.response
  return (response as { copy_projection?: CopyProjection } | null | undefined)?.copy_projection ?? null
}
