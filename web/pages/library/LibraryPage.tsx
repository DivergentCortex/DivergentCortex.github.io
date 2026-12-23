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
import { PublicationArticle, publications, type Publication } from './PublicationArticle'
import { LibraryReference, LibraryWorkspace, openReference } from './workspace/LibraryWorkspace'
import '@/core/layout/EngineeringArticle.css'

const entries = [...library.products, ...library.articles]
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

function EntryCard({ entry }: { entry: Pick<Entry, 'id' | 'name' | 'subtitle' | 'intro'> }) {
  return (
    <Card
      {...doorIdentity(entry.id, entry.name)}
      footer={<Button href={`/library/${entry.id}/`} variant="secondary" size="small">Read article</Button>}>
      <RecessedWell>{entry.subtitle}</RecessedWell>
      <p>{entry.intro}</p>
    </Card>
  )
}

type Detail = NonNullable<typeof library.products[number]['detail']>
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

function ProductDetails({ detail, accent }: { detail: Detail; accent?: string }) {
  return <>
    <PageSection title="Problem and system relationships">
      <div className="cortex-article-pair">
        <Card title="The problem" accent={accent}><p>{detail.problem}</p></Card>
        <Card title="System responsibilities" accent={accent}><p>{detail.purpose}</p><p>{detail.fits}</p></Card>
      </div>
    </PageSection>
    <ArticleTopics title="Architecture" topics={detail.architecture} accent={accent} />
    <ArticleTopics title="Engineering decisions" topics={detail.engineering} accent={accent} />
    <ArticleTopics title="Capabilities" topics={detail.capabilities} accent={accent} />
    <ArticleTopics title="Practical scenarios" topics={detail.scenarios} accent={accent} />
    {'also' in detail && detail.also && <Card title="Additional applications" accent={accent}><p>{detail.also}</p></Card>}
    <PageSection title="Technical distinctions and status">
      <div className="cortex-article-pair">
        <Card title="How it differs" accent={accent}><p>{detail.differs}</p></Card>
        <Card title="Implementation status" accent={accent}><p>{detail.status}</p></Card>
      </div>
    </PageSection>
    <PageSection title="Explore the demonstration"><p>{detail.try}</p></PageSection>
    <ArticleTopics title="Demonstration features" topics={detail.explore} accent={accent} />
  </>
}

type Workspace = NonNullable<Extract<Entry, { workspace?: unknown }>['workspace']>

/** A product told through its Flow Storm workspace: one demonstration entry, the workflows, then the full reference folded. */
function WorkspaceArticle({ entry, workspace }: { entry: Entry; workspace: Workspace }) {
  // The header stays short so the workspace starts on the first screen.
  return (
    <div className="cortex-engineering-article cortex-library-product">
      <PageHeader title={entry.name} description={entry.subtitle} />
      <div className="cortex-library-product__intro">
        <p>{entry.intro}</p>
        <ControlRow>
          <Button href={workspace.demo.href}>{workspace.demo.label}</Button>
          <Button variant="secondary" onClick={openReference}>Technical reference</Button>
          {'technology' in workspace && workspace.technology && <Button href={workspace.technology.href} variant="secondary">{workspace.technology.label}</Button>}
          <Button href="/library/" variant="quiet">Library home</Button>
        </ControlRow>
      </div>
      <LibraryWorkspace spec={workspace} label={entry.name} outline={false} />
      <LibraryReference spec={workspace} />
      <footer className="cortex-library-product__credit">Created and engineered by {library.author.name}</footer>
    </div>
  )
}

function Article({ entry }: { entry: Entry }) {
  const workspace = 'workspace' in entry ? entry.workspace : undefined
  if (workspace && !('placement' in workspace && workspace.placement === 'article')) {
    return <WorkspaceArticle entry={entry} workspace={workspace} />
  }
  const product = library.products.some(item => item.id === entry.id)
  const accent = doorIdentity(entry.id, entry.name).accent
  return (
    <div className="cortex-engineering-article">
      <PageHeader title={entry.name} description={entry.subtitle} />
      <PageSection title="Overview">
        <Card accent={accent} footer={
          <ControlRow>
            <Button href="/library/" variant="quiet">Library home</Button>
            {product && <Button href={`/${entry.id}/`}>Explore demonstration</Button>}
          </ControlRow>
        }><p>{entry.intro}</p></Card>
      </PageSection>
      {workspace && <PageSection title="Engineering workflows">
        <LibraryWorkspace spec={workspace} label={entry.name} outline={false} />
        <LibraryReference spec={workspace} />
        {workspace.technology && <Button href={workspace.technology.href} variant="secondary">{workspace.technology.label}</Button>}
      </PageSection>}
      {entry.sections && <ArticleTopics title="Engineering at a glance" topics={entry.sections.map(([title, text]) => ({ title, text }))} accent={accent} />}
      {'detail' in entry && entry.detail && <ProductDetails detail={entry.detail} accent={accent} />}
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
        <PageSection title="Systems" data-flex="main">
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
              <BalancedCardGridItem key={page.id} size="compact"><EntryCard entry={page} /></BalancedCardGridItem>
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
