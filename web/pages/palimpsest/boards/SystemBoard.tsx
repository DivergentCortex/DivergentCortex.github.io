import { useState, type ReactNode } from 'react'
import { ContentState } from '@/core/components/ContentState'
import { PageHeader } from '@/core/components/PageHeader'
import { Page } from '@/core/layout/Page'
import { WorkspaceSplit } from '@/core/layout/Workspace'
import strings from '../config/page-text.json'
import { formatLabel } from '../format/format'
import { useServiceActions, type ServiceActionName } from '../data/useServiceActions'
import type {
  AdapterStatusRow,
  CaptureEnvelope,
  ChartOrModalSpec,
  ClaudeAlertRow,
  CollectorStatusRow,
  ComponentHealthRow,
  HealthCapture,
  TokenCheckAlertRow,
} from '../data/types'
import { SystemAlerts, type AlertTab } from './system/SystemAlerts'
import { SystemDatabase } from './system/SystemDatabase'
import { RecordDialog } from './system/SystemDialogs'
import { SystemLights } from './system/SystemLights'
import { ServiceLog } from './system/SystemLog'
import { CollectorGroup, CoreGroup, SourceGroup } from './system/SystemServices'
import { claudeAlertKey, claudeAlertTitle, collectorKey, tokenAlertKey, tokenAlertTitle } from './system/systemFace'

/** What the open dialog shows, held as a key so it follows the read. */
type Selection =
  | { group: 'source' | 'collector' | 'alert'; key: string }
  | { group: 'core'; key: 'engine' | 'api' }

const SERVICE_ACTIONS: readonly ServiceActionName[] = ['restart', 'stop']

interface SystemAreaProps {
  apiData: Record<string, unknown>
  pending: Record<string, boolean>
  onOpenSource: (sourceId: string, match?: { field: string; value: string }) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

export function SystemArea({ apiData, pending, onOpenSource, onOpenModal }: SystemAreaProps) {
  const [selected, setSelected] = useState<Selection | null>(null)
  const [alertTab, setAlertTab] = useState<AlertTab>('open')
  const { alertMarks, runAction } = useServiceActions()

  const health = apiData.health as HealthCapture | undefined
  const components = apiData['component-health'] as CaptureEnvelope<ComponentHealthRow> | undefined
  const apiService = components?.rows?.find(row => row.component === 'api')
  const claudeAlerts = apiData['claude-alerts'] as CaptureEnvelope<ClaudeAlertRow> | undefined
  const tokenAlerts = apiData['claude-token-check-alerts'] as CaptureEnvelope<TokenCheckAlertRow> | undefined
  const adapters = apiData['adapter-status'] as CaptureEnvelope<AdapterStatusRow> | undefined
  const collectors = apiData['collector-status'] as CaptureEnvelope<CollectorStatusRow> | undefined

  const noRunLog = <ContentState status="empty" detail="The demo holds no run log for this service." />

  const dialog = () => {
    if (!selected) return null
    const { group, key } = selected
    const service = (title: string, record: object | undefined, log: ReactNode, help: string, match?: { field: string; value: string }) => record && (
      <RecordDialog key={`${group}:${key}`} title={title} record={record} actions={SERVICE_ACTIONS} log={log}
        onAction={action => runAction(action, key)} onHelp={() => onOpenSource(help, match)} onClose={() => setSelected(null)} />
    )
    if (group === 'source') {
      return service(formatLabel(key), adapters?.rows?.find(row => row.source === key),
        <ServiceLog kind="source" serviceKey={key} />, 'sys_sources', { field: 'source', value: key })
    }
    if (group === 'collector') {
      const row = collectors?.rows?.find(candidate => collectorKey(candidate) === key)
      return row && service(formatLabel(row.collector), row, noRunLog, 'services', { field: 'collector', value: row.collector })
    }
    if (group === 'core') {
      return key === 'engine'
        ? service(key, health, <ServiceLog kind="engine" serviceKey={key} />, 'sys_services')
        : service(key, apiService, noRunLog, 'sys_core')
    }
    const claude = claudeAlerts?.rows?.find(row => claudeAlertKey(row) === key)
    const token = tokenAlerts?.rows?.find(row => tokenAlertKey(row) === key)
    const record = claude ?? token
    if (!record) return null
    const mark = alertMarks[key]
    return (
      <RecordDialog key={key} title={claude ? claudeAlertTitle(claude) : tokenAlertTitle(record)} record={record}
        actions={mark === 'resolved' ? [] : ['acknowledge', 'resolve']} onAction={action => runAction(action, key)}
        mark={mark === 'ack' ? 'acknowledged' : mark === 'resolved' ? 'resolved' : 'new'}
        onHelp={() => onOpenSource('alerts')} onClose={() => setSelected(null)} />
    )
  }

  return (
    <Page>
      <PageHeader title={strings.screens.system.title} description={strings.screens.system.description} />
      <SystemLights state={health} pending={Boolean(pending.health)} claudeAlerts={claudeAlerts} tokenAlerts={tokenAlerts}
        alertsPending={Boolean(pending['claude-alerts'])} onOpenSource={onOpenSource} />
      <WorkspaceSplit>
        <SystemAlerts claudeAlerts={claudeAlerts} tokenAlerts={tokenAlerts}
          pending={Boolean(pending['claude-alerts'] || pending['claude-token-check-alerts'])}
          tab={alertTab} onTab={setAlertTab} marks={alertMarks}
          onOpen={key => setSelected({ group: 'alert', key })} onInfo={() => onOpenSource('alerts')} />
        <CollectorGroup envelope={collectors} pending={Boolean(pending['collector-status'])}
          onOpen={key => setSelected({ group: 'collector', key })} onInfo={() => onOpenSource('services')} />
      </WorkspaceSplit>
      <SourceGroup envelope={adapters} pending={Boolean(pending['adapter-status'])}
        onOpen={key => setSelected({ group: 'source', key })} onInfo={() => onOpenSource('sys_sources')} />
      <CoreGroup engine={health} api={apiService} pending={Boolean(pending['component-health'])}
        onOpen={key => setSelected({ group: 'core', key })} onInfo={() => onOpenSource('sys_core')} />
      <SystemDatabase health={health} onOpenSource={onOpenSource} onOpenModal={onOpenModal} />
      {dialog()}
    </Page>
  )
}
