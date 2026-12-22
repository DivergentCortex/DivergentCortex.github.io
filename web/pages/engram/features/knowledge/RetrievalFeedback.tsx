import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/components/Button'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { Pill, ReadoutCell, Table, TagCell } from '@/core/components/DataSurfaces'
import { FigureCard } from '@/core/components/FigureCard'
import { FormattedText } from '@/core/components/FormattedText'
import { servedValueState } from '@/core/components/StateValue'
import { ControlRow, WorkspaceSection } from '@/core/layout/Workspace'
import { request } from '../library/api'
import { Status } from '../library/WorkspaceParts'
import { CardHelp, ServedQueryState, formatCount } from './parts'

export interface RetrievalQuality {
  view_version: string | null
  retrievals: number | null
  rated_retrievals: number | null
  ratings: number | null
  scored_ratings: number | null
  score_sum: number | null
  mean_score: string | number | null
  mean_score_state: string | null
  rated_pct: string | number | null
  problem_ratings: number | null
  flagged_items: number | null
  wrong_fact_items: number | null
  outdated_items: number | null
  irrelevant_items: number | null
  open_problems: number | null
  open_problems_state: string | null
}

export interface RetrievalProblem {
  problem_key: string
  problem_kind: 'item' | 'query'
  reason: string
  problem_class: 'factual' | 'retrieval' | 'gap'
  item_id: number | null
  statement: string | null
  query_text: string | null
  occurrences: number
  raters: number
  last_seen_at: string
  status: 'open' | 'approved' | 'dismissed'
  occurrences_state: string | null
}

interface ProblemPage {
  rows: RetrievalProblem[]
  returned: number
  available: number
  complete: boolean
}

const feedbackHelp = {
  subject: 'Answer ratings',
  shows: 'How agents rated the answers Engram gave them, and the recurring problems those ratings report.',
  read: 'Ratings judge whether an answer fit the question. A reported wrong fact is the rater\'s claim, not a verified correction. Approving a problem records your decision only; nothing is reprocessed.',
  request: 'GET /api/retrieval/quality, GET /api/retrieval/problems, POST /api/retrieval/problems/review',
  sqlView: 'knowledge.retrieval_quality, knowledge.retrieval_problems',
  fields: [
    { name: 'mean_score', meaning: 'score_sum / scored_ratings, rounded to 2 places; ratings without a score are left out.' },
    { name: 'scored_ratings', meaning: 'Ratings with a score from 1 to 5.' },
    { name: 'rated_pct', meaning: 'rated_retrievals / retrievals x 100, rounded to 1 place.' },
    { name: 'wrong_fact_items', meaning: 'Returned items raters reported as factually wrong.' },
    { name: 'open_problems', meaning: 'Consolidated problems with no decision yet.' },
    { name: 'occurrences', meaning: 'Ratings that reported the same problem.' },
    { name: 'problem_class', meaning: 'factual, retrieval or gap.' },
  ],
  filters: 'Readable collections. Replays are not counted.',
}

export function useRetrievalQuality() {
  return useQuery({
    queryKey: ['engram', 'retrieval', 'quality'],
    queryFn: ({ signal }) => request<RetrievalQuality>('/api/retrieval/quality', signal),
    refetchInterval: 30_000,
    retry: false,
  })
}

export function RetrievalQualityCards() {
  const quality = useRetrievalQuality()
  const data = quality.data
  if (!data) {
    return <FigureCard label="Answer quality" tone="quiet"
      value={quality.isPending ? 'Loading' : 'Not reported'} detail="Ratings unavailable" />
  }
  return <>
    <FigureCard label="Answer quality" tone={data.mean_score == null ? 'quiet' : 'frost'}
      valueState={servedValueState(data.mean_score_state)}
      value={data.mean_score == null ? 'No ratings yet' : data.mean_score + ' / 5'}
      detail={formatCount(data.scored_ratings) + ' scored of ' + formatCount(data.retrievals) + ' answers'} />
    <FigureCard label="Reported wrong facts" tone={data.ratings ? 'frost' : 'quiet'}
      valueState={servedValueState(data.open_problems_state)}
      value={data.ratings ? formatCount(data.wrong_fact_items) : 'No ratings yet'}
      detail={formatCount(data.open_problems) + ' problems awaiting review'} />
  </>
}

export function RetrievalProblemQueue() {
  const client = useQueryClient()
  const problems = useQuery({
    queryKey: ['engram', 'retrieval', 'problems'],
    queryFn: ({ signal }) => request<ProblemPage>('/api/retrieval/problems?status=open&limit=25', signal),
    refetchInterval: 30_000,
    retry: false,
  })
  const review = useMutation({
    mutationFn: (input: { problem_key: string; decision: 'approved' | 'dismissed' }) =>
      request<{ problem_key: string; decision: string }>('/api/retrieval/problems/review', new AbortController().signal, input),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ['engram', 'retrieval'] })
    },
  })
  const page = problems.data
  return <WorkspaceSection title="Answer problems to review" surface="atmospheric" actions={<CardHelp spec={feedbackHelp} />}
    caption="Problems agents reported when rating answers. Approving records your decision; nothing is reprocessed yet.">
    <ServedQueryState pending={problems.isPending} error={problems.error} retry={() => void problems.refetch()}>
      {page && (page.rows.length ? <Table caption="Open answer problems, most reported first" bounded>
        <thead><tr>
          <th scope="col"><ColumnHeading>Problem</ColumnHeading></th>
          <th scope="col"><ColumnHeading>Reported</ColumnHeading></th>
          <th scope="col"><ColumnHeading>Kind</ColumnHeading></th>
          <th scope="col"><ColumnHeading>Decision</ColumnHeading></th>
        </tr></thead>
        <tbody>{page.rows.map(problem => <tr key={problem.problem_key}>
          <th scope="row">
            <ControlRow>
              <Pill tone="violet">{problem.problem_kind === 'item' ? `Item ${problem.item_id}` : 'Question'}</Pill>
              <FormattedText text={(problem.problem_kind === 'item' ? problem.statement : problem.query_text) ?? 'Statement not readable'} />
            </ControlRow>
          </th>
          <ReadoutCell tone="frost">{`${formatCount(problem.occurrences)} times by ${formatCount(problem.raters)}`}</ReadoutCell>
          <TagCell tone="warning" values={[problem.reason.replace(/_/g, ' '), problem.problem_class]}>{null}</TagCell>
          <td>
            <ControlRow>
              <Button compact variant="consequential" pending={review.isPending && review.variables?.problem_key === problem.problem_key}
                onClick={() => review.mutate({ problem_key: problem.problem_key, decision: 'approved' })}>Approve</Button>
              <Button compact variant="quiet" disabled={review.isPending}
                onClick={() => review.mutate({ problem_key: problem.problem_key, decision: 'dismissed' })}>Dismiss</Button>
            </ControlRow>
          </td>
        </tr>)}</tbody>
      </Table> : <Status tone="info">No open problems</Status>)}
      {page && !page.complete && <Status tone="info">{`Showing ${formatCount(page.returned)} of ${formatCount(page.available)}`}</Status>}
      {review.error && <Status tone="critical">{`Decision not saved: ${review.error.message}`}</Status>}
    </ServedQueryState>
  </WorkspaceSection>
}
