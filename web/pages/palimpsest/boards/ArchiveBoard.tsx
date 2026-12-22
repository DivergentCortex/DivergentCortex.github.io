import { useEffect, useMemo, useRef, useState } from 'react'
import { countNoun } from '@/core/format/noun'
import { Button } from '@/core/components/Button'
import { Search, X } from 'lucide-react'
import { HelpButton } from '@/core/components/CardButtons'
import { ChipFilterBar } from '@/core/components/ChipFilterBar'
import { DataCard, DataCardReading } from '@/core/components/DataCard'
import { ProviderName, resolveProvider } from '@/core/components/ProviderName'
import { DataCardEvidenceRow } from '@/core/components/DataCardRows'
import { Input, InputGroup } from '@/core/components/FormControls'
import { PickList, PickRow, PickRowClip, PickRowSpacer } from '@/core/components/PickList'
import { RecessedWell } from '@/core/components/RecessedWell'
import { RecordBlock } from '@/core/components/RecordBlock'
import { SegmentedButtons } from '@/core/components/SegmentedButtons'
import { Card } from '@/core/components/Surface'
import { ListDetail } from '@/core/layout/ListDetail'
import { Page, PageSection } from '@/core/layout/Page'
import helpConfig from '../config/help.config.json'
import strings from '../config/page-text.json'
import { copyText } from '@/core/runtime/copyText'
import { formatCount, formatLabel, formatTokens, formatUsd, NOT_REPORTED, T } from '../format/format'
import { PageHeader } from '@/core/components/PageHeader'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import type { CaptureEnvelope, ChartOrModalSpec, CorpusCoverageRow, CortexSessionRow } from '../data/types'

const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

/** Display label for a session: the served title, or a readable fallback named for its provider. The UUID stays in session metadata. */
function sessionTitle(row: CortexSessionRow | null | undefined): string {
  if (!row) return NOT_REPORTED
  const served = row.title?.trim()
  if (served) return served
  const provider = resolveProvider(row.last_provider)
  return provider ? `Untitled ${provider.charAt(0).toUpperCase()}${provider.slice(1)} session` : 'Untitled session'
}

interface ArchiveAreaProps {
  apiData: Record<string, unknown>
  onOpenSource: (sourceId: string, match?: { field: string; value: string }) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

export function ArchiveArea({ apiData, onOpenSource, onOpenModal }: ArchiveAreaProps) {
  const [query, setQuery] = useState('')
  const [srcFilter, setSrcFilter] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [chip, setChip] = useState('default')
  const [copied, setCopied] = useState(false)
  const lifecycleRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const lifecycle = new AbortController()
    lifecycleRef.current = lifecycle
    return () => {
      lifecycle.abort()
      lifecycleRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])

  const envelope = apiData['corpus-cortex-sessions'] as CaptureEnvelope<CortexSessionRow> | undefined
  const sessions = useMemo(
    () => (envelope && Array.isArray(envelope.rows) ? envelope.rows : []),
    [envelope],
  )
  const coverageEnvelope = apiData['corpus-coverage'] as CaptureEnvelope<CorpusCoverageRow> | undefined
  const coverageRows = useMemo(
    () => (coverageEnvelope && Array.isArray(coverageEnvelope.rows) ? coverageEnvelope.rows : []),
    [coverageEnvelope],
  )

  // The source chips are the providers the API serves, so every chip can match a row.
  const providerOptions = useMemo(
    () => [...new Set(sessions.map(s => s.last_provider).filter((p): p is string => typeof p === 'string' && p.length > 0))],
    [sessions],
  )
  // An API response that failed to load says so in the list instead of looking like an empty filter.
  const loadError = envelope?.error ? `${envelope.error.code ?? 'error'}: ${envelope.error.message ?? NOT_REPORTED}` : null
  const trimmedQuery = query.trim().toLowerCase()
  const visibleSessions = useMemo(() => {
    return sessions.filter(s => {
      const matchesSrc = srcFilter === 'all' || s.last_provider === srcFilter
      const haystack = `${s.title ?? ''} ${s.session_id ?? ''} ${s.cwd ?? ''} ${s.last_model ?? ''} ${s.last_provider ?? ''}`.toLowerCase()
      const matchesQuery = !trimmedQuery || haystack.includes(trimmedQuery)
      return matchesSrc && matchesQuery
    })
  }, [sessions, srcFilter, trimmedQuery])

  const selected = useMemo(() => {
    if (selectedId) {
      const found = sessions.find(s => s.session_id === selectedId)
      if (found) return found
    }
    return visibleSessions[0] ?? sessions[0] ?? null
  }, [sessions, visibleSessions, selectedId])

  const resultLine = envelope?.returned != null
    ? `${formatCount(envelope.returned)} of ${formatCount(envelope.available)}`
    : NOT_REPORTED

  const copyWithFeedback = async (text: string) => {
    const signal = lifecycleRef.current?.signal
    if (!signal || signal.aborted) return
    setCopied(false)
    if (await copyText(text) && !signal.aborted) {
      setCopied(true)
    }
  }

