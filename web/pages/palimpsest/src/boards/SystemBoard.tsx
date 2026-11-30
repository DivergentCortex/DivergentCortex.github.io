import { useMemo, useState } from 'react'
import { Button } from '@/core/components/Button'
import { HelpButton } from '@/core/components/CardButtons'
import { RecessedWell, type WellTone } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import type { StatusKey } from '@/core/components/icons/VisageIcons'
import { Page, PageSection } from '@/core/layout/Page'
import helpConfig from '@palimpsest/help'
import strings from '@palimpsest/strings'
import { DeckSection } from '../controls/DeckSection'
import { formatAge, formatCount, formatLabel, NOT_REPORTED, T } from '../format/format'
import { PageHeader } from '@/core/components/PageHeader'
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
  onOpenSource: (sourceId: string) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

export function SystemArea({ apiData, onOpenSource, onOpenModal }: SystemAreaProps) {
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
  // component is the view's key, one row per service. The view currently serves collector:anthropic_usage_cli twice,
  // identical in every column (on the backend list); the list shows each component once.
  const componentRows = useMemo(() => {
    const rows = componentEnvelope && Array.isArray(componentEnvelope.rows) ? componentEnvelope.rows : []
    const seen = new Set<string>()
    return rows.filter(row => {
      const key = String(row.component ?? '')
      if (key && seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [componentEnvelope])

  const sysHealth = [
    {
      id: 'sys_services',
      valueState: servedValueState(health?.engine_value_state),
      label: 'engine',
      value: health?.engine_state ?? NOT_REPORTED,
      tone: toneForState(health?.engine_state),
      note: health
        ? `mode ${health.engine_mode ?? NOT_REPORTED} · heartbeat ${formatAge(health.engine_heartbeat_age_seconds)}`
        : NOT_REPORTED,
    },
    {
      id: 'sys_open_alerts',
      valueState: servedValueState(health?.open_alerts_value_state),
      label: 'open alerts',
      value: claudeAlertEnvelope?.available != null ? `${formatCount(claudeAlertEnvelope.available)} claude` : NOT_REPORTED,
      tone: 'quiet',
      note: tokenAlertEnvelope?.available != null
        ? `${formatCount(tokenAlertEnvelope.available)} token-check · claude-alerts`
        : 'claude-alerts',
    },
    {
      id: 'sys_database',
      valueState: servedValueState(health?.database_value_state),
      label: 'database',
      value: health?.database ?? NOT_REPORTED,
      tone: health ? (health.ok ? 'ok' : 'warning') : 'quiet',
      note: health
        ? `migrations ${health.migrations_applied ?? NOT_REPORTED} · open generations ${formatCount(health.open_generations)}`
        : NOT_REPORTED,
    },
    {
      id: 'sys_adapters',
      valueState: servedValueState(health?.adapters_value_state),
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
        note: '',
        unserved: 'UNSERVED: GET /api/db/tables (operations view db-tables) serves row counts per table. The view is not built yet, so nothing is captured.',
        help: panelHelp.dbTables ?? '',
        example: false,
        exampleWhy: '',
        hasMini: false,
        hasNums: false,
        nums: [],
        spec,
        onInfo: () => onOpenSource('dbTables'),
        onOpen: () => onOpenModal(spec),
      },
    ]
  }, [health, onOpenSource, onOpenModal])

  return (
    <>
      <Page>
        <PageHeader title={strings.screens.system.title} description={strings.screens.system.description} />
        <div className="cortex-health-grid">
          {sysHealth.map(h => (
            <div key={h.id} className="cortex-health" data-tone={h.tone} data-value-state={h.valueState}>
              <div className="cortex-health__top">
                <span className="cortex-health__light" aria-hidden="true" />
                <span className="cortex-health__label">{h.label}</span>
                <HelpButton subject={h.label} onClick={() => onOpenSource(h.id)} />
              </div>
              <span className="cortex-health__value">{h.value}</span>
              <span className="cortex-health__note">{h.note}</span>
            </div>
          ))}
        </div>

        <PageSection title={strings.showcase.sections.alerts} onInfo={() => onOpenSource('alerts')} className="cortex-row-list"
          meta={<>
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
            <RecessedWell tone="warning" statusIcon="attention">
              <span>{claudeAlertEnvelope?.available != null ? formatCount(claudeAlertEnvelope.available) : NOT_REPORTED} claude alerts</span>
            </RecessedWell>
            <RecessedWell tone="frost" utilityIcon="tokens">
              <span>{tokenAlertEnvelope?.available != null ? formatCount(tokenAlertEnvelope.available) : NOT_REPORTED} token-check alerts</span>
            </RecessedWell>
          </>}>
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
                        <span className="cortex-row__name">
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
                    <div className="cortex-row__facts">
                      <RecessedWell tone="violet" utilityIcon="evidence"><span>claude-alerts</span></RecessedWell>
                      <RecessedWell tone="quiet" utilityIcon="session"><span>session {a.session_id ?? NOT_REPORTED}</span></RecessedWell>
                    </div>
                    <p className="cortex-row__body">{a.detail ?? NOT_REPORTED}</p>
                  </div>
                  {isOpen && (
                    <div className="cortex-row__journal">
                      {JSON.stringify(a, null, 2)}
                    </div>
                  )}
                  <div className="cortex-row__actions">
                    <Button variant="quiet" size="small" onClick={toggle} title="Show the alert record details">
                      {isOpen ? 'Hide journal' : 'Show journal'}
                    </Button>
                    <span className="cortex-row__spacer" />
                    {st !== 'resolved' && (
                      <>
                        <Button variant="secondary" size="small" onClick={() => setAlertState(prev => ({ ...prev, [id]: 'ack' }))} title="Mark as seen; it stays open">
                          Acknowledge
                        </Button>
                        <Button variant="primary" size="small" onClick={() => setAlertState(prev => ({ ...prev, [id]: 'resolved' }))} title="Close this alert">
                          Resolve
                        </Button>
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
                        <span className="cortex-row__name">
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
                    <div className="cortex-row__facts">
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
                    <div className="cortex-row__journal">
                      {JSON.stringify(a, null, 2)}
                    </div>
                  )}
                  <div className="cortex-row__actions">
                    <Button variant="quiet" size="small" onClick={toggle} title="Show the alert record details">
                      {isOpen ? 'Hide journal' : 'Show journal'}
                    </Button>
                    <span className="cortex-row__spacer" />
                    {st !== 'resolved' && (
                      <>
                        <Button variant="secondary" size="small" onClick={() => setAlertState(prev => ({ ...prev, [id]: 'ack' }))} title="Mark as seen; it stays open">
                          Acknowledge
                        </Button>
                        <Button variant="primary" size="small" onClick={() => setAlertState(prev => ({ ...prev, [id]: 'resolved' }))} title="Close this alert">
                          Resolve
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </PageSection>

        <PageSection title={strings.showcase.sections.services} onInfo={() => onOpenSource('services')} className="cortex-row-list">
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
                  <div className="cortex-row__head">
                    <div className="cortex-row__chips">
                      <RecessedWell tone={tone} statusIcon={statusIconForTone(tone)}>
                        <span>{v.state ?? NOT_REPORTED}</span>
                      </RecessedWell>
                      <span className="cortex-row__name">
                        {v.component}
                      </span>
                    </div>
                  </div>
                  <div className="cortex-row__facts">
                    {facts.map(([k, val]) => (
                      <RecessedWell key={k} tone="quiet" utilityIcon={k === 'last activity' ? 'session' : 'evidence'}>
                        <span><span className="cortex-row__fact-key">{k}</span> {val}</span>
                      </RecessedWell>
                    ))}
                    <span className="cortex-row__spacer" />
                    <Button
                      variant="quiet"
                      size="small"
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
                      Log
                    </Button>
                    <Button
                      variant="consequential"
                      size="small"
                      onClick={() => setSvcArm(restartArmed ? null : { name: key, act: 'restart' })}
                      title="Restart. Click again to confirm."
                    >
                      {restartArmed ? 'Confirm restart' : 'Restart'}
                    </Button>
                    <Button
                      variant="destructive"
                      size="small"
                      onClick={() => setSvcArm(stopArmed ? null : { name: key, act: 'stop' })}
                      title="Stop. Click again to confirm."
                    >
                      {stopArmed ? 'Confirm stop' : 'Stop'}
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}
        </PageSection>
        <DeckSection
          title={strings.showcase.deck.system.title}
          meta={health?.database ? `${health.database} · ${health.migrations_applied ?? NOT_REPORTED} migrations` : NOT_REPORTED}
          onDeckInfo={() => onOpenSource('deck_system')}
          tiles={dbTiles}
        />
      </Page>
    </>
  )
}
