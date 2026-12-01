import { readCapturedResponse, readViewReads } from './postApi'

/** One served topics row, keys as served. */
export interface TopicRow { project_path: string; topic: string; last_used_at: string | null }

/** One served topics response with its completeness fields. */
export interface TopicsResponse { topics: readonly TopicRow[]; returned: number; available: number; complete: boolean }

export interface ThreadTopics {
  /** The `topics` response of the capture, or null when it is not supplied. */
  topics: TopicsResponse | null
  /** The `topics_by_project` responses, looked up by project_path. */
  topics_by_project: Readonly<Record<string, TopicsResponse>>
}

/** The captured `thread?view=topics` responses from config/data/post_api/thread.json, unchanged: the all-projects read (no parameters) as `topics`, each project's read under its project_path. */
export function readThreadTopics(): ThreadTopics {
  const topics = readCapturedResponse<TopicsResponse>('thread', 'topics', {})
  const topics_by_project: Record<string, TopicsResponse> = {}
  for (const read of readViewReads('thread', 'topics')) {
    if (read.project_path !== null) topics_by_project[read.project_path] = read.response as TopicsResponse
  }
  return { topics, topics_by_project }
}