  const blockCounts: Array<[string, string, string]> = [
    ['default', 'default', selected?.messages != null ? formatCount(selected.messages) : NOT_REPORTED],
    ['all', 'all', selected?.events != null ? formatCount(selected.events) : NOT_REPORTED],
    ['user', 'user', selected?.user_messages != null ? formatCount(selected.user_messages) : NOT_REPORTED],
    ['assistant', 'assistant', selected?.assistant_messages != null ? formatCount(selected.assistant_messages) : NOT_REPORTED],
    ['thinking', 'thinking', NOT_REPORTED],
    ['tool use', 'tool use', NOT_REPORTED],
    ['tool result', 'tool result', selected?.tool_results != null ? formatCount(selected.tool_results) : NOT_REPORTED],
    ['hook fire', 'hook fire', NOT_REPORTED],
    ['hook context', 'hook context', NOT_REPORTED],
    ['metadata', 'metadata', NOT_REPORTED],
  ]
  // A block type gets a chip only when the session's counts include it.
  const blockChips = blockCounts.filter(([, , count]) => count !== NOT_REPORTED)

  const openProvenance = () => {
    if (!selected) return
    onOpenModal({
      kind: 'fields',
      sig: `prov:${selected.session_id ?? 'none'}`,
      title: 'Provenance',
      units: '',
      range: selected.session_id ?? NOT_REPORTED,
      help: 'Where this conversation came from and how Palimpsest indexed it.',
      fields: [
        { label: 'Session ID', value: selected.session_id ?? NOT_REPORTED, color: T.text },
        { label: 'Provider', value: selected.last_provider ?? NOT_REPORTED, color: T.text },
        { label: 'Model', value: selected.last_model ?? NOT_REPORTED, color: T.text },
        { label: 'Working folder', value: selected.cwd ?? NOT_REPORTED, color: T.text },
        { label: 'Messages', value: formatCount(selected.messages), color: T.text },
        { label: 'Events', value: formatCount(selected.events), color: T.text },
        { label: 'Total tokens', value: formatTokens(selected.total_tokens), color: T.text },
        { label: 'Cost reported by the source', value: formatUsd(selected.source_cost_usd), color: T.text },
        { label: 'First activity', value: selected.first_ts ?? NOT_REPORTED, color: T.text },
        { label: 'Last activity', value: selected.last_ts ?? NOT_REPORTED, color: T.text },
        { label: 'Source file', value: selected.file_path ?? NOT_REPORTED, color: T.steelBright },
      ],
    })
  }

  const copySummary = () => {
    if (!selected) return
    const md = [
      `# ${sessionTitle(selected)}`,
      `Session ID: ${selected.session_id ?? NOT_REPORTED}`,
      `${selected.last_provider ?? NOT_REPORTED} · ${selected.last_model ?? NOT_REPORTED} · ${selected.cwd ?? NOT_REPORTED}`,
      `Messages: ${formatCount(selected.messages)} · Events: ${formatCount(selected.events)} · Total tokens: ${formatTokens(selected.total_tokens)}`,
    ].join('\n')
    void copyWithFeedback(md)
  }

  const readerMeta = selected
    ? `${selected.last_provider ?? NOT_REPORTED} · ${selected.last_model ?? NOT_REPORTED} · ${selected.messages != null ? formatCount(selected.messages) + ' messages' : NOT_REPORTED} · ${selected.first_local_date ?? NOT_REPORTED}`
    : NOT_REPORTED

