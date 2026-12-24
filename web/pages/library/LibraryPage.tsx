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
import library from './library.public.json'
import { PublicationArticle, publications, type Publication } from './PublicationArticle'
import '@/core/layout/EngineeringArticle.css'
import './workspace/LibraryWorkspace.css'

const entries = library.articles
type Entry = typeof entries[number]

const published = library.publications.map(item => publications[item.id]).filter((page): page is Publication => !!page)

/** The trail back to the Library, matching the crawlable page's breadcrumb. */
function Breadcrumb({ name }: { name?: string }) {
  return <nav aria-label="Breadcrumb" className="cortex-library-breadcrumb">
    <ol>
      <li><a href="/">Divergent Cortex</a></li>
      <li>{name ? <a href="/library/">Library</a> : <span aria-current="page">Library</span>}</li>
      {name && <li><span aria-current="page">{name}</span></li>}
    </ol>
  </nav>
}

function EntryCard({ entry, action = 'Read article' }: { entry: Pick<Entry, 'id' | 'name' | 'subtitle' | 'intro'>; action?: string }) {
  return (
    <Card
      {...doorIdentity(entry.id, entry.name)}
      footer={<Button href={`/library/${entry.id}/`} variant="secondary" size="small">{action}</Button>}>
      <RecessedWell>{entry.subtitle}</RecessedWell>
      <p>{entry.intro}</p>
    </Card>
  )
}

type Topic = { title: string; text: string; points?: readonly string[]; href?: string }

function ArticleTopics({ title, topics, accent }: { title: string; topics: readonly Topic[]; accent?: string }) {
  return <PageSection title={title}>
    <div className="cortex-article-topics">
      {topics.map(topic => <Card key={topic.title} accent={accent} title={topic.title}
        footer={topic.href && <Button href={topic.href} variant="secondary" size="small">Open demonstration</Button>}>
        <p>{topic.text}</p>
        {!!topic.points?.length && <ul>{topic.points.map(point => <li key={point}>{point}</li>)}</ul>}
      </Card>)}
    </div>
  </PageSection>
}

function Article({ entry }: { entry: Entry }) {
  const accent = doorIdentity(entry.id, entry.name).accent
  return (
    <div className="cortex-engineering-article">
      <PageHeader title={entry.name} description={entry.subtitle} />
      <PageSection title="Overview">
        <Card accent={accent} footer={<Button href="/library/" variant="quiet">Library home</Button>}><p>{entry.intro}</p></Card>
      </PageSection>
      <ArticleTopics title="Engineering at a glance" topics={entry.sections.map(([title, text]) => ({ title, text }))} accent={accent} />
      <PageSection title="Current scope and authorship">
        <div className="cortex-article-pair">
          <Card title="Current scope" accent={accent}><p>{entry.status}</p></Card>
          <Card title="Author"><p>{library.author.name}</p><RecessedWell>Creator of Divergent Cortex</RecessedWell></Card>
        </div>
      </PageSection>
    </div>
  )
}

function Home() {
  return (
    <>
      <PageHeader title={library.title} description={library.description} />
      <div className="cortex-page-row">
        <PageSection title="Engineering" data-flex="main">
          <BalancedCardGrid>
            {entries.map(entry => (
              <BalancedCardGridItem key={entry.id} size="compact"><EntryCard entry={entry} /></BalancedCardGridItem>
            ))}
          </BalancedCardGrid>
          <Card title={library.overview.title}><p>{library.overview.text}</p></Card>
        </PageSection>
        <EcosystemDiagram />
      </div>
      {(['Technology', 'Engineering articles'] as const).map(title => {
        const items = published.filter(page => (page.kind === 'article') === (title === 'Engineering articles'))
        return items.length > 0 && <PageSection key={title} title={title}>
          <BalancedCardGrid>
            {items.map(page => (
              <BalancedCardGridItem key={page.id} size="compact"><EntryCard entry={page} action={page.kind === 'article' ? 'Read article' : 'Read overview'} /></BalancedCardGridItem>
            ))}
          </BalancedCardGrid>
        </PageSection>
      })}
    </>
  )
}

export default function LibraryPage() {
  const path = usePath()
  const entry = entries.find(item => path === `/library/${item.id}`)
  const page = published.find(item => path === `/library/${item.id}`)
  useEffect(() => {
    const previousTitle = document.title
    document.title = page ? (page.kind === 'article' ? `${page.name} | Divergent Cortex` : `${page.name} | ${page.subtitle} | Divergent Cortex`)
      : entry ? `${entry.name} | ${entry.subtitle} | Divergent Cortex` : `${library.title} | Divergent Cortex`
    return () => { document.title = previousTitle }
  }, [entry, page])

  return (
    <WorkspaceFrame>
      <Page>
        <ControlRow>
          <Breadcrumb name={page?.name ?? entry?.name} />
          <Button href="https://divergentcortex.com/" variant="secondary" size="small">divergentcortex.com</Button>
        </ControlRow>
        {page ? <PublicationArticle page={page} /> : entry ? <Article entry={entry} /> : <Home />}
      </Page>
    </WorkspaceFrame>
  )
}
