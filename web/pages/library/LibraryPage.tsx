import { useEffect } from 'react'
import { Button } from '@/core/components/Button'
import { Card } from '@/core/components/Surface'
import { Workspace, WorkspaceSection, ControlRow } from '@/core/layout/Workspace'
import { usePath } from '@/core/runtime/navigation'
import { EcosystemDiagram } from './EcosystemDiagram'
import library from './library.json'

const entries = [...library.products, ...library.articles]
type Entry = typeof entries[number]

function ArticleCards({ items }: { items: Entry[] }) {
  return <>{items.map(item => (
    <WorkspaceSection key={item.id} title={item.name} caption={item.subtitle}
      actions={<Button href={`/library/${item.id}/`} variant="secondary" size="small">Read article</Button>}>
      <p>{item.intro}</p>
    </WorkspaceSection>
  ))}</>
}

function Article({ entry }: { entry: Entry }) {
  const product = library.products.some(item => item.id === entry.id)
  return (
    <Workspace title={entry.name} description={entry.subtitle}>
      <WorkspaceSection title="Overview" wide>
        <p>{entry.intro}</p>
        <ControlRow>
          <Button href="/library/" variant="quiet">Library home</Button>
          {product && <Button href={`/${entry.id}/`}>Explore demonstration</Button>}
        </ControlRow>
      </WorkspaceSection>
      {entry.sections.map(([title, description]) => (
        <WorkspaceSection key={title} title={title} wide><p>{description}</p></WorkspaceSection>
      ))}
      <WorkspaceSection title="Current scope" wide><p>{entry.status}</p></WorkspaceSection>
      <Card title="Author"><p><a href={library.author.url}>{library.author.name}</a>, creator of Divergent Cortex.</p></Card>
    </Workspace>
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

  if (entry) return <Article entry={entry} />
  return (
    <Workspace title={library.title} description={library.description}>
      <WorkspaceSection title="How the systems fit together" wide>
        <EcosystemDiagram />
        <p>Created and engineered by <a href={library.author.url}>{library.author.name}</a>.</p>
      </WorkspaceSection>
      <ArticleCards items={library.products} />
      <ArticleCards items={library.articles} />
    </Workspace>
  )
}
