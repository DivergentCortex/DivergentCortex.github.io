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

function ProductDetails({ detail }: { detail: NonNullable<typeof library.products[number]['detail']> }) {
  return <>
    <Card title="Problem and system relationships"><p>{detail.problem}</p><p>{detail.purpose}</p><p>{detail.fits}</p></Card>
    <Card title="Architecture">{detail.architecture.map(section => <section key={section.title}><h3>{section.title}</h3><p>{section.text}</p>{'points' in section && section.points && <ul>{section.points.map(point => <li key={point}>{point}</li>)}</ul>}</section>)}</Card>
    <Card title="Engineering decisions">{detail.engineering.map(section => <section key={section.title}><h3>{section.title}</h3><p>{section.text}</p>{'points' in section && section.points && <ul>{section.points.map(point => <li key={point}>{point}</li>)}</ul>}</section>)}</Card>
    <Card title="Capabilities">{detail.capabilities.map(item => <section key={item.title}><h3>{item.title}</h3><p>{item.text}</p></section>)}</Card>
    <Card title="Practical scenarios">{detail.scenarios.map(item => <section key={item.title}><h3>{item.title}</h3><p>{item.text}</p></section>)}{'also' in detail && <p>{detail.also}</p>}</Card>
    <Card title="How it differs"><p>{detail.differs}</p></Card>
    <Card title="Implementation status"><p>{detail.status}</p></Card>
    <Card title="Explore the demonstration"><p>{detail.try}</p>{detail.explore.map(item => <section key={item.title}><h3><Button href={item.href} variant="quiet">{item.title}</Button></h3><p>{item.text}</p></section>)}</Card>
  </>
}

function Article({ entry }: { entry: Entry }) {
  const product = library.products.some(item => item.id === entry.id)
  return (
    <>
      <PageHeader title={entry.name} description={entry.subtitle} />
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
          {'detail' in entry && <ProductDetails detail={entry.detail} />}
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
      <div className="cortex-page-row">
        <PageSection title="Articles" data-flex="main">
          <BalancedCardGrid>
            {entries.map(entry => (
              <BalancedCardGridItem key={entry.id} size="compact"><EntryCard entry={entry} /></BalancedCardGridItem>
            ))}
          </BalancedCardGrid>
          <Card title={library.overview.title}><p>{library.overview.text}</p></Card>
        </PageSection>
        <EcosystemDiagram />
      </div>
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