  return (
    <Page>
      <PageHeader title={strings.screens.archive.title} description={strings.screens.archive.description} />
      {coverageRows.length > 0 && (
        <PageSection title="Corpus coverage" onInfo={() => onOpenSource('count_conversations')}
          meta={<RecessedWell tone="frost" utilityIcon="evidence" tooltip={wellTips.corpus_coverage}>
            <span>{formatCount(coverageEnvelope?.returned)} sources</span>
          </RecessedWell>}>
          <BalancedCardGrid>
            {coverageRows.map(lane => (
              <BalancedCardGridItem key={lane.source} size="compact">
                <DataCard title={formatLabel(lane.source)} provider={lane.source} onInfo={() => onOpenSource('count_conversations')}>
                  <DataCardEvidenceRow><RecessedWell tone="quiet"><span>{formatLabel(lane.kind)}</span></RecessedWell></DataCardEvidenceRow>
                  <DataCardReading>{formatCount(lane.records)} records</DataCardReading>
                  <DataCardEvidenceRow>
                    <RecessedWell tone="quiet" utilityIcon="dateRange">
                      <span>{formatCount(lane.files)} {countNoun(lane.files, 'file')} · {lane.first_local_date && lane.last_local_date ? `${lane.first_local_date} → ${lane.last_local_date}` : lane.kind === 'tail' ? 'no fixed span' : NOT_REPORTED}</span>
                    </RecessedWell>
                  </DataCardEvidenceRow>
                </DataCard>
              </BalancedCardGridItem>
            ))}
          </BalancedCardGrid>
        </PageSection>
      )}
      <ListDetail
        list={
          <Card aria-label="Conversations" title="Conversations" actions={<HelpButton subject="Conversations" onClick={() => onOpenSource('convs')} />}
            toolbar={<>
              <InputGroup leading={<Search aria-hidden="true" />}
                actions={query.length > 0 && (
                  <Button variant="quiet" size="small" iconOnly onClick={() => setQuery('')} aria-label="Clear search"><X aria-hidden="true" /></Button>
                )}>
                <Input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search session metadata" aria-label="Search session metadata" />
              </InputGroup>
              <SegmentedButtons label="Source" value={srcFilter} onChange={setSrcFilter}
                options={['all', ...providerOptions].map(src => ({ id: src, label: src, provider: src === 'all' ? null : src }))} />
              <DataCardEvidenceRow>
                <SegmentedButtons label="Scope" value="all" onChange={() => {}}
                  options={[{ id: 'all', label: 'All sessions' }, { id: 'top', label: 'Top-level only', disabled: true, title: 'Palimpsest does not report session hierarchy here.' }]} />
                <RecessedWell tone="quiet"><span>{resultLine}</span></RecessedWell>
              </DataCardEvidenceRow>
            </>}>
            <PickList label="Conversations">
              {visibleSessions.slice(0, 50).map((c, idx) => (
                <PickRow
                  key={c.session_id ?? `session-${idx}`}
                  title={sessionTitle(c)}
                  current={selected?.session_id === c.session_id}
                  onPick={() => { setSelectedId(c.session_id ?? null); setChip('default') }}
                  meta={<>
                    <RecessedWell tone="violet"><ProviderName provider={c.last_provider}>{c.last_provider ?? NOT_REPORTED}</ProviderName></RecessedWell>
                    <PickRowClip>{c.cwd ?? NOT_REPORTED}</PickRowClip>
                    <PickRowSpacer />
                    <RecessedWell tone="quiet"><span>{c.first_local_date ?? NOT_REPORTED}</span></RecessedWell>
                  </>}
                />
              ))}
              {visibleSessions.length === 0 && (
                <RecessedWell tone={loadError ? 'critical' : 'quiet'}>
                  <span>{loadError ? `Conversations did not load. ${loadError}` : 'No conversation matches. Clear a filter or the search.'}</span>
                </RecessedWell>
              )}
            </PickList>
          </Card>
        }
        detail={
          <Card aria-label="Reader" title={selected ? sessionTitle(selected) : NOT_REPORTED}
            actions={<>
              <Button variant="quiet" size="small" onClick={copySummary}>{copied ? 'copied ✓' : 'copy summary'}</Button>
              <Button variant="quiet" size="small" onClick={openProvenance}>provenance</Button>
              <HelpButton subject="the reader" onClick={() => onOpenSource('reader', selected?.session_id
                ? { field: 'session_id', value: selected.session_id } : undefined)} />
            </>}
            toolbar={<>
              <DataCardEvidenceRow>
                <RecessedWell tone="quiet" utilityIcon="evidence"><span>{readerMeta}</span></RecessedWell>
              </DataCardEvidenceRow>
              <ChipFilterBar aria-label="Blocks" minSelected={1}
                chips={blockChips.map(([id, label, count]) => ({ id, label, counters: [{ text: String(count), tone: 'quiet' as const }] }))}
                selected={[chip]}
                onChange={next => { const picked = next.find(id => id !== chip); if (picked) setChip(picked as typeof chip) }} />
            </>}>
            <RecordBlock label="blocks" body="prose"
              meta={<RecessedWell tone="quiet"><span>counts only</span></RecessedWell>}
              end={<>
                <RecessedWell tone="quiet" utilityIcon="session"><span>{selected?.last_ts ?? NOT_REPORTED}</span></RecessedWell>
                <Button variant="quiet" size="small" aria-disabled="true"
                  aria-label="Copy unavailable: message text is private"
                  title="Copy unavailable: message text is private">
                  copy
                </Button>
              </>}>
              Message text is private, so this page shows session details and counts.
            </RecordBlock>
            {selected && (
              <RecordBlock label="session metadata" tone="frost" body="mono"
                meta={<RecessedWell tone="quiet"><span>{selected.last_model ?? NOT_REPORTED}</span></RecessedWell>}
                end={<RecessedWell tone="quiet" utilityIcon="session"><span>{selected.first_ts ?? NOT_REPORTED}</span></RecessedWell>}>
                {`Session ID: ${selected.session_id ?? NOT_REPORTED}\nWorking folder: ${selected.cwd ?? NOT_REPORTED}\nMessages: ${formatCount(selected.messages)} (user ${formatCount(selected.user_messages)}, assistant ${formatCount(selected.assistant_messages)}, tool results ${formatCount(selected.tool_results)})\nTokens: ${formatTokens(selected.total_tokens)} (input ${formatTokens(selected.input_tokens)}, output ${formatTokens(selected.output_tokens)}, cache read ${formatTokens(selected.cache_read_tokens)})\nCost reported by the source: ${formatUsd(selected.source_cost_usd)}`}
              </RecordBlock>
            )}
          </Card>
        }
      />
    </Page>
  )
}
