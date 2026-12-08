import { useEffect } from 'react'
import { Button } from '@/core/components/Button'
import { PageHeader } from '@/core/components/PageHeader'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Card } from '@/core/components/Surface'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import { WorkspaceFrame } from '@/core/layout/WorkspaceFrame'
import { ControlRow } from '@/core/layout/Workspace'
import { usePath } from '@/core/runtime/navigation'
import { doorIdentity } from './doorIdentity'
import { EcosystemDiagram } from './EcosystemDiagram'
import library from './library.json'

const entries = [...library.products, ...library.articles]
type Entry = typeof entries[number]

const articleDiagrams: Record<string, readonly string[]> = {
  synapse: ['architecture', 'task'],
  myelindrite: ['identity'],
  axon: ['execution'],
  palimpsest: ['collection'],
  telemetry: ['observability'],
  engineering: ['research', 'behavior', 'task'],
}

function EntryCard({ entry }: { entry: Entry }) {
  return (
    <Card
      {...doorIdentity(entry.id, entry.name)}
      footer={<Button href={`/library/${entry.id}/`} variant="secondary" size="small">Read article</Button>}>
      <RecessedWell>{entry.subtitle}</RecessedWell>
      <p>{entry.intro}</p>
    </Card>
  )
}

function Article({ entry }: { entry: Entry }) {
  const product = library.products.some(item => item.id === entry.id)
  return (
    <>
      <PageHeader title={entry.name} description={entry.subtitle} />
      {articleDiagrams[entry.id] && <EcosystemDiagram key={entry.id} diagramIds={articleDiagrams[entry.id]} title="Architecture and workflow" />}
      <div className="cortex-page-row">
        <PageSection title="Overview" data-flex="main">
          <Card footer={
            <ControlRow>
              <Button href="/library/" variant="quiet">Library home</Button>
              {product && <Button href={`/${entry.id}/`}>Explore demonstration</Button>}
            </ControlRow>
          }>
            <p>{entry.intro}</p>
          </Card>
          {entry.sections.map(([title, description]) => (
            <Card key={title} title={title}><p>{description}</p></Card>
          ))}
        </PageSection>
        <PageSection title="Current scope" data-flex="aside">
          <Card><p>{entry.status}</p></Card>
          <Card title="Author" footer={<Button href={library.author.url} variant="quiet" size="small">{library.author.name}</Button>}>
            <RecessedWell>Creator of Divergent Cortex</RecessedWell>
          </Card>
        </PageSection>
      </div>
    </>
  )
}

function Home() {
  return (
    <>
      <PageHeader title={library.title} description={library.description} />
      <EcosystemDiagram title="Engineering workflow explorer" />
      <PageSection title="Engineering articles">
        <BalancedCardGrid>
          {entries.map(entry => (
            <BalancedCardGridItem key={entry.id} size="compact"><EntryCard entry={entry} /></BalancedCardGridItem>
          ))}
        </BalancedCardGrid>
      </PageSection>
      <Card footer={<Button href={library.author.url} variant="quiet" size="small">{library.author.name}</Button>}>
        <p>Created and engineered by Curtis Leggett.</p>
      </Card>
    </>
  )
}

export default function LibraryPage() {
  const path = usePath()
  const entry = entries.find(item => path === `/library/${item.id}`)
  useEffect(() => {
    const previousTitle = document.title
    document.title = entry ? `${entry.name} | ${entry.subtitle} | Divergent Cortex` : `${library.title} | Divergent Cortex`
    return () => { document.title = previousTitle }
  }, [entry])

  return (
    <WorkspaceFrame>
      <Page>
        {entry ? <Article entry={entry} /> : <Home />}
      </Page>
    </WorkspaceFrame>
  )
}
