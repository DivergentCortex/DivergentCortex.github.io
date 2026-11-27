import { useEffect, useMemo, useRef, useState } from 'react'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import helpConfig from '@palimpsest/help'
import strings from '@palimpsest/strings'
import { copyText } from '../../../../../foundation/frontend/src/core/runtime/copyText'
import { formatCount, formatLabel, formatTokens, formatUsd, MONO, NOT_REPORTED, SANS, T } from '../format/format'
import { PageHeader } from '../PageHeader'
import type { CaptureEnvelope, ChartOrModalSpec, CorpusCoverageRow, CortexSessionRow } from '../data/types'

const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

const SRC_COLOR: Record<string, string> = {
  anthropic: T.s1,
  claude: T.s1,
  openai: T.bloom,
  codex: T.bloom,
  'google-gemini-cli': T.s3,
  gemini: T.s3,
  grok: T.s4,
  antigravity: '#FFC93D',
}

interface ArchiveAreaProps {
  apiData: Record<string, unknown>
  onOpenSource: (sourceId: string) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

export function ArchiveArea({ apiData, onOpenSource, onOpenModal }: ArchiveAreaProps) {
  const [query, setQuery] = useState('')
  const [srcFilter, setSrcFilter] = useState('all')
  const [scope, setScope] = useState<'all' | 'top'>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [chip, setChip] = useState('default')
  const [copied, setCopied] = useState('')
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
    const timer = window.setTimeout(() => setCopied(''), 1600)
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

  const trimmedQuery = query.trim().toLowerCase()
  const visibleSessions = useMemo(() => {
    return sessions.filter(s => {
      const provider = (s.last_provider ?? '').toLowerCase()
      const matchesSrc = srcFilter === 'all' || provider.includes(srcFilter)
      const haystack = `${s.session_id ?? ''} ${s.cwd ?? ''} ${s.last_model ?? ''} ${s.last_provider ?? ''}`.toLowerCase()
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

  const copyWithFeedback = async (text: string, key: string) => {
    const signal = lifecycleRef.current?.signal
    if (!signal || signal.aborted || text === NOT_REPORTED) return
    setCopied('')
    if (await copyText(text) && !signal.aborted) {
      setCopied(key)
    }
  }

  const blockChips: Array<[string, string, string]> = [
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

  const openProvenance = () => {
    if (!selected) return
    onOpenModal({
      kind: 'fields',
      sig: `prov:${selected.session_id ?? 'none'}`,
      title: 'Provenance',
      units: '',
      range: selected.session_id ?? NOT_REPORTED,
      help: 'Where this conversation came from and how Palimpsest indexed it.',
      harness: 'row-detail-drill · detail',
      fields: [
        { label: 'session_id', value: selected.session_id ?? NOT_REPORTED, color: T.text },
        { label: 'last_provider', value: selected.last_provider ?? NOT_REPORTED, color: T.text },
        { label: 'last_model', value: selected.last_model ?? NOT_REPORTED, color: T.text },
        { label: 'cwd', value: selected.cwd ?? NOT_REPORTED, color: T.text },
        { label: 'messages', value: formatCount(selected.messages), color: T.text },
        { label: 'events', value: formatCount(selected.events), color: T.text },
        { label: 'total_tokens', value: formatTokens(selected.total_tokens), color: T.text },
        { label: 'source_cost_usd', value: formatUsd(selected.source_cost_usd), color: T.text },
        { label: 'first_ts', value: selected.first_ts ?? NOT_REPORTED, color: T.text },
        { label: 'last_ts', value: selected.last_ts ?? NOT_REPORTED, color: T.text },
        { label: 'file_path', value: selected.file_path ?? NOT_REPORTED, color: T.steelBright },
      ],
    })
  }

  const copySummary = () => {
    if (!selected) return
    const md = [
      `# ${selected.session_id ?? NOT_REPORTED}`,
      `${selected.last_provider ?? NOT_REPORTED} · ${selected.last_model ?? NOT_REPORTED} · ${selected.cwd ?? NOT_REPORTED}`,
      `messages: ${formatCount(selected.messages)} · events: ${formatCount(selected.events)} · total_tokens: ${formatTokens(selected.total_tokens)}`,
    ].join('\n')
    void copyWithFeedback(md, 'all')
  }

  const readerMeta = selected
    ? `${selected.last_provider ?? NOT_REPORTED} · ${selected.last_model ?? NOT_REPORTED} · ${selected.messages != null ? formatCount(selected.messages) + ' messages' : NOT_REPORTED} · ${selected.first_local_date ?? NOT_REPORTED}`
    : NOT_REPORTED

  return (
    <main style={{ padding: '24px 28px 48px', display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '1560px', width: '100%' }}>
      <PageHeader title={strings.screens.archive.title} description={strings.screens.archive.description} />
      {coverageRows.length > 0 && (
        <section aria-label="Corpus coverage" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-xs)' }}>
            <RecessedWell tone="frost" utilityIcon="evidence" tooltip={wellTips.corpus_coverage}>
              <span>corpus coverage · {formatCount(coverageEnvelope?.returned)} lanes</span>
            </RecessedWell>
            <span style={{ flex: 1 }} />
            <button
              type="button"
              className="cortex-button"
              data-slot="button"
              data-variant="quiet"
              data-size="small"
              onClick={() => onOpenSource('count_conversations')}
              aria-label="What corpus coverage shows and where it comes from"
            >
              <span className="cortex-button__face">?</span>
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 'var(--cortex-space-sm)' }}>
            {coverageRows.map(lane => (
              <div
                key={lane.source}
                className="cortex-well"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--cortex-space-xs)',
                  padding: 'var(--cortex-space-sm) var(--cortex-space-md)',
                  fontFamily: 'var(--cortex-font-mono)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-xs)', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 'var(--cortex-text-data)', color: 'var(--cortex-panel-ink)' }}>{lane.source}</span>
                  <RecessedWell tone="quiet"><span>{formatLabel(lane.kind)}</span></RecessedWell>
                </div>
                <span style={{ fontSize: '1.125rem', fontVariantNumeric: 'tabular-nums', color: 'var(--cortex-data-frost)' }}>
                  {formatCount(lane.records)} records
                </span>
                <RecessedWell tone="quiet" utilityIcon="dateRange">
                  <span>{formatCount(lane.files)} files{lane.first_local_date && lane.last_local_date ? ` · ${lane.first_local_date} → ${lane.last_local_date}` : ''}</span>
                </RecessedWell>
              </div>
            ))}
          </div>
        </section>
      )}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <section
          aria-label="Conversations"
          className="cortex-panel"
          style={{
            flex: '1 1 360px',
            maxWidth: '460px',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            padding: '14px',
            borderRadius: '3px',
            boxShadow: '0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)',
          }}
        >
          <div
            className="cortex-well"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--cortex-space-sm)',
              padding: '0 var(--cortex-space-sm)',
            }}
          >
            <span aria-hidden="true" style={{ color: '#8A8AA8' }}>⌕</span>
            <input
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search every block"
              aria-label="Search"
              style={{
                flex: 1,
                minWidth: 0,
                padding: '9px 0',
                border: 0,
                background: 'transparent',
                color: '#D6D6E6',
                fontFamily: 'var(--cortex-font-mono)',
                fontSize: '0.875rem',
                outline: 'none',
              }}
            />
            {query.length > 0 && (
              <button
                type="button"
                className="cortex-button"
                data-slot="button"
                data-variant="quiet"
                data-size="small"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                data-icon-only=""
              >
                <span className="cortex-button__face">✕</span>
              </button>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-xs)' }}>
            <span className="cortex-row__title" style={{ flex: 1, fontSize: '0.8125rem' }}>Conversations</span>
            <button
              type="button"
              className="cortex-button"
              data-slot="button"
              data-variant="quiet"
              data-size="small"
              onClick={() => onOpenSource('convs')}
              aria-label="Where the conversation list comes from"
            >
              <span className="cortex-button__face">?</span>
            </button>
          </div>
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {['all', 'claude', 'codex', 'gemini', 'grok', 'antigravity'].map(src => (
              <button
                key={src}
                type="button"
                className="cortex-button"
                data-slot="button"
                data-variant="quiet"
                data-size="small"
                aria-pressed={srcFilter === src}
                onClick={() => setSrcFilter(src)}
              >
                <span className="cortex-button__face">{src}</span>
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: '#8A8AA8' }}>
            <span>scope</span>
            <div role="radiogroup" aria-label="Scope" data-segmented="true" className="cortex-radio-group">
              {([['all', 'main + subagents'], ['top', 'top-level only']] as const).map(([id, label]) => (
                <label key={id} className="cortex-choice">
                  <button
                    type="button"
                    role="radio"
                    className="cortex-radio"
                    data-state={scope === id ? 'checked' : 'unchecked'}
                    aria-checked={scope === id}
                    onClick={() => setScope(id)}
                  >
                    <span className="cortex-radio__indicator" />
                  </button>
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <span style={{ flex: 1 }} />
            <RecessedWell tone="quiet"><span>{resultLine}</span></RecessedWell>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '620px', overflowY: 'auto' }}>
            {visibleSessions.slice(0, 50).map((c, idx) => {
              const id = c.session_id ?? `session-${idx}`
              const isCurrent = selected?.session_id === c.session_id
              const srcColor = SRC_COLOR[c.last_provider ?? ''] ?? T.steelBright
              return (
                <button
                  key={id}
                  type="button"
                  className="palimpsest-conv-row"
                  onClick={() => { setSelectedId(c.session_id ?? null); setChip('default') }}
                  aria-current={isCurrent ? 'true' : undefined}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '3px',
                    padding: '9px 10px',
                    border: 0,
                    borderRadius: '2px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    color: 'inherit',
                    background: isCurrent ? 'linear-gradient(160deg, #2A2A3A, #16161F)' : 'transparent',
                    boxShadow: isCurrent ? 'inset 2px 0 0 #9B6BFF' : 'none',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.875rem',
                      lineHeight: 1.4,
                      color: 'var(--cortex-text-primary)',
                      display: '-webkit-box',
                      WebkitBoxOrient: 'vertical',
                      WebkitLineClamp: 2,
                      overflow: 'hidden',
                    }}
                  >
                    {c.session_id ?? NOT_REPORTED}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-xs)', flexWrap: 'wrap', fontFamily: 'var(--cortex-font-mono)', fontSize: 'var(--cortex-text-label)', color: 'var(--cortex-steel)' }}>
                    <RecessedWell tone="violet" style={{ color: srcColor }}>
                      <span>{c.last_provider ?? NOT_REPORTED}</span>
                    </RecessedWell>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
                      {c.cwd ?? NOT_REPORTED}
                    </span>
                    <span style={{ flex: 1 }} />
                    <RecessedWell tone="quiet"><span>{c.first_local_date ?? NOT_REPORTED}</span></RecessedWell>
                  </span>
                </button>
              )
            })}
            {visibleSessions.length === 0 && (
              <RecessedWell tone="quiet">
                <span>No conversation matches. Clear a filter or the search.</span>
              </RecessedWell>
            )}
          </div>
        </section>

        <section
          aria-label="Reader"
          className="cortex-panel"
          style={{
            flex: '3 1 520px',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            padding: '16px 18px',
            borderRadius: '3px',
            boxShadow: '0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--cortex-space-xs)' }}>
              <h2 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 500, lineHeight: 1.4, color: 'var(--cortex-panel-ink)' }}>
                {selected?.session_id ?? NOT_REPORTED}
              </h2>
              <RecessedWell tone="quiet" utilityIcon="evidence" style={{ alignSelf: 'flex-start' }}>
                <span>{readerMeta}</span>
              </RecessedWell>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button type="button" className="cortex-button" data-slot="button" data-variant="quiet" data-size="small" onClick={copySummary}>
                <span className="cortex-button__face">{copied === 'all' ? 'copied ✓' : 'copy summary'}</span>
              </button>
              <button type="button" className="cortex-button" data-slot="button" data-variant="quiet" data-size="small" onClick={openProvenance}>
                <span className="cortex-button__face">provenance</span>
              </button>
              <button
                type="button"
                className="cortex-button"
                data-slot="button"
                data-variant="quiet"
                data-size="small"
                onClick={() => onOpenSource('reader')}
                aria-label="Where the reader text comes from"
              >
                <span className="cortex-button__face">?</span>
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {blockChips.map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                className="cortex-chip-bar__chip"
                aria-pressed={chip === id}
                onClick={() => setChip(id)}
              >
                {label}
                <span className="cortex-chip-bar__counter">{count}</span>
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <article
              className="cortex-panel"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                padding: '10px 14px',
                borderRadius: '2px',
                boxShadow: `inset 2px 0 0 ${T.steel}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontFamily: 'var(--cortex-font-mono)', fontSize: 'var(--cortex-text-label)' }}>
                <span style={{ textTransform: 'uppercase', letterSpacing: 'var(--cortex-tracking-label)', color: 'var(--cortex-steel)' }}>blocks</span>
                <RecessedWell tone="quiet"><span>{NOT_REPORTED}</span></RecessedWell>
                <span style={{ flex: 1 }} />
                <RecessedWell tone="quiet" utilityIcon="session"><span>{selected?.last_ts ?? NOT_REPORTED}</span></RecessedWell>
                <button
                  type="button"
                  className="cortex-button"
                  data-slot="button"
                  data-variant="quiet"
                  data-size="small"
                  aria-disabled="true"
                  aria-label="Copy unavailable: message block bodies are not reported"
                  title="Copy unavailable: message block bodies are not reported"
                >
                  <span className="cortex-button__face">{copied === 'b0' ? 'copied ✓' : 'copy'}</span>
                </button>
              </div>
              <div className="cortex-well" style={{ padding: 'var(--cortex-space-sm) var(--cortex-space-md)', fontFamily: SANS, fontSize: 'var(--cortex-text-body)', lineHeight: 1.6, color: 'var(--cortex-steel-bright)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                Message block bodies: {NOT_REPORTED} (captured corpus-cortex-sessions carries session metadata and counts only).
              </div>
            </article>
            {selected && (
              <article
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  padding: '10px 14px',
                  borderRadius: '2px',
                  background: 'rgba(94,231,255,0.05)',
                  boxShadow: `inset 2px 0 0 ${T.s1}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontFamily: 'var(--cortex-font-mono)', fontSize: 'var(--cortex-text-label)' }}>
                  <span style={{ textTransform: 'uppercase', letterSpacing: 'var(--cortex-tracking-label)', color: 'var(--cortex-data-frost)' }}>session metadata</span>
                  <RecessedWell tone="quiet"><span>{selected.last_model ?? NOT_REPORTED}</span></RecessedWell>
                  <span style={{ flex: 1 }} />
                  <RecessedWell tone="quiet" utilityIcon="session"><span>{selected.first_ts ?? NOT_REPORTED}</span></RecessedWell>
                </div>
                <div className="cortex-well" style={{ padding: 'var(--cortex-space-sm) var(--cortex-space-md)', fontFamily: MONO, fontSize: 'var(--cortex-text-data)', lineHeight: 1.6, color: 'var(--cortex-text-primary)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                  {`cwd: ${selected.cwd ?? NOT_REPORTED}\nmessages: ${formatCount(selected.messages)} (user ${formatCount(selected.user_messages)}, assistant ${formatCount(selected.assistant_messages)}, tool_results ${formatCount(selected.tool_results)})\ntokens: ${formatTokens(selected.total_tokens)} (input ${formatTokens(selected.input_tokens)}, output ${formatTokens(selected.output_tokens)}, cache_read ${formatTokens(selected.cache_read_tokens)})\nsource_cost_usd: ${formatUsd(selected.source_cost_usd)}`}
                </div>
              </article>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
