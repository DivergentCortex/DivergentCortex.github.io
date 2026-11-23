import { useMemo, useState } from 'react'
import { RecessedWell, type WellTone } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import type { StatusKey } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import helpConfig from '../../config/help.config.json'
import strings from '../../config/strings.json'
import { DeckSection } from '../controls/DeckSection'
import { formatAge, formatCount, formatLabel, NOT_REPORTED, T } from '../format/format'
import { PageHeader } from '../PageHeader'
import type { CaptureEnvelope, ChartOrModalSpec, ClaudeAlertRow, ComponentHealthRow, HealthCapture, TileItem, TokenCheckAlertRow } from '../data/types'

const panelHelp = (helpConfig as unknown as { $panel_descriptions?: Record<string, string> }).$panel_descriptions ?? {}

function toneForState(state: string | null | undefined): WellTone {
  if (!state) return 'quiet'
  if (state === 'ok' || state === 'running') return 'ok'
  if (state === 'processing') return 'violet'
  if (state === 'failing' || state === 'unavailable') return 'critical'
  if (state === 'stalled' || state === 'degraded') return 'warning'
  return 'quiet'
}

function statusIconForTone(tone: WellTone): StatusKey {
  if (tone === 'ok') return 'working'
  if (tone === 'warning' || tone === 'sodium') return 'attention'
  if (tone === 'critical') return 'blocked'
  if (tone === 'frost') return 'reviewing'
  return 'idle'
}

