import { useState } from 'react'
import { Button } from '@/core/components/Button'
import { Dialog } from '@/core/components/Dialog'
import { FactWell } from '@/core/components/OverviewModal'
import { PageHeader } from '@/core/components/PageHeader'
import { RadioGroup } from '@/core/components/FormControls'
import { RecessedWell } from '@/core/components/RecessedWell'
import { SectionHeader } from '@/core/components/SectionHeader'
import { ServedTable } from '@/core/components/ServedTable'
import { SourceDialog, type SourceTone } from '@/core/components/SourceDialog'
import { FactStrip } from '@/core/layout/FactStrip'
import { Page, PageSection } from '@/core/layout/Page'
import { SiteShell } from '@/core/layout/SiteShell'
import { WorkspaceFrame } from '@/core/layout/WorkspaceFrame'
import site from '../../config/site.json'
import data from './config/operations.json'

type Operation = typeof data.operations[number]
const pages = site.pages.filter(page => page.door === 'axon')
const layout = 'minmax(5rem, .65fr) minmax(4.5rem, .6fr) minmax(6rem, .9fr) minmax(5rem, .7fr) minmax(16rem, 2fr) minmax(11rem, 1.3fr)'
const detailFields = Object.keys(data.fields) as (keyof typeof data.fields)[]

export function AxonWorkspace() {
  const [outcome, setOutcome] = useState(data.filters[0].value)
  const [selected, setSelected] = useState<Operation | null>(null)
  const [helpOpen, setHelpOpen] = useState(false)
  const records = outcome === data.filters[0].value ? data.operations : data.operations.filter(record => record.status === outcome)

  return (
    <SiteShell siteName={site.site.name} doors={site.portal.doors} pages={pages} sitePages={site.pages} homeHref={site.home} homeDoor={site.home_door}
      currentDoor="axon" currentPage="operations" onPage={() => setOutcome(data.filters[0].value)}>
      <WorkspaceFrame fit>
        <Page data-fit>
          <div className="cortex-page-row" data-align="end">
            <div data-flex="main">
              <PageHeader title={data.title} description={data.description}
                actions={<RecessedWell tone="sodium">{data.sample_label}</RecessedWell>} />
            </div>
            <div data-flex="strip">
              <FactStrip size="compact">
                {data.metrics.map(metric => (
                  <FactWell key={metric.key} label={metric.label} tone={metric.tone === 'ok' ? 'ok' : 'plain'}>
                    {data.counts[metric.key as keyof typeof data.counts]}
                  </FactWell>
                ))}
              </FactStrip>
            </div>
          </div>
          <PageSection data-fit title={data.section} onInfo={() => setHelpOpen(true)}
            actions={<RadioGroup label={data.selected_filter_label} options={data.filters} value={outcome} onValueChange={setOutcome} segmented />}>
            {records.length === 0
              ? <RecessedWell tone="sodium" role="status">{data.strings.empty}</RecessedWell>
              : <ServedTable label={data.section} columns={data.columns} grid={layout} minWidth="56rem" fill
                  rowKey={index => records[index].id}
                  rows={records.map(record => ({
                    detail: record,
                    cells: [
                      { t: '#' + record.task_id },
                      { t: record.operation_kind },
                      { t: record.status },
                      { t: record.observed_agent_id },
                      { t: record.created_at },
                    ],
                  }))}
                  openLabel={data.strings.open} onOpenDetail={setSelected} />}
          </PageSection>
          {selected && (
            <Dialog title={data.strings.details} description={selected.id} open onClose={() => setSelected(null)}>
              <SectionHeader title={selected.operation_kind} meta={<RecessedWell tone={data.status_tones[selected.status as keyof typeof data.status_tones] as 'ok' | 'sodium'}>{selected.status}</RecessedWell>} />
              <FactStrip size="wide">
                {detailFields.map(field => <FactWell key={field} label={data.fields[field]}>{selected[field]}</FactWell>)}
              </FactStrip>
              <Button href={data.strings.tasks_href} compact variant="quiet">{data.strings.tasks}</Button>
            </Dialog>
          )}
          {helpOpen && <SourceDialog {...data.help} tag={{ ...data.help.tag, tone: data.help.tag.tone as SourceTone }}
            served notReported={data.strings.not_reported} onClose={() => setHelpOpen(false)} />}
        </Page>
      </WorkspaceFrame>
    </SiteShell>
  )
}