interface SystemAreaProps {
  apiData: Record<string, unknown>
  showHarness: boolean
  onOpenSource: (sourceId: string) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

export function SystemArea({ apiData, showHarness, onOpenSource, onOpenModal }: SystemAreaProps) {
  const [alertTab, setAlertTab] = useState<'open' | 'resolved'>('open')
  const [alertState, setAlertState] = useState<Record<string, 'ack' | 'resolved'>>({})
  const [openJournal, setOpenJournal] = useState<Record<string, boolean>>({})
  const [svcArm, setSvcArm] = useState<{ name: string; act: 'restart' | 'stop' } | null>(null)

  const health = apiData.health as HealthCapture | undefined
  const claudeAlertEnvelope = apiData['claude-alerts'] as CaptureEnvelope<ClaudeAlertRow> | undefined
  const claudeAlertRows = useMemo(
    () => (claudeAlertEnvelope && Array.isArray(claudeAlertEnvelope.rows) ? claudeAlertEnvelope.rows : []),
    [claudeAlertEnvelope],
  )
  const tokenAlertEnvelope = apiData['claude-token-check-alerts'] as CaptureEnvelope<TokenCheckAlertRow> | undefined
  const alertRows = useMemo(
    () => (tokenAlertEnvelope && Array.isArray(tokenAlertEnvelope.rows) ? tokenAlertEnvelope.rows : []),
    [tokenAlertEnvelope],
  )
  const componentEnvelope = apiData['component-health'] as CaptureEnvelope<ComponentHealthRow> | undefined
  const componentRows = useMemo(
    () => (componentEnvelope && Array.isArray(componentEnvelope.rows) ? componentEnvelope.rows : []),
    [componentEnvelope],
  )

  const sysHealth = [
    {
      id: 'sys_services',
      label: 'engine',
      value: health?.engine_state ?? NOT_REPORTED,
      tone: toneForState(health?.engine_state),
      note: health
        ? `mode ${health.engine_mode ?? NOT_REPORTED} · heartbeat ${formatAge(health.engine_heartbeat_age_seconds)}`
        : NOT_REPORTED,
    },
    {
      id: 'sys_open_alerts',
      label: 'open alerts',
      value: claudeAlertEnvelope?.available != null ? `${formatCount(claudeAlertEnvelope.available)} claude` : NOT_REPORTED,
      tone: 'quiet',
      note: tokenAlertEnvelope?.available != null
        ? `${formatCount(tokenAlertEnvelope.available)} token-check · claude-alerts`
        : 'claude-alerts',
    },
    {
      id: 'sys_database',
      label: 'database',
      value: health?.database ?? NOT_REPORTED,
      tone: health ? (health.ok ? 'ok' : 'warning') : 'quiet',
      note: health
        ? `migrations ${health.migrations_applied ?? NOT_REPORTED} · open generations ${formatCount(health.open_generations)}`
        : NOT_REPORTED,
    },
    {
      id: 'sys_node',
      label: 'adapters',
      value: health?.adapters_failing != null ? `${health.adapters_failing} failing` : NOT_REPORTED,
      tone: 'quiet',
      note: health
        ? `processing ${health.adapters_processing ?? NOT_REPORTED} · unavailable ${health.adapters_unavailable ?? NOT_REPORTED}`
        : NOT_REPORTED,
    },
  ]

  const visibleClaudeAlerts = claudeAlertRows.filter((row, idx) => {
    const id = `claude-${row.session_id ?? 's'}-${row.alert_kind ?? 'a'}-${row.observed_at ?? idx}`
    const st = alertState[id]
    return alertTab === 'open' ? st !== 'resolved' : st === 'resolved'
  })

  const visibleAlerts = alertRows.filter((row, idx) => {
    const id = `${row.exact_model ?? 'm'}-${row.alert_kind ?? 'a'}-${row.observed_on ?? idx}`
    const st = alertState[id]
    return alertTab === 'open' ? st !== 'resolved' : st === 'resolved'
  })

  const dbTiles = useMemo<TileItem[]>(() => {
    const spec: ChartOrModalSpec = {
      kind: 'fields',
      sig: 'sys:dbTables',
      title: strings.showcase.panels.dbTables,
      units: 'rows',
      range: health?.database ?? NOT_REPORTED,
      help: panelHelp.dbTables ?? '',
      harness: 'ranked-bar-drill',
      fields: [
        { label: 'database', value: health?.database ?? NOT_REPORTED, color: T.text },
        { label: 'migrations_applied', value: health?.migrations_applied != null ? String(health.migrations_applied) : NOT_REPORTED, color: T.text },
        { label: 'latest_migration', value: health?.latest_migration ?? NOT_REPORTED, color: T.steelBright },
        { label: 'table row counts', value: NOT_REPORTED, color: T.steelBright },
      ],
    }
    return [
      {
        id: 'dbTables',
        title: strings.showcase.panels.dbTables,
        range: health?.database ?? NOT_REPORTED,
        value: NOT_REPORTED,
        note: 'db-tables view not in capture',
        valueColor: '#ECE6FF',
        help: panelHelp.dbTables ?? '',
        example: true,
        exampleWhy: 'No db-tables capture route exists yet.',
        hasMini: false,
        hasNums: false,
        nums: [],
        harness: '● ranked-bar-drill',
        harnessColor: '#8A8AA8',
        spec,
        onInfo: () => onOpenSource('dbTables'),
        onOpen: () => onOpenModal(spec),
      },
    ]
  }, [health, onOpenSource, onOpenModal])

  return (
    <>
      <main style={{ padding: '24px 28px 0', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1560px', width: '100%' }}>
        <PageHeader title={strings.screens.system.title} description={strings.screens.system.description} />
        <div className="cortex-health-grid">
          {sysHealth.map(h => (
            <div key={h.id} className="cortex-health" data-tone={h.tone}>
              <div className="cortex-health__top">
                <span className="cortex-health__light" aria-hidden="true" />
                <span className="cortex-health__label">{h.label}</span>
                <span style={{ flex: 1 }} />
                <button
                  type="button"
                  className="cortex-button"
                  data-slot="button"
                  data-variant="quiet"
                  data-size="small"
                  onClick={() => onOpenSource(h.id)}
                  aria-label="What this health light measures"
                >
                  <span className="cortex-button__face">?</span>
                </button>
              </div>
              <span className="cortex-health__value">{h.value}</span>
              <span className="cortex-health__note">{h.note}</span>
            </div>
          ))}
        </div>

        <section aria-label="Alerts" className="cortex-row-list">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px 14px', flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontFamily: 'var(--cortex-font-display)', fontWeight: 400, fontSize: '1.5rem', color: 'var(--cortex-panel-ink)' }}>
              {strings.showcase.sections.alerts}
            </h2>
            <button
              type="button"
              className="cortex-button"
              data-slot="button"
              data-variant="quiet"
              data-size="small"
              onClick={() => onOpenSource('alerts')}
              aria-label="What this section shows and where it comes from"
            >
              <span className="cortex-button__face">?</span>
            </button>
            <div role="radiogroup" aria-label="Alert status" data-segmented="true" className="cortex-radio-group">
              {(['open', 'resolved'] as const).map(tab => (
                <label key={tab} className="cortex-choice">
                  <button
                    type="button"
                    role="radio"
                    className="cortex-radio"
                    data-state={alertTab === tab ? 'checked' : 'unchecked'}
                    aria-checked={alertTab === tab}
                    onClick={() => setAlertTab(tab)}
                  >
                    <span className="cortex-radio__indicator" />
                  </button>
                  <span>{tab}</span>
                </label>
              ))}
            </div>
            <span style={{ flex: 1 }} />
            <RecessedWell tone="warning" statusIcon="attention">
              <span>{claudeAlertEnvelope?.available != null ? formatCount(claudeAlertEnvelope.available) : NOT_REPORTED} claude alerts</span>
            </RecessedWell>
            <RecessedWell tone="frost" utilityIcon="tokens">
              <span>{tokenAlertEnvelope?.available != null ? formatCount(tokenAlertEnvelope.available) : NOT_REPORTED} token-check alerts</span>
            </RecessedWell>
          </div>
          {visibleClaudeAlerts.length === 0 && visibleAlerts.length === 0 && (
            <article className="cortex-row" data-plain="" data-tone="ok">
              <div className="cortex-row__main">
                <span className="cortex-row__title">Nothing here.</span>
              </div>
            </article>
          )}
          {visibleClaudeAlerts.map((a, idx) => {
            const id = `claude-${a.session_id ?? 's'}-${a.alert_kind ?? 'a'}-${a.observed_at ?? idx}`
            const st = alertState[id]
            const isOpen = Boolean(openJournal[id])
            const sevTone = a.severity === 'critical' ? 'critical' : a.severity === 'warning' ? 'warning' : 'frost'
            const stateLabel = st === 'ack' ? 'acknowledged' : st === 'resolved' ? 'resolved' : 'new'
            const stateTone = st === 'ack' ? 'violet' : st === 'resolved' ? 'ok' : 'sodium'
            const toggle = () => setOpenJournal(prev => ({ ...prev, [id]: !prev[id] }))
            return (
              <article key={id} className="cortex-row" data-plain="" data-tone={sevTone} data-open={isOpen ? 'true' : 'false'}>
                <div className="cortex-row__main">
                  <div
                    className="cortex-row__hit"
                    role="button"
                    tabIndex={0}
                    onClick={toggle}
                    onKeyDown={event => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        toggle()
                      }
                    }}
                    aria-expanded={isOpen}
                    title={isOpen ? 'Hide details' : 'Show details'}
                  >
                    <div className="cortex-row__head">
                      <div className="cortex-row__chips">
                        <RecessedWell tone={sevTone} statusIcon={statusIconForTone(sevTone)}>
                          <span>{a.severity ?? NOT_REPORTED}</span>
                        </RecessedWell>
                        <span className="cortex-row__title" style={{ fontFamily: 'var(--cortex-font-sans)', fontSize: '0.9375rem', whiteSpace: 'normal' }}>
                          {formatLabel(a.alert_kind)} · {a.project ?? NOT_REPORTED}
                        </span>
                        <RecessedWell tone={stateTone} statusIcon={statusIconForTone(stateTone)}>
                          <span>{stateLabel}</span>
                        </RecessedWell>
                      </div>
                      <span className="cortex-row__end">
                        <span>{a.observed_at ?? NOT_REPORTED}</span>
                        <span className="cortex-row__chev" aria-hidden="true">{isOpen ? '▴' : '▾'}</span>
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--cortex-space-xs)' }}>
                      <RecessedWell tone="violet" utilityIcon="evidence"><span>claude-alerts</span></RecessedWell>
                      <RecessedWell tone="quiet" utilityIcon="session"><span>session {a.session_id ?? NOT_REPORTED}</span></RecessedWell>
                    </div>
                    <p className="cortex-row__body">{a.detail ?? NOT_REPORTED}</p>
                  </div>
                  {isOpen && (
                    <div
                      className="cortex-well"
                      style={{
                        padding: 'var(--cortex-space-sm) var(--cortex-space-md)',
                        fontFamily: 'var(--cortex-font-mono)',
                        fontSize: 'var(--cortex-text-label)',
                        lineHeight: 1.6,
                        color: 'var(--cortex-steel-bright)',
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {JSON.stringify(a, null, 2)}
                    </div>
                  )}
                  <div className="cortex-row__actions">
                    <button
                      type="button"
                      className="cortex-button"
                      data-slot="button"
                      data-variant="quiet"
                      data-size="small"
                      onClick={toggle}
                      title="Show the alert record details"
                    >
                      <span className="cortex-button__face">{isOpen ? 'Hide journal' : 'Show journal'}</span>
                    </button>
                    <span style={{ flex: 1 }} />
                    {st !== 'resolved' && (
                      <>
                        <button
                          type="button"
                          className="cortex-button"
                          data-slot="button"
                          data-variant="secondary"
                          data-size="small"
                          onClick={() => setAlertState(prev => ({ ...prev, [id]: 'ack' }))}
                          title="Mark as seen; it stays open"
                        >
                          <span className="cortex-button__face">Acknowledge</span>
                        </button>
                        <button
                          type="button"
                          className="cortex-button"
                          data-slot="button"
                          data-variant="primary"
                          data-size="small"
                          onClick={() => setAlertState(prev => ({ ...prev, [id]: 'resolved' }))}
                          title="Close this alert"
                        >
                          <span className="cortex-button__face">Resolve</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
          {visibleAlerts.map((a, idx) => {
            const id = `${a.exact_model ?? 'm'}-${a.alert_kind ?? 'a'}-${a.observed_on ?? idx}`
            const st = alertState[id]
            const isOpen = Boolean(openJournal[id])
            const stateLabel = st === 'ack' ? 'acknowledged' : st === 'resolved' ? 'resolved' : 'new'
            const stateTone = st === 'ack' ? 'violet' : st === 'resolved' ? 'ok' : 'sodium'
            const toggle = () => setOpenJournal(prev => ({ ...prev, [id]: !prev[id] }))
            return (
              <article key={id} className="cortex-row" data-plain="" data-tone="warning" data-open={isOpen ? 'true' : 'false'}>
                <div className="cortex-row__main">
                  <div
                    className="cortex-row__hit"
                    role="button"
                    tabIndex={0}
                    onClick={toggle}
                    onKeyDown={event => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        toggle()
                      }
                    }}
                    aria-expanded={isOpen}
                    title={isOpen ? 'Hide details' : 'Show details'}
                  >
                    <div className="cortex-row__head">
                      <div className="cortex-row__chips">
                        <RecessedWell tone="warning" statusIcon="attention"><span>warning</span></RecessedWell>
                        <span className="cortex-row__title" style={{ fontFamily: 'var(--cortex-font-sans)', fontSize: '0.9375rem', whiteSpace: 'normal' }}>
                          {a.exact_model ?? NOT_REPORTED} · {formatLabel(a.alert_kind)}
                        </span>
                        <RecessedWell tone={stateTone as WellTone} statusIcon={statusIconForTone(stateTone as WellTone)}>
                          <span>{stateLabel}</span>
                        </RecessedWell>
                      </div>
                      <span className="cortex-row__end">
                        <span>observed {a.observed_on ?? NOT_REPORTED}</span>
                        <span className="cortex-row__chev" aria-hidden="true">{isOpen ? '▴' : '▾'}</span>
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--cortex-space-xs)' }}>
                      <RecessedWell tone="frost" utilityIcon="tokens"><span>{formatLabel(a.alert_kind)}</span></RecessedWell>
                      <RecessedWell tone="quiet" utilityIcon="evidence"><span>tokenizer {a.tokenizer_version ?? NOT_REPORTED}</span></RecessedWell>
                      <RecessedWell tone="quiet" utilityIcon="tokens"><span>text shift {a.text_only_median_shift_tokens ?? NOT_REPORTED}</span></RecessedWell>
                      <RecessedWell tone="quiet" utilityIcon="tokens"><span>tool shift {a.tool_call_overhead_shift_tokens ?? NOT_REPORTED}</span></RecessedWell>
                    </div>
                    <p className="cortex-row__body">
                      {`text-only messages ${formatCount(a.text_only_messages)} (7 days ${formatCount(a.text_only_messages_7d)}) · median tool-call overhead ${formatCount(a.tool_call_median_overhead_tokens)} tokens`}
                    </p>
                  </div>
                  {isOpen && (
                    <div
                      className="cortex-well"
                      style={{
                        padding: 'var(--cortex-space-sm) var(--cortex-space-md)',
                        fontFamily: 'var(--cortex-font-mono)',
                        fontSize: 'var(--cortex-text-label)',
                        lineHeight: 1.6,
                        color: 'var(--cortex-steel-bright)',
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {JSON.stringify(a, null, 2)}
                    </div>
                  )}
                  <div className="cortex-row__actions">
                    <button
                      type="button"
                      className="cortex-button"
                      data-slot="button"
                      data-variant="quiet"
                      data-size="small"
                      onClick={toggle}
                      title="Show the alert record details"
                    >
                      <span className="cortex-button__face">{isOpen ? 'Hide journal' : 'Show journal'}</span>
                    </button>
                    <span style={{ flex: 1 }} />
                    {st !== 'resolved' && (
                      <>
                        <button
                          type="button"
                          className="cortex-button"
                          data-slot="button"
                          data-variant="secondary"
                          data-size="small"
                          onClick={() => setAlertState(prev => ({ ...prev, [id]: 'ack' }))}
                          title="Mark as seen; it stays open"
                        >
                          <span className="cortex-button__face">Acknowledge</span>
                        </button>
                        <button
                          type="button"
                          className="cortex-button"
                          data-slot="button"
                          data-variant="primary"
                          data-size="small"
                          onClick={() => setAlertState(prev => ({ ...prev, [id]: 'resolved' }))}
                          title="Close this alert"
                        >
                          <span className="cortex-button__face">Resolve</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </section>

        <section aria-label="Services" className="cortex-row-list">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 style={{ margin: '4px 0 0', fontFamily: 'var(--cortex-font-display)', fontWeight: 400, fontSize: '1.5rem', color: 'var(--cortex-panel-ink)' }}>
              {strings.showcase.sections.services}
            </h2>
            <span style={{ flex: 1 }} />
            <button
              type="button"
              className="cortex-button"
              data-slot="button"
              data-variant="quiet"
              data-size="small"
              onClick={() => onOpenSource('services')}
              aria-label="What this section shows and where it comes from"
            >
              <span className="cortex-button__face">?</span>
            </button>
          </div>
          {componentRows.map((v, idx) => {
            const tone = toneForState(v.state)
            const key = `${v.component}-${idx}`
            const restartArmed = svcArm?.name === key && svcArm.act === 'restart'
            const stopArmed = svcArm?.name === key && svcArm.act === 'stop'
            const facts: Array<[string, string]> = [
              ['kind', formatLabel(v.kind)],
              ['last activity', v.last_activity_at ?? NOT_REPORTED],
              ...(v.detail ? [['detail', v.detail] as [string, string]] : []),
            ]
            return (
              <article key={key} className="cortex-row" data-plain="" data-tone={tone}>
                <div className="cortex-row__main">
                  <div className="cortex-row__head" style={{ alignItems: 'center' }}>
                    <div className="cortex-row__chips">
                      <RecessedWell tone={tone} statusIcon={statusIconForTone(tone)}>
                        <span>{v.state ?? NOT_REPORTED}</span>
                      </RecessedWell>
                      <span className="cortex-row__title" style={{ fontFamily: 'var(--cortex-font-sans)', fontSize: '0.9375rem' }}>
                        {v.component}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--cortex-space-xs)' }}>
                    {facts.map(([k, val]) => (
                      <RecessedWell key={k} tone="quiet" utilityIcon={k === 'last activity' ? 'session' : 'evidence'}>
                        <span><span style={{ color: 'var(--cortex-steel)' }}>{k}</span> {val}</span>
                      </RecessedWell>
                    ))}
                    <span style={{ flex: 1 }} />
                    <button
                      type="button"
                      className="cortex-button"
                      data-slot="button"
                      data-variant="quiet"
                      data-size="small"
                      onClick={() =>
                        onOpenModal({
                          kind: 'fields',
                          sig: `lg:${key}`,
                          title: `${v.component} log`,
                          units: 'service events',
                          range: v.last_activity_at ?? NOT_REPORTED,
                          help: 'Service log streaming is not included in the static post_api capture.',
                          harness: '+ log-stream (component)',
                          fields: [
                            { label: 'component', value: v.component, color: T.text },
                            { label: 'state', value: v.state ?? NOT_REPORTED, color: T.text },
                            { label: 'detail', value: v.detail ?? NOT_REPORTED, color: T.steelBright },
                            { label: 'log stream', value: NOT_REPORTED, color: T.steelBright },
                          ],
                        })
                      }
                      title="Open the last 100 events from this service"
                    >
                      <span className="cortex-button__face">Log</span>
                    </button>
                    <button
                      type="button"
                      className="cortex-button"
                      data-slot="button"
                      data-variant="consequential"
                      data-size="small"
                      onClick={() => setSvcArm(restartArmed ? null : { name: key, act: 'restart' })}
                      title="Restart. Click again to confirm."
                    >
                      <span className="cortex-button__face">{restartArmed ? 'Confirm restart' : 'Restart'}</span>
                    </button>
                    <button
                      type="button"
                      className="cortex-button"
                      data-slot="button"
                      data-variant="destructive"
                      data-size="small"
                      onClick={() => setSvcArm(stopArmed ? null : { name: key, act: 'stop' })}
                      title="Stop. Click again to confirm."
                    >
                      <span className="cortex-button__face">{stopArmed ? 'Confirm stop' : 'Stop'}</span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </section>
      </main>
      <DeckSection
        title={strings.showcase.deck.system.title}
        meta={health?.database ? `${health.database} · ${health.migrations_applied ?? NOT_REPORTED} migrations` : NOT_REPORTED}
        onDeckInfo={() => onOpenSource('deck_system')}
        tiles={dbTiles}
        showHarness={showHarness}
      />
    </>
  )
}
